// Operações de cadastro (fase 2, etapa 3; CONTRATOS.md §7, CT-37): "tudo o que se cadastra à mão também entra por JSON" (P14).
// Para cada tabela de cadastro: criar_x, alterar_x e excluir_x, montadas a partir do esquema da tabela (entidades.ts, gerado do
// modelo do motor). O que é do sistema (as colunas de controle, os estados e as datas que só as operações com nome mudam) não entra.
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
  /** O nome nas operações, quando não é o da tabela (as tabelas novas do motor começam com mh_). */
  nome?: string;
  origem: string;
};

/** Os cadastros do próprio motor. Os da empresa (contatos, propostas, projetos…) são esquemas e usam criar_registro (dados.ts). */
export const CADASTROS: Record<string, Cadastro> = {
  setor: { origem: "D-058" },
  skill: { sistema: ["conteudo_publicado", "versao_commit"], sensivel: true, origem: "D-032, D-050" },
  regra_lembrete: { sensivel: true, origem: "D-008, Q-004" },
  rotina: { sensivel: true, origem: "D-017" },
  gatilho_evento: { sensivel: true, origem: "D-024, D-049" },
  mh_parte_context: { nome: "parte_context", sensivel: true, origem: "2.2, D-137" },
  mh_receita: { nome: "receita", sensivel: true, origem: "2.2, D-140" },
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
export function entradaCriarCadastro(tabela: string): z.ZodType {
  const meta = META[tabela];
  // a ordem vazia põe o registro no fim (o núcleo usa a próxima): parcelas, itens, etapas (CT-37)
  const shape = Object.fromEntries(colunasEditaveis(tabela).map(([k, s]) => [k, ehNulavel(s) || meta.padrao.includes(k) || k === "ordem"
    ? (k === "ordem" ? s.describe("A posição; vazio = no fim") : s).optional() : s]));
  const o = z.strictObject(shape);
  return meta.exatamente_um.length ? o.superRefine(exatamenteUm(tabela)) : o;
}
/** O que entra para alterar: o id, a versão que você leu (L-06) e só as colunas que mudam (pelo menos uma). */
export function entradaAlterarCadastro(tabela: string): z.ZodType {
  const shape = Object.fromEntries(colunasEditaveis(tabela).map(([k, s]) => [k, s.optional()]));
  return z.strictObject({ id: Id, versao_registro: Inteiro.describe("A versão que você leu (L-06)"), ...shape })
    .refine((x) => Object.keys(x).length > 2, "Diga pelo menos uma coluna para mudar");
}
/** O que entra para excluir: o id e a versão que você leu; nas tabelas de ligação, as duas pontas. */
export function entradaExcluirCadastro(tabela: string): z.ZodType {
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
    const portas: Porta[] = ["tela", "mcp", "json"];
    const agente: QuandoAgente = cfg.agente_direto ? "direto" : "sugestao";
    const efeito = (ao_refazer: "atualiza" | "repete") => ({ ao_refazer, ...(cfg.sensivel ? { so_depois_do_ponto: true } : {}) });
    const nome = (TABELAS[tabela as keyof typeof TABELAS] as z.ZodType).description ?? tabela;
    const regra = meta.exatamente_um.length || ligacao ? ["regra_violada"] : [];
    const nomeOp = cfg.nome ?? tabela;
    if (ops.includes("criar")) out[`criar_${nomeOp}`] = {
      grupo: "Cadastros do sistema", descricao: `Cria: ${nome}`, portas: [...portas, "efeito"], agente, efeito: efeito("atualiza"),
      entrada: entradaCriarCadastro(tabela), saida: SaidaCriar, erros: ["formato_invalido", "nao_encontrado", "regra_violada", ...(regra as CodigoErro[])].filter((x, i, a) => a.indexOf(x) === i) as CodigoErro[],
      origem: `P14, ${cfg.origem}`,
    };
    if (ops.includes("alterar")) out[`alterar_${nomeOp}`] = {
      grupo: "Cadastros do sistema", descricao: `Altera: ${nome}`, portas: [...portas, "efeito"], agente, efeito: efeito("repete"),
      entrada: entradaAlterarCadastro(tabela), saida: SaidaAlterar, erros: ["formato_invalido", "nao_encontrado", "editado_por_outro", "estado_nao_permite", "regra_violada"],
      origem: `P14, L-06, ${cfg.origem}`,
    };
    if (ops.includes("excluir")) out[`excluir_${nomeOp}`] = {
      grupo: "Cadastros do sistema", descricao: `Exclui (exclusão lógica): ${nome}`, portas: [...portas], agente: "sugestao", idempotente: true,
      entrada: entradaExcluirCadastro(tabela), saida: SaidaExcluir, erros: ["formato_invalido", "nao_encontrado", "editado_por_outro", "exclusao_bloqueada"],
      origem: `P14, L-07, L-08, ${cfg.origem}`,
    };
  }
  return out;
}

export const OPERACOES_CADASTRO: Record<string, Operacao> = montar();
