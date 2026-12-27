// O catálogo inteiro (CONTRATOS.md §7) e as conferências que valem para qualquer operação: quem pode chamar, se vira sugestão, os
// dados de uma chamada e de um efeito, a chave de repetição, o erro do banco traduzido e o que impede uma exclusão.
// Tudo são funções puras: recebem o que já foi lido e não acessam o banco (D-036, CT-18).
import * as z from "zod";
import { REGRAS_DO_BANCO } from "./entidades.ts";
import { OPERACOES_NOMEADAS, type ErroOperacao, type Operacao, type Porta } from "./operacoes.ts";
import { OPERACOES_CADASTRO } from "./operacoes_cadastro.ts";
import { ACOES } from "./acoes.ts";
import { colunas, entradaAlterar, entradaCriar, tratarDados, type Quem } from "./dados.ts";
import { referencias, type TabelaEsquema } from "./pecas.ts";

/** Todas as operações do motor, pelo nome. */
export const OPERACOES: Record<string, Operacao> = { ...(OPERACOES_NOMEADAS as Record<string, Operacao>), ...OPERACOES_CADASTRO };

const fmt = (e: z.ZodError) => e.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`);

type Trata = { trata: "direto" | "vira_sugestao" } | { trata: "barrada"; erro: ErroOperacao };
/** O que o catálogo sabe da empresa na hora da chamada: as tabelas dos esquemas ligados e a autonomia das Configurações. */
export type Empresa = { tabelas?: Record<string, TabelaEsquema>; ligados?: readonly string[]; autonomia?: Record<string, "direto" | "sugestao"> };
const barra = (codigo: ErroOperacao["codigo"], mensagem: string): Trata => ({ trata: "barrada", erro: { codigo, mensagem } });
const DADOS: Record<string, "criar" | "alterar" | "excluir"> = { criar_registro: "criar", alterar_registro: "alterar", excluir_registro: "excluir" };
const QUEM: Record<Porta, Quem> = { tela: "pessoa", mcp: "agente", json: "json", efeito: "efeito", sistema: "sistema", programa: "sistema", externo: "sistema" };

/** Como uma chamada é tratada (CT-33): feita na hora, vira sugestão ou é barrada. A autonomia das Configurações pode passar uma
 * operação do agente de "direto" para "sugestao" e de volta; "nunca" não muda. Numa tabela ou numa ação de esquema, quem diz é
 * a própria tabela ou ação (CT-46, CT-48). */
export function comoTratar(nome: string, porta: Porta, dados: Record<string, any> = {}, emp: Empresa = {}): Trata {
  const op = OPERACOES[nome];
  if (!op) return barra("formato_invalido", `A operação ${nome} não existe no catálogo`);
  if (porta === "mcp" && op.agente === "nunca") return barra("sem_permissao", `O agente não faz ${nome}: é com você (${op.origem})`);
  if (!op.portas.includes(porta)) return barra("sem_permissao", `A operação ${nome} não pode ser chamada por ${porta}`);
  if (nome in DADOS) {
    const t = emp.tabelas?.[dados.tabela]; if (!t) return barra("esquema_desligado", `A tabela ${dados.tabela} não existe ou está desligada nesta empresa`);
    const r = tratarDados(t, DADOS[nome], QUEM[porta], Object.keys(dados.dados ?? {}), { quando: dados.quando });
    if (r.trata === "barrada") return barra("sem_permissao", r.motivo);
    const conf = DADOS[nome] === "criar" ? entradaCriar(t).safeParse(dados.dados) : DADOS[nome] === "alterar" ? entradaAlterar(t).safeParse(dados.dados) : null;
    if (conf && !conf.success && porta !== "efeito") return { trata: "barrada", erro: { codigo: "formato_invalido", mensagem: `${t.nome}: ${fmt(conf.error)[0]}`, erros: fmt(conf.error) } };
    const modo = porta === "mcp" ? emp.autonomia?.[`${nome}:${t.nome}`] : undefined;
    return modo && DADOS[nome] !== "excluir" ? { trata: modo === "sugestao" ? "vira_sugestao" : "direto" } : r;
  }
  if (nome === "executar_acao") {
    const a = ACOES[dados.acao]; if (!a) return barra("nao_encontrado", `A ação ${dados.acao} não existe`);
    for (const e of [a.esquema, ...(a.precisa ?? [])]) if (!emp.ligados?.includes(e)) return barra("esquema_desligado", `A ação ${dados.acao} precisa do esquema ${e}, que está desligado`);
    if (porta === "mcp" && a.agente === "nunca") return barra("sem_permissao", `O agente não faz ${dados.acao}: é com você`);
    if (!a.portas.includes(porta)) return barra("sem_permissao", `A ação ${dados.acao} não pode ser chamada por ${porta}`);
    if (porta === "efeito" && a.efeito?.so_depois_do_ponto && dados.quando !== "depois_do_ponto") return barra("sem_permissao", `${dados.acao} só roda depois do ponto: você aprova antes`);
    const conf = a.entrada.safeParse(dados.dados); if (!conf.success && porta !== "efeito") return { trata: "barrada", erro: { codigo: "formato_invalido", mensagem: `${dados.acao}: ${fmt(conf.error)[0]}`, erros: fmt(conf.error) } };
    if (porta === "json") return { trata: "vira_sugestao" };
    return { trata: porta === "mcp" && (emp.autonomia?.[`executar_acao:${dados.acao}`] ?? a.agente) === "sugestao" ? "vira_sugestao" : "direto" };
  }
  if (porta === "json") return { trata: op.leitura ? "direto" : "vira_sugestao" };
  if (porta !== "mcp") return { trata: "direto" };
  return { trata: (emp.autonomia?.[nome] ?? op.agente) === "sugestao" ? "vira_sugestao" : "direto" };
}

/** Confere os dados de uma chamada contra a entrada da operação. Devolve o erro, ou nada. */
export function conferirChamada(nome: string, dados: unknown): ErroOperacao | null {
  const op = OPERACOES[nome];
  if (!op) return { codigo: "formato_invalido", mensagem: `A operação ${nome} não existe no catálogo` };
  const r = op.entrada.safeParse(dados);
  return r.success ? null : { codigo: "formato_invalido", mensagem: `${nome}: ${fmt(r.error)[0]}`, erros: fmt(r.error) };
}

/** Confere um efeito de etapa (CT-19, CT-21, CT-33): a operação existe, pode ser efeito, a sensível só depois do ponto, e os
 * dados têm as chaves da entrada. Um valor com {{referência}} só é conferido quando a etapa termina; o fixo, já ao salvar. */
export function conferirEfeito(ef: { op: string; dados: Record<string, unknown>; quando?: string }, onde = "", emp?: Empresa): string[] {
  const op = OPERACOES[ef.op];
  const p = onde ? `${onde}: ` : "";
  if (!op) return [`${p}a operação ${ef.op} não existe no catálogo`];
  if (!op.portas.includes("efeito") || !op.efeito) return [`${p}${ef.op} não pode ser efeito de etapa (${op.descricao})`];
  const erros: string[] = [];
  if (["criar_registro", "alterar_registro", "executar_acao"].includes(ef.op) && emp) { const r = comoTratar(ef.op, "efeito", { ...ef.dados, quando: ef.quando }, emp); if (r.trata === "barrada") erros.push(`${p}${r.erro.mensagem}`); }
  if (op.efeito.so_depois_do_ponto && ef.quando !== "depois_do_ponto")
    erros.push(`${p}${ef.op} só roda depois do ponto do trecho: você aprova antes (CT-33)`);
  const shape = (op.entrada as unknown as { shape?: Record<string, z.ZodType> }).shape;
  if (!shape) return erros;
  for (const k of Object.keys(ef.dados)) if (!(k in shape)) erros.push(`${p}${ef.op}: ${k} não é um dado da operação (tem: ${Object.keys(shape).join(", ")})`);
  for (const [k, s] of Object.entries(shape)) {
    const v = ef.dados[k];
    if (v === undefined) { if (!s.safeParse(undefined).success) erros.push(`${p}${ef.op}: falta ${k}`); continue; }
    if (referencias(v).length) continue;
    const r = s.safeParse(v);
    if (!r.success) erros.push(`${p}${ef.op}.${k}: ${fmt(r.error)[0]}`);
  }
  return erros;
}

/** A chave de repetição de um efeito (CT-34): o processo, a etapa (pelo apelido), a posição do efeito e o item. É o que vai no
 * campo correlacao do histórico; antes de rodar, o núcleo procura a chave. A etapa refeita tem a mesma chave. */
export function chaveDoEfeito(a: { processo_id: string | null; etapa_id: string; apelido: string | null; posicao: number; item?: unknown }): string {
  // o item é achado pelo primeiro id dele (contato_id, proposta_id…), para a mesma coisa ter a mesma chave mesmo com outra data
  const idDoItem = (x: unknown) => x && typeof x === "object" ? Object.entries(x).find(([k]) => k === "id" || k.endsWith("_id"))?.[1] : undefined;
  const item = a.item === undefined ? "" : `:${String(idDoItem(a.item) ?? JSON.stringify(a.item))}`;
  return `efeito:${a.processo_id ? `${a.processo_id}:${a.apelido}` : a.etapa_id}:${a.posicao}${item}`;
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

/** Os registros que apontam para este e ainda estão abertos (L-08). As partes não contam: saem juntas. Também conta o trabalho em
 * andamento sobre ele. Recebe as definições das tabelas e os registros já lidos. */
export function pendenciasDaExclusao(tabela: string, id: string, tabelas: Record<string, TabelaEsquema>, registros: Record<string, Record<string, any>[]>): { tabela: string; id: string; titulo: string; situacao: string | null }[] {
  const out: { tabela: string; id: string; titulo: string; situacao: string | null }[] = [], mostra = (t: string, r: Record<string, any>) => out.push({ tabela: t, id: r.id, titulo: String(r.titulo ?? r.nome ?? r.descricao ?? r.id), situacao: r.estado ?? r.situacao ?? null });
  for (const t of Object.values(tabelas)) {
    if (!t.aberto_quando) continue;
    for (const c of t.campos) {
      if (c.nome === t.parte_de || !((c.tipo === "referencia" && c.aponta === tabela) || c.tipo === "registro")) continue;
      for (const r of registros[t.nome] ?? []) {
        const [a, b] = colunas(c), aponta = c.tipo === "registro" ? r[a] === tabela && r[b] === id : r[a] === id;
        if (!r.excluido_em && aponta && Object.entries(t.aberto_quando).some(([k, vs]) => vs.includes(String(r[k])))) mostra(t.nome, r);
      }
    }
  }
  for (const t of ["fluxo_aplicado", "processo_aplicado"]) for (const r of registros[t] ?? []) if (r.assunto_entidade === tabela && r.assunto_id === id && !["concluido", "dispensado"].includes(r.estado)) mostra(t, r);
  return out;
}
/** O que sai junto na exclusão: as partes, e as partes das partes. */
export function partesDaExclusao(tabela: string, id: string, tabelas: Record<string, TabelaEsquema>, registros: Record<string, Record<string, any>[]>): { tabela: string; id: string }[] {
  return Object.values(tabelas).flatMap((t) => { const c = t.campos.find((x) => x.nome === t.parte_de && x.aponta === tabela); return c ? (registros[t.nome] ?? []).filter((r) => !r.excluido_em && r[colunas(c)[0]] === id).flatMap((r) => [{ tabela: t.nome, id: r.id }, ...partesDaExclusao(t.nome, r.id, tabelas, registros)]) : []; });
}
