"""Gera o banco e o dicionário do motor. Uso: python3 gerar_motor.py"""
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from modelo_motor import ENUMS, JSONS, LISTAS, TABELAS, TIPOS, TIPOS_TABELA  # noqa: E402

COL_RE = re.compile(r"^(?P<nome>\w+):\s*(?P<tipo>\w+)(?:\((?P<arg>[^)]*)\))?(?P<opc>\?)?"
                    r"(?:\s*=\s*(?P<padrao>[^|<]+?))?(?:\s*<-\s*(?P<de>[^|]+?))?\s*\|\s*(?P<desc>.*)$")
PALAVRAS_SQL = {"is", "not", "null", "or", "and", "in", "case", "when", "then", "else", "end", "coalesce", "between"}
erros, avisos = [], []


def coluna(s, tabela):
    m = COL_RE.match(s)
    if not m:
        raise SystemExit(f"coluna mal escrita em {tabela}: {s}")
    c = {k: (v.strip() if isinstance(v, str) else v) for k, v in m.groupdict().items()}
    c["opcional"] = bool(c.pop("opc"))
    c["de"] = [x.strip() for x in c["de"].split(",")] if c["de"] else []
    t, arg = c["tipo"], c["arg"]
    if t not in TIPOS:
        erros.append(f"{tabela}.{c['nome']}: tipo desconhecido {t}")
    c["ref"] = arg if t == "ref" else None
    c["valores"], c["enum_nome"], c["json"], c["lista"] = None, None, None, None
    if t in ("enum", "catalogo"):
        if arg in ENUMS:
            c["enum_nome"], c["valores"] = arg, [v.strip() for v in ENUMS[arg][0].split(",")]
        else:
            c["valores"] = [v.strip() for v in arg.split(",")]
    if t == "json":
        c["json"] = arg
        if arg not in JSONS:
            erros.append(f"{tabela}.{c['nome']}: esquema JSON sem descrição: {arg}")
    if t == "lista":
        c["lista"] = arg
        if arg not in LISTAS:
            erros.append(f"{tabela}.{c['nome']}: lista das Configurações desconhecida: {arg}")
    p = c["padrao"]
    if p is not None and t in ("enum", "catalogo") and p.strip("'") not in c["valores"]:
        erros.append(f"{tabela}.{c['nome']}: padrão {p} fora da lista")
    c["padrao_bruto"] = s
    return c


def montar():
    nomes = [t["nome"] for t in TABELAS]
    if len(set(nomes)) != len(nomes):
        erros.append("tabelas com nome repetido")
    tabs = {}
    for t in TABELAS:
        padrao = [coluna(s, t["nome"]) for s in TIPOS_TABELA[t["tipo"]][1]]
        for c in padrao:
            c["padrao_tabela"] = True
        proprias = [coluna(s, t["nome"]) for s in t["colunas"]]
        for c in proprias:
            c["padrao_tabela"] = False
        cols = padrao[:1] + proprias + padrao[1:]
        vistos = [c["nome"] for c in cols]
        if len(set(vistos)) != len(vistos):
            erros.append(f"{t['nome']}: colunas repetidas")
        tabs[t["nome"]] = {**t, "cols": cols, "por_nome": {c["nome"]: c for c in cols}}
    for t in tabs.values():
        for c in t["cols"]:
            if c["ref"] and c["ref"] not in tabs:
                erros.append(f"{t['nome']}.{c['nome']}: aponta para tabela inexistente {c['ref']}")
        for cols, cond, _ in t["unicos"]:
            for x in cols:
                if x not in t["por_nome"]:
                    erros.append(f"{t['nome']}: único com coluna inexistente {x}")
        for ix in t["indices"]:
            for x in ix[0]:
                if x not in t["por_nome"]:
                    erros.append(f"{t['nome']}: índice com coluna inexistente {x}")
        for donos in ([t["compoe"]] if isinstance(t["compoe"], str) else (t["compoe"] or [])):
            if donos not in tabs:
                erros.append(f"{t['nome']}: compõe tabela inexistente {donos}")
        for nome_regra, expr in t["regras"] + [(f"único {u[0]}", u[1]) for u in t["unicos"] if u[1]] + \
                [(f"índice {ix[0]}", ix[2]) for ix in t["indices"] if len(ix) > 2 and ix[2]]:
            limpo = re.sub(r"'[^']*'", "", expr)
            for ident in re.findall(r"[A-Za-z_][A-Za-z0-9_]*", limpo):
                if ident.lower() not in PALAVRAS_SQL and not ident.isdigit() and ident not in t["por_nome"]:
                    erros.append(f"{t['nome']}: a regra \"{nome_regra}\" usa {ident}, que não é coluna")
    return tabs


def sql_padrao(c, banco):
    p = c["padrao"]
    if p is None:
        return ""
    if c["tipo"] == "booleano":
        v = ("1" if p == "true" else "0") if banco == "sqlite" else p
    elif c["tipo"] in ("inteiro", "decimal", "percentual", "dinheiro"):
        v = p
    elif p.startswith("'"):
        v = p
    else:
        v = f"'{p}'"
    return f" DEFAULT {v}"


def regra_sql(expr, banco):
    if banco == "sqlite":
        return expr
    return expr


def checks_coluna(c, banco):
    """Regras de uma coluna só: lista fechada, booleano 0/1 e JSON válido. Devolve [(sufixo do nome, expressão)].
    Usado pelo esquema de teste (inline) e pelo esquema Drizzle da etapa 3 (com nome)."""
    out = []
    if c["valores"] and c["tipo"] == "enum":
        out.append(("valores", f"{c['nome']} IN ({', '.join(repr(v).replace(chr(34), chr(39)) for v in c['valores'])})"))
    if c["tipo"] == "booleano" and banco == "sqlite":
        out.append(("booleano", f"{c['nome']} IN (0, 1)"))
    if c["tipo"] == "json" and banco == "sqlite":
        out.append(("json", f"json_valid({c['nome']})"))
    return out


def plano_indices(t):
    """Únicos e índices de uma tabela: [{nome, unico, cols, onde}]. Os únicos das tabelas de registro valem só entre os
    não excluídos (L-07); toda chave estrangeira tem índice, exceto quem criou e quem alterou (L-17)."""
    out, cobertos = [], set()  # chaves estrangeiras já cobertas por um índice que não é parcial
    for i, (cols, cond, _) in enumerate(t["unicos"]):
        if t["tipo"] != "registro" and not cond:
            cobertos.add(cols[0])
        if t["tipo"] == "ligacao" and i == 0:
            continue
        onde = (["excluido_em IS NULL"] if t["tipo"] == "registro" else []) + ([cond] if cond else [])
        out.append({"nome": curto("uq_" + t["nome"] + "__" + "_".join(cols)), "unico": True, "cols": list(cols), "onde": " AND ".join(onde)})
    for ix in t["indices"]:
        cols, cond = ix[0], (ix[2] if len(ix) > 2 else None)
        if not cond:  # um índice parcial não serve para buscar por chave estrangeira em todas as linhas
            cobertos.add(cols[0])
        out.append({"nome": curto("ix_" + t["nome"] + "__" + "_".join(cols) + ("_parcial" if cond else "")), "unico": False,
                    "cols": list(cols), "onde": cond or ""})
    for c in t["cols"]:
        if c["ref"] and c["nome"] not in cobertos and c["nome"] not in ("criado_por_id", "alterado_por_id"):
            out.append({"nome": curto("ix_" + t["nome"] + "__" + c["nome"]), "unico": False, "cols": [c["nome"]], "onde": ""})
    return out


def ddl(tabs, banco):
    tipo_map = {k: (v[1] if banco == "sqlite" else v[2]) for k, v in TIPOS.items()}
    tipo_map.update({"enum": "text", "booleano": "INTEGER" if banco == "sqlite" else "boolean", "json": "TEXT" if banco == "sqlite" else "jsonb"})
    if banco == "sqlite":
        tipo_map = {k: ("INTEGER" if k in ("inteiro", "dinheiro", "percentual", "booleano") else "REAL" if k == "decimal" else "TEXT") for k in TIPOS}
    out = [f"-- Gerado por motor/gerar_motor.py a partir de modelo_motor.py. Não editar à mão.",
           f"-- Esquema {'de teste (SQLite, o motor do D1)' if banco == 'sqlite' else 'Postgres (prova de que o banco é trocável, D-036)'}."
           "", ""]
    if banco == "sqlite":
        out.append("PRAGMA foreign_keys = ON;\n")
    idx, fks = [], []
    for t in tabs.values():
        linhas = []
        for c in t["cols"]:
            tp = tipo_map[c["tipo"]]
            ln = f"  {c['nome']} {tp}"
            if c["nome"] == "id" and t["tipo"] != "ligacao":
                ln += " PRIMARY KEY"
            elif not c["opcional"]:
                ln += " NOT NULL"
            ln += sql_padrao(c, banco)
            if c["ref"] and banco == "sqlite":
                ln += f" REFERENCES {c['ref']}(id)"
            elif c["ref"]:  # no Postgres, as chaves estrangeiras entram depois de todas as tabelas (há ciclos, como ator ↔ contato)
                fks.append(f"ALTER TABLE {t['nome']} ADD CONSTRAINT {curto('fk_' + t['nome'] + '__' + c['nome'])} FOREIGN KEY ({c['nome']}) REFERENCES {c['ref']}(id);")
            for _, expr in checks_coluna(c, banco):
                ln += f" CHECK ({expr})"
            linhas.append(ln)
        if t["tipo"] == "ligacao":
            pk = t["unicos"][0][0]
            linhas.append(f"  PRIMARY KEY ({', '.join(pk)})")
        for nome_regra, expr in t["regras"]:
            linhas.append(f"  CONSTRAINT {abrev(t['nome'], nome_regra)} CHECK ({regra_sql(expr, banco)})")
        out.append(f"-- {t['descricao']}")
        out.append(f"CREATE TABLE {t['nome']} (\n" + ",\n".join(linhas) + "\n);\n")
        for i in plano_indices(t):
            idx.append(f"CREATE {'UNIQUE ' if i['unico'] else ''}INDEX {i['nome']} ON {t['nome']} ({', '.join(i['cols'])})"
                       + (f" WHERE {i['onde']}" if i["onde"] else "") + ";")
    if fks:
        out.append("-- Chaves estrangeiras")
        out += fks + [""]
    out.append("-- Únicos (entre os não excluídos) e índices: os das consultas-chave e um por chave estrangeira")
    out += idx
    return "\n".join(out) + "\n"


def curto(nome):
    """Nomes de restrição e de índice com até 60 caracteres (o Postgres corta em 63)."""
    if len(nome) <= 60:
        return nome
    import hashlib
    return nome[:53] + "_" + hashlib.sha1(nome.encode()).hexdigest()[:6]


def abrev(tabela, nome_regra):
    s = re.sub(r"[^a-z0-9]+", "_", _sem_acento(nome_regra.lower())).strip("_")
    return curto(f"ck_{tabela}__{s}")


def _sem_acento(s):
    import unicodedata
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()


# ------------------------------------------------------------------ Markdown
def tipo_legivel(c):
    t = c["tipo"]
    if t == "ref":
        return f"→ `{c['ref']}`"
    if t == "catalogo":
        return f"catálogo do código `{c['enum_nome']}` (sem regra no banco)"
    if t == "enum":
        return f"lista `{c['enum_nome']}`" if c["enum_nome"] else "um de: " + ", ".join(f"`{v}`" for v in c["valores"])
    if t == "json":
        return f"json `{c['json']}`"
    if t == "lista":
        return f"lista das Configurações `{c['lista']}`"
    return t


def md_tabela(t):
    o = [f"#### `{t['nome']}` — {t['conceitual'] or 'tabela de ligação'}", "", t["descricao"], "",
         f"*Tipo:* {TIPOS_TABELA[t['tipo']][0].split(':')[0].lower()}."
         + (f" *Compõe:* {', '.join(f'`{x}`' for x in ([t['compoe']] if isinstance(t['compoe'], str) else t['compoe']))} (excluído junto)." if t["compoe"] else ""),
         "", "| Coluna | Tipo | Obrigatória | Padrão | O que é |", "|---|---|---|---|---|"]
    for c in t["cols"]:
        nome = f"`{c['nome']}`" if not c["padrao_tabela"] else f"<sub>`{c['nome']}`</sub>"
        o.append(f"| {nome} | {tipo_legivel(c)} | {'' if c['opcional'] else 'sim'} | {c['padrao'] or ''} | {c['desc']} |")
    if t["regras"]:
        o += ["", "**Regras (o banco garante):**"] + [f"- {n}: `{e}`" for n, e in t["regras"]]
    if t["unicos"]:
        o += ["", "**Únicos" + (" (entre os não excluídos)" if t["tipo"] == "registro" else "") + ":**"]
        o += [f"- ({', '.join(cols)}){' quando ' + cond if cond else ''}: {m}" for cols, cond, m in t["unicos"]]
    if t["indices"]:
        o += ["", "**Índices das consultas-chave:**"] + [f"- ({', '.join(ix[0])}){' só onde ' + ix[2] if len(ix) > 2 and ix[2] else ''}: {ix[1]}"
                                                        for ix in t["indices"]]
    if t["regras_nucleo"]:
        o += ["", "**Regras do núcleo** (dependem de outras tabelas; fase 3):"] + [f"- {r}" for r in t["regras_nucleo"]]
    return "\n".join(o) + "\n"




NOMES_PARTE = {"fundacao": "Fundação", "biblioteca": "Biblioteca", "conexoes_e_esquemas": "Conexões e esquemas", "execucao": "Execução", "assuntos": "Assuntos: context e centralizador", "automacao": "Automação"}


def main():
    tabs = montar()
    if erros:
        raise SystemExit("\n".join(erros))
    w = lambda n, t: open(os.path.join(AQUI, n), "w", encoding="utf-8").write(t)  # noqa: E731
    w("esquema_sqlite.sql", ddl(tabs, "sqlite")); w("esquema_postgres.sql", ddl(tabs, "postgres"))
    w("modelo_motor.json", json.dumps({"tabelas": list(tabs.values())}, ensure_ascii=False, indent=1))
    n = sum(len(t["cols"]) for t in tabs.values())
    md = ["# Tabelas do motor", "", f"São {len(tabs)} tabelas e {n} colunas. Gerado por `gerar_motor.py` a partir de `modelo_motor.py`; não editar à mão.", "",
          "O motor não tem nenhuma tabela de negócio. Clientes, vendas e o resto são esquemas, instalados no mesmo banco (`definicao_tabela`). Quando o motor precisa apontar para um deles, guarda o nome da tabela e o registro."]
    for b in NOMES_PARTE:
        md += ["", f"## {NOMES_PARTE[b]}"]
        for t in tabs.values():
            if t["parte"] != b:
                continue
            md += ["", f"### `{t['nome']}`", "", t["descricao"] + (f" *Vem de `{t['vem_de']}`.*" if t["vem_de"] and t["vem_de"] != t["nome"] else "" if t["vem_de"] else " *Nova.*"), "", "| Coluna | Tipo | O que é |", "|---|---|---|"]
            for c in t["cols"]:
                if c.get("padrao_tabela") and c["nome"] != "id":
                    continue
                md.append(f"| `{c['nome']}` | {tipo_legivel(c)}{' · opcional' if c['opcional'] else ''} | {c['desc']} |".replace("\n", " "))
            for r in t["regras"]:
                md.append(f"\n- **Regra:** {r[0]}." if r is t["regras"][0] else f"- **Regra:** {r[0]}.")
            md += [""] if t["regras"] else []
            md += [f"- **Não repete:** {', '.join(u[0])}: {u[2]}." for u in t["unicos"]] + [f"- **O núcleo confere:** {x}" for x in t["regras_nucleo"]]
    w("MODELO_MOTOR.md", "\n".join(md) + "\n")
    print(len(tabs), "tabelas,", n, "colunas,", sum(1 for t in tabs.values() for c in t["cols"] if c["ref"]), "chaves estrangeiras,", sum(len(t["regras"]) for t in tabs.values()), "regras")


if __name__ == "__main__":
    main()
