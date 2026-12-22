// Ajusta as migrações geradas pelo drizzle-kit para o D1 (MODELO_FISICO.md, F-10).
// Quando uma mudança recria uma tabela (o SQLite não altera CHECK nem chave estrangeira no lugar), o drizzle-kit
// escreve "PRAGMA foreign_keys=OFF/ON". No D1 isso não vale (a migração roda numa transação) e a migração falha
// se houver dados ligados. O certo no D1 é adiar a conferência das chaves para o fim da migração:
// "PRAGMA defer_foreign_keys = on/off". A proteção continua: se a migração deixar uma ligação quebrada, ela falha inteira.
// Uso: node scripts/ajustar_migracoes.mjs   (o npm run migracao:gerar já chama)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const pasta = "migrations";
let mudou = 0;
for (const nome of readdirSync(pasta).filter((n) => n.endsWith(".sql"))) {
  const caminho = `${pasta}/${nome}`;
  const antes = readFileSync(caminho, "utf8");
  const depois = antes
    .replace(/PRAGMA foreign_keys\s*=\s*OFF;/gi, "PRAGMA defer_foreign_keys = on;")
    .replace(/PRAGMA foreign_keys\s*=\s*ON;/gi, "PRAGMA defer_foreign_keys = off;");
  if (depois !== antes) {
    writeFileSync(caminho, depois);
    mudou++;
    console.log(`ajustada: ${nome}`);
  }
}
const ruins = readdirSync(pasta).filter((n) => n.endsWith(".sql") && /PRAGMA foreign_keys\s*=\s*OFF/i.test(readFileSync(`${pasta}/${n}`, "utf8")));
if (ruins.length) {
  console.error(`ainda desligam as chaves estrangeiras: ${ruins.join(", ")}`);
  process.exit(1);
}
console.log(mudou ? `${mudou} migração(ões) ajustada(s) para o D1` : "nenhuma migração precisou de ajuste");
