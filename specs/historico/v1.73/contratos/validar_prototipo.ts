// Valida o banco de teste do protótipo contra os contratos (fase 2, etapa 1).
// Lê cada registro como o adaptador do D1 vai entregar ao núcleo (0/1 vira true/false, texto JSON vira objeto) e confere:
//   1. cada registro de cada tabela contra o esquema da tabela (entidades.ts);
//   2. cada coluna JSON contra o seu formato (json.ts), contando à parte as de formato ainda pendente (etapa 2);
//   3. o histórico: o antes e o depois só têm colunas da tabela do evento;
//   4. os avisos do canal: os dados no formato do tipo (eventos.ts); e as regras entre colunas (regras.ts);
//   5. exemplos errados de propósito: cada um tem de ser barrado;
//   6. todo esquema vira JSON Schema (o que a API, o MCP e a entrada por JSON vão publicar);
//   7. o catálogo de operações (etapa 3): as operações do protótipo, quem pode chamar, os erros do banco traduzidos (F-06),
//      o que impede uma exclusão (L-08), a chave de repetição dos efeitos e chamadas erradas e certas de propósito.
// Uso: node validar_prototipo.ts   ->  resultado_validacao.json
import { DatabaseSync } from "node:sqlite";
import { readFileSync, writeFileSync } from "node:fs";
import * as z from "zod";
import { TABELAS } from "./src/entidades.ts";
import * as Json from "./src/json.ts";
import { AvisoCanal, colunasDoHistoricoForaDaTabela } from "./src/eventos.ts";
import { AjusteCompleto, GatilhoEventoCompleto, RegraLembreteCompleta } from "./src/regras.ts";
import { SequenciaProcesso, TestesPonto, VALOR_POR_OPERACAO } from "./src/processos.ts";
import { ErroOperacao, OPERACOES_NOMEADAS } from "./src/operacoes.ts";
import { OPERACOES_CADASTRO } from "./src/operacoes_cadastro.ts";
import { OPERACOES, chaveDoEfeito, comoTratar, conferirChamada, conferirEfeito, pendenciasDaExclusao, traduzirErroDoBanco } from "./src/catalogo.ts";
import { REGRAS_DO_BANCO } from "./src/entidades.ts";
import {
  type ContextoProcesso, aplicarAjustes, conferirMudancaDeTarefa, conferirProcessoAplicado, conferirValoresParametros, conferirVersaoProcesso, conferirVersaoTarefa,
} from "./src/conferir_processo.ts";

const AQUI = new URL(".", import.meta.url).pathname;
const logico = JSON.parse(readFileSync(AQUI + "../modelo_logico/modelo_logico.json", "utf8"));
const db = new DatabaseSync(AQUI + "../prototipo_validacao/teste.db", { readOnly: true });
type Col = { nome: string; tipo: string; json: string | null };
const colunas: Record<string, Col[]> = Object.fromEntries(logico.tabelas.map((t: any) => [t.nome, t.cols]));
const pendentes = new Set<string>(Json.PENDENTES);

function comoONucleoLe(tabela: string, linha: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const c of colunas[tabela]) {
    let v = linha[c.nome];
    if (v !== null && c.tipo === "booleano") v = v === 1;
    if (v !== null && c.tipo === "json") v = JSON.parse(v as string);
    out[c.nome] = v;
  }
  return out;
}
const fmt = (e: z.ZodError) => e.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ");

// 1 e 2. registros e colunas JSON
const erros: string[] = [];
let registros = 0;
const jsonConferidos: Record<string, number> = {};
const jsonPendentes: Record<string, number> = {};
const lidos: Record<string, Record<string, unknown>[]> = {};
for (const [tabela, esquema] of Object.entries(TABELAS)) {
  const linhas = db.prepare(`SELECT * FROM ${tabela}`).all() as Record<string, unknown>[];
  lidos[tabela] = linhas.map((l) => comoONucleoLe(tabela, l));
  for (const reg of lidos[tabela]) {
    registros++;
    const r = (esquema as z.ZodType).safeParse(reg);
    if (!r.success) erros.push(`${tabela} ${reg.id ?? JSON.stringify(reg)}: ${fmt(r.error)}`);
    for (const c of colunas[tabela].filter((c) => c.tipo === "json" && reg[c.nome] != null)) {
      const alvo = pendentes.has(c.json!) ? jsonPendentes : jsonConferidos;
      alvo[c.json!] = (alvo[c.json!] ?? 0) + 1;
    }
  }
}
// 2b. listas abertas (D-058): o valor de uma coluna de lista está na lista das Configurações, quando a lista está lá
// (é o que o núcleo confere; a ferramenta de IA, por exemplo, só vale se estiver em ferramentas_ia)
const listaDaConfig = new Map((lidos.configuracao as any[]).map((c) => [c.chave, c.valor]));
let listasConferidas = 0;
for (const [tabela, cols] of Object.entries(colunas))
  for (const c of (cols as any[]).filter((c) => c.tipo === "lista" && Array.isArray(listaDaConfig.get(c.lista))))
    for (const reg of lidos[tabela] ?? []) {
      const v = reg[c.nome];
      if (v == null) continue;
      listasConferidas++;
      if (!(listaDaConfig.get(c.lista) as unknown[]).includes(v)) erros.push(`${tabela} ${reg.id}: ${c.nome} = ${v} não está na lista ${c.lista} das Configurações`);
    }
if (!listasConferidas) erros.push("listas: nenhum valor conferido contra as Configurações");
// 3. histórico
const historico: string[] = [];
for (const e of lidos.evento_historico as any[]) {
  const fora = colunasDoHistoricoForaDaTabela(e);
  if (fora.length) historico.push(`${e.id} (${e.entidade}): ${fora.join(", ")}`);
}
// 4. canal
const canal: string[] = [];
for (const e of lidos.evento_sistema) {
  const r = AvisoCanal.safeParse(e);
  if (!r.success) canal.push(`${e.id}: ${fmt(r.error)}`);
}
// 4b. regras entre colunas (regras.ts)
for (const r of lidos.regra_lembrete) {
  const v = RegraLembreteCompleta.safeParse(r);
  if (!v.success) erros.push(`regra_lembrete ${r.id}: ${fmt(v.error)}`);
}
// 4c. processos: as ligações entre versões de tarefa, versões de processo, fontes e processos aplicados (etapa 2)
const L = lidos as Record<string, any[]>;
const processos: string[] = [], avisosProcessos: string[] = [];
const versoesTarefa = new Map(L.versao_modelo_tarefa.map((v) => [v.id, v]));
// a versão atual de cada Modelo de Tarefa: é a que os Modelos de Processo usam (Q-088)
const versaoAtualTarefa = new Map(L.modelo_tarefa.map((m) => [m.id, L.versao_modelo_tarefa.find((v) => v.modelo_id === m.id && v.numero === m.versao_atual)]));
const ferramentasDa = (id: string) => L.versao_tarefa_ferramenta.filter((r) => r.versao_modelo_tarefa_id === id).map((r) => r.ferramenta_id);
const fontes = new Map<string, string[]>(L.fonte_dados.map((f) => [f.chave, f.caminhos ?? []]));
const chaveDaFonte = new Map(L.fonte_dados.map((f) => [f.id, f.chave]));
const ctxProcesso = (versaoId: string): ContextoProcesso => ({
  versoesTarefa, versaoAtualTarefa, fontes,
  sequenciaTabela: L.versao_processo_sequencia.filter((r) => r.versao_modelo_processo_id === versaoId),
  fontesTabela: L.versao_processo_fonte.filter((r) => r.versao_modelo_processo_id === versaoId).map((r) => chaveDaFonte.get(r.fonte_dados_id)),
});
const anotar = (onde: string, r: { erros: string[]; avisos: string[] }) => {
  processos.push(...r.erros.map((e) => `${onde}: ${e}`));
  avisosProcessos.push(...r.avisos.map((e) => `${onde}: ${e}`));
};
for (const v of L.versao_modelo_tarefa) anotar(`versão de tarefa ${v.id}`, conferirVersaoTarefa(v, ferramentasDa(v.id)));
for (const v of L.versao_modelo_processo) anotar(`versão de processo ${v.id}`, conferirVersaoProcesso(v, ctxProcesso(v.id)));
const versaoProcesso = new Map(L.versao_modelo_processo.map((v) => [v.id, v]));
const versaoAtual = (modeloId: string) => {
  const m = L.modelo_processo.find((x) => x.id === modeloId);
  return L.versao_modelo_processo.find((v) => v.modelo_id === modeloId && v.numero === m?.versao_atual);
};
const SISTEMA = L.ator.find((a) => a.tipo === "sistema")!.id;
for (const pa of L.processo_aplicado) {
  const versao = versaoProcesso.get(pa.versao_modelo_id)!;
  anotar(`processo ${pa.id}`, conferirProcessoAplicado(pa, {
    versao, versoesTarefa, fontes, atorSistema: SISTEMA,
    versoesDoProcesso: L.versao_modelo_processo.filter((v) => v.modelo_id === versao.modelo_id),
    ajustes: L.ajuste.filter((a) => a.processo_id === pa.id),
    tarefas: L.tarefa.filter((t) => t.processo_id === pa.id),
    pontos: L.ponto_ancoragem.filter((p) => p.processo_id === pa.id),
    resultadosTeste: L.resultado_teste.filter((r) => L.ponto_ancoragem.some((p) => p.id === r.ponto_id && p.processo_id === pa.id)),
  }));
}
for (const a of L.ajuste) { const r = AjusteCompleto.safeParse(a); if (!r.success) processos.push(`ajuste ${a.id}: ${fmt(r.error)}`); }
for (const r of L.rotina.filter((x) => x.modelo_processo_id))
  processos.push(...conferirValoresParametros(r.parametros, versaoAtual(r.modelo_processo_id)?.parametros, `rotina ${r.id}`));
for (const g of L.gatilho_evento) {
  const rg = GatilhoEventoCompleto.safeParse(g);
  if (!rg.success) processos.push(`gatilho ${g.id}: ${fmt(rg.error)}`);
  const defs = new Set((versaoAtual(g.modelo_processo_id)?.parametros ?? []).map((p: any) => p.chave));
  for (const k of Object.keys(g.preenchimento?.parametros ?? {})) if (!defs.has(k)) processos.push(`gatilho ${g.id}: o processo não tem o parâmetro ${k}`);
}
// tarefas avulsas (sem processo): só as entradas e saídas contra a versão
for (const t of L.tarefa.filter((x) => !x.processo_id)) {
  const vt = versoesTarefa.get(t.versao_modelo_id);
  for (const k of Object.keys(t.saidas ?? {})) if (!vt?.saidas.some((x: any) => x.chave === k)) processos.push(`tarefa avulsa ${t.id}: saída ${k} não é saída da tarefa`);
}
const conferidosProcessos = {
  versoes_de_tarefa: L.versao_modelo_tarefa.length, versoes_de_processo: L.versao_modelo_processo.length, processos_aplicados: L.processo_aplicado.length,
  ajustes: L.ajuste.length, rotinas: L.rotina.length, gatilhos: L.gatilho_evento.length,
};

// 4d. ligações erradas de propósito: cada uma tem de dar erro
const vPost = versaoProcesso.get("mpv_post_1")!;
const vLegenda = versoesTarefa.get("mtv_legenda_1")!;
const comLigacao = (apelido: string, chave: string, valor: unknown) => ({ ...vPost, sequencia: vPost.sequencia.map((it: any) =>
  it.apelido === apelido ? { ...it, ligacoes: { ...it.ligacoes, [chave]: valor } } : it) });
const comPonto = (mudar: (p: any) => any) => vPost.sequencia.map((it: any) => it.tipo === "ponto" ? mudar(structuredClone(it)) : it);
const errosDoEsquema = (seq: unknown) => { const r = SequenciaProcesso.safeParse(seq); return r.success ? [] : r.error.issues.map((i) => i.message); };
const semTabela = { versoesTarefa, versaoAtualTarefa, fontes };
const paPost = L.processo_aplicado.find((p) => p.id === "pa_post_agencia_0119")!;
const ctxPaPost = (mudar: (c: any) => void = () => {}) => {
  const c: any = {
    versao: versaoProcesso.get(paPost.versao_modelo_id), versoesTarefa, fontes, atorSistema: SISTEMA,
    versoesDoProcesso: L.versao_modelo_processo.filter((v) => v.modelo_id === "mp_post"),
    ajustes: structuredClone(L.ajuste.filter((a) => a.processo_id === paPost.id)),
    tarefas: structuredClone(L.tarefa.filter((t) => t.processo_id === paPost.id)),
    pontos: structuredClone(L.ponto_ancoragem.filter((p) => p.processo_id === paPost.id)),
    resultadosTeste: structuredClone(L.resultado_teste.filter((r) => r.ponto_id === `${paPost.id}_pA`)),
  };
  mudar(c);
  return c;
};
const LIGACOES_ERRADAS: [string, () => string[]][] = [
  ["ligação para uma saída que não existe", () => conferirVersaoProcesso(comLigacao("t2", "pauta", "{{t1.saidas.roteiro}}"), semTabela).erros],
  ["ligação para uma tarefa que vem depois", () => errosDoEsquema(comLigacao("t1", "tema", "{{t3.saidas.arte}}").sequencia)],
  ["ligação para um ponto", () => errosDoEsquema(comLigacao("t4", "legenda", "{{pA.saidas.legenda}}").sequencia)],
  ["referência malformada", () => errosDoEsquema(comLigacao("t2", "pauta", "{{t1.saidas.pauta}").sequencia)],
  ["fonte que não existe", () => conferirVersaoProcesso(comLigacao("t1", "posicionamento", "{{cliente.ficha}}"), semTabela).erros],
  ["caminho que a fonte não resolve", () => conferirVersaoProcesso(comLigacao("t2", "tom_de_voz", "{{entregavel.marca.cor_preferida}}"), semTabela).erros],
  ["parâmetro que não existe", () => conferirVersaoProcesso(comLigacao("t4", "entregavel", "{{parametros.entregavel_id}}"), semTabela).erros],
  ["tipos que não combinam (referência numa entrada de texto)", () => conferirVersaoProcesso(comLigacao("t2", "pauta", "{{parametros.entregavel}}"), semTabela).erros],
  ["registro de outra tabela (contrato onde se pede um entregável)", () => conferirVersaoProcesso({ ...comLigacao("t4", "entregavel", "{{parametros.contrato}}"),
    parametros: [...vPost.parametros, { chave: "contrato", tipo: "referencia", ref: "contrato", obrigatoria: false }] }, semTabela).erros],
  ["valor fixo do tipo errado (texto numa data)", () => conferirVersaoProcesso(comLigacao("t4", "data", "amanhã"), semTabela).erros],
  ["ligação para uma entrada que a tarefa não tem", () => conferirVersaoProcesso(comLigacao("t2", "hashtags", "{{t1.saidas.pauta}}"), semTabela).erros],
  ["foco fora do trecho do ponto", () => errosDoEsquema(comPonto((p) => ({ ...p, foco: ["t4"] })))],
  ["ponto sem tarefas antes", () => errosDoEsquema([vPost.sequencia.find((x: any) => x.tipo === "ponto"), ...vPost.sequencia.filter((x: any) => x.tipo === "tarefa")])],
  ["hook que abrange tarefa fora do trecho", () => errosDoEsquema(comPonto((p) => ({ ...p, testes: { hooks: [{ nome: "h", abrange: ["t4"],
    checagens: [{ teste: "preenchido", alvo: "{{t4.saidas.link_publicacao}}" }] }], tentativas_max: 2, ao_esgotar: "parar" } })))],
  ["teste sobre a saída de uma tarefa que o hook não abrange", () => errosDoEsquema(comPonto((p) => ({ ...p, testes: { hooks: [{ nome: "h", abrange: ["t2"],
    checagens: [{ teste: "preenchido", alvo: "{{t3.saidas.arte}}" }] }], tentativas_max: 2, ao_esgotar: "parar" } })))],
  ["liberar sozinho num ponto com itens manuais", () => errosDoEsquema(comPonto((p) => ({ ...p, itens_validacao: ["Arte aprovada"], testes: { hooks: [{ nome: "h",
    abrange: ["t2"], checagens: [{ teste: "preenchido", alvo: "{{t2.saidas.legenda}}" }] }], tentativas_max: 2, ao_esgotar: "parar", liberar_sozinho: true } })))],
  ["teste com os valores de outro tipo", () => { const r = TestesPonto.safeParse({ hooks: [{ nome: "h", abrange: ["t2"],
    checagens: [{ teste: "tamanho_maximo", alvo: "{{t2.saidas.legenda}}", valores: { palavras: ["x"] } }] }], tentativas_max: 2, ao_esgotar: "parar" });
    return r.success ? [] : ["barrado"]; }],
  ["passo que produz uma saída que não existe", () => conferirVersaoTarefa({ ...vLegenda, passos: [{ ...vLegenda.passos[0], produz: ["texto"] }] }).erros],
  ["instrução que cita uma entrada que não existe", () => conferirVersaoTarefa({ ...vLegenda, passos: [{ ...vLegenda.passos[0], instrucoes_ia: "Escreva sobre {{tema}}." }] }).erros],
  ["tarefa apta para IA com passo sem instruções para a IA", () => conferirVersaoTarefa({ ...vLegenda, passos: [{ ...vLegenda.passos[0], instrucoes_ia: undefined }] }).erros],
  ["efeito que repete sobre algo que não é lista", () => conferirVersaoTarefa({ ...vLegenda, efeitos: [{ op: "x", para_cada: "{{pauta}}", dados: {} }] }).erros],
  ["efeito que usa {{item}} sem repetir", () => conferirVersaoTarefa({ ...vLegenda, efeitos: [{ op: "x", dados: { a: "{{item.id}}" } }] }).erros],
  ["efeito depois do ponto numa tarefa sem ponto depois", () => conferirVersaoProcesso({ ...versaoProcesso.get("mpv_agenda_1"),
    sequencia: versaoProcesso.get("mpv_agenda_1").sequencia.filter((x: any) => x.tipo === "tarefa") }, semTabela).erros],
  ["cópia de consulta da sequência diferente do JSON", () => conferirVersaoProcesso(vPost, { ...ctxProcesso("mpv_post_1"),
    sequenciaTabela: ctxProcesso("mpv_post_1").sequenciaTabela!.slice(1) }).erros],
  ["cópia congelada diferente da versão", () => conferirProcessoAplicado({ ...paPost, snapshot: paPost.snapshot.slice(0, 2) }, ctxPaPost()).erros],
  ["parâmetro obrigatório faltando", () => conferirProcessoAplicado({ ...paPost, parametros: {} }, ctxPaPost()).erros],
  ["tarefa em uso com outra versão", () => conferirProcessoAplicado(paPost, ctxPaPost((c) => { c.tarefas[1].versao_modelo_id = "mtv_legenda_2"; })).erros],
  ["acompanhamento que não bate com os resultados", () => conferirProcessoAplicado(paPost, ctxPaPost((c) => { c.pontos[0].acompanhamento_testes[0].tentativas_usadas = 1; })).erros],
  ["ponto liberado pelo sistema sem liberar_sozinho", () => conferirProcessoAplicado(paPost, ctxPaPost((c) => { c.ajustes[0].valor.testes.liberar_sozinho = false; })).erros],
  ["remover uma tarefa cuja saída outra usa", () => conferirProcessoAplicado(paPost, ctxPaPost((c) => {
    c.ajustes.push({ ...c.ajustes[0], operacao: "remover", alvo: "t1", valor: null, criado_em: "2027-01-17T10:00:00Z" });
    c.tarefas = c.tarefas.filter((t: any) => t.apelido !== "t1"); })).erros.filter((e) => e.startsWith("depois dos ajustes"))],
  ["uma versão de tarefa que não era a atual na aplicação", () => conferirProcessoAplicado({ ...paPost, snapshot: paPost.snapshot.map((it: any) =>
    it.apelido === "t2" ? { ...it, versao_modelo_tarefa_id: "mtv_legenda_2" } : it) }, ctxPaPost()).erros.filter((e) => e.includes("atual na aplicação"))],
  ["cópia congelada sem a versão usada da tarefa", () => conferirProcessoAplicado({ ...paPost, snapshot: paPost.snapshot.map(({ versao_modelo_tarefa_id: _, ...it }: any) => it) },
    ctxPaPost()).erros.filter((e) => e.includes("não guarda a versão"))],
  ["mudar uma tarefa e quebrar um processo que a usa (a pauta sem a saída pauta)", () => conferirMudancaDeTarefa(
    { ...versaoAtualTarefa.get("mt_pauta"), id: "mtv_pauta_2", numero: 2, saidas: [{ chave: "tema_do_post", tipo: "texto_longo" }],
      passos: [{ ...versaoAtualTarefa.get("mt_pauta").passos[0], produz: ["tema_do_post"] }] }, L.versao_modelo_processo, ctxProcesso("mpv_post_1")).erros],
  ["mudar uma tarefa com uma entrada nova de outro tipo da ligação", () => conferirMudancaDeTarefa(
    { ...versaoAtualTarefa.get("mt_arte"), id: "mtv_arte_2", numero: 2, entradas: versaoAtualTarefa.get("mt_arte").entradas.map((e: any) =>
      e.chave === "texto" ? { ...e, tipo: "data" } : e) }, L.versao_modelo_processo, ctxProcesso("mpv_post_1")).erros],
  ["ajuste num apelido que não existe", () => aplicarAjustes(vPost.sequencia, [{ operacao: "remover", alvo: "t9", valor: null }]).erros],
  ["ajuste com o valor de outra operação", () => { const r = AjusteCompleto.safeParse({ ...L.ajuste[0], operacao: "alterar_modo" }); return r.success ? [] : ["barrado"]; }],
  ["parâmetro da rotina que o processo não tem", () => conferirValoresParametros({ marca: "mc_agencia", rede: "tiktok" }, versaoAtual("mp_agenda").parametros, "rotina")],
  // arquitetura do harness (20/12/2026): contexto, processos ligados e tarefa em uso
  ["contexto que inclui uma tarefa que vem depois", () => errosDoEsquema(vPost.sequencia.map((it: any) => it.apelido === "t2" ? { ...it, contexto: { tipo: "novo", incluir: ["t3"] } } : it))],
  ["contexto que inclui um ponto", () => errosDoEsquema(vPost.sequencia.map((it: any) => it.apelido === "t4" ? { ...it, contexto: { tipo: "novo", incluir: ["pA"] } } : it))],
  ["continua na primeira tarefa do processo", () => errosDoEsquema(vPost.sequencia.map((it: any) => it.apelido === "t1" ? { ...it, contexto: { tipo: "continua" } } : it))],
  ["processo que nasce ligado a ele mesmo", () => conferirVersaoProcesso({ ...vPost, processos_ligados: [{ modelo_processo_id: "mp_post", tipo: "termino_inicio" }] }, semTabela).erros],
  ["processo ligado com parâmetro que o processo não tem", () => conferirVersaoProcesso({ ...vPost, processos_ligados: [{ modelo_processo_id: "mp_agenda", tipo: "inicio_inicio",
    parametros: { marca: "{{parametros.marca}}" } }] }, semTabela).erros],
  ["tarefa em uso com tentativas da IA diferentes das do processo", () => conferirProcessoAplicado(paPost, ctxPaPost((c) => { c.tarefas[0].tentativas_ia = 3; })).erros],
  ["tarefa em uso que usou mais tentativas do que podia", () => conferirProcessoAplicado(paPost, ctxPaPost((c) => { c.tarefas[0].tentativas_ia_usadas = 2; })).erros],
  ["ajuste de contexto num ponto", () => aplicarAjustes(vPost.sequencia, [{ operacao: "alterar_contexto", alvo: "pA", valor: { contexto: { tipo: "novo" } } }]).erros],
  ["ligar processo com alvo numa tarefa", () => { const r = AjusteCompleto.safeParse({ ...L.ajuste[0], operacao: "ligar_processo", alvo: "t1",
    valor: { processo_id: "pa_x_site", papel: "anterior", tipo: "termino_inicio", folga_dias: 0 } }); return r.success ? [] : ["barrado"]; }],
  ["gatilho de tarefa pronta filtrado por entidade", () => { const r = GatilhoEventoCompleto.safeParse({ ...L.gatilho_evento[0], tipo_evento: "tarefa_pronta",
    filtro: { entidade: "contato" } }); return r.success ? [] : ["barrado"]; }],
];
const ligacoesQuePassaram = LIGACOES_ERRADAS.filter(([, f]) => !f().length).map(([n]) => n);
if (process.argv.includes("--motivos")) for (const [n, f] of LIGACOES_ERRADAS) console.log(`  ${n} → ${f()[0]}`);
// 4e. ligações certas que o protótipo não usa: cada uma tem de passar
const LIGACOES_BOAS: [string, () => string[]][] = [
  ["adicionar uma tarefa e remover outra", () => { const r = aplicarAjustes(vPost.sequencia, [
    { operacao: "adicionar", alvo: "t5", valor: { item: { tipo: "tarefa", apelido: "t5", modelo_tarefa_id: "mt_ajuste", versao_modelo_tarefa_id: "mtv_ajuste_1" }, depois_de: "t4" } },
    { operacao: "remover", alvo: "t1", valor: null }]);
    return r.erros.length ? r.erros : r.estrutura.map((x) => x.apelido).join() === "t2,t3,pA,t4,t5" ? [] : ["ordem errada"]; }],
  ["a versão 2 da legenda serve para todos os processos que usam a legenda", () => conferirMudancaDeTarefa(versoesTarefa.get("mtv_legenda_2"),
    L.versao_modelo_processo, ctxProcesso("mpv_post_1")).erros],
  ["texto montado com referências numa entrada de texto", () => conferirVersaoProcesso(comLigacao("t1", "tema", "{{entregavel.descricao}} ({{entregavel.publicacao.pilar}})"), semTabela).erros],
  ["valor fixo numa entrada de data", () => conferirVersaoProcesso(comLigacao("t4", "data", "2027-02-10"), semTabela).erros],
  ["teste com o limite vindo de um parâmetro", () => { const r = TestesPonto.safeParse({ hooks: [{ nome: "h", abrange: ["t2"],
    checagens: [{ teste: "tamanho_maximo", alvo: "{{t2.saidas.legenda}}", valores: { caracteres: "{{parametros.limite}}" } }] }], tentativas_max: 2, ao_esgotar: "parar" });
    return r.success ? [] : r.error.issues.map((i) => i.message); }],
  ["contexto continua, com as tarefas anteriores incluídas", () => errosDoEsquema(vPost.sequencia.map((it: any) => it.apelido === "t3"
    ? { ...it, contexto: { tipo: "continua", incluir: ["t1"] }, modelo_ia: "modelo_forte", tentativas_ia: 2 } : it))],
  ["ponto sem prazo de validação (D-053)", () => errosDoEsquema(comPonto((p) => { delete p.prazo_validacao_dias; return p; }))],
  ["tirar o prazo do ponto e mudar contexto, modelo e tentativas por ajuste", () => aplicarAjustes(vPost.sequencia, [
    { operacao: "alterar_prazo", alvo: "pA", valor: { prazo_validacao_dias: null } },
    { operacao: "alterar_contexto", alvo: "t2", valor: { contexto: { tipo: "continua" } } },
    { operacao: "alterar_modelo_ia", alvo: "t2", valor: { modelo_ia: "modelo_forte" } },
    { operacao: "alterar_tentativas_ia", alvo: "t2", valor: { tentativas_ia: 2 } }]).erros],
  ["gatilho de registro criado, filtrado por entidade", () => { const r = GatilhoEventoCompleto.safeParse({ ...L.gatilho_evento[0], tipo_evento: "registro_criado",
    filtro: { entidade: "contato" } }); return r.success ? [] : r.error.issues.map((i) => i.message); }],
  ...(Object.entries({ remover: null, alterar_prazo: { prazo: "2027-02-01" }, alterar_modo: { modo: "ia" }, liberar_ponto: null,
    alterar_testes: { testes: null }, alterar_modelo_ia: { modelo_ia: null },
    ligar_processo: { processo_id: "pa_x_site", papel: "anterior", tipo: "termino_inicio", folga_dias: 2 } }) as [keyof typeof VALOR_POR_OPERACAO, unknown][]).map(([op, valor]) =>
    [`ajuste ${op}`, () => { const r = VALOR_POR_OPERACAO[op].safeParse(valor); return r.success ? [] : r.error.issues.map((i) => i.message); }] as [string, () => string[]]),
];
const ligacoesBoasBarradas = LIGACOES_BOAS.map(([n, f]) => [n, f()] as const).filter(([, e]) => e.length).map(([n, e]) => `${n}: ${e.join("; ")}`);

// 5. exemplos errados
const tarefaBoa = lidos.tarefa[0];
const avisoPagamento = lidos.evento_sistema.find((e) => e.tipo === "pagamento_confirmado")!;
const ERRADOS: [string, z.ZodType, unknown][] = [
  ["tarefa com estado que não existe", TABELAS.tarefa, { ...tarefaBoa, estado: "feita" }],
  ["lembrete de horário fixo sem a hora", RegraLembreteCompleta, { ...lidos.regra_lembrete[0], tipo: "horario_fixo", parametros: { conteudo: "agenda" } }],
  ["instante sem o Z (L-04)", TABELAS.tarefa, { ...tarefaBoa, criado_em: "2027-01-20T10:30:00" }],
  ["dinheiro com centavos quebrados (L-03)", TABELAS.parcela, { ...lidos.parcela[0], valor: 12.5 }],
  ["id com espaço", TABELAS.tarefa, { ...tarefaBoa, id: "tarefa 1" }],
  ["período impossível", TABELAS.indicador_mensal, { ...lidos.indicador_mensal[0], periodo: "2027-13" }],
  ["coluna obrigatória vazia", TABELAS.tarefa, { ...tarefaBoa, versao_modelo_id: null }],
  ["regra de rotina no formato velho", Json.RegraRecorrencia, { freq: "mensal", ate_dia: 25 }],
  ["rotina mensal com dias da semana", Json.RegraRecorrencia, { frequencia: "mensal", dias_semana: ["seg"] }],
  ["escopo de credencial só com texto", Json.EscopoCredencial, "mcp"],
  ["perguntas com a mesma chave", Json.PerguntasFormulario, [{ chave: "a", texto: "A?", tipo: "texto", obrigatoria: true }, { chave: "a", texto: "B?", tipo: "texto", obrigatoria: false }]],
  ["pasta com marcador desconhecido", Json.ArvorePastas, ["{cliente_nome}/Briefing"]],
  ["lembrete com parâmetro digitado errado", Json.ParametrosLembrete, { hora: "07:00", antecedncia_dias: 1 }],
  ["hora impossível no lembrete", Json.ParametrosLembrete, { hora: "25:00" }],
  ["operação no formato velho", Json.OperacaoSugerida, { acao: "criar_nota", ref: "nt_1" }],
  ["condições comerciais vazias", Json.CondicoesComerciais, {}],
  ["aviso de pagamento sem o contato", AvisoCanal, { ...avisoPagamento, dados: { contrato_id: "ctr_x", paga_em: "2027-01-05", primeira_parcela: true } }],
  ["aviso com dado pessoal aninhado", AvisoCanal, { ...avisoPagamento, dados: { contato: { nome: "Dra. Ana" } } }],
  ["diferença sem o par antes e depois", Json.Diferenca, { estado: "pronta" }],
  ["parâmetro com chave fora do padrão", Json.ValoresParametros, { "Rede Social": "instagram" }],
  ["entrada resolvida com chave fora do padrão", Json.ValoresEntradas, { "logo-final": "https://…" }],
  ["entrada faltando sem dizer o que falta", Json.EntradaFaltando, { chave: "identidade_visual" }],
  ["lembrete com antecedência negativa", Json.Lembretes, [{ antecedencia_minutos: -30 }]],
  ["participante com e-mail inválido", Json.Participantes, [{ nome: "Marcos", email: "marcos@" }]],
  ["preparo com recomendação fora das opções", Json.PreparoPonto, { resumo: "Layout pronto", opcoes: [{ rotulo: "Aprovar", efeito: "Libera o manual" }], recomendacao: "Reprovar", motivo: "…" }],
  ["preparo sem opções", Json.PreparoPonto, { resumo: "Layout pronto", opcoes: [], recomendacao: "Aprovar", motivo: "…" }],
  ["consumo vazio", Json.ConsumoExecucao, {}],
  ["consumo com tokens negativos", Json.ConsumoExecucao, { tokens_entrada: -1 }],
  ["contexto com tipo que não existe", Json.ContextoTarefa, { tipo: "tudo" }],
  ["processo ligado com tipo de ligação que não existe", Json.ProcessosLigados, [{ modelo_processo_id: "mp_site", tipo: "fim_inicio" }]],
  ["ferramenta de IA vazia", TABELAS.execucao, { ...lidos.execucao[0], ferramenta: "" }],
  ["modelo de IA dentro da ferramenta e prompt (agora é coluna própria)", Json.FerramentaPrompt, { ferramenta: "Figma", modelo: "modelo_forte" }],
  ["aviso de tarefa que falhou sem as tentativas", AvisoCanal, { ...avisoPagamento, tipo: "tarefa_falhou", dados: { processo_id: null, volta_como: "ia" } }],
];
const passaramErrados = ERRADOS.filter(([, s, v]) => s.safeParse(v).success).map(([n]) => n);
// 5b. exemplos bons dos formatos que o protótipo não usa: cada um tem de passar
const BONS: [string, z.ZodType, unknown][] = [
  ["diferença de uma alteração", Json.Diferenca, { estado: ["pronta", "em_andamento"], prazo: [null, "2027-01-22"] }],
  ["lembretes de um compromisso", Json.Lembretes, [{ antecedencia_minutos: 30 }, { antecedencia_minutos: 1440, canal: "email" }]],
  ["participantes", Json.Participantes, [{ nome: "Dra. Ana", email: "ana@clinicax.example" }, { nome: "Marcos" }]],
  ["entrada faltando", Json.EntradaFaltando, { chave: "identidade_visual", descricao: "A clínica ainda não tem identidade visual", resolver_com: { tipo: "processo", modelo_processo_id: "mp_iv" } }],
  ["parâmetros de um processo", Json.ValoresParametros, { rede: "instagram", quantidade: 12, com_video: true }],
  ["entradas resolvidas de uma tarefa", Json.ValoresEntradas, { logo_final: "https://drive.google.com/x", paleta: ["#0a3d62", "#f6b93b"] }],
  ["foco de um ponto", Json.ListaApelidos, ["t2", "t3"]],
  ["lembrete diário só em dias úteis", Json.ParametrosLembrete, { hora: "07:00", dias_semana: ["seg", "ter", "qua", "qui", "sex"], conteudo: "agenda do dia" }],
  ["rotina quinzenal", Json.RegraRecorrencia, { frequencia: "semanal", a_cada: 2, dias_semana: ["seg"], prazo: { dia_semana: "qui" } }],
  ["página com texto e vídeo", Json.ConteudoPagina, { blocos: [{ tipo: "texto", titulo: "Como trabalhamos", texto: "…" }, { tipo: "video", url: "https://youtu.be/x" }] }],
  ["consumo numa unidade que não é token", Json.ConsumoExecucao, { unidade: "mensagens", quantidade: 3 }],
  ["contexto novo, com uma tarefa incluída", Json.ContextoTarefa, { tipo: "novo", incluir: ["t1"] }],
  ...Object.entries({
    tarefa_pronta: { modo: "manual", processo_id: null }, ponto_aguardando_validacao: { processo_id: "pa_1" },
    entregavel_ganhou_data: { dono_id: "ct_y", data_prevista: "2027-02-03" }, contrato_perto_do_fim: { contato_id: "ct_y", fim: "2027-01-31", dias_ate_o_fim: 11 },
    medicao_pronta_para_fechar: { contrato_id: "ctr_x", item_comercial_id: null }, testes_esgotados: { processo_id: "pa_1", hook: "legenda_dentro_das_regras" },
    processo_iniciado: { modelo_processo_id: "mp_site", dono_id: "ct_x", nivel: 1 }, processo_concluido: { modelo_processo_id: "mp_onb", dono_id: "ct_x", nivel: 0 },
    tarefa_falhou: { processo_id: "pa_1", tentativas_ia_usadas: 1, volta_como: "manual" }, registro_criado: {}, registro_alterado: {},
  }).map(([tipo, dados]) => [`aviso ${tipo}`, AvisoCanal, { ...avisoPagamento, tipo, dados }] as [string, z.ZodType, unknown]),
];
// quais formatos têm exemplo bom e errado (para a tabela do CONTRATOS.md §5)
const nomeDoFormato = new Map<unknown, string>(Object.entries(Json.FORMATOS).map(([n, e]) => [e, n]));
const exemplos: Record<string, { bons: number; errados: number }> = {};
for (const [lista, tipo] of [[BONS, "bons"], [ERRADOS, "errados"]] as const)
  for (const [, esq] of lista) { const n = nomeDoFormato.get(esq); if (n) (exemplos[n] ??= { bons: 0, errados: 0 })[tipo]++; }
const barradosBons = BONS.filter(([, s, v]) => !s.safeParse(v).success).map(([n, s, v]) => `${n}: ${fmt((s.safeParse(v) as any).error)}`);
// 6. JSON Schema
const semJsonSchema: string[] = [];
for (const [nome, s] of [...Object.entries(TABELAS), ...Object.entries(Json.FORMATOS), ["AvisoCanal", AvisoCanal] as const]) {
  try { z.toJSONSchema(s as z.ZodType, { unrepresentable: "throw" }); } catch (e) { semJsonSchema.push(`${nome}: ${(e as Error).message.slice(0, 120)}`); }
}

// 7. o catálogo de operações (etapa 3, CONTRATOS.md §7)
const ops: string[] = [];          // problemas: devem ficar vazios
const opsAchados: string[] = [];   // achados no protótipo, barrados pelo motivo certo
// 7a. as operações que o protótipo usa: nos efeitos das tarefas e nos itens de sugestão
const efeitosUsados = new Map<string, number>();
for (const v of L.versao_modelo_tarefa) for (const ef of v.efeitos ?? []) efeitosUsados.set(ef.op, (efeitosUsados.get(ef.op) ?? 0) + 1);
for (const v of L.versao_modelo_tarefa) (v.efeitos ?? []).forEach((ef: any, i: number) => ops.push(...conferirEfeito(ef, `${v.id} efeito ${i + 1}`)));
// itens de sugestão do protótipo que o contrato deve barrar. Vazio desde a 1.70: a nota sem dono (C-102) saiu dos dados
const ACHADOS_ESPERADOS: Record<string, string> = {};
const sugestaoDe = new Map(L.sugestao.map((s) => [s.id, s]));
const sugestoesUsadas = new Map<string, number>();
for (const it of L.item_sugestao) {
  const op = it.operacao.op, origem = sugestaoDe.get(it.sugestao_id)?.origem;
  sugestoesUsadas.set(op, (sugestoesUsadas.get(op) ?? 0) + 1);
  const porta = origem === "usuario" ? "json" : "mcp";
  const t = comoTratar(op, porta);
  if (t.trata === "barrada") { ops.push(`item ${it.id} (${op}, por ${porta}): ${t.erro.mensagem}`); continue; }
  const e = conferirChamada(op, it.operacao.dados);
  const esperado = ACHADOS_ESPERADOS[it.id];
  if (esperado) { e && e.mensagem.includes(esperado) ? opsAchados.push(`item ${it.id} (${op}, ${it.estado}): ${e.mensagem}`) : ops.push(`item ${it.id}: devia ser barrado (${esperado})`); continue; }
  if (e) ops.push(`item ${it.id} (${op}): ${e.mensagem}`);
}
// 7b. todo esquema de operação vira JSON Schema e todo erro de exemplo segue o formato
let opsJsonSchema = 0;
for (const [nome, op] of Object.entries(OPERACOES)) for (const [lado, s] of [["entrada", op.entrada], ["saída", op.saida]] as const) {
  try { z.toJSONSchema(s, { unrepresentable: "throw" }); opsJsonSchema++; } catch (e) { ops.push(`${nome} (${lado}) não vira JSON Schema: ${(e as Error).message.slice(0, 100)}`); }
}
// 7c. F-06: toda regra com nome do banco tem frase, e o erro de verdade do SQLite vira a mensagem certa
const migracao = readFileSync(AQUI + "../modelo_fisico/projeto/migrations/0000_inicial.sql", "utf8");
const nomesNoBanco = new Set([...migracao.matchAll(/(?:CONSTRAINT|INDEX) ["`]?((?:ck|uq)_[a-z0-9_]+)["`]?/g)].map((m) => m[1]));
for (const n of nomesNoBanco) if (!REGRAS_DO_BANCO[n]) ops.push(`regra do banco sem frase (F-06): ${n}`);
const banco = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
banco.exec(migracao.replace(/--> statement-breakpoint/g, ""));  // o banco do D1, criado pela migração
const cru = (tabela: string, id: string) => ({ ...(db.prepare(`SELECT * FROM ${tabela} WHERE id = ?`).get(id) as Record<string, unknown>) });
const inserir = (tabela: string, reg: Record<string, unknown>) => {
  const cols = Object.keys(reg);
  banco.prepare(`INSERT INTO ${tabela} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(...(cols.map((c) => reg[c]) as any[]));
};
const parcelaCru = cru("parcela", L.parcela.find((x) => x.contrato_id)!.id);
const contatoCru = cru("contato", "ct_x");
inserir("contato", contatoCru);
const ERROS_DO_BANCO: [string, () => void, string][] = [
  ["parcela marcada como paga sem a data", () => inserir("parcela", { ...parcelaCru, id: "p_t1", paga: 1, paga_em: null }), "ck_parcela__paga_tem_a_data_do_pagamento"],
  ["parcela de proposta e de contrato ao mesmo tempo", () => inserir("parcela", { ...parcelaCru, id: "p_t2", proposta_id: "pr_1" }), "ck_parcela__exatamente_um_entre_proposta_e_contrato_a_8"],
  ["contato sem nenhum identificador", () => inserir("contato", { ...contatoCru, id: "ct_t1", nome_pessoa: null, empresa: null, instagram: null, telefone: null, email: null }), "ck_contato__um_identificador_qualquer_d_031"],
  ["tarefa com estado que não existe", () => inserir("tarefa", { ...cru("tarefa", L.tarefa[0].id), id: "t_t1", estado: "feita" }), "ck_tarefa__estado_valores"],
  ["o mesmo e-mail em dois atores", () => { const a = cru("ator", L.ator.find((x) => x.email)!.id); inserir("ator", a); inserir("ator", { ...a, id: "at_t2", contato_id: null }); }, "uq_ator__email"],
];
const bancoTraduzidos: string[] = [];
for (const [n, f, regra] of ERROS_DO_BANCO) {
  try { f(); ops.push(`erro do banco que não aconteceu: ${n}`); } catch (e) {
    const t = traduzirErroDoBanco((e as Error).message);
    if (t?.regra !== regra) ops.push(`${n}: o banco disse "${(e as Error).message}", traduzido para ${t?.regra ?? "nada"}, esperado ${regra}`);
    else bancoTraduzidos.push(`${n} → ${t.mensagem}`);
  }
}
// 7d. L-08: o que impede excluir; as partes que compõem o registro não contam
const pendX = pendenciasDaExclusao("contato", "ct_x", L);
if (!pendX.some((p) => p.tabela === "contrato") || !pendX.some((p) => p.tabela === "processo_aplicado")) ops.push(`L-08: excluir a Clínica X devia mostrar contrato e processos abertos (veio: ${pendX.map((p) => p.tabela).join(", ")})`);
const contatoSemNada = L.contato.find((c) => !pendenciasDaExclusao("contato", c.id, L).length);
if (!contatoSemNada) ops.push("L-08: nenhum contato do protótipo pode ser excluído (devia haver ao menos um sem nada aberto)");
const funilComOport = L.funil.find((f) => L.oportunidade.some((o) => o.funil_id === f.id && o.situacao === "aberta"));
if (funilComOport && pendenciasDaExclusao("funil", funilComOport.id, L).some((p) => p.tabela === "etapa_funil")) ops.push("L-08: as etapas compõem o funil e não deviam bloquear a exclusão dele");
// 7e. a chave de repetição: a tarefa refeita tem a mesma chave; itens diferentes, chaves diferentes; a mesma coisa com outra data, a mesma
const k1 = chaveDoEfeito({ processo_id: "pa_agenda", tarefa_id: "t_a", apelido: "t1", posicao: 2, item: { entregavel_id: "eg_1", data: "2027-02-03" } });
const k2 = chaveDoEfeito({ processo_id: "pa_agenda", tarefa_id: "t_a", apelido: "t1", posicao: 2, item: { entregavel_id: "eg_1", data: "2027-02-05" } });
const k3 = chaveDoEfeito({ processo_id: "pa_agenda", tarefa_id: "t_a", apelido: "t1", posicao: 2, item: { entregavel_id: "eg_2", data: "2027-02-03" } });
if (k1 !== k2 || k1 === k3) ops.push(`chave de repetição: ${k1} / ${k2} / ${k3}`);
// 7f. chamadas erradas de propósito: cada uma barrada pelo motivo certo
const barra = (nome: string, dados: unknown) => conferirChamada(nome, dados)?.mensagem ?? null;
const barraPorta = (nome: string, porta: any) => { const r = comoTratar(nome, porta); return r.trata === "barrada" ? r.erro.mensagem : null; };
const ef = (o: any) => conferirEfeito(o)[0] ?? null;
const erroOk = (e: unknown) => ErroOperacao.safeParse(e).success ? null : "barrado";
const CHAMADAS_ERRADAS: [string, () => string | null][] = [
  ["operação que não existe", () => barra("apagar_tudo", {})],
  ["campo a mais (digitado errado)", () => barra("criar_nota", { contato_id: "ct_x", texto: "x", txto: "y" })],
  ["nota sem dono (A-8, C-102)", () => barra("criar_nota", { texto: "Dra. Ana aprova por áudio" })],
  ["ler as credenciais de acesso pela leitura genérica (§12)", () => barra("listar_registros", { tabela: "credencial_acesso" })],
  ["pedir mais de 100 registros de uma vez", () => barra("listar_registros", { tabela: "contato", limite: 500 })],
  ["avisos do canal com cursor negativo", () => barra("listar_eventos", { desde: -1 })],
  ["campo obrigatório faltando", () => barra("criar_compromisso", { inicio: "2027-01-21T10:00:00Z" })],
  ["dinheiro em reais numa parcela", () => barra("criar_parcela", { contrato_id: "ctr_y", descricao: "Extra", valor: 250.5 })],
  ["parcela de proposta e de contrato (A-8)", () => barra("criar_parcela", { contrato_id: "ctr_y", proposta_id: "pr_1", descricao: "Extra", valor: 1000 })],
  ["coluna do sistema num cadastro (o estado do contrato)", () => barra("alterar_contrato", { id: "ctr_y", versao_registro: 1, estado: "finalizado" })],
  ["alterar sem dizer a versão lida (L-06)", () => barra("alterar_contato", { id: "ct_x", empresa: "Clínica X Ltda" })],
  ["alterar sem nenhuma coluna", () => barra("alterar_contato", { id: "ct_x", versao_registro: 3 })],
  ["entregar resultado sem a ferramenta", () => barra("entregar_resultado", { tarefa_id: "t1", saidas: {}, modelo: "modelo_forte" })],
  ["entregar resultado com a ferramenta vazia", () => barra("entregar_resultado", { tarefa_id: "t1", saidas: {}, ferramenta: "", modelo: "x" })],
  ["preparo com a recomendação fora das opções", () => barra("preparar_ponto", { ponto_id: "p1", preparo: { resumo: "r", opcoes: [{ rotulo: "Aprovar", efeito: "e" }], recomendacao: "Reprovar", motivo: "m" } })],
  ["deslocar o prazo da tarefa e do processo juntos", () => barra("alterar_prazo", { tarefa_id: "t1", processo_id: "pa_1", deslocar_dias: 2 })],
  ["deslocar o prazo em zero dias", () => barra("alterar_prazo", { tarefa_id: "t1", deslocar_dias: 0 })],
  ["ligar um processo a ele mesmo", () => barra("ligar_processos", { anterior_id: "pa_1", seguinte_id: "pa_1", tipo: "termino_inicio", folga_dias: 0 })],
  ["negociação perdida sem o motivo", () => barra("fechar_oportunidade", { oportunidade_id: "op_1", resultado: "perdida" })],
  ["parcela paga sem a data", () => barra("marcar_parcela_paga", { parcela_id: "p1", paga: true, versao_registro: 1 })],
  ["reprovar sem escolher o que refazer", () => barra("reprovar_ponto", { ponto_id: "p1", motivo: "m", versao_registro: 1 })],
  ["ajuste com operação que não existe", () => barra("ajustar_processo", { processo_id: "pa_1", ajustes: [{ operacao: "apagar", alvo: "t1", valor: null, justificativa: "x" }] })],
  ["sugestão sem itens", () => barra("sugerir_alteracoes", { titulo: "Nada", itens: [] })],
  ["o agente aprovando um ponto (Q-016)", () => barraPorta("aprovar_ponto", "mcp")],
  ["o agente marcando uma parcela como paga", () => barraPorta("marcar_parcela_paga", "mcp")],
  ["o agente mudando uma configuração (D-025)", () => barraPorta("alterar_configuracao", "mcp")],
  ["um efeito chamando uma operação de rotina do sistema", () => barraPorta("fechar_mes", "efeito")],
  ["efeito com uma operação que não pode ser efeito", () => ef({ op: "marcar_parcela_paga", dados: { parcela_id: "{{parcela}}", paga: true } })],
  ["efeito que cria o contrato ao concluir, sem você aprovar antes", () => ef({ op: "criar_contrato_da_proposta", dados: { proposta_id: "{{proposta}}" } })],
  ["efeito que cria uma parcela ao concluir (dinheiro só depois do ponto)", () => ef({ op: "criar_parcela", dados: { contrato_id: "{{contrato}}", descricao: "Extra", valor: 1000 } })],
  ["o agente criando uma tarefa direto (itens dele só com a sua aprovação, D-050)", () => comoTratar("criar_tarefa_avulsa", "mcp").trata === "vira_sugestao" ? "vira sugestão" : null],
  ["efeito com um dado que a operação não tem", () => ef({ op: "registrar_entrega", dados: { entregavel_id: "{{entregavel}}", link: "{{link_publicacao}}" } })],
  ["efeito sem um dado obrigatório", () => ef({ op: "aplicar_processo", dados: { dono_id: "{{processo.dono_id}}" } })],
  ["efeito com um valor fixo do tipo errado", () => ef({ op: "planejar_entregavel", dados: { entregavel_id: "{{item.entregavel_id}}", data_prevista: "amanhã" } })],
  ["erro de edição cruzada sem a versão atual", () => erroOk({ codigo: "editado_por_outro", mensagem: "Isto mudou enquanto você editava" })],
  ["erro de exclusão bloqueada sem dizer o que falta", () => erroOk({ codigo: "exclusao_bloqueada", mensagem: "Há coisas ligadas" })],
];
const chamadasErradasQuePassaram = CHAMADAS_ERRADAS.filter(([, f]) => !f()).map(([n]) => n);
if (process.argv.includes("--motivos")) for (const [n, f] of CHAMADAS_ERRADAS) console.log(`  ${n} → ${f()}`);
// 7g. chamadas certas que o protótipo não usa: cada uma aceita
const aceita = (nome: string, dados: unknown) => conferirChamada(nome, dados)?.mensagem ?? null;
const CHAMADAS_BOAS: [string, () => string | null][] = [
  ["ler os avisos do canal a partir do nº 2", () => aceita("listar_eventos", { desde: 2 })],
  ["ler um contato pela leitura genérica", () => aceita("obter_registro", { tabela: "contato", id: "ct_x" })],
  ["entregar o resultado com ferramenta, modelo e consumo", () => aceita("entregar_resultado", { tarefa_id: "pa_post_agencia_0119_t2", saidas: { legenda: "Texto" },
    ferramenta: "codex", modelo: "modelo_forte", consumo: { tokens_entrada: 1200, tokens_saida: 300 } })],
  ["preparar um ponto", () => aceita("preparar_ponto", { ponto_id: "p1", preparo: { resumo: "Layout pronto", opcoes: [{ rotulo: "Aprovar", efeito: "Libera o manual" },
    { rotulo: "Reprovar", efeito: "Volta para ajuste" }], recomendacao: "Aprovar", motivo: "Os dois itens estão atendidos" } })],
  ["ligar dois processos, início com início", () => aceita("ligar_processos", { anterior_id: "pa_onb_x", seguinte_id: "pa_acessos_x", tipo: "inicio_inicio", folga_dias: 0 })],
  ["reprovar escolhendo as tarefas para refazer", () => aceita("reprovar_ponto", { ponto_id: "p1", motivo: "Cores fora da identidade", refazer: ["t3"], versao_registro: 2 })],
  ["criar um lead só com o @ do Instagram (D-031)", () => aceita("criar_contato", { instagram: "@clinicanova" })],
  ["alterar só a empresa de um contato, dizendo a versão lida", () => aceita("alterar_contato", { id: "ct_x", versao_registro: 3, empresa: "Clínica X Ltda" })],
  ["excluir um contato (a exclusão confere o que está aberto)", () => aceita("excluir_contato", { id: "ct_x", versao_registro: 3 })],
  ["tirar uma etiqueta (tabela de ligação: as duas pontas)", () => aceita("excluir_contato_etiqueta", { contato_id: "ct_x", etiqueta: "parceiro" })],
  ["parcela nova sem a ordem: vai para o fim", () => aceita("criar_parcela", { contrato_id: "ctr_y", descricao: "Extra", valor: 25000, prazo: "2027-03-10" })],
  ["sugestão com uma parcela, colada por você", () => aceita("sugerir_alteracoes", { titulo: "Cobrar extra", itens: [{ op: "criar_parcela", dados: { contrato_id: "ctr_y", descricao: "Extra", valor: 25000 } }] })],
  ["um Modelo de Processo novo pelo nome", () => aceita("publicar_versao_modelo_processo", { nome: "Atendimento de balcão", sequencia: versaoProcesso.get("mpv_post_1")!.sequencia })],
  ["erro de exclusão bloqueada com o que falta", () => erroOk({ codigo: "exclusao_bloqueada", mensagem: "Clínica X tem 1 contrato vigente", pendencias: [{ tabela: "contrato", id: "ctr_x", titulo: "Identidade e site", situacao: "vigente" }] })],
];
const chamadasBoasBarradas = CHAMADAS_BOAS.map(([n, f]) => [n, f()] as const).filter(([, e]) => e).map(([n, e]) => `${n}: ${e}`);
const operacoes = {
  total: Object.keys(OPERACOES).length, nomeadas: Object.keys(OPERACOES_NOMEADAS).length, de_cadastro: Object.keys(OPERACOES_CADASTRO).length,
  usadas_nos_efeitos: Object.fromEntries([...efeitosUsados].sort()), usadas_nas_sugestoes: Object.fromEntries([...sugestoesUsadas].sort()),
  achados_no_prototipo: opsAchados, regras_do_banco: nomesNoBanco.size, erros_do_banco_traduzidos: bancoTraduzidos,
  pendencias_excluir_clinica_x: pendX.map((p) => `${p.tabela} ${p.id} (${p.situacao})`),
  chamadas_erradas: CHAMADAS_ERRADAS.length, chamadas_erradas_que_passaram: chamadasErradasQuePassaram,
  chamadas_boas: CHAMADAS_BOAS.length, chamadas_boas_barradas: chamadasBoasBarradas, esquemas_em_json_schema: opsJsonSchema, problemas: ops,
};

const resultado = {
  tabelas: Object.keys(TABELAS).length, registros, registros_com_erro: erros.length, erros,
  json_conferidos: Object.values(jsonConferidos).reduce((a, b) => a + b, 0), formatos_conferidos: Object.keys(jsonConferidos).length,
  json_por_formato: Object.fromEntries(Object.entries(jsonConferidos).sort()),
  exemplos_por_formato: Object.fromEntries(Object.entries(exemplos).sort()),
  json_sem_formato: jsonPendentes, historico_fora_da_tabela: historico, avisos_do_canal: lidos.evento_sistema.length, canal_com_erro: canal,
  errados: ERRADOS.length, errados_que_passaram: passaramErrados, bons: BONS.length, bons_barrados: barradosBons,
  processos_conferidos: conferidosProcessos, processos_com_erro: processos, avisos_processos: avisosProcessos,
  ligacoes_erradas: LIGACOES_ERRADAS.length, ligacoes_erradas_que_passaram: ligacoesQuePassaram,
  ligacoes_boas: LIGACOES_BOAS.length, ligacoes_boas_barradas: ligacoesBoasBarradas,
  esquemas_em_json_schema: Object.keys(TABELAS).length + Object.keys(Json.FORMATOS).length + 1, sem_json_schema: semJsonSchema,
  operacoes,
};
writeFileSync(AQUI + "resultado_validacao.json", JSON.stringify(resultado, null, 1));
const ok = !erros.length && !historico.length && !canal.length && !passaramErrados.length && !barradosBons.length && !semJsonSchema.length
  && !processos.length && !ligacoesQuePassaram.length && !ligacoesBoasBarradas.length
  && !ops.length && !chamadasErradasQuePassaram.length && !chamadasBoasBarradas.length;
console.log(`${ok ? "PASSOU" : "FALHOU"} · ${registros} registros em ${resultado.tabelas} tabelas, ${erros.length} com erro · ` +
  `${resultado.json_conferidos} valores JSON conferidos em ${resultado.formatos_conferidos} formatos` +
  (Object.keys(jsonPendentes).length ? ` (${Object.values(jsonPendentes).reduce((a, b) => a + b, 0)} sem formato ainda)` : "") + " · " +
  `processos ${conferidosProcessos.versoes_de_tarefa} versões de tarefa, ${conferidosProcessos.versoes_de_processo} de processo e ${conferidosProcessos.processos_aplicados} aplicados, ${processos.length} erros, ${avisosProcessos.length} avisos · ` +
  `ligações erradas barradas ${LIGACOES_ERRADAS.length - ligacoesQuePassaram.length} de ${LIGACOES_ERRADAS.length} · certas aceitas ${LIGACOES_BOAS.length - ligacoesBoasBarradas.length} de ${LIGACOES_BOAS.length} · ` +
  `histórico ${historico.length} fora · canal ${resultado.avisos_do_canal} avisos, ${canal.length} com erro · errados barrados ${ERRADOS.length - passaramErrados.length} de ${ERRADOS.length} · bons aceitos ${BONS.length - barradosBons.length} de ${BONS.length} · ` +
  `JSON Schema ${resultado.esquemas_em_json_schema - semJsonSchema.length} de ${resultado.esquemas_em_json_schema} · ` +
  `operações ${operacoes.total} (${operacoes.nomeadas} com nome, ${operacoes.de_cadastro} de cadastro), ${ops.length} problemas, ${opsAchados.length === 1 ? "1 achado" : opsAchados.length + " achados"} no protótipo · ` +
  `erros do banco traduzidos ${bancoTraduzidos.length} de ${ERROS_DO_BANCO.length} · chamadas erradas barradas ${CHAMADAS_ERRADAS.length - chamadasErradasQuePassaram.length} de ${CHAMADAS_ERRADAS.length} · ` +
  `certas aceitas ${CHAMADAS_BOAS.length - chamadasBoasBarradas.length} de ${CHAMADAS_BOAS.length}`);
for (const x of [...erros.slice(0, 25), ...historico.slice(0, 10), ...canal, ...passaramErrados.map((n) => "passou e não devia: " + n), ...barradosBons.map((n) => "barrado e não devia: " + n), ...semJsonSchema,
  ...processos.slice(0, 40), ...ligacoesQuePassaram.map((n) => "ligação errada que passou: " + n), ...ligacoesBoasBarradas.map((n) => "ligação certa barrada: " + n),
  ...ops.slice(0, 40), ...chamadasErradasQuePassaram.map((n) => "chamada errada que passou: " + n), ...chamadasBoasBarradas.map((n) => "chamada certa barrada: " + n)]) console.log("   ", x);
process.exit(ok ? 0 : 1);
