// Ajusta as migrações que o drizzle-kit escreve para elas funcionarem no D1 (specs/BANCO.md, F-10).
// Para mudar uma regra de uma tabela, o drizzle-kit recria a tabela e desliga as chaves estrangeiras com
// "PRAGMA foreign_keys". No D1 isso não vale, porque a migração roda numa transação. O certo é adiar a conferência
// das chaves para o fim. A proteção continua: se sobrar uma ligação quebrada, a migração falha inteira.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const pasta = new URL("../../db/migrations/", import.meta.url).pathname;

for (const nome of readdirSync(pasta).filter((n) => n.endsWith(".sql"))) {
  const antes = readFileSync(pasta + nome, "utf8");
  const depois = antes
    .replace(/PRAGMA foreign_keys\s*=\s*OFF;/gi, "PRAGMA defer_foreign_keys = on;")
    .replace(/PRAGMA foreign_keys\s*=\s*ON;/gi, "PRAGMA defer_foreign_keys = off;");
  if (depois !== antes) {
    writeFileSync(pasta + nome, depois);
    console.log(`ajustada: ${nome}`);
  }
}
