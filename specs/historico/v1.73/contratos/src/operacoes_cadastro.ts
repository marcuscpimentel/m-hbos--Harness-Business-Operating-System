// Operações de cadastro (fase 2, etapa 3; CONTRATOS.md §7, CT-37): "tudo o que se cadastra à mão também entra por JSON" (P14).
// Para cada tabela de cadastro: criar_x, alterar_x e excluir_x, montadas a partir do esquema da tabela (entidades.ts, gerado do
// modelo lógico). O que é do sistema (as colunas de controle, os estados e as datas que só as operações com nome mudam) não entra.
import * as z from "zod";
import { Id, Inteiro, NomeTabela } from "./tipos.ts";
import { META, TABELAS } from "./entidades.ts";
import type { CodigoErro, Operacao, Porta, QuandoAgente } from "./operacoes.ts";

/** As colunas de controle de todo registro (L-05): o núcleo preenche. */
export const COLUNAS_DE_CONTROLE = ["id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro"] as const;

type Cadastro = {
  /** Que operações a tabela tem. Padrão: as três (nas tabelas de ligação, criar e excluir). */
  ops?: readonly ("criar" | "alterar" | "excluir")[];
  /** Colunas que só o sistema ou as operações com nome mudam: estados, datas de transição, ponteiros de versão. */
  sistema?: readonly string[];
  /** Mexe com dinheiro, com o que o cliente vê ou com o que roda sozinho: como efeito de tarefa, só depois do ponto (D-024, CT-33). */
  sensivel?: boolean;
  /** O agente faz direto (padrão: vira sugestão, P3 e P17). Só o que não mexe em nada de ninguém: notas, links, perguntas. */
  agente_direto?: boolean;
  /** Portas além de tela, mcp, json e efeito. */
  portal?: boolean;
  origem: string;
};

/** As tabelas de cadastro. As que não estão aqui são do sistema (histórico, eventos, execuções, versões, sugestões) ou só mudam
 * por operações com nome (processos, tarefas, pontos, ajustes, configurações, credenciais, reuniões) — CONTRATOS.md §7. */
export const CADASTROS: Record<string, Cadastro> = {
  definicao_campo_personalizado: { origem: "D-031" },
  regra_lembrete: { sensivel: true, origem: "D-008, Q-004" },
  contato: { sistema: ["situacao"], origem: "D-031" },
  contato_etiqueta: { origem: "D-031" },
  marca: { origem: "D-030, D-031" },
  servico: { origem: "Q-033, D-031" },
  funil: { origem: "Q-049" },
  etapa_funil: { origem: "Q-049, Q-062" },
  oportunidade: { sistema: ["situacao", "motivo_perda", "fechada_em", "ultima_atividade_em"], origem: "D-031, Q-062" },
  proposta: { ops: ["alterar", "excluir"], sistema: ["versao", "estado", "enviada_em", "aceita_em", "aceita_como"], origem: "D-031, D-037" },
  item_comercial: { sensivel: true, origem: "D-031" },
  parcela: { sistema: ["paga", "paga_em"], sensivel: true, origem: "D-041, D-043" },
  modelo_condicoes_comerciais: { origem: "D-031" },
  modelo_pagina: { origem: "Q-043, D-034" },
  formulario: { origem: "D-031" },
  resposta_formulario: { portal: true, origem: "D-031, D-034" },
  contrato: { sistema: ["estado", "assinado_em"], sensivel: true, origem: "D-041" },
  previsao_entregaveis: { sensivel: true, origem: "D-038" },
  medicao: { sistema: ["situacao", "resultado", "fechada_em", "fechada_por_id"], sensivel: true, origem: "D-038, D-043" },
  medicao_entregavel: { origem: "D-043" },
  modelo_estrutura_pastas: { origem: "Q-048, D-024" },
  projeto: { origem: "D-037" },
  link: { agente_direto: true, origem: "Marco 01" },
  nota: { agente_direto: true, origem: "Marco 01, D-010" },
  entregavel: { sistema: ["situacao", "entregue_em"], origem: "D-038" },
  tipo_entregavel: { origem: "D-038" },
  modelo_tarefa: { ops: ["alterar", "excluir"], sistema: ["versao_atual"], sensivel: true, origem: "D-013, Q-088" },
  modelo_processo: { ops: ["alterar", "excluir"], sistema: ["versao_atual"], sensivel: true, origem: "D-013, Q-088" },
  skill: { sistema: ["conteudo_publicado", "versao_commit"], sensivel: true, origem: "D-032, D-050" },
  ferramenta: { origem: "D-019" },
  area_interna: { origem: "Q-032" },
  gatilho_evento: { sensivel: true, origem: "D-024, D-049" },
  rotina: { sensivel: true, origem: "D-017" },
  compromisso: { origem: "I-30 a I-34" },
  tipo_conteudo: { origem: "D-030" },
  pilar: { origem: "D-030" },
  regra_alternancia: { origem: "D-030" },
  publicacao: { sistema: ["metricas_em"], origem: "D-030, D-038" },
  decisao: { origem: "D-010" },
  pergunta_aberta: { agente_direto: true, origem: "D-010" },
  comentario: { portal: true, origem: "D-034" },
};

const ehNulavel = (s: z.ZodType) => (s as any).def?.type === "nullable";

type Obj = z.ZodObject<Record<string, z.ZodType>>;
const colunasEditaveis = (tabela: string) => {
  const esq = TABELAS[tabela as keyof typeof TABELAS] as unknown as Obj;
  const fora = new Set<string>([...COLUNAS_DE_CONTROLE, ...(CADASTROS[tabela].sistema ?? [])]);
  return Object.entries(esq.shape).filter(([k]) => !fora.has(k));
};

function exatamenteUm(tabela: string) {
  return (dados: Record<string, unknown>, ctx: z.RefinementCtx) => {
    for (const [nome, cols] of META[tabela].exatamente_um) {
      const n = cols.filter((c) => dados[c] !== undefined && dados[c] !== null).length;
      if (n !== 1) ctx.addIssue({ code: "custom", message: `${tabela}: ${nome}: informe um, e só um, entre ${cols.join(", ")}` });
    }
  };
}

/** O que entra para criar: as colunas editáveis; as que aceitam vazio ou têm valor padrão são opcionais. */
export function entradaCriar(tabela: string): z.ZodType {
  const meta = META[tabela];
  // a ordem vazia põe o registro no fim (o núcleo usa a próxima): parcelas, itens, etapas (CT-37)
  const shape = Object.fromEntries(colunasEditaveis(tabela).map(([k, s]) => [k, ehNulavel(s) || meta.padrao.includes(k) || k === "ordem"
    ? (k === "ordem" ? s.describe("A posição; vazio = no fim") : s).optional() : s]));
  const o = z.strictObject(shape);
  return meta.exatamente_um.length ? o.superRefine(exatamenteUm(tabela)) : o;
}
/** O que entra para alterar: o id, a versão que você leu (L-06) e só as colunas que mudam (pelo menos uma). */
export function entradaAlterar(tabela: string): z.ZodType {
  const shape = Object.fromEntries(colunasEditaveis(tabela).map(([k, s]) => [k, s.optional()]));
  return z.strictObject({ id: Id, versao_registro: Inteiro.describe("A versão que você leu (L-06)"), ...shape })
    .refine((x) => Object.keys(x).length > 2, "Diga pelo menos uma coluna para mudar");
}
/** O que entra para excluir: o id e a versão que você leu; nas tabelas de ligação, as duas pontas. */
export function entradaExcluir(tabela: string): z.ZodType {
  if (META[tabela].tipo === "ligacao") return z.strictObject(Object.fromEntries(colunasEditaveis(tabela)));
  return z.strictObject({ id: Id, versao_registro: Inteiro.describe("A versão que você leu (L-06)") });
}

const SaidaCriar = z.strictObject({ id: Id.nullable().describe("O id do registro novo; vazio nas tabelas de ligação") });
const SaidaAlterar = z.strictObject({ versao_registro: Inteiro });
const SaidaExcluir = z.strictObject({ excluidos: z.array(z.strictObject({ tabela: NomeTabela, id: Id.nullable() })).min(1)
  .describe("O registro e as partes dele que saíram juntas (L-08)") });

function montar(): Record<string, Operacao> {
  const out: Record<string, Operacao> = {};
  for (const [tabela, cfg] of Object.entries(CADASTROS)) {
    const meta = META[tabela];
    const ligacao = meta.tipo === "ligacao";
    const ops = cfg.ops ?? (ligacao ? ["criar", "excluir"] : ["criar", "alterar", "excluir"]);
    const portas: Porta[] = ["tela", "mcp", "json", ...(cfg.portal ? ["portal" as const] : [])];
    const agente: QuandoAgente = cfg.agente_direto ? "direto" : "sugestao";
    const efeito = (ao_refazer: "atualiza" | "repete") => ({ ao_refazer, ...(cfg.sensivel ? { so_depois_do_ponto: true } : {}) });
    const nome = (TABELAS[tabela as keyof typeof TABELAS] as z.ZodType).description ?? tabela;
    const regra = meta.exatamente_um.length || ligacao ? ["regra_violada"] : [];
    if (ops.includes("criar")) out[`criar_${tabela}`] = {
      grupo: "Cadastros", descricao: `Cria: ${nome}`, portas: [...portas, "efeito"], agente, efeito: efeito("atualiza"),
      entrada: entradaCriar(tabela), saida: SaidaCriar, erros: ["formato_invalido", "nao_encontrado", "regra_violada", ...(regra as CodigoErro[])].filter((x, i, a) => a.indexOf(x) === i) as CodigoErro[],
      origem: `P14, ${cfg.origem}`,
    };
    if (ops.includes("alterar")) out[`alterar_${tabela}`] = {
      grupo: "Cadastros", descricao: `Altera: ${nome}`, portas: [...portas, "efeito"], agente, efeito: efeito("repete"),
      entrada: entradaAlterar(tabela), saida: SaidaAlterar, erros: ["formato_invalido", "nao_encontrado", "editado_por_outro", "estado_nao_permite", "regra_violada"],
      origem: `P14, L-06, ${cfg.origem}`,
    };
    if (ops.includes("excluir")) out[`excluir_${tabela}`] = {
      grupo: "Cadastros", descricao: `Exclui (exclusão lógica): ${nome}`, portas: [...portas], agente: "sugestao", idempotente: true,
      entrada: entradaExcluir(tabela), saida: SaidaExcluir, erros: ["formato_invalido", "nao_encontrado", "editado_por_outro", "exclusao_bloqueada"],
      origem: `P14, L-07, L-08, ${cfg.origem}`,
    };
  }
  return out;
}

export const OPERACOES_CADASTRO: Record<string, Operacao> = montar();
