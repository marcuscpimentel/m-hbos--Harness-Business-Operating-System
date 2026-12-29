// Gerado por contratos/gerar_entidades.py a partir do modelo do motor (motor/modelo_motor.py).
// NÃO EDITAR À MÃO: mude o modelo do motor e gere de novo (CONTRATOS.md, CT-01).

import * as z from "zod";

// Mensagens de erro em português do Brasil, para você e para o Claude (CONTRATOS.md, CT-13).
z.config(z.locales.ptBR());

// ---------------------------------------------------------------- Tipos lógicos (MODELO_LOGICO.md §2)
export const Id = z.string().regex(/^[A-Za-z0-9_~-]{1,64}$/).describe("Identificador. O núcleo gera UUIDv7 (L-02, BM-06); o contrato aceita qualquer id bem formado, sem espaços, até 64 caracteres (CT-03)");
export const NomeTabela = z.enum(["ator", "credencial_acesso", "evento_historico", "evento_sistema", "configuracao", "sugestao", "item_sugestao", "regra_lembrete", "notificacao", "setor", "skill", "modelo_etapa", "versao_modelo_etapa", "modelo_processo", "versao_modelo_processo", "versao_processo_sequencia", "bloco", "versao_bloco", "funcao", "versao_funcao", "uso_peca", "conexao", "acao_conexao", "chamada", "esquema_instalado", "definicao_tabela", "definicao_campo", "peca_instalada", "bloco_aplicado", "processo_aplicado", "ligacao_aplicada", "etapa", "ponto_ancoragem", "item_validacao", "resultado_teste", "sessao_agente", "execucao", "ajuste", "entrega", "arquivo", "informacao_compartilhada", "aprendizado", "mh_parte_context", "mh_context", "mh_context_registro", "mh_centralizador", "mh_item", "mh_fato", "mh_receita", "gatilho_evento", "rotina", "ocorrencia"]).describe("Nome de uma tabela do motor");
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
export const Entidade = z.string().regex(/^[a-z][a-z0-9_]*$/).describe("Nome de uma tabela, do motor ou de um esquema instalado (CT-47)");

// ---------------------------------------------------------------- Listas fechadas com nome (MODELO_LOGICO.md §4)
export const TipoEvento = z.enum(["etapa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "testes_esgotados", "processo_iniciado", "processo_concluido", "etapa_falhou", "bloco_iniciado", "bloco_concluido", "bloco_parado", "conexao_com_problema", "chamada_espera_voce", "registro_criado", "registro_alterado", "item_liberado", "item_concluido", "item_prazo_em_risco", "item_com_problema", "assunto_fechado", "context_alterado"]).describe("Avisos do sistema. Cresce com o código, sem mudar o banco");
export type TipoEvento = z.infer<typeof TipoEvento>;
export const OrigemAcao = z.enum(["ui", "mcp", "cron", "evento", "programa", "externo"]).describe("Por onde a mudança entrou");
export type OrigemAcao = z.infer<typeof OrigemAcao>;
