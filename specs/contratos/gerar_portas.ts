// Monta as portas a partir do catálogo, confere cada uma e preenche os blocos gerados do ../CONTRATOS.md.
//   portas/openapi.json (a API) · portas/mcp.json (as ferramentas do agente) · portas/canal.json (o aviso que acorda o agente) · portas/acoes.json (as ações dos essenciais)
// Uso: node gerar_portas.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as z from "zod";
import { ACOES, OPERACOES } from "./src/index.ts";
import * as P from "./src/portas.ts";
const AQUI = new URL(".", import.meta.url).pathname, falhas: string[] = [], falha = (m: string) => falhas.push(m);
const api = P.documentoOpenApi("2.0"), rotas = Object.entries(api.paths as Record<string, Record<string, any>>).flatMap(([caminho, ms]) => Object.entries(ms).map(([metodo, o]) => ({ nome: o.operationId as string, metodo, caminho, o })));
const resolve = (doc: any, ref: string) => ref.slice(2).split("/").reduce((o: any, k) => o?.[k.replace(/~1/g, "/").replace(/~0/g, "~")], doc) !== undefined;
const andar = (x: any, raiz: any, onde: string): void => { if (Array.isArray(x)) x.forEach((y) => andar(y, raiz, onde)); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { if (k === "$ref" && typeof v === "string" && !resolve(raiz, v)) falha(`${onde}: referência quebrada ${v}`); andar(v, raiz, onde); } };
andar(api, api, "API");
for (const r of rotas) {
  const grava = !OPERACOES[r.nome].leitura, ps = r.o.parameters ?? [];
  if (["get", "delete"].includes(r.metodo) && r.o.requestBody) falha(`${r.nome}: ${r.metodo} com corpo`);
  if (r.metodo === "get" && grava) falha(`${r.nome}: GET que grava`);
  if (grava !== ps.some((p: any) => p.$ref === "#/components/parameters/ChaveRepeticao")) falha(`${r.nome}: chave de repetição trocada`);
  for (const m of r.caminho.matchAll(/\{(\w+)\}/g)) if (!ps.some((p: any) => p.in === "path" && p.name === m[1])) falha(`${r.nome}: {${m[1]}} sem parâmetro`);
}
const mcp = P.ferramentasMcp();
for (const f of mcp) {
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(f.name)) falha(`MCP: nome ${f.name}`);
  if (!f.description || f.description.length > 500) falha(`MCP: descrição de ${f.name} (${f.description.length})`);
  if (f.inputSchema.type !== "object" || f.outputSchema.type !== "object") falha(`MCP: ${f.name} não é objeto`);
  if (f.operacao && !OPERACOES[f.operacao].leitura && !(f.inputSchema.required ?? []).includes("chave_repeticao")) falha(`MCP: ${f.name} grava sem chave de repetição`);
  andar(f.inputSchema, f.inputSchema, f.name); andar(f.outputSchema, f.outputSchema, f.name);
}
const DIR = AQUI + "portas/"; mkdirSync(DIR, { recursive: true });
const grava = (n: string, o: unknown) => writeFileSync(DIR + n, JSON.stringify(o, null, 1) + "\n"), lista = mcp.map(({ operacao: _, ...f }) => f), mil = Math.round(JSON.stringify(lista).length / 1000);
grava("openapi.json", api); grava("mcp.json", { servidor: { name: "mhbos", version: "2.0", instructions: P.INSTRUCOES_MCP }, ferramentas: lista }); grava("acoes.json", P.acoesPublicadas());
grava("canal.json", { canal: P.CANAL, iniciador: P.INICIADOR, avisos: Object.fromEntries(Object.entries(P.AVISOS_DO_CANAL).map(([t, c]) => [t, { vai_ao_agente: typeof c.vai === "function" ? "depende dos dados" : c.vai, texto: c.texto }])), acordar_o_agente: P.ACORDAR_O_AGENTE });
// ---------------------------------------------------------------- documento
const PORTA: Record<string, string> = { tela: "você", mcp: "agente", json: "JSON", efeito: "efeito", sistema: "sistema", programa: "programa", externo: "de fora" }, MODO: Record<string, string> = { direto: "faz na hora", sugestao: "vira sugestão", nunca: "não faz" };
const linhas = Object.entries(OPERACOES).map(([n, o]) => `| ${o.grupo} | \`${n}\` | ${o.descricao.replaceAll("|", "/")} | ${o.portas.map((p) => PORTA[p] ?? p).join(", ")} | ${o.leitura ? (o.agente === "nunca" ? "não vê" : "só lê") : o.portas.includes("mcp") || o.agente === "nunca" ? MODO[o.agente] : "não faz"} |`);
const blocos: Record<string, string> = {
  operacoes: ["| Grupo | Operação | O que faz | Quem chama | O agente |", "|---|---|---|---|---|", ...linhas].join("\n"),
  acoes: ["| Ação | Esquema | O que faz | O agente | Efeito de etapa |", "|---|---|---|---|---|", ...Object.entries(ACOES).map(([n, a]: any) => `| \`${n}\` | ${a.esquema}${a.precisa?.length ? ` (com ${a.precisa.join(", ")})` : ""} | ${a.faz} | ${MODO[a.agente]} | ${a.efeito ? (a.efeito.so_depois_do_ponto ? "só depois do ponto" : "sim") : "não"} |`)].join("\n"),
  portas: [`**Conferência das portas: ${falhas.length ? "FALHOU" : "PASSOU"}.** ${Object.keys(OPERACOES).length} operações, ${Object.keys(ACOES).length} ações, ${rotas.length} endereços na API, ${mcp.length} ferramentas do agente (${mil} mil letras; na 1.73 eram 39 e 214 mil).`, "", "| Aviso | Vai para o agente? | Texto que ele lê |", "|---|---|---|", ...Object.entries(P.AVISOS_DO_CANAL).map(([t, c]) => `| \`${t}\` | ${c.vai === true ? "sim" : c.vai === false ? "não" : "só se o trabalho é dele"} | ${c.vai === false ? "—" : c.texto} |`), "", "| Erro | Código HTTP |", "|---|---|", ...Object.entries(P.STATUS_DO_ERRO).map(([c, s]) => `| \`${c}\` | ${s} |`)].join("\n"),
};
const DOC = AQUI + "../CONTRATOS.md";
if (existsSync(DOC)) { let d = readFileSync(DOC, "utf8"); for (const [k, v] of Object.entries(blocos)) { const rx = new RegExp(`<!-- ${k}:inicio -->[\\s\\S]*?<!-- ${k}:fim -->`); if (!rx.test(d)) falha(`CONTRATOS.md sem as marcas de ${k}`); d = d.replace(rx, () => `<!-- ${k}:inicio -->\n${v}\n<!-- ${k}:fim -->`); } writeFileSync(DOC, d); }
console.log(falhas.length ? "FALHOU" : "PASSOU", `as portas saem do catálogo: ${rotas.length} endereços, ${mcp.length} ferramentas, ${mil} mil letras`); falhas.slice(0, 10).forEach((f) => console.log("  -", f)); if (falhas.length) process.exit(1);
