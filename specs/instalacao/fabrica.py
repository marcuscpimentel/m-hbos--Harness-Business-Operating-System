"""A fábrica de tabelas: de uma descrição de esquema para tabelas no banco da empresa, sem ninguém escrever SQL."""
import json, re
class Recusa(Exception): pass
TIPO = dict(texto="TEXT", texto_longo="TEXT", inteiro="INTEGER", decimal="REAL", dinheiro="INTEGER", sim_nao="INTEGER", data="TEXT", data_hora="TEXT", opcao="TEXT", lista="TEXT", link="TEXT", arquivo="TEXT", referencia="TEXT", registro="TEXT", json="TEXT")
CONTROLE = ["id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro"]
RESERVADAS = set("select from where table index order group by having limit join on as and or not null in is like between case when then else end create drop alter insert update delete values set into primary key references check unique default union all distinct exists rowid sqlite_master pragma attach".split())
def nome_ok(n):
    if isinstance(n, str) and n.startswith("mh_"): raise Recusa(f"{n}: o começo mh_ é reservado para o motor")
    if not isinstance(n, str) or not re.fullmatch(r"[a-z][a-z0-9_]{0,40}", n) or n in RESERVADAS or n.startswith("sqlite"): raise Recusa(f"o nome {n!r} não pode ser usado")
    return n
def coluna(c): return c["nome"] + "_id" if c["tipo"] in ("referencia", "arquivo") else c["nome"]
def lit(v):
    if isinstance(v, bool): return str(int(v))
    if isinstance(v, (int, float)): return repr(v)
    return "'" + str(v).replace("'", "''") + "'"
def regra(t, r, de="NEW"):
    """Regras com nome. Não existe regra em SQL: o que não couber aqui é processo ou função."""
    cs = {c["nome"]: f"{de}.{coluna(c)}" for c in t["campos"]}
    def k(n):
        if n not in cs: raise Recusa(f"a regra usa o campo {n}, que não existe em {t['nome']}")
        return cs[n]
    tp = r["regra"]; cond = lambda q: " OR ".join(f"{k(a)} IN ({', '.join(lit(x) for x in (b if isinstance(b, list) else [b]))})" for a, b in q.items())
    if tp == "um_destes": return "coalesce(" + ", ".join(k(c) for c in r["campos"]) + ") IS NOT NULL"
    if tp == "minimo": return f"{k(r['campo'])} IS NULL OR {k(r['campo'])} >= {lit(r['valor'])}"
    if tp == "maior_que": return f"{k(r['campo'])} IS NULL OR {k(r['campo'])} > {lit(r['valor'])}"
    if tp == "entre": return f"{k(r['campo'])} IS NULL OR {k(r['campo'])} BETWEEN {lit(r['de'])} AND {lit(r['ate'])}"
    if tp == "exige": return f"NOT ({cond(r['quando'])}) OR {k(r['campo'])} IS NOT NULL"
    if tp == "so_quando": return f"({cond(r['quando'])}) = ({k(r['campo'])} IS NOT NULL)"
    if tp == "nao_antes": return f"{k(r['campo'])} IS NULL OR {k(r['de'])} IS NULL OR {k(r['campo'])} >= {k(r['de'])}"
    if tp == "mes": return f"{k(r['campo'])} IS NULL OR coalesce(date({k(r['campo'])} || '-01') = {k(r['campo'])} || '-01', 0)"
    if tp == "nao_aponta_para_si": return f"{k(r['campo'])} IS NULL OR {k(r['campo'])} <> {de}.id"
    if tp == "juntos": return f"({k(r['campos'][0])} IS NULL) = ({k(r['campos'][1])} IS NULL)"
    if tp == "nunca_juntos": return f"{k(r['campos'][0])} IS NULL OR {k(r['campos'][1])} IS NULL"
    if tp == "conta": return f"{k(r['vezes'])} IS NULL OR {k(r['campo'])} = CAST(round({k(r['quantidade'])} * {k(r['vezes'])}) AS INTEGER)"
    raise Recusa(f"não conheço a regra {tp}")
def campo_sql(c):
    """Só o que nunca muda fica na tabela. Obrigatório, opções e regras ficam nos guardas, que podem ser trocados sem refazer a tabela."""
    nome_ok(c["nome"]); n = coluna(c); tp = c["tipo"]
    if tp not in TIPO: raise Recusa(f"não conheço o tipo {tp}")
    if n in CONTROLE or c["nome"] in CONTROLE: raise Recusa(f"{n} já é do sistema")
    if tp == "opcao" and not c.get("opcoes"): raise Recusa(f"{c['nome']}: faltam as opções")
    if tp == "referencia" and not c.get("aponta"): raise Recusa(f"{c['nome']}: falta dizer para que tabela aponta")
    if tp == "registro": return [f"{n}_tabela TEXT", f"{n}_registro TEXT"]
    s = f"{n} {TIPO[tp]}"
    if tp == "referencia": s += f" REFERENCES {nome_ok(c['aponta'])}(id)"
    if tp == "arquivo": s += " REFERENCES arquivo(id)"
    return [s]
def guardas(t):
    """Dois gatilhos por tabela: ao incluir e ao alterar. Um registro antigo que não segue uma regra nova pode ser corrigido aos poucos."""
    def lista(d):
        o = []
        for c in t["campos"]:
            if c["tipo"] == "registro": o.append((f"({d}.{c['nome']}_tabela IS NULL) = ({d}.{c['nome']}_registro IS NULL)", f"{c['nome']}: diga a tabela e o registro")); n = f"{d}.{c['nome']}_registro"
            else: n = f"{d}.{coluna(c)}"
            if c.get("obrigatorio"): o.append((f"{n} IS NOT NULL", f"{c['nome']}: é obrigatório"))
            v = dict(sim_nao=f"{n} IN (0, 1)", json=f"json_valid({n})", inteiro=f"typeof({n}) IN ('integer', 'null')", dinheiro=f"typeof({n}) IN ('integer', 'null')", decimal=f"typeof({n}) IN ('integer', 'real', 'null')", data=f"{n} IS NULL OR coalesce(date({n}) = {n}, 0)", data_hora=f"{n} IS NULL OR datetime({n}) IS NOT NULL").get(c["tipo"])
            if v: o.append((v, f"{c['nome']}: valor inválido"))
            if c["tipo"] == "opcao": o.append((f"{n} IN ({', '.join(lit(x) for x in c['opcoes'])})", f"{c['nome']}: opção que não existe"))
        return o + [(regra(t, r, d), r.get("texto") or "regra " + r["regra"] + ": " + ", ".join(str(x) for x in (r.get("campos") or [r.get("campo")]))) for r in t.get("regras", [])]
    n, a = lista("NEW"), lista("OLD"); m = lambda x: lit(f"{t['nome']}. {x}")
    return [f"CREATE TRIGGER g_{t['nome']}_incluir BEFORE INSERT ON {t['nome']} BEGIN " + " ".join(f"SELECT RAISE(ABORT, {m(x)}) WHERE NOT ({q});" for q, x in n) + " SELECT 1; END",
            f"CREATE TRIGGER g_{t['nome']}_alterar BEFORE UPDATE ON {t['nome']} BEGIN " + " ".join(f"SELECT RAISE(ABORT, {m(x)}) WHERE NOT ({q}) AND coalesce(({v}), 1);" for (q, x), (v, _) in zip(n, a)) + " SELECT 1; END"]
def unicos(t):
    nc = {c["nome"]: coluna(c) for c in t["campos"]}; o = []
    for i, u in enumerate(t.get("nao_repete", []), 1):
        u = u if isinstance(u, dict) else {"campos": u}; w = ["excluido_em IS NULL"]
        for c in [*u["campos"], *u.get("quando", {})]:
            if c not in nc: raise Recusa(f"{t['nome']}: o que não repete usa {c}, que não existe")
        for a, b in u.get("quando", {}).items(): w.append(f"{nc[a]} IS NULL" if b is None else f"{nc[a]} IS NOT NULL" if b == "*" else f"{nc[a]} IN ({', '.join(lit(x) for x in (b if isinstance(b, list) else [b]))})")
        o.append((f"uq_{t['nome']}_{i}", ", ".join(nc[c] for c in u["campos"]), " AND ".join(w), u["campos"]))
    return o
def tabela_sql(t):
    nome_ok(t["nome"]); ns = [c["nome"] for c in t["campos"]]
    if not ns: raise Recusa(f"{t['nome']}: precisa de um campo")
    if len(ns) != len(set(ns)): raise Recusa(f"{t['nome']}: campo repetido")
    cs = ["id TEXT PRIMARY KEY"] + [x for c in t["campos"] for x in campo_sql(c)] + ["criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))", "criado_por_id TEXT REFERENCES ator(id)", "alterado_em TEXT", "alterado_por_id TEXT REFERENCES ator(id)", "excluido_em TEXT", "versao_registro INTEGER NOT NULL DEFAULT 1"]
    return ["CREATE TABLE " + t["nome"] + " (" + ", ".join(cs) + ")"] + [f"CREATE UNIQUE INDEX {n} ON {t['nome']} ({c}) WHERE {w}" for n, c, w, _ in unicos(t)] + [indice(t, c) for c in t["campos"] if c["tipo"] == "referencia"] + guardas(t)
def indice(t, c): return f"CREATE INDEX ix_{t['nome']}_{coluna(c)} ON {t['nome']} ({coluna(c)})"
def mudar(velha, nova, q):
    """Leva uma tabela de um desenho para outro sem perder dado. q(sql) lê o banco. Devolve (sql, o que muda em palavras, avisos)."""
    n = nova["nome"]; va = {c["nome"]: c for c in velha["campos"]}; no = {c["nome"]: c for c in nova["campos"]}; sql, muda, avisos = [], [], []
    if len(no) != len(nova["campos"]): raise Recusa(f"{n}: campo repetido")
    for k in va.keys() - no.keys(): raise Recusa(f"{n}: um campo não é apagado. Esconda {k}, e o dado continua guardado")
    conta = lambda w: q(f"SELECT count(*) FROM {n} WHERE excluido_em IS NULL AND ({w})")[0][0]
    for k, c in no.items():
        v = va.get(k)
        if not v:
            sql += [f"ALTER TABLE {n} ADD COLUMN {x}" for x in campo_sql(c)] + ([indice(nova, c)] if c["tipo"] == "referencia" else []); muda.append(f"{n}: ganha o campo {k}")
            if c.get("obrigatorio") and (x := conta("1=1")): avisos.append(f"{n}: {x} registros antigos ficam sem {k}")
            continue
        if v["tipo"] != c["tipo"] and {v["tipo"], c["tipo"]} != {"texto", "texto_longo"} or v.get("aponta") != c.get("aponta"): raise Recusa(f"{n}: {k} não muda de tipo. Crie um campo novo")
        if c.get("obrigatorio") and not v.get("obrigatorio"):
            muda.append(f"{n}: {k} passa a ser obrigatório")
            if x := conta(("%s_registro" % k if c["tipo"] == "registro" else coluna(c)) + " IS NULL"): avisos.append(f"{n}: {x} registros antigos estão sem {k}")
        if v.get("obrigatorio") and not c.get("obrigatorio"): muda.append(f"{n}: {k} deixa de ser obrigatório")
        if v.get("opcoes") != c.get("opcoes"):
            muda.append(f"{n}: mudam as opções de {k}"); fora = [o for o in v["opcoes"] if o not in c["opcoes"]]
            if fora and (x := conta(f"{coluna(c)} IN ({', '.join(map(lit, fora))})")): avisos.append(f"{n}: {x} registros usam opções que saem de {k}")
        for a, z in (("escondido", "aparece"), ("sigiloso", "é visto pelo agente")):
            if bool(v.get(a)) != bool(c.get(a)): muda.append(f"{n}: {k} {'não ' if c.get(a) else ''}{z}")
        if any(v.get(a) != c.get(a) for a in ("rotulo", "ajuda")): muda.append(f"{n}: muda o texto de {k}")
    if velha.get("regras", []) != nova.get("regras", []):
        muda.append(f"{n}: mudam as regras")
        for r in nova.get("regras", []):
            if r not in velha.get("regras", []) and all(x in va for x in campos_da_regra(r)) and (x := q(f"SELECT count(*) FROM {n} AS z WHERE z.excluido_em IS NULL AND NOT ({regra(nova, r, 'z')})")[0][0]): avisos.append(f"{n}: {x} registros antigos não seguem uma regra nova")
    a, b = unicos(velha), unicos(nova)
    if a != b:
        muda.append(f"{n}: muda o que não pode repetir"); sql += [f"DROP INDEX {x[0]}" for x in a]
        for nm, c, w, cs in b:
            if (nm, c, w, cs) not in a and all(x in va for x in cs) and (x := q(f"SELECT count(*) FROM (SELECT 1 FROM {n} WHERE {w} AND {' AND '.join(k + ' IS NOT NULL' for k in c.split(', '))} GROUP BY {c} HAVING count(*) > 1)")[0][0]): raise Recusa(f"{n}: já há {x} repetições em {', '.join(cs)}. Resolva antes")
            sql.append(f"CREATE UNIQUE INDEX {nm} ON {n} ({c}) WHERE {w}")
    if guardas(velha) != guardas(nova): sql += [f"DROP TRIGGER g_{n}_incluir", f"DROP TRIGGER g_{n}_alterar"] + guardas(nova)
    return sql, muda, avisos
def campos_da_regra(r): return [x for x in [*r.get("campos", []), r.get("campo"), r.get("de") if r["regra"] == "nao_antes" else None, r.get("vezes"), r.get("quantidade"), *r.get("quando", {})] if x]
