"""D1 local para a etapa 3: monta um banco pelas migrações, carrega dados e consulta pelo mesmo motor do D1.

O D1 local é o do Wrangler (workerd + Miniflare): o mesmo código de banco que roda na Cloudflare, sem conta e sem
internet. Cada cenário fica numa pasta de estado própria (o --persist-to do Wrangler).

Uso como módulo:
    pasta = preparar("base")                      # migrações + dados de exemplo
    with ConexaoD1(pasta) as con:                 # mesma interface mínima do sqlite3 (execute, fetchall, description)
        cur = con.execute("SELECT ...")
        cur.meta["rows_read"]                    # linhas lidas, como o D1 conta (e cobra)
"""
import json
import os
import shutil
import sqlite3
import subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
PROJETO = os.path.join(AQUI, "projeto")
PROTO = os.path.join(AQUI, "..", "prototipo_validacao")
ESTADOS = os.path.join(PROJETO, ".wrangler", "cenarios")
AMBIENTE = {**os.environ, "WRANGLER_SEND_METRICS": "false", "CI": "1", "NO_COLOR": "1"}


def wrangler(*args):
    r = subprocess.run(["npx", "wrangler", *args], cwd=PROJETO, env=AMBIENTE, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"wrangler {' '.join(args)} falhou:\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}")
    return r.stdout


def literal(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "1" if v else "0"
    if isinstance(v, (int, float)):
        return repr(v)
    if isinstance(v, bytes):
        return "X'" + v.hex() + "'"
    return "'" + str(v).replace("'", "''") + "'"


def exportar(db_sqlite, arquivo):
    """Escreve os dados de um banco SQLite como INSERTs com o nome das colunas (sem depender da ordem delas)."""
    con = sqlite3.connect(db_sqlite)
    linhas = ["PRAGMA defer_foreign_keys = on;"]  # as chaves estrangeiras são conferidas no fim do lote (ciclos como ator ↔ contato)
    n = 0
    for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"):
        cur = con.execute(f"SELECT * FROM {t}")
        cols = [d[0] for d in cur.description]
        for r in cur:
            linhas.append(f"INSERT INTO {t} ({', '.join(cols)}) VALUES ({', '.join(literal(v) for v in r)});")
            n += 1
    open(arquivo, "w", encoding="utf-8").write("\n".join(linhas) + "\n")
    return n


def preparar(nome, arquivos_sql=()):
    """Cria o cenário do zero: aplica as migrações e executa os arquivos SQL de dados, na ordem."""
    pasta = os.path.join(ESTADOS, nome)
    shutil.rmtree(pasta, ignore_errors=True)
    os.makedirs(pasta)
    wrangler("d1", "migrations", "apply", "mhbos", "--local", "--persist-to", pasta)
    for a in arquivos_sql:
        wrangler("d1", "execute", "mhbos", "--local", "--persist-to", pasta, "--file", os.path.abspath(a), "--yes")
    return pasta


class Cursor:
    def __init__(self, colunas, linhas, meta):
        self.description = [(c, None, None, None, None, None, None) for c in colunas]
        self._linhas = [tuple(x) for x in linhas]
        self.meta = meta or {}

    def fetchall(self):
        return self._linhas

    def fetchone(self):
        return self._linhas[0] if self._linhas else None

    def __iter__(self):
        return iter(self._linhas)


class ErroD1(sqlite3.DatabaseError):
    pass


class ConexaoD1:
    def __init__(self, pasta):
        self.p = subprocess.Popen(["node", "scripts/ponte_d1.mjs", pasta], cwd=PROJETO, env=AMBIENTE,
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1)
        while True:  # o workerd pode escrever avisos antes de ficar pronto
            linha = self.p.stdout.readline()
            if not linha:
                raise SystemExit("a ponte do D1 não iniciou")
            if linha.startswith("{") and json.loads(linha).get("pronto"):
                break
        self.metas = []  # todas as consultas feitas, com o meta do D1

    def _pede(self, pedido):
        self.p.stdin.write(json.dumps(pedido) + "\n")
        self.p.stdin.flush()
        while True:
            linha = self.p.stdout.readline()
            if not linha:
                raise SystemExit("a ponte do D1 parou")
            if linha.startswith("{"):
                return json.loads(linha)

    def execute(self, sql, params=()):
        r = self._pede({"op": "consulta", "sql": sql, "params": list(params)})
        if not r["ok"]:
            raise ErroD1(r["erro"])
        self.metas.append({"sql": sql, **{k: r["meta"].get(k) for k in ("rows_read", "rows_written")}})
        return Cursor(r["colunas"], r["linhas"], r["meta"])

    def lote(self, sqls):
        """Executa vários comandos de uma vez, de forma atômica (o batch() do D1). Devolve os metas ou levanta ErroD1."""
        r = self._pede({"op": "lote", "sqls": list(sqls)})
        if not r["ok"]:
            raise ErroD1(r["erro"])
        return r["metas"]

    def close(self):
        if self.p.poll() is None:
            try:
                self.p.stdin.write(json.dumps({"op": "fim"}) + "\n")
                self.p.stdin.flush()
                self.p.wait(timeout=20)
            except Exception:
                self.p.kill()

    def __enter__(self):
        return self

    def __exit__(self, *a):
        self.close()
