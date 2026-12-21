// Fase 2, etapa 4: monta as três portas a partir do catálogo e confere cada uma (CONTRATOS.md §8).
//   portas/openapi.json  — a API (OpenAPI 3.1), CT-40
//   portas/mcp.json      — as ferramentas do MCP, com as descrições e as dicas, CT-41
//   portas/canal.json    — o canal local e os avisos, CT-42
//   portas/conferencia.json — o resultado das conferências
// Preenche em ../CONTRATOS.md o bloco portas:inicio … portas:fim. Rodar depois de gerar_doc_formatos.ts.
// Uso: node gerar_portas.ts   (sai com erro se alguma conferência falhar)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import * as z from "zod";
import { OPERACOES, comoTratar } from "./src/catalogo.ts";
import { OPERACOES_CADASTRO } from "./src/operacoes_cadastro.ts";
import { CodigoErro, OPERACOES_NOMEADAS } from "./src/operacoes.ts";
import { AvisoCanal, DADOS_POR_TIPO } from "./src/eventos.ts";
import {
  ACORDAR_O_AGENTE, AVISOS_DO_CANAL, CANAL, INICIADOR, INSTRUCOES_MCP, META_VALIDA, STATUS_DO_ERRO, campoSimples, documentoOpenApi,
  ferramentasMcp, notificacaoDoCanal, operacaoDaFerramenta, pedidoDoIniciador, quemAcorda, rotaDaApi,
} from "./src/portas.ts";

const AQUI = new URL(".", import.meta.url).pathname;
const versao = /\*\*Versão:\*\* ([0-9.]+)/.exec(readFileSync(AQUI + "../00_LEIA_PRIMEIRO.md", "utf8"))?.[1] ?? "?";
const problemas: string[] = [];
const falha = (m: string) => problemas.push(m);

// ---------------------------------------------------------------- API
const api = documentoOpenApi(versao);
const rotas: { nome: string; metodo: string; caminho: string }[] = [];
for (const [caminho, metodos] of Object.entries(api.paths as Record<string, Record<string, any>>))
  for (const [metodo, o] of Object.entries(metodos)) rotas.push({ nome: o.operationId, metodo, caminho });
const daTela = Object.entries(OPERACOES).filter(([, o]) => o.portas.includes("tela")).map(([n]) => n);
const semRota = daTela.filter((n) => !rotas.some((r) => r.nome === n));
if (semRota.length) falha(`API: operações da tela sem rota: ${semRota.join(", ")}`);
const foraDaTela = rotas.filter((r) => !OPERACOES[r.nome]?.portas.includes("tela"));
if (foraDaTela.length) falha(`API: rota de operação que você não chama: ${foraDaTela.map((r) => r.nome).join(", ")}`);
if (new Set(rotas.map((r) => r.nome)).size !== rotas.length) falha("API: operationId repetido");
// toda referência ($ref) aponta para algo que existe no documento
const resolve = (doc: any, ref: string) => ref.startsWith("#/") && ref.slice(2).split("/").reduce((o: any, k) => o?.[k.replace(/~1/g, "/").replace(/~0/g, "~")], doc) !== undefined;
const refsQuebradas: string[] = [];
const andar = (x: any, raiz: any, onde: string) => {
  if (Array.isArray(x)) x.forEach((y, i) => andar(y, raiz, `${onde}[${i}]`));
  else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) {
    if (k === "$ref" && typeof v === "string" && !resolve(raiz, v)) refsQuebradas.push(`${onde}: ${v}`);
    andar(v, raiz, `${onde}.${k}`);
  }
};
andar(api, api, "openapi");
for (const r of rotas) {
  const o = api.paths[r.caminho][r.metodo];
  for (const p of o.parameters ?? []) {
    if (p.$ref) continue;
    if (p.in === "query" && !campoSimples(p.schema ?? {})) falha(`API: ${r.nome}: ${p.name} não é um valor simples e não pode ir no endereço`);
    if (p.in === "path" && !r.caminho.includes(`{${p.name}}`)) falha(`API: ${r.nome}: ${p.name} não está no caminho`);
  }
  for (const m of r.caminho.matchAll(/\{(\w+)\}/g)) if (!(o.parameters ?? []).some((p: any) => p.in === "path" && p.name === m[1])) falha(`API: ${r.nome}: {${m[1]}} sem parâmetro`);
  if (r.metodo === "get" && o.requestBody) falha(`API: ${r.nome}: GET com corpo`);
  if (r.metodo === "delete" && o.requestBody) falha(`API: ${r.nome}: DELETE com corpo`);
  const grava = !OPERACOES[r.nome].leitura;
  const temChave = (o.parameters ?? []).some((p: any) => p.$ref === "#/components/parameters/ChaveRepeticao");
  if (grava !== temChave) falha(`API: ${r.nome}: ${grava ? "grava e não pede" : "só lê e pede"} a chave de repetição`);
  if (r.metodo === "get" && grava) falha(`API: ${r.nome}: GET que grava`);
}
for (const c of CodigoErro.options) if (!(c in STATUS_DO_ERRO)) falha(`API: o erro ${c} não tem código HTTP`);
const porMetodo = rotas.reduce((a, r) => ({ ...a, [r.metodo.toUpperCase()]: (a[r.metodo.toUpperCase()] ?? 0) + 1 }), {} as Record<string, number>);

// ---------------------------------------------------------------- MCP
const ferramentas = ferramentasMcp();
const NOME_MCP = /^[A-Za-z0-9_.-]{1,64}$/;
for (const f of ferramentas) {
  if (!NOME_MCP.test(f.name)) falha(`MCP: nome inválido: ${f.name}`);
  if (f.inputSchema.type !== "object") falha(`MCP: ${f.name}: a entrada não é um objeto`);
  if (f.outputSchema.type !== "object") falha(`MCP: ${f.name}: a saída não é um objeto`);
  if (f.annotations.readOnlyHint && f.annotations.destructiveHint) falha(`MCP: ${f.name}: só lê e destrói ao mesmo tempo`);
  if (!f.description || f.description.length > 400) falha(`MCP: ${f.name}: descrição vazia ou longa demais (${f.description.length})`);
  const op = f.operacao ? OPERACOES[f.operacao] : null;
  if (op && op.agente === "nunca") falha(`MCP: ${f.name} é uma operação que o agente não faz`);
  if (op && !op.leitura && !(f.inputSchema.required ?? []).includes("chave_repeticao")) falha(`MCP: ${f.name}: grava sem chave de repetição`);
  andar(f.inputSchema, f.inputSchema, `${f.name}.entrada`); andar(f.outputSchema, f.outputSchema, `${f.name}.saida`);
}
if (new Set(ferramentas.map((f) => f.name)).size !== ferramentas.length) falha("MCP: ferramenta com nome repetido");
// toda operação que o agente pode chamar está ao alcance: uma ferramenta própria ou operar_cadastro
const doAgente = Object.entries(OPERACOES).filter(([, o]) => o.portas.includes("mcp") && o.agente !== "nunca").map(([n]) => n);
const fora = doAgente.filter((n) => !ferramentas.some((f) => f.operacao === n) && !(n in OPERACOES_CADASTRO));
if (fora.length) falha(`MCP: operações do agente sem ferramenta: ${fora.join(", ")}`);
const nunca = Object.entries(OPERACOES).filter(([, o]) => o.agente === "nunca").map(([n]) => n);
for (const n of nunca) {
  if (ferramentas.some((f) => f.operacao === n)) falha(`MCP: ${n} virou ferramenta, e o agente não faz`);
  if (comoTratar(n, "mcp").trata !== "barrada") falha(`MCP: ${n} passaria pelo agente`);
}
// operar_cadastro: uma operação com nome não entra por ela; um cadastro entra
if (operacaoDaFerramenta("operar_cadastro", { operacao: "aprovar_ponto", dados: {} })) falha("MCP: operar_cadastro aceitou uma operação que não é cadastro");
if (!operacaoDaFerramenta("operar_cadastro", { operacao: "criar_nota", dados: {} })) falha("MCP: operar_cadastro recusou criar_nota");
const tamanhoMcp = JSON.stringify(ferramentas.map(({ operacao: _, ...f }) => f)).length;
const tamanhoSemApoio = JSON.stringify(Object.entries(OPERACOES).filter(([, o]) => o.portas.includes("mcp") && o.agente !== "nunca")
  .map(([n, o]) => ({ n, e: z.toJSONSchema(o.entrada, { io: "input" }), s: z.toJSONSchema(o.saida) }))).length;
const contagem = {
  ferramentas: ferramentas.length,
  so_leem: ferramentas.filter((f) => f.annotations.readOnlyHint).length,
  fazem_na_hora: ferramentas.filter((f) => f.operacao && !OPERACOES[f.operacao].leitura && OPERACOES[f.operacao].agente === "direto").length,
  viram_sugestao: ferramentas.filter((f) => f.operacao && OPERACOES[f.operacao].agente === "sugestao").length,
  de_apoio: ferramentas.filter((f) => !f.operacao).length,
  operacoes_que_o_agente_nao_faz: nunca.length,
  cadastros_por_operar_cadastro: Object.keys(OPERACOES_CADASTRO).length,
};

// ---------------------------------------------------------------- Canal
const db = new DatabaseSync(AQUI + "../prototipo_validacao/teste.db", { readOnly: true });
const linhas = db.prepare("SELECT * FROM evento_sistema ORDER BY ordem").all() as Record<string, any>[];
let aoAgente = 0;
const exemplos: unknown[] = [];
const porTipo: Record<string, { avisos: number; ao_agente: number }> = {};
for (const l of linhas) {
  const aviso = { ...l, dados: l.dados == null ? null : JSON.parse(l.dados) };
  const r = AvisoCanal.safeParse(aviso);
  if (!r.success) falha(`canal: aviso ${l.id} fora do formato: ${r.error.issues[0]?.message}`);
  const n = notificacaoDoCanal(aviso as any);
  (porTipo[l.tipo] ??= { avisos: 0, ao_agente: 0 }).avisos++;
  if (!n) continue;
  aoAgente++; porTipo[l.tipo].ao_agente++;
  if (exemplos.length < 3) exemplos.push(n);
  for (const [k, v] of Object.entries(n.params.meta)) {
    if (!META_VALIDA.test(k)) falha(`canal: chave de meta inválida: ${k}`);
    if (typeof v !== "string") falha(`canal: meta ${k} não é texto`);
  }
  // o Codex recebe o mesmo aviso, em texto (D-057)
  const p = pedidoDoIniciador(aviso as any);
  if (!p || !p.endsWith(n.params.content)) falha(`iniciador: o pedido do aviso ${l.id} não é o mesmo do canal`);
  // o texto é fixo: nenhum valor do aviso entra nele (§12)
  for (const [k, v] of Object.entries(n.params.meta)) if (k !== "tipo" && k !== "tabela" && v.length > 3 && n.params.content.includes(v)) falha(`canal: o texto do aviso ${l.id} leva um valor (${v})`);
}
for (const t of Object.keys(DADOS_POR_TIPO)) if (!(t in AVISOS_DO_CANAL)) falha(`canal: o tipo ${t} não diz o que o canal faz`);
// o canal sozinho: a consulta usa a operação certa, que só lê e o agente pode chamar
const le = OPERACOES_NOMEADAS.listar_eventos;
if (!le.leitura || rotaDaApi("listar_eventos", le as any)?.caminho !== "/api/eventos") falha("canal: a consulta não é GET /api/eventos");

// o botão (D-057, D-058): a configuração existe no protótipo, o valor está na lista ferramentas_ia, e o mapa liga cada
// ferramenta da lista a um conector que existe
const cfg = (chave: string) => db.prepare("SELECT valor, valor_padrao FROM configuracao WHERE grupo = ? AND chave = ?").get("agente", chave) as any;
const botao = cfg(ACORDAR_O_AGENTE.botao.chave), lista = cfg(ACORDAR_O_AGENTE.botao.lista), mapa = cfg(ACORDAR_O_AGENTE.mapa.chave);
if (!botao || !lista || !mapa) falha("botão: ferramenta_preferida, ferramentas_ia ou conector_por_ferramenta não estão no protótipo");
else {
  const ferramentas = JSON.parse(lista.valor) as string[], porFerramenta = JSON.parse(mapa.valor) as Record<string, string>;
  for (const v of [JSON.parse(botao.valor), JSON.parse(botao.valor_padrao)]) if (!ferramentas.includes(v)) falha(`botão: valor ${v} não está na lista ferramentas_ia`);
  for (const f of ferramentas) if (!quemAcorda(f, porFerramenta)) falha(`botão: a ferramenta ${f} não tem um conector que exista`);
  if (quemAcorda("claude_code", porFerramenta) !== "canal" || quemAcorda("codex", porFerramenta) !== "iniciador") falha("botão: cada ferramenta devia ter o seu caminho");
  if (quemAcorda("outra", porFerramenta) !== null) falha("botão: ferramenta fora do mapa não devia acordar ninguém");
}
if (INICIADOR.consulta.rota !== CANAL.consulta.rota || INICIADOR.consulta.intervalo_segundos !== CANAL.consulta.intervalo_segundos) falha("iniciador: a consulta devia ser a mesma do canal");

// ---------------------------------------------------------------- Saídas
const DIR = AQUI + "portas/";
mkdirSync(DIR, { recursive: true });
const escreve = (n: string, o: unknown) => writeFileSync(DIR + n, JSON.stringify(o, null, 1) + "\n");
escreve("openapi.json", api);
escreve("mcp.json", { servidor: { name: "mhbos", version: versao, instructions: INSTRUCOES_MCP }, ferramentas: ferramentas.map(({ operacao: _, ...f }) => f) });
escreve("canal.json", {
  ...CANAL, servidor: { ...CANAL.servidor, version: versao },
  avisos: Object.fromEntries(Object.entries(AVISOS_DO_CANAL).map(([t, c]) => [t, { vai_ao_agente: typeof c.vai === "function" ? "depende dos dados" : c.vai, texto: c.texto }])),
  exemplos_do_prototipo: exemplos,
  acordar_o_agente: ACORDAR_O_AGENTE, iniciador: INICIADOR,
  exemplo_de_pedido_ao_codex: linhas.map((l) => pedidoDoIniciador({ ...l, dados: l.dados == null ? null : JSON.parse(l.dados) } as any)).find(Boolean) ?? null,
});
const resultado = {
  ok: problemas.length === 0, problemas, refs_quebradas: refsQuebradas,
  api: { rotas: rotas.length, por_metodo: porMetodo, operacoes_da_tela: daTela.length, tamanho_bytes: JSON.stringify(api).length },
  mcp: { ...contagem, tamanho_das_ferramentas_bytes: tamanhoMcp, tamanho_se_fosse_uma_por_operacao_bytes: tamanhoSemApoio },
  canal: { avisos_no_prototipo: linhas.length, vao_ao_agente: aoAgente, por_tipo: porTipo },
};
if (refsQuebradas.length) problemas.push(`${refsQuebradas.length} referências quebradas: ${refsQuebradas.slice(0, 3).join("; ")}`);
resultado.ok = problemas.length === 0;
escreve("conferencia.json", resultado);

// ---------------------------------------------------------------- CONTRATOS.md
const grupos = [...new Set(ferramentas.map((f) => f.operacao ? OPERACOES[f.operacao].grupo : "Apoio"))];
const modo = (f: (typeof ferramentas)[number]) => !f.operacao ? (f.annotations.readOnlyHint ? "só lê" : "cadastros: notas, links e perguntas na hora; o resto vira sugestão")
  : OPERACOES[f.operacao].leitura ? "só lê" : OPERACOES[f.operacao].agente === "direto" ? "faz na hora" : "vira sugestão";
const tabMcp = ["| Grupo | Ferramenta | O que acontece |", "|---|---|---|",
  ...grupos.flatMap((g) => ferramentas.filter((f) => (f.operacao ? OPERACOES[f.operacao].grupo : "Apoio") === g).map((f) => `| ${g} | \`${f.name}\` | ${modo(f)} |`))];
const tabAvisos = ["| Aviso | Vai para o agente? | Texto que ele lê |", "|---|---|---|",
  ...Object.entries(AVISOS_DO_CANAL).map(([t, c]) => `| \`${t}\` | ${c.vai === true ? "sim" : c.vai === false ? "não" : t === "tarefa_pronta" ? "só se é da IA" : "só se volta para a IA"} | ${c.vai === false ? "—" : c.texto} |`)];
const tabErros = ["| Erro | Código HTTP |", "|---|---|", ...Object.entries(STATUS_DO_ERRO).map(([c, s]) => `| \`${c}\` | ${s} |`)];
const bloco = ["<!-- portas:inicio (gerado por contratos/gerar_portas.ts; não editar à mão) -->",
  `**Conferência das portas: ${resultado.ok ? "PASSOU" : "FALHOU"}.** API: ${rotas.length} rotas (${Object.entries(porMetodo).map(([m, n]) => `${n} ${m}`).join(", ")}), uma para cada operação que você chama, sem referência quebrada. ` +
  `MCP: ${contagem.ferramentas} ferramentas (${contagem.so_leem} só leem, ${contagem.fazem_na_hora} fazem na hora, ${contagem.viram_sugestao} viram sugestão, ${contagem.de_apoio} de apoio); ` +
  `as ${contagem.cadastros_por_operar_cadastro} operações de cadastro entram por \`operar_cadastro\`; as ${contagem.operacoes_que_o_agente_nao_faz} que o agente não faz não viram ferramenta. ` +
  `A lista de ferramentas tem ${Math.round(tamanhoMcp / 1000)} mil caracteres (com uma ferramenta por operação, seriam ${Math.round(tamanhoSemApoio / 1000)} mil). ` +
  `Canal: dos ${linhas.length} avisos do protótipo, ${aoAgente} iriam para o agente. Com o botão "ferramenta preferida" no Claude Code, quem avisa é o canal; no Codex, o iniciador, com o mesmo pedido (D-057).`,
  "", "**Ferramentas do MCP:**", "", ...tabMcp, "", "**Avisos do canal:**", "", ...tabAvisos, "", "**Erros na API:**", "", ...tabErros, "",
  "<!-- portas:fim -->"].join("\n");
const caminho = AQUI + "../CONTRATOS.md";
const doc = readFileSync(caminho, "utf8");
if (!/<!-- portas:inicio[\s\S]*?<!-- portas:fim -->/.test(doc)) throw new Error("CONTRATOS.md sem as marcas portas:inicio e portas:fim");
writeFileSync(caminho, doc.replace(/<!-- portas:inicio[\s\S]*?<!-- portas:fim -->/, () => bloco));

console.log(`${resultado.ok ? "PASSOU" : "FALHOU"} · API ${rotas.length} rotas · MCP ${contagem.ferramentas} ferramentas (${Math.round(tamanhoMcp / 1000)} mil caracteres; uma por operação: ${Math.round(tamanhoSemApoio / 1000)} mil) · canal ${aoAgente} de ${linhas.length} avisos ao agente`);
for (const p of problemas.slice(0, 20)) console.log("  - " + p);
if (!resultado.ok) process.exit(1);
