// Regras que olham duas colunas do mesmo registro (CONTRATOS.md §3).
import * as z from "zod";
import { Ajuste, GatilhoEvento, RegraLembrete } from "./entidades.ts";
import { AJUSTES_DO_FLUXO, VALOR_POR_OPERACAO } from "./pecas.ts";
export const PARAMETRO_OBRIGATORIO_DO_LEMBRETE = { horario_fixo: ["hora"], antes_do_prazo: ["antecedencia_dias"], antes_do_campo_data: ["aplica_a", "campo"], atraso: [], prazo_em_risco: [], evento: ["evento"], sem_atividade: ["dias_sem_atividade"], pontos_em_aberto: [] } as const satisfies Record<z.infer<typeof RegraLembrete>["tipo"], readonly string[]>;
export const RegraLembreteCompleta = RegraLembrete.superRefine((r, ctx) => { for (const p of PARAMETRO_OBRIGATORIO_DO_LEMBRETE[r.tipo]) if ((r.parametros as Record<string, unknown> | null)?.[p] == null) ctx.addIssue({ code: "custom", path: ["parametros", p], message: `A regra do tipo ${r.tipo} precisa de ${p}` }); });
export const AjusteCompleto = Ajuste.superRefine((a, ctx) => {
  const r = VALOR_POR_OPERACAO[a.operacao].safeParse(a.valor ?? null); if (!r.success) ctx.addIssue({ code: "custom", path: ["valor"], message: `O valor não é o do ajuste ${a.operacao}` });
  const doFluxo = (AJUSTES_DO_FLUXO as readonly string[]).includes(a.operacao);
  if (doFluxo !== !!a.fluxo_aplicado_id || doFluxo === !!a.processo_id) ctx.addIssue({ code: "custom", path: ["operacao"], message: doFluxo ? "Este ajuste é de um fluxo" : "Este ajuste é de um processo" });
});
export const GatilhoEventoCompleto = GatilhoEvento.superRefine((g, ctx) => {
  if ("entidade" in (g.filtro ?? {}) && !["registro_criado", "registro_alterado"].includes(g.tipo_evento)) ctx.addIssue({ code: "custom", path: ["filtro"], message: "O filtro por tabela só vale quando um registro é criado ou muda" });
  if (!g.modelo_processo_id === !g.fluxo_id) ctx.addIssue({ code: "custom", path: ["modelo_processo_id"], message: "O gatilho começa um processo ou um fluxo, um dos dois" });
});
