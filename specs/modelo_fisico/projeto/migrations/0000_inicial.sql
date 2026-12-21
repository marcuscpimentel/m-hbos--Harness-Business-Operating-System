CREATE TABLE `abertura_proposta` (
	`id` text PRIMARY KEY NOT NULL,
	`proposta_id` text NOT NULL,
	`dispositivo` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`proposta_id`) REFERENCES `proposta`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `ix_abertura_proposta__proposta_id_criado_em` ON `abertura_proposta` (`proposta_id`,`criado_em`);--> statement-breakpoint
CREATE TABLE `ajuste` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text NOT NULL,
	`operacao` text NOT NULL,
	`alvo` text NOT NULL,
	`valor` text,
	`justificativa` text NOT NULL,
	`por_onde` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ajuste__operacao_valores" CHECK(operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_modo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_modelo_ia', 'alterar_tentativas_ia', 'ligar_processo')),
	CONSTRAINT "ck_ajuste__valor_json" CHECK(json_valid(valor)),
	CONSTRAINT "ck_ajuste__por_onde_valores" CHECK(por_onde IN ('editor', 'texto', 'json', 'sugestao'))
);
--> statement-breakpoint
CREATE INDEX `ix_ajuste__processo_id_criado_em` ON `ajuste` (`processo_id`,`criado_em`);--> statement-breakpoint
CREATE TABLE `ajuste_medicao` (
	`id` text PRIMARY KEY NOT NULL,
	`medicao_id` text NOT NULL,
	`tipo_entregavel_id` text,
	`quantidade` integer NOT NULL,
	`decisao` text NOT NULL,
	`justificativa` text,
	`periodo_destino` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`medicao_id`) REFERENCES `medicao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tipo_entregavel_id`) REFERENCES `tipo_entregavel`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ajuste_medicao__decisao_valores" CHECK(decisao IN ('passa', 'perde', 'compensa', 'cobra', 'outra')),
	CONSTRAINT "ck_ajuste_medicao__passa_adiante_diz_para_onde" CHECK(decisao <> 'passa' OR periodo_destino IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_ajuste_medicao__medicao_id` ON `ajuste_medicao` (`medicao_id`);--> statement-breakpoint
CREATE INDEX `ix_ajuste_medicao__tipo_entregavel_id` ON `ajuste_medicao` (`tipo_entregavel_id`);--> statement-breakpoint
CREATE TABLE `area_interna` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_area_interna__ativa_booleano" CHECK(ativa IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_area_interna__nome` ON `area_interna` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `ator` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`nome` text NOT NULL,
	`email` text,
	`contato_id` text,
	`ativo` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ator__tipo_valores" CHECK(tipo IN ('pessoa', 'agente', 'sistema', 'cliente_externo')),
	CONSTRAINT "ck_ator__ativo_booleano" CHECK(ativo IN (0, 1)),
	CONSTRAINT "ck_ator__cliente_externo_aponta_para_o_cliente_e_so_ele" CHECK((tipo = 'cliente_externo') = (contato_id IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ator__contato_id` ON `ator` (`contato_id`) WHERE excluido_em IS NULL AND contato_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ator__email` ON `ator` (`email`) WHERE excluido_em IS NULL AND email IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_ator__contato_id` ON `ator` (`contato_id`);--> statement-breakpoint
CREATE TABLE `comentario` (
	`id` text PRIMARY KEY NOT NULL,
	`entregavel_id` text NOT NULL,
	`autor_id` text NOT NULL,
	`texto` text NOT NULL,
	`pede_revisao` integer DEFAULT 0 NOT NULL,
	`resolvido_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`entregavel_id`) REFERENCES `entregavel`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`autor_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_comentario__pede_revisao_booleano" CHECK(pede_revisao IN (0, 1))
);
--> statement-breakpoint
CREATE INDEX `ix_comentario__entregavel_id_criado_em` ON `comentario` (`entregavel_id`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_comentario__autor_id` ON `comentario` (`autor_id`);--> statement-breakpoint
CREATE TABLE `compromisso` (
	`id` text PRIMARY KEY NOT NULL,
	`titulo` text NOT NULL,
	`descricao` text,
	`inicio` text NOT NULL,
	`fim` text,
	`dia_inteiro` integer DEFAULT 0 NOT NULL,
	`fuso` text DEFAULT 'America/Sao_Paulo' NOT NULL,
	`recorrencia` text,
	`lembretes` text,
	`participantes` text,
	`local_ou_link` text,
	`contato_id` text,
	`projeto_id` text,
	`processo_id` text,
	`tarefa_id` text,
	`oportunidade_id` text,
	`id_externo` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tarefa_id`) REFERENCES `tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`oportunidade_id`) REFERENCES `oportunidade`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_compromisso__dia_inteiro_booleano" CHECK(dia_inteiro IN (0, 1)),
	CONSTRAINT "ck_compromisso__lembretes_json" CHECK(json_valid(lembretes)),
	CONSTRAINT "ck_compromisso__participantes_json" CHECK(json_valid(participantes)),
	CONSTRAINT "ck_compromisso__fim_depois_do_inicio" CHECK(fim IS NULL OR fim >= inicio)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_compromisso__id_externo` ON `compromisso` (`id_externo`) WHERE excluido_em IS NULL AND id_externo IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_compromisso__inicio` ON `compromisso` (`inicio`);--> statement-breakpoint
CREATE INDEX `ix_compromisso__contato_id` ON `compromisso` (`contato_id`);--> statement-breakpoint
CREATE INDEX `ix_compromisso__projeto_id` ON `compromisso` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_compromisso__processo_id` ON `compromisso` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_compromisso__tarefa_id` ON `compromisso` (`tarefa_id`);--> statement-breakpoint
CREATE INDEX `ix_compromisso__oportunidade_id` ON `compromisso` (`oportunidade_id`);--> statement-breakpoint
CREATE TABLE `configuracao` (
	`id` text PRIMARY KEY NOT NULL,
	`grupo` text NOT NULL,
	`chave` text NOT NULL,
	`valor` text NOT NULL,
	`valor_padrao` text NOT NULL,
	`descricao` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_configuracao__valor_json" CHECK(json_valid(valor)),
	CONSTRAINT "ck_configuracao__valor_padrao_json" CHECK(json_valid(valor_padrao))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_configuracao__grupo_chave` ON `configuracao` (`grupo`,`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `contato` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text DEFAULT 'externo' NOT NULL,
	`situacao` text,
	`nome_pessoa` text,
	`empresa` text,
	`instagram` text,
	`telefone` text,
	`email` text,
	`origem_lead` text,
	`observacoes` text,
	`ficha` text,
	`campos_extra` text DEFAULT '{}' NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_contato__tipo_valores" CHECK(tipo IN ('interno', 'externo')),
	CONSTRAINT "ck_contato__situacao_valores" CHECK(situacao IN ('lead', 'cliente', 'ex_cliente')),
	CONSTRAINT "ck_contato__campos_extra_json" CHECK(json_valid(campos_extra)),
	CONSTRAINT "ck_contato__so_o_externo_tem_situacao" CHECK((tipo = 'interno') = (situacao IS NULL)),
	CONSTRAINT "ck_contato__um_identificador_qualquer_d_031" CHECK(COALESCE(nome_pessoa, empresa, instagram, telefone, email) IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_contato__tipo` ON `contato` (`tipo`) WHERE excluido_em IS NULL AND tipo = 'interno';--> statement-breakpoint
CREATE INDEX `ix_contato__situacao` ON `contato` (`situacao`);--> statement-breakpoint
CREATE INDEX `ix_contato__tipo_criado_em` ON `contato` (`tipo`,`criado_em`);--> statement-breakpoint
CREATE TABLE `contato_etiqueta` (
	`contato_id` text NOT NULL,
	`etiqueta` text NOT NULL,
	PRIMARY KEY(`contato_id`, `etiqueta`),
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `ix_contato_etiqueta__etiqueta` ON `contato_etiqueta` (`etiqueta`);--> statement-breakpoint
CREATE TABLE `contrato` (
	`id` text PRIMARY KEY NOT NULL,
	`contato_id` text NOT NULL,
	`proposta_origem_id` text,
	`titulo` text NOT NULL,
	`estado` text DEFAULT 'rascunho' NOT NULL,
	`inicio` text,
	`fim` text,
	`assinatura_exigida` integer DEFAULT 0 NOT NULL,
	`assinado_em` text,
	`documento_link` text,
	`visivel_ao_cliente` integer DEFAULT 0 NOT NULL,
	`campos_extra` text DEFAULT '{}' NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`proposta_origem_id`) REFERENCES `proposta`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_contrato__estado_valores" CHECK(estado IN ('rascunho', 'vigente', 'pausado', 'finalizado', 'cancelado')),
	CONSTRAINT "ck_contrato__assinatura_exigida_booleano" CHECK(assinatura_exigida IN (0, 1)),
	CONSTRAINT "ck_contrato__visivel_ao_cliente_booleano" CHECK(visivel_ao_cliente IN (0, 1)),
	CONSTRAINT "ck_contrato__campos_extra_json" CHECK(json_valid(campos_extra)),
	CONSTRAINT "ck_contrato__fim_depois_do_inicio" CHECK(fim IS NULL OR inicio IS NULL OR fim >= inicio),
	CONSTRAINT "ck_contrato__vigente_tem_inicio" CHECK(estado IN ('rascunho', 'cancelado') OR inicio IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_contrato__proposta_origem_id` ON `contrato` (`proposta_origem_id`) WHERE excluido_em IS NULL AND proposta_origem_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_contrato__contato_id_estado` ON `contrato` (`contato_id`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_contrato__estado_fim` ON `contrato` (`estado`,`fim`);--> statement-breakpoint
CREATE INDEX `ix_contrato__proposta_origem_id` ON `contrato` (`proposta_origem_id`);--> statement-breakpoint
CREATE TABLE `credencial_acesso` (
	`id` text PRIMARY KEY NOT NULL,
	`ator_id` text,
	`tipo` text NOT NULL,
	`segredo_hash` text NOT NULL,
	`escopo` text,
	`alvo_entidade` text,
	`alvo_id` text,
	`validade` text,
	`revogada_em` text,
	`ultimo_uso_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`ator_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_credencial_acesso__tipo_valores" CHECK(tipo IN ('token_mcp', 'token_canal', 'login_cliente', 'link_proposta')),
	CONSTRAINT "ck_credencial_acesso__escopo_json" CHECK(json_valid(escopo)),
	CONSTRAINT "ck_credencial_acesso__link_de_proposta_aponta_para_a__e85263" CHECK(tipo <> 'link_proposta' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)),
	CONSTRAINT "ck_credencial_acesso__os_outros_tipos_tem_dono" CHECK(tipo = 'link_proposta' OR ator_id IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_credencial_acesso__segredo_hash` ON `credencial_acesso` (`segredo_hash`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_credencial_acesso__ator_id` ON `credencial_acesso` (`ator_id`);--> statement-breakpoint
CREATE TABLE `decisao` (
	`id` text PRIMARY KEY NOT NULL,
	`texto` text NOT NULL,
	`estado` text DEFAULT 'proposta' NOT NULL,
	`reuniao_id` text,
	`substituida_por_id` text,
	`contato_id` text,
	`projeto_id` text,
	`modelo_processo_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`reuniao_id`) REFERENCES `reuniao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`substituida_por_id`) REFERENCES `decisao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_decisao__estado_valores" CHECK(estado IN ('proposta', 'validada', 'substituida')),
	CONSTRAINT "ck_decisao__substituida_diz_por_qual" CHECK((estado = 'substituida') = (substituida_por_id IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_decisao__substituida_por_id` ON `decisao` (`substituida_por_id`) WHERE excluido_em IS NULL AND substituida_por_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_decisao__reuniao_id` ON `decisao` (`reuniao_id`);--> statement-breakpoint
CREATE INDEX `ix_decisao__substituida_por_id` ON `decisao` (`substituida_por_id`);--> statement-breakpoint
CREATE INDEX `ix_decisao__contato_id` ON `decisao` (`contato_id`);--> statement-breakpoint
CREATE INDEX `ix_decisao__projeto_id` ON `decisao` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_decisao__modelo_processo_id` ON `decisao` (`modelo_processo_id`);--> statement-breakpoint
CREATE TABLE `definicao_campo_personalizado` (
	`id` text PRIMARY KEY NOT NULL,
	`aplica_a` text NOT NULL,
	`chave` text NOT NULL,
	`rotulo` text NOT NULL,
	`tipo_valor` text NOT NULL,
	`opcoes` text,
	`ordem` integer DEFAULT 0 NOT NULL,
	`obrigatorio` integer DEFAULT 0 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_definicao_campo_personalizado__aplica_a_valores" CHECK(aplica_a IN ('contato', 'proposta', 'contrato')),
	CONSTRAINT "ck_definicao_campo_personalizado__tipo_valor_valores" CHECK(tipo_valor IN ('texto', 'texto_longo', 'numero', 'dinheiro', 'data', 'booleano', 'lista', 'link')),
	CONSTRAINT "ck_definicao_campo_personalizado__opcoes_json" CHECK(json_valid(opcoes)),
	CONSTRAINT "ck_definicao_campo_personalizado__obrigatorio_booleano" CHECK(obrigatorio IN (0, 1)),
	CONSTRAINT "ck_definicao_campo_personalizado__lista_tem_opcoes" CHECK(tipo_valor <> 'lista' OR opcoes IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_definicao_campo_personalizado__aplica_a_chave` ON `definicao_campo_personalizado` (`aplica_a`,`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `entregavel` (
	`id` text PRIMARY KEY NOT NULL,
	`dono_id` text NOT NULL,
	`projeto_id` text,
	`area_id` text,
	`marca_id` text,
	`servico_id` text,
	`tipo_entregavel_id` text,
	`titulo` text NOT NULL,
	`descricao` text,
	`situacao` text DEFAULT 'previsto' NOT NULL,
	`data_prevista` text,
	`entregue_em` text,
	`valido_ate` text,
	`item_comercial_id` text,
	`periodo` text,
	`relacao_pacote` text,
	`motivo_extra` text,
	`ajuste_origem_id` text,
	`ocorrencia_id` text,
	`processo_id` text,
	`tarefa_id` text,
	`ponto_id` text,
	`endereco` text,
	`visivel_ao_cliente` integer DEFAULT 0 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`dono_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`area_id`) REFERENCES `area_interna`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`marca_id`) REFERENCES `marca`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`servico_id`) REFERENCES `servico`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tipo_entregavel_id`) REFERENCES `tipo_entregavel`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_comercial_id`) REFERENCES `item_comercial`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ajuste_origem_id`) REFERENCES `ajuste_medicao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ocorrencia_id`) REFERENCES `ocorrencia`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tarefa_id`) REFERENCES `tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ponto_id`) REFERENCES `ponto_ancoragem`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_entregavel__situacao_valores" CHECK(situacao IN ('previsto', 'em_producao', 'pronto', 'entregue', 'cancelado')),
	CONSTRAINT "ck_entregavel__relacao_pacote_valores" CHECK(relacao_pacote IN ('do_pacote', 'extra')),
	CONSTRAINT "ck_entregavel__visivel_ao_cliente_booleano" CHECK(visivel_ao_cliente IN (0, 1)),
	CONSTRAINT "ck_entregavel__extra_tem_motivo_r15" CHECK(relacao_pacote IS NULL OR relacao_pacote <> 'extra' OR motivo_extra IS NOT NULL),
	CONSTRAINT "ck_entregavel__relacao_com_o_pacote_so_com_item" CHECK(relacao_pacote IS NULL OR item_comercial_id IS NOT NULL),
	CONSTRAINT "ck_entregavel__entregue_tem_data" CHECK(situacao <> 'entregue' OR entregue_em IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_entregavel__dono_id_data_prevista` ON `entregavel` (`dono_id`,`data_prevista`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__dono_id_entregue_em` ON `entregavel` (`dono_id`,`entregue_em`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__entregue_em` ON `entregavel` (`entregue_em`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__item_comercial_id_periodo` ON `entregavel` (`item_comercial_id`,`periodo`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__situacao_data_prevista` ON `entregavel` (`situacao`,`data_prevista`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__situacao_parcial` ON `entregavel` (`situacao`) WHERE situacao IN ('previsto', 'em_producao', 'pronto');--> statement-breakpoint
CREATE INDEX `ix_entregavel__projeto_id` ON `entregavel` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__area_id` ON `entregavel` (`area_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__marca_id` ON `entregavel` (`marca_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__servico_id` ON `entregavel` (`servico_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__tipo_entregavel_id` ON `entregavel` (`tipo_entregavel_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__ajuste_origem_id` ON `entregavel` (`ajuste_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__ocorrencia_id` ON `entregavel` (`ocorrencia_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__processo_id` ON `entregavel` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__tarefa_id` ON `entregavel` (`tarefa_id`);--> statement-breakpoint
CREATE INDEX `ix_entregavel__ponto_id` ON `entregavel` (`ponto_id`);--> statement-breakpoint
CREATE TABLE `etapa_funil` (
	`id` text PRIMARY KEY NOT NULL,
	`funil_id` text NOT NULL,
	`nome` text NOT NULL,
	`ordem` integer NOT NULL,
	`probabilidade` integer,
	`dias_ate_parado` integer,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`funil_id`) REFERENCES `funil`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_etapa_funil__probabilidade_de_0_a_100" CHECK(probabilidade IS NULL OR probabilidade BETWEEN 0 AND 100)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_etapa_funil__funil_id_nome` ON `etapa_funil` (`funil_id`,`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_etapa_funil__funil_id` ON `etapa_funil` (`funil_id`);--> statement-breakpoint
CREATE TABLE `evento_historico` (
	`id` text PRIMARY KEY NOT NULL,
	`momento` text NOT NULL,
	`ator_id` text NOT NULL,
	`origem` text NOT NULL,
	`entidade` text NOT NULL,
	`entidade_id` text NOT NULL,
	`acao` text NOT NULL,
	`antes` text,
	`depois` text,
	`diferenca` text,
	`sugestao_id` text,
	`reuniao_id` text,
	`execucao_id` text,
	`correlacao` text,
	FOREIGN KEY (`ator_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sugestao_id`) REFERENCES `sugestao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reuniao_id`) REFERENCES `reuniao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`execucao_id`) REFERENCES `execucao`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_evento_historico__origem_valores" CHECK(origem IN ('ui', 'mcp', 'cron', 'evento', 'reuniao', 'canal', 'portal')),
	CONSTRAINT "ck_evento_historico__acao_valores" CHECK(acao IN ('criar', 'alterar', 'excluir')),
	CONSTRAINT "ck_evento_historico__antes_json" CHECK(json_valid(antes)),
	CONSTRAINT "ck_evento_historico__depois_json" CHECK(json_valid(depois)),
	CONSTRAINT "ck_evento_historico__diferenca_json" CHECK(json_valid(diferenca))
);
--> statement-breakpoint
CREATE INDEX `ix_evento_historico__entidade_entidade_id_momento` ON `evento_historico` (`entidade`,`entidade_id`,`momento`);--> statement-breakpoint
CREATE INDEX `ix_evento_historico__momento` ON `evento_historico` (`momento`);--> statement-breakpoint
CREATE INDEX `ix_evento_historico__correlacao` ON `evento_historico` (`correlacao`);--> statement-breakpoint
CREATE INDEX `ix_evento_historico__ator_id` ON `evento_historico` (`ator_id`);--> statement-breakpoint
CREATE INDEX `ix_evento_historico__sugestao_id` ON `evento_historico` (`sugestao_id`);--> statement-breakpoint
CREATE INDEX `ix_evento_historico__reuniao_id` ON `evento_historico` (`reuniao_id`);--> statement-breakpoint
CREATE INDEX `ix_evento_historico__execucao_id` ON `evento_historico` (`execucao_id`);--> statement-breakpoint
CREATE TABLE `evento_sistema` (
	`id` text PRIMARY KEY NOT NULL,
	`ordem` integer NOT NULL,
	`tipo` text NOT NULL,
	`entidade` text NOT NULL,
	`entidade_id` text NOT NULL,
	`dados` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_evento_sistema__tipo_valores" CHECK(tipo IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
	CONSTRAINT "ck_evento_sistema__dados_json" CHECK(json_valid(dados))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_evento_sistema__ordem` ON `evento_sistema` (`ordem`);--> statement-breakpoint
CREATE INDEX `ix_evento_sistema__tipo_ordem` ON `evento_sistema` (`tipo`,`ordem`);--> statement-breakpoint
CREATE TABLE `execucao` (
	`id` text PRIMARY KEY NOT NULL,
	`tarefa_id` text NOT NULL,
	`ator_id` text NOT NULL,
	`sessao_id` text,
	`inicio` text NOT NULL,
	`fim` text,
	`resultado` text,
	`entradas_usadas` text,
	`saidas` text,
	`ferramenta` text,
	`modelo` text,
	`consumo` text,
	`ferramenta_e_prompt` text,
	`motivo_falha` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`tarefa_id`) REFERENCES `tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ator_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sessao_id`) REFERENCES `sessao_agente`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_execucao__resultado_valores" CHECK(resultado IN ('entregue', 'falhou', 'interrompida')),
	CONSTRAINT "ck_execucao__entradas_usadas_json" CHECK(json_valid(entradas_usadas)),
	CONSTRAINT "ck_execucao__saidas_json" CHECK(json_valid(saidas)),
	CONSTRAINT "ck_execucao__ferramenta_valores" CHECK(ferramenta IN ('claude_code', 'codex')),
	CONSTRAINT "ck_execucao__consumo_json" CHECK(json_valid(consumo)),
	CONSTRAINT "ck_execucao__ferramenta_e_prompt_json" CHECK(json_valid(ferramenta_e_prompt)),
	CONSTRAINT "ck_execucao__terminada_tem_fim" CHECK(resultado IS NULL OR fim IS NOT NULL),
	CONSTRAINT "ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta" CHECK(sessao_id IS NULL OR ferramenta IS NOT NULL),
	CONSTRAINT "ck_execucao__falha_tem_motivo" CHECK(resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_execucao__tarefa_id_inicio` ON `execucao` (`tarefa_id`,`inicio`);--> statement-breakpoint
CREATE INDEX `ix_execucao__resultado_inicio` ON `execucao` (`resultado`,`inicio`);--> statement-breakpoint
CREATE INDEX `ix_execucao__ator_id` ON `execucao` (`ator_id`);--> statement-breakpoint
CREATE INDEX `ix_execucao__sessao_id` ON `execucao` (`sessao_id`);--> statement-breakpoint
CREATE TABLE `ferramenta` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`tipo` text,
	`link` text,
	`conector` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ferramenta__nome` ON `ferramenta` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `fonte_dados` (
	`id` text PRIMARY KEY NOT NULL,
	`chave` text NOT NULL,
	`descricao` text,
	`caminhos` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_fonte_dados__caminhos_json" CHECK(json_valid(caminhos))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_fonte_dados__chave` ON `fonte_dados` (`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `formulario` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`servico_id` text,
	`perguntas` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`servico_id`) REFERENCES `servico`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_formulario__perguntas_json" CHECK(json_valid(perguntas))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_formulario__nome` ON `formulario` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_formulario__servico_id` ON `formulario` (`servico_id`);--> statement-breakpoint
CREATE TABLE `funil` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`ordem` integer DEFAULT 0 NOT NULL,
	`ativo` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_funil__ativo_booleano" CHECK(ativo IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_funil__nome` ON `funil` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `gatilho_evento` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo_evento` text NOT NULL,
	`filtro` text,
	`modelo_processo_id` text NOT NULL,
	`preenchimento` text NOT NULL,
	`ativo` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_gatilho_evento__tipo_evento_valores" CHECK(tipo_evento IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
	CONSTRAINT "ck_gatilho_evento__filtro_json" CHECK(json_valid(filtro)),
	CONSTRAINT "ck_gatilho_evento__preenchimento_json" CHECK(json_valid(preenchimento)),
	CONSTRAINT "ck_gatilho_evento__ativo_booleano" CHECK(ativo IN (0, 1))
);
--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__tipo_evento_ativo` ON `gatilho_evento` (`tipo_evento`,`ativo`);--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__modelo_processo_id` ON `gatilho_evento` (`modelo_processo_id`);--> statement-breakpoint
CREATE TABLE `indicador_mensal` (
	`id` text PRIMARY KEY NOT NULL,
	`periodo` text NOT NULL,
	`indicador` text NOT NULL,
	`recorte` text DEFAULT 'total' NOT NULL,
	`recorte_id` text,
	`rotulo` text,
	`valor` integer NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_indicador_mensal__indicador_valores" CHECK(indicador IN ('leads_novos', 'propostas_enviadas', 'negociacoes_ganhas', 'negociacoes_perdidas', 'valor_ganho_centavos', 'recebido_centavos', 'em_atraso_centavos', 'entregues', 'entregues_no_prazo', 'extras', 'tarefas_concluidas_voce', 'tarefas_concluidas_claude', 'falhas_claude')),
	CONSTRAINT "ck_indicador_mensal__recorte_valores" CHECK(recorte IN ('total', 'funil', 'servico', 'contato')),
	CONSTRAINT "ck_indicador_mensal__total_nao_tem_recorte" CHECK((recorte = 'total') = (recorte_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_indicador_mensal__periodo_indicador` ON `indicador_mensal` (`periodo`,`indicador`) WHERE excluido_em IS NULL AND recorte = 'total';--> statement-breakpoint
CREATE UNIQUE INDEX `uq_indicador_mensal__periodo_indicador_recorte_recorte_id` ON `indicador_mensal` (`periodo`,`indicador`,`recorte`,`recorte_id`) WHERE excluido_em IS NULL AND recorte <> 'total';--> statement-breakpoint
CREATE INDEX `ix_indicador_mensal__indicador_periodo` ON `indicador_mensal` (`indicador`,`periodo`);--> statement-breakpoint
CREATE TABLE `item_comercial` (
	`id` text PRIMARY KEY NOT NULL,
	`proposta_id` text,
	`contrato_id` text,
	`ordem` integer NOT NULL,
	`servico_id` text,
	`descricao` text NOT NULL,
	`quantidade` real DEFAULT 1 NOT NULL,
	`valor` integer NOT NULL,
	`periodicidade` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`proposta_id`) REFERENCES `proposta`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contrato_id`) REFERENCES `contrato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`servico_id`) REFERENCES `servico`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_item_comercial__periodicidade_valores" CHECK(periodicidade IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')),
	CONSTRAINT "ck_item_comercial__exatamente_um_entre_proposta_e_con_0f05e1" CHECK((proposta_id IS NULL) <> (contrato_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_item_comercial__proposta_id_ordem` ON `item_comercial` (`proposta_id`,`ordem`);--> statement-breakpoint
CREATE INDEX `ix_item_comercial__contrato_id_ordem` ON `item_comercial` (`contrato_id`,`ordem`);--> statement-breakpoint
CREATE INDEX `ix_item_comercial__servico_id` ON `item_comercial` (`servico_id`);--> statement-breakpoint
CREATE TABLE `item_sugestao` (
	`id` text PRIMARY KEY NOT NULL,
	`sugestao_id` text NOT NULL,
	`ordem` integer NOT NULL,
	`operacao` text NOT NULL,
	`estado` text DEFAULT 'pendente' NOT NULL,
	`registro_resultante_entidade` text,
	`registro_resultante_id` text,
	`decidido_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`sugestao_id`) REFERENCES `sugestao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_item_sugestao__operacao_json" CHECK(json_valid(operacao)),
	CONSTRAINT "ck_item_sugestao__estado_valores" CHECK(estado IN ('pendente', 'aprovado', 'editado', 'rejeitado', 'aplicado')),
	CONSTRAINT "ck_item_sugestao__aplicado_diz_o_registro" CHECK(estado <> 'aplicado' OR registro_resultante_id IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_item_sugestao__sugestao_id_ordem` ON `item_sugestao` (`sugestao_id`,`ordem`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_item_sugestao__estado_sugestao_id` ON `item_sugestao` (`estado`,`sugestao_id`);--> statement-breakpoint
CREATE INDEX `ix_item_sugestao__sugestao_id` ON `item_sugestao` (`sugestao_id`);--> statement-breakpoint
CREATE TABLE `item_validacao` (
	`id` text PRIMARY KEY NOT NULL,
	`ponto_id` text NOT NULL,
	`texto` text NOT NULL,
	`origem` text DEFAULT 'usuario' NOT NULL,
	`cumprido` integer,
	`decidido_por_id` text,
	`decidido_em` text,
	`comentario` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`ponto_id`) REFERENCES `ponto_ancoragem`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`decidido_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_item_validacao__origem_valores" CHECK(origem IN ('usuario', 'cliente')),
	CONSTRAINT "ck_item_validacao__cumprido_booleano" CHECK(cumprido IN (0, 1)),
	CONSTRAINT "ck_item_validacao__decidido_diz_quem_e_quando" CHECK(cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_item_validacao__ponto_id` ON `item_validacao` (`ponto_id`);--> statement-breakpoint
CREATE INDEX `ix_item_validacao__decidido_por_id` ON `item_validacao` (`decidido_por_id`);--> statement-breakpoint
CREATE TABLE `ligacao_processo` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_anterior_id` text NOT NULL,
	`processo_seguinte_id` text NOT NULL,
	`tipo` text NOT NULL,
	`folga_dias` integer DEFAULT 0 NOT NULL,
	`origem` text NOT NULL,
	`cumprida_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`processo_anterior_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_seguinte_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ligacao_processo__tipo_valores" CHECK(tipo IN ('termino_inicio', 'inicio_inicio', 'termino_termino', 'inicio_termino')),
	CONSTRAINT "ck_ligacao_processo__origem_valores" CHECK(origem IN ('modelo', 'ajuste', 'sugestao')),
	CONSTRAINT "ck_ligacao_processo__um_processo_nao_se_liga_a_ele_mesmo" CHECK(processo_anterior_id <> processo_seguinte_id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ligacao_processo__processo_anterior_id_processo_se_a60763` ON `ligacao_processo` (`processo_anterior_id`,`processo_seguinte_id`,`tipo`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_ligacao_processo__processo_seguinte_id` ON `ligacao_processo` (`processo_seguinte_id`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_processo__tipo_processo_anterior_id_parcial` ON `ligacao_processo` (`tipo`,`processo_anterior_id`) WHERE cumprida_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_ligacao_processo__processo_anterior_id` ON `ligacao_processo` (`processo_anterior_id`);--> statement-breakpoint
CREATE TABLE `link` (
	`id` text PRIMARY KEY NOT NULL,
	`contato_id` text,
	`projeto_id` text,
	`tipo` text NOT NULL,
	`titulo` text NOT NULL,
	`descricao` text,
	`endereco` text NOT NULL,
	`id_drive` text,
	`principal` integer DEFAULT 0 NOT NULL,
	`modelo_pastas_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_pastas_id`) REFERENCES `modelo_estrutura_pastas`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_link__tipo_valores" CHECK(tipo IN ('pasta_drive', 'figma', 'documento', 'outro')),
	CONSTRAINT "ck_link__principal_booleano" CHECK(principal IN (0, 1)),
	CONSTRAINT "ck_link__exatamente_um_entre_contato_e_projeto_a_8" CHECK((contato_id IS NULL) <> (projeto_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_link__contato_id` ON `link` (`contato_id`);--> statement-breakpoint
CREATE INDEX `ix_link__projeto_id` ON `link` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_link__modelo_pastas_id` ON `link` (`modelo_pastas_id`);--> statement-breakpoint
CREATE TABLE `marca` (
	`id` text PRIMARY KEY NOT NULL,
	`contato_id` text NOT NULL,
	`nome` text NOT NULL,
	`posicionamento` text,
	`mensagem` text,
	`tom_de_voz` text,
	`identidade_visual_texto` text,
	`identidade_visual_link` text,
	`guia_de_marca_link` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_marca__contato_id_nome` ON `marca` (`contato_id`,`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_marca__contato_id` ON `marca` (`contato_id`);--> statement-breakpoint
CREATE TABLE `medicao` (
	`id` text PRIMARY KEY NOT NULL,
	`item_comercial_id` text NOT NULL,
	`tipo` text NOT NULL,
	`periodo` text,
	`quando` text,
	`data_prevista` text,
	`situacao` text DEFAULT 'aberta' NOT NULL,
	`resultado` text,
	`fechada_em` text,
	`fechada_por_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`item_comercial_id`) REFERENCES `item_comercial`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fechada_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_medicao__tipo_valores" CHECK(tipo IN ('periodo', 'entrega')),
	CONSTRAINT "ck_medicao__quando_valores" CHECK(quando IN ('data', 'apos_entrega')),
	CONSTRAINT "ck_medicao__situacao_valores" CHECK(situacao IN ('aberta', 'fechada')),
	CONSTRAINT "ck_medicao__resultado_json" CHECK(json_valid(resultado)),
	CONSTRAINT "ck_medicao__periodo_so_e_sempre_no_tipo_periodo" CHECK((tipo = 'periodo') = (periodo IS NOT NULL)),
	CONSTRAINT "ck_medicao__a_medicao_de_entrega_diz_quando" CHECK((tipo = 'entrega') = (quando IS NOT NULL)),
	CONSTRAINT "ck_medicao__medicao_em_data_tem_a_data" CHECK(quando IS NULL OR quando <> 'data' OR data_prevista IS NOT NULL),
	CONSTRAINT "ck_medicao__fechada_diz_quando_e_quem" CHECK(situacao = 'aberta' OR (fechada_em IS NOT NULL AND fechada_por_id IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_medicao__item_comercial_id_periodo` ON `medicao` (`item_comercial_id`,`periodo`) WHERE excluido_em IS NULL AND tipo = 'periodo';--> statement-breakpoint
CREATE INDEX `ix_medicao__situacao_data_prevista` ON `medicao` (`situacao`,`data_prevista`);--> statement-breakpoint
CREATE INDEX `ix_medicao__item_comercial_id` ON `medicao` (`item_comercial_id`);--> statement-breakpoint
CREATE INDEX `ix_medicao__fechada_por_id` ON `medicao` (`fechada_por_id`);--> statement-breakpoint
CREATE TABLE `medicao_entregavel` (
	`medicao_id` text NOT NULL,
	`entregavel_id` text NOT NULL,
	PRIMARY KEY(`medicao_id`, `entregavel_id`),
	FOREIGN KEY (`medicao_id`) REFERENCES `medicao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`entregavel_id`) REFERENCES `entregavel`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `ix_medicao_entregavel__entregavel_id` ON `medicao_entregavel` (`entregavel_id`);--> statement-breakpoint
CREATE TABLE `modelo_condicoes_comerciais` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`conteudo` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_modelo_condicoes_comerciais__conteudo_json" CHECK(json_valid(conteudo))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_modelo_condicoes_comerciais__nome` ON `modelo_condicoes_comerciais` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `modelo_estrutura_pastas` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`arvore` text NOT NULL,
	`quando_criar` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_modelo_estrutura_pastas__arvore_json" CHECK(json_valid(arvore)),
	CONSTRAINT "ck_modelo_estrutura_pastas__quando_criar_valores" CHECK(quando_criar IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_modelo_estrutura_pastas__nome` ON `modelo_estrutura_pastas` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `modelo_pagina` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`servico_id` text,
	`nome` text NOT NULL,
	`conteudo` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`servico_id`) REFERENCES `servico`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_modelo_pagina__tipo_valores" CHECK(tipo IN ('envelope', 'proposta', 'onboarding')),
	CONSTRAINT "ck_modelo_pagina__conteudo_json" CHECK(json_valid(conteudo))
);
--> statement-breakpoint
CREATE INDEX `ix_modelo_pagina__servico_id` ON `modelo_pagina` (`servico_id`);--> statement-breakpoint
CREATE TABLE `modelo_processo` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`situacao` text DEFAULT 'ativo' NOT NULL,
	`versao_atual` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_modelo_processo__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_modelo_processo__nome` ON `modelo_processo` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `modelo_tarefa` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`situacao` text DEFAULT 'ativo' NOT NULL,
	`versao_atual` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_modelo_tarefa__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_modelo_tarefa__nome` ON `modelo_tarefa` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `nota` (
	`id` text PRIMARY KEY NOT NULL,
	`contato_id` text,
	`projeto_id` text,
	`modelo_processo_id` text,
	`processo_id` text,
	`tipo` text DEFAULT 'anotacao' NOT NULL,
	`texto` text NOT NULL,
	`reuniao_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reuniao_id`) REFERENCES `reuniao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_nota__tipo_valores" CHECK(tipo IN ('anotacao', 'aprendizado')),
	CONSTRAINT "ck_nota__exatamente_um_dono_a_8" CHECK((CASE WHEN contato_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN projeto_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN modelo_processo_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN processo_id IS NULL THEN 0 ELSE 1 END) = 1)
);
--> statement-breakpoint
CREATE INDEX `ix_nota__contato_id` ON `nota` (`contato_id`);--> statement-breakpoint
CREATE INDEX `ix_nota__projeto_id` ON `nota` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_nota__modelo_processo_id` ON `nota` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_nota__processo_id` ON `nota` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_nota__reuniao_id` ON `nota` (`reuniao_id`);--> statement-breakpoint
CREATE TABLE `notificacao` (
	`id` text PRIMARY KEY NOT NULL,
	`regra_id` text NOT NULL,
	`entidade` text,
	`entidade_id` text,
	`canal` text NOT NULL,
	`chave_unica` text NOT NULL,
	`resumo` text NOT NULL,
	`enviada_em` text,
	`situacao_envio` text DEFAULT 'pendente' NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`regra_id`) REFERENCES `regra_lembrete`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_notificacao__canal_valores" CHECK(canal IN ('telegram', 'email')),
	CONSTRAINT "ck_notificacao__situacao_envio_valores" CHECK(situacao_envio IN ('pendente', 'enviada', 'falhou')),
	CONSTRAINT "ck_notificacao__enviada_tem_data" CHECK(situacao_envio <> 'enviada' OR enviada_em IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_notificacao__chave_unica` ON `notificacao` (`chave_unica`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_notificacao__regra_id` ON `notificacao` (`regra_id`);--> statement-breakpoint
CREATE TABLE `ocorrencia` (
	`id` text PRIMARY KEY NOT NULL,
	`rotina_id` text NOT NULL,
	`periodo` text NOT NULL,
	`processo_id` text,
	`tarefa_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`rotina_id`) REFERENCES `rotina`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tarefa_id`) REFERENCES `tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ocorrencia__exatamente_um_entre_processo_e_tarefa_a_8" CHECK((processo_id IS NULL) <> (tarefa_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__rotina_id_periodo` ON `ocorrencia` (`rotina_id`,`periodo`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__processo_id` ON `ocorrencia` (`processo_id`) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__tarefa_id` ON `ocorrencia` (`tarefa_id`) WHERE excluido_em IS NULL AND tarefa_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__rotina_id` ON `ocorrencia` (`rotina_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__processo_id` ON `ocorrencia` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__tarefa_id` ON `ocorrencia` (`tarefa_id`);--> statement-breakpoint
CREATE TABLE `oportunidade` (
	`id` text PRIMARY KEY NOT NULL,
	`contato_id` text NOT NULL,
	`funil_id` text NOT NULL,
	`etapa_id` text,
	`titulo` text NOT NULL,
	`valor_estimado` integer,
	`situacao` text DEFAULT 'aberta' NOT NULL,
	`motivo_perda` text,
	`fechada_em` text,
	`ultima_atividade_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`funil_id`) REFERENCES `funil`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`etapa_id`) REFERENCES `etapa_funil`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_oportunidade__situacao_valores" CHECK(situacao IN ('aberta', 'ganha', 'perdida')),
	CONSTRAINT "ck_oportunidade__aberta_esta_numa_etapa_fechada_nao" CHECK((situacao = 'aberta') = (etapa_id IS NOT NULL)),
	CONSTRAINT "ck_oportunidade__fechada_tem_data" CHECK(situacao = 'aberta' OR fechada_em IS NOT NULL),
	CONSTRAINT "ck_oportunidade__perdida_tem_motivo" CHECK(situacao <> 'perdida' OR motivo_perda IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_oportunidade__funil_id_situacao_etapa_id` ON `oportunidade` (`funil_id`,`situacao`,`etapa_id`);--> statement-breakpoint
CREATE INDEX `ix_oportunidade__situacao_fechada_em` ON `oportunidade` (`situacao`,`fechada_em`);--> statement-breakpoint
CREATE INDEX `ix_oportunidade__contato_id` ON `oportunidade` (`contato_id`);--> statement-breakpoint
CREATE INDEX `ix_oportunidade__etapa_id` ON `oportunidade` (`etapa_id`);--> statement-breakpoint
CREATE TABLE `parcela` (
	`id` text PRIMARY KEY NOT NULL,
	`proposta_id` text,
	`contrato_id` text,
	`ordem` integer NOT NULL,
	`descricao` text NOT NULL,
	`valor` integer NOT NULL,
	`prazo` text,
	`paga` integer DEFAULT 0 NOT NULL,
	`paga_em` text,
	`medicao_id` text,
	`ajuste_origem_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`proposta_id`) REFERENCES `proposta`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contrato_id`) REFERENCES `contrato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`medicao_id`) REFERENCES `medicao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ajuste_origem_id`) REFERENCES `ajuste_medicao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_parcela__paga_booleano" CHECK(paga IN (0, 1)),
	CONSTRAINT "ck_parcela__exatamente_um_entre_proposta_e_contrato_a_8" CHECK((proposta_id IS NULL) <> (contrato_id IS NULL)),
	CONSTRAINT "ck_parcela__paga_tem_a_data_do_pagamento" CHECK(NOT paga OR paga_em IS NOT NULL),
	CONSTRAINT "ck_parcela__medicao_e_ajuste_so_em_parcela_de_contrato" CHECK(contrato_id IS NOT NULL OR (medicao_id IS NULL AND ajuste_origem_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_parcela__ajuste_origem_id` ON `parcela` (`ajuste_origem_id`) WHERE excluido_em IS NULL AND ajuste_origem_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_parcela__contrato_id_ordem` ON `parcela` (`contrato_id`,`ordem`);--> statement-breakpoint
CREATE INDEX `ix_parcela__paga_prazo_parcial` ON `parcela` (`paga`,`prazo`) WHERE contrato_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_parcela__paga_paga_em_parcial` ON `parcela` (`paga`,`paga_em`) WHERE contrato_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_parcela__proposta_id` ON `parcela` (`proposta_id`);--> statement-breakpoint
CREATE INDEX `ix_parcela__medicao_id` ON `parcela` (`medicao_id`);--> statement-breakpoint
CREATE INDEX `ix_parcela__ajuste_origem_id` ON `parcela` (`ajuste_origem_id`);--> statement-breakpoint
CREATE TABLE `pergunta_aberta` (
	`id` text PRIMARY KEY NOT NULL,
	`texto` text NOT NULL,
	`estado` text DEFAULT 'aberta' NOT NULL,
	`reuniao_id` text,
	`resposta` text,
	`respondida_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`reuniao_id`) REFERENCES `reuniao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_pergunta_aberta__estado_valores" CHECK(estado IN ('aberta', 'respondida', 'descartada')),
	CONSTRAINT "ck_pergunta_aberta__respondida_tem_resposta_e_data" CHECK(estado <> 'respondida' OR (resposta IS NOT NULL AND respondida_em IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_pergunta_aberta__estado` ON `pergunta_aberta` (`estado`);--> statement-breakpoint
CREATE INDEX `ix_pergunta_aberta__reuniao_id` ON `pergunta_aberta` (`reuniao_id`);--> statement-breakpoint
CREATE TABLE `pilar` (
	`id` text PRIMARY KEY NOT NULL,
	`marca_id` text NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`proporcao_alvo` integer,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`marca_id`) REFERENCES `marca`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_pilar__proporcao_de_0_a_100" CHECK(proporcao_alvo IS NULL OR proporcao_alvo BETWEEN 0 AND 100)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pilar__marca_id_nome` ON `pilar` (`marca_id`,`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_pilar__marca_id` ON `pilar` (`marca_id`);--> statement-breakpoint
CREATE TABLE `ponto_ancoragem` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text NOT NULL,
	`nome` text NOT NULL,
	`apelido` text NOT NULL,
	`posicao` integer NOT NULL,
	`estado` text DEFAULT 'inativo' NOT NULL,
	`foco` text,
	`prazo_validacao` text,
	`tentativas` integer DEFAULT 0 NOT NULL,
	`motivo_reprovacao` text,
	`acompanhamento_testes` text,
	`preparo` text,
	`preparado_em` text,
	`liberado_por_id` text,
	`liberado_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`liberado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ponto_ancoragem__estado_valores" CHECK(estado IN ('inativo', 'aguardando_validacao', 'aprovado', 'reprovado', 'liberado_forcado', 'parado')),
	CONSTRAINT "ck_ponto_ancoragem__foco_json" CHECK(json_valid(foco)),
	CONSTRAINT "ck_ponto_ancoragem__acompanhamento_testes_json" CHECK(json_valid(acompanhamento_testes)),
	CONSTRAINT "ck_ponto_ancoragem__preparo_json" CHECK(json_valid(preparo)),
	CONSTRAINT "ck_ponto_ancoragem__liberado_diz_quem_e_quando" CHECK(estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)),
	CONSTRAINT "ck_ponto_ancoragem__tentativas_nao_negativas" CHECK(tentativas >= 0),
	CONSTRAINT "ck_ponto_ancoragem__preparo_tem_a_data" CHECK((preparo IS NULL) = (preparado_em IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ponto_ancoragem__processo_id_apelido` ON `ponto_ancoragem` (`processo_id`,`apelido`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_ponto_ancoragem__estado_prazo_validacao` ON `ponto_ancoragem` (`estado`,`prazo_validacao`);--> statement-breakpoint
CREATE INDEX `ix_ponto_ancoragem__processo_id_posicao` ON `ponto_ancoragem` (`processo_id`,`posicao`);--> statement-breakpoint
CREATE INDEX `ix_ponto_ancoragem__liberado_por_id` ON `ponto_ancoragem` (`liberado_por_id`);--> statement-breakpoint
CREATE TABLE `previsao_entregaveis` (
	`id` text PRIMARY KEY NOT NULL,
	`item_comercial_id` text NOT NULL,
	`tipo_entregavel_id` text,
	`descricao` text,
	`quantidade` integer NOT NULL,
	`por_periodo` text,
	`prazo` text,
	`preferencia_saldo` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`item_comercial_id`) REFERENCES `item_comercial`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tipo_entregavel_id`) REFERENCES `tipo_entregavel`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_previsao_entregaveis__por_periodo_valores" CHECK(por_periodo IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')),
	CONSTRAINT "ck_previsao_entregaveis__preferencia_saldo_valores" CHECK(preferencia_saldo IN ('passa', 'perde', 'compensa', 'cobra', 'outra')),
	CONSTRAINT "ck_previsao_entregaveis__quantidade_positiva" CHECK(quantidade > 0)
);
--> statement-breakpoint
CREATE INDEX `ix_previsao_entregaveis__item_comercial_id` ON `previsao_entregaveis` (`item_comercial_id`);--> statement-breakpoint
CREATE INDEX `ix_previsao_entregaveis__tipo_entregavel_id` ON `previsao_entregaveis` (`tipo_entregavel_id`);--> statement-breakpoint
CREATE TABLE `processo_aplicado` (
	`id` text PRIMARY KEY NOT NULL,
	`versao_modelo_id` text NOT NULL,
	`snapshot` text NOT NULL,
	`dono_id` text NOT NULL,
	`projeto_id` text,
	`area_id` text,
	`parametros` text,
	`estado` text DEFAULT 'planejado' NOT NULL,
	`motivo_dispensa` text,
	`ancora` text NOT NULL,
	`origem_ancora` text,
	`direcao` text,
	`tipo_prazo` text NOT NULL,
	`data_ancora` text,
	`inicio` text,
	`prazo_final` text,
	`prioridade` integer,
	`data_meta` text,
	`origem` text DEFAULT 'manual' NOT NULL,
	`gatilho_id` text,
	`evento_origem_id` text,
	`tarefa_origem_id` text,
	`registro_origem_entidade` text,
	`registro_origem_id` text,
	`ligacao_origem_id` text,
	`nivel` integer DEFAULT 0 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`versao_modelo_id`) REFERENCES `versao_modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`dono_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`area_id`) REFERENCES `area_interna`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gatilho_id`) REFERENCES `gatilho_evento`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`evento_origem_id`) REFERENCES `evento_sistema`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tarefa_origem_id`) REFERENCES `tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ligacao_origem_id`) REFERENCES `ligacao_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_processo_aplicado__snapshot_json" CHECK(json_valid(snapshot)),
	CONSTRAINT "ck_processo_aplicado__parametros_json" CHECK(json_valid(parametros)),
	CONSTRAINT "ck_processo_aplicado__estado_valores" CHECK(estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
	CONSTRAINT "ck_processo_aplicado__ancora_valores" CHECK(ancora IN ('inicio', 'entrega', 'nenhuma')),
	CONSTRAINT "ck_processo_aplicado__origem_ancora_valores" CHECK(origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'ligacao')),
	CONSTRAINT "ck_processo_aplicado__direcao_valores" CHECK(direcao IN ('para_frente', 'para_tras')),
	CONSTRAINT "ck_processo_aplicado__tipo_prazo_valores" CHECK(tipo_prazo IN ('rigido', 'flexivel')),
	CONSTRAINT "ck_processo_aplicado__origem_valores" CHECK(origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_tarefa', 'sugestao', 'ligacao')),
	CONSTRAINT "ck_processo_aplicado__dispensado_tem_motivo" CHECK(estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_processo_aplicado__ligacao_diz_qual_ligacao_e_so_e_bfc1b4" CHECK((origem = 'ligacao') = (ligacao_origem_id IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__nivel_nao_negativo" CHECK(nivel >= 0),
	CONSTRAINT "ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb" CHECK((ancora = 'nenhuma') = (direcao IS NULL)),
	CONSTRAINT "ck_processo_aplicado__gatilho_diz_qual_evento" CHECK(origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__efeito_de_tarefa_diz_qual_tarefa" CHECK(origem <> 'efeito_de_tarefa' OR tarefa_origem_id IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_processo_aplicado__gatilho_id_evento_origem_id` ON `processo_aplicado` (`gatilho_id`,`evento_origem_id`) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__dono_id_estado` ON `processo_aplicado` (`dono_id`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__estado_tipo_prazo_prazo_final` ON `processo_aplicado` (`estado`,`tipo_prazo`,`prazo_final`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__ancora_estado_prioridade` ON `processo_aplicado` (`ancora`,`estado`,`prioridade`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__registro_origem_entidade_regist_815858` ON `processo_aplicado` (`registro_origem_entidade`,`registro_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__versao_modelo_id` ON `processo_aplicado` (`versao_modelo_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__projeto_id` ON `processo_aplicado` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__area_id` ON `processo_aplicado` (`area_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__gatilho_id` ON `processo_aplicado` (`gatilho_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__evento_origem_id` ON `processo_aplicado` (`evento_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__tarefa_origem_id` ON `processo_aplicado` (`tarefa_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__ligacao_origem_id` ON `processo_aplicado` (`ligacao_origem_id`);--> statement-breakpoint
CREATE TABLE `projeto` (
	`id` text PRIMARY KEY NOT NULL,
	`contato_id` text NOT NULL,
	`contrato_id` text,
	`item_comercial_id` text,
	`servico_id` text,
	`nome` text NOT NULL,
	`descricao` text,
	`estado` text DEFAULT 'planejado' NOT NULL,
	`inicio_previsto` text,
	`fim_previsto` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contrato_id`) REFERENCES `contrato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_comercial_id`) REFERENCES `item_comercial`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`servico_id`) REFERENCES `servico`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_projeto__estado_valores" CHECK(estado IN ('planejado', 'em_andamento', 'pausado', 'finalizado'))
);
--> statement-breakpoint
CREATE INDEX `ix_projeto__contato_id_estado` ON `projeto` (`contato_id`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_projeto__contrato_id` ON `projeto` (`contrato_id`);--> statement-breakpoint
CREATE INDEX `ix_projeto__item_comercial_id` ON `projeto` (`item_comercial_id`);--> statement-breakpoint
CREATE INDEX `ix_projeto__servico_id` ON `projeto` (`servico_id`);--> statement-breakpoint
CREATE TABLE `proposta` (
	`id` text PRIMARY KEY NOT NULL,
	`oportunidade_id` text NOT NULL,
	`versao` integer DEFAULT 1 NOT NULL,
	`estado` text DEFAULT 'rascunho' NOT NULL,
	`nome_exibido` text,
	`titulo` text NOT NULL,
	`subtitulo` text,
	`escopo` text,
	`prazo_entrega` text,
	`mostrar_valores_por_item` integer DEFAULT 1 NOT NULL,
	`pagina_id` text,
	`condicoes_id` text,
	`enviada_em` text,
	`aceita_em` text,
	`aceita_como` text,
	`validade` text,
	`campos_extra` text DEFAULT '{}' NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`oportunidade_id`) REFERENCES `oportunidade`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pagina_id`) REFERENCES `modelo_pagina`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`condicoes_id`) REFERENCES `modelo_condicoes_comerciais`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_proposta__estado_valores" CHECK(estado IN ('rascunho', 'enviada', 'aceita', 'recusada', 'substituida')),
	CONSTRAINT "ck_proposta__mostrar_valores_por_item_booleano" CHECK(mostrar_valores_por_item IN (0, 1)),
	CONSTRAINT "ck_proposta__campos_extra_json" CHECK(json_valid(campos_extra)),
	CONSTRAINT "ck_proposta__aceita_tem_data" CHECK(estado <> 'aceita' OR aceita_em IS NOT NULL),
	CONSTRAINT "ck_proposta__enviada_tem_data" CHECK(estado = 'rascunho' OR enviada_em IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_proposta__oportunidade_id_versao` ON `proposta` (`oportunidade_id`,`versao`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_proposta__oportunidade_id` ON `proposta` (`oportunidade_id`) WHERE excluido_em IS NULL AND estado = 'aceita';--> statement-breakpoint
CREATE INDEX `ix_proposta__enviada_em` ON `proposta` (`enviada_em`);--> statement-breakpoint
CREATE INDEX `ix_proposta__oportunidade_id` ON `proposta` (`oportunidade_id`);--> statement-breakpoint
CREATE INDEX `ix_proposta__pagina_id` ON `proposta` (`pagina_id`);--> statement-breakpoint
CREATE INDEX `ix_proposta__condicoes_id` ON `proposta` (`condicoes_id`);--> statement-breakpoint
CREATE TABLE `publicacao` (
	`id` text PRIMARY KEY NOT NULL,
	`entregavel_id` text NOT NULL,
	`rede` text DEFAULT 'instagram' NOT NULL,
	`perfil` text,
	`tipo_conteudo_id` text,
	`pilar_id` text,
	`legenda` text,
	`descricao_visual` text,
	`link_publicacao` text,
	`metricas` text,
	`metricas_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`entregavel_id`) REFERENCES `entregavel`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`tipo_conteudo_id`) REFERENCES `tipo_conteudo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pilar_id`) REFERENCES `pilar`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_publicacao__metricas_json" CHECK(json_valid(metricas))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_publicacao__entregavel_id` ON `publicacao` (`entregavel_id`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_publicacao__entregavel_id` ON `publicacao` (`entregavel_id`);--> statement-breakpoint
CREATE INDEX `ix_publicacao__tipo_conteudo_id` ON `publicacao` (`tipo_conteudo_id`);--> statement-breakpoint
CREATE INDEX `ix_publicacao__pilar_id` ON `publicacao` (`pilar_id`);--> statement-breakpoint
CREATE TABLE `regra_alternancia` (
	`id` text PRIMARY KEY NOT NULL,
	`marca_id` text NOT NULL,
	`tipo_regra` text NOT NULL,
	`parametros` text,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`marca_id`) REFERENCES `marca`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_regra_alternancia__tipo_regra_valores" CHECK(tipo_regra IN ('nao_repetir_tipo_seguido')),
	CONSTRAINT "ck_regra_alternancia__parametros_json" CHECK(json_valid(parametros)),
	CONSTRAINT "ck_regra_alternancia__ativa_booleano" CHECK(ativa IN (0, 1))
);
--> statement-breakpoint
CREATE INDEX `ix_regra_alternancia__marca_id` ON `regra_alternancia` (`marca_id`);--> statement-breakpoint
CREATE TABLE `regra_lembrete` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`tipo` text NOT NULL,
	`parametros` text NOT NULL,
	`canal` text DEFAULT 'telegram' NOT NULL,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_regra_lembrete__tipo_valores" CHECK(tipo IN ('antes_do_prazo', 'antes_do_compromisso', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')),
	CONSTRAINT "ck_regra_lembrete__parametros_json" CHECK(json_valid(parametros)),
	CONSTRAINT "ck_regra_lembrete__canal_valores" CHECK(canal IN ('telegram', 'email')),
	CONSTRAINT "ck_regra_lembrete__ativa_booleano" CHECK(ativa IN (0, 1))
);
--> statement-breakpoint
CREATE TABLE `resposta_formulario` (
	`id` text PRIMARY KEY NOT NULL,
	`formulario_id` text NOT NULL,
	`contato_id` text NOT NULL,
	`projeto_id` text,
	`respostas` text NOT NULL,
	`preenchida_por` text NOT NULL,
	`enviada_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`formulario_id`) REFERENCES `formulario`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contato_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_resposta_formulario__respostas_json" CHECK(json_valid(respostas)),
	CONSTRAINT "ck_resposta_formulario__preenchida_por_valores" CHECK(preenchida_por IN ('cliente', 'usuario'))
);
--> statement-breakpoint
CREATE INDEX `ix_resposta_formulario__contato_id_formulario_id` ON `resposta_formulario` (`contato_id`,`formulario_id`);--> statement-breakpoint
CREATE INDEX `ix_resposta_formulario__formulario_id` ON `resposta_formulario` (`formulario_id`);--> statement-breakpoint
CREATE INDEX `ix_resposta_formulario__projeto_id` ON `resposta_formulario` (`projeto_id`);--> statement-breakpoint
CREATE TABLE `resultado_teste` (
	`id` text PRIMARY KEY NOT NULL,
	`ponto_id` text NOT NULL,
	`hook` text NOT NULL,
	`tentativa` integer NOT NULL,
	`passou` integer NOT NULL,
	`motivo` text,
	`tarefas_devolvidas` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`ponto_id`) REFERENCES `ponto_ancoragem`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_resultado_teste__passou_booleano" CHECK(passou IN (0, 1)),
	CONSTRAINT "ck_resultado_teste__tarefas_devolvidas_json" CHECK(json_valid(tarefas_devolvidas)),
	CONSTRAINT "ck_resultado_teste__falha_tem_motivo" CHECK(passou OR motivo IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_resultado_teste__ponto_id_criado_em` ON `resultado_teste` (`ponto_id`,`criado_em`);--> statement-breakpoint
CREATE TABLE `reuniao` (
	`id` text PRIMARY KEY NOT NULL,
	`momento` text NOT NULL,
	`assunto` text NOT NULL,
	`estado` text DEFAULT 'aberta' NOT NULL,
	`briefing_usado` text,
	`ata` text,
	`sugestao_id` text,
	`compromisso_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`sugestao_id`) REFERENCES `sugestao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`compromisso_id`) REFERENCES `compromisso`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_reuniao__estado_valores" CHECK(estado IN ('aberta', 'encerrada')),
	CONSTRAINT "ck_reuniao__briefing_usado_json" CHECK(json_valid(briefing_usado))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_reuniao__sugestao_id` ON `reuniao` (`sugestao_id`) WHERE excluido_em IS NULL AND sugestao_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_reuniao__compromisso_id` ON `reuniao` (`compromisso_id`) WHERE excluido_em IS NULL AND compromisso_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_reuniao__momento` ON `reuniao` (`momento`);--> statement-breakpoint
CREATE INDEX `ix_reuniao__sugestao_id` ON `reuniao` (`sugestao_id`);--> statement-breakpoint
CREATE INDEX `ix_reuniao__compromisso_id` ON `reuniao` (`compromisso_id`);--> statement-breakpoint
CREATE TABLE `rotina` (
	`id` text PRIMARY KEY NOT NULL,
	`modelo_processo_id` text,
	`modelo_tarefa_id` text,
	`dono_id` text NOT NULL,
	`projeto_id` text,
	`area_id` text,
	`pacote_id` text,
	`parametros` text,
	`recorrencia` text NOT NULL,
	`inicio` text NOT NULL,
	`fim` text,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_tarefa_id`) REFERENCES `modelo_tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`dono_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`area_id`) REFERENCES `area_interna`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pacote_id`) REFERENCES `item_comercial`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_rotina__parametros_json" CHECK(json_valid(parametros)),
	CONSTRAINT "ck_rotina__recorrencia_json" CHECK(json_valid(recorrencia)),
	CONSTRAINT "ck_rotina__ativa_booleano" CHECK(ativa IN (0, 1)),
	CONSTRAINT "ck_rotina__exatamente_um_entre_modelo_de_processo_e_d_35b107" CHECK((modelo_processo_id IS NULL) <> (modelo_tarefa_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_rotina__ativa` ON `rotina` (`ativa`);--> statement-breakpoint
CREATE INDEX `ix_rotina__modelo_processo_id` ON `rotina` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__modelo_tarefa_id` ON `rotina` (`modelo_tarefa_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__dono_id` ON `rotina` (`dono_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__projeto_id` ON `rotina` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__area_id` ON `rotina` (`area_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__pacote_id` ON `rotina` (`pacote_id`);--> statement-breakpoint
CREATE TABLE `servico` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`modelo_processo_id` text,
	`pagina_padrao_id` text,
	`ativo` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pagina_padrao_id`) REFERENCES `modelo_pagina`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_servico__ativo_booleano" CHECK(ativo IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_servico__nome` ON `servico` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_servico__modelo_processo_id` ON `servico` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_servico__pagina_padrao_id` ON `servico` (`pagina_padrao_id`);--> statement-breakpoint
CREATE TABLE `sessao_agente` (
	`id` text PRIMARY KEY NOT NULL,
	`ator_id` text NOT NULL,
	`ferramenta` text DEFAULT 'claude_code' NOT NULL,
	`acionada_por` text NOT NULL,
	`inicio` text NOT NULL,
	`fim` text,
	`tarefas_feitas` integer DEFAULT 0 NOT NULL,
	`motivo_parada` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`ator_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_sessao_agente__ferramenta_valores" CHECK(ferramenta IN ('claude_code', 'codex')),
	CONSTRAINT "ck_sessao_agente__acionada_por_valores" CHECK(acionada_por IN ('canal', 'telegram', 'botao', 'rotina'))
);
--> statement-breakpoint
CREATE INDEX `ix_sessao_agente__inicio` ON `sessao_agente` (`inicio`);--> statement-breakpoint
CREATE INDEX `ix_sessao_agente__ator_id` ON `sessao_agente` (`ator_id`);--> statement-breakpoint
CREATE TABLE `skill` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`caminho_repositorio` text NOT NULL,
	`conteudo_publicado` text,
	`versao_commit` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_skill__nome` ON `skill` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_skill__caminho_repositorio` ON `skill` (`caminho_repositorio`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `sugestao` (
	`id` text PRIMARY KEY NOT NULL,
	`autor_id` text NOT NULL,
	`origem` text NOT NULL,
	`titulo` text NOT NULL,
	`estado` text DEFAULT 'pendente' NOT NULL,
	`decidida_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`autor_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_sugestao__origem_valores" CHECK(origem IN ('claude', 'reuniao', 'usuario')),
	CONSTRAINT "ck_sugestao__estado_valores" CHECK(estado IN ('pendente', 'aprovado', 'parcialmente_aprovado', 'rejeitado')),
	CONSTRAINT "ck_sugestao__decidida_tem_data" CHECK(estado = 'pendente' OR decidida_em IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_sugestao__estado_criado_em` ON `sugestao` (`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_sugestao__autor_id` ON `sugestao` (`autor_id`);--> statement-breakpoint
CREATE TABLE `tarefa` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text,
	`dono_id` text,
	`projeto_id` text,
	`oportunidade_id` text,
	`area_id` text,
	`versao_modelo_id` text NOT NULL,
	`apelido` text,
	`posicao` integer,
	`estado` text DEFAULT 'bloqueada' NOT NULL,
	`modo` text DEFAULT 'manual' NOT NULL,
	`prazo` text,
	`inicio_previsto` text,
	`prioridade` integer,
	`responsavel_id` text,
	`estimativa` integer,
	`entradas_resolvidas` text,
	`saidas` text,
	`entrada_faltando` text,
	`reservada_por_id` text,
	`reservada_ate` text,
	`usa_skills` integer DEFAULT 1 NOT NULL,
	`contexto` text,
	`modelo_ia` text,
	`tentativas_ia` integer DEFAULT 1 NOT NULL,
	`tentativas_ia_usadas` integer DEFAULT 0 NOT NULL,
	`motivo_falha` text,
	`motivo_reabertura` text,
	`motivo_dispensa` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`dono_id`) REFERENCES `contato`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`projeto_id`) REFERENCES `projeto`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`oportunidade_id`) REFERENCES `oportunidade`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`area_id`) REFERENCES `area_interna`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`versao_modelo_id`) REFERENCES `versao_modelo_tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`responsavel_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reservada_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_tarefa__estado_valores" CHECK(estado IN ('bloqueada', 'pronta', 'aguardando_entrada', 'em_andamento', 'concluida', 'concluida_por_ia', 'dispensada')),
	CONSTRAINT "ck_tarefa__modo_valores" CHECK(modo IN ('manual', 'ia')),
	CONSTRAINT "ck_tarefa__entradas_resolvidas_json" CHECK(json_valid(entradas_resolvidas)),
	CONSTRAINT "ck_tarefa__saidas_json" CHECK(json_valid(saidas)),
	CONSTRAINT "ck_tarefa__entrada_faltando_json" CHECK(json_valid(entrada_faltando)),
	CONSTRAINT "ck_tarefa__usa_skills_booleano" CHECK(usa_skills IN (0, 1)),
	CONSTRAINT "ck_tarefa__contexto_json" CHECK(json_valid(contexto)),
	CONSTRAINT "ck_tarefa__dentro_de_um_processo_ou_avulsa_com_dono_a_8_r09" CHECK(processo_id IS NOT NULL OR dono_id IS NOT NULL),
	CONSTRAINT "ck_tarefa__no_processo_tem_apelido_e_posicao" CHECK(processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)),
	CONSTRAINT "ck_tarefa__reserva_tem_quem_e_ate_quando" CHECK((reservada_por_id IS NULL) = (reservada_ate IS NULL)),
	CONSTRAINT "ck_tarefa__dispensada_tem_motivo" CHECK(estado <> 'dispensada' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_tarefa__aguardando_entrada_diz_o_que_falta" CHECK(estado <> 'aguardando_entrada' OR entrada_faltando IS NOT NULL),
	CONSTRAINT "ck_tarefa__pelo_menos_uma_tentativa" CHECK(tentativas_ia >= 1),
	CONSTRAINT "ck_tarefa__tentativas_usadas_nao_negativas" CHECK(tentativas_ia_usadas >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_tarefa__processo_id_apelido` ON `tarefa` (`processo_id`,`apelido`) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_tarefa__estado_modo_prioridade_prazo` ON `tarefa` (`estado`,`modo`,`prioridade`,`prazo`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__processo_id_posicao` ON `tarefa` (`processo_id`,`posicao`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__estado_prazo` ON `tarefa` (`estado`,`prazo`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__dono_id_estado` ON `tarefa` (`dono_id`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__projeto_id` ON `tarefa` (`projeto_id`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__oportunidade_id` ON `tarefa` (`oportunidade_id`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__area_id` ON `tarefa` (`area_id`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__versao_modelo_id` ON `tarefa` (`versao_modelo_id`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__responsavel_id` ON `tarefa` (`responsavel_id`);--> statement-breakpoint
CREATE INDEX `ix_tarefa__reservada_por_id` ON `tarefa` (`reservada_por_id`);--> statement-breakpoint
CREATE TABLE `tipo_conteudo` (
	`id` text PRIMARY KEY NOT NULL,
	`marca_id` text NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`marca_id`) REFERENCES `marca`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_tipo_conteudo__marca_id_nome` ON `tipo_conteudo` (`marca_id`,`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_tipo_conteudo__marca_id` ON `tipo_conteudo` (`marca_id`);--> statement-breakpoint
CREATE TABLE `tipo_entregavel` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`servico_padrao_id` text,
	`vai_para_rede` integer DEFAULT 0 NOT NULL,
	`ativo` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`servico_padrao_id`) REFERENCES `servico`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_tipo_entregavel__vai_para_rede_booleano" CHECK(vai_para_rede IN (0, 1)),
	CONSTRAINT "ck_tipo_entregavel__ativo_booleano" CHECK(ativo IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_tipo_entregavel__nome` ON `tipo_entregavel` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_tipo_entregavel__servico_padrao_id` ON `tipo_entregavel` (`servico_padrao_id`);--> statement-breakpoint
CREATE TABLE `versao_modelo_processo` (
	`id` text PRIMARY KEY NOT NULL,
	`modelo_id` text NOT NULL,
	`numero` integer NOT NULL,
	`parametros` text,
	`sequencia` text NOT NULL,
	`dono_padrao` text,
	`area_padrao_id` text,
	`agendamento_padrao` text,
	`processos_ligados` text,
	`publicada_em` text NOT NULL,
	`nota_mudanca` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`modelo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`area_padrao_id`) REFERENCES `area_interna`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_modelo_processo__parametros_json" CHECK(json_valid(parametros)),
	CONSTRAINT "ck_versao_modelo_processo__sequencia_json" CHECK(json_valid(sequencia)),
	CONSTRAINT "ck_versao_modelo_processo__dono_padrao_valores" CHECK(dono_padrao IN ('empresa')),
	CONSTRAINT "ck_versao_modelo_processo__agendamento_padrao_json" CHECK(json_valid(agendamento_padrao)),
	CONSTRAINT "ck_versao_modelo_processo__processos_ligados_json" CHECK(json_valid(processos_ligados))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_modelo_processo__modelo_id_numero` ON `versao_modelo_processo` (`modelo_id`,`numero`);--> statement-breakpoint
CREATE INDEX `ix_versao_modelo_processo__area_padrao_id` ON `versao_modelo_processo` (`area_padrao_id`);--> statement-breakpoint
CREATE TABLE `versao_modelo_tarefa` (
	`id` text PRIMARY KEY NOT NULL,
	`modelo_id` text NOT NULL,
	`numero` integer NOT NULL,
	`objetivo` text NOT NULL,
	`entradas` text NOT NULL,
	`saidas` text NOT NULL,
	`passos` text NOT NULL,
	`criterios_qualidade` text,
	`duracao_padrao` integer,
	`modo_padrao` text DEFAULT 'manual' NOT NULL,
	`apta_para_ia` integer DEFAULT 0 NOT NULL,
	`usa_skills` integer DEFAULT 1 NOT NULL,
	`efeitos` text,
	`contexto_padrao` text DEFAULT 'novo' NOT NULL,
	`modelo_ia` text,
	`tentativas_ia` integer DEFAULT 1 NOT NULL,
	`publicada_em` text NOT NULL,
	`nota_mudanca` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`modelo_id`) REFERENCES `modelo_tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_modelo_tarefa__entradas_json" CHECK(json_valid(entradas)),
	CONSTRAINT "ck_versao_modelo_tarefa__saidas_json" CHECK(json_valid(saidas)),
	CONSTRAINT "ck_versao_modelo_tarefa__passos_json" CHECK(json_valid(passos)),
	CONSTRAINT "ck_versao_modelo_tarefa__criterios_qualidade_json" CHECK(json_valid(criterios_qualidade)),
	CONSTRAINT "ck_versao_modelo_tarefa__modo_padrao_valores" CHECK(modo_padrao IN ('manual', 'ia')),
	CONSTRAINT "ck_versao_modelo_tarefa__apta_para_ia_booleano" CHECK(apta_para_ia IN (0, 1)),
	CONSTRAINT "ck_versao_modelo_tarefa__usa_skills_booleano" CHECK(usa_skills IN (0, 1)),
	CONSTRAINT "ck_versao_modelo_tarefa__efeitos_json" CHECK(json_valid(efeitos)),
	CONSTRAINT "ck_versao_modelo_tarefa__contexto_padrao_valores" CHECK(contexto_padrao IN ('novo', 'continua')),
	CONSTRAINT "ck_versao_modelo_tarefa__pelo_menos_uma_tentativa" CHECK(tentativas_ia >= 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_modelo_tarefa__modelo_id_numero` ON `versao_modelo_tarefa` (`modelo_id`,`numero`);--> statement-breakpoint
CREATE TABLE `versao_processo_fonte` (
	`versao_modelo_processo_id` text NOT NULL,
	`fonte_dados_id` text NOT NULL,
	PRIMARY KEY(`versao_modelo_processo_id`, `fonte_dados_id`),
	FOREIGN KEY (`versao_modelo_processo_id`) REFERENCES `versao_modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fonte_dados_id`) REFERENCES `fonte_dados`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `ix_versao_processo_fonte__fonte_dados_id` ON `versao_processo_fonte` (`fonte_dados_id`);--> statement-breakpoint
CREATE TABLE `versao_processo_sequencia` (
	`versao_modelo_processo_id` text NOT NULL,
	`ordem` integer NOT NULL,
	`tipo` text NOT NULL,
	`apelido` text NOT NULL,
	`modelo_tarefa_id` text,
	PRIMARY KEY(`versao_modelo_processo_id`, `ordem`),
	FOREIGN KEY (`versao_modelo_processo_id`) REFERENCES `versao_modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_tarefa_id`) REFERENCES `modelo_tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_processo_sequencia__tipo_valores" CHECK(tipo IN ('tarefa', 'ponto')),
	CONSTRAINT "ck_versao_processo_sequencia__tarefa_aponta_para_o_mo_8f0f63" CHECK((tipo = 'tarefa') = (modelo_tarefa_id IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_processo_sequencia__versao_modelo_processo__583e80` ON `versao_processo_sequencia` (`versao_modelo_processo_id`,`apelido`);--> statement-breakpoint
CREATE INDEX `ix_versao_processo_sequencia__modelo_tarefa_id` ON `versao_processo_sequencia` (`modelo_tarefa_id`);--> statement-breakpoint
CREATE TABLE `versao_tarefa_ferramenta` (
	`versao_modelo_tarefa_id` text NOT NULL,
	`ferramenta_id` text NOT NULL,
	PRIMARY KEY(`versao_modelo_tarefa_id`, `ferramenta_id`),
	FOREIGN KEY (`versao_modelo_tarefa_id`) REFERENCES `versao_modelo_tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ferramenta_id`) REFERENCES `ferramenta`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `ix_versao_tarefa_ferramenta__ferramenta_id` ON `versao_tarefa_ferramenta` (`ferramenta_id`);--> statement-breakpoint
CREATE TABLE `versao_tarefa_skill` (
	`versao_modelo_tarefa_id` text NOT NULL,
	`skill_id` text NOT NULL,
	PRIMARY KEY(`versao_modelo_tarefa_id`, `skill_id`),
	FOREIGN KEY (`versao_modelo_tarefa_id`) REFERENCES `versao_modelo_tarefa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`skill_id`) REFERENCES `skill`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `ix_versao_tarefa_skill__skill_id` ON `versao_tarefa_skill` (`skill_id`);