CREATE TABLE `acao_conexao` (
	`id` text PRIMARY KEY NOT NULL,
	`conexao_id` text NOT NULL,
	`nome` text NOT NULL,
	`efeito` text NOT NULL,
	`liberada` integer DEFAULT 0 NOT NULL,
	`aceita_repeticao` integer DEFAULT 0 NOT NULL,
	`definicao` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`conexao_id`) REFERENCES `conexao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_acao_conexao__efeito_valores" CHECK(efeito IN ('le', 'altera', 'sensivel')),
	CONSTRAINT "ck_acao_conexao__liberada_booleano" CHECK(liberada IN (0, 1)),
	CONSTRAINT "ck_acao_conexao__aceita_repeticao_booleano" CHECK(aceita_repeticao IN (0, 1)),
	CONSTRAINT "ck_acao_conexao__definicao_json" CHECK(json_valid(definicao))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_acao_conexao__conexao_id_nome` ON `acao_conexao` (`conexao_id`,`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_acao_conexao__conexao_id` ON `acao_conexao` (`conexao_id`);--> statement-breakpoint
CREATE TABLE `ajuste` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text,
	`operacao` text NOT NULL,
	`alvo` text NOT NULL,
	`valor` text,
	`justificativa` text NOT NULL,
	`por_onde` text NOT NULL,
	`fluxo_aplicado_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fluxo_aplicado_id`) REFERENCES `fluxo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ajuste__operacao_valores" CHECK(operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_quem', 'alterar_modelo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_tentativas', 'alterar_parametro', 'seguir_ligacao', 'descartar_ligacao')),
	CONSTRAINT "ck_ajuste__valor_json" CHECK(json_valid(valor)),
	CONSTRAINT "ck_ajuste__por_onde_valores" CHECK(por_onde IN ('editor', 'texto', 'json', 'sugestao')),
	CONSTRAINT "ck_ajuste__um_processo_ou_um_fluxo" CHECK((processo_id IS NULL) <> (fluxo_aplicado_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_ajuste__processo_id_criado_em` ON `ajuste` (`processo_id`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_ajuste__fluxo_aplicado_id_criado_em` ON `ajuste` (`fluxo_aplicado_id`,`criado_em`);--> statement-breakpoint
CREATE TABLE `aprendizado` (
	`id` text PRIMARY KEY NOT NULL,
	`texto` text NOT NULL,
	`vale_em` text NOT NULL,
	`vale_nome` text,
	`assunto_entidade` text,
	`assunto_id` text,
	`estado` text DEFAULT 'proposto' NOT NULL,
	`ponto_id` text,
	`decidido_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`ponto_id`) REFERENCES `ponto_ancoragem`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_aprendizado__vale_em_valores" CHECK(vale_em IN ('etapa', 'processo', 'setor', 'tudo')),
	CONSTRAINT "ck_aprendizado__estado_valores" CHECK(estado IN ('proposto', 'ativo', 'desligado', 'recusado')),
	CONSTRAINT "ck_aprendizado__fora_do_geral_diz_onde_vale" CHECK((vale_em = 'tudo') = (vale_nome IS NULL)),
	CONSTRAINT "ck_aprendizado__decidido_tem_data" CHECK(estado = 'proposto' OR decidido_em IS NOT NULL),
	CONSTRAINT "ck_aprendizado__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_aprendizado__estado_vale_em_vale_nome` ON `aprendizado` (`estado`,`vale_em`,`vale_nome`);--> statement-breakpoint
CREATE INDEX `ix_aprendizado__ponto_id` ON `aprendizado` (`ponto_id`);--> statement-breakpoint
CREATE TABLE `arquivo` (
	`id` text PRIMARY KEY NOT NULL,
	`conexao_id` text NOT NULL,
	`id_externo` text NOT NULL,
	`nome` text NOT NULL,
	`tipo_conteudo` text,
	`tamanho` integer,
	`marca` text,
	`conferido_em` text,
	`etapa_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`conexao_id`) REFERENCES `conexao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`etapa_id`) REFERENCES `etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_arquivo__conexao_id_id_externo_marca` ON `arquivo` (`conexao_id`,`id_externo`,`marca`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_arquivo__etapa_id` ON `arquivo` (`etapa_id`);--> statement-breakpoint
CREATE INDEX `ix_arquivo__conexao_id` ON `arquivo` (`conexao_id`);--> statement-breakpoint
CREATE TABLE `ator` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`nome` text NOT NULL,
	`email` text,
	`ativo` integer DEFAULT 1 NOT NULL,
	`representa_entidade` text,
	`representa_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ator__tipo_valores" CHECK(tipo IN ('pessoa', 'agente', 'sistema', 'externo')),
	CONSTRAINT "ck_ator__ativo_booleano" CHECK(ativo IN (0, 1)),
	CONSTRAINT "ck_ator__externo_diz_quem_representa_e_so_ele" CHECK((tipo = 'externo') = (representa_id IS NOT NULL)),
	CONSTRAINT "ck_ator__representa_tem_tabela_e_registro_juntos" CHECK((representa_entidade IS NULL) = (representa_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ator__representa_entidade_representa_id` ON `ator` (`representa_entidade`,`representa_id`) WHERE excluido_em IS NULL AND representa_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ator__email` ON `ator` (`email`) WHERE excluido_em IS NULL AND email IS NOT NULL;--> statement-breakpoint
CREATE TABLE `chamada` (
	`id` text PRIMARY KEY NOT NULL,
	`execucao_id` text,
	`etapa_id` text NOT NULL,
	`acao_id` text,
	`pedido` text NOT NULL,
	`chave_repeticao` text NOT NULL,
	`estado` text NOT NULL,
	`motivo` text,
	`resposta` text,
	`autorizada_por_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`execucao_id`) REFERENCES `execucao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`etapa_id`) REFERENCES `etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`acao_id`) REFERENCES `acao_conexao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`autorizada_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_chamada__estado_valores" CHECK(estado IN ('barrada', 'esperando_voce', 'enviada', 'feita', 'falhou', 'incerta')),
	CONSTRAINT "ck_chamada__resposta_json" CHECK(json_valid(resposta)),
	CONSTRAINT "ck_chamada__barrada_falha_e_incerta_tem_motivo" CHECK(estado NOT IN ('barrada', 'falhou', 'incerta') OR motivo IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_chamada__chave_repeticao` ON `chamada` (`chave_repeticao`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_chamada__etapa_id_criado_em` ON `chamada` (`etapa_id`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_chamada__estado_criado_em` ON `chamada` (`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_chamada__execucao_id` ON `chamada` (`execucao_id`);--> statement-breakpoint
CREATE INDEX `ix_chamada__acao_id` ON `chamada` (`acao_id`);--> statement-breakpoint
CREATE INDEX `ix_chamada__autorizada_por_id` ON `chamada` (`autorizada_por_id`);--> statement-breakpoint
CREATE TABLE `conexao` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`tipo` text NOT NULL,
	`servico` text NOT NULL,
	`nome_segredo` text,
	`ligada` integer DEFAULT 1 NOT NULL,
	`estado` text DEFAULT 'nao_testada' NOT NULL,
	`testada_em` text,
	`problema` text,
	`se_cair` text DEFAULT 'esperar' NOT NULL,
	`reserva_id` text,
	`sem_limite_ate` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`reserva_id`) REFERENCES `conexao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_conexao__tipo_valores" CHECK(tipo IN ('arquivos', 'rag', 'mcp', 'api', 'modelo', 'aviso')),
	CONSTRAINT "ck_conexao__ligada_booleano" CHECK(ligada IN (0, 1)),
	CONSTRAINT "ck_conexao__estado_valores" CHECK(estado IN ('nao_testada', 'funcionando', 'com_problema')),
	CONSTRAINT "ck_conexao__se_cair_valores" CHECK(se_cair IN ('esperar', 'trocar', 'passar_para_pessoa')),
	CONSTRAINT "ck_conexao__trocar_diz_por_qual" CHECK(se_cair <> 'trocar' OR reserva_id IS NOT NULL),
	CONSTRAINT "ck_conexao__problema_tem_motivo" CHECK(estado <> 'com_problema' OR problema IS NOT NULL),
	CONSTRAINT "ck_conexao__a_reserva_e_outra" CHECK(reserva_id IS NULL OR reserva_id <> id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_conexao__nome` ON `conexao` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_conexao__reserva_id` ON `conexao` (`reserva_id`);--> statement-breakpoint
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
	CONSTRAINT "ck_credencial_acesso__tipo_valores" CHECK(tipo IN ('token_mcp', 'token_programa', 'login_externo', 'link_registro')),
	CONSTRAINT "ck_credencial_acesso__escopo_json" CHECK(json_valid(escopo)),
	CONSTRAINT "ck_credencial_acesso__link_de_registro_aponta_para_um_ea021c" CHECK(tipo <> 'link_registro' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)),
	CONSTRAINT "ck_credencial_acesso__os_outros_tipos_tem_dono" CHECK(tipo = 'link_registro' OR ator_id IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_credencial_acesso__segredo_hash` ON `credencial_acesso` (`segredo_hash`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_credencial_acesso__ator_id` ON `credencial_acesso` (`ator_id`);--> statement-breakpoint
CREATE TABLE `definicao_campo` (
	`id` text PRIMARY KEY NOT NULL,
	`tabela_id` text NOT NULL,
	`nome` text NOT NULL,
	`rotulo` text NOT NULL,
	`tipo` text NOT NULL,
	`opcoes` text,
	`lista` text,
	`ajuda` text,
	`aponta_para` text,
	`obrigatorio` integer DEFAULT 0 NOT NULL,
	`sigiloso` integer DEFAULT 0 NOT NULL,
	`escondido` integer DEFAULT 0 NOT NULL,
	`so_se_existir` integer DEFAULT 0 NOT NULL,
	`criado` integer DEFAULT 1 NOT NULL,
	`ordem` integer NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`tabela_id`) REFERENCES `definicao_tabela`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_definicao_campo__tipo_valores" CHECK(tipo IN ('texto', 'texto_longo', 'inteiro', 'decimal', 'dinheiro', 'sim_nao', 'data', 'data_hora', 'opcao', 'lista', 'link', 'arquivo', 'referencia', 'registro', 'json')),
	CONSTRAINT "ck_definicao_campo__opcoes_json" CHECK(json_valid(opcoes)),
	CONSTRAINT "ck_definicao_campo__obrigatorio_booleano" CHECK(obrigatorio IN (0, 1)),
	CONSTRAINT "ck_definicao_campo__sigiloso_booleano" CHECK(sigiloso IN (0, 1)),
	CONSTRAINT "ck_definicao_campo__escondido_booleano" CHECK(escondido IN (0, 1)),
	CONSTRAINT "ck_definicao_campo__so_se_existir_booleano" CHECK(so_se_existir IN (0, 1)),
	CONSTRAINT "ck_definicao_campo__criado_booleano" CHECK(criado IN (0, 1)),
	CONSTRAINT "ck_definicao_campo__opcao_tem_as_opcoes" CHECK(tipo <> 'opcao' OR opcoes IS NOT NULL),
	CONSTRAINT "ck_definicao_campo__referencia_diz_a_tabela" CHECK((tipo = 'referencia') = (aponta_para IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_definicao_campo__tabela_id_nome` ON `definicao_campo` (`tabela_id`,`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_definicao_campo__tabela_id` ON `definicao_campo` (`tabela_id`);--> statement-breakpoint
CREATE TABLE `definicao_tabela` (
	`id` text PRIMARY KEY NOT NULL,
	`esquema_id` text NOT NULL,
	`nome` text NOT NULL,
	`rotulo` text NOT NULL,
	`regras` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`esquema_id`) REFERENCES `esquema_instalado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_definicao_tabela__regras_json" CHECK(json_valid(regras))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_definicao_tabela__nome` ON `definicao_tabela` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_definicao_tabela__esquema_id` ON `definicao_tabela` (`esquema_id`);--> statement-breakpoint
CREATE TABLE `entrega` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text NOT NULL,
	`fluxo_aplicado_id` text,
	`ramo` text,
	`peca` text NOT NULL,
	`versao` integer NOT NULL,
	`itens` text NOT NULL,
	`situacao` text DEFAULT 'pronta' NOT NULL,
	`anterior_id` text,
	`veio_de` text,
	`decidida_por_processo_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fluxo_aplicado_id`) REFERENCES `fluxo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`anterior_id`) REFERENCES `entrega`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`decidida_por_processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_entrega__itens_json" CHECK(json_valid(itens)),
	CONSTRAINT "ck_entrega__situacao_valores" CHECK(situacao IN ('pronta', 'aprovada', 'mudanca_pedida', 'substituida')),
	CONSTRAINT "ck_entrega__veio_de_json" CHECK(json_valid(veio_de)),
	CONSTRAINT "ck_entrega__a_primeira_nao_tem_anterior_as_outras_tem" CHECK((versao = 1) = (anterior_id IS NULL)),
	CONSTRAINT "ck_entrega__decidida_diz_por_qual_processo" CHECK(situacao NOT IN ('aprovada', 'mudanca_pedida') OR decidida_por_processo_id IS NOT NULL),
	CONSTRAINT "ck_entrega__versao_comeca_em_1" CHECK(versao >= 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_entrega__processo_id` ON `entrega` (`processo_id`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_entrega__fluxo_aplicado_id_ramo_peca_versao` ON `entrega` (`fluxo_aplicado_id`,`ramo`,`peca`,`versao`) WHERE excluido_em IS NULL AND fluxo_aplicado_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_entrega__situacao_criado_em` ON `entrega` (`situacao`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_entrega__processo_id` ON `entrega` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_entrega__fluxo_aplicado_id` ON `entrega` (`fluxo_aplicado_id`);--> statement-breakpoint
CREATE INDEX `ix_entrega__anterior_id` ON `entrega` (`anterior_id`);--> statement-breakpoint
CREATE INDEX `ix_entrega__decidida_por_processo_id` ON `entrega` (`decidida_por_processo_id`);--> statement-breakpoint
CREATE TABLE `esquema_instalado` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`categoria` text NOT NULL,
	`versao` integer DEFAULT 1 NOT NULL,
	`ligado` integer DEFAULT 1 NOT NULL,
	`depende` text,
	`visoes` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_esquema_instalado__categoria_valores" CHECK(categoria IN ('essencial', 'livre')),
	CONSTRAINT "ck_esquema_instalado__ligado_booleano" CHECK(ligado IN (0, 1)),
	CONSTRAINT "ck_esquema_instalado__depende_json" CHECK(json_valid(depende)),
	CONSTRAINT "ck_esquema_instalado__visoes_json" CHECK(json_valid(visoes))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_esquema_instalado__nome` ON `esquema_instalado` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `etapa` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text,
	`registro_origem_entidade` text,
	`registro_origem_id` text,
	`setor_id` text,
	`versao_modelo_id` text,
	`apelido` text,
	`posicao` integer,
	`estado` text DEFAULT 'bloqueada' NOT NULL,
	`prazo` text,
	`inicio_previsto` text,
	`prioridade` integer,
	`responsavel_id` text,
	`estimativa` integer,
	`recebido` text,
	`entregue` text,
	`reservada_por_id` text,
	`reservada_ate` text,
	`usa_skills` integer DEFAULT 1 NOT NULL,
	`contexto` text,
	`motivo_falha` text,
	`motivo_reabertura` text,
	`motivo_dispensa` text,
	`nome` text NOT NULL,
	`quem` text NOT NULL,
	`assunto_entidade` text,
	`assunto_id` text,
	`modelos` text,
	`espera_por` text,
	`espera_detalhe` text,
	`espera_ate` text,
	`tentativas` integer DEFAULT 1 NOT NULL,
	`tentativas_usadas` integer DEFAULT 0 NOT NULL,
	`rodada` integer DEFAULT 1 NOT NULL,
	`concluida_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`versao_modelo_id`) REFERENCES `versao_modelo_etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`responsavel_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reservada_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_etapa__estado_valores" CHECK(estado IN ('bloqueada', 'pronta', 'esperando', 'em_andamento', 'concluida', 'dispensada')),
	CONSTRAINT "ck_etapa__recebido_json" CHECK(json_valid(recebido)),
	CONSTRAINT "ck_etapa__entregue_json" CHECK(json_valid(entregue)),
	CONSTRAINT "ck_etapa__usa_skills_booleano" CHECK(usa_skills IN (0, 1)),
	CONSTRAINT "ck_etapa__contexto_json" CHECK(json_valid(contexto)),
	CONSTRAINT "ck_etapa__quem_valores" CHECK(quem IN ('pessoa', 'agente', 'funcao')),
	CONSTRAINT "ck_etapa__modelos_json" CHECK(json_valid(modelos)),
	CONSTRAINT "ck_etapa__espera_por_valores" CHECK(espera_por IN ('entrada', 'conexao', 'esquema_desligado', 'limite_de_uso', 'computador', 'autorizacao', 'fluxo', 'data')),
	CONSTRAINT "ck_etapa__dentro_de_um_processo_tem_apelido_e_posicao" CHECK(processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)),
	CONSTRAINT "ck_etapa__avulsa_vem_da_biblioteca" CHECK(processo_id IS NOT NULL OR versao_modelo_id IS NOT NULL),
	CONSTRAINT "ck_etapa__reserva_tem_quem_e_ate_quando" CHECK((reservada_por_id IS NULL) = (reservada_ate IS NULL)),
	CONSTRAINT "ck_etapa__dispensada_tem_motivo" CHECK(estado <> 'dispensada' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_etapa__esperando_diz_o_que_falta_e_so_ela" CHECK((estado = 'esperando') = (espera_por IS NOT NULL)),
	CONSTRAINT "ck_etapa__so_o_agente_tem_modelos" CHECK(modelos IS NULL OR quem = 'agente'),
	CONSTRAINT "ck_etapa__tentativas_nao_negativas" CHECK(tentativas >= 1 AND tentativas_usadas >= 0),
	CONSTRAINT "ck_etapa__concluida_entregou_e_tem_data" CHECK(estado <> 'concluida' OR (entregue IS NOT NULL AND concluida_em IS NOT NULL)),
	CONSTRAINT "ck_etapa__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL)),
	CONSTRAINT "ck_etapa__origem_com_tabela_e_registro_juntos" CHECK((registro_origem_entidade IS NULL) = (registro_origem_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_etapa__processo_id_apelido` ON `etapa` (`processo_id`,`apelido`) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_etapa__estado_quem_prioridade_prazo` ON `etapa` (`estado`,`quem`,`prioridade`,`prazo`);--> statement-breakpoint
CREATE INDEX `ix_etapa__processo_id_posicao` ON `etapa` (`processo_id`,`posicao`);--> statement-breakpoint
CREATE INDEX `ix_etapa__estado_prazo` ON `etapa` (`estado`,`prazo`);--> statement-breakpoint
CREATE INDEX `ix_etapa__estado_espera_ate` ON `etapa` (`estado`,`espera_ate`);--> statement-breakpoint
CREATE INDEX `ix_etapa__assunto_entidade_assunto_id_estado` ON `etapa` (`assunto_entidade`,`assunto_id`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_etapa__setor_id` ON `etapa` (`setor_id`);--> statement-breakpoint
CREATE INDEX `ix_etapa__versao_modelo_id` ON `etapa` (`versao_modelo_id`);--> statement-breakpoint
CREATE INDEX `ix_etapa__responsavel_id` ON `etapa` (`responsavel_id`);--> statement-breakpoint
CREATE INDEX `ix_etapa__reservada_por_id` ON `etapa` (`reservada_por_id`);--> statement-breakpoint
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
	`execucao_id` text,
	`correlacao` text,
	FOREIGN KEY (`ator_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sugestao_id`) REFERENCES `sugestao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`execucao_id`) REFERENCES `execucao`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_evento_historico__origem_valores" CHECK(origem IN ('ui', 'mcp', 'cron', 'evento', 'programa', 'externo')),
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
	CONSTRAINT "ck_evento_sistema__dados_json" CHECK(json_valid(dados))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_evento_sistema__ordem` ON `evento_sistema` (`ordem`);--> statement-breakpoint
CREATE INDEX `ix_evento_sistema__tipo_ordem` ON `evento_sistema` (`tipo`,`ordem`);--> statement-breakpoint
CREATE TABLE `execucao` (
	`id` text PRIMARY KEY NOT NULL,
	`etapa_id` text NOT NULL,
	`ator_id` text NOT NULL,
	`sessao_id` text,
	`inicio` text NOT NULL,
	`fim` text,
	`resultado` text,
	`recebido` text,
	`entregue` text,
	`ferramenta` text,
	`modelo` text,
	`consumo` text,
	`ferramenta_e_prompt` text,
	`motivo_falha` text,
	`rodada` integer DEFAULT 1 NOT NULL,
	`no_lugar_de` text,
	`motivo_troca` text,
	`chamadas` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`etapa_id`) REFERENCES `etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ator_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sessao_id`) REFERENCES `sessao_agente`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_execucao__resultado_valores" CHECK(resultado IN ('entregue', 'falhou', 'interrompida')),
	CONSTRAINT "ck_execucao__recebido_json" CHECK(json_valid(recebido)),
	CONSTRAINT "ck_execucao__entregue_json" CHECK(json_valid(entregue)),
	CONSTRAINT "ck_execucao__consumo_json" CHECK(json_valid(consumo)),
	CONSTRAINT "ck_execucao__ferramenta_e_prompt_json" CHECK(json_valid(ferramenta_e_prompt)),
	CONSTRAINT "ck_execucao__chamadas_json" CHECK(json_valid(chamadas)),
	CONSTRAINT "ck_execucao__terminada_tem_fim" CHECK(resultado IS NULL OR fim IS NOT NULL),
	CONSTRAINT "ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta" CHECK(sessao_id IS NULL OR ferramenta IS NOT NULL),
	CONSTRAINT "ck_execucao__falha_tem_motivo" CHECK(resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL),
	CONSTRAINT "ck_execucao__troca_tem_motivo" CHECK((no_lugar_de IS NULL) = (motivo_troca IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_execucao__etapa_id_inicio` ON `execucao` (`etapa_id`,`inicio`);--> statement-breakpoint
CREATE INDEX `ix_execucao__resultado_inicio` ON `execucao` (`resultado`,`inicio`);--> statement-breakpoint
CREATE INDEX `ix_execucao__ator_id` ON `execucao` (`ator_id`);--> statement-breakpoint
CREATE INDEX `ix_execucao__sessao_id` ON `execucao` (`sessao_id`);--> statement-breakpoint
CREATE TABLE `fluxo` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`setor_id` text,
	`situacao` text DEFAULT 'ativo' NOT NULL,
	`versao_atual` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_fluxo__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_fluxo__nome` ON `fluxo` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_fluxo__setor_id` ON `fluxo` (`setor_id`);--> statement-breakpoint
CREATE TABLE `fluxo_aplicado` (
	`id` text PRIMARY KEY NOT NULL,
	`versao_fluxo_id` text NOT NULL,
	`congelado` text NOT NULL,
	`recebe` text,
	`assunto_entidade` text,
	`assunto_id` text,
	`estado` text DEFAULT 'em_andamento' NOT NULL,
	`motivo_dispensa` text,
	`parado_desde` text,
	`origem` text DEFAULT 'manual' NOT NULL,
	`gatilho_id` text,
	`evento_origem_id` text,
	`concluido_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`versao_fluxo_id`) REFERENCES `versao_fluxo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gatilho_id`) REFERENCES `gatilho_evento`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`evento_origem_id`) REFERENCES `evento_sistema`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_fluxo_aplicado__congelado_json" CHECK(json_valid(congelado)),
	CONSTRAINT "ck_fluxo_aplicado__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_fluxo_aplicado__estado_valores" CHECK(estado IN ('em_andamento', 'concluido', 'dispensado')),
	CONSTRAINT "ck_fluxo_aplicado__origem_valores" CHECK(origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'fluxo')),
	CONSTRAINT "ck_fluxo_aplicado__dispensado_tem_motivo" CHECK(estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_fluxo_aplicado__concluido_tem_data" CHECK(estado <> 'concluido' OR concluido_em IS NOT NULL),
	CONSTRAINT "ck_fluxo_aplicado__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL)),
	CONSTRAINT "ck_fluxo_aplicado__gatilho_diz_qual_evento" CHECK(origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_fluxo_aplicado__gatilho_id_evento_origem_id` ON `fluxo_aplicado` (`gatilho_id`,`evento_origem_id`) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_fluxo_aplicado__estado_parado_desde` ON `fluxo_aplicado` (`estado`,`parado_desde`);--> statement-breakpoint
CREATE INDEX `ix_fluxo_aplicado__assunto_entidade_assunto_id_estado_7414be` ON `fluxo_aplicado` (`assunto_entidade`,`assunto_id`,`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_fluxo_aplicado__versao_fluxo_id` ON `fluxo_aplicado` (`versao_fluxo_id`);--> statement-breakpoint
CREATE INDEX `ix_fluxo_aplicado__gatilho_id` ON `fluxo_aplicado` (`gatilho_id`);--> statement-breakpoint
CREATE INDEX `ix_fluxo_aplicado__evento_origem_id` ON `fluxo_aplicado` (`evento_origem_id`);--> statement-breakpoint
CREATE TABLE `funcao` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`faz` text NOT NULL,
	`situacao` text DEFAULT 'ativo' NOT NULL,
	`versao_atual` integer,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_funcao__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_funcao__nome` ON `funcao` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `gatilho_evento` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo_evento` text NOT NULL,
	`filtro` text,
	`modelo_processo_id` text,
	`preenchimento` text NOT NULL,
	`ativo` integer DEFAULT 1 NOT NULL,
	`fluxo_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fluxo_id`) REFERENCES `fluxo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_gatilho_evento__filtro_json" CHECK(json_valid(filtro)),
	CONSTRAINT "ck_gatilho_evento__preenchimento_json" CHECK(json_valid(preenchimento)),
	CONSTRAINT "ck_gatilho_evento__ativo_booleano" CHECK(ativo IN (0, 1)),
	CONSTRAINT "ck_gatilho_evento__um_processo_ou_um_fluxo" CHECK((modelo_processo_id IS NULL) <> (fluxo_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__tipo_evento_ativo` ON `gatilho_evento` (`tipo_evento`,`ativo`);--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__modelo_processo_id` ON `gatilho_evento` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__fluxo_id` ON `gatilho_evento` (`fluxo_id`);--> statement-breakpoint
CREATE TABLE `informacao_compartilhada` (
	`id` text PRIMARY KEY NOT NULL,
	`fluxo_aplicado_id` text NOT NULL,
	`ramo` text NOT NULL,
	`chave` text NOT NULL,
	`valor` text NOT NULL,
	`gravada_por_id` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`fluxo_aplicado_id`) REFERENCES `fluxo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gravada_por_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_informacao_compartilhada__valor_json" CHECK(json_valid(valor))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_informacao_compartilhada__fluxo_aplicado_id_ramo_chave` ON `informacao_compartilhada` (`fluxo_aplicado_id`,`ramo`,`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_informacao_compartilhada__fluxo_aplicado_id` ON `informacao_compartilhada` (`fluxo_aplicado_id`);--> statement-breakpoint
CREATE INDEX `ix_informacao_compartilhada__gravada_por_id` ON `informacao_compartilhada` (`gravada_por_id`);--> statement-breakpoint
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
	CONSTRAINT "ck_item_validacao__origem_valores" CHECK(origem IN ('usuario', 'externo')),
	CONSTRAINT "ck_item_validacao__cumprido_booleano" CHECK(cumprido IN (0, 1)),
	CONSTRAINT "ck_item_validacao__decidido_diz_quem_e_quando" CHECK(cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_item_validacao__ponto_id` ON `item_validacao` (`ponto_id`);--> statement-breakpoint
CREATE INDEX `ix_item_validacao__decidido_por_id` ON `item_validacao` (`decidido_por_id`);--> statement-breakpoint
CREATE TABLE `ligacao_aplicada` (
	`id` text PRIMARY KEY NOT NULL,
	`fluxo_aplicado_id` text NOT NULL,
	`ligacao` text NOT NULL,
	`de_processo_id` text NOT NULL,
	`para_lugar` text NOT NULL,
	`ramo` text NOT NULL,
	`item` integer DEFAULT 0 NOT NULL,
	`estado` text NOT NULL,
	`comeca_em` text,
	`passa` text,
	`processo_criado_id` text,
	`motivo` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`fluxo_aplicado_id`) REFERENCES `fluxo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`de_processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_criado_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ligacao_aplicada__estado_valores" CHECK(estado IN ('esperando_data', 'esperando_outros', 'cumprida', 'descartada')),
	CONSTRAINT "ck_ligacao_aplicada__passa_json" CHECK(json_valid(passa)),
	CONSTRAINT "ck_ligacao_aplicada__cumprida_ou_descartada_com_motivo" CHECK(estado <> 'descartada' OR motivo IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ligacao_aplicada__de_processo_id_ligacao_item` ON `ligacao_aplicada` (`de_processo_id`,`ligacao`,`item`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ligacao_aplicada__fluxo_aplicado_id_ramo` ON `ligacao_aplicada` (`fluxo_aplicado_id`,`ramo`) WHERE excluido_em IS NULL AND item > 0;--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__estado_comeca_em` ON `ligacao_aplicada` (`estado`,`comeca_em`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__fluxo_aplicado_id_para_lugar_ram_baa4c2` ON `ligacao_aplicada` (`fluxo_aplicado_id`,`para_lugar`,`ramo`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__de_processo_id` ON `ligacao_aplicada` (`de_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__processo_criado_id` ON `ligacao_aplicada` (`processo_criado_id`);--> statement-breakpoint
CREATE TABLE `modelo_etapa` (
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
	CONSTRAINT "ck_modelo_etapa__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_modelo_etapa__nome` ON `modelo_etapa` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `modelo_processo` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`situacao` text DEFAULT 'ativo' NOT NULL,
	`versao_atual` integer DEFAULT 1 NOT NULL,
	`setor_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_modelo_processo__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_modelo_processo__nome` ON `modelo_processo` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_modelo_processo__setor_id` ON `modelo_processo` (`setor_id`);--> statement-breakpoint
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
	`etapa_id` text,
	`fluxo_aplicado_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`rotina_id`) REFERENCES `rotina`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`etapa_id`) REFERENCES `etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fluxo_aplicado_id`) REFERENCES `fluxo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ocorrencia__exatamente_um_processo_etapa_ou_fluxo" CHECK((CASE WHEN processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN fluxo_aplicado_id IS NOT NULL THEN 1 ELSE 0 END) = 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__rotina_id_periodo` ON `ocorrencia` (`rotina_id`,`periodo`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__processo_id` ON `ocorrencia` (`processo_id`) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__etapa_id` ON `ocorrencia` (`etapa_id`) WHERE excluido_em IS NULL AND etapa_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__fluxo_aplicado_id` ON `ocorrencia` (`fluxo_aplicado_id`) WHERE excluido_em IS NULL AND fluxo_aplicado_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__rotina_id` ON `ocorrencia` (`rotina_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__processo_id` ON `ocorrencia` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__etapa_id` ON `ocorrencia` (`etapa_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__fluxo_aplicado_id` ON `ocorrencia` (`fluxo_aplicado_id`);--> statement-breakpoint
CREATE TABLE `peca_instalada` (
	`id` text PRIMARY KEY NOT NULL,
	`pacote` text NOT NULL,
	`pacote_versao` text NOT NULL,
	`peca` text NOT NULL,
	`peca_nome` text NOT NULL,
	`versao` integer NOT NULL,
	`original` text NOT NULL,
	`pendente` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_peca_instalada__peca_valores" CHECK(peca IN ('etapa', 'processo', 'fluxo', 'funcao', 'conexao', 'esquema')),
	CONSTRAINT "ck_peca_instalada__original_json" CHECK(json_valid(original)),
	CONSTRAINT "ck_peca_instalada__pendente_json" CHECK(json_valid(pendente))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_peca_instalada__peca_peca_nome` ON `peca_instalada` (`peca`,`peca_nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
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
	`recebido` text,
	`entregue` text,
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
	CONSTRAINT "ck_ponto_ancoragem__recebido_json" CHECK(json_valid(recebido)),
	CONSTRAINT "ck_ponto_ancoragem__entregue_json" CHECK(json_valid(entregue)),
	CONSTRAINT "ck_ponto_ancoragem__liberado_diz_quem_e_quando" CHECK(estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)),
	CONSTRAINT "ck_ponto_ancoragem__tentativas_nao_negativas" CHECK(tentativas >= 0),
	CONSTRAINT "ck_ponto_ancoragem__preparo_tem_a_data" CHECK((preparo IS NULL) = (preparado_em IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ponto_ancoragem__processo_id_apelido` ON `ponto_ancoragem` (`processo_id`,`apelido`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_ponto_ancoragem__estado_prazo_validacao` ON `ponto_ancoragem` (`estado`,`prazo_validacao`);--> statement-breakpoint
CREATE INDEX `ix_ponto_ancoragem__processo_id_posicao` ON `ponto_ancoragem` (`processo_id`,`posicao`);--> statement-breakpoint
CREATE INDEX `ix_ponto_ancoragem__liberado_por_id` ON `ponto_ancoragem` (`liberado_por_id`);--> statement-breakpoint
CREATE TABLE `processo_aplicado` (
	`id` text PRIMARY KEY NOT NULL,
	`versao_modelo_id` text NOT NULL,
	`congelado` text NOT NULL,
	`setor_id` text,
	`recebe` text,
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
	`etapa_origem_id` text,
	`registro_origem_entidade` text,
	`registro_origem_id` text,
	`assunto_entidade` text,
	`assunto_id` text,
	`fluxo_aplicado_id` text,
	`lugar` text,
	`ramo` text,
	`resultado` text,
	`iniciado_em` text,
	`concluido_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`versao_modelo_id`) REFERENCES `versao_modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gatilho_id`) REFERENCES `gatilho_evento`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`evento_origem_id`) REFERENCES `evento_sistema`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`etapa_origem_id`) REFERENCES `etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fluxo_aplicado_id`) REFERENCES `fluxo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_processo_aplicado__congelado_json" CHECK(json_valid(congelado)),
	CONSTRAINT "ck_processo_aplicado__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_processo_aplicado__estado_valores" CHECK(estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
	CONSTRAINT "ck_processo_aplicado__ancora_valores" CHECK(ancora IN ('inicio', 'entrega', 'nenhuma')),
	CONSTRAINT "ck_processo_aplicado__origem_ancora_valores" CHECK(origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'fluxo')),
	CONSTRAINT "ck_processo_aplicado__direcao_valores" CHECK(direcao IN ('para_frente', 'para_tras')),
	CONSTRAINT "ck_processo_aplicado__tipo_prazo_valores" CHECK(tipo_prazo IN ('rigido', 'flexivel')),
	CONSTRAINT "ck_processo_aplicado__origem_valores" CHECK(origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'fluxo')),
	CONSTRAINT "ck_processo_aplicado__dispensado_tem_motivo" CHECK(estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_processo_aplicado__fluxo_lugar_e_ramo_vem_juntos" CHECK((fluxo_aplicado_id IS NULL AND lugar IS NULL AND ramo IS NULL) OR (fluxo_aplicado_id IS NOT NULL AND lugar IS NOT NULL AND ramo IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__origem_fluxo_e_de_quem_esta_num_fluxo" CHECK((origem = 'fluxo') = (fluxo_aplicado_id IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__concluido_tem_resultado_e_data" CHECK(estado <> 'concluido' OR (resultado IS NOT NULL AND concluido_em IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb" CHECK((ancora = 'nenhuma') = (direcao IS NULL)),
	CONSTRAINT "ck_processo_aplicado__gatilho_diz_qual_evento" CHECK(origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__efeito_de_etapa_diz_qual_etapa" CHECK(origem <> 'efeito_de_etapa' OR etapa_origem_id IS NOT NULL),
	CONSTRAINT "ck_processo_aplicado__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_processo_aplicado__gatilho_id_evento_origem_id` ON `processo_aplicado` (`gatilho_id`,`evento_origem_id`) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__assunto_entidade_assunto_id_est_436979` ON `processo_aplicado` (`assunto_entidade`,`assunto_id`,`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__estado_tipo_prazo_prazo_final` ON `processo_aplicado` (`estado`,`tipo_prazo`,`prazo_final`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__ancora_estado_prioridade` ON `processo_aplicado` (`ancora`,`estado`,`prioridade`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__fluxo_aplicado_id_ramo_lugar` ON `processo_aplicado` (`fluxo_aplicado_id`,`ramo`,`lugar`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__registro_origem_entidade_regist_815858` ON `processo_aplicado` (`registro_origem_entidade`,`registro_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__versao_modelo_id` ON `processo_aplicado` (`versao_modelo_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__setor_id` ON `processo_aplicado` (`setor_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__gatilho_id` ON `processo_aplicado` (`gatilho_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__evento_origem_id` ON `processo_aplicado` (`evento_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__etapa_origem_id` ON `processo_aplicado` (`etapa_origem_id`);--> statement-breakpoint
CREATE TABLE `regra_lembrete` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`tipo` text NOT NULL,
	`parametros` text NOT NULL,
	`canais` text,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_regra_lembrete__tipo_valores" CHECK(tipo IN ('antes_do_prazo', 'antes_do_campo_data', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')),
	CONSTRAINT "ck_regra_lembrete__parametros_json" CHECK(json_valid(parametros)),
	CONSTRAINT "ck_regra_lembrete__canais_json" CHECK(json_valid(canais)),
	CONSTRAINT "ck_regra_lembrete__ativa_booleano" CHECK(ativa IN (0, 1))
);
--> statement-breakpoint
CREATE TABLE `resultado_teste` (
	`id` text PRIMARY KEY NOT NULL,
	`ponto_id` text NOT NULL,
	`hook` text NOT NULL,
	`tentativa` integer NOT NULL,
	`passou` integer NOT NULL,
	`motivo` text,
	`etapas_devolvidas` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`ponto_id`) REFERENCES `ponto_ancoragem`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_resultado_teste__passou_booleano" CHECK(passou IN (0, 1)),
	CONSTRAINT "ck_resultado_teste__etapas_devolvidas_json" CHECK(json_valid(etapas_devolvidas)),
	CONSTRAINT "ck_resultado_teste__falha_tem_motivo" CHECK(passou OR motivo IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_resultado_teste__ponto_id_criado_em` ON `resultado_teste` (`ponto_id`,`criado_em`);--> statement-breakpoint
CREATE TABLE `rotina` (
	`id` text PRIMARY KEY NOT NULL,
	`modelo_processo_id` text,
	`modelo_etapa_id` text,
	`setor_id` text,
	`recebe` text,
	`recorrencia` text NOT NULL,
	`inicio` text NOT NULL,
	`fim` text,
	`ativa` integer DEFAULT 1 NOT NULL,
	`fluxo_id` text,
	`assunto_entidade` text,
	`assunto_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_etapa_id`) REFERENCES `modelo_etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fluxo_id`) REFERENCES `fluxo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_rotina__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_rotina__recorrencia_json" CHECK(json_valid(recorrencia)),
	CONSTRAINT "ck_rotina__ativa_booleano" CHECK(ativa IN (0, 1)),
	CONSTRAINT "ck_rotina__exatamente_um_processo_etapa_ou_fluxo" CHECK((CASE WHEN modelo_processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN modelo_etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN fluxo_id IS NOT NULL THEN 1 ELSE 0 END) = 1),
	CONSTRAINT "ck_rotina__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL))
);
--> statement-breakpoint
CREATE INDEX `ix_rotina__ativa` ON `rotina` (`ativa`);--> statement-breakpoint
CREATE INDEX `ix_rotina__modelo_processo_id` ON `rotina` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__modelo_etapa_id` ON `rotina` (`modelo_etapa_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__setor_id` ON `rotina` (`setor_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__fluxo_id` ON `rotina` (`fluxo_id`);--> statement-breakpoint
CREATE TABLE `sessao_agente` (
	`id` text PRIMARY KEY NOT NULL,
	`ator_id` text NOT NULL,
	`ferramenta` text NOT NULL,
	`acionada_por` text NOT NULL,
	`inicio` text NOT NULL,
	`fim` text,
	`etapas_feitas` integer DEFAULT 0 NOT NULL,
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
	CONSTRAINT "ck_sessao_agente__acionada_por_valores" CHECK(acionada_por IN ('aviso', 'mensagem', 'botao', 'rotina'))
);
--> statement-breakpoint
CREATE INDEX `ix_sessao_agente__inicio` ON `sessao_agente` (`inicio`);--> statement-breakpoint
CREATE INDEX `ix_sessao_agente__ator_id` ON `sessao_agente` (`ator_id`);--> statement-breakpoint
CREATE TABLE `setor` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`ativo` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_setor__ativo_booleano" CHECK(ativo IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_setor__nome` ON `setor` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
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
	CONSTRAINT "ck_sugestao__origem_valores" CHECK(origem IN ('agente', 'processo', 'usuario')),
	CONSTRAINT "ck_sugestao__estado_valores" CHECK(estado IN ('pendente', 'aprovado', 'parcialmente_aprovado', 'rejeitado')),
	CONSTRAINT "ck_sugestao__decidida_tem_data" CHECK(estado = 'pendente' OR decidida_em IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `ix_sugestao__estado_criado_em` ON `sugestao` (`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_sugestao__autor_id` ON `sugestao` (`autor_id`);--> statement-breakpoint
CREATE TABLE `uso_peca` (
	`dona_entidade` text NOT NULL,
	`dona_id` text NOT NULL,
	`onde` text NOT NULL,
	`peca` text NOT NULL,
	`peca_nome` text NOT NULL,
	`acao` text DEFAULT '' NOT NULL,
	`opcional` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`dona_entidade`, `dona_id`, `onde`, `peca`, `peca_nome`, `acao`),
	CONSTRAINT "ck_uso_peca__dona_entidade_valores" CHECK(dona_entidade IN ('versao_modelo_etapa', 'versao_modelo_processo', 'versao_fluxo', 'versao_funcao')),
	CONSTRAINT "ck_uso_peca__peca_valores" CHECK(peca IN ('etapa', 'processo', 'funcao', 'tabela', 'conexao', 'skill')),
	CONSTRAINT "ck_uso_peca__opcional_booleano" CHECK(opcional IN (0, 1))
);
--> statement-breakpoint
CREATE INDEX `ix_uso_peca__peca_peca_nome` ON `uso_peca` (`peca`,`peca_nome`);--> statement-breakpoint
CREATE TABLE `versao_fluxo` (
	`id` text PRIMARY KEY NOT NULL,
	`fluxo_id` text NOT NULL,
	`numero` integer NOT NULL,
	`definicao` text NOT NULL,
	`publicada_em` text NOT NULL,
	`nota_mudanca` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`fluxo_id`) REFERENCES `fluxo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_fluxo__definicao_json" CHECK(json_valid(definicao))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_fluxo__fluxo_id_numero` ON `versao_fluxo` (`fluxo_id`,`numero`);--> statement-breakpoint
CREATE TABLE `versao_funcao` (
	`id` text PRIMARY KEY NOT NULL,
	`funcao_id` text NOT NULL,
	`numero` integer NOT NULL,
	`definicao` text NOT NULL,
	`estado` text DEFAULT 'rascunho' NOT NULL,
	`teste` text,
	`testada_em` text,
	`aprovada_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`funcao_id`) REFERENCES `funcao`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_funcao__definicao_json" CHECK(json_valid(definicao)),
	CONSTRAINT "ck_versao_funcao__estado_valores" CHECK(estado IN ('rascunho', 'testada', 'aprovada', 'a_conferir')),
	CONSTRAINT "ck_versao_funcao__teste_json" CHECK(json_valid(teste)),
	CONSTRAINT "ck_versao_funcao__aprovada_foi_testada_antes" CHECK(estado <> 'aprovada' OR (testada_em IS NOT NULL AND aprovada_em IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_funcao__funcao_id_numero` ON `versao_funcao` (`funcao_id`,`numero`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_versao_funcao__funcao_id` ON `versao_funcao` (`funcao_id`);--> statement-breakpoint
CREATE TABLE `versao_modelo_etapa` (
	`id` text PRIMARY KEY NOT NULL,
	`numero` integer NOT NULL,
	`publicada_em` text NOT NULL,
	`nota_mudanca` text,
	`modelo_id` text NOT NULL,
	`definicao` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`modelo_id`) REFERENCES `modelo_etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_modelo_etapa__definicao_json" CHECK(json_valid(definicao))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_modelo_etapa__modelo_id_numero` ON `versao_modelo_etapa` (`modelo_id`,`numero`);--> statement-breakpoint
CREATE TABLE `versao_modelo_processo` (
	`id` text PRIMARY KEY NOT NULL,
	`modelo_id` text NOT NULL,
	`numero` integer NOT NULL,
	`publicada_em` text NOT NULL,
	`nota_mudanca` text,
	`definicao` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`modelo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_modelo_processo__definicao_json" CHECK(json_valid(definicao))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_modelo_processo__modelo_id_numero` ON `versao_modelo_processo` (`modelo_id`,`numero`);--> statement-breakpoint
CREATE TABLE `versao_processo_sequencia` (
	`versao_modelo_processo_id` text NOT NULL,
	`ordem` integer NOT NULL,
	`tipo` text NOT NULL,
	`apelido` text NOT NULL,
	`modelo_etapa_id` text,
	PRIMARY KEY(`versao_modelo_processo_id`, `ordem`),
	FOREIGN KEY (`versao_modelo_processo_id`) REFERENCES `versao_modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_etapa_id`) REFERENCES `modelo_etapa`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_processo_sequencia__tipo_valores" CHECK(tipo IN ('etapa', 'ponto')),
	CONSTRAINT "ck_versao_processo_sequencia__ponto_nao_vem_da_biblio_66d7cc" CHECK(tipo = 'etapa' OR modelo_etapa_id IS NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_processo_sequencia__versao_modelo_processo__583e80` ON `versao_processo_sequencia` (`versao_modelo_processo_id`,`apelido`);--> statement-breakpoint
CREATE INDEX `ix_versao_processo_sequencia__modelo_etapa_id` ON `versao_processo_sequencia` (`modelo_etapa_id`);