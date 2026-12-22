"""O mesmo motor, no D1 local (o banco da Cloudflare rodando aqui), com três anos de histórico. Conta linhas lidas e escritas."""
import json, os, re, shutil, sqlite3, subprocess, sys, copy, datetime as dt, collections
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(os.path.dirname(AQUI),'formatos')]; PASTA = os.path.join(AQUI, "d1"); ESTADO = "/tmp/d1motor"
import nucleo as N; from nucleo import Nucleo, Conflito; from pecas import *
import importlib
sys.argv = ["x", "1"]; import io, contextlib
with contextlib.redirect_stdout(io.StringIO()): import prova_motor as PM
AMB = {**os.environ, "WRANGLER_SEND_METRICS": "false", "CI": "1", "NO_COLOR": "1"}
def wr(*a): r = subprocess.run(["npx", "wrangler", *a], cwd=PASTA, env=AMB, capture_output=True, text=True); assert r.returncode == 0, r.stdout[-1500:] + r.stderr[-1500:]
def lit(v): return "NULL" if v is None else str(int(v)) if isinstance(v, bool) else repr(v) if isinstance(v, (int, float)) else "'" + str(v).replace("'", "''") + "'"
def cheio(sql, a): it = iter(a); return re.sub(r"\?", lambda m: lit(next(it)), sql)
# 1. três anos: um mês de trabalho de verdade, feito pelo motor, copiado 36 vezes
FLUXOS_MES = 90; MESES = 36
b = PM.novo(*PM.TODOS); vez = {}
def resp(r, o): p = o["processo_id"]; f = b.um("SELECT fluxo_aplicado_id f FROM processo_aplicado WHERE id=?", p)["f"]; vez[f] = vez.get(f, 0) + 1; return {"resposta": "mudanca_na_arte" if vez[f] == 1 and hash(f) % 3 == 0 else "aprovado", "comentario": "x" * 80}
for i in range(FLUXOS_MES): b.aplicar_fluxo("post_para_cliente", {"tema": f"tema {i}", "cliente": {"tabela": "cliente", "id": f"c{i % 15}"}}, assunto_entidade="cliente", assunto_id=f"c{i % 15}"); PM.anda(b, {"resposta": resp}, {})
c = b.c; EX = ["fluxo_aplicado", "processo_aplicado", "ligacao_aplicada", "etapa", "ponto_ancoragem", "execucao", "entrega", "informacao_compartilhada", "evento_sistema", "evento_historico"]
c.execute("PRAGMA foreign_keys=OFF"); c.execute("BEGIN"); ids = {t: [r[0] for r in c.execute(f"SELECT id FROM {t}")] for t in EX}
c.execute("CREATE TEMP TABLE m(id TEXT PRIMARY KEY)"); [c.execute("INSERT OR IGNORE INTO m VALUES(?)", (x,)) for t in EX for x in ids[t]]
no = max(r[0] for r in c.execute("SELECT max(ordem) FROM evento_sistema"))
for t in EX:
    cols = [r[1] for r in c.execute(f"PRAGMA table_info({t})")]; linhas = [tuple(r) for r in c.execute(f"SELECT * FROM {t}")]; todos = {x for v in ids.values() for x in v}
    for k in range(1, MESES):
        def tr(cn, v):
            if cn == "ordem" and t == "evento_sistema": return v + no * k
            if isinstance(v, str) and v in todos: return f"{v}m{k:02d}"
            if isinstance(v, str) and re.match(r"2027-01-\d\d", v): d = dt.date(2027, 1, 4) - dt.timedelta(days=30 * k); return str(d) + v[10:]
            return v
        c.executemany(f"INSERT INTO {t} VALUES({','.join('?' * len(cols))})", [tuple(tr(cn, v) for cn, v in zip(cols, r)) for r in linhas])
c.execute("DROP TABLE m"); c.execute("COMMIT"); tot = {t: c.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in EX}
print("três anos:", tot, "total", sum(tot.values()))
# 2. levar para o D1
shutil.rmtree(ESTADO, ignore_errors=True); wr("d1", "migrations", "apply", "mhbos", "--local", "--persist-to", ESTADO)
tabs = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")]
arq = "/tmp/dados.sql"
with open(arq, "w") as f:
    f.write("PRAGMA defer_foreign_keys=on;\n")
    for t in tabs:
        cols = [r[1] for r in c.execute(f"PRAGMA table_info({t})")]
        for r in c.execute(f"SELECT * FROM {t}"): f.write(f"INSERT INTO {t}({','.join(cols)}) VALUES({','.join(lit(v) for v in tuple(r))});\n")
wr("d1", "execute", "mhbos", "--local", "--persist-to", ESTADO, "--file", arq, "--yes")
p = subprocess.Popen(["node", "ponte_d1.mjs", ESTADO], cwd=PASTA, env=AMB, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1); p.stdout.readline()
def ped(x): p.stdin.write(json.dumps(x) + "\n"); p.stdin.flush(); return json.loads(p.stdout.readline())
class NoD1(Nucleo):
    def __init__(s): s.lidas = s.escritas = 0; s.hoje = dt.date(2027, 1, 5); s.n = 90_000_000; s.queda = None; s.lotes = 0; s.por = collections.Counter()
    def q(s, sql, *a):
        r = ped({"op": "consulta", "sql": cheio(sql, a)}); assert r["ok"], r["erro"] + sql; s.lidas += r["meta"]["rows_read"]; s.por[re.sub(r"\s+", " ", sql)[:110]] += r["meta"]["rows_read"]; return [dict(zip(r["colunas"], l)) for l in r["linhas"]]
    def lote(s, l):
        r = ped({"op": "lote", "sqls": [cheio(*x) for x in l]}); s.lotes += 1
        if not r["ok"]:
            if "evento_historico.entidade_id" in r["erro"] or "UNIQUE" in r["erro"]: raise Conflito(r["erro"])
            raise RuntimeError(r["erro"])
        for m in r["metas"]: s.lidas += m["rows_read"]; s.escritas += m["rows_written"]
d = NoD1(); res = {}
def mede(nome, f): d.lidas = d.escritas = 0; d.por.clear(); x = f(); res[nome] = (d.lidas, d.escritas); print(f"{nome}: {d.lidas} lidas, {d.escritas} escritas", [(v, k) for k, v in d.por.most_common(2) if v > 60]); return x
fid = mede("começar um fluxo", lambda: d.aplicar_fluxo("post_para_cliente", {"tema": "novo", "cliente": {"tabela": "cliente", "id": "c1"}}, assunto_entidade="cliente", assunto_id="c1"))
e = mede("agente pega a próxima etapa", d.assumir); mede("agente entrega a etapa", lambda: d.entregar(e["id"], {"texto": "a"}))
e = d.assumir(); d.entregar(e["id"], {"legenda": "b"}); e = d.assumir(); d.entregar(e["id"], {"arquivos": ["z.png"]}); o = d.um("SELECT id FROM ponto_ancoragem WHERE estado='aguardando_validacao'")
mede("você aprova, o processo termina e o próximo começa", lambda: d.decidir(o["id"], True)); mede("agente olha a fila vazia", d.assumir)
mede("relógio (a cada 15 min)", d.relogio)
v = d.um("SELECT * FROM etapa WHERE estado='pronta' LIMIT 1"); d.lote(d.muda("etapa", v, prioridade=1))
try: d.lote(d.muda("etapa", v, prioridade=2)); guarda = False
except Conflito: guarda = True
print("a guarda derruba o lote inteiro no D1:", guarda, d.um("SELECT prioridade p FROM etapa WHERE id=?", v["id"]))
PM.anda(d, {"resposta": lambda r, o: {"resposta": "aprovado", "comentario": ""}}, {}); fim = d.um("SELECT estado FROM fluxo_aplicado WHERE id=?", fid)["estado"]; print("o fluxo inteiro terminou no D1:", fim)
mx = d.um("SELECT max(ordem) m FROM evento_sistema")["m"]
CONS = {"avisos novos (a cada 30 s)": f"SELECT * FROM evento_sistema WHERE ordem>{mx - 3} ORDER BY ordem LIMIT 50", "o que tenho para hoje": "SELECT * FROM etapa WHERE estado IN('pronta','em_andamento','esperando') AND excluido_em IS NULL", "pontos que esperam você": "SELECT * FROM ponto_ancoragem WHERE estado IN('aguardando_validacao','parado')", "linha do tempo de um processo": "SELECT * FROM evento_historico WHERE entidade='processo_aplicado' AND entidade_id=(SELECT id FROM processo_aplicado WHERE fluxo_aplicado_id='%s' LIMIT 1) ORDER BY momento" % fid, "trabalho aberto de um cliente": "SELECT * FROM processo_aplicado WHERE assunto_entidade='cliente' AND assunto_id='c1' AND estado IN('planejado','em_andamento')", "últimos 20 trabalhos de um cliente": "SELECT * FROM fluxo_aplicado WHERE assunto_entidade='cliente' AND assunto_id='c1' AND estado='concluido' ORDER BY criado_em DESC LIMIT 20", "atrasados": "SELECT * FROM processo_aplicado WHERE estado='em_andamento' AND tipo_prazo='rigido' AND prazo_final<'2027-01-05'", "o que mudou hoje": "SELECT * FROM evento_historico WHERE momento>='2027-01-05' LIMIT 200", "o que para se eu desligar um esquema": "SELECT * FROM uso_peca WHERE peca='tabela' AND peca_nome='Clientes'"}
for k, sql in CONS.items(): mede(k, lambda: d.q(sql))
dia = {"avisos novos (a cada 30 s)": 2880, "relógio (a cada 15 min)": 96, "agente olha a fila vazia": 120, "agente pega a próxima etapa": 80, "agente entrega a etapa": 80, "você aprova, o processo termina e o próximo começa": 30, "começar um fluxo": 10, "o que tenho para hoje": 60, "pontos que esperam você": 40, "linha do tempo de um processo": 20, "trabalho aberto de um cliente": 20, "últimos 20 trabalhos de um cliente": 10, "atrasados": 30, "o que mudou hoje": 5}
L_, E_ = sum(res[k][0] * n for k, n in dia.items()), sum(res[k][1] * n for k, n in dia.items())
print(f"um dia cheio: {L_} lidas ({L_ / 5e6:.1%} do plano gratuito), {E_} escritas ({E_ / 1e5:.1%})")
json.dump({"tres_anos": tot, "medidas": res, "dia": {"lidas": L_, "escritas": E_, "pct_lidas": round(L_ / 5e4, 2), "pct_escritas": round(E_ / 1e3, 2)}, "guarda_no_d1": guarda, "fluxo_no_d1": fim}, open(os.path.join(AQUI, "medicao_motor.json"), "w"), ensure_ascii=False, indent=1)
p.stdin.write('{"op":"fim"}\n'); p.stdin.close()
