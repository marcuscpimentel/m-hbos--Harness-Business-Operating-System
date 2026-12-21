// Formato dos avisos do canal (eventos do sistema) e conferência do histórico (fase 2, etapa 1).
// O canal do Claude lê os eventos do sistema a cada ~30 s (D-021, D-023). Cada aviso traz só o tipo, o registro e o mínimo
// para decidir o que fazer, sem dados pessoais: o conteúdo é sempre buscado pelo MCP (§12, contra injeção de instruções).
import * as z from "zod";
import { Data, Id } from "./tipos.ts";
import { EventoSistema, TABELAS } from "./entidades.ts";

/** Os dados de cada tipo de aviso. Todos os campos são ids, datas, números ou sim/não. */
export const DADOS_POR_TIPO = {
  tarefa_pronta: z.strictObject({ modo: z.enum(["manual", "ia"]), processo_id: Id.nullable() }).describe("Uma tarefa ficou pronta; modo ia = é da fila do Claude"),
  ponto_aguardando_validacao: z.strictObject({ processo_id: Id }).describe("Um ponto de ancoragem espera você"),
  ponto_aprovado: z.strictObject({ processo_id: Id, liberado_por: z.enum(["pessoa", "sistema"]) }).describe("Um ponto foi aprovado ou liberado (D-042: o sistema, quando os testes passam)"),
  proposta_aceita: z.strictObject({ oportunidade_id: Id, contato_id: Id }).describe("O cliente aceitou uma proposta"),
  pagamento_confirmado: z.strictObject({ contrato_id: Id, contato_id: Id, paga_em: Data, primeira_parcela: z.boolean() }).describe("Uma parcela de contrato foi marcada como paga"),
  entregavel_ganhou_data: z.strictObject({ dono_id: Id, data_prevista: Data }).describe("Um entregável da reserva ganhou data"),
  contrato_perto_do_fim: z.strictObject({ contato_id: Id, fim: Data, dias_ate_o_fim: z.int().min(0) }).describe("Um contrato está perto do fim da vigência (D-041)"),
  medicao_pronta_para_fechar: z.strictObject({ contrato_id: Id, item_comercial_id: Id.nullable() }).describe("Uma medição pode ser fechada (D-043); quem fecha é você"),
  testes_esgotados: z.strictObject({ processo_id: Id, hook: z.string().min(1) }).describe("Um teste do ponto falhou em todas as tentativas (D-042)"),
  processo_iniciado: z.strictObject({ modelo_processo_id: Id, dono_id: Id, nivel: z.int().min(0) }).describe("Um processo começou (D-049: gatilhos e ligações início→início)"),
  processo_concluido: z.strictObject({ modelo_processo_id: Id, dono_id: Id, nivel: z.int().min(0) }).describe("Um processo terminou, com todas as tarefas bem (D-049, D-054)"),
  tarefa_falhou: z.strictObject({ processo_id: Id.nullable(), tentativas_ia_usadas: z.int().min(1), volta_como: z.enum(["ia", "manual"]) })
    .describe("Uma execução da IA falhou; a tarefa volta para a fila em modo IA ou, esgotadas as tentativas, em modo manual (D-054)"),
  registro_criado: z.strictObject({}).describe("Um registro foi criado; a tabela e o id estão no próprio aviso (D-049)"),
  registro_alterado: z.strictObject({}).describe("Um registro foi alterado; a tabela e o id estão no próprio aviso (D-049)"),
} as const;

/** Um aviso do canal: o evento do sistema, com os dados no formato do tipo dele. */
export const AvisoCanal = EventoSistema.superRefine((e, ctx) => {
  if (e.dados == null) return;
  const r = DADOS_POR_TIPO[e.tipo].safeParse(e.dados);
  if (!r.success) ctx.addIssue({ code: "custom", path: ["dados"], message: `Dados fora do formato do aviso ${e.tipo}: ${r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")}` });
}).describe("Um aviso do canal do Claude");

/** O que o canal recebe numa consulta: os avisos depois do último que ele viu, em ordem. */
export const RespostaCanal = z.strictObject({
  avisos: z.array(AvisoCanal),
  ultima_ordem: z.int().describe("A ordem do último aviso devolvido; a próxima consulta pede a partir dela"),
}).describe("Resposta do canal: avisos novos, em ordem");

/** Confere um evento de histórico além do formato: o antes e o depois só têm colunas da tabela do evento. */
export function colunasDoHistoricoForaDaTabela(e: { entidade: string; antes: unknown; depois: unknown; diferenca: unknown }): string[] {
  const tabela = (TABELAS as Record<string, z.ZodObject>)[e.entidade];
  if (!tabela) return [`tabela desconhecida: ${e.entidade}`];
  const colunas = new Set(Object.keys(tabela.shape));
  const fora: string[] = [];
  for (const parte of ["antes", "depois", "diferenca"] as const) {
    const v = e[parte];
    if (v && typeof v === "object") for (const k of Object.keys(v)) if (!colunas.has(k)) fora.push(`${parte}.${k}`);
  }
  return fora;
}
