// Deixa o D1 dos testes vazio e com as tabelas do motor, e carrega um banco gravado pelo motor de prova.
import { applyD1Migrations, env, reset } from "cloudflare:test";
import type { D1Database } from "@cloudflare/workers-types";
import type { Leitor, Linha } from "../bancada/foto.ts";

export async function bancoVazio(): Promise<D1Database> {
  await reset();
  await applyD1Migrations(env.DB, env.MIGRACOES);
  return env.DB;
}

export const leitor =
  (db: D1Database): Leitor =>
  async (sql) =>
    (await db.prepare(sql).all<Linha>()).results;

export async function carregar(db: D1Database, tabelas: Record<string, Linha[]>): Promise<void> {
  const comandos = [db.prepare("PRAGMA defer_foreign_keys=on")];
  for (const [tabela, registros] of Object.entries(tabelas)) {
    for (const r of registros) {
      const colunas = Object.keys(r);
      comandos.push(
        db
          .prepare(`INSERT INTO ${tabela}(${colunas.join(",")}) VALUES(${colunas.map(() => "?").join(",")})`)
          .bind(...Object.values(r)),
      );
    }
  }
  await db.batch(comandos);
}
