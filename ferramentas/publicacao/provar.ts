// Depois de publicar, prova que o banco tem as tabelas certas e que a página abre.
// Uso: node ferramentas/publicacao/provar.ts <endereço> [--local]
import { execFileSync } from "node:child_process";
import { setTimeout as esperar } from "node:timers/promises";
import { bancoDasMigracoes, lerEstrutura } from "../banco/estrutura.ts";

const raiz = new URL("../../", import.meta.url).pathname;
const endereco = process.argv[2];
const lugar = process.argv.includes("--local") ? "--local" : "--remote";
if (!endereco) throw new Error("Diga o endereço da página.");

function tabelasDaNuvem(): string[] {
  const saida = execFileSync(
    "npx",
    [
      "wrangler",
      "d1",
      "execute",
      "DB",
      lugar,
      "--json",
      "--config=apps/api/wrangler.jsonc",
      "--command=SELECT name FROM sqlite_master WHERE type = 'table'",
    ],
    { cwd: raiz, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  );
  const [resposta] = JSON.parse(saida) as { results: { name: string }[] }[];
  // As tabelas de controle do SQLite e da Cloudflare não são do sistema.
  return (resposta?.results ?? []).map((t) => t.name).filter((n) => !/^(sqlite_|_cf_|d1_)/.test(n));
}

async function paginaNoAr(url: string): Promise<boolean> {
  // Um endereço novo pode levar alguns minutos para valer.
  for (let tentativa = 1; tentativa <= 30; tentativa++) {
    try {
      const resposta = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (resposta.ok && (await resposta.text()).includes("<h1>mHBOS no ar</h1>")) return true;
      console.log(`tentativa ${tentativa}: a página respondeu ${resposta.status}`);
    } catch (erro) {
      console.log(`tentativa ${tentativa}: ${erro instanceof Error ? erro.message : "sem resposta"}`);
    }
    await esperar(10_000);
  }
  return false;
}

const certas = Object.keys(lerEstrutura(bancoDasMigracoes(`${raiz}db/migrations/`)));
const naNuvem = tabelasDaNuvem();
const faltam = certas.filter((t) => !naNuvem.includes(t));
console.log(
  `${faltam.length ? "FALHOU" : "PASSOU"}  o banco tem ${certas.length - faltam.length} de ${certas.length} tabelas do motor`,
);
if (faltam.length) console.log(`        faltam: ${faltam.join(", ")}`);

const abriu = await paginaNoAr(endereco);
console.log(`${abriu ? "PASSOU" : "FALHOU"}  a página abre em ${endereco}`);

if (faltam.length || !abriu) process.exit(1);
