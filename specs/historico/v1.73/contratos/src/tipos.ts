// Gerado por specs/contratos/gerar_entidades.py a partir do modelo lógico (modelo_logico/modelo_logico.py).
// NÃO EDITAR À MÃO: mude o modelo lógico e gere de novo (CONTRATOS.md, CT-01).

import * as z from "zod";

// Mensagens de erro em português do Brasil, para você e para o Claude (CONTRATOS.md, CT-13).
z.config(z.locales.ptBR());

// ---------------------------------------------------------------- Tipos lógicos (MODELO_LOGICO.md §2)
export const Id = z.string().regex(/^[A-Za-z0-9_~-]{1,64}$/).describe("Identificador. O núcleo gera UUIDv7 (L-02, BM-06); o contrato aceita qualquer id bem formado, sem espaços, até 64 caracteres (CT-03)");
export const NomeTabela = z.enum(["ator", "credencial_acesso", "evento_historico", "evento_sistema", "configuracao", "definicao_campo_personalizado", "sugestao", "item_sugestao", "regra_lembrete", "notificacao", "indicador_mensal", "contato", "contato_etiqueta", "marca", "servico", "funil", "etapa_funil", "oportunidade", "proposta", "item_comercial", "parcela", "abertura_proposta", "modelo_condicoes_comerciais", "modelo_pagina", "formulario", "resposta_formulario", "contrato", "previsao_entregaveis", "medicao", "medicao_entregavel", "ajuste_medicao", "entregavel_pacote", "modelo_estrutura_pastas", "projeto", "link", "nota", "entregavel", "tipo_entregavel", "modelo_tarefa", "versao_modelo_tarefa", "modelo_processo", "versao_modelo_processo", "versao_processo_sequencia", "versao_tarefa_skill", "versao_tarefa_ferramenta", "versao_processo_fonte", "skill", "ferramenta", "fonte_dados", "area_interna", "gatilho_evento", "processo_aplicado", "ajuste", "tarefa", "ponto_ancoragem", "item_validacao", "execucao", "resultado_teste", "sessao_agente", "ligacao_processo", "rotina", "ocorrencia", "compromisso", "tipo_conteudo", "pilar", "regra_alternancia", "publicacao", "reuniao", "decisao", "pergunta_aberta", "comentario"]).describe("Nome de uma tabela do modelo");
export const Ref = Id.describe("Aponta para o id de outra tabela");
export const Texto = z.string().max(300).describe("Texto curto, de uma linha (até 300 caracteres)");
export const TextoLongo = z.string().describe("Texto sem limite prático; pode ter Markdown");
export const Inteiro = z.int().describe("Número inteiro");
export const Decimal = z.number().describe("Número com casas decimais");
export const Dinheiro = z.int().describe("Valor em centavos (R$ 2.200,00 = 220000), L-03");
export const Percentual = z.int().min(0).max(100).describe("Inteiro de 0 a 100");
export const Booleano = z.boolean().describe("Sim ou não (no banco, 0 ou 1; o adaptador converte)");
export const Data = z.iso.date().describe("Dia do calendário no fuso da empresa: AAAA-MM-DD (L-04)");
export const DataHora = z.iso.datetime().describe("Instante em UTC, ISO 8601 com Z: AAAA-MM-DDThh:mm:ss(.sss)Z (L-04)");
export const Periodo = z.string().regex(/^\d{4}-(?:(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?|W(?:0[1-9]|[1-4]\d|5[0-3]))$/).describe("Período: AAAA-MM (mês), AAAA-Www (semana ISO) ou AAAA-MM-DD (dia)");
export const Lista = z.string().min(1).describe("Valor de uma lista aberta das Configurações; o núcleo confere se está na lista");
export const Url = z.url().describe("Endereço web");
export const Hash = z.string().regex(/^[0-9a-f]{64}$/).describe("Resumo SHA-256 em hexadecimal; o segredo nunca é guardado (L-18)");
export const Entidade = NomeTabela.describe("Nome de uma tabela deste modelo (L-14)");

// ---------------------------------------------------------------- Listas fechadas com nome (MODELO_LOGICO.md §4)
export const Periodicidade = z.enum(["semanal", "quinzenal", "mensal", "bimestral", "trimestral", "semestral", "anual"]).describe("Período de um pacote ou de uma recorrência");
export type Periodicidade = z.infer<typeof Periodicidade>;
export const DecisaoAjuste = z.enum(["passa", "perde", "compensa", "cobra", "outra"]).describe("O que fazer com uma diferença no fechamento da medição (D-038)");
export type DecisaoAjuste = z.infer<typeof DecisaoAjuste>;
export const TipoEvento = z.enum(["tarefa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "proposta_aceita", "pagamento_confirmado", "entregavel_ganhou_data", "contrato_perto_do_fim", "medicao_pronta_para_fechar", "testes_esgotados", "processo_iniciado", "processo_concluido", "tarefa_falhou", "registro_criado", "registro_alterado"]).describe("Catálogo de eventos do sistema. Cresce com o código, sem mudar o banco (D-058). Os cinco últimos entraram em 20/12/2026 (D-049, D-054)");
export type TipoEvento = z.infer<typeof TipoEvento>;
export const TipoLigacao = z.enum(["termino_inicio", "inicio_inicio", "termino_termino", "inicio_termino"]).describe("Tipo de ligação entre dois processos, como no MS Project: B começa (ou termina) quando A termina (ou começa) (D-049)");
export type TipoLigacao = z.infer<typeof TipoLigacao>;
export const OrigemAcao = z.enum(["ui", "mcp", "cron", "evento", "reuniao", "canal", "portal"]).describe("Por onde a mudança entrou (§11)");
export type OrigemAcao = z.infer<typeof OrigemAcao>;
export const Indicador = z.enum(["leads_novos", "propostas_enviadas", "negociacoes_ganhas", "negociacoes_perdidas", "valor_ganho_centavos", "recebido_centavos", "em_atraso_centavos", "entregues", "entregues_no_prazo", "extras", "tarefas_concluidas_voce", "tarefas_concluidas_agente", "falhas_agente"]).describe("Catálogo do fechamento mensal (D-046). Cada indicador é uma conta registrada no código; um indicador novo não muda o banco (D-058). A definição de cada um está em prototipo_validacao/indicadores.py");
export type Indicador = z.infer<typeof Indicador>;
export const RecorteIndicador = z.enum(["total", "funil", "servico", "contato"]).describe("Por onde um indicador é separado. Cresce com o código, sem mudar o banco (D-058)");
export type RecorteIndicador = z.infer<typeof RecorteIndicador>;
