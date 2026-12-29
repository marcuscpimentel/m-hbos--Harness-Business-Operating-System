ALTER TABLE `fluxo` RENAME TO `bloco`;--> statement-breakpoint
ALTER TABLE `fluxo_aplicado` RENAME TO `bloco_aplicado`;--> statement-breakpoint
ALTER TABLE `versao_fluxo` RENAME TO `versao_bloco`;--> statement-breakpoint
ALTER TABLE `bloco_aplicado` RENAME COLUMN "versao_fluxo_id" TO "versao_bloco_id";--> statement-breakpoint
ALTER TABLE `versao_bloco` RENAME COLUMN "fluxo_id" TO "bloco_id";--> statement-breakpoint
CREATE TABLE `mh_centralizador` (
	`id` text PRIMARY KEY NOT NULL,
	`chave` text NOT NULL,
	`assunto_entidade` text,
	`assunto_id` text,
	`nome` text NOT NULL,
	`de_fora` integer DEFAULT 0 NOT NULL,
	`fechado_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_centralizador__de_fora_booleano" CHECK(de_fora IN (0, 1)),
	CONSTRAINT "ck_mh_centralizador__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_centralizador__chave` ON `mh_centralizador` (`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_mh_centralizador__fechado_em` ON `mh_centralizador` (`fechado_em`);--> statement-breakpoint
CREATE TABLE `mh_context` (
	`id` text PRIMARY KEY NOT NULL,
	`chave` text NOT NULL,
	`assunto_entidade` text,
	`assunto_id` text,
	`parte_id` text NOT NULL,
	`conteudo` text NOT NULL,
	`versao` integer DEFAULT 1 NOT NULL,
	`gravado_por_processo_id` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`parte_id`) REFERENCES `mh_parte_context`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gravado_por_processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_context__conteudo_json" CHECK(json_valid(conteudo)),
	CONSTRAINT "ck_mh_context__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL)),
	CONSTRAINT "ck_mh_context__versao_comeca_em_1" CHECK(versao >= 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_context__chave` ON `mh_context` (`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_mh_context__assunto_entidade_assunto_id` ON `mh_context` (`assunto_entidade`,`assunto_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_context__parte_id` ON `mh_context` (`parte_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_context__gravado_por_processo_id` ON `mh_context` (`gravado_por_processo_id`);--> statement-breakpoint
CREATE TABLE `mh_context_registro` (
	`id` text PRIMARY KEY NOT NULL,
	`chave` text NOT NULL,
	`assunto_entidade` text,
	`assunto_id` text,
	`parte_id` text NOT NULL,
	`versao` integer NOT NULL,
	`conteudo` text NOT NULL,
	`motivo` text NOT NULL,
	`processo_id` text NOT NULL,
	`ponto_id` text NOT NULL,
	`aprovado_por_id` text NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`parte_id`) REFERENCES `mh_parte_context`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ponto_id`) REFERENCES `ponto_ancoragem`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`aprovado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_context_registro__conteudo_json" CHECK(json_valid(conteudo)),
	CONSTRAINT "ck_mh_context_registro__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL)),
	CONSTRAINT "ck_mh_context_registro__versao_comeca_em_1" CHECK(versao >= 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_context_registro__chave_versao` ON `mh_context_registro` (`chave`,`versao`);--> statement-breakpoint
CREATE INDEX `ix_mh_context_registro__parte_id` ON `mh_context_registro` (`parte_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_context_registro__processo_id` ON `mh_context_registro` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_context_registro__ponto_id` ON `mh_context_registro` (`ponto_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_context_registro__aprovado_por_id` ON `mh_context_registro` (`aprovado_por_id`);--> statement-breakpoint
CREATE TABLE `mh_fato` (
	`id` text PRIMARY KEY NOT NULL,
	`chave` text NOT NULL,
	`centralizador_id` text NOT NULL,
	`item_id` text,
	`periodo` text,
	`nome` text NOT NULL,
	`valor` text,
	`gravado_por_item_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`centralizador_id`) REFERENCES `mh_centralizador`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_id`) REFERENCES `mh_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gravado_por_item_id`) REFERENCES `mh_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_fato__valor_json" CHECK(json_valid(valor))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_fato__chave` ON `mh_fato` (`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_mh_fato__centralizador_id_nome` ON `mh_fato` (`centralizador_id`,`nome`);--> statement-breakpoint
CREATE INDEX `ix_mh_fato__item_id` ON `mh_fato` (`item_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_fato__gravado_por_item_id` ON `mh_fato` (`gravado_por_item_id`);--> statement-breakpoint
CREATE TABLE `mh_item` (
	`id` text PRIMARY KEY NOT NULL,
	`centralizador_id` text NOT NULL,
	`bloco_id` text NOT NULL,
	`chave` text DEFAULT '' NOT NULL,
	`pedido_entidade` text,
	`pedido_id` text,
	`periodo` text,
	`chave_unica` text NOT NULL,
	`situacao` text DEFAULT 'aguardando' NOT NULL,
	`motivo_dispensa` text,
	`origem` text NOT NULL,
	`receita` text,
	`recebe` text,
	`entregue` text,
	`prazo_final` text,
	`prazo_calculado` text,
	`prioridade` integer,
	`item_pai_id` text,
	`devolve` text,
	`bloco_aplicado_id` text,
	`iniciado_em` text,
	`concluido_em` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`centralizador_id`) REFERENCES `mh_centralizador`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bloco_id`) REFERENCES `bloco`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_pai_id`) REFERENCES `mh_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_item__situacao_valores" CHECK(situacao IN ('aguardando', 'liberado', 'em_andamento', 'concluido', 'dispensado')),
	CONSTRAINT "ck_mh_item__origem_valores" CHECK(origem IN ('receita', 'bloco', 'pessoa', 'outro_assunto', 'rotina')),
	CONSTRAINT "ck_mh_item__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_mh_item__entregue_json" CHECK(json_valid(entregue)),
	CONSTRAINT "ck_mh_item__dispensado_tem_motivo" CHECK(situacao <> 'dispensado' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_mh_item__em_andamento_ou_concluido_tem_o_bloco" CHECK(situacao NOT IN ('em_andamento', 'concluido') OR (bloco_aplicado_id IS NOT NULL AND iniciado_em IS NOT NULL)),
	CONSTRAINT "ck_mh_item__concluido_tem_data" CHECK(situacao <> 'concluido' OR concluido_em IS NOT NULL),
	CONSTRAINT "ck_mh_item__receita_diz_qual" CHECK(origem <> 'receita' OR receita IS NOT NULL),
	CONSTRAINT "ck_mh_item__devolve_so_quem_tem_pai" CHECK(devolve IS NULL OR item_pai_id IS NOT NULL),
	CONSTRAINT "ck_mh_item__pedido_com_tabela_e_registro_juntos" CHECK((pedido_entidade IS NULL) = (pedido_id IS NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_item__chave_unica` ON `mh_item` (`chave_unica`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_mh_item__centralizador_id_situacao` ON `mh_item` (`centralizador_id`,`situacao`);--> statement-breakpoint
CREATE INDEX `ix_mh_item__situacao_prazo_calculado` ON `mh_item` (`situacao`,`prazo_calculado`);--> statement-breakpoint
CREATE INDEX `ix_mh_item__bloco_id_situacao_concluido_em` ON `mh_item` (`bloco_id`,`situacao`,`concluido_em`);--> statement-breakpoint
CREATE INDEX `ix_mh_item__item_pai_id` ON `mh_item` (`item_pai_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_item__bloco_aplicado_id` ON `mh_item` (`bloco_aplicado_id`);--> statement-breakpoint
CREATE INDEX `ix_mh_item__pedido_entidade_pedido_id` ON `mh_item` (`pedido_entidade`,`pedido_id`);--> statement-breakpoint
CREATE TABLE `mh_parte_context` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`descricao` text,
	`modelo_processo_id` text NOT NULL,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_parte_context__ativa_booleano" CHECK(ativa IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_parte_context__nome` ON `mh_parte_context` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_mh_parte_context__modelo_processo_id` ON `mh_parte_context` (`modelo_processo_id`);--> statement-breakpoint
CREATE TABLE `mh_receita` (
	`id` text PRIMARY KEY NOT NULL,
	`receita` text NOT NULL,
	`bloco_id` text NOT NULL,
	`por_periodo` integer DEFAULT 0 NOT NULL,
	`prazo` text,
	`ativa` integer DEFAULT 1 NOT NULL,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`bloco_id`) REFERENCES `bloco`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_mh_receita__por_periodo_booleano" CHECK(por_periodo IN (0, 1)),
	CONSTRAINT "ck_mh_receita__prazo_json" CHECK(json_valid(prazo)),
	CONSTRAINT "ck_mh_receita__ativa_booleano" CHECK(ativa IN (0, 1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_mh_receita__receita_bloco_id` ON `mh_receita` (`receita`,`bloco_id`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_mh_receita__receita_ativa` ON `mh_receita` (`receita`,`ativa`);--> statement-breakpoint
CREATE INDEX `ix_mh_receita__bloco_id` ON `mh_receita` (`bloco_id`);--> statement-breakpoint
PRAGMA defer_foreign_keys = on;--> statement-breakpoint
CREATE TABLE `__new_bloco` (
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
	CONSTRAINT "ck_bloco__situacao_valores" CHECK(situacao IN ('ativo', 'arquivado'))
);
--> statement-breakpoint
INSERT INTO `__new_bloco`("id", "nome", "descricao", "setor_id", "situacao", "versao_atual", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "nome", "descricao", "setor_id", "situacao", "versao_atual", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `bloco`;--> statement-breakpoint
DROP TABLE `bloco`;--> statement-breakpoint
ALTER TABLE `__new_bloco` RENAME TO `bloco`;--> statement-breakpoint
PRAGMA defer_foreign_keys = off;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_bloco__nome` ON `bloco` (`nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_bloco__setor_id` ON `bloco` (`setor_id`);--> statement-breakpoint
CREATE TABLE `__new_bloco_aplicado` (
	`id` text PRIMARY KEY NOT NULL,
	`versao_bloco_id` text NOT NULL,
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
	`item_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`versao_bloco_id`) REFERENCES `versao_bloco`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gatilho_id`) REFERENCES `gatilho_evento`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`evento_origem_id`) REFERENCES `evento_sistema`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_id`) REFERENCES `mh_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_bloco_aplicado__congelado_json" CHECK(json_valid(congelado)),
	CONSTRAINT "ck_bloco_aplicado__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_bloco_aplicado__estado_valores" CHECK(estado IN ('em_andamento', 'concluido', 'dispensado')),
	CONSTRAINT "ck_bloco_aplicado__origem_valores" CHECK(origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco', 'centralizador')),
	CONSTRAINT "ck_bloco_aplicado__dispensado_tem_motivo" CHECK(estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_bloco_aplicado__concluido_tem_data" CHECK(estado <> 'concluido' OR concluido_em IS NOT NULL),
	CONSTRAINT "ck_bloco_aplicado__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL)),
	CONSTRAINT "ck_bloco_aplicado__gatilho_diz_qual_evento" CHECK(origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
	CONSTRAINT "ck_bloco_aplicado__o_centralizador_diz_o_item" CHECK((origem = 'centralizador') = (item_id IS NOT NULL))
);
--> statement-breakpoint
INSERT INTO `__new_bloco_aplicado`("id", "versao_bloco_id", "congelado", "recebe", "assunto_entidade", "assunto_id", "estado", "motivo_dispensa", "parado_desde", "origem", "gatilho_id", "evento_origem_id", "concluido_em", "item_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "versao_bloco_id", "congelado", "recebe", "assunto_entidade", "assunto_id", "estado", "motivo_dispensa", "parado_desde", "origem", "gatilho_id", "evento_origem_id", "concluido_em", NULL, "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `bloco_aplicado`;--> statement-breakpoint
DROP TABLE `bloco_aplicado`;--> statement-breakpoint
ALTER TABLE `__new_bloco_aplicado` RENAME TO `bloco_aplicado`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_bloco_aplicado__gatilho_id_evento_origem_id` ON `bloco_aplicado` (`gatilho_id`,`evento_origem_id`) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_bloco_aplicado__item_id` ON `bloco_aplicado` (`item_id`) WHERE excluido_em IS NULL AND item_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_bloco_aplicado__estado_parado_desde` ON `bloco_aplicado` (`estado`,`parado_desde`);--> statement-breakpoint
CREATE INDEX `ix_bloco_aplicado__assunto_entidade_assunto_id_estado_b55e38` ON `bloco_aplicado` (`assunto_entidade`,`assunto_id`,`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_bloco_aplicado__versao_bloco_id` ON `bloco_aplicado` (`versao_bloco_id`);--> statement-breakpoint
CREATE INDEX `ix_bloco_aplicado__gatilho_id` ON `bloco_aplicado` (`gatilho_id`);--> statement-breakpoint
CREATE INDEX `ix_bloco_aplicado__evento_origem_id` ON `bloco_aplicado` (`evento_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_bloco_aplicado__item_id` ON `bloco_aplicado` (`item_id`);--> statement-breakpoint
CREATE TABLE `__new_versao_bloco` (
	`id` text PRIMARY KEY NOT NULL,
	`bloco_id` text NOT NULL,
	`numero` integer NOT NULL,
	`definicao` text NOT NULL,
	`publicada_em` text NOT NULL,
	`nota_mudanca` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`bloco_id`) REFERENCES `bloco`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_versao_bloco__definicao_json" CHECK(json_valid(definicao))
);
--> statement-breakpoint
INSERT INTO `__new_versao_bloco`("id", "bloco_id", "numero", "definicao", "publicada_em", "nota_mudanca", "criado_em", "criado_por_id") SELECT "id", "bloco_id", "numero", "definicao", "publicada_em", "nota_mudanca", "criado_em", "criado_por_id" FROM `versao_bloco`;--> statement-breakpoint
DROP TABLE `versao_bloco`;--> statement-breakpoint
ALTER TABLE `__new_versao_bloco` RENAME TO `versao_bloco`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_versao_bloco__bloco_id_numero` ON `versao_bloco` (`bloco_id`,`numero`);--> statement-breakpoint
CREATE TABLE `__new_ajuste` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text,
	`operacao` text NOT NULL,
	`alvo` text NOT NULL,
	`valor` text,
	`justificativa` text NOT NULL,
	`por_onde` text NOT NULL,
	`bloco_aplicado_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ajuste__operacao_valores" CHECK(operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_quem', 'alterar_modelo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_tentativas', 'alterar_parametro', 'seguir_ligacao', 'descartar_ligacao')),
	CONSTRAINT "ck_ajuste__valor_json" CHECK(json_valid(valor)),
	CONSTRAINT "ck_ajuste__por_onde_valores" CHECK(por_onde IN ('editor', 'texto', 'json', 'sugestao')),
	CONSTRAINT "ck_ajuste__um_processo_ou_um_bloco" CHECK((processo_id IS NULL) <> (bloco_aplicado_id IS NULL))
);
--> statement-breakpoint
INSERT INTO `__new_ajuste`("id", "processo_id", "operacao", "alvo", "valor", "justificativa", "por_onde", "bloco_aplicado_id", "criado_em", "criado_por_id") SELECT "id", "processo_id", "operacao", "alvo", "valor", "justificativa", "por_onde", "fluxo_aplicado_id", "criado_em", "criado_por_id" FROM `ajuste`;--> statement-breakpoint
DROP TABLE `ajuste`;--> statement-breakpoint
ALTER TABLE `__new_ajuste` RENAME TO `ajuste`;--> statement-breakpoint
CREATE INDEX `ix_ajuste__processo_id_criado_em` ON `ajuste` (`processo_id`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_ajuste__bloco_aplicado_id_criado_em` ON `ajuste` (`bloco_aplicado_id`,`criado_em`);--> statement-breakpoint
CREATE TABLE `__new_entrega` (
	`id` text PRIMARY KEY NOT NULL,
	`processo_id` text NOT NULL,
	`bloco_aplicado_id` text,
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
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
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
INSERT INTO `__new_entrega`("id", "processo_id", "bloco_aplicado_id", "ramo", "peca", "versao", "itens", "situacao", "anterior_id", "veio_de", "decidida_por_processo_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "processo_id", "fluxo_aplicado_id", "ramo", "peca", "versao", "itens", "situacao", "anterior_id", "veio_de", "decidida_por_processo_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `entrega`;--> statement-breakpoint
DROP TABLE `entrega`;--> statement-breakpoint
ALTER TABLE `__new_entrega` RENAME TO `entrega`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_entrega__processo_id` ON `entrega` (`processo_id`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_entrega__bloco_aplicado_id_ramo_peca_versao` ON `entrega` (`bloco_aplicado_id`,`ramo`,`peca`,`versao`) WHERE excluido_em IS NULL AND bloco_aplicado_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_entrega__situacao_criado_em` ON `entrega` (`situacao`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_entrega__processo_id` ON `entrega` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_entrega__bloco_aplicado_id` ON `entrega` (`bloco_aplicado_id`);--> statement-breakpoint
CREATE INDEX `ix_entrega__anterior_id` ON `entrega` (`anterior_id`);--> statement-breakpoint
CREATE INDEX `ix_entrega__decidida_por_processo_id` ON `entrega` (`decidida_por_processo_id`);--> statement-breakpoint
CREATE TABLE `__new_gatilho_evento` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo_evento` text NOT NULL,
	`filtro` text,
	`modelo_processo_id` text,
	`preenchimento` text NOT NULL,
	`ativo` integer DEFAULT 1 NOT NULL,
	`bloco_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bloco_id`) REFERENCES `bloco`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_gatilho_evento__filtro_json" CHECK(json_valid(filtro)),
	CONSTRAINT "ck_gatilho_evento__preenchimento_json" CHECK(json_valid(preenchimento)),
	CONSTRAINT "ck_gatilho_evento__ativo_booleano" CHECK(ativo IN (0, 1)),
	CONSTRAINT "ck_gatilho_evento__um_processo_ou_um_bloco" CHECK((modelo_processo_id IS NULL) <> (bloco_id IS NULL))
);
--> statement-breakpoint
INSERT INTO `__new_gatilho_evento`("id", "tipo_evento", "filtro", "modelo_processo_id", "preenchimento", "ativo", "bloco_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "tipo_evento", "filtro", "modelo_processo_id", "preenchimento", "ativo", "fluxo_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `gatilho_evento`;--> statement-breakpoint
DROP TABLE `gatilho_evento`;--> statement-breakpoint
ALTER TABLE `__new_gatilho_evento` RENAME TO `gatilho_evento`;--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__tipo_evento_ativo` ON `gatilho_evento` (`tipo_evento`,`ativo`);--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__modelo_processo_id` ON `gatilho_evento` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_gatilho_evento__bloco_id` ON `gatilho_evento` (`bloco_id`);--> statement-breakpoint
CREATE TABLE `__new_informacao_compartilhada` (
	`id` text PRIMARY KEY NOT NULL,
	`bloco_aplicado_id` text NOT NULL,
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
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gravada_por_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_informacao_compartilhada__valor_json" CHECK(json_valid(valor))
);
--> statement-breakpoint
INSERT INTO `__new_informacao_compartilhada`("id", "bloco_aplicado_id", "ramo", "chave", "valor", "gravada_por_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "fluxo_aplicado_id", "ramo", "chave", "valor", "gravada_por_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `informacao_compartilhada`;--> statement-breakpoint
DROP TABLE `informacao_compartilhada`;--> statement-breakpoint
ALTER TABLE `__new_informacao_compartilhada` RENAME TO `informacao_compartilhada`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_informacao_compartilhada__bloco_aplicado_id_ramo_chave` ON `informacao_compartilhada` (`bloco_aplicado_id`,`ramo`,`chave`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE INDEX `ix_informacao_compartilhada__bloco_aplicado_id` ON `informacao_compartilhada` (`bloco_aplicado_id`);--> statement-breakpoint
CREATE INDEX `ix_informacao_compartilhada__gravada_por_id` ON `informacao_compartilhada` (`gravada_por_id`);--> statement-breakpoint
CREATE TABLE `__new_ligacao_aplicada` (
	`id` text PRIMARY KEY NOT NULL,
	`bloco_aplicado_id` text NOT NULL,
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
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`de_processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_criado_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ligacao_aplicada__estado_valores" CHECK(estado IN ('esperando_data', 'esperando_outros', 'cumprida', 'descartada')),
	CONSTRAINT "ck_ligacao_aplicada__passa_json" CHECK(json_valid(passa)),
	CONSTRAINT "ck_ligacao_aplicada__cumprida_ou_descartada_com_motivo" CHECK(estado <> 'descartada' OR motivo IS NOT NULL)
);
--> statement-breakpoint
INSERT INTO `__new_ligacao_aplicada`("id", "bloco_aplicado_id", "ligacao", "de_processo_id", "para_lugar", "ramo", "item", "estado", "comeca_em", "passa", "processo_criado_id", "motivo", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "fluxo_aplicado_id", "ligacao", "de_processo_id", "para_lugar", "ramo", "item", "estado", "comeca_em", "passa", "processo_criado_id", "motivo", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `ligacao_aplicada`;--> statement-breakpoint
DROP TABLE `ligacao_aplicada`;--> statement-breakpoint
ALTER TABLE `__new_ligacao_aplicada` RENAME TO `ligacao_aplicada`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ligacao_aplicada__de_processo_id_ligacao_item` ON `ligacao_aplicada` (`de_processo_id`,`ligacao`,`item`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ligacao_aplicada__bloco_aplicado_id_ramo` ON `ligacao_aplicada` (`bloco_aplicado_id`,`ramo`) WHERE excluido_em IS NULL AND item > 0;--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__estado_comeca_em` ON `ligacao_aplicada` (`estado`,`comeca_em`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__bloco_aplicado_id_para_lugar_ram_3cb051` ON `ligacao_aplicada` (`bloco_aplicado_id`,`para_lugar`,`ramo`,`estado`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__de_processo_id` ON `ligacao_aplicada` (`de_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_ligacao_aplicada__processo_criado_id` ON `ligacao_aplicada` (`processo_criado_id`);--> statement-breakpoint
CREATE TABLE `__new_ocorrencia` (
	`id` text PRIMARY KEY NOT NULL,
	`rotina_id` text NOT NULL,
	`periodo` text NOT NULL,
	`processo_id` text,
	`etapa_id` text,
	`bloco_aplicado_id` text,
	`item_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`rotina_id`) REFERENCES `rotina`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`processo_id`) REFERENCES `processo_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`etapa_id`) REFERENCES `etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_id`) REFERENCES `mh_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_ocorrencia__exatamente_um_processo_etapa_bloco_ou_item" CHECK((CASE WHEN processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_aplicado_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN item_id IS NOT NULL THEN 1 ELSE 0 END) = 1)
);
--> statement-breakpoint
INSERT INTO `__new_ocorrencia`("id", "rotina_id", "periodo", "processo_id", "etapa_id", "bloco_aplicado_id", "item_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "rotina_id", "periodo", "processo_id", "etapa_id", "fluxo_aplicado_id", NULL, "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `ocorrencia`;--> statement-breakpoint
DROP TABLE `ocorrencia`;--> statement-breakpoint
ALTER TABLE `__new_ocorrencia` RENAME TO `ocorrencia`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__rotina_id_periodo` ON `ocorrencia` (`rotina_id`,`periodo`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__processo_id` ON `ocorrencia` (`processo_id`) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__etapa_id` ON `ocorrencia` (`etapa_id`) WHERE excluido_em IS NULL AND etapa_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__bloco_aplicado_id` ON `ocorrencia` (`bloco_aplicado_id`) WHERE excluido_em IS NULL AND bloco_aplicado_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_ocorrencia__item_id` ON `ocorrencia` (`item_id`) WHERE excluido_em IS NULL AND item_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__rotina_id` ON `ocorrencia` (`rotina_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__processo_id` ON `ocorrencia` (`processo_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__etapa_id` ON `ocorrencia` (`etapa_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__bloco_aplicado_id` ON `ocorrencia` (`bloco_aplicado_id`);--> statement-breakpoint
CREATE INDEX `ix_ocorrencia__item_id` ON `ocorrencia` (`item_id`);--> statement-breakpoint
CREATE TABLE `__new_processo_aplicado` (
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
	`bloco_aplicado_id` text,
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
	FOREIGN KEY (`bloco_aplicado_id`) REFERENCES `bloco_aplicado`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_processo_aplicado__congelado_json" CHECK(json_valid(congelado)),
	CONSTRAINT "ck_processo_aplicado__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_processo_aplicado__estado_valores" CHECK(estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
	CONSTRAINT "ck_processo_aplicado__ancora_valores" CHECK(ancora IN ('inicio', 'entrega', 'nenhuma')),
	CONSTRAINT "ck_processo_aplicado__origem_ancora_valores" CHECK(origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'bloco')),
	CONSTRAINT "ck_processo_aplicado__direcao_valores" CHECK(direcao IN ('para_frente', 'para_tras')),
	CONSTRAINT "ck_processo_aplicado__tipo_prazo_valores" CHECK(tipo_prazo IN ('rigido', 'flexivel')),
	CONSTRAINT "ck_processo_aplicado__origem_valores" CHECK(origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco')),
	CONSTRAINT "ck_processo_aplicado__dispensado_tem_motivo" CHECK(estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
	CONSTRAINT "ck_processo_aplicado__bloco_lugar_e_ramo_vem_juntos" CHECK((bloco_aplicado_id IS NULL AND lugar IS NULL AND ramo IS NULL) OR (bloco_aplicado_id IS NOT NULL AND lugar IS NOT NULL AND ramo IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__origem_bloco_e_de_quem_esta_num_bloco" CHECK((origem = 'bloco') = (bloco_aplicado_id IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__concluido_tem_resultado_e_data" CHECK(estado <> 'concluido' OR (resultado IS NOT NULL AND concluido_em IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb" CHECK((ancora = 'nenhuma') = (direcao IS NULL)),
	CONSTRAINT "ck_processo_aplicado__gatilho_diz_qual_evento" CHECK(origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
	CONSTRAINT "ck_processo_aplicado__efeito_de_etapa_diz_qual_etapa" CHECK(origem <> 'efeito_de_etapa' OR etapa_origem_id IS NOT NULL),
	CONSTRAINT "ck_processo_aplicado__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL))
);
--> statement-breakpoint
INSERT INTO `__new_processo_aplicado`("id", "versao_modelo_id", "congelado", "setor_id", "recebe", "estado", "motivo_dispensa", "ancora", "origem_ancora", "direcao", "tipo_prazo", "data_ancora", "inicio", "prazo_final", "prioridade", "data_meta", "origem", "gatilho_id", "evento_origem_id", "etapa_origem_id", "registro_origem_entidade", "registro_origem_id", "assunto_entidade", "assunto_id", "bloco_aplicado_id", "lugar", "ramo", "resultado", "iniciado_em", "concluido_em", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "versao_modelo_id", "congelado", "setor_id", "recebe", "estado", "motivo_dispensa", "ancora", "origem_ancora", "direcao", "tipo_prazo", "data_ancora", "inicio", "prazo_final", "prioridade", "data_meta", "origem", "gatilho_id", "evento_origem_id", "etapa_origem_id", "registro_origem_entidade", "registro_origem_id", "assunto_entidade", "assunto_id", "fluxo_aplicado_id", "lugar", "ramo", "resultado", "iniciado_em", "concluido_em", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `processo_aplicado`;--> statement-breakpoint
DROP TABLE `processo_aplicado`;--> statement-breakpoint
ALTER TABLE `__new_processo_aplicado` RENAME TO `processo_aplicado`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_processo_aplicado__gatilho_id_evento_origem_id` ON `processo_aplicado` (`gatilho_id`,`evento_origem_id`) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__assunto_entidade_assunto_id_est_436979` ON `processo_aplicado` (`assunto_entidade`,`assunto_id`,`estado`,`criado_em`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__estado_tipo_prazo_prazo_final` ON `processo_aplicado` (`estado`,`tipo_prazo`,`prazo_final`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__ancora_estado_prioridade` ON `processo_aplicado` (`ancora`,`estado`,`prioridade`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__bloco_aplicado_id_ramo_lugar` ON `processo_aplicado` (`bloco_aplicado_id`,`ramo`,`lugar`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__registro_origem_entidade_regist_815858` ON `processo_aplicado` (`registro_origem_entidade`,`registro_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__versao_modelo_id` ON `processo_aplicado` (`versao_modelo_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__setor_id` ON `processo_aplicado` (`setor_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__gatilho_id` ON `processo_aplicado` (`gatilho_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__evento_origem_id` ON `processo_aplicado` (`evento_origem_id`);--> statement-breakpoint
CREATE INDEX `ix_processo_aplicado__etapa_origem_id` ON `processo_aplicado` (`etapa_origem_id`);--> statement-breakpoint
CREATE TABLE `__new_rotina` (
	`id` text PRIMARY KEY NOT NULL,
	`modelo_processo_id` text,
	`modelo_etapa_id` text,
	`setor_id` text,
	`recebe` text,
	`recorrencia` text NOT NULL,
	`inicio` text NOT NULL,
	`fim` text,
	`ativa` integer DEFAULT 1 NOT NULL,
	`bloco_id` text,
	`assunto_entidade` text,
	`assunto_id` text,
	`pelo_centralizador` integer DEFAULT 0 NOT NULL,
	`receita` text,
	`pedido_entidade` text,
	`pedido_id` text,
	`criado_em` text NOT NULL,
	`criado_por_id` text NOT NULL,
	`alterado_em` text,
	`alterado_por_id` text,
	`excluido_em` text,
	`versao_registro` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`modelo_processo_id`) REFERENCES `modelo_processo`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`modelo_etapa_id`) REFERENCES `modelo_etapa`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`setor_id`) REFERENCES `setor`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`bloco_id`) REFERENCES `bloco`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`criado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`alterado_por_id`) REFERENCES `ator`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "ck_rotina__recebe_json" CHECK(json_valid(recebe)),
	CONSTRAINT "ck_rotina__recorrencia_json" CHECK(json_valid(recorrencia)),
	CONSTRAINT "ck_rotina__ativa_booleano" CHECK(ativa IN (0, 1)),
	CONSTRAINT "ck_rotina__pelo_centralizador_booleano" CHECK(pelo_centralizador IN (0, 1)),
	CONSTRAINT "ck_rotina__pelo_centralizador_so_com_bloco_ou_receita" CHECK(pelo_centralizador = 0 OR bloco_id IS NOT NULL OR receita IS NOT NULL),
	CONSTRAINT "ck_rotina__receita_vai_pelo_centralizador" CHECK(receita IS NULL OR pelo_centralizador = 1),
	CONSTRAINT "ck_rotina__pedido_com_tabela_e_registro_juntos" CHECK((pedido_entidade IS NULL) = (pedido_id IS NULL)),
	CONSTRAINT "ck_rotina__exatamente_um_processo_etapa_bloco_ou_receita" CHECK((CASE WHEN modelo_processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN modelo_etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN receita IS NOT NULL THEN 1 ELSE 0 END) = 1),
	CONSTRAINT "ck_rotina__assunto_com_tabela_e_registro_juntos" CHECK((assunto_entidade IS NULL) = (assunto_id IS NULL))
);
--> statement-breakpoint
INSERT INTO `__new_rotina`("id", "modelo_processo_id", "modelo_etapa_id", "setor_id", "recebe", "recorrencia", "inicio", "fim", "ativa", "bloco_id", "assunto_entidade", "assunto_id", "pelo_centralizador", "receita", "pedido_entidade", "pedido_id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "modelo_processo_id", "modelo_etapa_id", "setor_id", "recebe", "recorrencia", "inicio", "fim", "ativa", "fluxo_id", "assunto_entidade", "assunto_id", 0, NULL, NULL, NULL, "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `rotina`;--> statement-breakpoint
DROP TABLE `rotina`;--> statement-breakpoint
ALTER TABLE `__new_rotina` RENAME TO `rotina`;--> statement-breakpoint
CREATE INDEX `ix_rotina__ativa` ON `rotina` (`ativa`);--> statement-breakpoint
CREATE INDEX `ix_rotina__modelo_processo_id` ON `rotina` (`modelo_processo_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__modelo_etapa_id` ON `rotina` (`modelo_etapa_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__setor_id` ON `rotina` (`setor_id`);--> statement-breakpoint
CREATE INDEX `ix_rotina__bloco_id` ON `rotina` (`bloco_id`);--> statement-breakpoint
CREATE TABLE `__new_etapa` (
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
	CONSTRAINT "ck_etapa__espera_por_valores" CHECK(espera_por IN ('entrada', 'conexao', 'esquema_desligado', 'limite_de_uso', 'computador', 'autorizacao', 'bloco', 'data', 'context')),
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
INSERT INTO `__new_etapa`("id", "processo_id", "registro_origem_entidade", "registro_origem_id", "setor_id", "versao_modelo_id", "apelido", "posicao", "estado", "prazo", "inicio_previsto", "prioridade", "responsavel_id", "estimativa", "recebido", "entregue", "reservada_por_id", "reservada_ate", "usa_skills", "contexto", "motivo_falha", "motivo_reabertura", "motivo_dispensa", "nome", "quem", "assunto_entidade", "assunto_id", "modelos", "espera_por", "espera_detalhe", "espera_ate", "tentativas", "tentativas_usadas", "rodada", "concluida_em", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "processo_id", "registro_origem_entidade", "registro_origem_id", "setor_id", "versao_modelo_id", "apelido", "posicao", "estado", "prazo", "inicio_previsto", "prioridade", "responsavel_id", "estimativa", "recebido", "entregue", "reservada_por_id", "reservada_ate", "usa_skills", "contexto", "motivo_falha", "motivo_reabertura", "motivo_dispensa", "nome", "quem", "assunto_entidade", "assunto_id", "modelos", "espera_por", "espera_detalhe", "espera_ate", "tentativas", "tentativas_usadas", "rodada", "concluida_em", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `etapa`;--> statement-breakpoint
DROP TABLE `etapa`;--> statement-breakpoint
ALTER TABLE `__new_etapa` RENAME TO `etapa`;--> statement-breakpoint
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
CREATE TABLE `__new_peca_instalada` (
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
	CONSTRAINT "ck_peca_instalada__peca_valores" CHECK(peca IN ('etapa', 'processo', 'bloco', 'funcao', 'conexao', 'esquema')),
	CONSTRAINT "ck_peca_instalada__original_json" CHECK(json_valid(original)),
	CONSTRAINT "ck_peca_instalada__pendente_json" CHECK(json_valid(pendente))
);
--> statement-breakpoint
INSERT INTO `__new_peca_instalada`("id", "pacote", "pacote_versao", "peca", "peca_nome", "versao", "original", "pendente", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro") SELECT "id", "pacote", "pacote_versao", "peca", "peca_nome", "versao", "original", "pendente", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "excluido_em", "versao_registro" FROM `peca_instalada`;--> statement-breakpoint
DROP TABLE `peca_instalada`;--> statement-breakpoint
ALTER TABLE `__new_peca_instalada` RENAME TO `peca_instalada`;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_peca_instalada__peca_peca_nome` ON `peca_instalada` (`peca`,`peca_nome`) WHERE excluido_em IS NULL;--> statement-breakpoint
CREATE TABLE `__new_uso_peca` (
	`dona_entidade` text NOT NULL,
	`dona_id` text NOT NULL,
	`onde` text NOT NULL,
	`peca` text NOT NULL,
	`peca_nome` text NOT NULL,
	`acao` text DEFAULT '' NOT NULL,
	`opcional` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`dona_entidade`, `dona_id`, `onde`, `peca`, `peca_nome`, `acao`),
	CONSTRAINT "ck_uso_peca__dona_entidade_valores" CHECK(dona_entidade IN ('versao_modelo_etapa', 'versao_modelo_processo', 'versao_bloco', 'versao_funcao')),
	CONSTRAINT "ck_uso_peca__peca_valores" CHECK(peca IN ('etapa', 'processo', 'funcao', 'tabela', 'conexao', 'skill')),
	CONSTRAINT "ck_uso_peca__opcional_booleano" CHECK(opcional IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_uso_peca`("dona_entidade", "dona_id", "onde", "peca", "peca_nome", "acao", "opcional") SELECT "dona_entidade", "dona_id", "onde", "peca", "peca_nome", "acao", "opcional" FROM `uso_peca`;--> statement-breakpoint
DROP TABLE `uso_peca`;--> statement-breakpoint
ALTER TABLE `__new_uso_peca` RENAME TO `uso_peca`;--> statement-breakpoint
CREATE INDEX `ix_uso_peca__peca_peca_nome` ON `uso_peca` (`peca`,`peca_nome`);