// Ponte entre os scripts de conferência (Python) e o D1 local (o mesmo motor do D1 da Cloudflare, rodando no workerd).
// Lê um pedido JSON por linha na entrada e devolve uma resposta JSON por linha na saída.
//   {"op":"consulta","sql":"...","params":[...]}  -> {"ok":true,"colunas":[...],"linhas":[[...]],"meta":{rows_read,rows_written,...}}
//   {"op":"lote","sqls":["...","..."]}             -> {"ok":true,"metas":[...]}   (atômico: se um falha, nada fica)
//   erro                                           -> {"ok":false,"erro":"D1_ERROR: ..."}
// Uso: node scripts/ponte_d1.mjs <pasta do estado local>   (a mesma passada ao wrangler com --persist-to)
import { getPlatformProxy } from "wrangler";
import readline from "node:readline";

const pasta = process.argv[2] ?? ".wrangler/state";
// O Wrangler, com --persist-to <pasta>, guarda em <pasta>/v3; o getPlatformProxy recebe o caminho já com o v3.
const { env, dispose } = await getPlatformProxy({ configPath: "wrangler.jsonc", persist: { path: pasta + "/v3" } });
const db = env.DB;
const responde = (x) => process.stdout.write(JSON.stringify(x) + "\n");
responde({ ok: true, pronto: true });

const rl = readline.createInterface({ input: process.stdin });
for await (const linha of rl) {
  if (!linha.trim()) continue;
  const p = JSON.parse(linha);
  try {
    if (p.op === "consulta") {
      const st = db.prepare(p.sql).bind(...(p.params ?? []));
      const tudo = await st.all();                       // traz o meta (linhas lidas e escritas)
      let colunas = [], linhas = [];
      if (tudo.results.length || /^\s*(select|with|pragma)/i.test(p.sql)) {
        const bruto = await db.prepare(p.sql).bind(...(p.params ?? [])).raw({ columnNames: true }); // a ordem exata das colunas
        colunas = bruto[0] ?? [];
        linhas = bruto.slice(1);
      }
      responde({ ok: true, colunas, linhas, meta: tudo.meta });
    } else if (p.op === "lote") {
      const r = await db.batch(p.sqls.map((s) => db.prepare(s)));
      responde({ ok: true, metas: r.map((x) => x.meta) });
    } else if (p.op === "fim") {
      break;
    } else {
      responde({ ok: false, erro: "op desconhecida: " + p.op });
    }
  } catch (e) {
    responde({ ok: false, erro: String(e?.message ?? e) });
  }
}
await dispose();
