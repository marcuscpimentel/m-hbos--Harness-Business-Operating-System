// Grava o gabarito, ou confere se o que está no repositório ainda é o que o motor de prova faz.
// Uso: npm run gabarito:gravar | npm run gabarito:conferir   (precisa de Python 3.11 ou mais novo)
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { comparar, fotografar, type Leitor } from "../../testes/bancada/foto.ts";
import type { Gabarito, Passo } from "../../testes/bancada/gabarito.ts";
import { regrasQuebradas } from "../../testes/bancada/regras.ts";

const raiz = fileURLToPath(new URL("../../", import.meta.url));
const destino = `${raiz}testes/gabarito/`;
const gravar = process.argv[2] === "gravar";
// O banco inteiro de um cenário, para provar a bancada dentro do D1.
const EXEMPLO = "peca_com_versoes";

const abrir = (caminho: string): { ler: Leitor; fechar: () => void } => {
  const banco = new DatabaseSync(caminho, { readOnly: true });
  return { ler: (sql) => banco.prepare(sql).all(), fechar: () => banco.close() };
};
const escrever = (v: unknown): string => `${JSON.stringify(v, null, 1)}\n`;

async function montar(pasta: string): Promise<{ gabarito: Gabarito; exemplo: string }> {
  const dados: { titulo: string; passos: Omit<Passo, "mudou">[] } = JSON.parse(
    readFileSync(join(pasta, "passos.json"), "utf8"),
  );
  const passos: Passo[] = [];
  let antes: string[] = [];
  let exemplo = "";
  let conhecidos = new Set<string>();
  for (const [i, arquivo] of readdirSync(pasta)
    .filter((n) => n.endsWith(".db"))
    .sort()
    .entries()) {
    const { ler, fechar } = abrir(join(pasta, arquivo));
    const { linhas, nomes } = await fotografar(ler);
    const quebradas = await regrasQuebradas(ler);
    if (quebradas.length) throw new Error(`${pasta}, passo ${i}: ${quebradas.join("; ")}`);
    const vazou = [...nomes.keys()].find((id) => linhas.some((l) => l.includes(id)));
    if (vazou) throw new Error(`${pasta}, passo ${i}: o id ${vazou} passou para a foto`);
    // Gêmeos que nascem no mesmo passo só se separariam pela ordem de gravação, que é livre. O cenário precisa de dados diferentes.
    const novosNomes = [...nomes].filter(([id, n]) => !conhecidos.has(id) && / #\d+$/.test(n) && n.includes("/"));
    const nascidos = new Set([...nomes].filter(([id]) => !conhecidos.has(id)).map(([, n]) => n));
    const gemeo = novosNomes.find(([, n]) => nascidos.has(n.replace(/ #\d+$/, "")));
    if (gemeo) throw new Error(`${pasta}, passo ${i}: dois registros nascem iguais (${gemeo[1]})`);
    conhecidos = new Set(nomes.keys());
    const passo = dados.passos[i - 1];
    if (passo) {
      const semIds = JSON.parse(JSON.stringify(passo), (_, v) => (typeof v === "string" ? (nomes.get(v) ?? v) : v));
      passos.push({ ...semIds, mudou: comparar(antes, linhas) });
    } else if (linhas.length) throw new Error(`${pasta}: o banco não começa vazio`);
    antes = linhas;
    if (pasta.endsWith(EXEMPLO) && i === dados.passos.length) {
      const tabelas = (await ler("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")).map(
        (r) => `${r.name}`,
      );
      const banco: Record<string, unknown> = {};
      for (const t of tabelas) {
        const registros = await ler(`SELECT * FROM ${t} ORDER BY rowid`);
        if (registros.length) banco[t] = registros;
      }
      exemplo = `${JSON.stringify(banco)}\n`;
    }
    fechar();
  }
  return { gabarito: { titulo: dados.titulo, passos }, exemplo };
}

const temporaria = mkdtempSync(join(tmpdir(), "mhbos-gabarito-"));
const novos = new Map<string, string>();
try {
  execFileSync("python3", [`${raiz}ferramentas/gabarito/gravar.py`, `${raiz}specs`, temporaria], { stdio: "inherit" });
  for (const nome of readdirSync(temporaria).sort()) {
    const { gabarito, exemplo } = await montar(join(temporaria, nome));
    novos.set(`${nome}.json`, escrever(gabarito));
    if (exemplo) novos.set("banco_de_exemplo.json", exemplo);
  }
} finally {
  rmSync(temporaria, { recursive: true });
}

if (gravar) {
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  for (const [nome, conteudo] of novos) writeFileSync(destino + nome, conteudo);
  console.log(`gravados ${novos.size} arquivos em testes/gabarito`);
} else {
  const daqui = new Set(readdirSync(destino));
  const erros = [
    ...[...novos]
      .filter(([n, c]) => !daqui.has(n) || readFileSync(destino + n, "utf8") !== c)
      .map(([n]) => `${n} está diferente`),
    ...[...daqui].filter((n) => !novos.has(n)).map((n) => `${n} não sai do motor de prova`),
  ];
  console.log(
    `${erros.length ? "FALHOU" : "PASSOU"}  o gabarito é o que o motor de prova faz: ${novos.size - 1} cenários`,
  );
  for (const e of erros) console.log(`        ${e}`);
  if (erros.length) process.exit(1);
}
