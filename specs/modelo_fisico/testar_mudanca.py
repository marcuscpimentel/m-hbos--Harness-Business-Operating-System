"""Testa o caminho de uma mudança de esquema com dados no banco (F-10 do MODELO_FISICO.md).

Num SQLite, mudar uma regra CHECK ou uma chave estrangeira obriga a recriar a tabela. O teste usa o caso mais
difícil: recriar `contato`, que é apontada por quase todo o resto, com os dados de exemplo já no D1.

1. copia o projeto para uma pasta temporária e o cenário "base" (migrações + dados de exemplo);
2. muda o schema.ts da cópia: um valor novo na lista de tipos de contato (só para o teste);
3. gera a migração com o drizzle-kit e confere que ela recria a tabela;
4. aplica SEM o ajuste do D1: tem de falhar (é o que acontece com o SQL puro do drizzle-kit);
5. aplica COM o ajuste (scripts/ajustar_migracoes.mjs): tem de passar, sem ligação quebrada e sem perder registro;
6. aplica uma migração que quebraria ligações: tem de falhar inteira (a proteção continua).

Uso:  python3 testar_mudanca.py   (depois do rodar_no_d1.py, que cria o cenário "base")
"""
import glob
import json
import os
import shutil
import sqlite3
import subprocess
import tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
PROJETO = os.path.join(AQUI, "projeto")
AMB = {**os.environ, "WRANGLER_SEND_METRICS": "false", "CI": "1", "NO_COLOR": "1"}


def roda(cwd, *cmd):
    r = subprocess.run(list(cmd), cwd=cwd, env=AMB, capture_output=True, text=True)
    return r.returncode == 0, r.stdout + r.stderr


def banco(pasta):
    return [a for a in glob.glob(os.path.join(pasta, "v3", "d1", "miniflare-D1DatabaseObject", "*.sqlite")) if "metadata" not in a][0]


def contar(arq):
    c = sqlite3.connect(f"file:{arq}?mode=ro", uri=True)
    tabs = [t for (t,) in c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name <> 'd1_migrations'")]
    return {t: c.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in tabs}, c.execute("PRAGMA foreign_key_check").fetchall(), \
        [m for (m,) in c.execute("SELECT name FROM d1_migrations ORDER BY id")]


def main():
    tmp = tempfile.mkdtemp(prefix="mudanca_")
    for x in ("package.json", "drizzle.config.ts", "wrangler.jsonc", "tsconfig.json", "src", "migrations", "scripts"):
        (shutil.copytree if os.path.isdir(os.path.join(PROJETO, x)) else shutil.copy)(os.path.join(PROJETO, x), os.path.join(tmp, x))
    os.symlink(os.path.join(PROJETO, "node_modules"), os.path.join(tmp, "node_modules"))
    base = os.path.join(PROJETO, ".wrangler", "cenarios", "base")
    estado = os.path.join(tmp, "estado")
    shutil.copytree(base, estado)
    antes, _, _ = contar(banco(estado))

    s = open(os.path.join(tmp, "src", "schema.ts"), encoding="utf-8").read()
    s = s.replace("""check("ck_contato__tipo_valores", sql`tipo IN ('interno', 'externo')`)""",
                  """check("ck_contato__tipo_valores", sql`tipo IN ('interno', 'externo', 'teste')`)""")
    open(os.path.join(tmp, "src", "schema.ts"), "w", encoding="utf-8").write(s)
    ok, out = roda(tmp, "npx", "drizzle-kit", "generate", "--name", "teste_mudanca")
    sql = open(glob.glob(os.path.join(tmp, "migrations", "0001_*.sql"))[0], encoding="utf-8").read()
    recria = "__new_contato" in sql and "DROP TABLE `contato`" in sql
    desliga = "PRAGMA foreign_keys=OFF" in sql

    aplicar = ("npx", "wrangler", "d1", "migrations", "apply", "mhbos", "--local", "--persist-to", estado)
    sem_ajuste_ok, out1 = roda(tmp, *aplicar)
    ok_aj, out_aj = roda(tmp, "node", "scripts/ajustar_migracoes.mjs")
    com_ajuste_ok, out2 = roda(tmp, *aplicar)
    depois, fk, migs = contar(banco(estado))

    with open(os.path.join(tmp, "migrations", "0002_teste_quebra.sql"), "w") as f:
        f.write("PRAGMA defer_foreign_keys = on;\nDELETE FROM contato WHERE id = 'ct_x';\n")
    quebra_ok, out3 = roda(tmp, *aplicar)
    final, _, migs_final = contar(banco(estado))

    res = {
        "migracao_recria_a_tabela": recria,
        "drizzle_kit_desliga_as_chaves": desliga,
        "sem_ajuste_falhou": not sem_ajuste_ok and "FOREIGN KEY constraint failed" in out1,
        "com_ajuste_passou": ok_aj and com_ajuste_ok,
        "registros_iguais": antes == depois,
        "ligacoes_quebradas": len(fk),
        "migracoes": migs,
        "quebra_barrada": not quebra_ok and final.get("contato") == antes.get("contato") and "0002_teste_quebra.sql" not in migs_final,
        "registros": sum(antes.values()),
    }
    res["passou"] = all([recria, desliga, res["sem_ajuste_falhou"], res["com_ajuste_passou"], res["registros_iguais"],
                         res["ligacoes_quebradas"] == 0, res["quebra_barrada"]])
    json.dump(res, open(os.path.join(AQUI, "teste_mudanca.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    shutil.rmtree(tmp, ignore_errors=True)
    print(("PASSOU" if res["passou"] else "FALHOU") + " · " + json.dumps(res, ensure_ascii=False))
    raise SystemExit(0 if res["passou"] else 1)


if __name__ == "__main__":
    main()
