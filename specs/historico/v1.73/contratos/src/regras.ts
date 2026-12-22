// Regras que dependem de mais de uma coluna (CONTRATOS.md §3). O esquema de cada coluna está em entidades.ts e json.ts;
// aqui ficam as conferências que olham duas colunas juntas. A interface, a API e o MCP usam estas versões ao gravar.
import * as z from "zod";
import { Ajuste, GatilhoEvento, RegraLembrete, VersaoModeloTarefa } from "./entidades.ts";
import { VALOR_POR_OPERACAO } from "./processos.ts";
import { conferirVersaoTarefa } from "./conferir_processo.ts";

/** O parâmetro que cada tipo de regra de lembrete precisa ter. Os outros parâmetros são opcionais. */
export const PARAMETRO_OBRIGATORIO_DO_LEMBRETE = {
  horario_fixo: "hora",
  antes_do_prazo: "antecedencia_dias",
  antes_do_compromisso: "antecedencia_minutos",
  atraso: null,
  prazo_em_risco: null,
  evento: "evento",
  sem_atividade: "dias_sem_atividade",
  pontos_em_aberto: null, // os horários vêm da configuração da varredura (D-053, Q-004)
} as const satisfies Record<z.infer<typeof RegraLembrete>["tipo"], string | null>;

/** A regra de lembrete com a conferência entre o tipo e os parâmetros. */
export const RegraLembreteCompleta = RegraLembrete.superRefine((r, ctx) => {
  const precisa = PARAMETRO_OBRIGATORIO_DO_LEMBRETE[r.tipo];
  if (precisa && (r.parametros as Record<string, unknown> | null)?.[precisa] == null)
    ctx.addIssue({ code: "custom", path: ["parametros", precisa], message: `A regra do tipo ${r.tipo} precisa de ${precisa}` });
}).describe("Uma regra de lembrete, com o parâmetro que o tipo dela exige");

/** O ajuste com a conferência entre a operação, o alvo e o valor (MODELO_PROCESSOS §3). */
export const AjusteCompleto = Ajuste.superRefine((a, ctx) => {
  const r = VALOR_POR_OPERACAO[a.operacao].safeParse(a.valor ?? null);
  if (!r.success) ctx.addIssue({ code: "custom", path: ["valor"], message: `O valor não é o da operação ${a.operacao}: ${r.error.issues.map((i) => `${i.path.join(".") || "(raiz)"} ${i.message}`).join("; ")}` });
  const doProcesso = a.operacao === "alterar_tipo_prazo" || a.operacao === "ligar_processo";
  if (doProcesso && a.alvo !== "processo") ctx.addIssue({ code: "custom", path: ["alvo"], message: `A operação ${a.operacao} é do processo inteiro: o alvo é "processo"` });
  if (!doProcesso && a.operacao !== "alterar_prazo" && a.alvo === "processo")
    ctx.addIssue({ code: "custom", path: ["alvo"], message: `A operação ${a.operacao} vale para uma tarefa ou um ponto, não para o processo` });
  if (a.operacao === "adicionar" && r.success && (r.data as { item: { apelido: string } }).item.apelido !== a.alvo)
    ctx.addIssue({ code: "custom", path: ["alvo"], message: "No adicionar, o alvo é o apelido do item novo" });
}).describe("Um ajuste num processo aplicado, com o valor que a operação pede");

/** O gatilho com a conferência do filtro: a chave entidade só vale nos eventos de registro (D-049). */
export const GatilhoEventoCompleto = GatilhoEvento.superRefine((g, ctx) => {
  const f = (g.filtro ?? {}) as Record<string, unknown>;
  if ("entidade" in f && g.tipo_evento !== "registro_criado" && g.tipo_evento !== "registro_alterado")
    ctx.addIssue({ code: "custom", path: ["filtro", "entidade"], message: "O filtro por entidade só vale nos eventos registro_criado e registro_alterado" });
}).describe("Um gatilho por evento, com o filtro que o tipo de evento aceita");

/** A versão do Modelo de Tarefa com as conferências por dentro (passos, instruções, efeitos). */
export const VersaoModeloTarefaCompleta = VersaoModeloTarefa.superRefine((v, ctx) => {
  for (const e of conferirVersaoTarefa(v).erros) ctx.addIssue({ code: "custom", message: e });
}).describe("Uma versão de Modelo de Tarefa, com entradas, saídas, passos e efeitos que se encaixam");
