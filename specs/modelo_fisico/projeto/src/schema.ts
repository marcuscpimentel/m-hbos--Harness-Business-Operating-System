// Gerado por specs/modelo_fisico/gerar_drizzle.py a partir do modelo lógico (modelo_logico/modelo_logico.py).
// NÃO EDITAR À MÃO: mude o modelo lógico e gere de novo (MODELO_FISICO.md, F-01).
// Esquema do D1 para o Drizzle ORM. No sistema, fica em packages/adapters/d1/src/schema.ts (D-036).
// Os nomes são os mesmos do banco e do MODELO_LOGICO.md (snake_case), para não haver tradução entre documento e código.

import { sql } from "drizzle-orm";
import {
  sqliteTable, text, integer, real, index, uniqueIndex, check, primaryKey,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

/** Nomes das tabelas: tipam as colunas `entidade` (L-14), que apontam para qualquer registro. */
export const NOMES_TABELAS = ["ator", "credencial_acesso", "evento_historico", "evento_sistema", "configuracao", "definicao_campo_personalizado", "sugestao", "item_sugestao", "regra_lembrete", "notificacao", "indicador_mensal", "contato", "contato_etiqueta", "marca", "servico", "funil", "etapa_funil", "oportunidade", "proposta", "item_comercial", "parcela", "abertura_proposta", "modelo_condicoes_comerciais", "modelo_pagina", "formulario", "resposta_formulario", "contrato", "previsao_entregaveis", "medicao", "medicao_entregavel", "ajuste_medicao", "entregavel_pacote", "modelo_estrutura_pastas", "projeto", "link", "nota", "entregavel", "tipo_entregavel", "modelo_tarefa", "versao_modelo_tarefa", "modelo_processo", "versao_modelo_processo", "versao_processo_sequencia", "versao_tarefa_skill", "versao_tarefa_ferramenta", "versao_processo_fonte", "skill", "ferramenta", "fonte_dados", "area_interna", "gatilho_evento", "processo_aplicado", "ajuste", "tarefa", "ponto_ancoragem", "item_validacao", "execucao", "resultado_teste", "sessao_agente", "ligacao_processo", "rotina", "ocorrencia", "compromisso", "tipo_conteudo", "pilar", "regra_alternancia", "publicacao", "reuniao", "decisao", "pergunta_aberta", "comentario"] as const;
export type NomeTabela = (typeof NOMES_TABELAS)[number];

/**
 * Formato de cada coluna JSON, por esquema nomeado (MODELO_LOGICO.md §5).
 * Fase 2 (contratos): trocar cada `unknown` pelo tipo inferido do esquema Zod correspondente.
 */
export interface EsquemasJson {
  /** O registro inteiro, coluna por coluna (antes e depois no histórico) */
  "Registro": unknown;
  /** Só as colunas que mudaram: {coluna: [antes, depois]} */
  "Diferenca": unknown;
  /** Os canais de aviso de uma regra, da lista canais_aviso; vazio = todos os ligados (D-058) */
  "CanaisAviso": unknown;
  /** O mínimo para quem ouve o evento (ids e datas), sem dados pessoais */
  "DadosEvento": unknown;
  /** O que a credencial pode fazer (ferramentas, cliente, proposta) */
  "EscopoCredencial": unknown;
  /** O valor de uma configuração, no tipo declarado por ela */
  "ValorConfiguracao": unknown;
  /** As opções de um campo personalizado do tipo lista */
  "OpcoesCampo": unknown;
  /** Os valores dos campos personalizados: {chave: valor} */
  "CamposExtra": unknown;
  /** Uma operação do catálogo da API e do MCP, com os dados: {op, dados}. É a entrada por JSON (P14) */
  "OperacaoSugerida": unknown;
  /** Antecedência, horário, dias e a que tipo de registro a regra se aplica */
  "ParametrosLembrete": unknown;
  /** Itens e parcelas que o modelo de condições preenche */
  "CondicoesComerciais": unknown;
  /** Os blocos de uma página da Área do cliente */
  "ConteudoPagina": unknown;
  /** As perguntas: chave, texto, tipo e se é obrigatória */
  "PerguntasFormulario": unknown;
  /** As respostas: {chave: valor} */
  "RespostasFormulario": unknown;
  /** Previsto × entregue × extras, por tipo de entregável */
  "ResultadoMedicao": unknown;
  /** A árvore de pastas, com marcadores como {cliente} e {projeto} */
  "ArvorePastas": unknown;
  /** As entradas da tarefa: chave, tipo de valor, obrigatória e, se faltar, o que a produz (MODELO_PROCESSOS §1) */
  "EntradasTarefa": unknown;
  /** As saídas da tarefa: chave e tipo de valor */
  "SaidasTarefa": unknown;
  /** Os passos: ferramenta, instruções para pessoa e para IA, o que produz */
  "PassosTarefa": unknown;
  /** Os critérios de qualidade, em texto */
  "Criterios": unknown;
  /** Operações do catálogo que a tarefa faz ao concluir (ou depois do ponto): criar a proposta, aplicar processo… (D-024) */
  "EfeitosTarefa": unknown;
  /** Os parâmetros do processo: chave, tipo, obrigatório */
  "ParametrosProcesso": unknown;
  /** Tarefas (com ligações, contexto, modelo de IA e tentativas), pontos de ancoragem e testes dos pontos (MODELO_PROCESSOS §2 e §3b) */
  "SequenciaProcesso": unknown;
  /** Âncora, origem da âncora, direção e tipo de prazo padrão (D-033) */
  "AgendamentoPadrao": unknown;
  /** Os caminhos que uma fonte de dados sabe resolver */
  "CaminhosFonte": unknown;
  /** Condições sobre os dados do evento */
  "FiltroGatilho": unknown;
  /** Como preencher dono, projeto, parâmetros e âncora do processo aplicado */
  "PreenchimentoGatilho": unknown;
  /** A cópia congelada da sequência da versão, no momento da aplicação */
  "SnapshotProcesso": unknown;
  /** Os valores dos parâmetros: {chave: valor} */
  "ValoresParametros": unknown;
  /** O novo valor que o ajuste aplica (prazo, modo, testes, contexto, modelo de IA, tentativas, ligação…) */
  "ValorAjuste": unknown;
  /** As entradas já resolvidas: {chave: valor} */
  "ValoresEntradas": unknown;
  /** As saídas produzidas: {chave: valor} */
  "ValoresSaidas": unknown;
  /** A entrada que falta e o processo ou cadastro que a produz (D-018) */
  "EntradaFaltando": unknown;
  /** Lista de apelidos de tarefas do processo (t1, t2…) */
  "ListaApelidos": unknown;
  /** Por hook: tentativas usadas, se passou, última falha (D-042) */
  "AcompanhamentoTestes": unknown;
  /** A ferramenta do passo e o prompt usados na execução. A ferramenta de IA e o modelo ficam em colunas próprias (D-051) */
  "FerramentaPrompt": unknown;
  /** Os processos que nascem ligados a este: o Modelo de Processo, o tipo de ligação, a folga em dias e os parâmetros (D-049) */
  "ProcessosLigados": unknown;
  /** O contexto efetivo da tarefa: novo ou continua, e as tarefas anteriores incluídas (D-051) */
  "ContextoTarefa": unknown;
  /** O preparo do ponto pelo agente: resumo, opções (rótulo e efeito), recomendação e motivo (D-053) */
  "PreparoPonto": unknown;
  /** O consumo que a ferramenta informou: tokens de entrada e de saída, ou a unidade dela. Opcional; nenhuma regra depende dele (D-051) */
  "ConsumoExecucao": unknown;
  /** A regra da rotina: frequência, dias, até quando (D-017) */
  "RegraRecorrencia": unknown;
  /** Antecedências dos lembretes do compromisso */
  "Lembretes": unknown;
  /** Nomes e e-mails dos participantes */
  "Participantes": unknown;
  /** Os parâmetros da regra de alternância */
  "ParametrosAlternancia": unknown;
  /** As métricas configuradas (curtidas, comentários, salvos…) */
  "MetricasPublicacao": unknown;
  /** O briefing usado na reunião, como foi mostrado */
  "Briefing": unknown;
}

// ====================================================================================================
// Fundação
// ====================================================================================================

/** Ator (registro): Quem faz alguma coisa no sistema: você, o agente, o próprio sistema ou um cliente na Área do cliente. */
export const ator = sqliteTable(
  "ator",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Que tipo de ator é; agente = o agente de IA, Claude Code ou Codex (até a 1.65, claude; Q-091) */
    tipo: text("tipo", { enum: ["pessoa", "agente", "sistema", "cliente_externo"] }).notNull(),
    /** Nome exibido */
    nome: text("nome").notNull(),
    /** E-mail (pessoa e cliente externo) */
    email: text("email"),
    /** Só no cliente externo: o cliente que ele representa */
    contato_id: text("contato_id").references((): AnySQLiteColumn => contato.id),
    /** Desativado, não acessa mais nada */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_ator__tipo_valores", sql`tipo IN ('pessoa', 'agente', 'sistema', 'cliente_externo')`),
    check("ck_ator__ativo_booleano", sql`ativo IN (0, 1)`),
    check("ck_ator__cliente_externo_aponta_para_o_cliente_e_so_ele", sql`(tipo = 'cliente_externo') = (contato_id IS NOT NULL)`),
    uniqueIndex("uq_ator__contato_id").on(t.contato_id).where(sql`excluido_em IS NULL AND contato_id IS NOT NULL`),
    uniqueIndex("uq_ator__email").on(t.email).where(sql`excluido_em IS NULL AND email IS NOT NULL`),
    index("ix_ator__contato_id").on(t.contato_id),
  ],
);

/** Credencial de acesso (registro): Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta. */
export const credencial_acesso = sqliteTable(
  "credencial_acesso",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Dono da credencial; vazio no link de proposta de um lead (A-3) */
    ator_id: text("ator_id").references((): AnySQLiteColumn => ator.id),
    /** Para que serve */
    tipo: text("tipo", { enum: ["token_mcp", "token_canal", "login_cliente", "link_proposta"] }).notNull(),
    /** Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez */
    segredo_hash: text("segredo_hash").notNull(),
    /** O que a credencial pode fazer */
    escopo: text("escopo", { mode: "json" }).$type<EsquemasJson["EscopoCredencial"]>(),
    /** No link de proposta: que tipo de registro ele abre */
    alvo_entidade: text("alvo_entidade", { enum: NOMES_TABELAS }),
    /** No link de proposta: qual registro ele abre */
    alvo_id: text("alvo_id"),
    /** Depois disso, não vale mais */
    validade: text("validade"),
    /** Revogada à mão */
    revogada_em: text("revogada_em"),
    /** Último uso */
    ultimo_uso_em: text("ultimo_uso_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_credencial_acesso__tipo_valores", sql`tipo IN ('token_mcp', 'token_canal', 'login_cliente', 'link_proposta')`),
    check("ck_credencial_acesso__escopo_json", sql`json_valid(escopo)`),
    check("ck_credencial_acesso__link_de_proposta_aponta_para_a__e85263", sql`tipo <> 'link_proposta' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)`),
    check("ck_credencial_acesso__os_outros_tipos_tem_dono", sql`tipo = 'link_proposta' OR ator_id IS NOT NULL`),
    uniqueIndex("uq_credencial_acesso__segredo_hash").on(t.segredo_hash).where(sql`excluido_em IS NULL`),
    index("ix_credencial_acesso__ator_id").on(t.ator_id),
  ],
);

/** Evento de histórico (historico): O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote. */
export const evento_historico = sqliteTable(
  "evento_historico",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Quando a mudança aconteceu */
    momento: text("momento").notNull(),
    /** Quem fez */
    ator_id: text("ator_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Por onde entrou */
    origem: text("origem", { enum: ["ui", "mcp", "cron", "evento", "reuniao", "canal", "portal"] }).notNull(),
    /** Em que tabela */
    entidade: text("entidade", { enum: NOMES_TABELAS }).notNull(),
    /** Em que registro */
    entidade_id: text("entidade_id").notNull(),
    /** O que aconteceu */
    acao: text("acao", { enum: ["criar", "alterar", "excluir"] }).notNull(),
    /** O registro antes (vazio na criação) */
    antes: text("antes", { mode: "json" }).$type<EsquemasJson["Registro"]>(),
    /** O registro depois (vazio na exclusão) */
    depois: text("depois", { mode: "json" }).$type<EsquemasJson["Registro"]>(),
    /** Só o que mudou */
    diferenca: text("diferenca", { mode: "json" }).$type<EsquemasJson["Diferenca"]>(),
    /** A sugestão que originou a mudança (numa reunião, a da ata; até a 1.72 havia também a reunião) */
    sugestao_id: text("sugestao_id").references((): AnySQLiteColumn => sugestao.id),
    /** A execução de tarefa que a fez */
    execucao_id: text("execucao_id").references((): AnySQLiteColumn => execucao.id),
    /** Agrupa os eventos de uma mesma operação (um lote) */
    correlacao: text("correlacao"),
  },
  (t) => [
    check("ck_evento_historico__origem_valores", sql`origem IN ('ui', 'mcp', 'cron', 'evento', 'reuniao', 'canal', 'portal')`),
    check("ck_evento_historico__acao_valores", sql`acao IN ('criar', 'alterar', 'excluir')`),
    check("ck_evento_historico__antes_json", sql`json_valid(antes)`),
    check("ck_evento_historico__depois_json", sql`json_valid(depois)`),
    check("ck_evento_historico__diferenca_json", sql`json_valid(diferenca)`),
    index("ix_evento_historico__entidade_entidade_id_momento").on(t.entidade, t.entidade_id, t.momento),
    index("ix_evento_historico__momento").on(t.momento),
    index("ix_evento_historico__correlacao").on(t.correlacao),
    index("ix_evento_historico__ator_id").on(t.ator_id),
    index("ix_evento_historico__sugestao_id").on(t.sugestao_id),
    index("ix_evento_historico__execucao_id").on(t.execucao_id),
  ],
);

/** Evento do sistema (inclusao): Um fato de negócio que outras partes precisam ouvir (o agente, gatilhos, lembretes). Numerados em ordem: o canal lê "a partir do nº X". */
export const evento_sistema = sqliteTable(
  "evento_sistema",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Número crescente, sem buracos: o cursor de quem lê */
    ordem: integer("ordem").notNull(),
    /** Que fato aconteceu */
    tipo: text("tipo", { enum: ["tarefa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "proposta_aceita", "pagamento_confirmado", "entregavel_ganhou_data", "contrato_perto_do_fim", "medicao_pronta_para_fechar", "testes_esgotados", "processo_iniciado", "processo_concluido", "tarefa_falhou", "registro_criado", "registro_alterado"] }).notNull(),
    /** Em que tabela */
    entidade: text("entidade", { enum: NOMES_TABELAS }).notNull(),
    /** Em que registro */
    entidade_id: text("entidade_id").notNull(),
    /** O mínimo para quem ouve */
    dados: text("dados", { mode: "json" }).$type<EsquemasJson["DadosEvento"]>(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_evento_sistema__dados_json", sql`json_valid(dados)`),
    uniqueIndex("uq_evento_sistema__ordem").on(t.ordem),
    index("ix_evento_sistema__tipo_ordem").on(t.tipo, t.ordem),
  ],
);

/** Configuração (registro): Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025). */
export const configuracao = sqliteTable(
  "configuracao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Grupo da tela de Configurações */
    grupo: text("grupo").notNull(),
    /** Identificador da opção */
    chave: text("chave").notNull(),
    /** Valor atual */
    valor: text("valor", { mode: "json" }).$type<EsquemasJson["ValorConfiguracao"]>().notNull(),
    /** Valor de fábrica */
    valor_padrao: text("valor_padrao", { mode: "json" }).$type<EsquemasJson["ValorConfiguracao"]>().notNull(),
    /** Para que serve */
    descricao: text("descricao"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_configuracao__valor_json", sql`json_valid(valor)`),
    check("ck_configuracao__valor_padrao_json", sql`json_valid(valor_padrao)`),
    uniqueIndex("uq_configuracao__grupo_chave").on(t.grupo, t.chave).where(sql`excluido_em IS NULL`),
  ],
);

/** Definição de campo personalizado (registro): Um campo extra criado por você, sem mudar o banco (BM-05). */
export const definicao_campo_personalizado = sqliteTable(
  "definicao_campo_personalizado",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Em que cadastro o campo aparece */
    aplica_a: text("aplica_a", { enum: ["contato", "proposta", "contrato"] }).notNull(),
    /** Nome interno do campo */
    chave: text("chave").notNull(),
    /** Nome exibido */
    rotulo: text("rotulo").notNull(),
    /** Tipo do valor */
    tipo_valor: text("tipo_valor", { enum: ["texto", "texto_longo", "numero", "dinheiro", "data", "booleano", "lista", "link"] }).notNull(),
    /** Só no tipo lista */
    opcoes: text("opcoes", { mode: "json" }).$type<EsquemasJson["OpcoesCampo"]>(),
    /** Posição no formulário */
    ordem: integer("ordem").notNull().default(sql`0`),
    /** Exige preenchimento */
    obrigatorio: integer("obrigatorio", { mode: "boolean" }).notNull().default(sql`0`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_definicao_campo_personalizado__aplica_a_valores", sql`aplica_a IN ('contato', 'proposta', 'contrato')`),
    check("ck_definicao_campo_personalizado__tipo_valor_valores", sql`tipo_valor IN ('texto', 'texto_longo', 'numero', 'dinheiro', 'data', 'booleano', 'lista', 'link')`),
    check("ck_definicao_campo_personalizado__opcoes_json", sql`json_valid(opcoes)`),
    check("ck_definicao_campo_personalizado__obrigatorio_booleano", sql`obrigatorio IN (0, 1)`),
    check("ck_definicao_campo_personalizado__lista_tem_opcoes", sql`tipo_valor <> 'lista' OR opcoes IS NOT NULL`),
    uniqueIndex("uq_definicao_campo_personalizado__aplica_a_chave").on(t.aplica_a, t.chave).where(sql`excluido_em IS NULL`),
  ],
);

/** Sugestão (registro): Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do agente, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14). */
export const sugestao = sqliteTable(
  "sugestao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Quem preparou */
    autor_id: text("autor_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** De onde veio (até a 1.72, claude) */
    origem: text("origem", { enum: ["agente", "reuniao", "usuario"] }).notNull(),
    /** Resumo */
    titulo: text("titulo").notNull(),
    /** Situação (§6) */
    estado: text("estado", { enum: ["pendente", "aprovado", "parcialmente_aprovado", "rejeitado"] }).notNull().default(sql`'pendente'`),
    /** Quando você decidiu */
    decidida_em: text("decidida_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_sugestao__origem_valores", sql`origem IN ('agente', 'reuniao', 'usuario')`),
    check("ck_sugestao__estado_valores", sql`estado IN ('pendente', 'aprovado', 'parcialmente_aprovado', 'rejeitado')`),
    check("ck_sugestao__decidida_tem_data", sql`estado = 'pendente' OR decidida_em IS NOT NULL`),
    index("ix_sugestao__estado_criado_em").on(t.estado, t.criado_em),
    index("ix_sugestao__autor_id").on(t.autor_id),
  ],
);

/** Item da sugestão (registro): Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP. */
export const item_sugestao = sqliteTable(
  "item_sugestao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A sugestão */
    sugestao_id: text("sugestao_id").notNull().references((): AnySQLiteColumn => sugestao.id),
    /** Posição */
    ordem: integer("ordem").notNull(),
    /** A operação e os dados */
    operacao: text("operacao", { mode: "json" }).$type<EsquemasJson["OperacaoSugerida"]>().notNull(),
    /** Situação do item */
    estado: text("estado", { enum: ["pendente", "aprovado", "editado", "rejeitado", "aplicado"] }).notNull().default(sql`'pendente'`),
    /** Depois de aplicado: em que tabela */
    registro_resultante_entidade: text("registro_resultante_entidade", { enum: NOMES_TABELAS }),
    /** Depois de aplicado: qual registro */
    registro_resultante_id: text("registro_resultante_id"),
    /** Quando você decidiu */
    decidido_em: text("decidido_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_item_sugestao__operacao_json", sql`json_valid(operacao)`),
    check("ck_item_sugestao__estado_valores", sql`estado IN ('pendente', 'aprovado', 'editado', 'rejeitado', 'aplicado')`),
    check("ck_item_sugestao__aplicado_diz_o_registro", sql`estado <> 'aplicado' OR registro_resultante_id IS NOT NULL`),
    uniqueIndex("uq_item_sugestao__sugestao_id_ordem").on(t.sugestao_id, t.ordem).where(sql`excluido_em IS NULL`),
    index("ix_item_sugestao__estado_sugestao_id").on(t.estado, t.sugestao_id),
    index("ix_item_sugestao__sugestao_id").on(t.sugestao_id),
  ],
);

/** Regra de lembrete (registro): Uma regra fixa de aviso, avaliada pelo Cron (§10). */
export const regra_lembrete = sqliteTable(
  "regra_lembrete",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome exibido */
    nome: text("nome").notNull(),
    /** Como dispara. Lista semanal = horário fixo com dia; ponto aguardando = evento; follow-up = dias sem atividade; pontos em aberto = todos, nos horários da varredura, os vencidos primeiro (D-053) */
    tipo: text("tipo", { enum: ["antes_do_prazo", "antes_do_compromisso", "horario_fixo", "atraso", "prazo_em_risco", "evento", "sem_atividade", "pontos_em_aberto"] }).notNull(),
    /** Antecedência, horário, a que se aplica */
    parametros: text("parametros", { mode: "json" }).$type<EsquemasJson["ParametrosLembrete"]>().notNull(),
    /** Só estes canais; vazio = todos os canais ligados (D-058) */
    canais: text("canais", { mode: "json" }).$type<EsquemasJson["CanaisAviso"]>(),
    /** Desligada, não avisa */
    ativa: integer("ativa", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_regra_lembrete__tipo_valores", sql`tipo IN ('antes_do_prazo', 'antes_do_compromisso', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')`),
    check("ck_regra_lembrete__parametros_json", sql`json_valid(parametros)`),
    check("ck_regra_lembrete__canais_json", sql`json_valid(canais)`),
    check("ck_regra_lembrete__ativa_booleano", sql`ativa IN (0, 1)`),
  ],
);

/** Notificação (registro): Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa. */
export const notificacao = sqliteTable(
  "notificacao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A regra que gerou */
    regra_id: text("regra_id").notNull().references((): AnySQLiteColumn => regra_lembrete.id),
    /** Sobre que tabela; vazio em avisos gerais, como a agenda do dia */
    entidade: text("entidade", { enum: NOMES_TABELAS }),
    /** Sobre que registro */
    entidade_id: text("entidade_id"),
    /** Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia (D-058) */
    canal: text("canal").notNull(),
    /** Regra + registro + ocasião + canal: não repete */
    chave_unica: text("chave_unica").notNull(),
    /** O texto do aviso */
    resumo: text("resumo").notNull(),
    /** Quando saiu */
    enviada_em: text("enviada_em"),
    /** Resultado do envio */
    situacao_envio: text("situacao_envio", { enum: ["pendente", "enviada", "falhou"] }).notNull().default(sql`'pendente'`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_notificacao__situacao_envio_valores", sql`situacao_envio IN ('pendente', 'enviada', 'falhou')`),
    check("ck_notificacao__enviada_tem_data", sql`situacao_envio <> 'enviada' OR enviada_em IS NOT NULL`),
    uniqueIndex("uq_notificacao__chave_unica").on(t.chave_unica).where(sql`excluido_em IS NULL`),
    index("ix_notificacao__regra_id").on(t.regra_id),
  ],
);

/** Indicador do mês (registro): Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês. */
export const indicador_mensal = sqliteTable(
  "indicador_mensal",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O mês (AAAA-MM) */
    periodo: text("periodo").notNull(),
    /** Qual número. Os de dinheiro terminam em _centavos */
    indicador: text("indicador", { enum: ["leads_novos", "propostas_enviadas", "negociacoes_ganhas", "negociacoes_perdidas", "valor_ganho_centavos", "recebido_centavos", "em_atraso_centavos", "entregues", "entregues_no_prazo", "extras", "tarefas_concluidas_voce", "tarefas_concluidas_agente", "falhas_agente"] }).notNull(),
    /** O número do mês inteiro, ou de um funil, de um serviço ou de um cliente */
    recorte: text("recorte", { enum: ["total", "funil", "servico", "contato"] }).notNull().default(sql`'total'`),
    /** O funil, o serviço ou o cliente; vazio no total */
    recorte_id: text("recorte_id"),
    /** Nome do recorte no dia do fechamento (ex.: Clínica Y), para a tabela se ler sozinha, inclusive numa ferramenta externa */
    rotulo: text("rotulo"),
    /** Quantidade, ou centavos nos indicadores de dinheiro */
    valor: integer("valor").notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_indicador_mensal__total_nao_tem_recorte", sql`(recorte = 'total') = (recorte_id IS NULL)`),
    uniqueIndex("uq_indicador_mensal__periodo_indicador").on(t.periodo, t.indicador).where(sql`excluido_em IS NULL AND recorte = 'total'`),
    uniqueIndex("uq_indicador_mensal__periodo_indicador_recorte_recorte_id").on(t.periodo, t.indicador, t.recorte, t.recorte_id).where(sql`excluido_em IS NULL AND recorte <> 'total'`),
    index("ix_indicador_mensal__indicador_periodo").on(t.indicador, t.periodo),
  ],
);

// ====================================================================================================
// Contatos e marcas
// ====================================================================================================

/** Contato (registro): O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só). */
export const contato = sqliteTable(
  "contato",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Interno é a empresa */
    tipo: text("tipo", { enum: ["interno", "externo"] }).notNull().default(sql`'externo'`),
    /** Vazia no contato interno (A-11) */
    situacao: text("situacao", { enum: ["lead", "cliente", "ex_cliente"] }),
    /** Nome da pessoa */
    nome_pessoa: text("nome_pessoa"),
    /** Nome da empresa */
    empresa: text("empresa"),
    /** Perfil */
    instagram: text("instagram"),
    /** Telefone */
    telefone: text("telefone"),
    /** E-mail */
    email: text("email"),
    /** De onde veio */
    origem_lead: text("origem_lead"),
    /** Observações */
    observacoes: text("observacoes"),
    /** Ficha do cliente em texto (P-5): fonte de dados dos processos */
    ficha: text("ficha"),
    /** Campos personalizados */
    campos_extra: text("campos_extra", { mode: "json" }).$type<EsquemasJson["CamposExtra"]>().notNull().default(sql`'{}'`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_contato__tipo_valores", sql`tipo IN ('interno', 'externo')`),
    check("ck_contato__situacao_valores", sql`situacao IN ('lead', 'cliente', 'ex_cliente')`),
    check("ck_contato__campos_extra_json", sql`json_valid(campos_extra)`),
    check("ck_contato__so_o_externo_tem_situacao", sql`(tipo = 'interno') = (situacao IS NULL)`),
    check("ck_contato__um_identificador_qualquer_d_031", sql`COALESCE(nome_pessoa, empresa, instagram, telefone, email) IS NOT NULL`),
    uniqueIndex("uq_contato__tipo").on(t.tipo).where(sql`excluido_em IS NULL AND tipo = 'interno'`),
    index("ix_contato__situacao").on(t.situacao),
    index("ix_contato__tipo_criado_em").on(t.tipo, t.criado_em),
  ],
);

/** ligação (ligacao): As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta. */
export const contato_etiqueta = sqliteTable(
  "contato_etiqueta",
  {
    /** O contato */
    contato_id: text("contato_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** A etiqueta */
    etiqueta: text("etiqueta").notNull(),
  },
  (t) => [
    primaryKey({ name: "pk_contato_etiqueta", columns: [t.contato_id, t.etiqueta] }),
    index("ix_contato_etiqueta__etiqueta").on(t.etiqueta),
  ],
);

/** Marca (registro): A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua. */
export const marca = sqliteTable(
  "marca",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** De quem é */
    contato_id: text("contato_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** Nome da marca */
    nome: text("nome").notNull(),
    /** Posicionamento */
    posicionamento: text("posicionamento"),
    /** Mensagem principal */
    mensagem: text("mensagem"),
    /** Tom de voz: fonte de dados dos processos */
    tom_de_voz: text("tom_de_voz"),
    /** Identidade visual descrita em texto */
    identidade_visual_texto: text("identidade_visual_texto"),
    /** Pasta da identidade visual */
    identidade_visual_link: text("identidade_visual_link"),
    /** Guia de marca */
    guia_de_marca_link: text("guia_de_marca_link"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    uniqueIndex("uq_marca__contato_id_nome").on(t.contato_id, t.nome).where(sql`excluido_em IS NULL`),
    index("ix_marca__contato_id").on(t.contato_id),
  ],
);

// ====================================================================================================
// Biblioteca: os moldes
// ====================================================================================================

/** Serviço (registro): O catálogo do que a empresa faz. A página da proposta de cada serviço fica no modelo de página (D-058). */
export const servico = sqliteTable(
  "servico",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Processo padrão do serviço */
    modelo_processo_id: text("modelo_processo_id").references((): AnySQLiteColumn => modelo_processo.id),
    /** Fora do catálogo quando desativado */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_servico__ativo_booleano", sql`ativo IN (0, 1)`),
    uniqueIndex("uq_servico__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_servico__modelo_processo_id").on(t.modelo_processo_id),
  ],
);

// ====================================================================================================
// Comercial
// ====================================================================================================

/** Funil (registro): Um quadro de negociações (Vendas, Parcerias). */
export const funil = sqliteTable(
  "funil",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Posição entre os funis */
    ordem: integer("ordem").notNull().default(sql`0`),
    /** Desativado, sai da tela */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_funil__ativo_booleano", sql`ativo IN (0, 1)`),
    uniqueIndex("uq_funil__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** Etapa do funil (registro): Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062). */
export const etapa_funil = sqliteTable(
  "etapa_funil",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O funil */
    funil_id: text("funil_id").notNull().references((): AnySQLiteColumn => funil.id),
    /** Nome da coluna */
    nome: text("nome").notNull(),
    /** Posição no quadro */
    ordem: integer("ordem").notNull(),
    /** Chance de fechar, para previsão */
    probabilidade: integer("probabilidade"),
    /** Sem atividade por tantos dias, o cartão fica destacado */
    dias_ate_parado: integer("dias_ate_parado"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_etapa_funil__probabilidade_de_0_a_100", sql`probabilidade IS NULL OR probabilidade BETWEEN 0 AND 100`),
    uniqueIndex("uq_etapa_funil__funil_id_nome").on(t.funil_id, t.nome).where(sql`excluido_em IS NULL`),
    index("ix_etapa_funil__funil_id").on(t.funil_id),
  ],
);

/** Oportunidade (registro): Uma negociação com um contato, num funil. */
export const oportunidade = sqliteTable(
  "oportunidade",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Com quem */
    contato_id: text("contato_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** Em que funil */
    funil_id: text("funil_id").notNull().references((): AnySQLiteColumn => funil.id),
    /** Em que coluna; só enquanto aberta */
    etapa_id: text("etapa_id").references((): AnySQLiteColumn => etapa_funil.id),
    /** Resumo */
    titulo: text("titulo").notNull(),
    /** Valor esperado */
    valor_estimado: integer("valor_estimado"),
    /** Ganha e perdida saem do quadro */
    situacao: text("situacao", { enum: ["aberta", "ganha", "perdida"] }).notNull().default(sql`'aberta'`),
    /** Por que perdeu */
    motivo_perda: text("motivo_perda"),
    /** Quando ganhou ou perdeu */
    fechada_em: text("fechada_em"),
    /** Para destacar cartões parados */
    ultima_atividade_em: text("ultima_atividade_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_oportunidade__situacao_valores", sql`situacao IN ('aberta', 'ganha', 'perdida')`),
    check("ck_oportunidade__aberta_esta_numa_etapa_fechada_nao", sql`(situacao = 'aberta') = (etapa_id IS NOT NULL)`),
    check("ck_oportunidade__fechada_tem_data", sql`situacao = 'aberta' OR fechada_em IS NOT NULL`),
    check("ck_oportunidade__perdida_tem_motivo", sql`situacao <> 'perdida' OR motivo_perda IS NOT NULL`),
    index("ix_oportunidade__funil_id_situacao_etapa_id").on(t.funil_id, t.situacao, t.etapa_id),
    index("ix_oportunidade__situacao_fechada_em").on(t.situacao, t.fechada_em),
    index("ix_oportunidade__contato_id").on(t.contato_id),
    index("ix_oportunidade__etapa_id").on(t.etapa_id),
  ],
);

/** Proposta (registro): O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4). */
export const proposta = sqliteTable(
  "proposta",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A negociação */
    oportunidade_id: text("oportunidade_id").notNull().references((): AnySQLiteColumn => oportunidade.id),
    /** Número da versão */
    versao: integer("versao").notNull().default(sql`1`),
    /** Situação */
    estado: text("estado", { enum: ["rascunho", "enviada", "aceita", "recusada", "substituida"] }).notNull().default(sql`'rascunho'`),
    /** Como o cliente aparece na página */
    nome_exibido: text("nome_exibido"),
    /** Título */
    titulo: text("titulo").notNull(),
    /** Subtítulo */
    subtitulo: text("subtitulo"),
    /** O que está incluso */
    escopo: text("escopo"),
    /** Prazo, em texto livre */
    prazo_entrega: text("prazo_entrega"),
    /** Mostra ou esconde a decomposição */
    mostrar_valores_por_item: integer("mostrar_valores_por_item", { mode: "boolean" }).notNull().default(sql`1`),
    /** Modelo da página */
    pagina_id: text("pagina_id").references((): AnySQLiteColumn => modelo_pagina.id),
    /** Condições aplicadas */
    condicoes_id: text("condicoes_id").references((): AnySQLiteColumn => modelo_condicoes_comerciais.id),
    /** Quando foi enviada */
    enviada_em: text("enviada_em"),
    /** Quando foi aceita */
    aceita_em: text("aceita_em"),
    /** Como quem aceitou se identificou */
    aceita_como: text("aceita_como"),
    /** Até quando vale */
    validade: text("validade"),
    /** Campos personalizados */
    campos_extra: text("campos_extra", { mode: "json" }).$type<EsquemasJson["CamposExtra"]>().notNull().default(sql`'{}'`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_proposta__estado_valores", sql`estado IN ('rascunho', 'enviada', 'aceita', 'recusada', 'substituida')`),
    check("ck_proposta__mostrar_valores_por_item_booleano", sql`mostrar_valores_por_item IN (0, 1)`),
    check("ck_proposta__campos_extra_json", sql`json_valid(campos_extra)`),
    check("ck_proposta__aceita_tem_data", sql`estado <> 'aceita' OR aceita_em IS NOT NULL`),
    check("ck_proposta__enviada_tem_data", sql`estado = 'rascunho' OR enviada_em IS NOT NULL`),
    uniqueIndex("uq_proposta__oportunidade_id_versao").on(t.oportunidade_id, t.versao).where(sql`excluido_em IS NULL`),
    uniqueIndex("uq_proposta__oportunidade_id").on(t.oportunidade_id).where(sql`excluido_em IS NULL AND estado = 'aceita'`),
    index("ix_proposta__enviada_em").on(t.enviada_em),
    index("ix_proposta__oportunidade_id").on(t.oportunidade_id),
    index("ix_proposta__pagina_id").on(t.pagina_id),
    index("ix_proposta__condicoes_id").on(t.condicoes_id),
  ],
);

/** Item comercial (registro): Uma linha de valor de uma proposta ou de um contrato. */
export const item_comercial = sqliteTable(
  "item_comercial",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Ou da proposta… */
    proposta_id: text("proposta_id").references((): AnySQLiteColumn => proposta.id),
    /** …ou do contrato */
    contrato_id: text("contrato_id").references((): AnySQLiteColumn => contrato.id),
    /** Posição */
    ordem: integer("ordem").notNull(),
    /** Serviço do catálogo */
    servico_id: text("servico_id").references((): AnySQLiteColumn => servico.id),
    /** O que é */
    descricao: text("descricao").notNull(),
    /** Quantidade (informativa) */
    quantidade: real("quantidade").notNull().default(sql`1`),
    /** Valor total da linha */
    valor: integer("valor").notNull(),
    /** Só informativa, por exemplo "por mês" (Q-078) */
    periodicidade: text("periodicidade", { enum: ["semanal", "quinzenal", "mensal", "bimestral", "trimestral", "semestral", "anual"] }),
    /** O projeto que este item do contrato originou (A-1; até a 1.72, no projeto) */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** A rotina que cria os previstos do pacote no período (D-038; até a 1.72, na rotina) */
    rotina_id: text("rotina_id").references((): AnySQLiteColumn => rotina.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_item_comercial__periodicidade_valores", sql`periodicidade IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')`),
    check("ck_item_comercial__exatamente_um_entre_proposta_e_con_0f05e1", sql`(proposta_id IS NULL) <> (contrato_id IS NULL)`),
    index("ix_item_comercial__proposta_id_ordem").on(t.proposta_id, t.ordem),
    index("ix_item_comercial__contrato_id_ordem").on(t.contrato_id, t.ordem),
    index("ix_item_comercial__servico_id").on(t.servico_id),
    index("ix_item_comercial__projeto_id").on(t.projeto_id),
    index("ix_item_comercial__rotina_id").on(t.rotina_id),
  ],
);

/** Parcela (registro): Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043). */
export const parcela = sqliteTable(
  "parcela",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Ou da proposta… */
    proposta_id: text("proposta_id").references((): AnySQLiteColumn => proposta.id),
    /** …ou do contrato */
    contrato_id: text("contrato_id").references((): AnySQLiteColumn => contrato.id),
    /** Posição */
    ordem: integer("ordem").notNull(),
    /** Qual parcela (mensalidade de março, entrada…) */
    descricao: text("descricao").notNull(),
    /** Valor */
    valor: integer("valor").notNull(),
    /** Vencimento; vazio enquanto espera a medição */
    prazo: text("prazo"),
    /** Foi paga */
    paga: integer("paga", { mode: "boolean" }).notNull().default(sql`0`),
    /** Quando foi paga */
    paga_em: text("paga_em"),
    /** A medição de entrega depois da qual vence */
    medicao_id: text("medicao_id").references((): AnySQLiteColumn => medicao.id),
    /** O extra cobrado no fechamento que a originou (Q-079) */
    ajuste_origem_id: text("ajuste_origem_id").references((): AnySQLiteColumn => ajuste_medicao.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_parcela__paga_booleano", sql`paga IN (0, 1)`),
    check("ck_parcela__exatamente_um_entre_proposta_e_contrato_a_8", sql`(proposta_id IS NULL) <> (contrato_id IS NULL)`),
    check("ck_parcela__paga_tem_a_data_do_pagamento", sql`NOT paga OR paga_em IS NOT NULL`),
    check("ck_parcela__medicao_e_ajuste_so_em_parcela_de_contrato", sql`contrato_id IS NOT NULL OR (medicao_id IS NULL AND ajuste_origem_id IS NULL)`),
    uniqueIndex("uq_parcela__ajuste_origem_id").on(t.ajuste_origem_id).where(sql`excluido_em IS NULL AND ajuste_origem_id IS NOT NULL`),
    index("ix_parcela__contrato_id_ordem").on(t.contrato_id, t.ordem),
    index("ix_parcela__paga_prazo_parcial").on(t.paga, t.prazo).where(sql`contrato_id IS NOT NULL`),
    index("ix_parcela__paga_paga_em_parcial").on(t.paga, t.paga_em).where(sql`contrato_id IS NOT NULL`),
    index("ix_parcela__proposta_id").on(t.proposta_id),
    index("ix_parcela__medicao_id").on(t.medicao_id),
    index("ix_parcela__ajuste_origem_id").on(t.ajuste_origem_id),
  ],
);

/** Abertura da proposta (inclusao): Cada vez que o cliente abre a proposta (registrada pela Área do cliente). */
export const abertura_proposta = sqliteTable(
  "abertura_proposta",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A proposta */
    proposta_id: text("proposta_id").notNull().references((): AnySQLiteColumn => proposta.id),
    /** Celular, computador… */
    dispositivo: text("dispositivo"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    index("ix_abertura_proposta__proposta_id_criado_em").on(t.proposta_id, t.criado_em),
  ],
);

/** Modelo de condições comerciais (registro): Atalho que você aplica para preencher itens e parcelas. */
export const modelo_condicoes_comerciais = sqliteTable(
  "modelo_condicoes_comerciais",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome ("Social media contínuo", "50/50") */
    nome: text("nome").notNull(),
    /** Itens e parcelas */
    conteudo: text("conteudo", { mode: "json" }).$type<EsquemasJson["CondicoesComerciais"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_modelo_condicoes_comerciais__conteudo_json", sql`json_valid(conteudo)`),
    uniqueIndex("uq_modelo_condicoes_comerciais__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** Modelo de página (registro): O padrão das páginas que o cliente vê na Área do cliente. */
export const modelo_pagina = sqliteTable(
  "modelo_pagina",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Que página */
    tipo: text("tipo", { enum: ["envelope", "proposta", "onboarding"] }).notNull(),
    /** Variação por serviço; vazio = geral */
    servico_id: text("servico_id").references((): AnySQLiteColumn => servico.id),
    /** Nome */
    nome: text("nome").notNull(),
    /** Os blocos */
    conteudo: text("conteudo", { mode: "json" }).$type<EsquemasJson["ConteudoPagina"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_modelo_pagina__tipo_valores", sql`tipo IN ('envelope', 'proposta', 'onboarding')`),
    check("ck_modelo_pagina__conteudo_json", sql`json_valid(conteudo)`),
    index("ix_modelo_pagina__servico_id").on(t.servico_id),
  ],
);

/** Formulário (registro): Um formulário de perguntas, como o briefing. */
export const formulario = sqliteTable(
  "formulario",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Serviço a que se aplica */
    servico_id: text("servico_id").references((): AnySQLiteColumn => servico.id),
    /** As perguntas */
    perguntas: text("perguntas", { mode: "json" }).$type<EsquemasJson["PerguntasFormulario"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_formulario__perguntas_json", sql`json_valid(perguntas)`),
    uniqueIndex("uq_formulario__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_formulario__servico_id").on(t.servico_id),
  ],
);

/** Resposta de formulário (registro): As respostas de um contato a um formulário: fonte de dados dos processos. */
export const resposta_formulario = sqliteTable(
  "resposta_formulario",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O formulário */
    formulario_id: text("formulario_id").notNull().references((): AnySQLiteColumn => formulario.id),
    /** Quem respondeu (o cliente) */
    contato_id: text("contato_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** O projeto, se houver */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** As respostas */
    respostas: text("respostas", { mode: "json" }).$type<EsquemasJson["RespostasFormulario"]>().notNull(),
    /** Quem digitou */
    preenchida_por: text("preenchida_por", { enum: ["cliente", "usuario"] }).notNull(),
    /** Quando foi enviada */
    enviada_em: text("enviada_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_resposta_formulario__respostas_json", sql`json_valid(respostas)`),
    check("ck_resposta_formulario__preenchida_por_valores", sql`preenchida_por IN ('cliente', 'usuario')`),
    index("ix_resposta_formulario__contato_id_formulario_id").on(t.contato_id, t.formulario_id),
    index("ix_resposta_formulario__formulario_id").on(t.formulario_id),
    index("ix_resposta_formulario__projeto_id").on(t.projeto_id),
  ],
);

// ====================================================================================================
// Contratos e pagamentos
// ====================================================================================================

/** Contrato (registro): O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa. */
export const contrato = sqliteTable(
  "contrato",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Com quem */
    contato_id: text("contato_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** A proposta aceita que o originou */
    proposta_origem_id: text("proposta_origem_id").references((): AnySQLiteColumn => proposta.id),
    /** Título */
    titulo: text("titulo").notNull(),
    /** Situação (D-041, D-043) */
    estado: text("estado", { enum: ["rascunho", "vigente", "pausado", "finalizado", "cancelado"] }).notNull().default(sql`'rascunho'`),
    /** Início da vigência */
    inicio: text("inicio"),
    /** Fim da vigência; o sistema avisa antes */
    fim: text("fim"),
    /** Vem da configuração */
    assinatura_exigida: integer("assinatura_exigida", { mode: "boolean" }).notNull().default(sql`0`),
    /** Quando foi assinado */
    assinado_em: text("assinado_em"),
    /** O documento */
    documento_link: text("documento_link"),
    /** Aparece na Área do cliente */
    visivel_ao_cliente: integer("visivel_ao_cliente", { mode: "boolean" }).notNull().default(sql`0`),
    /** Campos personalizados */
    campos_extra: text("campos_extra", { mode: "json" }).$type<EsquemasJson["CamposExtra"]>().notNull().default(sql`'{}'`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_contrato__estado_valores", sql`estado IN ('rascunho', 'vigente', 'pausado', 'finalizado', 'cancelado')`),
    check("ck_contrato__assinatura_exigida_booleano", sql`assinatura_exigida IN (0, 1)`),
    check("ck_contrato__visivel_ao_cliente_booleano", sql`visivel_ao_cliente IN (0, 1)`),
    check("ck_contrato__campos_extra_json", sql`json_valid(campos_extra)`),
    check("ck_contrato__fim_depois_do_inicio", sql`fim IS NULL OR inicio IS NULL OR fim >= inicio`),
    check("ck_contrato__vigente_tem_inicio", sql`estado IN ('rascunho', 'cancelado') OR inicio IS NOT NULL`),
    uniqueIndex("uq_contrato__proposta_origem_id").on(t.proposta_origem_id).where(sql`excluido_em IS NULL AND proposta_origem_id IS NOT NULL`),
    index("ix_contrato__contato_id_estado").on(t.contato_id, t.estado),
    index("ix_contrato__estado_fim").on(t.estado, t.fim),
    index("ix_contrato__proposta_origem_id").on(t.proposta_origem_id),
  ],
);

/** Previsão de entregáveis (registro): O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038). */
export const previsao_entregaveis = sqliteTable(
  "previsao_entregaveis",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O item do contrato */
    item_comercial_id: text("item_comercial_id").notNull().references((): AnySQLiteColumn => item_comercial.id),
    /** Tipo; opcional */
    tipo_entregavel_id: text("tipo_entregavel_id").references((): AnySQLiteColumn => tipo_entregavel.id),
    /** Descrição */
    descricao: text("descricao"),
    /** Quantos */
    quantidade: integer("quantidade").notNull(),
    /** Vazio = entrega única */
    por_periodo: text("por_periodo", { enum: ["semanal", "quinzenal", "mensal", "bimestral", "trimestral", "semestral", "anual"] }),
    /** Na entrega única */
    prazo: text("prazo"),
    /** Só pré-preenche o fechamento */
    preferencia_saldo: text("preferencia_saldo", { enum: ["passa", "perde", "compensa", "cobra", "outra"] }),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_previsao_entregaveis__por_periodo_valores", sql`por_periodo IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')`),
    check("ck_previsao_entregaveis__preferencia_saldo_valores", sql`preferencia_saldo IN ('passa', 'perde', 'compensa', 'cobra', 'outra')`),
    check("ck_previsao_entregaveis__quantidade_positiva", sql`quantidade > 0`),
    index("ix_previsao_entregaveis__item_comercial_id").on(t.item_comercial_id),
    index("ix_previsao_entregaveis__tipo_entregavel_id").on(t.tipo_entregavel_id),
  ],
);

/** Medição (registro): Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043). */
export const medicao = sqliteTable(
  "medicao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O item medido */
    item_comercial_id: text("item_comercial_id").notNull().references((): AnySQLiteColumn => item_comercial.id),
    /** Que medição */
    tipo: text("tipo", { enum: ["periodo", "entrega"] }).notNull(),
    /** No tipo período: qual */
    periodo: text("periodo"),
    /** No tipo entrega: numa data ou depois das entregas */
    quando: text("quando", { enum: ["data", "apos_entrega"] }),
    /** Quando acontece (quando = data) */
    data_prevista: text("data_prevista"),
    /** Situação */
    situacao: text("situacao", { enum: ["aberta", "fechada"] }).notNull().default(sql`'aberta'`),
    /** Previsto × entregue × extras */
    resultado: text("resultado", { mode: "json" }).$type<EsquemasJson["ResultadoMedicao"]>(),
    /** Quando você fechou */
    fechada_em: text("fechada_em"),
    /** Quem fechou */
    fechada_por_id: text("fechada_por_id").references((): AnySQLiteColumn => ator.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_medicao__tipo_valores", sql`tipo IN ('periodo', 'entrega')`),
    check("ck_medicao__quando_valores", sql`quando IN ('data', 'apos_entrega')`),
    check("ck_medicao__situacao_valores", sql`situacao IN ('aberta', 'fechada')`),
    check("ck_medicao__resultado_json", sql`json_valid(resultado)`),
    check("ck_medicao__periodo_so_e_sempre_no_tipo_periodo", sql`(tipo = 'periodo') = (periodo IS NOT NULL)`),
    check("ck_medicao__a_medicao_de_entrega_diz_quando", sql`(tipo = 'entrega') = (quando IS NOT NULL)`),
    check("ck_medicao__medicao_em_data_tem_a_data", sql`quando IS NULL OR quando <> 'data' OR data_prevista IS NOT NULL`),
    check("ck_medicao__fechada_diz_quando_e_quem", sql`situacao = 'aberta' OR (fechada_em IS NOT NULL AND fechada_por_id IS NOT NULL)`),
    uniqueIndex("uq_medicao__item_comercial_id_periodo").on(t.item_comercial_id, t.periodo).where(sql`excluido_em IS NULL AND tipo = 'periodo'`),
    index("ix_medicao__situacao_data_prevista").on(t.situacao, t.data_prevista),
    index("ix_medicao__item_comercial_id").on(t.item_comercial_id),
    index("ix_medicao__fechada_por_id").on(t.fechada_por_id),
  ],
);

/** ligação (ligacao): Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084. */
export const medicao_entregavel = sqliteTable(
  "medicao_entregavel",
  {
    /** A medição */
    medicao_id: text("medicao_id").notNull().references((): AnySQLiteColumn => medicao.id),
    /** O entregável esperado */
    entregavel_id: text("entregavel_id").notNull().references((): AnySQLiteColumn => entregavel.id),
  },
  (t) => [
    primaryKey({ name: "pk_medicao_entregavel", columns: [t.medicao_id, t.entregavel_id] }),
    index("ix_medicao_entregavel__entregavel_id").on(t.entregavel_id),
  ],
);

/** Ajuste da medição (registro): Cada decisão sua no fechamento sobre uma diferença. */
export const ajuste_medicao = sqliteTable(
  "ajuste_medicao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A medição */
    medicao_id: text("medicao_id").notNull().references((): AnySQLiteColumn => medicao.id),
    /** De que tipo é a diferença */
    tipo_entregavel_id: text("tipo_entregavel_id").references((): AnySQLiteColumn => tipo_entregavel.id),
    /** Quanto (+ sobra, − falta) */
    quantidade: integer("quantidade").notNull(),
    /** O que fazer */
    decisao: text("decisao", { enum: ["passa", "perde", "compensa", "cobra", "outra"] }).notNull(),
    /** Por quê */
    justificativa: text("justificativa"),
    /** Para onde vai, se passa adiante */
    periodo_destino: text("periodo_destino"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_ajuste_medicao__decisao_valores", sql`decisao IN ('passa', 'perde', 'compensa', 'cobra', 'outra')`),
    check("ck_ajuste_medicao__passa_adiante_diz_para_onde", sql`decisao <> 'passa' OR periodo_destino IS NOT NULL`),
    index("ix_ajuste_medicao__medicao_id").on(t.medicao_id),
    index("ix_ajuste_medicao__tipo_entregavel_id").on(t.tipo_entregavel_id),
  ],
);

/** Entregável do pacote (registro): O complemento de contrato de um entregável: o pacote, o período e se conta ou é extra. O entregável não sabe que ele existe, como na publicação (D-038, D-058). */
export const entregavel_pacote = sqliteTable(
  "entregavel_pacote",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O entregável */
    entregavel_id: text("entregavel_id").notNull().references((): AnySQLiteColumn => entregavel.id),
    /** O pacote ou a entrega única */
    item_comercial_id: text("item_comercial_id").notNull().references((): AnySQLiteColumn => item_comercial.id),
    /** O período do pacote */
    periodo: text("periodo"),
    /** Conta no pacote ou é extra */
    relacao_pacote: text("relacao_pacote", { enum: ["do_pacote", "extra"] }),
    /** Por que é extra */
    motivo_extra: text("motivo_extra"),
    /** Saldo passado adiante que o trouxe */
    ajuste_origem_id: text("ajuste_origem_id").references((): AnySQLiteColumn => ajuste_medicao.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_entregavel_pacote__relacao_pacote_valores", sql`relacao_pacote IN ('do_pacote', 'extra')`),
    check("ck_entregavel_pacote__extra_tem_motivo_r15", sql`relacao_pacote IS NULL OR relacao_pacote <> 'extra' OR motivo_extra IS NOT NULL`),
    uniqueIndex("uq_entregavel_pacote__entregavel_id").on(t.entregavel_id).where(sql`excluido_em IS NULL`),
    index("ix_entregavel_pacote__item_comercial_id_periodo").on(t.item_comercial_id, t.periodo),
    index("ix_entregavel_pacote__entregavel_id").on(t.entregavel_id),
    index("ix_entregavel_pacote__ajuste_origem_id").on(t.ajuste_origem_id),
  ],
);

/** Modelo de estrutura de pastas (registro): A árvore padrão de pastas que o sistema cria no serviço de arquivos ligado (hoje, o Google Drive, D-058). */
export const modelo_estrutura_pastas = sqliteTable(
  "modelo_estrutura_pastas",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** As pastas */
    arvore: text("arvore", { mode: "json" }).$type<EsquemasJson["ArvorePastas"]>().notNull(),
    /** O evento que cria as pastas (por exemplo, pagamento confirmado) */
    quando_criar: text("quando_criar", { enum: ["tarefa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "proposta_aceita", "pagamento_confirmado", "entregavel_ganhou_data", "contrato_perto_do_fim", "medicao_pronta_para_fechar", "testes_esgotados", "processo_iniciado", "processo_concluido", "tarefa_falhou", "registro_criado", "registro_alterado"] }),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_modelo_estrutura_pastas__arvore_json", sql`json_valid(arvore)`),
    uniqueIndex("uq_modelo_estrutura_pastas__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

// ====================================================================================================
// Projetos e entregáveis
// ====================================================================================================

/** Projeto (registro): Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037). */
export const projeto = sqliteTable(
  "projeto",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O dono */
    contato_id: text("contato_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** O serviço */
    servico_id: text("servico_id").references((): AnySQLiteColumn => servico.id),
    /** Nome */
    nome: text("nome").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Situação */
    estado: text("estado", { enum: ["planejado", "em_andamento", "pausado", "finalizado"] }).notNull().default(sql`'planejado'`),
    /** Início previsto */
    inicio_previsto: text("inicio_previsto"),
    /** Fim previsto */
    fim_previsto: text("fim_previsto"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_projeto__estado_valores", sql`estado IN ('planejado', 'em_andamento', 'pausado', 'finalizado')`),
    index("ix_projeto__contato_id_estado").on(t.contato_id, t.estado),
    index("ix_projeto__servico_id").on(t.servico_id),
  ],
);

/** Link (registro): Pasta, arquivo de design, documento e outros links, do contato ou do projeto. O serviço de arquivos (hoje, o Google Drive) fica só no conector (D-058). */
export const link = sqliteTable(
  "link",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Ou do contato… */
    contato_id: text("contato_id").references((): AnySQLiteColumn => contato.id),
    /** …ou do projeto */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** Que link (até a 1.72, pasta_drive e figma) */
    tipo: text("tipo", { enum: ["pasta", "design", "documento", "outro"] }).notNull(),
    /** Título */
    titulo: text("titulo").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** O link */
    endereco: text("endereco").notNull(),
    /** Id do arquivo ou da pasta no serviço de arquivos (até a 1.72, id_drive) */
    id_externo: text("id_externo"),
    /** O link principal do tipo */
    principal: integer("principal", { mode: "boolean" }).notNull().default(sql`0`),
    /** O registro que o criou: tabela (por exemplo, um modelo de pastas) */
    registro_origem_entidade: text("registro_origem_entidade", { enum: NOMES_TABELAS }),
    /** O registro que o criou */
    registro_origem_id: text("registro_origem_id"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_link__tipo_valores", sql`tipo IN ('pasta', 'design', 'documento', 'outro')`),
    check("ck_link__principal_booleano", sql`principal IN (0, 1)`),
    check("ck_link__exatamente_um_entre_contato_e_projeto_a_8", sql`(contato_id IS NULL) <> (projeto_id IS NULL)`),
    check("ck_link__origem_com_tabela_e_registro_juntos", sql`(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`),
    index("ix_link__contato_id").on(t.contato_id),
    index("ix_link__projeto_id").on(t.projeto_id),
  ],
);

/** Nota (registro): Anotação ou aprendizado, com um único dono. */
export const nota = sqliteTable(
  "nota",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Dono: um contato… */
    contato_id: text("contato_id").references((): AnySQLiteColumn => contato.id),
    /** …um projeto… */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** …um Modelo de Processo… */
    modelo_processo_id: text("modelo_processo_id").references((): AnySQLiteColumn => modelo_processo.id),
    /** …ou um processo aplicado */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** Aprendizado vira base de conhecimento */
    tipo: text("tipo", { enum: ["anotacao", "aprendizado"] }).notNull().default(sql`'anotacao'`),
    /** O conteúdo */
    texto: text("texto").notNull(),
    /** De onde saiu: tabela (por exemplo, uma reunião) */
    registro_origem_entidade: text("registro_origem_entidade", { enum: NOMES_TABELAS }),
    /** De onde saiu */
    registro_origem_id: text("registro_origem_id"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_nota__tipo_valores", sql`tipo IN ('anotacao', 'aprendizado')`),
    check("ck_nota__origem_com_tabela_e_registro_juntos", sql`(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`),
    check("ck_nota__exatamente_um_dono_a_8", sql`(CASE WHEN contato_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN projeto_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN modelo_processo_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN processo_id IS NULL THEN 0 ELSE 1 END) = 1`),
    index("ix_nota__contato_id").on(t.contato_id),
    index("ix_nota__projeto_id").on(t.projeto_id),
    index("ix_nota__modelo_processo_id").on(t.modelo_processo_id),
    index("ix_nota__processo_id").on(t.processo_id),
  ],
);

/** Entregável (registro): A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva. */
export const entregavel = sqliteTable(
  "entregavel",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Cliente ou empresa */
    dono_id: text("dono_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** Projeto, se houver */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** Área, quando o dono é a empresa */
    area_id: text("area_id").references((): AnySQLiteColumn => area_interna.id),
    /** Marca */
    marca_id: text("marca_id").references((): AnySQLiteColumn => marca.id),
    /** Serviço */
    servico_id: text("servico_id").references((): AnySQLiteColumn => servico.id),
    /** Tipo; opcional */
    tipo_entregavel_id: text("tipo_entregavel_id").references((): AnySQLiteColumn => tipo_entregavel.id),
    /** Título */
    titulo: text("titulo").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Situação */
    situacao: text("situacao", { enum: ["previsto", "em_producao", "pronto", "entregue", "cancelado"] }).notNull().default(sql`'previsto'`),
    /** Vazia e pronto = reserva */
    data_prevista: text("data_prevista"),
    /** Quando foi entregue */
    entregue_em: text("entregue_em"),
    /** Opcional: depois disso, a reserva vence */
    valido_ate: text("valido_ate"),
    /** Criado por uma rotina */
    ocorrencia_id: text("ocorrencia_id").references((): AnySQLiteColumn => ocorrencia.id),
    /** O processo que o produz */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** A tarefa de que é saída */
    tarefa_id: text("tarefa_id").references((): AnySQLiteColumn => tarefa.id),
    /** Onde é aprovado */
    ponto_id: text("ponto_id").references((): AnySQLiteColumn => ponto_ancoragem.id),
    /** Link do arquivo final */
    endereco: text("endereco"),
    /** Aparece na Área do cliente */
    visivel_ao_cliente: integer("visivel_ao_cliente", { mode: "boolean" }).notNull().default(sql`0`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_entregavel__situacao_valores", sql`situacao IN ('previsto', 'em_producao', 'pronto', 'entregue', 'cancelado')`),
    check("ck_entregavel__visivel_ao_cliente_booleano", sql`visivel_ao_cliente IN (0, 1)`),
    check("ck_entregavel__entregue_tem_data", sql`situacao <> 'entregue' OR entregue_em IS NOT NULL`),
    index("ix_entregavel__dono_id_data_prevista").on(t.dono_id, t.data_prevista),
    index("ix_entregavel__dono_id_entregue_em").on(t.dono_id, t.entregue_em),
    index("ix_entregavel__entregue_em").on(t.entregue_em),
    index("ix_entregavel__situacao_data_prevista").on(t.situacao, t.data_prevista),
    index("ix_entregavel__situacao_parcial").on(t.situacao).where(sql`situacao IN ('previsto', 'em_producao', 'pronto')`),
    index("ix_entregavel__projeto_id").on(t.projeto_id),
    index("ix_entregavel__area_id").on(t.area_id),
    index("ix_entregavel__marca_id").on(t.marca_id),
    index("ix_entregavel__servico_id").on(t.servico_id),
    index("ix_entregavel__tipo_entregavel_id").on(t.tipo_entregavel_id),
    index("ix_entregavel__ocorrencia_id").on(t.ocorrencia_id),
    index("ix_entregavel__processo_id").on(t.processo_id),
    index("ix_entregavel__tarefa_id").on(t.tarefa_id),
    index("ix_entregavel__ponto_id").on(t.ponto_id),
  ],
);

/** Tipo de entregável (registro): Cadastro livre: imagem, carrossel, vídeo, logo, site… */
export const tipo_entregavel = sqliteTable(
  "tipo_entregavel",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Serviço mais comum */
    servico_padrao_id: text("servico_padrao_id").references((): AnySQLiteColumn => servico.id),
    /** Desativado, sai das listas */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_tipo_entregavel__ativo_booleano", sql`ativo IN (0, 1)`),
    uniqueIndex("uq_tipo_entregavel__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_tipo_entregavel__servico_padrao_id").on(t.servico_padrao_id),
  ],
);

// ====================================================================================================
// Biblioteca: os moldes
// ====================================================================================================

/** Modelo de Tarefa (registro): A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088). */
export const modelo_tarefa = sqliteTable(
  "modelo_tarefa",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Arquivado não aparece para novos processos */
    situacao: text("situacao", { enum: ["ativo", "arquivado"] }).notNull().default(sql`'ativo'`),
    /** A versão atual: a única que vale para os processos novos (Q-088) */
    versao_atual: integer("versao_atual").notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_modelo_tarefa__situacao_valores", sql`situacao IN ('ativo', 'arquivado')`),
    uniqueIndex("uq_modelo_tarefa__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** Versão do Modelo de Tarefa (inclusao): Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088). */
export const versao_modelo_tarefa = sqliteTable(
  "versao_modelo_tarefa",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O modelo */
    modelo_id: text("modelo_id").notNull().references((): AnySQLiteColumn => modelo_tarefa.id),
    /** Número da versão */
    numero: integer("numero").notNull(),
    /** O que a tarefa entrega */
    objetivo: text("objetivo").notNull(),
    /** Entradas */
    entradas: text("entradas", { mode: "json" }).$type<EsquemasJson["EntradasTarefa"]>().notNull(),
    /** Saídas */
    saidas: text("saidas", { mode: "json" }).$type<EsquemasJson["SaidasTarefa"]>().notNull(),
    /** Passos */
    passos: text("passos", { mode: "json" }).$type<EsquemasJson["PassosTarefa"]>().notNull(),
    /** Critérios */
    criterios_qualidade: text("criterios_qualidade", { mode: "json" }).$type<EsquemasJson["Criterios"]>(),
    /** Dias */
    duracao_padrao: integer("duracao_padrao"),
    /** Modo ao aplicar (D-029) */
    modo_padrao: text("modo_padrao", { enum: ["manual", "ia"] }).notNull().default(sql`'manual'`),
    /** Pode ir para a fila do agente */
    apta_para_ia: integer("apta_para_ia", { mode: "boolean" }).notNull().default(sql`0`),
    /** Usa as Skills (D-032) */
    usa_skills: integer("usa_skills", { mode: "boolean" }).notNull().default(sql`1`),
    /** Mudanças ao concluir (D-024) */
    efeitos: text("efeitos", { mode: "json" }).$type<EsquemasJson["EfeitosTarefa"]>(),
    /** Sessão limpa ou continuação da tarefa anterior (D-051) */
    contexto_padrao: text("contexto_padrao", { enum: ["novo", "continua"] }).notNull().default(sql`'novo'`),
    /** O modelo de IA que executa; vazio = o padrão da ferramenta (D-051) */
    modelo_ia: text("modelo_ia"),
    /** Quantas vezes volta para a fila em modo IA depois de falhar (D-054) */
    tentativas_ia: integer("tentativas_ia").notNull().default(sql`1`),
    /** Quando foi publicada */
    publicada_em: text("publicada_em").notNull(),
    /** O que mudou */
    nota_mudanca: text("nota_mudanca"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_versao_modelo_tarefa__entradas_json", sql`json_valid(entradas)`),
    check("ck_versao_modelo_tarefa__saidas_json", sql`json_valid(saidas)`),
    check("ck_versao_modelo_tarefa__passos_json", sql`json_valid(passos)`),
    check("ck_versao_modelo_tarefa__criterios_qualidade_json", sql`json_valid(criterios_qualidade)`),
    check("ck_versao_modelo_tarefa__modo_padrao_valores", sql`modo_padrao IN ('manual', 'ia')`),
    check("ck_versao_modelo_tarefa__apta_para_ia_booleano", sql`apta_para_ia IN (0, 1)`),
    check("ck_versao_modelo_tarefa__usa_skills_booleano", sql`usa_skills IN (0, 1)`),
    check("ck_versao_modelo_tarefa__efeitos_json", sql`json_valid(efeitos)`),
    check("ck_versao_modelo_tarefa__contexto_padrao_valores", sql`contexto_padrao IN ('novo', 'continua')`),
    check("ck_versao_modelo_tarefa__pelo_menos_uma_tentativa", sql`tentativas_ia >= 1`),
    uniqueIndex("uq_versao_modelo_tarefa__modelo_id_numero").on(t.modelo_id, t.numero),
  ],
);

/** Modelo de Processo (registro): A identidade de um molde de processo. */
export const modelo_processo = sqliteTable(
  "modelo_processo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Situação */
    situacao: text("situacao", { enum: ["ativo", "arquivado"] }).notNull().default(sql`'ativo'`),
    /** A versão atual: a única usada ao aplicar (Q-088) */
    versao_atual: integer("versao_atual").notNull().default(sql`1`),
    /** O setor a que o processo pertence (D-058) */
    area_id: text("area_id").references((): AnySQLiteColumn => area_interna.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_modelo_processo__situacao_valores", sql`situacao IN ('ativo', 'arquivado')`),
    uniqueIndex("uq_modelo_processo__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_modelo_processo__area_id").on(t.area_id),
  ],
);

/** Versão do Modelo de Processo (inclusao): Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088). */
export const versao_modelo_processo = sqliteTable(
  "versao_modelo_processo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O modelo */
    modelo_id: text("modelo_id").notNull().references((): AnySQLiteColumn => modelo_processo.id),
    /** Número da versão */
    numero: integer("numero").notNull(),
    /** Parâmetros */
    parametros: text("parametros", { mode: "json" }).$type<EsquemasJson["ParametrosProcesso"]>(),
    /** Tarefas, ligações, pontos e testes (D-042) */
    sequencia: text("sequencia", { mode: "json" }).$type<EsquemasJson["SequenciaProcesso"]>().notNull(),
    /** Empresa; vazio = escolher ao aplicar (D-037) */
    dono_padrao: text("dono_padrao", { enum: ["empresa"] }),
    /** Área padrão */
    area_padrao_id: text("area_padrao_id").references((): AnySQLiteColumn => area_interna.id),
    /** Âncora, direção e tipo de prazo padrão (D-033) */
    agendamento_padrao: text("agendamento_padrao", { mode: "json" }).$type<EsquemasJson["AgendamentoPadrao"]>(),
    /** Os processos que nascem ligados a este (D-049) */
    processos_ligados: text("processos_ligados", { mode: "json" }).$type<EsquemasJson["ProcessosLigados"]>(),
    /** Quando foi publicada */
    publicada_em: text("publicada_em").notNull(),
    /** O que mudou */
    nota_mudanca: text("nota_mudanca"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_versao_modelo_processo__parametros_json", sql`json_valid(parametros)`),
    check("ck_versao_modelo_processo__sequencia_json", sql`json_valid(sequencia)`),
    check("ck_versao_modelo_processo__dono_padrao_valores", sql`dono_padrao IN ('empresa')`),
    check("ck_versao_modelo_processo__agendamento_padrao_json", sql`json_valid(agendamento_padrao)`),
    check("ck_versao_modelo_processo__processos_ligados_json", sql`json_valid(processos_ligados)`),
    uniqueIndex("uq_versao_modelo_processo__modelo_id_numero").on(t.modelo_id, t.numero),
    index("ix_versao_modelo_processo__area_padrao_id").on(t.area_padrao_id),
  ],
);

/** ligação (ligacao): Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para "que processos usam esta tarefa". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088). */
export const versao_processo_sequencia = sqliteTable(
  "versao_processo_sequencia",
  {
    /** A versão do processo */
    versao_modelo_processo_id: text("versao_modelo_processo_id").notNull().references((): AnySQLiteColumn => versao_modelo_processo.id),
    /** Posição */
    ordem: integer("ordem").notNull(),
    /** Tarefa ou ponto de ancoragem */
    tipo: text("tipo", { enum: ["tarefa", "ponto"] }).notNull(),
    /** t1, pA… */
    apelido: text("apelido").notNull(),
    /** Na tarefa: o Modelo de Tarefa (na versão atual, Q-088) */
    modelo_tarefa_id: text("modelo_tarefa_id").references((): AnySQLiteColumn => modelo_tarefa.id),
  },
  (t) => [
    primaryKey({ name: "pk_versao_processo_sequencia", columns: [t.versao_modelo_processo_id, t.ordem] }),
    check("ck_versao_processo_sequencia__tipo_valores", sql`tipo IN ('tarefa', 'ponto')`),
    check("ck_versao_processo_sequencia__tarefa_aponta_para_o_mo_8f0f63", sql`(tipo = 'tarefa') = (modelo_tarefa_id IS NOT NULL)`),
    uniqueIndex("uq_versao_processo_sequencia__versao_modelo_processo__583e80").on(t.versao_modelo_processo_id, t.apelido),
    index("ix_versao_processo_sequencia__modelo_tarefa_id").on(t.modelo_tarefa_id),
  ],
);

/** ligação (ligacao): As Skills que cada versão de tarefa usa. */
export const versao_tarefa_skill = sqliteTable(
  "versao_tarefa_skill",
  {
    /** A versão da tarefa */
    versao_modelo_tarefa_id: text("versao_modelo_tarefa_id").notNull().references((): AnySQLiteColumn => versao_modelo_tarefa.id),
    /** A Skill */
    skill_id: text("skill_id").notNull().references((): AnySQLiteColumn => skill.id),
  },
  (t) => [
    primaryKey({ name: "pk_versao_tarefa_skill", columns: [t.versao_modelo_tarefa_id, t.skill_id] }),
    index("ix_versao_tarefa_skill__skill_id").on(t.skill_id),
  ],
);

/** ligação (ligacao): As ferramentas que os passos de cada versão de tarefa usam. */
export const versao_tarefa_ferramenta = sqliteTable(
  "versao_tarefa_ferramenta",
  {
    /** A versão da tarefa */
    versao_modelo_tarefa_id: text("versao_modelo_tarefa_id").notNull().references((): AnySQLiteColumn => versao_modelo_tarefa.id),
    /** A ferramenta */
    ferramenta_id: text("ferramenta_id").notNull().references((): AnySQLiteColumn => ferramenta.id),
  },
  (t) => [
    primaryKey({ name: "pk_versao_tarefa_ferramenta", columns: [t.versao_modelo_tarefa_id, t.ferramenta_id] }),
    index("ix_versao_tarefa_ferramenta__ferramenta_id").on(t.ferramenta_id),
  ],
);

/** ligação (ligacao): As fontes de dados que cada versão de processo referencia. */
export const versao_processo_fonte = sqliteTable(
  "versao_processo_fonte",
  {
    /** A versão do processo */
    versao_modelo_processo_id: text("versao_modelo_processo_id").notNull().references((): AnySQLiteColumn => versao_modelo_processo.id),
    /** A fonte */
    fonte_dados_id: text("fonte_dados_id").notNull().references((): AnySQLiteColumn => fonte_dados.id),
  },
  (t) => [
    primaryKey({ name: "pk_versao_processo_fonte", columns: [t.versao_modelo_processo_id, t.fonte_dados_id] }),
    index("ix_versao_processo_fonte__fonte_dados_id").on(t.fonte_dados_id),
  ],
);

/** Skill (registro): Pasta com SKILL.md no repositório, cadastrada no sistema (D-032). */
export const skill = sqliteTable(
  "skill",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Para que serve */
    descricao: text("descricao"),
    /** Caminho no repositório */
    caminho_repositorio: text("caminho_repositorio").notNull(),
    /** Cópia do SKILL.md publicado */
    conteudo_publicado: text("conteudo_publicado"),
    /** Commit da cópia */
    versao_commit: text("versao_commit"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    uniqueIndex("uq_skill__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    uniqueIndex("uq_skill__caminho_repositorio").on(t.caminho_repositorio).where(sql`excluido_em IS NULL`),
  ],
);

/** Ferramenta (registro): O catálogo de ferramentas dos passos (D-019). */
export const ferramenta = sqliteTable(
  "ferramenta",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Design, texto, imagem, vídeo… */
    tipo: text("tipo"),
    /** Endereço */
    link: text("link"),
    /** Conector MCP, se houver */
    conector: text("conector"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    uniqueIndex("uq_ferramenta__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** Fonte de dados (registro): O catálogo do que os processos referenciam com {{fonte.caminho}}. */
export const fonte_dados = sqliteTable(
  "fonte_dados",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** contato, marca, projeto, entregavel… */
    chave: text("chave").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Caminhos que sabe resolver */
    caminhos: text("caminhos", { mode: "json" }).$type<EsquemasJson["CaminhosFonte"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_fonte_dados__caminhos_json", sql`json_valid(caminhos)`),
    uniqueIndex("uq_fonte_dados__chave").on(t.chave).where(sql`excluido_em IS NULL`),
  ],
);

/** Área interna (registro): Os setores da empresa, que ela mesma cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing). Cada setor carrega o seu conjunto de processos, internos e de clientes (D-058). */
export const area_interna = sqliteTable(
  "area_interna",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Desativada, sai das listas */
    ativa: integer("ativa", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_area_interna__ativa_booleano", sql`ativa IN (0, 1)`),
    uniqueIndex("uq_area_interna__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** Gatilho por evento (registro): A regra "quando acontecer X, aplique o processo Y" (D-024). */
export const gatilho_evento = sqliteTable(
  "gatilho_evento",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O evento ouvido */
    tipo_evento: text("tipo_evento", { enum: ["tarefa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "proposta_aceita", "pagamento_confirmado", "entregavel_ganhou_data", "contrato_perto_do_fim", "medicao_pronta_para_fechar", "testes_esgotados", "processo_iniciado", "processo_concluido", "tarefa_falhou", "registro_criado", "registro_alterado"] }).notNull(),
    /** Condições */
    filtro: text("filtro", { mode: "json" }).$type<EsquemasJson["FiltroGatilho"]>(),
    /** O processo aplicado */
    modelo_processo_id: text("modelo_processo_id").notNull().references((): AnySQLiteColumn => modelo_processo.id),
    /** Dono, projeto, parâmetros e âncora */
    preenchimento: text("preenchimento", { mode: "json" }).$type<EsquemasJson["PreenchimentoGatilho"]>().notNull(),
    /** Desligado, não dispara */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_gatilho_evento__filtro_json", sql`json_valid(filtro)`),
    check("ck_gatilho_evento__preenchimento_json", sql`json_valid(preenchimento)`),
    check("ck_gatilho_evento__ativo_booleano", sql`ativo IN (0, 1)`),
    index("ix_gatilho_evento__tipo_evento_ativo").on(t.tipo_evento, t.ativo),
    index("ix_gatilho_evento__modelo_processo_id").on(t.modelo_processo_id),
  ],
);

// ====================================================================================================
// Execução: os processos em uso
// ====================================================================================================

/** Processo aplicado (registro): A cópia de uma versão de um Modelo de Processo, em uso, com um dono. */
export const processo_aplicado = sqliteTable(
  "processo_aplicado",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A versão exata */
    versao_modelo_id: text("versao_modelo_id").notNull().references((): AnySQLiteColumn => versao_modelo_processo.id),
    /** Cópia congelada da sequência */
    snapshot: text("snapshot", { mode: "json" }).$type<EsquemasJson["SnapshotProcesso"]>().notNull(),
    /** Cliente ou empresa (D-037) */
    dono_id: text("dono_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** Projeto, se houver */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** Obrigatória quando o dono é a empresa */
    area_id: text("area_id").references((): AnySQLiteColumn => area_interna.id),
    /** Valores dos parâmetros */
    parametros: text("parametros", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** Situação (§6) */
    estado: text("estado", { enum: ["planejado", "em_andamento", "concluido", "dispensado"] }).notNull().default(sql`'planejado'`),
    /** Por que foi dispensado (só você dispensa, D-037) */
    motivo_dispensa: text("motivo_dispensa"),
    /** Âncora (D-033, A-4) */
    ancora: text("ancora", { enum: ["inicio", "entrega", "nenhuma"] }).notNull(),
    /** De onde vem a data; ligacao = de outro processo, mais a folga (D-049) */
    origem_ancora: text("origem_ancora", { enum: ["manual", "evento", "recorrencia", "registro", "ligacao"] }),
    /** Para a frente ou para trás */
    direcao: text("direcao", { enum: ["para_frente", "para_tras"] }),
    /** Ordena a fila e os atrasos (A-4) */
    tipo_prazo: text("tipo_prazo", { enum: ["rigido", "flexivel"] }).notNull(),
    /** A data de referência */
    data_ancora: text("data_ancora"),
    /** Início */
    inicio: text("inicio"),
    /** Prazo final */
    prazo_final: text("prazo_final"),
    /** Prioridade no backlog */
    prioridade: integer("prioridade"),
    /** Data-meta opcional no backlog */
    data_meta: text("data_meta"),
    /** Como nasceu */
    origem: text("origem", { enum: ["manual", "rotina", "gatilho", "efeito_de_tarefa", "sugestao", "ligacao"] }).notNull().default(sql`'manual'`),
    /** O gatilho */
    gatilho_id: text("gatilho_id").references((): AnySQLiteColumn => gatilho_evento.id),
    /** O evento que disparou (A-2) */
    evento_origem_id: text("evento_origem_id").references((): AnySQLiteColumn => evento_sistema.id),
    /** A tarefa cujo efeito o criou */
    tarefa_origem_id: text("tarefa_origem_id").references((): AnySQLiteColumn => tarefa.id),
    /** O registro que o ancora: tabela */
    registro_origem_entidade: text("registro_origem_entidade", { enum: NOMES_TABELAS }),
    /** O registro que o ancora (ex.: o entregável) */
    registro_origem_id: text("registro_origem_id"),
    /** A ligação que o criou (D-049) */
    ligacao_origem_id: text("ligacao_origem_id").references((): AnySQLiteColumn => ligacao_processo.id),
    /** Camada rasa: 0 = trabalho; sobe 1 quando nasce de efeito ou ligação de outro processo (D-048) */
    nivel: integer("nivel").notNull().default(sql`0`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_processo_aplicado__snapshot_json", sql`json_valid(snapshot)`),
    check("ck_processo_aplicado__parametros_json", sql`json_valid(parametros)`),
    check("ck_processo_aplicado__estado_valores", sql`estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')`),
    check("ck_processo_aplicado__ancora_valores", sql`ancora IN ('inicio', 'entrega', 'nenhuma')`),
    check("ck_processo_aplicado__origem_ancora_valores", sql`origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'ligacao')`),
    check("ck_processo_aplicado__direcao_valores", sql`direcao IN ('para_frente', 'para_tras')`),
    check("ck_processo_aplicado__tipo_prazo_valores", sql`tipo_prazo IN ('rigido', 'flexivel')`),
    check("ck_processo_aplicado__origem_valores", sql`origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_tarefa', 'sugestao', 'ligacao')`),
    check("ck_processo_aplicado__dispensado_tem_motivo", sql`estado <> 'dispensado' OR motivo_dispensa IS NOT NULL`),
    check("ck_processo_aplicado__ligacao_diz_qual_ligacao_e_so_e_bfc1b4", sql`(origem = 'ligacao') = (ligacao_origem_id IS NOT NULL)`),
    check("ck_processo_aplicado__nivel_nao_negativo", sql`nivel >= 0`),
    check("ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb", sql`(ancora = 'nenhuma') = (direcao IS NULL)`),
    check("ck_processo_aplicado__gatilho_diz_qual_evento", sql`origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)`),
    check("ck_processo_aplicado__efeito_de_tarefa_diz_qual_tarefa", sql`origem <> 'efeito_de_tarefa' OR tarefa_origem_id IS NOT NULL`),
    uniqueIndex("uq_processo_aplicado__gatilho_id_evento_origem_id").on(t.gatilho_id, t.evento_origem_id).where(sql`excluido_em IS NULL AND evento_origem_id IS NOT NULL`),
    index("ix_processo_aplicado__dono_id_estado").on(t.dono_id, t.estado),
    index("ix_processo_aplicado__estado_tipo_prazo_prazo_final").on(t.estado, t.tipo_prazo, t.prazo_final),
    index("ix_processo_aplicado__ancora_estado_prioridade").on(t.ancora, t.estado, t.prioridade),
    index("ix_processo_aplicado__registro_origem_entidade_regist_815858").on(t.registro_origem_entidade, t.registro_origem_id),
    index("ix_processo_aplicado__versao_modelo_id").on(t.versao_modelo_id),
    index("ix_processo_aplicado__projeto_id").on(t.projeto_id),
    index("ix_processo_aplicado__area_id").on(t.area_id),
    index("ix_processo_aplicado__gatilho_id").on(t.gatilho_id),
    index("ix_processo_aplicado__evento_origem_id").on(t.evento_origem_id),
    index("ix_processo_aplicado__tarefa_origem_id").on(t.tarefa_origem_id),
    index("ix_processo_aplicado__ligacao_origem_id").on(t.ligacao_origem_id),
  ],
);

/** Ajuste (inclusao): Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste. */
export const ajuste = sqliteTable(
  "ajuste",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo */
    processo_id: text("processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** O que muda */
    operacao: text("operacao", { enum: ["adicionar", "remover", "alterar_prazo", "alterar_tipo_prazo", "alterar_modo", "desativar_skills", "liberar_ponto", "alterar_testes", "alterar_contexto", "alterar_modelo_ia", "alterar_tentativas_ia", "ligar_processo"] }).notNull(),
    /** Apelido da tarefa ou do ponto, ou "processo" */
    alvo: text("alvo").notNull(),
    /** O novo valor */
    valor: text("valor", { mode: "json" }).$type<EsquemasJson["ValorAjuste"]>(),
    /** Por quê */
    justificativa: text("justificativa").notNull(),
    /** Como entrou */
    por_onde: text("por_onde", { enum: ["editor", "texto", "json", "sugestao"] }).notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_ajuste__operacao_valores", sql`operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_modo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_modelo_ia', 'alterar_tentativas_ia', 'ligar_processo')`),
    check("ck_ajuste__valor_json", sql`json_valid(valor)`),
    check("ck_ajuste__por_onde_valores", sql`por_onde IN ('editor', 'texto', 'json', 'sugestao')`),
    index("ix_ajuste__processo_id_criado_em").on(t.processo_id, t.criado_em),
  ],
);

/** Tarefa (registro): Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo). */
export const tarefa = sqliteTable(
  "tarefa",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo; vazio na avulsa */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** Na avulsa: o dono */
    dono_id: text("dono_id").references((): AnySQLiteColumn => contato.id),
    /** Projeto */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação) */
    registro_origem_entidade: text("registro_origem_entidade", { enum: NOMES_TABELAS }),
    /** De onde veio a avulsa */
    registro_origem_id: text("registro_origem_id"),
    /** Setor (avulsa da empresa) */
    area_id: text("area_id").references((): AnySQLiteColumn => area_interna.id),
    /** O molde */
    versao_modelo_id: text("versao_modelo_id").notNull().references((): AnySQLiteColumn => versao_modelo_tarefa.id),
    /** No processo: t1, t2… */
    apelido: text("apelido"),
    /** No processo: a ordem */
    posicao: integer("posicao"),
    /** Situação (§6) */
    estado: text("estado", { enum: ["bloqueada", "pronta", "aguardando_entrada", "em_andamento", "concluida", "concluida_por_ia", "dispensada"] }).notNull().default(sql`'bloqueada'`),
    /** Quem executa (D-029) */
    modo: text("modo", { enum: ["manual", "ia"] }).notNull().default(sql`'manual'`),
    /** Prazo */
    prazo: text("prazo"),
    /** Quando precisa começar */
    inicio_previsto: text("inicio_previsto"),
    /** Prioridade */
    prioridade: integer("prioridade"),
    /** Responsável */
    responsavel_id: text("responsavel_id").references((): AnySQLiteColumn => ator.id),
    /** Minutos */
    estimativa: integer("estimativa"),
    /** Entradas já resolvidas */
    entradas_resolvidas: text("entradas_resolvidas", { mode: "json" }).$type<EsquemasJson["ValoresEntradas"]>(),
    /** Saídas */
    saidas: text("saidas", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>(),
    /** O que falta (aguardando_entrada) */
    entrada_faltando: text("entrada_faltando", { mode: "json" }).$type<EsquemasJson["EntradaFaltando"]>(),
    /** Quem reservou (fila do agente) */
    reservada_por_id: text("reservada_por_id").references((): AnySQLiteColumn => ator.id),
    /** Até quando vale a reserva */
    reservada_ate: text("reservada_ate"),
    /** Usa as Skills (D-032) */
    usa_skills: integer("usa_skills", { mode: "boolean" }).notNull().default(sql`1`),
    /** O contexto efetivo; vazio = novo, sem tarefas incluídas (D-051) */
    contexto: text("contexto", { mode: "json" }).$type<EsquemasJson["ContextoTarefa"]>(),
    /** O modelo de IA efetivo; vazio = o padrão da ferramenta (D-051) */
    modelo_ia: text("modelo_ia"),
    /** Quantas vezes volta para a fila em modo IA depois de falhar (D-054) */
    tentativas_ia: integer("tentativas_ia").notNull().default(sql`1`),
    /** Quantas falhas da IA já houve */
    tentativas_ia_usadas: integer("tentativas_ia_usadas").notNull().default(sql`0`),
    /** Última falha da IA */
    motivo_falha: text("motivo_falha"),
    /** Quando um teste do ponto a devolveu (D-042) */
    motivo_reabertura: text("motivo_reabertura"),
    /** Por que foi dispensada (só você dispensa, D-037) */
    motivo_dispensa: text("motivo_dispensa"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_tarefa__estado_valores", sql`estado IN ('bloqueada', 'pronta', 'aguardando_entrada', 'em_andamento', 'concluida', 'concluida_por_ia', 'dispensada')`),
    check("ck_tarefa__modo_valores", sql`modo IN ('manual', 'ia')`),
    check("ck_tarefa__entradas_resolvidas_json", sql`json_valid(entradas_resolvidas)`),
    check("ck_tarefa__saidas_json", sql`json_valid(saidas)`),
    check("ck_tarefa__entrada_faltando_json", sql`json_valid(entrada_faltando)`),
    check("ck_tarefa__usa_skills_booleano", sql`usa_skills IN (0, 1)`),
    check("ck_tarefa__contexto_json", sql`json_valid(contexto)`),
    check("ck_tarefa__dentro_de_um_processo_ou_avulsa_com_dono_a_8_r09", sql`processo_id IS NOT NULL OR dono_id IS NOT NULL`),
    check("ck_tarefa__no_processo_tem_apelido_e_posicao", sql`processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)`),
    check("ck_tarefa__reserva_tem_quem_e_ate_quando", sql`(reservada_por_id IS NULL) = (reservada_ate IS NULL)`),
    check("ck_tarefa__dispensada_tem_motivo", sql`estado <> 'dispensada' OR motivo_dispensa IS NOT NULL`),
    check("ck_tarefa__aguardando_entrada_diz_o_que_falta", sql`estado <> 'aguardando_entrada' OR entrada_faltando IS NOT NULL`),
    check("ck_tarefa__pelo_menos_uma_tentativa", sql`tentativas_ia >= 1`),
    check("ck_tarefa__tentativas_usadas_nao_negativas", sql`tentativas_ia_usadas >= 0`),
    check("ck_tarefa__origem_com_tabela_e_registro_juntos", sql`(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`),
    uniqueIndex("uq_tarefa__processo_id_apelido").on(t.processo_id, t.apelido).where(sql`excluido_em IS NULL AND processo_id IS NOT NULL`),
    index("ix_tarefa__estado_modo_prioridade_prazo").on(t.estado, t.modo, t.prioridade, t.prazo),
    index("ix_tarefa__processo_id_posicao").on(t.processo_id, t.posicao),
    index("ix_tarefa__estado_prazo").on(t.estado, t.prazo),
    index("ix_tarefa__dono_id_estado").on(t.dono_id, t.estado),
    index("ix_tarefa__projeto_id").on(t.projeto_id),
    index("ix_tarefa__area_id").on(t.area_id),
    index("ix_tarefa__versao_modelo_id").on(t.versao_modelo_id),
    index("ix_tarefa__responsavel_id").on(t.responsavel_id),
    index("ix_tarefa__reservada_por_id").on(t.reservada_por_id),
  ],
);

/** Ponto de ancoragem (registro): O ponto de controle em uso, que trava o trecho seguinte. */
export const ponto_ancoragem = sqliteTable(
  "ponto_ancoragem",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo */
    processo_id: text("processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** Copiado do molde (A-6) */
    nome: text("nome").notNull(),
    /** pA, pB… */
    apelido: text("apelido").notNull(),
    /** A ordem no processo */
    posicao: integer("posicao").notNull(),
    /** Situação (§6, D-042) */
    estado: text("estado", { enum: ["inativo", "aguardando_validacao", "aprovado", "reprovado", "liberado_forcado", "parado"] }).notNull().default(sql`'inativo'`),
    /** Tarefas críticas do trecho */
    foco: text("foco", { mode: "json" }).$type<EsquemasJson["ListaApelidos"]>(),
    /** Prazo para você validar */
    prazo_validacao: text("prazo_validacao"),
    /** Só as suas reprovações */
    tentativas: integer("tentativas").notNull().default(sql`0`),
    /** Última reprovação */
    motivo_reprovacao: text("motivo_reprovacao"),
    /** Por hook; vazio se o ponto não tem testes */
    acompanhamento_testes: text("acompanhamento_testes", { mode: "json" }).$type<EsquemasJson["AcompanhamentoTestes"]>(),
    /** O que o agente juntou para você decidir (D-053) */
    preparo: text("preparo", { mode: "json" }).$type<EsquemasJson["PreparoPonto"]>(),
    /** Quando o preparo foi gravado */
    preparado_em: text("preparado_em"),
    /** Você ou, num ponto com testes configurados, o sistema */
    liberado_por_id: text("liberado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Quando foi liberado */
    liberado_em: text("liberado_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_ponto_ancoragem__estado_valores", sql`estado IN ('inativo', 'aguardando_validacao', 'aprovado', 'reprovado', 'liberado_forcado', 'parado')`),
    check("ck_ponto_ancoragem__foco_json", sql`json_valid(foco)`),
    check("ck_ponto_ancoragem__acompanhamento_testes_json", sql`json_valid(acompanhamento_testes)`),
    check("ck_ponto_ancoragem__preparo_json", sql`json_valid(preparo)`),
    check("ck_ponto_ancoragem__liberado_diz_quem_e_quando", sql`estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)`),
    check("ck_ponto_ancoragem__tentativas_nao_negativas", sql`tentativas >= 0`),
    check("ck_ponto_ancoragem__preparo_tem_a_data", sql`(preparo IS NULL) = (preparado_em IS NULL)`),
    uniqueIndex("uq_ponto_ancoragem__processo_id_apelido").on(t.processo_id, t.apelido).where(sql`excluido_em IS NULL`),
    index("ix_ponto_ancoragem__estado_prazo_validacao").on(t.estado, t.prazo_validacao),
    index("ix_ponto_ancoragem__processo_id_posicao").on(t.processo_id, t.posicao),
    index("ix_ponto_ancoragem__liberado_por_id").on(t.liberado_por_id),
  ],
);

/** Item de validação (registro): Cada conferência dentro do ponto. */
export const item_validacao = sqliteTable(
  "item_validacao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O ponto */
    ponto_id: text("ponto_id").notNull().references((): AnySQLiteColumn => ponto_ancoragem.id),
    /** O que conferir */
    texto: text("texto").notNull(),
    /** O cliente entra pela Área do cliente (D-034) */
    origem: text("origem", { enum: ["usuario", "cliente"] }).notNull().default(sql`'usuario'`),
    /** Vazio = ainda não decidido */
    cumprido: integer("cumprido", { mode: "boolean" }),
    /** Quem decidiu */
    decidido_por_id: text("decidido_por_id").references((): AnySQLiteColumn => ator.id),
    /** Quando */
    decidido_em: text("decidido_em"),
    /** Comentário */
    comentario: text("comentario"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_item_validacao__origem_valores", sql`origem IN ('usuario', 'cliente')`),
    check("ck_item_validacao__cumprido_booleano", sql`cumprido IN (0, 1)`),
    check("ck_item_validacao__decidido_diz_quem_e_quando", sql`cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL)`),
    index("ix_item_validacao__ponto_id").on(t.ponto_id),
    index("ix_item_validacao__decidido_por_id").on(t.decidido_por_id),
  ],
);

/** Execução (registro): Cada vez que alguém trabalha numa tarefa, você ou o agente. */
export const execucao = sqliteTable(
  "execucao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A tarefa */
    tarefa_id: text("tarefa_id").notNull().references((): AnySQLiteColumn => tarefa.id),
    /** Quem executou */
    ator_id: text("ator_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** A sessão do agente */
    sessao_id: text("sessao_id").references((): AnySQLiteColumn => sessao_agente.id),
    /** Início */
    inicio: text("inicio").notNull(),
    /** Fim */
    fim: text("fim"),
    /** Vazio enquanto em curso */
    resultado: text("resultado", { enum: ["entregue", "falhou", "interrompida"] }),
    /** Entradas usadas */
    entradas_usadas: text("entradas_usadas", { mode: "json" }).$type<EsquemasJson["ValoresEntradas"]>(),
    /** Saídas */
    saidas: text("saidas", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>(),
    /** Só quando foi o agente: a ferramenta de IA (D-051, D-058) */
    ferramenta: text("ferramenta"),
    /** O modelo de IA usado, como a ferramenta informou (D-051) */
    modelo: text("modelo"),
    /** O que a ferramenta informou de uso; opcional (D-051) */
    consumo: text("consumo", { mode: "json" }).$type<EsquemasJson["ConsumoExecucao"]>(),
    /** Ferramenta do passo e prompt usados */
    ferramenta_e_prompt: text("ferramenta_e_prompt", { mode: "json" }).$type<EsquemasJson["FerramentaPrompt"]>(),
    /** Por que falhou */
    motivo_falha: text("motivo_falha"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_execucao__resultado_valores", sql`resultado IN ('entregue', 'falhou', 'interrompida')`),
    check("ck_execucao__entradas_usadas_json", sql`json_valid(entradas_usadas)`),
    check("ck_execucao__saidas_json", sql`json_valid(saidas)`),
    check("ck_execucao__consumo_json", sql`json_valid(consumo)`),
    check("ck_execucao__ferramenta_e_prompt_json", sql`json_valid(ferramenta_e_prompt)`),
    check("ck_execucao__terminada_tem_fim", sql`resultado IS NULL OR fim IS NOT NULL`),
    check("ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta", sql`sessao_id IS NULL OR ferramenta IS NOT NULL`),
    check("ck_execucao__falha_tem_motivo", sql`resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL`),
    index("ix_execucao__tarefa_id_inicio").on(t.tarefa_id, t.inicio),
    index("ix_execucao__resultado_inicio").on(t.resultado, t.inicio),
    index("ix_execucao__ator_id").on(t.ator_id),
    index("ix_execucao__sessao_id").on(t.sessao_id),
  ],
);

/** Resultado de teste (inclusao): Cada vez que um hook de um ponto roda (D-042). */
export const resultado_teste = sqliteTable(
  "resultado_teste",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O ponto */
    ponto_id: text("ponto_id").notNull().references((): AnySQLiteColumn => ponto_ancoragem.id),
    /** Nome do hook */
    hook: text("hook").notNull(),
    /** Número da tentativa */
    tentativa: integer("tentativa").notNull(),
    /** Passou */
    passou: integer("passou", { mode: "boolean" }).notNull(),
    /** O que falhou */
    motivo: text("motivo"),
    /** As tarefas que voltaram */
    tarefas_devolvidas: text("tarefas_devolvidas", { mode: "json" }).$type<EsquemasJson["ListaApelidos"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_resultado_teste__passou_booleano", sql`passou IN (0, 1)`),
    check("ck_resultado_teste__tarefas_devolvidas_json", sql`json_valid(tarefas_devolvidas)`),
    check("ck_resultado_teste__falha_tem_motivo", sql`passou OR motivo IS NOT NULL`),
    index("ix_resultado_teste__ponto_id_criado_em").on(t.ponto_id, t.criado_em),
  ],
);

/** Sessão do agente (registro): Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude). */
export const sessao_agente = sqliteTable(
  "sessao_agente",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O agente */
    ator_id: text("ator_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** A ferramenta de IA da sessão (D-057, D-058) */
    ferramenta: text("ferramenta").notNull(),
    /** O que acordou a sessão: um aviso do sistema, uma mensagem sua pelo celular, um botão da tela ou uma rotina no horário. Sempre o agente da ferramenta preferida (D-057, D-058) */
    acionada_por: text("acionada_por", { enum: ["aviso", "mensagem", "botao", "rotina"] }).notNull(),
    /** Início */
    inicio: text("inicio").notNull(),
    /** Fim */
    fim: text("fim"),
    /** Quantas tarefas */
    tarefas_feitas: integer("tarefas_feitas").notNull().default(sql`0`),
    /** Por que parou */
    motivo_parada: text("motivo_parada"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_sessao_agente__acionada_por_valores", sql`acionada_por IN ('aviso', 'mensagem', 'botao', 'rotina')`),
    index("ix_sessao_agente__inicio").on(t.inicio),
    index("ix_sessao_agente__ator_id").on(t.ator_id),
  ],
);

/** Ligação entre processos (registro): A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049). */
export const ligacao_processo = sqliteTable(
  "ligacao_processo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo A */
    processo_anterior_id: text("processo_anterior_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** O processo B */
    processo_seguinte_id: text("processo_seguinte_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** término→início, início→início, término→término ou início→término */
    tipo: text("tipo", { enum: ["termino_inicio", "inicio_inicio", "termino_termino", "inicio_termino"] }).notNull(),
    /** Folga em dias; pode ser negativa */
    folga_dias: integer("folga_dias").notNull().default(sql`0`),
    /** De onde veio a ligação */
    origem: text("origem", { enum: ["modelo", "ajuste", "sugestao"] }).notNull(),
    /** Quando a condição se cumpriu */
    cumprida_em: text("cumprida_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_ligacao_processo__tipo_valores", sql`tipo IN ('termino_inicio', 'inicio_inicio', 'termino_termino', 'inicio_termino')`),
    check("ck_ligacao_processo__origem_valores", sql`origem IN ('modelo', 'ajuste', 'sugestao')`),
    check("ck_ligacao_processo__um_processo_nao_se_liga_a_ele_mesmo", sql`processo_anterior_id <> processo_seguinte_id`),
    uniqueIndex("uq_ligacao_processo__processo_anterior_id_processo_se_a60763").on(t.processo_anterior_id, t.processo_seguinte_id, t.tipo).where(sql`excluido_em IS NULL`),
    index("ix_ligacao_processo__processo_seguinte_id").on(t.processo_seguinte_id),
    index("ix_ligacao_processo__tipo_processo_anterior_id_parcial").on(t.tipo, t.processo_anterior_id).where(sql`cumprida_em IS NULL`),
    index("ix_ligacao_processo__processo_anterior_id").on(t.processo_anterior_id),
  ],
);

// ====================================================================================================
// Agenda
// ====================================================================================================

/** Rotina (registro): O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período. */
export const rotina = sqliteTable(
  "rotina",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Ou um processo… */
    modelo_processo_id: text("modelo_processo_id").references((): AnySQLiteColumn => modelo_processo.id),
    /** …ou uma tarefa */
    modelo_tarefa_id: text("modelo_tarefa_id").references((): AnySQLiteColumn => modelo_tarefa.id),
    /** Dono */
    dono_id: text("dono_id").notNull().references((): AnySQLiteColumn => contato.id),
    /** Projeto */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** Setor (dono empresa) */
    area_id: text("area_id").references((): AnySQLiteColumn => area_interna.id),
    /** Parâmetros */
    parametros: text("parametros", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** A regra */
    recorrencia: text("recorrencia", { mode: "json" }).$type<EsquemasJson["RegraRecorrencia"]>().notNull(),
    /** Início */
    inicio: text("inicio").notNull(),
    /** Fim */
    fim: text("fim"),
    /** Desligada, não gera */
    ativa: integer("ativa", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_rotina__parametros_json", sql`json_valid(parametros)`),
    check("ck_rotina__recorrencia_json", sql`json_valid(recorrencia)`),
    check("ck_rotina__ativa_booleano", sql`ativa IN (0, 1)`),
    check("ck_rotina__exatamente_um_entre_modelo_de_processo_e_d_35b107", sql`(modelo_processo_id IS NULL) <> (modelo_tarefa_id IS NULL)`),
    index("ix_rotina__ativa").on(t.ativa),
    index("ix_rotina__modelo_processo_id").on(t.modelo_processo_id),
    index("ix_rotina__modelo_tarefa_id").on(t.modelo_tarefa_id),
    index("ix_rotina__dono_id").on(t.dono_id),
    index("ix_rotina__projeto_id").on(t.projeto_id),
    index("ix_rotina__area_id").on(t.area_id),
  ],
);

/** Ocorrência (registro): Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica. */
export const ocorrencia = sqliteTable(
  "ocorrencia",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A rotina */
    rotina_id: text("rotina_id").notNull().references((): AnySQLiteColumn => rotina.id),
    /** O período */
    periodo: text("periodo").notNull(),
    /** Ou o processo gerado… */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** …ou a tarefa gerada */
    tarefa_id: text("tarefa_id").references((): AnySQLiteColumn => tarefa.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_ocorrencia__exatamente_um_entre_processo_e_tarefa_a_8", sql`(processo_id IS NULL) <> (tarefa_id IS NULL)`),
    uniqueIndex("uq_ocorrencia__rotina_id_periodo").on(t.rotina_id, t.periodo).where(sql`excluido_em IS NULL`),
    uniqueIndex("uq_ocorrencia__processo_id").on(t.processo_id).where(sql`excluido_em IS NULL AND processo_id IS NOT NULL`),
    uniqueIndex("uq_ocorrencia__tarefa_id").on(t.tarefa_id).where(sql`excluido_em IS NULL AND tarefa_id IS NOT NULL`),
    index("ix_ocorrencia__rotina_id").on(t.rotina_id),
    index("ix_ocorrencia__processo_id").on(t.processo_id),
    index("ix_ocorrencia__tarefa_id").on(t.tarefa_id),
  ],
);

/** Compromisso (registro): O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5). */
export const compromisso = sqliteTable(
  "compromisso",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Título */
    titulo: text("titulo").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Início */
    inicio: text("inicio").notNull(),
    /** Fim */
    fim: text("fim"),
    /** Dia inteiro */
    dia_inteiro: integer("dia_inteiro", { mode: "boolean" }).notNull().default(sql`0`),
    /** Fuso do compromisso */
    fuso: text("fuso").notNull().default(sql`'America/Sao_Paulo'`),
    /** Regra RRULE (RFC 5545), a mesma do Google Agenda */
    recorrencia: text("recorrencia"),
    /** Lembretes */
    lembretes: text("lembretes", { mode: "json" }).$type<EsquemasJson["Lembretes"]>(),
    /** Participantes */
    participantes: text("participantes", { mode: "json" }).$type<EsquemasJson["Participantes"]>(),
    /** Local ou link da chamada */
    local_ou_link: text("local_ou_link"),
    /** Com quem */
    contato_id: text("contato_id").references((): AnySQLiteColumn => contato.id),
    /** Projeto */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** Processo */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** Tarefa */
    tarefa_id: text("tarefa_id").references((): AnySQLiteColumn => tarefa.id),
    /** Sobre o quê, quando não é contato, projeto, processo ou tarefa: tabela (por exemplo, uma negociação) */
    registro_origem_entidade: text("registro_origem_entidade", { enum: NOMES_TABELAS }),
    /** Sobre o quê */
    registro_origem_id: text("registro_origem_id"),
    /** Id no calendário externo (hoje, o Google Agenda) */
    id_externo: text("id_externo"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_compromisso__dia_inteiro_booleano", sql`dia_inteiro IN (0, 1)`),
    check("ck_compromisso__lembretes_json", sql`json_valid(lembretes)`),
    check("ck_compromisso__participantes_json", sql`json_valid(participantes)`),
    check("ck_compromisso__fim_depois_do_inicio", sql`fim IS NULL OR fim >= inicio`),
    check("ck_compromisso__origem_com_tabela_e_registro_juntos", sql`(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`),
    uniqueIndex("uq_compromisso__id_externo").on(t.id_externo).where(sql`excluido_em IS NULL AND id_externo IS NOT NULL`),
    index("ix_compromisso__inicio").on(t.inicio),
    index("ix_compromisso__contato_id").on(t.contato_id),
    index("ix_compromisso__projeto_id").on(t.projeto_id),
    index("ix_compromisso__processo_id").on(t.processo_id),
    index("ix_compromisso__tarefa_id").on(t.tarefa_id),
  ],
);

// ====================================================================================================
// Social media
// ====================================================================================================

/** Tipo de conteúdo (registro): Os tipos de post de uma marca. */
export const tipo_conteudo = sqliteTable(
  "tipo_conteudo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A marca */
    marca_id: text("marca_id").notNull().references((): AnySQLiteColumn => marca.id),
    /** Nome */
    nome: text("nome").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    uniqueIndex("uq_tipo_conteudo__marca_id_nome").on(t.marca_id, t.nome).where(sql`excluido_em IS NULL`),
    index("ix_tipo_conteudo__marca_id").on(t.marca_id),
  ],
);

/** Pilar (registro): Os temas de uma marca. */
export const pilar = sqliteTable(
  "pilar",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A marca */
    marca_id: text("marca_id").notNull().references((): AnySQLiteColumn => marca.id),
    /** Nome */
    nome: text("nome").notNull(),
    /** Descrição */
    descricao: text("descricao"),
    /** Parte desejada dos posts */
    proporcao_alvo: integer("proporcao_alvo"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_pilar__proporcao_de_0_a_100", sql`proporcao_alvo IS NULL OR proporcao_alvo BETWEEN 0 AND 100`),
    uniqueIndex("uq_pilar__marca_id_nome").on(t.marca_id, t.nome).where(sql`excluido_em IS NULL`),
    index("ix_pilar__marca_id").on(t.marca_id),
  ],
);

/** Regra de alternância (registro): Uma regra sobre a distribuição dos conteúdos. */
export const regra_alternancia = sqliteTable(
  "regra_alternancia",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A marca */
    marca_id: text("marca_id").notNull().references((): AnySQLiteColumn => marca.id),
    /** Que regra (o catálogo cresce com o código) */
    tipo_regra: text("tipo_regra", { enum: ["nao_repetir_tipo_seguido"] }).notNull(),
    /** Parâmetros */
    parametros: text("parametros", { mode: "json" }).$type<EsquemasJson["ParametrosAlternancia"]>(),
    /** Desligada, não avisa */
    ativa: integer("ativa", { mode: "boolean" }).notNull().default(sql`1`),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_regra_alternancia__tipo_regra_valores", sql`tipo_regra IN ('nao_repetir_tipo_seguido')`),
    check("ck_regra_alternancia__parametros_json", sql`json_valid(parametros)`),
    check("ck_regra_alternancia__ativa_booleano", sql`ativa IN (0, 1)`),
    index("ix_regra_alternancia__marca_id").on(t.marca_id),
  ],
);

/** Publicação (registro): O complemento de rede social de um entregável (D-038). */
export const publicacao = sqliteTable(
  "publicacao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O entregável */
    entregavel_id: text("entregavel_id").notNull().references((): AnySQLiteColumn => entregavel.id),
    /** A rede */
    rede: text("rede").notNull().default(sql`'instagram'`),
    /** O perfil */
    perfil: text("perfil"),
    /** Tipo de conteúdo */
    tipo_conteudo_id: text("tipo_conteudo_id").references((): AnySQLiteColumn => tipo_conteudo.id),
    /** Pilar */
    pilar_id: text("pilar_id").references((): AnySQLiteColumn => pilar.id),
    /** Legenda */
    legenda: text("legenda"),
    /** Descrição do visual */
    descricao_visual: text("descricao_visual"),
    /** Link do post publicado */
    link_publicacao: text("link_publicacao"),
    /** Métricas opcionais */
    metricas: text("metricas", { mode: "json" }).$type<EsquemasJson["MetricasPublicacao"]>(),
    /** Quando as métricas foram lidas */
    metricas_em: text("metricas_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_publicacao__metricas_json", sql`json_valid(metricas)`),
    uniqueIndex("uq_publicacao__entregavel_id").on(t.entregavel_id).where(sql`excluido_em IS NULL`),
    index("ix_publicacao__entregavel_id").on(t.entregavel_id),
    index("ix_publicacao__tipo_conteudo_id").on(t.tipo_conteudo_id),
    index("ix_publicacao__pilar_id").on(t.pilar_id),
  ],
);

// ====================================================================================================
// Reuniões
// ====================================================================================================

/** Reunião (registro): Uma conversa assistida com o agente. */
export const reuniao = sqliteTable(
  "reuniao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Quando aconteceu */
    momento: text("momento").notNull(),
    /** Assunto */
    assunto: text("assunto").notNull(),
    /** Situação */
    estado: text("estado", { enum: ["aberta", "encerrada"] }).notNull().default(sql`'aberta'`),
    /** O briefing mostrado */
    briefing_usado: text("briefing_usado", { mode: "json" }).$type<EsquemasJson["Briefing"]>(),
    /** A ata */
    ata: text("ata"),
    /** A sugestão gerada */
    sugestao_id: text("sugestao_id").references((): AnySQLiteColumn => sugestao.id),
    /** O compromisso da agenda */
    compromisso_id: text("compromisso_id").references((): AnySQLiteColumn => compromisso.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_reuniao__estado_valores", sql`estado IN ('aberta', 'encerrada')`),
    check("ck_reuniao__briefing_usado_json", sql`json_valid(briefing_usado)`),
    uniqueIndex("uq_reuniao__sugestao_id").on(t.sugestao_id).where(sql`excluido_em IS NULL AND sugestao_id IS NOT NULL`),
    uniqueIndex("uq_reuniao__compromisso_id").on(t.compromisso_id).where(sql`excluido_em IS NULL AND compromisso_id IS NOT NULL`),
    index("ix_reuniao__momento").on(t.momento),
    index("ix_reuniao__sugestao_id").on(t.sugestao_id),
    index("ix_reuniao__compromisso_id").on(t.compromisso_id),
  ],
);

/** Decisão (registro): Uma decisão de negócio. */
export const decisao = sqliteTable(
  "decisao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A decisão */
    texto: text("texto").notNull(),
    /** Situação */
    estado: text("estado", { enum: ["proposta", "validada", "substituida"] }).notNull().default(sql`'proposta'`),
    /** Onde foi tomada */
    reuniao_id: text("reuniao_id").references((): AnySQLiteColumn => reuniao.id),
    /** A decisão que a substituiu */
    substituida_por_id: text("substituida_por_id").references((): AnySQLiteColumn => decisao.id),
    /** Sobre que cliente */
    contato_id: text("contato_id").references((): AnySQLiteColumn => contato.id),
    /** Sobre que projeto */
    projeto_id: text("projeto_id").references((): AnySQLiteColumn => projeto.id),
    /** Sobre que processo */
    modelo_processo_id: text("modelo_processo_id").references((): AnySQLiteColumn => modelo_processo.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_decisao__estado_valores", sql`estado IN ('proposta', 'validada', 'substituida')`),
    check("ck_decisao__substituida_diz_por_qual", sql`(estado = 'substituida') = (substituida_por_id IS NOT NULL)`),
    uniqueIndex("uq_decisao__substituida_por_id").on(t.substituida_por_id).where(sql`excluido_em IS NULL AND substituida_por_id IS NOT NULL`),
    index("ix_decisao__reuniao_id").on(t.reuniao_id),
    index("ix_decisao__substituida_por_id").on(t.substituida_por_id),
    index("ix_decisao__contato_id").on(t.contato_id),
    index("ix_decisao__projeto_id").on(t.projeto_id),
    index("ix_decisao__modelo_processo_id").on(t.modelo_processo_id),
  ],
);

/** Pergunta em aberto (registro): Uma dúvida que ficou de uma reunião e volta no briefing seguinte. */
export const pergunta_aberta = sqliteTable(
  "pergunta_aberta",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A pergunta */
    texto: text("texto").notNull(),
    /** Situação */
    estado: text("estado", { enum: ["aberta", "respondida", "descartada"] }).notNull().default(sql`'aberta'`),
    /** Onde surgiu */
    reuniao_id: text("reuniao_id").references((): AnySQLiteColumn => reuniao.id),
    /** A resposta */
    resposta: text("resposta"),
    /** Quando */
    respondida_em: text("respondida_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_pergunta_aberta__estado_valores", sql`estado IN ('aberta', 'respondida', 'descartada')`),
    check("ck_pergunta_aberta__respondida_tem_resposta_e_data", sql`estado <> 'respondida' OR (resposta IS NOT NULL AND respondida_em IS NOT NULL)`),
    index("ix_pergunta_aberta__estado").on(t.estado),
    index("ix_pergunta_aberta__reuniao_id").on(t.reuniao_id),
  ],
);

// ====================================================================================================
// Área do cliente: só a preparação
// ====================================================================================================

/** Comentário (registro): Uma observação sobre um entregável, sua ou do cliente. */
export const comentario = sqliteTable(
  "comentario",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O entregável */
    entregavel_id: text("entregavel_id").notNull().references((): AnySQLiteColumn => entregavel.id),
    /** Quem escreveu (inclusive o cliente) */
    autor_id: text("autor_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** O comentário */
    texto: text("texto").notNull(),
    /** Pede mudança */
    pede_revisao: integer("pede_revisao", { mode: "boolean" }).notNull().default(sql`0`),
    /** Quando foi resolvido */
    resolvido_em: text("resolvido_em"),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Última alteração */
    alterado_em: text("alterado_em"),
    /** Quem alterou por último */
    alterado_por_id: text("alterado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Exclusão lógica: preenchido, o registro some das telas e das consultas */
    excluido_em: text("excluido_em"),
    /** Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) */
    versao_registro: integer("versao_registro").notNull().default(sql`1`),
  },
  (t) => [
    check("ck_comentario__pede_revisao_booleano", sql`pede_revisao IN (0, 1)`),
    index("ix_comentario__entregavel_id_criado_em").on(t.entregavel_id, t.criado_em),
    index("ix_comentario__autor_id").on(t.autor_id),
  ],
);
