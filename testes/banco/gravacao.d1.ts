import { criarBancoD1, type D1, type Preparado } from "@mhbos/adapter-d1";
import { contar } from "../bancada/banco_contado.ts";
import { contratoDoBanco } from "../contrato/banco.ts";
import { bancoVazio, leitor } from "./preparar.ts";

contratoDoBanco("a gravação segura, no D1", async () => {
  const db = await bancoVazio();
  const ator = (tipo: string) =>
    db
      .prepare("INSERT INTO ator(id,tipo,nome,criado_em,criado_por_id) VALUES(?,?,?,'2027-01-04T12:00:00.000Z',?)")
      .bind(tipo, tipo, tipo, tipo);
  await db.batch(["pessoa", "agente", "sistema"].map(ator));
  const c = contar(db);
  let semLeitura = false;
  const d1: D1 = {
    prepare: (sql) => {
      if (semLeitura && sql.startsWith("SELECT")) throw new Error("o banco não respondeu");
      return c.db.prepare(sql) as unknown as Preparado;
    },
    batch: (comandos) => (c.db as unknown as D1).batch(comandos),
  };
  return {
    banco: criarBancoD1(d1),
    ler: leitor(db),
    cair: c.cair,
    quebrarLeitura: (sim) => {
      semLeitura = sim;
    },
    idas: () => c.gasto.idas,
  };
});
