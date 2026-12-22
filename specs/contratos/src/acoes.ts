// As ações dos esquemas essenciais: o que mexe em mais de uma tabela de uma vez, ou muda um estado com regra. Vêm com cada
// esquema, e não com o motor: com o esquema desligado, a ação não existe. As dos livres são processos e campos (CONTRATOS.md §7).
import * as z from "zod";
import { Data, DataHora, Dinheiro, Id, Inteiro } from "./tipos.ts";
import type { AoRefazer, CodigoErro, Porta, QuandoAgente } from "./operacoes.ts";
export type Acao = { esquema: string; precisa?: readonly string[]; faz: string; portas: readonly Porta[]; agente: QuandoAgente; efeito?: { ao_refazer: AoRefazer; so_depois_do_ponto?: boolean }; entrada: z.ZodType; saida: z.ZodType; erros: readonly CodigoErro[]; origem: string };
const so = (o: Record<string, z.ZodType>) => z.strictObject(o), Motivo = z.string().min(1).max(300), T = z.string().min(1);
const versao = Inteiro.describe("A versão que você leu (L-06)");
const ParcelaConferida = z.strictObject({ descricao: T, valor: Dinheiro, vence_em: Data.nullable() });
export const ACOES: Record<string, Acao> = {
  tornar_cliente: { esquema: "clientes", faz: "O contato vira cliente, e o lead aberto fica como convertido. Repetir não duplica; ex-cliente volta a ativo", portas: ["tela", "mcp", "json", "efeito"], agente: "sugestao", efeito: { ao_refazer: "nada" }, origem: "D-130",
    entrada: so({ contato_id: Id }), saida: so({ cliente_id: Id }), erros: ["nao_encontrado"] },
  criar_proposta: { esquema: "propostas", faz: "Cria a primeira versão de uma proposta, em rascunho; com um modelo de condições, já vem com itens e parcelas", portas: ["tela", "mcp", "json", "efeito"], agente: "direto", efeito: { ao_refazer: "atualiza" }, origem: "D-031, D-037",
    entrada: so({ contato_id: Id, negociacao_id: Id.optional(), titulo: T, escopo: z.string().optional(), prazo_entrega: Data.optional(), condicoes_id: Id.optional(), validade: Data.optional() }), saida: so({ proposta_id: Id, grupo: T, versao: Inteiro }), erros: ["nao_encontrado", "regra_violada"] },
  nova_versao_proposta: { esquema: "propostas", faz: "Abre a versão seguinte; a anterior fica como substituída", portas: ["tela", "mcp", "json"], agente: "sugestao", origem: "D-037",
    entrada: so({ proposta_id: Id }), saida: so({ proposta_id: Id, versao: Inteiro }), erros: ["nao_encontrado", "estado_nao_permite"] },
  enviar_proposta: { esquema: "propostas", faz: "Marca a proposta como enviada. Mandar para a pessoa continua com você", portas: ["tela", "mcp", "json"], agente: "sugestao", origem: "D-031, D-034",
    entrada: so({ proposta_id: Id, versao_registro: versao }), saida: so({ enviada_em: DataHora }), erros: ["nao_encontrado", "estado_nao_permite", "editado_por_outro"] },
  aceitar_proposta: { esquema: "propostas", faz: "A última versão enviada foi aceita. Se estiver ligado: o contato vira cliente e a negociação fica ganha. Devolve as parcelas para você conferir", portas: ["tela", "externo"], agente: "nunca", origem: "D-130, D-131",
    entrada: so({ proposta_id: Id, aceita_em: Data.optional(), aceita_como: T.optional() }), saida: so({ estado: z.literal("aceita"), cliente_id: Id.nullable(), negociacao_ganha: z.boolean(), parcelas_para_conferir: z.array(ParcelaConferida) }), erros: ["nao_encontrado", "estado_nao_permite"] },
  recusar_proposta: { esquema: "propostas", faz: "A proposta foi recusada", portas: ["tela", "externo"], agente: "nunca", origem: "D-031",
    entrada: so({ proposta_id: Id, motivo: Motivo.optional() }), saida: so({ estado: z.literal("recusada") }), erros: ["nao_encontrado", "estado_nao_permite"] },
  confirmar_parcelas: { esquema: "propostas", precisa: ["recebimentos"], faz: "Você conferiu as parcelas da proposta aceita; elas entram em a receber, uma vez só", portas: ["tela"], agente: "nunca", origem: "D-131",
    entrada: so({ proposta_id: Id, parcelas: z.array(ParcelaConferida).min(1) }), saida: so({ recebimento_ids: z.array(Id) }), erros: ["nao_encontrado", "estado_nao_permite"] },
  fechar_negociacao: { esquema: "negociacoes", faz: "Ganhou ou perdeu; a perdida guarda o motivo", portas: ["tela", "mcp", "json"], agente: "sugestao", origem: "D-035, Q-062",
    entrada: so({ negociacao_id: Id, resultado: z.enum(["ganha", "perdida"]), motivo_perda: T.optional(), perda_detalhe: T.optional() }).refine((x) => (x.resultado === "perdida") === !!x.motivo_perda, "Perdida pede o motivo; ganha não leva motivo"), saida: so({ situacao: z.enum(["ganha", "perdida"]), fechada_em: DataHora }), erros: ["nao_encontrado", "estado_nao_permite"] },
  marcar_recebido: { esquema: "recebimentos", faz: "Marca que o dinheiro entrou, tudo ou uma parte; a parte que falta vira outra cobrança. Também desfaz", portas: ["tela", "json"], agente: "nunca", origem: "D-041, RC-10",
    entrada: so({ recebimento_id: Id, recebido: z.boolean(), recebido_em: Data.optional(), valor: Dinheiro.optional().describe("Vazio = tudo"), forma: T.optional(), versao_registro: versao }).refine((x) => x.recebido === !!x.recebido_em, "Recebido pede a data; desfazer não leva data").refine((x) => x.recebido || x.valor === undefined, "Desfazer não leva valor"),
    saida: so({ situacao: z.enum(["recebido", "aberto"]), restante_id: Id.nullable() }), erros: ["nao_encontrado", "estado_nao_permite", "editado_por_outro"] },
  cancelar_recebimento: { esquema: "recebimentos", faz: "Cancela uma cobrança, com o motivo", portas: ["tela", "json"], agente: "nunca", origem: "D-041",
    entrada: so({ recebimento_id: Id, motivo: Motivo, versao_registro: versao }), saida: so({ situacao: z.literal("cancelado") }), erros: ["nao_encontrado", "estado_nao_permite", "editado_por_outro"] },
};
