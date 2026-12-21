// O catálogo inteiro (CONTRATOS.md §7) e as conferências que valem para qualquer operação: quem pode chamar, se vira sugestão,
// os dados de uma chamada e de um efeito, a chave de repetição dos efeitos, o erro do banco traduzido (F-06) e o que impede
// uma exclusão (L-08). Tudo são funções puras: recebem os registros já lidos e não acessam o banco (D-036, CT-18).
import * as z from "zod";
import { META, REGRAS_DO_BANCO } from "./entidades.ts";
import { OPERACOES_NOMEADAS, type ErroOperacao, type Operacao, type Porta } from "./operacoes.ts";
import { OPERACOES_CADASTRO } from "./operacoes_cadastro.ts";
import { PADRAO_REFERENCIA, referenciasDoValor } from "./processos.ts";

const repetidos = Object.keys(OPERACOES_NOMEADAS).filter((n) => n in OPERACOES_CADASTRO);
if (repetidos.length) throw new Error(`operação com nome repetido no catálogo: ${repetidos.join(", ")}`);

/** Todas as operações, pelo nome. */
export const OPERACOES: Record<string, Operacao> = { ...(OPERACOES_NOMEADAS as Record<string, Operacao>), ...OPERACOES_CADASTRO };

const fmt = (e: z.ZodError) => e.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`);

/** Como uma chamada é tratada (CT-33): feita direto, vira sugestão ou é barrada. A autonomia das Configurações (Q-005) pode
 * passar uma operação do agente de "direto" para "sugestao" e de volta; "nunca" não muda. */
export function comoTratar(nome: string, porta: Porta, autonomia?: Record<string, "direto" | "sugestao">):
  { trata: "direto" | "vira_sugestao" } | { trata: "barrada"; erro: ErroOperacao } {
  const op = OPERACOES[nome];
  if (!op) return { trata: "barrada", erro: { codigo: "formato_invalido", mensagem: `A operação ${nome} não existe no catálogo` } };
  if (porta === "mcp" && op.agente === "nunca") return { trata: "barrada", erro: { codigo: "sem_permissao", mensagem: `O agente não faz ${nome}: é sua (${op.origem})` } };
  if (!op.portas.includes(porta)) return { trata: "barrada", erro: { codigo: "sem_permissao", mensagem: `A operação ${nome} não pode ser chamada por ${porta}` } };
  if (porta === "json") return { trata: op.leitura ? "direto" : "vira_sugestao" };
  if (porta !== "mcp") return { trata: "direto" };
  const modo = autonomia?.[nome] ?? op.agente;
  return { trata: modo === "sugestao" ? "vira_sugestao" : "direto" };
}

/** Confere os dados de uma chamada contra a entrada da operação. Devolve o erro, ou nada. */
export function conferirChamada(nome: string, dados: unknown): ErroOperacao | null {
  const op = OPERACOES[nome];
  if (!op) return { codigo: "formato_invalido", mensagem: `A operação ${nome} não existe no catálogo` };
  const r = op.entrada.safeParse(dados);
  return r.success ? null : { codigo: "formato_invalido", mensagem: `${nome}: ${fmt(r.error)[0]}`, erros: fmt(r.error) };
}

/** Confere um efeito de tarefa (CT-19, CT-21, CT-33): a operação existe, pode ser efeito, a sensível só depois do ponto, e os
 * dados têm as chaves da entrada. Um valor com {{referência}} só é conferido quando a tarefa termina; o fixo, já ao salvar. */
export function conferirEfeito(ef: { op: string; dados: Record<string, unknown>; quando?: string }, onde = ""): string[] {
  const op = OPERACOES[ef.op];
  const p = onde ? `${onde}: ` : "";
  if (!op) return [`${p}a operação ${ef.op} não existe no catálogo`];
  if (!op.portas.includes("efeito") || !op.efeito) return [`${p}${ef.op} não pode ser efeito de tarefa (${op.descricao})`];
  const erros: string[] = [];
  if (op.efeito.so_depois_do_ponto && ef.quando !== "depois_do_ponto")
    erros.push(`${p}${ef.op} só roda depois do ponto do trecho: você aprova antes (CT-33)`);
  const shape = (op.entrada as unknown as { shape?: Record<string, z.ZodType> }).shape;
  if (!shape) return erros;
  for (const k of Object.keys(ef.dados)) if (!(k in shape)) erros.push(`${p}${ef.op}: ${k} não é um dado da operação (tem: ${Object.keys(shape).join(", ")})`);
  for (const [k, s] of Object.entries(shape)) {
    const v = ef.dados[k];
    if (v === undefined) { if (!s.safeParse(undefined).success) erros.push(`${p}${ef.op}: falta ${k}`); continue; }
    if (referenciasDoValor(v).length) continue;
    const r = s.safeParse(v);
    if (!r.success) erros.push(`${p}${ef.op}.${k}: ${fmt(r.error)[0]}`);
  }
  return erros;
}

/** A chave de repetição de um efeito (CT-34): o processo, a tarefa (pelo apelido), a posição do efeito e o item. É o que vai no
 * campo correlacao do histórico; antes de rodar, o núcleo procura a chave. A tarefa refeita tem a mesma chave. */
export function chaveDoEfeito(a: { processo_id: string | null; tarefa_id: string; apelido: string | null; posicao: number; item?: unknown }): string {
  // o item é achado pelo primeiro id dele (entregavel_id, contrato_id…), para a mesma coisa ter a mesma chave mesmo com outra data
  const idDoItem = (x: unknown) => x && typeof x === "object" ? Object.entries(x).find(([k]) => k === "id" || k.endsWith("_id"))?.[1] : undefined;
  const item = a.item === undefined ? "" : `:${String(idDoItem(a.item) ?? JSON.stringify(a.item))}`;
  return `efeito:${a.processo_id ? `${a.processo_id}:${a.apelido}` : a.tarefa_id}:${a.posicao}${item}`;
}

/** Traduz o erro do banco (F-06). Regra CHECK: o D1 diz o nome (ck_…). Único: o SQLite diz a tabela e as colunas. */
export function traduzirErroDoBanco(mensagem: string): ErroOperacao | null {
  const ck = /CHECK constraint failed: (\w+)/.exec(mensagem);
  if (ck) {
    const r = REGRAS_DO_BANCO[ck[1]];
    return r ? { codigo: "regra_violada", regra: ck[1], mensagem: `${r.tabela}: ${r.regra}` } : null;
  }
  const uq = /UNIQUE constraint failed: (.+)$/.exec(mensagem);
  if (uq) {
    const idx = /index '(\w+)'/.exec(uq[1]);
    if (idx) { const r = REGRAS_DO_BANCO[idx[1]]; return r ? { codigo: "regra_violada", regra: idx[1], mensagem: `${r.tabela}: ${r.regra}` } : null; }
    const cols = uq[1].split(",").map((x) => x.trim().split("."));
    const tabela = cols[0][0], nomes = cols.map((c) => c[1]);
    const achou = Object.entries(REGRAS_DO_BANCO).find(([, r]) => r.tabela === tabela && r.colunas
      && r.colunas.length === nomes.length && r.colunas.every((c) => nomes.includes(c)));
    return achou ? { codigo: "regra_violada", regra: achou[0], mensagem: `${tabela}: ${achou[1].regra}` } : null;
  }
  return null;
}

/** O que ainda está aberto, por tabela (L-08): só o que tem ciclo de vida bloqueia uma exclusão. Notas, links e marcas não. */
export const AINDA_ABERTO: Record<string, (r: Record<string, any>) => boolean> = {
  oportunidade: (r) => r.situacao === "aberta",
  proposta: (r) => ["rascunho", "enviada"].includes(r.estado),
  contrato: (r) => ["rascunho", "vigente", "pausado"].includes(r.estado),
  projeto: (r) => r.estado !== "finalizado",
  entregavel: (r) => ["previsto", "em_producao", "pronto"].includes(r.situacao),
  medicao: (r) => r.situacao === "aberta",
  processo_aplicado: (r) => ["planejado", "em_andamento"].includes(r.estado),
  tarefa: (r) => !["concluida", "concluida_por_ia", "dispensada"].includes(r.estado),
  rotina: (r) => r.ativa === true && (!r.fim || r.fim >= new Date().toISOString().slice(0, 10)),
  gatilho_evento: (r) => r.ativo === true,
  parcela: (r) => r.paga === false && !!r.contrato_id,
};

/** O que impede excluir um registro (L-08): os registros de outras tabelas que apontam para ele e ainda estão abertos.
 * As partes que o compõem (META.compoe) não contam: saem juntas. Recebe os registros já lidos, por tabela. */
export function pendenciasDaExclusao(tabela: string, id: string, registros: Record<string, Record<string, any>[]>):
  { tabela: string; id: string; titulo: string; situacao: string | null }[] {
  const out: { tabela: string; id: string; titulo: string; situacao: string | null }[] = [];
  for (const [outra, meta] of Object.entries(META)) {
    const aberto = AINDA_ABERTO[outra];
    if (!aberto || meta.compoe.includes(tabela)) continue;
    const cols = Object.entries(meta.refs).filter(([, alvo]) => alvo === tabela).map(([c]) => c);
    if (!cols.length) continue;
    for (const r of registros[outra] ?? []) {
      if (r.excluido_em || !cols.some((c) => r[c] === id) || !aberto(r)) continue;
      out.push({ tabela: outra, id: r.id, titulo: r.titulo ?? r.nome ?? r.apelido ?? r.descricao ?? r.id, situacao: r.estado ?? r.situacao ?? null });
    }
  }
  return out;
}

/** Uma referência inteira? (para as conferências dos efeitos) */
export const ehReferenciaInteira = (v: unknown) => typeof v === "string" && PADRAO_REFERENCIA.test(v);
