"""Confere que o banco do D1, criado pelas migrações do Drizzle, é exatamente o modelo lógico.

Cria um banco vazio no D1 local só com as migrações (`wrangler d1 migrations apply --local`, cenário "vazio") e o
compara, tabela por tabela, com o esquema de teste do modelo lógico (modelo_logico/esquema_sqlite.sql, carregado num SQLite em memória):
colunas (tipo, obrigatória, padrão, chave primária), chaves estrangeiras, únicos e índices (com a condição dos
parciais) e regras CHECK (pela expressão).

Uso:  python3 conferir_fisico.py   ->  escreve conferencia_fisico.json e diz o que difere
"""
import collections
import glob
import json
import os
import re
import sqlite3
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
LOGICO = os.path.join(AQUI, "..", "modelo_logico", "esquema_sqlite.sql")
sys.path.insert(0, AQUI)
import d1_local  # noqa: E402
INTERNAS = re.compile(r"^(sqlite_|_cf_|d1_migrations)")


def banco_d1():
    pasta = os.path.join(d1_local.ESTADOS, "vazio", "v3", "d1", "miniflare-D1DatabaseObject")
    if not os.path.isdir(pasta):
        d1_local.preparar("vazio")
    arqs = [a for a in glob.glob(os.path.join(pasta, "*.sqlite")) if not a.endswith("metadata.sqlite")]
    if len(arqs) != 1:
        raise SystemExit(f"esperava um banco local do D1 em {pasta}, achei {len(arqs)}")
    return arqs[0]


def norm(s):
    s = (s or "").replace("`", "").replace('"', "")
    s = re.sub(r"\s+", " ", s).strip()
    while s.startswith("(") and s.endswith(")") and fecha(s, 0) == len(s) - 1:
        s = s[1:-1].strip()
    return s


def fecha(s, i):
    n = 0
    for j in range(i, len(s)):
        n += {"(": 1, ")": -1}.get(s[j], 0)
        if n == 0:
            return j
    return -1


def checks(sql):
    out = []
    for m in re.finditer(r"\bCHECK\s*\(", sql, re.I):
        i = m.end() - 1
        out.append(norm(sql[i:fecha(sql, i) + 1]))
    return sorted(out)


def descrever(con):
    d = {}
    tabelas = [r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name") if not INTERNAS.match(r[0])]
    for t in tabelas:
        sql = con.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name=?", (t,)).fetchone()[0]
        cols = {}
        for _, nome, tipo, notnull, dflt, pk in con.execute(f"PRAGMA table_info({t})"):
            cols[nome] = {"tipo": tipo.upper(), "obrigatoria": bool(notnull or pk), "padrao": norm(dflt) if dflt is not None else None, "pk": pk}
        fks = sorted({(r[3], r[2], r[4], r[5], r[6]) for r in con.execute(f"PRAGMA foreign_key_list({t})")})
        idx = {}
        for _, nome, unico, origem, parcial in con.execute(f"PRAGMA index_list({t})"):
            if origem == "pk":
                continue
            icols = [r[2] for r in con.execute(f"PRAGMA index_info({nome})")]
            isql = con.execute("SELECT sql FROM sqlite_master WHERE type='index' AND name=?", (nome,)).fetchone()[0] or ""
            onde = norm(isql.split(" WHERE ", 1)[1]) if " WHERE " in isql else ""
            idx[nome] = {"unico": bool(unico), "cols": icols, "onde": onde}
        d[t] = {"cols": cols, "fks": [list(x) for x in fks], "indices": idx, "checks": checks(sql)}
    return d


def comparar(log, fis):
    dif, notas = [], collections.Counter()
    for t in sorted(set(log) | set(fis)):
        if t not in fis:
            dif.append(f"{t}: falta no D1")
            continue
        if t not in log:
            dif.append(f"{t}: sobra no D1")
            continue
        a, b = log[t], fis[t]
        for c in sorted(set(a["cols"]) | set(b["cols"])):
            ca, cb = a["cols"].get(c), b["cols"].get(c)
            if ca is None or cb is None:
                dif.append(f"{t}.{c}: {'falta' if cb is None else 'sobra'} no D1")
            elif ca != cb:
                dif.append(f"{t}.{c}: lógico {ca} × D1 {cb}")
        if a["fks"] != b["fks"]:
            dif.append(f"{t}: chaves estrangeiras diferentes: lógico {a['fks']} × D1 {b['fks']}")
        for i in sorted(set(a["indices"]) | set(b["indices"])):
            if a["indices"].get(i) != b["indices"].get(i):
                dif.append(f"{t}: índice {i}: lógico {a['indices'].get(i)} × D1 {b['indices'].get(i)}")
        if a["checks"] != b["checks"]:
            dif.append(f"{t}: regras diferentes: só no lógico {sorted(set(a['checks']) - set(b['checks']))}; só no D1 {sorted(set(b['checks']) - set(a['checks']))}")
        notas["colunas"] += len(b["cols"])
        notas["chaves estrangeiras"] += len(b["fks"])
        notas["índices"] += sum(1 for x in b["indices"].values() if not x["unico"])
        notas["únicos"] += sum(1 for x in b["indices"].values() if x["unico"])
        notas["únicos parciais"] += sum(1 for x in b["indices"].values() if x["unico"] and x["onde"])
        notas["regras CHECK"] += len(b["checks"])
    notas["tabelas"] = len(fis)
    return dif, dict(notas)


def main():
    d1_local.preparar("vazio")  # sempre do zero, com as migrações atuais
    log_con = sqlite3.connect(":memory:")
    log_con.executescript(open(LOGICO, encoding="utf-8").read())
    fis_con = sqlite3.connect(f"file:{banco_d1()}?mode=ro", uri=True)
    log, fis = descrever(log_con), descrever(fis_con)
    # A chave primária de texto aceita vazio no SQLite se não disser NOT NULL; o Drizzle sempre diz. Conta como obrigatória nos dois.
    dif, contagem = comparar(log, fis)
    migracoes = [r[0] for r in fis_con.execute("SELECT name FROM d1_migrations ORDER BY id")]
    saida = {"iguais": not dif, "diferencas": dif, "contagem": contagem, "migracoes_aplicadas": migracoes}
    json.dump(saida, open(os.path.join(AQUI, "conferencia_fisico.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(("IGUAIS ao modelo lógico" if not dif else f"{len(dif)} DIFERENÇAS") + " · " + ", ".join(f"{v} {k}" for k, v in contagem.items())
          + f" · migrações: {migracoes}")
    for x in dif[:40]:
        print("  ", x)
    sys.exit(0 if not dif else 1)


if __name__ == "__main__":
    main()
