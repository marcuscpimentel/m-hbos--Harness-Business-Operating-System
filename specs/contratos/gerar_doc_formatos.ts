// Preenche em ../CONTRATOS.md a tabela dos formatos JSON (entre as marcas formatos:inicio e formatos:fim).
// Lê a descrição de cada formato do próprio esquema (src/json.ts), as colunas que o usam do modelo lógico e quantos
// valores do protótipo foram conferidos (resultado_validacao.json). Rodar depois de validar_prototipo.ts.
// Uso: node gerar_doc_formatos.ts
import { readFileSync, writeFileSync } from "node:fs";
import * as Json from "./src/json.ts";
import { DADOS_POR_TIPO } from "./src/eventos.ts";

const AQUI = new URL(".", import.meta.url).pathname;
const logico = JSON.parse(readFileSync(AQUI + "../modelo_logico/modelo_logico.json", "utf8"));
const val = JSON.parse(readFileSync(AQUI + "resultado_validacao.json", "utf8"));
const pend = new Set<string>(Json.PENDENTES);
const usos: Record<string, string[]> = {};
for (const t of logico.tabelas) for (const c of t.cols) if (c.tipo === "json") (usos[c.json] ??= []).push(`${t.nome}.${c.nome}`);

const linhas = ["| Formato | O que guarda | Onde é usado | Situação |", "|---|---|---|---|"];
for (const [nome, esq] of Object.entries(Json.FORMATOS)) {
  const desc = (esq.description ?? "").replace(/\|/g, "\\|").replace(/\.$/, "");
  const onde = (usos[nome] ?? []).map((u) => "`" + u + "`").join(", ") || "—";
  const n = val.json_por_formato?.[nome] ?? 0, np = val.json_sem_formato?.[nome] ?? 0;
  const ex = val.exemplos_por_formato?.[nome] ?? { bons: 0, errados: 0 };
  const testes = [ex.bons && `${ex.bons} bom${ex.bons > 1 ? "s" : ""}`, ex.errados && `${ex.errados} errado${ex.errados > 1 ? "s" : ""}`].filter(Boolean).join(" e ");
  const sit = pend.has(nome) ? `⏳ sem desenho${np ? ` (${np} no protótipo, aceitos como JSON qualquer)` : ""}`
    : `✅ pronto · ${n ? `${n} no protótipo` : "sem dado no protótipo"}${testes ? ` · exemplos: ${testes}` : ""}`;
  linhas.push(`| \`${nome}\` | ${desc} | ${onde} | ${sit} |`);
}
const avisos = ["| Tipo de aviso | Quando | Dados |", "|---|---|---|"];
for (const [tipo, esq] of Object.entries(DADOS_POR_TIPO))
  avisos.push(`| \`${tipo}\` | ${(esq.description ?? "").replace(/\.$/, "")} | ${Object.keys(esq.shape).map((k) => "`" + k + "`").join(", ")} |`);

const prontos = Object.keys(Json.FORMATOS).length - pend.size;
const bloco = [`<!-- formatos:inicio (gerado por contratos/gerar_doc_formatos.ts; não editar à mão) -->`, "",
  `**${Object.keys(Json.FORMATOS).length} formatos:** ${prontos} prontos` + (pend.size ? ` e ${pend.size} ainda sem desenho.` : ", todos com desenho."), "", ...linhas, "",
  `**Avisos do canal (${Object.keys(DADOS_POR_TIPO).length} tipos).** Os dados de cada aviso, em \`src/eventos.ts\`:`, "", ...avisos, "",
  "<!-- formatos:fim -->"].join("\n");
const soma = (o: Record<string, number>) => Object.values(o ?? {}).reduce((a, b) => a + b, 0);
const ok = !val.erros.length && !val.historico_fora_da_tabela.length && !val.canal_com_erro.length && !val.errados_que_passaram.length
  && !val.bons_barrados.length && !val.sem_json_schema.length && !val.processos_com_erro.length && !val.ligacoes_erradas_que_passaram.length
  && !val.ligacoes_boas_barradas.length;
const prova = ["<!-- prova:inicio (gerado por contratos/gerar_doc_formatos.ts) -->",
  `**Resultado da última prova: ${ok ? "PASSOU" : "FALHOU"}.** ${val.registros} registros em ${val.tabelas} tabelas, ${val.registros_com_erro} com erro · ` +
  `${val.json_conferidos} valores JSON em ${val.formatos_conferidos} formatos` + (soma(val.json_sem_formato) ? ` (${soma(val.json_sem_formato)} sem formato ainda)` : "") + " · " +
  `${val.historico_fora_da_tabela.length} colunas fora da tabela no histórico · ${val.avisos_do_canal} avisos do canal, ${val.canal_com_erro.length} com erro · ` +
  `${val.errados - val.errados_que_passaram.length} de ${val.errados} errados barrados · ${val.bons - val.bons_barrados.length} de ${val.bons} bons aceitos · ` +
  `processos: ${val.processos_conferidos.versoes_de_tarefa} versões de tarefa, ${val.processos_conferidos.versoes_de_processo} de processo e ` +
  `${val.processos_conferidos.processos_aplicados} processos aplicados, ${val.processos_com_erro.length} com erro e ${val.avisos_processos.length} aviso${val.avisos_processos.length === 1 ? "" : "s"} · ` +
  `${val.ligacoes_erradas - val.ligacoes_erradas_que_passaram.length} de ${val.ligacoes_erradas} ligações erradas barradas · ` +
  `${val.ligacoes_boas - val.ligacoes_boas_barradas.length} de ${val.ligacoes_boas} ligações certas aceitas · ` +
  `${val.esquemas_em_json_schema} de ${val.esquemas_em_json_schema + val.sem_json_schema.length} esquemas em JSON Schema.`,
  "<!-- prova:fim -->"].join("\n");
const caminho = AQUI + "../CONTRATOS.md";
const doc = readFileSync(caminho, "utf8");
if (!/<!-- formatos:inicio[\s\S]*?<!-- formatos:fim -->/.test(doc) || !/<!-- prova:inicio[\s\S]*?<!-- prova:fim -->/.test(doc))
  throw new Error("CONTRATOS.md sem as marcas formatos:inicio/fim e prova:inicio/fim");
const novo = doc.replace(/<!-- formatos:inicio[\s\S]*?<!-- formatos:fim -->/, () => bloco).replace(/<!-- prova:inicio[\s\S]*?<!-- prova:fim -->/, () => prova);
writeFileSync(caminho, novo);
console.log(`CONTRATOS.md: ${Object.keys(Json.FORMATOS).length} formatos (${prontos} prontos), ${Object.keys(DADOS_POR_TIPO).length} tipos de aviso`);
