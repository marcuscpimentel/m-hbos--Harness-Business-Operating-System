// Os avisos do sistema e o que cada um leva (CT-07): só ids, datas, números e palavras do sistema. Nunca texto de alguém.
import * as z from "zod";
import { Data, Id } from "./tipos.ts";
import { EventoSistema } from "./entidades.ts";
const Curto = z.string().regex(/^[a-z][a-z0-9_]*$/);
export const DADOS_POR_TIPO = {
  etapa_pronta: z.strictObject({ quem: z.enum(["pessoa", "agente", "funcao"]), processo_id: Id.nullable().optional() }).describe("Uma etapa ficou pronta"),
  ponto_aguardando_validacao: z.strictObject({ processo_id: Id.optional() }).describe("Um ponto espera você"),
  ponto_aprovado: z.strictObject({ processo_id: Id.optional(), liberado_por: z.enum(["pessoa", "sistema"]).optional() }).describe("Um ponto foi aprovado ou liberado"),
  testes_esgotados: z.strictObject({ processo_id: Id }).describe("Um teste do ponto falhou em todas as tentativas"),
  processo_iniciado: z.strictObject({ bloco_aplicado_id: Id.nullable().optional() }).describe("Um processo começou"),
  processo_concluido: z.strictObject({ resultado: Curto, bloco_aplicado_id: Id.nullable().optional() }).describe("Um processo terminou, com o resultado"),
  etapa_falhou: z.strictObject({ tentativas_usadas: z.int().min(1), volta_para: z.enum(["agente", "pessoa"]) }).describe("O agente não conseguiu; a etapa volta para ele ou passa para uma pessoa"),
  bloco_iniciado: z.strictObject({}).describe("Um bloco começou"), bloco_concluido: z.strictObject({}).describe("Um bloco terminou"), bloco_parado: z.strictObject({}).describe("Nada anda num bloco, e ele precisa de você"),
  conexao_com_problema: z.strictObject({ volta_em: z.string().optional() }).describe("Um serviço caiu ou acabou o limite de uso"),
  chamada_espera_voce: z.strictObject({}).describe("Uma ação sensível espera a sua autorização"),
  registro_criado: z.strictObject({}).describe("Um registro foi criado; a tabela e o id estão no aviso"), registro_alterado: z.strictObject({}).describe("Um registro mudou; a tabela e o id estão no aviso"),
  item_liberado: z.strictObject({}).describe("Um item do centralizador tem o que precisa e vai começar"), item_concluido: z.strictObject({}).describe("Um item do centralizador terminou: o bloco foi aprovado"),
  item_prazo_em_risco: z.strictObject({ folga: z.int().nullable() }).describe("Pelo ritmo atual, o item não cabe no prazo: a folga em dias úteis"),
  item_com_problema: z.strictObject({ problema: z.enum(["espera_o_que_nao_vem", "parado", "entrega_incompleta", "nao_comeca"]) }).describe("A conferência do centralizador achou um problema. Só avisa"),
  assunto_fechado: z.strictObject({ itens: z.int().min(1) }).describe("Todos os itens do assunto terminaram, e a conferência de fechamento passou"),
  context_alterado: z.strictObject({ versao: z.int().min(1) }).describe("Uma parte do context mudou; a versão nova"),
} as const satisfies Record<z.infer<typeof EventoSistema>["tipo"], z.ZodType>;
export const Aviso = EventoSistema.superRefine((e, ctx) => { if (e.dados == null) return; const r = DADOS_POR_TIPO[e.tipo].safeParse(e.dados); if (!r.success) ctx.addIssue({ code: "custom", path: ["dados"], message: `Dados fora do formato do aviso ${e.tipo}: ${r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")}` }); }).describe("Um aviso do sistema");
export const RespostaAvisos = z.strictObject({ avisos: z.array(Aviso), ultima_ordem: z.int().describe("A próxima consulta pede a partir daqui") }).describe("Os avisos novos, em ordem");
void Data;
