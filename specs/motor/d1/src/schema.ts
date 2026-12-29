// Gerado por specs/motor/gerar_drizzle.py a partir de motor/modelo_motor.py.
// NÃO EDITAR À MÃO: mude o modelo do motor e gere de novo (BANCO.md, F-01).
// Esquema do D1 para o Drizzle ORM. No sistema, fica em packages/adapters/d1/src/schema.ts (D-036).
// Os nomes são os mesmos do banco e do motor/MODELO_MOTOR.md (snake_case), para não haver tradução entre documento e código.

import { sql } from "drizzle-orm";
import {
  sqliteTable, text, integer, real, index, uniqueIndex, check, primaryKey,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

/** Nomes das tabelas: tipam as colunas `entidade` (L-14), que apontam para qualquer registro. */
export const NOMES_TABELAS = ["ator", "credencial_acesso", "evento_historico", "evento_sistema", "configuracao", "sugestao", "item_sugestao", "regra_lembrete", "notificacao", "setor", "skill", "modelo_etapa", "versao_modelo_etapa", "modelo_processo", "versao_modelo_processo", "versao_processo_sequencia", "bloco", "versao_bloco", "funcao", "versao_funcao", "uso_peca", "conexao", "acao_conexao", "chamada", "esquema_instalado", "definicao_tabela", "definicao_campo", "peca_instalada", "bloco_aplicado", "processo_aplicado", "ligacao_aplicada", "etapa", "ponto_ancoragem", "item_validacao", "resultado_teste", "sessao_agente", "execucao", "ajuste", "entrega", "arquivo", "informacao_compartilhada", "aprendizado", "mh_parte_context", "mh_context", "mh_context_registro", "mh_centralizador", "mh_item", "mh_fato", "mh_receita", "gatilho_evento", "rotina", "ocorrencia"] as const;
export type NomeTabela = (typeof NOMES_TABELAS)[number];

/**
 * Formato de cada coluna JSON. As tabelas da empresa não estão aqui: a fábrica as cria pela definição (INSTALACAO.md).
 * Fase 2 (contratos): trocar cada `unknown` pelo tipo inferido do esquema Zod correspondente.
 */
export interface EsquemasJson {
  /**  */
  "AcaoConexao": unknown;
  /**  */
  "AcompanhamentoTestes": unknown;
  /**  */
  "CanaisAviso": unknown;
  /**  */
  "ConsumoExecucao": unknown;
  /**  */
  "ContextoTarefa": unknown;
  /**  */
  "DadosEvento": unknown;
  /**  */
  "Diferenca": unknown;
  /**  */
  "EscolhasPacote": unknown;
  /**  */
  "EscopoCredencial": unknown;
  /**  */
  "Etapa": unknown;
  /**  */
  "FerramentaPrompt": unknown;
  /**  */
  "FiltroGatilho": unknown;
  /**  */
  "Bloco": unknown;
  /**  */
  "BlocoCongelado": unknown;
  /**  */
  "Funcao": unknown;
  /**  */
  "ListaApelidos": unknown;
  /**  */
  "ModelosEtapa": unknown;
  /**  */
  "OpcoesCampo": unknown;
  /**  */
  "OperacaoSugerida": unknown;
  /**  */
  "OrigemEntrega": unknown;
  /**  */
  "ParametrosLembrete": unknown;
  /**  */
  "PecaPacote": unknown;
  /**  */
  "PreenchimentoGatilho": unknown;
  /** O prazo de um item que se repete: um dia do mês, ou dias depois do começo ou do fim do período */
  "PrazoDoPeriodo": unknown;
  /**  */
  "PreparoPonto": unknown;
  /**  */
  "Processo": unknown;
  /**  */
  "Registro": unknown;
  /** Um valor qualquer: texto, número, sim/não, lista ou registro */
  "ValorQualquer": unknown;
  /**  */
  "RegraRecorrencia": unknown;
  /**  */
  "RegrasTabela": unknown;
  /**  */
  "ResumoChamadas": unknown;
  /**  */
  "TesteFuncao": unknown;
  /**  */
  "ValorAjuste": unknown;
  /**  */
  "ValorConfiguracao": unknown;
  /**  */
  "ValoresEntradas": unknown;
  /**  */
  "ValoresParametros": unknown;
  /**  */
  "ValoresSaidas": unknown;
}

// ====================================================================================================
// fundacao
// ====================================================================================================

/** ator (registro): Quem faz alguma coisa no sistema: uma pessoa, o agente, o próprio sistema ou alguém de fora. */
export const ator = sqliteTable(
  "ator",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Quem é: você ou alguém da equipe, o agente de IA, o próprio sistema ou alguém de fora */
    tipo: text("tipo", { enum: ["pessoa", "agente", "sistema", "externo"] }).notNull(),
    /** Nome exibido */
    nome: text("nome").notNull(),
    /** E-mail (pessoa e externo) */
    email: text("email"),
    /** Desativado, não acessa mais nada */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** Só no externo: a tabela de quem ele representa */
    representa_entidade: text("representa_entidade"),
    /** Só no externo: o registro */
    representa_id: text("representa_id"),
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
    check("ck_ator__tipo_valores", sql`tipo IN ('pessoa', 'agente', 'sistema', 'externo')`),
    check("ck_ator__ativo_booleano", sql`ativo IN (0, 1)`),
    check("ck_ator__externo_diz_quem_representa_e_so_ele", sql`(tipo = 'externo') = (representa_id IS NOT NULL)`),
    check("ck_ator__representa_tem_tabela_e_registro_juntos", sql`(representa_entidade IS NULL) = (representa_id IS NULL)`),
    uniqueIndex("uq_ator__representa_entidade_representa_id").on(t.representa_entidade, t.representa_id).where(sql`excluido_em IS NULL AND representa_id IS NOT NULL`),
    uniqueIndex("uq_ator__email").on(t.email).where(sql`excluido_em IS NULL AND email IS NOT NULL`),
  ],
);

/** credencial_acesso (registro): Cada chave que dá acesso à API: a do agente, a do programa do computador, o login de alguém de fora e o link de um registro. */
export const credencial_acesso = sqliteTable(
  "credencial_acesso",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Dono da credencial; vazio no link de registro */
    ator_id: text("ator_id").references((): AnySQLiteColumn => ator.id),
    /** Para que serve; programa = o que roda no seu computador */
    tipo: text("tipo", { enum: ["token_mcp", "token_programa", "login_externo", "link_registro"] }).notNull(),
    /** Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez */
    segredo_hash: text("segredo_hash").notNull(),
    /** O que a credencial pode fazer */
    escopo: text("escopo", { mode: "json" }).$type<EsquemasJson["EscopoCredencial"]>(),
    /** No link de registro: a tabela */
    alvo_entidade: text("alvo_entidade"),
    /** No link de registro: qual */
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
    check("ck_credencial_acesso__tipo_valores", sql`tipo IN ('token_mcp', 'token_programa', 'login_externo', 'link_registro')`),
    check("ck_credencial_acesso__escopo_json", sql`json_valid(escopo)`),
    check("ck_credencial_acesso__link_de_registro_aponta_para_um_ea021c", sql`tipo <> 'link_registro' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)`),
    check("ck_credencial_acesso__os_outros_tipos_tem_dono", sql`tipo = 'link_registro' OR ator_id IS NOT NULL`),
    uniqueIndex("uq_credencial_acesso__segredo_hash").on(t.segredo_hash).where(sql`excluido_em IS NULL`),
    index("ix_credencial_acesso__ator_id").on(t.ator_id),
  ],
);

/** evento_historico (historico): O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois. Gravado junto com a mudança, no mesmo lote. */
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
    origem: text("origem", { enum: ["ui", "mcp", "cron", "evento", "programa", "externo"] }).notNull(),
    /** Em que tabela */
    entidade: text("entidade").notNull(),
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
    /** A sugestão que originou a mudança */
    sugestao_id: text("sugestao_id").references((): AnySQLiteColumn => sugestao.id),
    /** A execução de etapa que a fez */
    execucao_id: text("execucao_id").references((): AnySQLiteColumn => execucao.id),
    /** Agrupa os eventos de uma mesma operação (um lote) */
    correlacao: text("correlacao"),
  },
  (t) => [
    check("ck_evento_historico__origem_valores", sql`origem IN ('ui', 'mcp', 'cron', 'evento', 'programa', 'externo')`),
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

/** evento_sistema (inclusao): Um fato que outras partes precisam ouvir: o agente, gatilhos, lembretes. Numerados em ordem: quem ouve lê a partir do número que já viu. */
export const evento_sistema = sqliteTable(
  "evento_sistema",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Número crescente, sem buracos: o cursor de quem lê */
    ordem: integer("ordem").notNull(),
    /** Que fato aconteceu */
    tipo: text("tipo", { enum: ["etapa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "testes_esgotados", "processo_iniciado", "processo_concluido", "etapa_falhou", "bloco_iniciado", "bloco_concluido", "bloco_parado", "conexao_com_problema", "chamada_espera_voce", "registro_criado", "registro_alterado", "item_liberado", "item_concluido", "item_prazo_em_risco", "item_com_problema", "assunto_fechado", "context_alterado"] }).notNull(),
    /** Em que tabela */
    entidade: text("entidade").notNull(),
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

/** configuracao (registro): Cada opção configurável, com valor padrão. As mudanças ficam no histórico. */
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

/** sugestao (registro): Um conjunto de mudanças que espera a sua decisão, item a item. Vem do agente, de um processo ou de você, inclusive como JSON preparado por uma IA. */
export const sugestao = sqliteTable(
  "sugestao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Quem preparou */
    autor_id: text("autor_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** De onde veio */
    origem: text("origem", { enum: ["agente", "processo", "usuario"] }).notNull(),
    /** Resumo */
    titulo: text("titulo").notNull(),
    /** Situação. Cada item é decidido por si; não existe aprovar tudo */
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
    check("ck_sugestao__origem_valores", sql`origem IN ('agente', 'processo', 'usuario')`),
    check("ck_sugestao__estado_valores", sql`estado IN ('pendente', 'aprovado', 'parcialmente_aprovado', 'rejeitado')`),
    check("ck_sugestao__decidida_tem_data", sql`estado = 'pendente' OR decidida_em IS NOT NULL`),
    index("ix_sugestao__estado_criado_em").on(t.estado, t.criado_em),
    index("ix_sugestao__autor_id").on(t.autor_id),
  ],
);

/** item_sugestao (registro): Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP. */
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
    registro_resultante_entidade: text("registro_resultante_entidade"),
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

/** regra_lembrete (registro): Uma regra fixa de aviso, avaliada pelo Cron. */
export const regra_lembrete = sqliteTable(
  "regra_lembrete",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome exibido */
    nome: text("nome").notNull(),
    /** Como dispara. O campo de data pode ser de qualquer tabela de esquema */
    tipo: text("tipo", { enum: ["antes_do_prazo", "antes_do_campo_data", "horario_fixo", "atraso", "prazo_em_risco", "evento", "sem_atividade", "pontos_em_aberto"] }).notNull(),
    /** Antecedência, horário, a que se aplica */
    parametros: text("parametros", { mode: "json" }).$type<EsquemasJson["ParametrosLembrete"]>().notNull(),
    /** Só estes canais; vazio = todos os canais ligados */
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
    check("ck_regra_lembrete__tipo_valores", sql`tipo IN ('antes_do_prazo', 'antes_do_campo_data', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')`),
    check("ck_regra_lembrete__parametros_json", sql`json_valid(parametros)`),
    check("ck_regra_lembrete__canais_json", sql`json_valid(canais)`),
    check("ck_regra_lembrete__ativa_booleano", sql`ativa IN (0, 1)`),
  ],
);

/** notificacao (registro): Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa. */
export const notificacao = sqliteTable(
  "notificacao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A regra que gerou */
    regra_id: text("regra_id").notNull().references((): AnySQLiteColumn => regra_lembrete.id),
    /** Sobre que tabela; vazio em avisos gerais, como a agenda do dia */
    entidade: text("entidade"),
    /** Sobre que registro */
    entidade_id: text("entidade_id"),
    /** Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia */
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

// ====================================================================================================
// biblioteca
// ====================================================================================================

/** setor (registro): Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum. */
export const setor = sqliteTable(
  "setor",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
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
    check("ck_setor__ativo_booleano", sql`ativo IN (0, 1)`),
    uniqueIndex("uq_setor__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** skill (registro): Pasta com SKILL.md no repositório, cadastrada no sistema. */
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

/** modelo_etapa (registro): Uma etapa guardada na biblioteca, para usar em mais de um processo. Opcional: a etapa também pode existir só dentro do processo. */
export const modelo_etapa = sqliteTable(
  "modelo_etapa",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Arquivado não aparece para novos processos */
    situacao: text("situacao", { enum: ["ativo", "arquivado"] }).notNull().default(sql`'ativo'`),
    /** A versão que vale para o que é novo */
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
    check("ck_modelo_etapa__situacao_valores", sql`situacao IN ('ativo', 'arquivado')`),
    uniqueIndex("uq_modelo_etapa__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** versao_modelo_etapa (inclusao): Uma versão da etapa da biblioteca, guardada sem mudar. */
export const versao_modelo_etapa = sqliteTable(
  "versao_modelo_etapa",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Número da versão */
    numero: integer("numero").notNull(),
    /** Quando foi publicada */
    publicada_em: text("publicada_em").notNull(),
    /** O que mudou */
    nota_mudanca: text("nota_mudanca"),
    /** A etapa */
    modelo_id: text("modelo_id").notNull().references((): AnySQLiteColumn => modelo_etapa.id),
    /** A peça inteira: quem faz, o que recebe, como fazer, modelo de IA, conexões, funções e o que entrega */
    definicao: text("definicao", { mode: "json" }).$type<EsquemasJson["Etapa"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_versao_modelo_etapa__definicao_json", sql`json_valid(definicao)`),
    uniqueIndex("uq_versao_modelo_etapa__modelo_id_numero").on(t.modelo_id, t.numero),
  ],
);

/** modelo_processo (registro): A identidade de um molde de processo. */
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
    /** A versão que vale para o que é novo */
    versao_atual: integer("versao_atual").notNull().default(sql`1`),
    /** O setor a que o processo pertence */
    setor_id: text("setor_id").references((): AnySQLiteColumn => setor.id),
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
    index("ix_modelo_processo__setor_id").on(t.setor_id),
  ],
);

/** versao_modelo_processo (inclusao): Uma versão do processo, guardada sem mudar. O processo em uso fica na versão com que nasceu. */
export const versao_modelo_processo = sqliteTable(
  "versao_modelo_processo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O modelo */
    modelo_id: text("modelo_id").notNull().references((): AnySQLiteColumn => modelo_processo.id),
    /** Número da versão */
    numero: integer("numero").notNull(),
    /** Quando foi publicada */
    publicada_em: text("publicada_em").notNull(),
    /** O que mudou */
    nota_mudanca: text("nota_mudanca"),
    /** A peça inteira: o que recebe, etapas, entrega, resultados e agendamento padrão */
    definicao: text("definicao", { mode: "json" }).$type<EsquemasJson["Processo"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_versao_modelo_processo__definicao_json", sql`json_valid(definicao)`),
    uniqueIndex("uq_versao_modelo_processo__modelo_id_numero").on(t.modelo_id, t.numero),
  ],
);

/** versao_processo_sequencia (ligacao): Cópia de consulta das etapas de cada versão, uma linha por etapa ou ponto. Serve para saber que processos usam uma etapa da biblioteca. */
export const versao_processo_sequencia = sqliteTable(
  "versao_processo_sequencia",
  {
    /** A versão do processo */
    versao_modelo_processo_id: text("versao_modelo_processo_id").notNull().references((): AnySQLiteColumn => versao_modelo_processo.id),
    /** Posição */
    ordem: integer("ordem").notNull(),
    /** Etapa ou ponto de ancoragem */
    tipo: text("tipo", { enum: ["etapa", "ponto"] }).notNull(),
    /** O nome curto dentro do processo */
    apelido: text("apelido").notNull(),
    /** Quando a etapa vem da biblioteca */
    modelo_etapa_id: text("modelo_etapa_id").references((): AnySQLiteColumn => modelo_etapa.id),
  },
  (t) => [
    primaryKey({ name: "pk_versao_processo_sequencia", columns: [t.versao_modelo_processo_id, t.ordem] }),
    check("ck_versao_processo_sequencia__tipo_valores", sql`tipo IN ('etapa', 'ponto')`),
    check("ck_versao_processo_sequencia__ponto_nao_vem_da_biblio_66d7cc", sql`tipo = 'etapa' OR modelo_etapa_id IS NULL`),
    uniqueIndex("uq_versao_processo_sequencia__versao_modelo_processo__583e80").on(t.versao_modelo_processo_id, t.apelido),
    index("ix_versao_processo_sequencia__modelo_etapa_id").on(t.modelo_etapa_id),
  ],
);

/** bloco (registro): O mapa que liga processos. O conteúdo fica nas versões. */
export const bloco = sqliteTable(
  "bloco",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Para que serve */
    descricao: text("descricao"),
    /** Setor */
    setor_id: text("setor_id").references((): AnySQLiteColumn => setor.id),
    /** Arquivado não começa mais */
    situacao: text("situacao", { enum: ["ativo", "arquivado"] }).notNull().default(sql`'ativo'`),
    /** A versão que vale para o que é novo */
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
    check("ck_bloco__situacao_valores", sql`situacao IN ('ativo', 'arquivado')`),
    uniqueIndex("uq_bloco__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_bloco__setor_id").on(t.setor_id),
  ],
);

/** versao_bloco (inclusao): Uma versão do bloco, guardada sem mudar. */
export const versao_bloco = sqliteTable(
  "versao_bloco",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O bloco */
    bloco_id: text("bloco_id").notNull().references((): AnySQLiteColumn => bloco.id),
    /** Número da versão */
    numero: integer("numero").notNull(),
    /** A peça inteira: o que recebe, como começa, processos, ligações e informação compartilhada */
    definicao: text("definicao", { mode: "json" }).$type<EsquemasJson["Bloco"]>().notNull(),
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
    check("ck_versao_bloco__definicao_json", sql`json_valid(definicao)`),
    uniqueIndex("uq_versao_bloco__bloco_id_numero").on(t.bloco_id, t.numero),
  ],
);

/** funcao (registro): Um trabalho pronto que a etapa chama com parâmetros. Pode ser consulta, código, serviço ou IA. */
export const funcao = sqliteTable(
  "funcao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** O que faz */
    faz: text("faz").notNull(),
    /** Situação */
    situacao: text("situacao", { enum: ["ativo", "arquivado"] }).notNull().default(sql`'ativo'`),
    /** A versão aprovada que vale; vazio enquanto nenhuma foi aprovada */
    versao_atual: integer("versao_atual"),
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
    check("ck_funcao__situacao_valores", sql`situacao IN ('ativo', 'arquivado')`),
    uniqueIndex("uq_funcao__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** versao_funcao (registro): Uma versão da função, com o resultado dos testes. Só a aprovada pode ser usada. */
export const versao_funcao = sqliteTable(
  "versao_funcao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A função */
    funcao_id: text("funcao_id").notNull().references((): AnySQLiteColumn => funcao.id),
    /** Número da versão */
    numero: integer("numero").notNull(),
    /** A peça inteira: o que recebe, o que entrega, o que precisa e o que há por dentro */
    definicao: text("definicao", { mode: "json" }).$type<EsquemasJson["Funcao"]>().notNull(),
    /** A conferir = uma tabela que ela usa mudou */
    estado: text("estado", { enum: ["rascunho", "testada", "aprovada", "a_conferir"] }).notNull().default(sql`'rascunho'`),
    /** O resultado do último teste e quantos tokens a resposta ocupa */
    teste: text("teste", { mode: "json" }).$type<EsquemasJson["TesteFuncao"]>(),
    /** Quando foi testada */
    testada_em: text("testada_em"),
    /** Quando você aprovou */
    aprovada_em: text("aprovada_em"),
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
    check("ck_versao_funcao__definicao_json", sql`json_valid(definicao)`),
    check("ck_versao_funcao__estado_valores", sql`estado IN ('rascunho', 'testada', 'aprovada', 'a_conferir')`),
    check("ck_versao_funcao__teste_json", sql`json_valid(teste)`),
    check("ck_versao_funcao__aprovada_foi_testada_antes", sql`estado <> 'aprovada' OR (testada_em IS NOT NULL AND aprovada_em IS NOT NULL)`),
    uniqueIndex("uq_versao_funcao__funcao_id_numero").on(t.funcao_id, t.numero).where(sql`excluido_em IS NULL`),
    index("ix_versao_funcao__funcao_id").on(t.funcao_id),
  ],
);

/** uso_peca (ligacao): Que peça usa que peça. É o que responde: se eu desligar este esquema ou esta conexão, o que para? */
export const uso_peca = sqliteTable(
  "uso_peca",
  {
    /** A peça que usa */
    dona_entidade: text("dona_entidade", { enum: ["versao_modelo_etapa", "versao_modelo_processo", "versao_bloco", "versao_funcao"] }).notNull(),
    /** A versão dela */
    dona_id: text("dona_id").notNull(),
    /** Em que etapa ou lugar do bloco */
    onde: text("onde").notNull(),
    /** O que é usado */
    peca: text("peca", { enum: ["etapa", "processo", "funcao", "tabela", "conexao", "skill"] }).notNull(),
    /** O nome do que é usado */
    peca_nome: text("peca_nome").notNull(),
    /** A ação liberada, na tabela e na conexão */
    acao: text("acao").notNull().default(sql`''`),
    /** Segue sem ela se não estiver disponível */
    opcional: integer("opcional", { mode: "boolean" }).notNull().default(sql`0`),
  },
  (t) => [
    primaryKey({ name: "pk_uso_peca", columns: [t.dona_entidade, t.dona_id, t.onde, t.peca, t.peca_nome, t.acao] }),
    check("ck_uso_peca__dona_entidade_valores", sql`dona_entidade IN ('versao_modelo_etapa', 'versao_modelo_processo', 'versao_bloco', 'versao_funcao')`),
    check("ck_uso_peca__peca_valores", sql`peca IN ('etapa', 'processo', 'funcao', 'tabela', 'conexao', 'skill')`),
    check("ck_uso_peca__opcional_booleano", sql`opcional IN (0, 1)`),
    index("ix_uso_peca__peca_peca_nome").on(t.peca, t.peca_nome),
  ],
);

// ====================================================================================================
// conexoes_e_esquemas
// ====================================================================================================

/** conexao (registro): Um acesso da empresa a um serviço de fora, ou a um agente de IA. A senha fica no cofre; aqui, só o nome dela. */
export const conexao = sqliteTable(
  "conexao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** O que é. As tabelas da empresa não precisam de cadastro aqui */
    tipo: text("tipo", { enum: ["arquivos", "rag", "mcp", "api", "modelo", "aviso"] }).notNull(),
    /** O serviço */
    servico: text("servico").notNull(),
    /** O nome da senha no cofre; nunca a senha */
    nome_segredo: text("nome_segredo"),
    /** Desligada, ninguém usa */
    ligada: integer("ligada", { mode: "boolean" }).notNull().default(sql`1`),
    /** O resultado do último teste */
    estado: text("estado", { enum: ["nao_testada", "funcionando", "com_problema"] }).notNull().default(sql`'nao_testada'`),
    /** Quando foi testada */
    testada_em: text("testada_em"),
    /** O que deu errado */
    problema: text("problema"),
    /** O que fazer quando não responde */
    se_cair: text("se_cair", { enum: ["esperar", "trocar", "passar_para_pessoa"] }).notNull().default(sql`'esperar'`),
    /** A conexão que entra no lugar */
    reserva_id: text("reserva_id").references((): AnySQLiteColumn => conexao.id),
    /** Só no agente: acabou o limite de uso, e volta nesta hora */
    sem_limite_ate: text("sem_limite_ate"),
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
    check("ck_conexao__tipo_valores", sql`tipo IN ('arquivos', 'rag', 'mcp', 'api', 'modelo', 'aviso')`),
    check("ck_conexao__ligada_booleano", sql`ligada IN (0, 1)`),
    check("ck_conexao__estado_valores", sql`estado IN ('nao_testada', 'funcionando', 'com_problema')`),
    check("ck_conexao__se_cair_valores", sql`se_cair IN ('esperar', 'trocar', 'passar_para_pessoa')`),
    check("ck_conexao__trocar_diz_por_qual", sql`se_cair <> 'trocar' OR reserva_id IS NOT NULL`),
    check("ck_conexao__problema_tem_motivo", sql`estado <> 'com_problema' OR problema IS NOT NULL`),
    check("ck_conexao__a_reserva_e_outra", sql`reserva_id IS NULL OR reserva_id <> id`),
    uniqueIndex("uq_conexao__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_conexao__reserva_id").on(t.reserva_id),
  ],
);

/** acao_conexao (registro): O que cada conexão sabe fazer. Uma ação nova começa bloqueada. */
export const acao_conexao = sqliteTable(
  "acao_conexao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A conexão */
    conexao_id: text("conexao_id").notNull().references((): AnySQLiteColumn => conexao.id),
    /** A ação */
    nome: text("nome").notNull(),
    /** Só lê, muda algo ou é sensível */
    efeito: text("efeito", { enum: ["le", "altera", "sensivel"] }).notNull(),
    /** Só depois de você liberar */
    liberada: integer("liberada", { mode: "boolean" }).notNull().default(sql`0`),
    /** O serviço reconhece um pedido repetido; se não, o sistema não repete sozinho */
    aceita_repeticao: integer("aceita_repeticao", { mode: "boolean" }).notNull().default(sql`0`),
    /** Na API: endereço, o que envia e o que volta */
    definicao: text("definicao", { mode: "json" }).$type<EsquemasJson["AcaoConexao"]>(),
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
    check("ck_acao_conexao__efeito_valores", sql`efeito IN ('le', 'altera', 'sensivel')`),
    check("ck_acao_conexao__liberada_booleano", sql`liberada IN (0, 1)`),
    check("ck_acao_conexao__aceita_repeticao_booleano", sql`aceita_repeticao IN (0, 1)`),
    check("ck_acao_conexao__definicao_json", sql`json_valid(definicao)`),
    uniqueIndex("uq_acao_conexao__conexao_id_nome").on(t.conexao_id, t.nome).where(sql`excluido_em IS NULL`),
    index("ix_acao_conexao__conexao_id").on(t.conexao_id),
  ],
);

/** chamada (registro): Cada pedido a um serviço de fora que muda algo, é sensível ou foi barrado. As leituras ficam só contadas na execução. */
export const chamada = sqliteTable(
  "chamada",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A execução que pediu */
    execucao_id: text("execucao_id").references((): AnySQLiteColumn => execucao.id),
    /** A etapa */
    etapa_id: text("etapa_id").notNull().references((): AnySQLiteColumn => etapa.id),
    /** A ação; vazia quando ela nem existe no cadastro */
    acao_id: text("acao_id").references((): AnySQLiteColumn => acao_conexao.id),
    /** A conexão e a ação, como foram pedidas */
    pedido: text("pedido").notNull(),
    /** Identifica o pedido: o mesmo nunca é feito duas vezes */
    chave_repeticao: text("chave_repeticao").notNull(),
    /** Incerta = saiu, mas a resposta não voltou */
    estado: text("estado", { enum: ["barrada", "esperando_voce", "enviada", "feita", "falhou", "incerta"] }).notNull(),
    /** Por que foi barrada ou falhou */
    motivo: text("motivo"),
    /** O que o serviço respondeu */
    resposta: text("resposta", { mode: "json" }).$type<EsquemasJson["Registro"]>(),
    /** Quem autorizou, na sensível */
    autorizada_por_id: text("autorizada_por_id").references((): AnySQLiteColumn => ator.id),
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
    check("ck_chamada__estado_valores", sql`estado IN ('barrada', 'esperando_voce', 'enviada', 'feita', 'falhou', 'incerta')`),
    check("ck_chamada__resposta_json", sql`json_valid(resposta)`),
    check("ck_chamada__barrada_falha_e_incerta_tem_motivo", sql`estado NOT IN ('barrada', 'falhou', 'incerta') OR motivo IS NOT NULL`),
    uniqueIndex("uq_chamada__chave_repeticao").on(t.chave_repeticao).where(sql`excluido_em IS NULL`),
    index("ix_chamada__etapa_id_criado_em").on(t.etapa_id, t.criado_em),
    index("ix_chamada__estado_criado_em").on(t.estado, t.criado_em),
    index("ix_chamada__execucao_id").on(t.execucao_id),
    index("ix_chamada__acao_id").on(t.acao_id),
    index("ix_chamada__autorizada_por_id").on(t.autorizada_por_id),
  ],
);

/** esquema_instalado (registro): Os esquemas que existem nesta empresa e se estão ligados. */
export const esquema_instalado = sqliteTable(
  "esquema_instalado",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Vem com o sistema, ou a empresa escolheu */
    categoria: text("categoria", { enum: ["essencial", "livre"] }).notNull(),
    /** Versão instalada */
    versao: integer("versao").notNull().default(sql`1`),
    /** O botão. Desligar não apaga */
    ligado: integer("ligado", { mode: "boolean" }).notNull().default(sql`1`),
    /** Esquemas que ele precisa */
    depende: text("depende", { mode: "json" }).$type<EsquemasJson["ListaApelidos"]>(),
    /** Lista, ficha, quadro, calendário, galeria */
    visoes: text("visoes", { mode: "json" }).$type<EsquemasJson["ListaApelidos"]>(),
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
    check("ck_esquema_instalado__categoria_valores", sql`categoria IN ('essencial', 'livre')`),
    check("ck_esquema_instalado__ligado_booleano", sql`ligado IN (0, 1)`),
    check("ck_esquema_instalado__depende_json", sql`json_valid(depende)`),
    check("ck_esquema_instalado__visoes_json", sql`json_valid(visoes)`),
    uniqueIndex("uq_esquema_instalado__nome").on(t.nome).where(sql`excluido_em IS NULL`),
  ],
);

/** definicao_tabela (registro): Cada tabela criada por um esquema. */
export const definicao_tabela = sqliteTable(
  "definicao_tabela",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O esquema */
    esquema_id: text("esquema_id").notNull().references((): AnySQLiteColumn => esquema_instalado.id),
    /** O nome no banco */
    nome: text("nome").notNull(),
    /** O nome na tela */
    rotulo: text("rotulo").notNull(),
    /** Regras e o que não pode repetir; a travada não pode ser tirada */
    regras: text("regras", { mode: "json" }).$type<EsquemasJson["RegrasTabela"]>(),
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
    check("ck_definicao_tabela__regras_json", sql`json_valid(regras)`),
    uniqueIndex("uq_definicao_tabela__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_definicao_tabela__esquema_id").on(t.esquema_id),
  ],
);

/** definicao_campo (registro): Cada campo de cada tabela de esquema. */
export const definicao_campo = sqliteTable(
  "definicao_campo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A tabela */
    tabela_id: text("tabela_id").notNull().references((): AnySQLiteColumn => definicao_tabela.id),
    /** O nome no banco */
    nome: text("nome").notNull(),
    /** O nome na tela */
    rotulo: text("rotulo").notNull(),
    /** Tipo */
    tipo: text("tipo", { enum: ["texto", "texto_longo", "inteiro", "decimal", "dinheiro", "sim_nao", "data", "data_hora", "opcao", "lista", "link", "arquivo", "referencia", "registro", "json"] }).notNull(),
    /** As opções */
    opcoes: text("opcoes", { mode: "json" }).$type<EsquemasJson["OpcoesCampo"]>(),
    /** Na lista: de onde vêm os valores */
    lista: text("lista"),
    /** A explicação que aparece na tela */
    ajuda: text("ajuda"),
    /** Na referência: a tabela */
    aponta_para: text("aponta_para"),
    /** Obrigatório */
    obrigatorio: integer("obrigatorio", { mode: "boolean" }).notNull().default(sql`0`),
    /** Não vai para o agente nem para consulta */
    sigiloso: integer("sigiloso", { mode: "boolean" }).notNull().default(sql`0`),
    /** Tirado da tela; o dado continua guardado */
    escondido: integer("escondido", { mode: "boolean" }).notNull().default(sql`0`),
    /** O campo só nasce quando a tabela que ele aponta existir */
    so_se_existir: integer("so_se_existir", { mode: "boolean" }).notNull().default(sql`0`),
    /** Falso enquanto espera essa tabela */
    criado: integer("criado", { mode: "boolean" }).notNull().default(sql`1`),
    /** Posição */
    ordem: integer("ordem").notNull(),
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
    check("ck_definicao_campo__tipo_valores", sql`tipo IN ('texto', 'texto_longo', 'inteiro', 'decimal', 'dinheiro', 'sim_nao', 'data', 'data_hora', 'opcao', 'lista', 'link', 'arquivo', 'referencia', 'registro', 'json')`),
    check("ck_definicao_campo__opcoes_json", sql`json_valid(opcoes)`),
    check("ck_definicao_campo__obrigatorio_booleano", sql`obrigatorio IN (0, 1)`),
    check("ck_definicao_campo__sigiloso_booleano", sql`sigiloso IN (0, 1)`),
    check("ck_definicao_campo__escondido_booleano", sql`escondido IN (0, 1)`),
    check("ck_definicao_campo__so_se_existir_booleano", sql`so_se_existir IN (0, 1)`),
    check("ck_definicao_campo__criado_booleano", sql`criado IN (0, 1)`),
    check("ck_definicao_campo__opcao_tem_as_opcoes", sql`tipo <> 'opcao' OR opcoes IS NOT NULL`),
    check("ck_definicao_campo__referencia_diz_a_tabela", sql`(tipo = 'referencia') = (aponta_para IS NOT NULL)`),
    uniqueIndex("uq_definicao_campo__tabela_id_nome").on(t.tabela_id, t.nome).where(sql`excluido_em IS NULL`),
    index("ix_definicao_campo__tabela_id").on(t.tabela_id),
  ],
);

/** peca_instalada (registro): De que pacote veio cada peça e em que versão. */
export const peca_instalada = sqliteTable(
  "peca_instalada",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O pacote */
    pacote: text("pacote").notNull(),
    /** A versão dele */
    pacote_versao: text("pacote_versao").notNull(),
    /** Tipo da peça */
    peca: text("peca", { enum: ["etapa", "processo", "bloco", "funcao", "conexao", "esquema"] }).notNull(),
    /** Nome */
    peca_nome: text("peca_nome").notNull(),
    /** Versão instalada */
    versao: integer("versao").notNull(),
    /** Como a peça veio. Comparar com a de hoje mostra o que a empresa mudou */
    original: text("original", { mode: "json" }).$type<EsquemasJson["PecaPacote"]>().notNull(),
    /** O que uma atualização mudou no mesmo lugar que a empresa; espera a escolha */
    pendente: text("pendente", { mode: "json" }).$type<EsquemasJson["EscolhasPacote"]>(),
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
    check("ck_peca_instalada__peca_valores", sql`peca IN ('etapa', 'processo', 'bloco', 'funcao', 'conexao', 'esquema')`),
    check("ck_peca_instalada__original_json", sql`json_valid(original)`),
    check("ck_peca_instalada__pendente_json", sql`json_valid(pendente)`),
    uniqueIndex("uq_peca_instalada__peca_peca_nome").on(t.peca, t.peca_nome).where(sql`excluido_em IS NULL`),
  ],
);

// ====================================================================================================
// execucao
// ====================================================================================================

/** bloco_aplicado (registro): Um bloco em uso, com tudo o que recebeu. O mapa e a versão de cada processo ficam congelados. */
export const bloco_aplicado = sqliteTable(
  "bloco_aplicado",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A versão exata */
    versao_bloco_id: text("versao_bloco_id").notNull().references((): AnySQLiteColumn => versao_bloco.id),
    /** O mapa e a versão de cada processo na hora em que começou */
    congelado: text("congelado", { mode: "json" }).$type<EsquemasJson["BlocoCongelado"]>().notNull(),
    /** O que recebeu */
    recebe: text("recebe", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro é o trabalho */
    assunto_id: text("assunto_id"),
    /** Situação */
    estado: text("estado", { enum: ["em_andamento", "concluido", "dispensado"] }).notNull().default(sql`'em_andamento'`),
    /** Por que foi dispensado */
    motivo_dispensa: text("motivo_dispensa"),
    /** Nada anda e nada espera uma pessoa: precisa de você */
    parado_desde: text("parado_desde"),
    /** Como nasceu; centralizador = o centralizador do assunto começou, por um item */
    origem: text("origem", { enum: ["manual", "rotina", "gatilho", "efeito_de_etapa", "sugestao", "bloco", "centralizador"] }).notNull().default(sql`'manual'`),
    /** O gatilho */
    gatilho_id: text("gatilho_id").references((): AnySQLiteColumn => gatilho_evento.id),
    /** O evento que disparou */
    evento_origem_id: text("evento_origem_id").references((): AnySQLiteColumn => evento_sistema.id),
    /** Quando terminou */
    concluido_em: text("concluido_em"),
    /** O item do centralizador que o começou */
    item_id: text("item_id").references((): AnySQLiteColumn => mh_item.id),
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
    check("ck_bloco_aplicado__congelado_json", sql`json_valid(congelado)`),
    check("ck_bloco_aplicado__recebe_json", sql`json_valid(recebe)`),
    check("ck_bloco_aplicado__estado_valores", sql`estado IN ('em_andamento', 'concluido', 'dispensado')`),
    check("ck_bloco_aplicado__origem_valores", sql`origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco', 'centralizador')`),
    check("ck_bloco_aplicado__dispensado_tem_motivo", sql`estado <> 'dispensado' OR motivo_dispensa IS NOT NULL`),
    check("ck_bloco_aplicado__concluido_tem_data", sql`estado <> 'concluido' OR concluido_em IS NOT NULL`),
    check("ck_bloco_aplicado__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    check("ck_bloco_aplicado__gatilho_diz_qual_evento", sql`origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)`),
    check("ck_bloco_aplicado__o_centralizador_diz_o_item", sql`(origem = 'centralizador') = (item_id IS NOT NULL)`),
    uniqueIndex("uq_bloco_aplicado__gatilho_id_evento_origem_id").on(t.gatilho_id, t.evento_origem_id).where(sql`excluido_em IS NULL AND evento_origem_id IS NOT NULL`),
    uniqueIndex("uq_bloco_aplicado__item_id").on(t.item_id).where(sql`excluido_em IS NULL AND item_id IS NOT NULL`),
    index("ix_bloco_aplicado__estado_parado_desde").on(t.estado, t.parado_desde),
    index("ix_bloco_aplicado__assunto_entidade_assunto_id_estado_b55e38").on(t.assunto_entidade, t.assunto_id, t.estado, t.criado_em),
    index("ix_bloco_aplicado__versao_bloco_id").on(t.versao_bloco_id),
    index("ix_bloco_aplicado__gatilho_id").on(t.gatilho_id),
    index("ix_bloco_aplicado__evento_origem_id").on(t.evento_origem_id),
    index("ix_bloco_aplicado__item_id").on(t.item_id),
  ],
);

/** processo_aplicado (registro): A cópia de uma versão de um processo, em uso. Pode rodar sozinha ou dentro de um bloco, e nem sempre é sobre um registro da empresa. */
export const processo_aplicado = sqliteTable(
  "processo_aplicado",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A versão exata */
    versao_modelo_id: text("versao_modelo_id").notNull().references((): AnySQLiteColumn => versao_modelo_processo.id),
    /** Cópia congelada do processo */
    congelado: text("congelado", { mode: "json" }).$type<EsquemasJson["Processo"]>().notNull(),
    /** Setor */
    setor_id: text("setor_id").references((): AnySQLiteColumn => setor.id),
    /** O que recebeu */
    recebe: text("recebe", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** Situação */
    estado: text("estado", { enum: ["planejado", "em_andamento", "concluido", "dispensado"] }).notNull().default(sql`'planejado'`),
    /** Por que foi dispensado */
    motivo_dispensa: text("motivo_dispensa"),
    /** Âncora */
    ancora: text("ancora", { enum: ["inicio", "entrega", "nenhuma"] }).notNull(),
    /** De onde vem a data; bloco = de outro processo, mais a folga */
    origem_ancora: text("origem_ancora", { enum: ["manual", "evento", "recorrencia", "registro", "bloco"] }),
    /** Para a frente ou para trás */
    direcao: text("direcao", { enum: ["para_frente", "para_tras"] }),
    /** Ordena a fila e os atrasos */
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
    origem: text("origem", { enum: ["manual", "rotina", "gatilho", "efeito_de_etapa", "sugestao", "bloco"] }).notNull().default(sql`'manual'`),
    /** O gatilho */
    gatilho_id: text("gatilho_id").references((): AnySQLiteColumn => gatilho_evento.id),
    /** O evento que disparou */
    evento_origem_id: text("evento_origem_id").references((): AnySQLiteColumn => evento_sistema.id),
    /** A etapa cujo efeito o criou */
    etapa_origem_id: text("etapa_origem_id").references((): AnySQLiteColumn => etapa.id),
    /** O registro que o ancora: tabela */
    registro_origem_entidade: text("registro_origem_entidade"),
    /** O registro que o ancora */
    registro_origem_id: text("registro_origem_id"),
    /** Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro é o trabalho */
    assunto_id: text("assunto_id"),
    /** O bloco, quando faz parte de um */
    bloco_aplicado_id: text("bloco_aplicado_id").references((): AnySQLiteColumn => bloco_aplicado.id),
    /** O lugar dele no bloco */
    lugar: text("lugar"),
    /** Que item da lista ele cuida: 0 é o tronco; 0.3 é o terceiro item */
    ramo: text("ramo"),
    /** Como terminou, entre os resultados do processo */
    resultado: text("resultado"),
    /** Quando começou de verdade */
    iniciado_em: text("iniciado_em"),
    /** Quando terminou de verdade */
    concluido_em: text("concluido_em"),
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
    check("ck_processo_aplicado__congelado_json", sql`json_valid(congelado)`),
    check("ck_processo_aplicado__recebe_json", sql`json_valid(recebe)`),
    check("ck_processo_aplicado__estado_valores", sql`estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')`),
    check("ck_processo_aplicado__ancora_valores", sql`ancora IN ('inicio', 'entrega', 'nenhuma')`),
    check("ck_processo_aplicado__origem_ancora_valores", sql`origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'bloco')`),
    check("ck_processo_aplicado__direcao_valores", sql`direcao IN ('para_frente', 'para_tras')`),
    check("ck_processo_aplicado__tipo_prazo_valores", sql`tipo_prazo IN ('rigido', 'flexivel')`),
    check("ck_processo_aplicado__origem_valores", sql`origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco')`),
    check("ck_processo_aplicado__dispensado_tem_motivo", sql`estado <> 'dispensado' OR motivo_dispensa IS NOT NULL`),
    check("ck_processo_aplicado__bloco_lugar_e_ramo_vem_juntos", sql`(bloco_aplicado_id IS NULL AND lugar IS NULL AND ramo IS NULL) OR (bloco_aplicado_id IS NOT NULL AND lugar IS NOT NULL AND ramo IS NOT NULL)`),
    check("ck_processo_aplicado__origem_bloco_e_de_quem_esta_num_bloco", sql`(origem = 'bloco') = (bloco_aplicado_id IS NOT NULL)`),
    check("ck_processo_aplicado__concluido_tem_resultado_e_data", sql`estado <> 'concluido' OR (resultado IS NOT NULL AND concluido_em IS NOT NULL)`),
    check("ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb", sql`(ancora = 'nenhuma') = (direcao IS NULL)`),
    check("ck_processo_aplicado__gatilho_diz_qual_evento", sql`origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)`),
    check("ck_processo_aplicado__efeito_de_etapa_diz_qual_etapa", sql`origem <> 'efeito_de_etapa' OR etapa_origem_id IS NOT NULL`),
    check("ck_processo_aplicado__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    uniqueIndex("uq_processo_aplicado__gatilho_id_evento_origem_id").on(t.gatilho_id, t.evento_origem_id).where(sql`excluido_em IS NULL AND evento_origem_id IS NOT NULL`),
    index("ix_processo_aplicado__assunto_entidade_assunto_id_est_436979").on(t.assunto_entidade, t.assunto_id, t.estado, t.criado_em),
    index("ix_processo_aplicado__estado_tipo_prazo_prazo_final").on(t.estado, t.tipo_prazo, t.prazo_final),
    index("ix_processo_aplicado__ancora_estado_prioridade").on(t.ancora, t.estado, t.prioridade),
    index("ix_processo_aplicado__bloco_aplicado_id_ramo_lugar").on(t.bloco_aplicado_id, t.ramo, t.lugar),
    index("ix_processo_aplicado__registro_origem_entidade_regist_815858").on(t.registro_origem_entidade, t.registro_origem_id),
    index("ix_processo_aplicado__versao_modelo_id").on(t.versao_modelo_id),
    index("ix_processo_aplicado__setor_id").on(t.setor_id),
    index("ix_processo_aplicado__gatilho_id").on(t.gatilho_id),
    index("ix_processo_aplicado__evento_origem_id").on(t.evento_origem_id),
    index("ix_processo_aplicado__etapa_origem_id").on(t.etapa_origem_id),
  ],
);

/** ligacao_aplicada (registro): Cada ligação do bloco que já foi acionada. É o que garante que um processo nunca começa duas vezes pela mesma ligação. */
export const ligacao_aplicada = sqliteTable(
  "ligacao_aplicada",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O bloco */
    bloco_aplicado_id: text("bloco_aplicado_id").notNull().references((): AnySQLiteColumn => bloco_aplicado.id),
    /** Qual ligação do mapa */
    ligacao: text("ligacao").notNull(),
    /** O processo que acionou */
    de_processo_id: text("de_processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** Para onde vai */
    para_lugar: text("para_lugar").notNull(),
    /** O ramo de quem vai receber */
    ramo: text("ramo").notNull(),
    /** A posição na lista; 0 quando não é lista */
    item: integer("item").notNull().default(sql`0`),
    /** Situação */
    estado: text("estado", { enum: ["esperando_data", "esperando_outros", "cumprida", "descartada"] }).notNull(),
    /** Quando a folga termina */
    comeca_em: text("comeca_em"),
    /** O que vai para o próximo */
    passa: text("passa", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** O processo que ela começou */
    processo_criado_id: text("processo_criado_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** Por que foi descartada */
    motivo: text("motivo"),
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
    check("ck_ligacao_aplicada__estado_valores", sql`estado IN ('esperando_data', 'esperando_outros', 'cumprida', 'descartada')`),
    check("ck_ligacao_aplicada__passa_json", sql`json_valid(passa)`),
    check("ck_ligacao_aplicada__cumprida_ou_descartada_com_motivo", sql`estado <> 'descartada' OR motivo IS NOT NULL`),
    uniqueIndex("uq_ligacao_aplicada__de_processo_id_ligacao_item").on(t.de_processo_id, t.ligacao, t.item).where(sql`excluido_em IS NULL`),
    uniqueIndex("uq_ligacao_aplicada__bloco_aplicado_id_ramo").on(t.bloco_aplicado_id, t.ramo).where(sql`excluido_em IS NULL AND item > 0`),
    index("ix_ligacao_aplicada__estado_comeca_em").on(t.estado, t.comeca_em),
    index("ix_ligacao_aplicada__bloco_aplicado_id_para_lugar_ram_3cb051").on(t.bloco_aplicado_id, t.para_lugar, t.ramo, t.estado),
    index("ix_ligacao_aplicada__de_processo_id").on(t.de_processo_id),
    index("ix_ligacao_aplicada__processo_criado_id").on(t.processo_criado_id),
  ],
);

/** etapa (registro): Uma etapa em uso, dentro de um processo ou avulsa. */
export const etapa = sqliteTable(
  "etapa",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo; vazio na avulsa */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação) */
    registro_origem_entidade: text("registro_origem_entidade"),
    /** De onde veio a avulsa */
    registro_origem_id: text("registro_origem_id"),
    /** Setor, na avulsa */
    setor_id: text("setor_id").references((): AnySQLiteColumn => setor.id),
    /** Na avulsa: a etapa da biblioteca */
    versao_modelo_id: text("versao_modelo_id").references((): AnySQLiteColumn => versao_modelo_etapa.id),
    /** O nome curto no processo */
    apelido: text("apelido"),
    /** No processo: a ordem */
    posicao: integer("posicao"),
    /** Situação */
    estado: text("estado", { enum: ["bloqueada", "pronta", "esperando", "em_andamento", "concluida", "dispensada"] }).notNull().default(sql`'bloqueada'`),
    /** Prazo */
    prazo: text("prazo"),
    /** Quando precisa começar */
    inicio_previsto: text("inicio_previsto"),
    /** Prioridade */
    prioridade: integer("prioridade"),
    /** A pessoa responsável */
    responsavel_id: text("responsavel_id").references((): AnySQLiteColumn => ator.id),
    /** Minutos */
    estimativa: integer("estimativa"),
    /** O que recebeu, já com os valores */
    recebido: text("recebido", { mode: "json" }).$type<EsquemasJson["ValoresEntradas"]>(),
    /** O que entregou */
    entregue: text("entregue", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>(),
    /** Quem reservou (fila do agente) */
    reservada_por_id: text("reservada_por_id").references((): AnySQLiteColumn => ator.id),
    /** Até quando vale a reserva */
    reservada_ate: text("reservada_ate"),
    /** Usa as Skills */
    usa_skills: integer("usa_skills", { mode: "boolean" }).notNull().default(sql`1`),
    /** Conversa nova ou continuação, e o que incluir */
    contexto: text("contexto", { mode: "json" }).$type<EsquemasJson["ContextoTarefa"]>(),
    /** A última falha */
    motivo_falha: text("motivo_falha"),
    /** Quando um teste do ponto a devolveu */
    motivo_reabertura: text("motivo_reabertura"),
    /** Por que foi dispensada */
    motivo_dispensa: text("motivo_dispensa"),
    /** O nome na tela */
    nome: text("nome").notNull(),
    /** Quem faz */
    quem: text("quem", { enum: ["pessoa", "agente", "funcao"] }).notNull(),
    /** Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro é o trabalho */
    assunto_id: text("assunto_id"),
    /** Só no agente: a lista de agentes e modelos, e o que fazer quando acaba o limite */
    modelos: text("modelos", { mode: "json" }).$type<EsquemasJson["ModelosEtapa"]>(),
    /** O que falta para andar; data = a etapa começa dias depois da anterior; context = falta uma parte do context do assunto */
    espera_por: text("espera_por", { enum: ["entrada", "conexao", "esquema_desligado", "limite_de_uso", "computador", "autorizacao", "bloco", "data", "context"] }),
    /** Explicação para você */
    espera_detalhe: text("espera_detalhe"),
    /** Quando tentar de novo sozinho */
    espera_ate: text("espera_ate"),
    /** Quantas vezes o agente pode tentar */
    tentativas: integer("tentativas").notNull().default(sql`1`),
    /** Quantas falhas já houve */
    tentativas_usadas: integer("tentativas_usadas").notNull().default(sql`0`),
    /** Sobe quando você manda refazer */
    rodada: integer("rodada").notNull().default(sql`1`),
    /** Quando terminou */
    concluida_em: text("concluida_em"),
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
    check("ck_etapa__estado_valores", sql`estado IN ('bloqueada', 'pronta', 'esperando', 'em_andamento', 'concluida', 'dispensada')`),
    check("ck_etapa__recebido_json", sql`json_valid(recebido)`),
    check("ck_etapa__entregue_json", sql`json_valid(entregue)`),
    check("ck_etapa__usa_skills_booleano", sql`usa_skills IN (0, 1)`),
    check("ck_etapa__contexto_json", sql`json_valid(contexto)`),
    check("ck_etapa__quem_valores", sql`quem IN ('pessoa', 'agente', 'funcao')`),
    check("ck_etapa__modelos_json", sql`json_valid(modelos)`),
    check("ck_etapa__espera_por_valores", sql`espera_por IN ('entrada', 'conexao', 'esquema_desligado', 'limite_de_uso', 'computador', 'autorizacao', 'bloco', 'data', 'context')`),
    check("ck_etapa__dentro_de_um_processo_tem_apelido_e_posicao", sql`processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)`),
    check("ck_etapa__avulsa_vem_da_biblioteca", sql`processo_id IS NOT NULL OR versao_modelo_id IS NOT NULL`),
    check("ck_etapa__reserva_tem_quem_e_ate_quando", sql`(reservada_por_id IS NULL) = (reservada_ate IS NULL)`),
    check("ck_etapa__dispensada_tem_motivo", sql`estado <> 'dispensada' OR motivo_dispensa IS NOT NULL`),
    check("ck_etapa__esperando_diz_o_que_falta_e_so_ela", sql`(estado = 'esperando') = (espera_por IS NOT NULL)`),
    check("ck_etapa__so_o_agente_tem_modelos", sql`modelos IS NULL OR quem = 'agente'`),
    check("ck_etapa__tentativas_nao_negativas", sql`tentativas >= 1 AND tentativas_usadas >= 0`),
    check("ck_etapa__concluida_entregou_e_tem_data", sql`estado <> 'concluida' OR (entregue IS NOT NULL AND concluida_em IS NOT NULL)`),
    check("ck_etapa__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    check("ck_etapa__origem_com_tabela_e_registro_juntos", sql`(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`),
    uniqueIndex("uq_etapa__processo_id_apelido").on(t.processo_id, t.apelido).where(sql`excluido_em IS NULL AND processo_id IS NOT NULL`),
    index("ix_etapa__estado_quem_prioridade_prazo").on(t.estado, t.quem, t.prioridade, t.prazo),
    index("ix_etapa__processo_id_posicao").on(t.processo_id, t.posicao),
    index("ix_etapa__estado_prazo").on(t.estado, t.prazo),
    index("ix_etapa__estado_espera_ate").on(t.estado, t.espera_ate),
    index("ix_etapa__assunto_entidade_assunto_id_estado").on(t.assunto_entidade, t.assunto_id, t.estado),
    index("ix_etapa__setor_id").on(t.setor_id),
    index("ix_etapa__versao_modelo_id").on(t.versao_modelo_id),
    index("ix_etapa__responsavel_id").on(t.responsavel_id),
    index("ix_etapa__reservada_por_id").on(t.reservada_por_id),
  ],
);

/** ponto_ancoragem (registro): O ponto de controle em uso, que trava o trecho seguinte. */
export const ponto_ancoragem = sqliteTable(
  "ponto_ancoragem",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo */
    processo_id: text("processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** Copiado do processo */
    nome: text("nome").notNull(),
    /** O nome curto no processo */
    apelido: text("apelido").notNull(),
    /** A ordem no processo */
    posicao: integer("posicao").notNull(),
    /** Situação */
    estado: text("estado", { enum: ["inativo", "aguardando_validacao", "aprovado", "reprovado", "liberado_forcado", "parado"] }).notNull().default(sql`'inativo'`),
    /** Etapas críticas do trecho */
    foco: text("foco", { mode: "json" }).$type<EsquemasJson["ListaApelidos"]>(),
    /** Prazo para você validar */
    prazo_validacao: text("prazo_validacao"),
    /** Só as suas reprovações */
    tentativas: integer("tentativas").notNull().default(sql`0`),
    /** Última reprovação */
    motivo_reprovacao: text("motivo_reprovacao"),
    /** Por hook; vazio se o ponto não tem testes */
    acompanhamento_testes: text("acompanhamento_testes", { mode: "json" }).$type<EsquemasJson["AcompanhamentoTestes"]>(),
    /** O que o agente juntou para você decidir */
    preparo: text("preparo", { mode: "json" }).$type<EsquemasJson["PreparoPonto"]>(),
    /** Quando o preparo foi gravado */
    preparado_em: text("preparado_em"),
    /** Você ou, num ponto com testes configurados, o sistema */
    liberado_por_id: text("liberado_por_id").references((): AnySQLiteColumn => ator.id),
    /** Quando foi liberado */
    liberado_em: text("liberado_em"),
    /** O que mostra para você decidir */
    recebido: text("recebido", { mode: "json" }).$type<EsquemasJson["ValoresEntradas"]>(),
    /** O que você decidiu e registrou */
    entregue: text("entregue", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>(),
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
    check("ck_ponto_ancoragem__recebido_json", sql`json_valid(recebido)`),
    check("ck_ponto_ancoragem__entregue_json", sql`json_valid(entregue)`),
    check("ck_ponto_ancoragem__liberado_diz_quem_e_quando", sql`estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)`),
    check("ck_ponto_ancoragem__tentativas_nao_negativas", sql`tentativas >= 0`),
    check("ck_ponto_ancoragem__preparo_tem_a_data", sql`(preparo IS NULL) = (preparado_em IS NULL)`),
    uniqueIndex("uq_ponto_ancoragem__processo_id_apelido").on(t.processo_id, t.apelido).where(sql`excluido_em IS NULL`),
    index("ix_ponto_ancoragem__estado_prazo_validacao").on(t.estado, t.prazo_validacao),
    index("ix_ponto_ancoragem__processo_id_posicao").on(t.processo_id, t.posicao),
    index("ix_ponto_ancoragem__liberado_por_id").on(t.liberado_por_id),
  ],
);

/** item_validacao (registro): Cada conferência dentro do ponto. */
export const item_validacao = sqliteTable(
  "item_validacao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O ponto */
    ponto_id: text("ponto_id").notNull().references((): AnySQLiteColumn => ponto_ancoragem.id),
    /** O que conferir */
    texto: text("texto").notNull(),
    /** Quem confere */
    origem: text("origem", { enum: ["usuario", "externo"] }).notNull().default(sql`'usuario'`),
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
    check("ck_item_validacao__origem_valores", sql`origem IN ('usuario', 'externo')`),
    check("ck_item_validacao__cumprido_booleano", sql`cumprido IN (0, 1)`),
    check("ck_item_validacao__decidido_diz_quem_e_quando", sql`cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL)`),
    index("ix_item_validacao__ponto_id").on(t.ponto_id),
    index("ix_item_validacao__decidido_por_id").on(t.decidido_por_id),
  ],
);

/** resultado_teste (inclusao): Cada vez que um hook de um ponto roda. */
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
    /** As etapas que voltaram */
    etapas_devolvidas: text("etapas_devolvidas", { mode: "json" }).$type<EsquemasJson["ListaApelidos"]>().notNull(),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_resultado_teste__passou_booleano", sql`passou IN (0, 1)`),
    check("ck_resultado_teste__etapas_devolvidas_json", sql`json_valid(etapas_devolvidas)`),
    check("ck_resultado_teste__falha_tem_motivo", sql`passou OR motivo IS NOT NULL`),
    index("ix_resultado_teste__ponto_id_criado_em").on(t.ponto_id, t.criado_em),
  ],
);

/** sessao_agente (registro): Um período de trabalho do agente na fila. */
export const sessao_agente = sqliteTable(
  "sessao_agente",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O agente */
    ator_id: text("ator_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** A ferramenta de IA da sessão */
    ferramenta: text("ferramenta").notNull(),
    /** O que acordou a sessão */
    acionada_por: text("acionada_por", { enum: ["aviso", "mensagem", "botao", "rotina"] }).notNull(),
    /** Início */
    inicio: text("inicio").notNull(),
    /** Fim */
    fim: text("fim"),
    /** Quantas etapas */
    etapas_feitas: integer("etapas_feitas").notNull().default(sql`0`),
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

/** execucao (registro): Cada vez que alguém trabalha numa etapa: você, o agente ou uma função. */
export const execucao = sqliteTable(
  "execucao",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A etapa */
    etapa_id: text("etapa_id").notNull().references((): AnySQLiteColumn => etapa.id),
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
    /** O que recebeu */
    recebido: text("recebido", { mode: "json" }).$type<EsquemasJson["ValoresEntradas"]>(),
    /** O que entregou */
    entregue: text("entregue", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>(),
    /** Só quando foi o agente: a ferramenta de IA */
    ferramenta: text("ferramenta"),
    /** O modelo usado */
    modelo: text("modelo"),
    /** O que a ferramenta informou de uso */
    consumo: text("consumo", { mode: "json" }).$type<EsquemasJson["ConsumoExecucao"]>(),
    /** Ferramenta do passo e prompt usados */
    ferramenta_e_prompt: text("ferramenta_e_prompt", { mode: "json" }).$type<EsquemasJson["FerramentaPrompt"]>(),
    /** Por que falhou */
    motivo_falha: text("motivo_falha"),
    /** A rodada da etapa */
    rodada: integer("rodada").notNull().default(sql`1`),
    /** O agente ou modelo que devia ter feito, quando houve troca */
    no_lugar_de: text("no_lugar_de"),
    /** Por que trocou */
    motivo_troca: text("motivo_troca"),
    /** Funções chamadas e arquivos lidos, contados */
    chamadas: text("chamadas", { mode: "json" }).$type<EsquemasJson["ResumoChamadas"]>(),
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
    check("ck_execucao__recebido_json", sql`json_valid(recebido)`),
    check("ck_execucao__entregue_json", sql`json_valid(entregue)`),
    check("ck_execucao__consumo_json", sql`json_valid(consumo)`),
    check("ck_execucao__ferramenta_e_prompt_json", sql`json_valid(ferramenta_e_prompt)`),
    check("ck_execucao__chamadas_json", sql`json_valid(chamadas)`),
    check("ck_execucao__terminada_tem_fim", sql`resultado IS NULL OR fim IS NOT NULL`),
    check("ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta", sql`sessao_id IS NULL OR ferramenta IS NOT NULL`),
    check("ck_execucao__falha_tem_motivo", sql`resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL`),
    check("ck_execucao__troca_tem_motivo", sql`(no_lugar_de IS NULL) = (motivo_troca IS NULL)`),
    index("ix_execucao__etapa_id_inicio").on(t.etapa_id, t.inicio),
    index("ix_execucao__resultado_inicio").on(t.resultado, t.inicio),
    index("ix_execucao__ator_id").on(t.ator_id),
    index("ix_execucao__sessao_id").on(t.sessao_id),
  ],
);

/** ajuste (inclusao): Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste. */
export const ajuste = sqliteTable(
  "ajuste",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo… */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** O que muda */
    operacao: text("operacao", { enum: ["adicionar", "remover", "alterar_prazo", "alterar_tipo_prazo", "alterar_quem", "alterar_modelo", "desativar_skills", "liberar_ponto", "alterar_testes", "alterar_contexto", "alterar_tentativas", "alterar_parametro", "seguir_ligacao", "descartar_ligacao"] }).notNull(),
    /** O apelido da etapa ou do ponto, a ligação, ou o próprio processo */
    alvo: text("alvo").notNull(),
    /** O novo valor */
    valor: text("valor", { mode: "json" }).$type<EsquemasJson["ValorAjuste"]>(),
    /** Por quê */
    justificativa: text("justificativa").notNull(),
    /** Como entrou */
    por_onde: text("por_onde", { enum: ["editor", "texto", "json", "sugestao"] }).notNull(),
    /** …ou o bloco */
    bloco_aplicado_id: text("bloco_aplicado_id").references((): AnySQLiteColumn => bloco_aplicado.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_ajuste__operacao_valores", sql`operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_quem', 'alterar_modelo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_tentativas', 'alterar_parametro', 'seguir_ligacao', 'descartar_ligacao')`),
    check("ck_ajuste__valor_json", sql`json_valid(valor)`),
    check("ck_ajuste__por_onde_valores", sql`por_onde IN ('editor', 'texto', 'json', 'sugestao')`),
    check("ck_ajuste__um_processo_ou_um_bloco", sql`(processo_id IS NULL) <> (bloco_aplicado_id IS NULL)`),
    index("ix_ajuste__processo_id_criado_em").on(t.processo_id, t.criado_em),
    index("ix_ajuste__bloco_aplicado_id_criado_em").on(t.bloco_aplicado_id, t.criado_em),
  ],
);

/** entrega (registro): Cada versão de uma peça. Uma peça com 8 imagens é uma versão só. */
export const entrega = sqliteTable(
  "entrega",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O processo que a produziu */
    processo_id: text("processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** O bloco */
    bloco_aplicado_id: text("bloco_aplicado_id").references((): AnySQLiteColumn => bloco_aplicado.id),
    /** O item do bloco */
    ramo: text("ramo"),
    /** A peça dentro do bloco: o lugar onde ela nasceu */
    peca: text("peca").notNull(),
    /** 1, 2, 3… */
    versao: integer("versao").notNull(),
    /** Tudo o que a peça tem. O que não mudou vem da versão anterior */
    itens: text("itens", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>().notNull(),
    /** Situação */
    situacao: text("situacao", { enum: ["pronta", "aprovada", "mudanca_pedida", "substituida"] }).notNull().default(sql`'pronta'`),
    /** A versão anterior */
    anterior_id: text("anterior_id").references((): AnySQLiteColumn => entrega.id),
    /** Modelo, foto, tema */
    veio_de: text("veio_de", { mode: "json" }).$type<EsquemasJson["OrigemEntrega"]>(),
    /** O processo que aprovou ou pediu mudança */
    decidida_por_processo_id: text("decidida_por_processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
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
    check("ck_entrega__itens_json", sql`json_valid(itens)`),
    check("ck_entrega__situacao_valores", sql`situacao IN ('pronta', 'aprovada', 'mudanca_pedida', 'substituida')`),
    check("ck_entrega__veio_de_json", sql`json_valid(veio_de)`),
    check("ck_entrega__a_primeira_nao_tem_anterior_as_outras_tem", sql`(versao = 1) = (anterior_id IS NULL)`),
    check("ck_entrega__decidida_diz_por_qual_processo", sql`situacao NOT IN ('aprovada', 'mudanca_pedida') OR decidida_por_processo_id IS NOT NULL`),
    check("ck_entrega__versao_comeca_em_1", sql`versao >= 1`),
    uniqueIndex("uq_entrega__processo_id").on(t.processo_id).where(sql`excluido_em IS NULL`),
    uniqueIndex("uq_entrega__bloco_aplicado_id_ramo_peca_versao").on(t.bloco_aplicado_id, t.ramo, t.peca, t.versao).where(sql`excluido_em IS NULL AND bloco_aplicado_id IS NOT NULL`),
    index("ix_entrega__situacao_criado_em").on(t.situacao, t.criado_em),
    index("ix_entrega__processo_id").on(t.processo_id),
    index("ix_entrega__bloco_aplicado_id").on(t.bloco_aplicado_id),
    index("ix_entrega__anterior_id").on(t.anterior_id),
    index("ix_entrega__decidida_por_processo_id").on(t.decidida_por_processo_id),
  ],
);

/** arquivo (registro): Um arquivo que mora no serviço de arquivos. O sistema guarda só o endereço e a marca de conferência. */
export const arquivo = sqliteTable(
  "arquivo",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O serviço */
    conexao_id: text("conexao_id").notNull().references((): AnySQLiteColumn => conexao.id),
    /** O id lá */
    id_externo: text("id_externo").notNull(),
    /** Nome */
    nome: text("nome").notNull(),
    /** Imagem, PDF, vídeo */
    tipo_conteudo: text("tipo_conteudo"),
    /** Bytes */
    tamanho: integer("tamanho"),
    /** A impressão digital do arquivo: se mudar, o sistema percebe */
    marca: text("marca"),
    /** Última conferência */
    conferido_em: text("conferido_em"),
    /** A etapa que o enviou */
    etapa_id: text("etapa_id").references((): AnySQLiteColumn => etapa.id),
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
    uniqueIndex("uq_arquivo__conexao_id_id_externo_marca").on(t.conexao_id, t.id_externo, t.marca).where(sql`excluido_em IS NULL`),
    index("ix_arquivo__etapa_id").on(t.etapa_id),
    index("ix_arquivo__conexao_id").on(t.conexao_id),
  ],
);

/** informacao_compartilhada (registro): O que passa de um processo para outro que não é vizinho. Vale só enquanto o bloco anda. */
export const informacao_compartilhada = sqliteTable(
  "informacao_compartilhada",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O bloco */
    bloco_aplicado_id: text("bloco_aplicado_id").notNull().references((): AnySQLiteColumn => bloco_aplicado.id),
    /** O item do bloco: cada um tem o seu valor */
    ramo: text("ramo").notNull(),
    /** O nome */
    chave: text("chave").notNull(),
    /** O valor, ou o endereço dele */
    valor: text("valor", { mode: "json" }).$type<EsquemasJson["ValorQualquer"]>().notNull(),
    /** O processo que gravou */
    gravada_por_id: text("gravada_por_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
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
    check("ck_informacao_compartilhada__valor_json", sql`json_valid(valor)`),
    uniqueIndex("uq_informacao_compartilhada__bloco_aplicado_id_ramo_chave").on(t.bloco_aplicado_id, t.ramo, t.chave).where(sql`excluido_em IS NULL`),
    index("ix_informacao_compartilhada__bloco_aplicado_id").on(t.bloco_aplicado_id),
    index("ix_informacao_compartilhada__gravada_por_id").on(t.gravada_por_id),
  ],
);

/** aprendizado (registro): Uma correção sua que virou regra, depois que você aprovou. */
export const aprendizado = sqliteTable(
  "aprendizado",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A regra, em uma frase */
    texto: text("texto").notNull(),
    /** Até onde vale */
    vale_em: text("vale_em", { enum: ["etapa", "processo", "setor", "tudo"] }).notNull(),
    /** Qual etapa, processo ou setor */
    vale_nome: text("vale_nome"),
    /** Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro é o trabalho */
    assunto_id: text("assunto_id"),
    /** Só o ativo vai para o agente */
    estado: text("estado", { enum: ["proposto", "ativo", "desligado", "recusado"] }).notNull().default(sql`'proposto'`),
    /** A decisão de onde veio */
    ponto_id: text("ponto_id").references((): AnySQLiteColumn => ponto_ancoragem.id),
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
    check("ck_aprendizado__vale_em_valores", sql`vale_em IN ('etapa', 'processo', 'setor', 'tudo')`),
    check("ck_aprendizado__estado_valores", sql`estado IN ('proposto', 'ativo', 'desligado', 'recusado')`),
    check("ck_aprendizado__fora_do_geral_diz_onde_vale", sql`(vale_em = 'tudo') = (vale_nome IS NULL)`),
    check("ck_aprendizado__decidido_tem_data", sql`estado = 'proposto' OR decidido_em IS NOT NULL`),
    check("ck_aprendizado__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    index("ix_aprendizado__estado_vale_em_vale_nome").on(t.estado, t.vale_em, t.vale_nome),
    index("ix_aprendizado__ponto_id").on(t.ponto_id),
  ],
);

// ====================================================================================================
// assuntos
// ====================================================================================================

/** mh_parte_context (registro): Cada parte do context que a empresa define, com o processo dono: só ele grava essa parte, sempre depois de um ponto aprovado. */
export const mh_parte_context = sqliteTable(
  "mh_parte_context",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O nome da parte, como os processos leem: {{context.nome}} */
    nome: text("nome").notNull(),
    /** O que essa parte guarda */
    descricao: text("descricao"),
    /** O processo dono: o único que grava esta parte */
    modelo_processo_id: text("modelo_processo_id").notNull().references((): AnySQLiteColumn => modelo_processo.id),
    /** Desligada, ninguém grava nem lê */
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
    check("ck_mh_parte_context__ativa_booleano", sql`ativa IN (0, 1)`),
    uniqueIndex("uq_mh_parte_context__nome").on(t.nome).where(sql`excluido_em IS NULL`),
    index("ix_mh_parte_context__modelo_processo_id").on(t.modelo_processo_id),
  ],
);

/** mh_context (registro): O context do assunto, só a versão atual: uma linha por parte. É o que os processos leem. */
export const mh_context = sqliteTable(
  "mh_context",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Assunto e parte juntos: a consulta vai direto à linha, pelo índice */
    chave: text("chave").notNull(),
    /** Sobre que registro: a tabela. Vazio = a própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro */
    assunto_id: text("assunto_id"),
    /** A parte */
    parte_id: text("parte_id").notNull().references((): AnySQLiteColumn => mh_parte_context.id),
    /** O que se sabe hoje, inteiro */
    conteudo: text("conteudo", { mode: "json" }).$type<EsquemasJson["ValorQualquer"]>().notNull(),
    /** Sobe a cada gravação; a mesma versão está no registro de alterações */
    versao: integer("versao").notNull().default(sql`1`),
    /** O processo dono que gravou por último */
    gravado_por_processo_id: text("gravado_por_processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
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
    check("ck_mh_context__conteudo_json", sql`json_valid(conteudo)`),
    check("ck_mh_context__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    check("ck_mh_context__versao_comeca_em_1", sql`versao >= 1`),
    uniqueIndex("uq_mh_context__chave").on(t.chave).where(sql`excluido_em IS NULL`),
    index("ix_mh_context__assunto_entidade_assunto_id").on(t.assunto_entidade, t.assunto_id),
    index("ix_mh_context__parte_id").on(t.parte_id),
    index("ix_mh_context__gravado_por_processo_id").on(t.gravado_por_processo_id),
  ],
);

/** mh_context_registro (inclusao): O registro de alterações do context: só cresce. Cada linha traz o texto novo completo da parte, o porquê, de onde veio e quem aprovou. A versão de uma data sai daqui. */
export const mh_context_registro = sqliteTable(
  "mh_context_registro",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Assunto e parte, como em mh_context */
    chave: text("chave").notNull(),
    /** Sobre que registro: a tabela. Vazio = a própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro */
    assunto_id: text("assunto_id"),
    /** A parte */
    parte_id: text("parte_id").notNull().references((): AnySQLiteColumn => mh_parte_context.id),
    /** A versão que nasceu aqui */
    versao: integer("versao").notNull(),
    /** O texto novo completo, e não só a diferença */
    conteudo: text("conteudo", { mode: "json" }).$type<EsquemasJson["ValorQualquer"]>().notNull(),
    /** Por que mudou */
    motivo: text("motivo").notNull(),
    /** O processo dono que gravou */
    processo_id: text("processo_id").notNull().references((): AnySQLiteColumn => processo_aplicado.id),
    /** O ponto aprovado que liberou a gravação */
    ponto_id: text("ponto_id").notNull().references((): AnySQLiteColumn => ponto_ancoragem.id),
    /** Quem aprovou o ponto */
    aprovado_por_id: text("aprovado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
    /** Quando foi criado */
    criado_em: text("criado_em").notNull(),
    /** Quem criou */
    criado_por_id: text("criado_por_id").notNull().references((): AnySQLiteColumn => ator.id),
  },
  (t) => [
    check("ck_mh_context_registro__conteudo_json", sql`json_valid(conteudo)`),
    check("ck_mh_context_registro__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    check("ck_mh_context_registro__versao_comeca_em_1", sql`versao >= 1`),
    uniqueIndex("uq_mh_context_registro__chave_versao").on(t.chave, t.versao),
    index("ix_mh_context_registro__parte_id").on(t.parte_id),
    index("ix_mh_context_registro__processo_id").on(t.processo_id),
    index("ix_mh_context_registro__ponto_id").on(t.ponto_id),
    index("ix_mh_context_registro__aprovado_por_id").on(t.aprovado_por_id),
  ],
);

/** mh_centralizador (registro): O centralizador de um assunto: um por assunto. Junta os itens de trabalho, os fatos gravados e o fechamento. */
export const mh_centralizador = sqliteTable(
  "mh_centralizador",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O assunto: tabela e registro; para a própria empresa, a palavra empresa */
    chave: text("chave").notNull(),
    /** Sobre que registro: a tabela. Vazio = a própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro */
    assunto_id: text("assunto_id"),
    /** Como aparece no painel */
    nome: text("nome").notNull(),
    /** O trabalho é para alguém de fora da empresa: os itens dele vêm antes dos internos na fila */
    de_fora: integer("de_fora", { mode: "boolean" }).notNull().default(sql`0`),
    /** Todos os itens terminaram e a conferência de fechamento passou. Um item novo reabre */
    fechado_em: text("fechado_em"),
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
    check("ck_mh_centralizador__de_fora_booleano", sql`de_fora IN (0, 1)`),
    check("ck_mh_centralizador__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    uniqueIndex("uq_mh_centralizador__chave").on(t.chave).where(sql`excluido_em IS NULL`),
    index("ix_mh_centralizador__fechado_em").on(t.fechado_em),
  ],
);

/** mh_item (registro): Cada item de trabalho de um assunto: que bloco, em que situação, o que recebeu, o que entregou e os prazos. É a tabela de estado do centralizador e o painel. */
export const mh_item = sqliteTable(
  "mh_item",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O centralizador */
    centralizador_id: text("centralizador_id").notNull().references((): AnySQLiteColumn => mh_centralizador.id),
    /** O tipo de bloco que faz o trabalho */
    bloco_id: text("bloco_id").notNull().references((): AnySQLiteColumn => bloco.id),
    /** Separa itens do mesmo bloco no mesmo assunto, um por item de lista; vazio no item único */
    chave: text("chave").notNull().default(sql`''`),
    /** O registro que pediu o trabalho, por exemplo um acordo fechado num esquema da empresa: a tabela. Os itens de um mesmo pedido formam o fluxo dele. Vazio = trabalho do assunto, sem pedido */
    pedido_entidade: text("pedido_entidade"),
    /** O registro que pediu o trabalho */
    pedido_id: text("pedido_id"),
    /** Num serviço que se repete, o período deste item (2027-02). Vazio = o item é feito uma vez só */
    periodo: text("periodo"),
    /** Pedido, bloco, período e chave juntos: o mesmo item nunca entra duas vezes no mesmo pedido e no mesmo período */
    chave_unica: text("chave_unica").notNull(),
    /** aguardando = falta um fato ou a data; liberado = pode começar; atrasado e em risco são calculados */
    situacao: text("situacao", { enum: ["aguardando", "liberado", "em_andamento", "concluido", "dispensado"] }).notNull().default(sql`'aguardando'`),
    /** Por que foi dispensado */
    motivo_dispensa: text("motivo_dispensa"),
    /** Quem pôs o item na lista */
    origem: text("origem", { enum: ["receita", "bloco", "pessoa", "outro_assunto", "rotina"] }).notNull(),
    /** A receita, quando veio dela */
    receita: text("receita"),
    /** O que o item recebeu ao entrar */
    recebe: text("recebe", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** O que o bloco entregou */
    entregue: text("entregue", { mode: "json" }).$type<EsquemasJson["ValoresSaidas"]>(),
    /** O prazo dado a este item */
    prazo_final: text("prazo_final"),
    /** O prazo que sai de trás para a frente, pela corrente de fatos e pelo tempo estimado de cada bloco */
    prazo_calculado: text("prazo_calculado"),
    /** Desempata a fila, depois da folga */
    prioridade: integer("prioridade"),
    /** O item que pediu este, no mesmo assunto ou em outro */
    item_pai_id: text("item_pai_id").references((): AnySQLiteColumn => mh_item.id),
    /** O fato que este item grava no item pai quando termina */
    devolve: text("devolve"),
    /** O bloco em uso que faz o trabalho */
    bloco_aplicado_id: text("bloco_aplicado_id").references((): AnySQLiteColumn => bloco_aplicado.id),
    /** Quando o bloco começou */
    iniciado_em: text("iniciado_em"),
    /** Quando o bloco terminou */
    concluido_em: text("concluido_em"),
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
    check("ck_mh_item__situacao_valores", sql`situacao IN ('aguardando', 'liberado', 'em_andamento', 'concluido', 'dispensado')`),
    check("ck_mh_item__origem_valores", sql`origem IN ('receita', 'bloco', 'pessoa', 'outro_assunto', 'rotina')`),
    check("ck_mh_item__recebe_json", sql`json_valid(recebe)`),
    check("ck_mh_item__entregue_json", sql`json_valid(entregue)`),
    check("ck_mh_item__dispensado_tem_motivo", sql`situacao <> 'dispensado' OR motivo_dispensa IS NOT NULL`),
    check("ck_mh_item__em_andamento_ou_concluido_tem_o_bloco", sql`situacao NOT IN ('em_andamento', 'concluido') OR (bloco_aplicado_id IS NOT NULL AND iniciado_em IS NOT NULL)`),
    check("ck_mh_item__concluido_tem_data", sql`situacao <> 'concluido' OR concluido_em IS NOT NULL`),
    check("ck_mh_item__receita_diz_qual", sql`origem <> 'receita' OR receita IS NOT NULL`),
    check("ck_mh_item__devolve_so_quem_tem_pai", sql`devolve IS NULL OR item_pai_id IS NOT NULL`),
    check("ck_mh_item__pedido_com_tabela_e_registro_juntos", sql`(pedido_entidade IS NULL) = (pedido_id IS NULL)`),
    uniqueIndex("uq_mh_item__chave_unica").on(t.chave_unica).where(sql`excluido_em IS NULL`),
    index("ix_mh_item__centralizador_id_situacao").on(t.centralizador_id, t.situacao),
    index("ix_mh_item__situacao_prazo_calculado").on(t.situacao, t.prazo_calculado),
    index("ix_mh_item__bloco_id_situacao_concluido_em").on(t.bloco_id, t.situacao, t.concluido_em),
    index("ix_mh_item__item_pai_id").on(t.item_pai_id),
    index("ix_mh_item__bloco_aplicado_id").on(t.bloco_aplicado_id),
    index("ix_mh_item__pedido_entidade_pedido_id").on(t.pedido_entidade, t.pedido_id),
  ],
);

/** mh_fato (registro): Cada fato do assunto (a marca, nas conversas): o que um bloco gravou ao terminar, como identidade aprovada. As regras precisa de e começa quando leem os fatos. Valem para todos os pedidos do assunto; com item, o fato vale só para aquele item. */
export const mh_fato = sqliteTable(
  "mh_fato",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Assunto, item, período e nome: o mesmo fato uma vez só */
    chave: text("chave").notNull(),
    /** O centralizador */
    centralizador_id: text("centralizador_id").notNull().references((): AnySQLiteColumn => mh_centralizador.id),
    /** Só para este item; vazio = vale para o assunto inteiro */
    item_id: text("item_id").references((): AnySQLiteColumn => mh_item.id),
    /** Gravada por um item de um período: vale só para aquele período. Vazio = vale sempre */
    periodo: text("periodo"),
    /** O nome do fato, como os blocos declaram */
    nome: text("nome").notNull(),
    /** O que veio junto, como o que o bloco entregou */
    valor: text("valor", { mode: "json" }).$type<EsquemasJson["ValorQualquer"]>(),
    /** O item que gravou */
    gravado_por_item_id: text("gravado_por_item_id").references((): AnySQLiteColumn => mh_item.id),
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
    check("ck_mh_fato__valor_json", sql`json_valid(valor)`),
    uniqueIndex("uq_mh_fato__chave").on(t.chave).where(sql`excluido_em IS NULL`),
    index("ix_mh_fato__centralizador_id_nome").on(t.centralizador_id, t.nome),
    index("ix_mh_fato__item_id").on(t.item_id),
    index("ix_mh_fato__gravado_por_item_id").on(t.gravado_por_item_id),
  ],
);

/** mh_receita (registro): A receita de cada serviço: uma linha por bloco. Ao aplicar a receita num pedido, o motor grava os itens que ainda faltam; o bloco cujo fato o assunto já tem fica como já atendido, a não ser que o pedido peça para refazer. Num serviço que se repete, os blocos por período nascem de novo a cada período. Serviço novo é receita nova. */
export const mh_receita = sqliteTable(
  "mh_receita",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O nome da receita */
    receita: text("receita").notNull(),
    /** Um bloco que a receita pede */
    bloco_id: text("bloco_id").notNull().references((): AnySQLiteColumn => bloco.id),
    /** Falso: o bloco é feito uma vez no pedido. Verdadeiro: um a cada período, enquanto a rotina do pedido estiver ligada */
    por_periodo: integer("por_periodo", { mode: "boolean" }).notNull().default(sql`0`),
    /** Só no bloco por período: o prazo de cada item, contado do período, como o último dia do mês para as métricas */
    prazo: text("prazo", { mode: "json" }).$type<EsquemasJson["PrazoDoPeriodo"]>(),
    /** Desligada, a linha não grava item */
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
    check("ck_mh_receita__por_periodo_booleano", sql`por_periodo IN (0, 1)`),
    check("ck_mh_receita__prazo_json", sql`json_valid(prazo)`),
    check("ck_mh_receita__ativa_booleano", sql`ativa IN (0, 1)`),
    uniqueIndex("uq_mh_receita__receita_bloco_id").on(t.receita, t.bloco_id).where(sql`excluido_em IS NULL`),
    index("ix_mh_receita__receita_ativa").on(t.receita, t.ativa),
    index("ix_mh_receita__bloco_id").on(t.bloco_id),
  ],
);

// ====================================================================================================
// automacao
// ====================================================================================================

/** gatilho_evento (registro): A regra: quando acontecer tal coisa, comece tal processo ou bloco. */
export const gatilho_evento = sqliteTable(
  "gatilho_evento",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** O evento ouvido */
    tipo_evento: text("tipo_evento", { enum: ["etapa_pronta", "ponto_aguardando_validacao", "ponto_aprovado", "testes_esgotados", "processo_iniciado", "processo_concluido", "etapa_falhou", "bloco_iniciado", "bloco_concluido", "bloco_parado", "conexao_com_problema", "chamada_espera_voce", "registro_criado", "registro_alterado", "item_liberado", "item_concluido", "item_prazo_em_risco", "item_com_problema", "assunto_fechado", "context_alterado"] }).notNull(),
    /** Condições */
    filtro: text("filtro", { mode: "json" }).$type<EsquemasJson["FiltroGatilho"]>(),
    /** Começa um processo… */
    modelo_processo_id: text("modelo_processo_id").references((): AnySQLiteColumn => modelo_processo.id),
    /** De onde vem cada coisa que ele recebe */
    preenchimento: text("preenchimento", { mode: "json" }).$type<EsquemasJson["PreenchimentoGatilho"]>().notNull(),
    /** Desligado, não dispara */
    ativo: integer("ativo", { mode: "boolean" }).notNull().default(sql`1`),
    /** …ou um bloco */
    bloco_id: text("bloco_id").references((): AnySQLiteColumn => bloco.id),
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
    check("ck_gatilho_evento__um_processo_ou_um_bloco", sql`(modelo_processo_id IS NULL) <> (bloco_id IS NULL)`),
    index("ix_gatilho_evento__tipo_evento_ativo").on(t.tipo_evento, t.ativo),
    index("ix_gatilho_evento__modelo_processo_id").on(t.modelo_processo_id),
    index("ix_gatilho_evento__bloco_id").on(t.bloco_id),
  ],
);

/** rotina (registro): O trabalho que se repete. */
export const rotina = sqliteTable(
  "rotina",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** Um processo… */
    modelo_processo_id: text("modelo_processo_id").references((): AnySQLiteColumn => modelo_processo.id),
    /** …uma etapa avulsa… */
    modelo_etapa_id: text("modelo_etapa_id").references((): AnySQLiteColumn => modelo_etapa.id),
    /** Setor */
    setor_id: text("setor_id").references((): AnySQLiteColumn => setor.id),
    /** O que cada vez recebe */
    recebe: text("recebe", { mode: "json" }).$type<EsquemasJson["ValoresParametros"]>(),
    /** A regra */
    recorrencia: text("recorrencia", { mode: "json" }).$type<EsquemasJson["RegraRecorrencia"]>().notNull(),
    /** Início */
    inicio: text("inicio").notNull(),
    /** Fim */
    fim: text("fim"),
    /** Desligada, não gera */
    ativa: integer("ativa", { mode: "boolean" }).notNull().default(sql`1`),
    /** …ou um bloco */
    bloco_id: text("bloco_id").references((): AnySQLiteColumn => bloco.id),
    /** Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa */
    assunto_entidade: text("assunto_entidade"),
    /** Sobre que registro é o trabalho */
    assunto_id: text("assunto_id"),
    /** Em vez de começar o bloco, põe um item no centralizador do assunto, com o prazo do período. Com receita, é sempre assim */
    pelo_centralizador: integer("pelo_centralizador", { mode: "boolean" }).notNull().default(sql`0`),
    /** …ou os blocos por período de uma receita, no pedido abaixo: a cada período, antes de ele começar, nascem os itens dele */
    receita: text("receita"),
    /** O pedido da receita: a tabela */
    pedido_entidade: text("pedido_entidade"),
    /** O pedido da receita */
    pedido_id: text("pedido_id"),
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
    check("ck_rotina__recebe_json", sql`json_valid(recebe)`),
    check("ck_rotina__recorrencia_json", sql`json_valid(recorrencia)`),
    check("ck_rotina__ativa_booleano", sql`ativa IN (0, 1)`),
    check("ck_rotina__pelo_centralizador_booleano", sql`pelo_centralizador IN (0, 1)`),
    check("ck_rotina__pelo_centralizador_so_com_bloco_ou_receita", sql`pelo_centralizador = 0 OR bloco_id IS NOT NULL OR receita IS NOT NULL`),
    check("ck_rotina__receita_vai_pelo_centralizador", sql`receita IS NULL OR pelo_centralizador = 1`),
    check("ck_rotina__pedido_com_tabela_e_registro_juntos", sql`(pedido_entidade IS NULL) = (pedido_id IS NULL)`),
    check("ck_rotina__exatamente_um_processo_etapa_bloco_ou_receita", sql`(CASE WHEN modelo_processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN modelo_etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN receita IS NOT NULL THEN 1 ELSE 0 END) = 1`),
    check("ck_rotina__assunto_com_tabela_e_registro_juntos", sql`(assunto_entidade IS NULL) = (assunto_id IS NULL)`),
    index("ix_rotina__ativa").on(t.ativa),
    index("ix_rotina__modelo_processo_id").on(t.modelo_processo_id),
    index("ix_rotina__modelo_etapa_id").on(t.modelo_etapa_id),
    index("ix_rotina__setor_id").on(t.setor_id),
    index("ix_rotina__bloco_id").on(t.bloco_id),
  ],
);

/** ocorrencia (registro): Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica. */
export const ocorrencia = sqliteTable(
  "ocorrencia",
  {
    /** Identificador (UUIDv7) */
    id: text("id").primaryKey(),
    /** A rotina */
    rotina_id: text("rotina_id").notNull().references((): AnySQLiteColumn => rotina.id),
    /** O período */
    periodo: text("periodo").notNull(),
    /** O processo gerado… */
    processo_id: text("processo_id").references((): AnySQLiteColumn => processo_aplicado.id),
    /** …a etapa avulsa… */
    etapa_id: text("etapa_id").references((): AnySQLiteColumn => etapa.id),
    /** …o bloco gerado… */
    bloco_aplicado_id: text("bloco_aplicado_id").references((): AnySQLiteColumn => bloco_aplicado.id),
    /** …ou o item posto no centralizador (com receita, o primeiro item do período) */
    item_id: text("item_id").references((): AnySQLiteColumn => mh_item.id),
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
    check("ck_ocorrencia__exatamente_um_processo_etapa_bloco_ou_item", sql`(CASE WHEN processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_aplicado_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN item_id IS NOT NULL THEN 1 ELSE 0 END) = 1`),
    uniqueIndex("uq_ocorrencia__rotina_id_periodo").on(t.rotina_id, t.periodo).where(sql`excluido_em IS NULL`),
    uniqueIndex("uq_ocorrencia__processo_id").on(t.processo_id).where(sql`excluido_em IS NULL AND processo_id IS NOT NULL`),
    uniqueIndex("uq_ocorrencia__etapa_id").on(t.etapa_id).where(sql`excluido_em IS NULL AND etapa_id IS NOT NULL`),
    uniqueIndex("uq_ocorrencia__bloco_aplicado_id").on(t.bloco_aplicado_id).where(sql`excluido_em IS NULL AND bloco_aplicado_id IS NOT NULL`),
    uniqueIndex("uq_ocorrencia__item_id").on(t.item_id).where(sql`excluido_em IS NULL AND item_id IS NOT NULL`),
    index("ix_ocorrencia__rotina_id").on(t.rotina_id),
    index("ix_ocorrencia__processo_id").on(t.processo_id),
    index("ix_ocorrencia__etapa_id").on(t.etapa_id),
    index("ix_ocorrencia__bloco_aplicado_id").on(t.bloco_aplicado_id),
    index("ix_ocorrencia__item_id").on(t.item_id),
  ],
);
