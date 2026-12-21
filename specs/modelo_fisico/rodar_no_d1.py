"""Roda as perguntas do dia a dia e as regras do protótipo no D1 local, com o banco criado pelas migrações.

Passos:
1. gera de novo o banco de teste do protótipo (SQLite) e roda nele as perguntas e regras: é a referência;
2. exporta os dados de exemplo como SQL (dados/exemplo.sql, os dados fictícios de dezembro de 2026 e janeiro de 2027);
3. cria o cenário "base" no D1 local: migrações do Drizzle + dados de exemplo;
4. roda as mesmas perguntas e regras no D1 e compara com a referência: mesmas colunas, mesmas linhas, mesmas regras barradas.

Uso:  python3 rodar_no_d1.py   ->  escreve resultado_d1_base.json
"""
import json
import os
import re
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import d1_local as D  # noqa: E402

sys.path.insert(0, D.PROTO)
import perguntas as P  # noqa: E402

INTERNAS = re.compile(r"^(_cf_|d1_migrations|sqlite_)")
DADOS = os.path.join(AQUI, "dados")


class ConexaoTeste(D.ConexaoD1):
    """A conexão do D1 para as perguntas do protótipo: esconde as tabelas internas do D1 (d1_migrations, _cf_…)
    na lista de tabelas, como o SQLite puro não as tem."""

    def execute(self, sql, params=()):
        cur = super().execute(sql, params)
        if re.match(r"\s*SELECT name FROM sqlite_master WHERE type='table'\s*$", sql):
            cur._linhas = [r for r in cur._linhas if not INTERNAS.match(r[0])]
        return cur


def tentar_d1(con, sql, params=()):
    """A versão do tentar() para o D1: não há SAVEPOINT, então a escrita vai num lote com um comando que sempre falha.
    O lote é atômico: se a regra barrou, o erro é o dela; se não barrou, o erro é o do comando final e nada fica gravado."""
    try:
        con.lote([sql, "SELECT json('{sentinela')"])
    except D.ErroD1 as e:
        msg = str(e)
        if "malformed JSON" in msg:
            return False, "o banco aceitou"
        return True, msg
    raise SystemExit("o comando-sentinela não falhou")


def num(x):
    """O D1 devolve números de JavaScript: 6.0 vira 6. Para comparar, inteiros iguais contam como iguais."""
    if isinstance(x, list):
        return [num(v) for v in x]
    if isinstance(x, float) and x.is_integer():
        return int(x)
    return x


def referencia_sqlite():
    py = sys.executable
    subprocess.run([py, "gerar_banco.py"], cwd=D.PROTO, check=True, stdout=subprocess.DEVNULL)
    subprocess.run([py, "dados_janeiro_2027.py"], cwd=D.PROTO, check=True, stdout=subprocess.DEVNULL)
    subprocess.run([py, "perguntas.py", "teste.db", "rodada4.json"], cwd=D.PROTO, check=True, stdout=subprocess.DEVNULL)
    return json.load(open(os.path.join(D.PROTO, "rodada4.json"), encoding="utf-8"))


def rodar(con):
    P.tentar = tentar_d1
    perguntas = []
    for q in P.PERGUNTAS:
        antes = len(con.metas)
        r = P.rodar_pergunta(con, q)
        meta = con.metas[-1]
        r["linhas_lidas"] = meta["rows_read"]
        r["consultas"] = len(con.metas) - antes
        perguntas.append(r)
    return perguntas, P.regras(con)


def main():
    ref = referencia_sqlite()
    os.makedirs(DADOS, exist_ok=True)
    exemplo = os.path.join(DADOS, "exemplo.sql")
    n = D.exportar(os.path.join(D.PROTO, "teste.db"), exemplo)
    pasta = D.preparar("base", [exemplo])
    with ConexaoTeste(pasta) as con:
        perguntas, regras = rodar(con)
    difs = []
    rp = {x["id"]: x for x in ref["perguntas"]}
    for q in perguntas:
        a = rp[q["id"]]
        if a["colunas"] != q["colunas"] or num(a["linhas"]) != num(q["linhas"]):
            difs.append(f"{q['id']}: resposta diferente do SQLite")
        if a["ok"] != q["ok"]:
            difs.append(f"{q['id']}: conferência {'passou' if q['ok'] else 'falhou'} no D1 e {'passou' if a['ok'] else 'falhou'} no SQLite")
    rr = {x["id"]: x for x in ref["regras"]}
    for r in regras:
        if rr[r["id"]]["ok"] != r["ok"]:
            difs.append(f"{r['id']}: regra {'passou' if r['ok'] else 'falhou'} no D1 e {'passou' if rr[r['id']]['ok'] else 'falhou'} no SQLite ({r['detalhe'][:120]})")
    ok = sum(x["ok"] for x in perguntas) + sum(x["ok"] for x in regras)
    saida = {"registros_carregados": n, "perguntas": perguntas, "regras": regras, "ok": ok, "n": len(perguntas) + len(regras),
             "iguais_ao_sqlite": not difs, "diferencas": difs}
    json.dump(saida, open(os.path.join(AQUI, "resultado_d1_base.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1, default=str)
    print(f"{n} registros carregados no D1 · {ok}/{saida['n']} perguntas e regras passaram · "
          + ("respostas IGUAIS às do SQLite" if not difs else f"{len(difs)} DIFERENÇAS"))
    for d in difs:
        print("  ", d)
    for r in regras:
        if r["detalhe"].startswith("D1_ERROR"):
            print(f"   {r['id']}: {r['detalhe'][:110]}")
            break
    sys.exit(0 if not difs and ok == saida["n"] else 1)


if __name__ == "__main__":
    main()
