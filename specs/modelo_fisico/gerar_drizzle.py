"""Gera o esquema Drizzle do D1 (modelo físico, fase 1, etapa 3) a partir do MODELO LÓGICO.

Fonte única: modelo_logico/modelo_logico.py. Este gerador lê a mesma estrutura que o gerar_modelo_logico.py monta
(tabelas, colunas, regras, únicos e índices) e escreve projeto/src/schema.ts. Não editar o schema.ts à mão:
mude o modelo lógico e gere de novo (decisão F-01 do MODELO_FISICO.md).

No repositório do sistema, o arquivo gerado vai para packages/adapters/d1/src/schema.ts (D-036: o Drizzle só
existe dentro do adaptador do D1).

Uso:  python3 gerar_drizzle.py
"""
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
LOGICO = os.path.join(AQUI, "..", "modelo_logico")
sys.path.insert(0, LOGICO)
import gerar_modelo_logico as G  # noqa: E402
from modelo_logico import JSONS  # noqa: E402

SAIDA = os.path.join(AQUI, "projeto", "src", "schema.ts")

RESERVADAS_JS = {"break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete", "do", "else", "enum",
                 "export", "extends", "false", "finally", "for", "function", "if", "import", "in", "instanceof", "new", "null",
                 "return", "super", "switch", "this", "throw", "true", "try", "typeof", "var", "void", "while", "with", "yield",
                 "let", "static", "implements", "interface", "package", "private", "protected", "public", "await", "sql"}


def ts_str(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def ts_sql(expr):
    return "sql`" + expr.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${") + "`"


def comentario(s):
    return (s or "").replace("*/", "* /").replace("\n", " ")


def coluna_ts(t, c, nomes_tabelas):
    tipo, nome = c["tipo"], c["nome"]
    if tipo == "booleano":
        b = f'integer({ts_str(nome)}, {{ mode: "boolean" }})'
    elif tipo in ("inteiro", "dinheiro", "percentual"):
        b = f"integer({ts_str(nome)})"
    elif tipo == "decimal":
        b = f"real({ts_str(nome)})"
    elif tipo == "json":
        b = f'text({ts_str(nome)}, {{ mode: "json" }}).$type<EsquemasJson[{ts_str(c["json"])}]>()'
    elif tipo in ("enum", "catalogo"):
        b = f"text({ts_str(nome)}, {{ enum: [{', '.join(ts_str(v) for v in c['valores'])}] }})"
    elif tipo == "entidade":
        b = f"text({ts_str(nome)}, {{ enum: NOMES_TABELAS }})"
    else:  # id, ref, texto, texto_longo, lista, data, data_hora, periodo, url, hash
        b = f"text({ts_str(nome)})"
    if nome == "id" and t["tipo"] != "ligacao":
        b += ".primaryKey()"
    elif not c["opcional"]:
        b += ".notNull()"
    padrao = G.sql_padrao(c, "sqlite")
    if padrao:
        b += f".default({ts_sql(padrao.replace(' DEFAULT ', '', 1))})"
    if c["ref"]:
        b += f".references((): AnySQLiteColumn => {c['ref']}.id)"
    return f"    /** {comentario(c['desc'])} */\n    {nome}: {b},"


def extras_ts(t):
    out = []
    if t["tipo"] == "ligacao":
        out.append(f"primaryKey({{ name: {ts_str(G.curto('pk_' + t['nome']))}, columns: [{', '.join('t.' + x for x in t['unicos'][0][0])}] }})")
    for c in t["cols"]:
        for sufixo, expr in G.checks_coluna(c, "sqlite"):
            out.append(f"check({ts_str(G.curto('ck_' + t['nome'] + '__' + c['nome'] + '_' + sufixo))}, {ts_sql(expr)})")
    for nome_regra, expr in t["regras"]:
        out.append(f"check({ts_str(G.abrev(t['nome'], nome_regra))}, {ts_sql(G.regra_sql(expr, 'sqlite'))})")
    for i in G.plano_indices(t):
        s = f"{'uniqueIndex' if i['unico'] else 'index'}({ts_str(i['nome'])}).on({', '.join('t.' + x for x in i['cols'])})"
        if i["onde"]:
            s += f".where({ts_sql(i['onde'])})"
        out.append(s)
    return out


def gerar(tabs):
    nomes = list(tabs)
    ruins = [n for n in nomes if n in RESERVADAS_JS]
    if ruins:
        raise SystemExit(f"nomes de tabela que são palavras reservadas em JavaScript: {ruins}")
    o = ["// Gerado por specs/modelo_fisico/gerar_drizzle.py a partir do modelo lógico (modelo_logico/modelo_logico.py).",
         "// NÃO EDITAR À MÃO: mude o modelo lógico e gere de novo (MODELO_FISICO.md, F-01).",
         "// Esquema do D1 para o Drizzle ORM. No sistema, fica em packages/adapters/d1/src/schema.ts (D-036).",
         "// Os nomes são os mesmos do banco e do MODELO_LOGICO.md (snake_case), para não haver tradução entre documento e código.",
         "",
         'import { sql } from "drizzle-orm";',
         "import {",
         "  sqliteTable, text, integer, real, index, uniqueIndex, check, primaryKey,",
         "  type AnySQLiteColumn,",
         '} from "drizzle-orm/sqlite-core";',
         "",
         "/** Nomes das tabelas: tipam as colunas `entidade` (L-14), que apontam para qualquer registro. */",
         f"export const NOMES_TABELAS = [{', '.join(ts_str(n) for n in nomes)}] as const;",
         "export type NomeTabela = (typeof NOMES_TABELAS)[number];",
         "",
         "/**",
         " * Formato de cada coluna JSON, por esquema nomeado (MODELO_LOGICO.md §5).",
         " * Fase 2 (contratos): trocar cada `unknown` pelo tipo inferido do esquema Zod correspondente.",
         " */",
         "export interface EsquemasJson {"]
    o += [f"  /** {comentario(d)} */\n  {ts_str(k)}: unknown;" for k, d in JSONS.items()]
    o += ["}", ""]
    bloco = None
    for t in tabs.values():
        if t["bloco"] != bloco:
            bloco = t["bloco"]
            o += [f"// {'=' * 100}", f"// {bloco}", f"// {'=' * 100}", ""]
        rotulo = t["conceitual"] or "ligação"
        o.append(f"/** {comentario(rotulo)} ({t['tipo']}): {comentario(t['descricao'])} */")
        o.append(f"export const {t['nome']} = sqliteTable(")
        o.append(f"  {ts_str(t['nome'])},")
        o.append("  {")
        o += [coluna_ts(t, c, nomes) for c in t["cols"]]
        o.append("  },")
        ex = extras_ts(t)
        if ex:
            o.append("  (t) => [")
            o += [f"    {x}," for x in ex]
            o.append("  ],")
        o.append(");")
        o.append("")
    return "\n".join(o)


def main():
    tabs = G.montar()
    if G.erros:
        raise SystemExit("ERROS no modelo lógico:\n  " + "\n  ".join(G.erros))
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    ts = gerar(tabs)
    open(SAIDA, "w", encoding="utf-8").write(ts)
    n_chk = sum(len(extras_ts(t)) for t in tabs.values())
    print(f"schema.ts: {len(tabs)} tabelas, {sum(len(t['cols']) for t in tabs.values())} colunas, {n_chk} regras/índices/chaves")


if __name__ == "__main__":
    main()
