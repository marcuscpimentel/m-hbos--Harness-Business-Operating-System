// Confere se o banco e os contratos do repositório são os que a pasta specs/ manda.
// Uso: npm run banco:conferir   (precisa de Python 3.11 ou mais novo, para gerar o esquema de novo)
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { bancoDasMigracoes, diferencas, lerEstrutura } from "./estrutura.ts";

const raiz = new URL("../../", import.meta.url).pathname;
const ler = (caminho: string) => readFileSync(caminho, "utf8");
let falhou = false;

function conferir(nome: string, erros: string[]): void {
  console.log(`${erros.length ? "FALHOU" : "PASSOU"}  ${nome}`);
  for (const erro of erros.slice(0, 15)) console.log(`        ${erro}`);
  if (erros.length > 15) console.log(`        e mais ${erros.length - 15}`);
  if (erros.length) falhou = true;
}

// 1. O esquema do Drizzle é gerado do modelo do motor, e nunca editado à mão (F-01).
const temporaria = mkdtempSync(join(tmpdir(), "mhbos-"));
try {
  cpSync(`${raiz}specs/motor`, `${temporaria}/motor`, { recursive: true });
  execFileSync("python3", ["gerar_drizzle.py"], { cwd: `${temporaria}/motor`, stdio: ["ignore", "ignore", "inherit"] });
  const igual = ler(`${temporaria}/motor/d1/src/schema.ts`) === ler(`${raiz}packages/adapters/d1/src/schema.ts`);
  conferir(
    "o esquema do banco é o que o modelo do motor gera",
    igual ? [] : ["packages/adapters/d1/src/schema.ts está diferente"],
  );
} finally {
  rmSync(temporaria, { recursive: true });
}

// 2. Toda mudança do esquema tem a sua migração.
const cache = `${raiz}node_modules/.cache/mhbos/migrations`;
rmSync(cache, { recursive: true, force: true });
mkdirSync(cache, { recursive: true });
cpSync(`${raiz}db/migrations`, cache, { recursive: true });
execFileSync(
  "npx",
  [
    "drizzle-kit",
    "generate",
    "--dialect=sqlite",
    "--schema=./packages/adapters/d1/src/schema.ts",
    `--out=./${relative(raiz, cache)}`,
  ],
  { cwd: raiz, stdio: ["ignore", "ignore", "inherit"] },
);
const antes = new Set(readdirSync(`${raiz}db/migrations`));
conferir(
  "nenhuma mudança do esquema está sem migração",
  readdirSync(cache)
    .filter((n) => !antes.has(n))
    .map((n) => `faltaria a migração ${n}`),
);

// 3. O banco que as migrações criam é o banco da especificação.
const banco = bancoDasMigracoes(`${raiz}db/migrations/`);
const certo = new DatabaseSync(":memory:");
certo.exec(ler(`${raiz}specs/motor/esquema_sqlite.sql`));
const estrutura = lerEstrutura(banco);
const colunas = Object.values(estrutura).reduce((soma, t) => soma + t.colunas.length, 0);
conferir(
  `as migrações criam o banco da especificação: ${Object.keys(estrutura).length} tabelas e ${colunas} colunas`,
  diferencas(lerEstrutura(certo), estrutura),
);
const sql = readdirSync(`${raiz}db/migrations`).filter((n) => n.endsWith(".sql"));
conferir(
  "nenhuma migração desliga as chaves do banco",
  sql.filter((n) => /PRAGMA foreign_keys\s*=\s*OFF/i.test(ler(`${raiz}db/migrations/${n}`))),
);

// 4. Os contratos são os da especificação aprovada.
const [daqui, dela] = [`${raiz}packages/contracts/src/`, `${raiz}specs/contratos/src/`];
const nomes = new Set([...readdirSync(daqui), ...readdirSync(dela)]);
const existe = (pasta: string, nome: string) => readdirSync(pasta).includes(nome);
conferir(
  `os ${readdirSync(dela).length} arquivos de contratos são os da especificação`,
  [...nomes].filter((n) => !existe(daqui, n) || !existe(dela, n) || ler(daqui + n) !== ler(dela + n)),
);

if (falhou) process.exit(1);
