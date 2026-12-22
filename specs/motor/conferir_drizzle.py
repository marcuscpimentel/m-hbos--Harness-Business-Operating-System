"""Refaz a migração pelo Drizzle e confere se o banco que ela cria é igual ao do motor: colunas, chaves, índices e regras.
Uso: python3 conferir_drizzle.py   (antes: cd d1 && npm ci)"""
import glob, os, re, shutil, sqlite3, subprocess, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__)); D1 = os.path.join(AQUI, "d1")
subprocess.run(["python3", os.path.join(AQUI, "gerar_drizzle.py")], check=True, stdout=subprocess.DEVNULL)
SAIDA = tempfile.mkdtemp(prefix="drizzle_", dir=D1); rel = os.path.basename(SAIDA)
def npx(*a):
    r = subprocess.run(["npx", *a], cwd=D1, capture_output=True, text=True, env={**os.environ, "CI": "1"}); assert r.returncode == 0, (r.stdout + r.stderr)[-1500:]
try:
    npx("tsc", "--noEmit"); npx("drizzle-kit", "generate", "--name", "motor", "--dialect", "sqlite", "--schema", "./src/schema.ts", "--out", "./" + rel)
    sql = open(glob.glob(SAIDA + "/*.sql")[0], encoding="utf-8").read()
finally: shutil.rmtree(SAIDA)
novo = sqlite3.connect(":memory:"); novo.executescript(sql.replace("--> statement-breakpoint", "")); base = sqlite3.connect(":memory:"); base.executescript(open(os.path.join(AQUI, "esquema_sqlite.sql"), encoding="utf-8").read())
limpa = lambda s: re.sub(r"[\s`\"]", "", re.sub(r"[`\"]?\w+[`\"]?\.(?=[`\"]?\w)", "", s or "")).lower()
def regras(s):
    out = []
    for m in re.finditer(r"CHECK\s*\(", s or "", re.I):
        n, i = 1, m.end()
        while n: n += {"(": 1, ")": -1}.get(s[i], 0); i += 1
        out.append(limpa(s[m.end():i - 1]))
    return sorted(out)
def foto(c):
    f = {}
    for (t, s) in c.execute("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").fetchall():
        idx = sorted((bool(u), tuple(x[2] for x in c.execute(f"PRAGMA index_info('{n}')")), limpa((c.execute("SELECT sql FROM sqlite_master WHERE name=?", (n,)).fetchone()[0] or "").partition(" WHERE ")[2]) if p else "") for _, n, u, o, p in c.execute(f"PRAGMA index_list('{t}')") if o != "pk")
        f[t] = dict(colunas=[(r[1], r[2].upper(), r[3] or int(r[5] > 0), limpa(r[4]), r[5]) for r in c.execute(f"PRAGMA table_info('{t}')")], chaves=sorted((r[3], r[2]) for r in c.execute(f"PRAGMA foreign_key_list('{t}')")), indices=idx, regras=regras(s))
    return f
a, b = foto(novo), foto(base); dif = [f"{t}.{k}: {set(map(str, a[t][k])) ^ set(map(str, b[t][k]))}" for t in b if t in a for k in b[t] if a[t][k] != b[t][k]] + [f"tabela {t}" for t in set(a) ^ set(b)]
s = lambda k: sum(len(x[k]) for x in b.values())
print("FALHOU" if dif else "PASSOU", f"o esquema Drizzle cria o mesmo banco do motor: {len(b)} tabelas, {s('colunas')} colunas, {s('chaves')} chaves, {s('indices')} índices, {s('regras')} regras"); [print("  -", x[:300]) for x in dif[:12]]; raise SystemExit(bool(dif))
