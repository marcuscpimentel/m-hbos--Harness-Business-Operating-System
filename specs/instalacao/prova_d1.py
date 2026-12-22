"""Refaz no D1 local, lote por lote, o que a prova fez: nascer, criar esquema, mudar com dados, instalar, atualizar e core novo."""
import io, contextlib, json, os, re, shutil, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); D1 = os.path.join(os.path.dirname(AQUI), "motor", "d1"); EST = "/tmp/d1inst"
import pacotes as P
def lit(v): return "NULL" if v is None else str(int(v)) if isinstance(v, bool) else repr(v) if isinstance(v, (int, float)) else "'" + str(v).replace("'", "''") + "'"
def cheio(q, a): it = iter(a); return re.sub(r"\?", lambda m: lit(next(it)), q) if a else q
src = open(os.path.join(AQUI, "prova_instalacao.py")).read(); reg = {}; lote0 = P.Empresa.lote
class Con:
    """Anota também os comandos soltos da prova."""
    def __init__(s, c, n): s.__dict__.update(c=c, n=n, dentro=False)
    def execute(s, q, a=()):
        r = s.c.execute(q, a)
        if not s.dentro and re.match(r"\s*(INSERT|UPDATE|DELETE)", q): s.n.append([cheio(q, a)])
        return r
    def __getattr__(s, k): return getattr(s.c, k)
    def __setattr__(s, k, v): setattr(s.c, k, v) if k == "row_factory" else s.__dict__.__setitem__(k, v)
ini0 = P.Empresa.__init__; todas = []
def ini(s, con=None, queda=None): ini0(s, con, queda); s.reg = []; s.c = Con(s.c, s.reg); todas.append(s)
def lote(s, l):
    l = list(l); s.c.dentro = True
    try: lote0(s, l)
    finally: s.c.dentro = False
    s.reg.append([cheio(q, a) for q, a in l])
P.Empresa.__init__ = ini; P.Empresa.lote = lote
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(src.replace("os.path.abspath(__file__)", repr(os.path.join(AQUI, "x"))), "prova", "exec"))
print("prova em SQLite:", o.getvalue().strip().splitlines()[-1]); emp = {"a": a, "n": n}
AMB = {**os.environ, "WRANGLER_SEND_METRICS": "false", "CI": "1", "NO_COLOR": "1"}; shutil.copy(os.path.join(os.path.dirname(AQUI), "motor", "esquema_sqlite.sql"), os.path.join(D1, "migrations", "0000_motor.sql")); certo = 0
for nome, e in emp.items():
    shutil.rmtree(EST, ignore_errors=True); r = subprocess.run(["npx", "wrangler", "d1", "migrations", "apply", "mhbos", "--local", "--persist-to", EST], cwd=D1, env=AMB, capture_output=True, text=True); assert r.returncode == 0, r.stdout[-900:] + r.stderr[-900:]
    p = subprocess.Popen(["node", "ponte_d1.mjs", EST], cwd=D1, env=AMB, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True); p.stdout.readline()
    def fala(x): p.stdin.write(json.dumps(x) + "\n"); p.stdin.flush(); return json.loads(p.stdout.readline())
    at = [x for x in e.c.execute("SELECT id,tipo,nome,criado_em,criado_por_id FROM ator WHERE id IN ('sistema','voce','agente')")]; r = fala(dict(op="lote", sqls=["PRAGMA defer_foreign_keys=on"] + [f"INSERT INTO ator(id,tipo,nome,criado_em,criado_por_id) VALUES({','.join(lit(v) for v in tuple(x))})" for x in at])); assert r["ok"], r
    for l in e.reg:
        if not l: continue
        r = fala(dict(op="lote", sqls=l)); assert r["ok"], (r, l[:3], len(l))
    igual = True
    for tb in [x[0] for x in e.c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")]:
        c = [x[1] for x in e.c.execute(f"PRAGMA table_info({tb})") if not (tb == "marca" and x[1] == "criado_em")]; q = f"SELECT {','.join(c)} FROM {tb} ORDER BY 1" + (",2" if len(c) > 1 else ""); x = fala(dict(op="consulta", sql=q)); y = [list(tuple(z)) for z in e.c.execute(q)]
        if not x["ok"] or x["linhas"] != y: igual = False; print("difere", tb, x.get("erro"), [k for k in zip(x.get("linhas", []), y) if k[0] != k[1]][:2], len(x.get("linhas", [])), len(y))
    neg = fala(dict(op="lote", sqls=["INSERT INTO contato(id,tipo) VALUES('zz','pessoa')"])); certo += igual and not neg["ok"]
    print(nome, "| lotes:", len(e.reg), "| maior lote:", max(map(len, e.reg)), "comandos | maior comando:", max(len(q) for l in e.reg for q in l), "letras | igual ao SQLite:", igual, "| guarda recusa:", neg.get("erro", "")[:90])
    fala(dict(op="fim")) if False else (p.stdin.close(), p.wait())
print("PASSOU" if certo == len(emp) else "FALHOU", "criar, mudar com dados, instalar, atualizar e receber core novo dá o mesmo resultado no D1")
