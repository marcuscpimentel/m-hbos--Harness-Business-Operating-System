-- Gerado por motor/gerar_motor.py a partir de modelo_motor.py. Não editar à mão.
-- Esquema Postgres (prova de que o banco é trocável, D-036).

-- Quem faz alguma coisa no sistema: uma pessoa, o agente, o próprio sistema ou alguém de fora.
CREATE TABLE ator (
  id uuid PRIMARY KEY,
  tipo text NOT NULL CHECK (tipo IN ('pessoa', 'agente', 'sistema', 'externo')),
  nome varchar(300) NOT NULL,
  email varchar(300),
  ativo boolean NOT NULL DEFAULT true,
  representa_entidade text,
  representa_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ator__externo_diz_quem_representa_e_so_ele CHECK ((tipo = 'externo') = (representa_id IS NOT NULL)),
  CONSTRAINT ck_ator__representa_tem_tabela_e_registro_juntos CHECK ((representa_entidade IS NULL) = (representa_id IS NULL))
);

-- Cada chave que dá acesso à API: a do agente, a do programa do computador, o login de alguém de fora e o link de um registro.
CREATE TABLE credencial_acesso (
  id uuid PRIMARY KEY,
  ator_id uuid,
  tipo text NOT NULL CHECK (tipo IN ('token_mcp', 'token_programa', 'login_externo', 'link_registro')),
  segredo_hash char(64) NOT NULL,
  escopo jsonb,
  alvo_entidade text,
  alvo_id uuid,
  validade timestamptz,
  revogada_em timestamptz,
  ultimo_uso_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_credencial_acesso__link_de_registro_aponta_para_um_ea021c CHECK (tipo <> 'link_registro' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)),
  CONSTRAINT ck_credencial_acesso__os_outros_tipos_tem_dono CHECK (tipo = 'link_registro' OR ator_id IS NOT NULL)
);

-- O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois. Gravado junto com a mudança, no mesmo lote.
CREATE TABLE evento_historico (
  id uuid PRIMARY KEY,
  momento timestamptz NOT NULL,
  ator_id uuid NOT NULL,
  origem text NOT NULL CHECK (origem IN ('ui', 'mcp', 'cron', 'evento', 'programa', 'externo')),
  entidade text NOT NULL,
  entidade_id uuid NOT NULL,
  acao text NOT NULL CHECK (acao IN ('criar', 'alterar', 'excluir')),
  antes jsonb,
  depois jsonb,
  diferenca jsonb,
  sugestao_id uuid,
  execucao_id uuid,
  correlacao varchar(300)
);

-- Um fato que outras partes precisam ouvir: o agente, gatilhos, lembretes. Numerados em ordem: quem ouve lê a partir do número que já viu.
CREATE TABLE evento_sistema (
  id uuid PRIMARY KEY,
  ordem integer NOT NULL,
  tipo text NOT NULL,
  entidade text NOT NULL,
  entidade_id uuid NOT NULL,
  dados jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- Cada opção configurável, com valor padrão. As mudanças ficam no histórico.
CREATE TABLE configuracao (
  id uuid PRIMARY KEY,
  grupo varchar(300) NOT NULL,
  chave varchar(300) NOT NULL,
  valor jsonb NOT NULL,
  valor_padrao jsonb NOT NULL,
  descricao text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Um conjunto de mudanças que espera a sua decisão, item a item. Vem do agente, de um processo ou de você, inclusive como JSON preparado por uma IA.
CREATE TABLE sugestao (
  id uuid PRIMARY KEY,
  autor_id uuid NOT NULL,
  origem text NOT NULL CHECK (origem IN ('agente', 'processo', 'usuario')),
  titulo varchar(300) NOT NULL,
  estado text NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente', 'aprovado', 'parcialmente_aprovado', 'rejeitado')),
  decidida_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_sugestao__decidida_tem_data CHECK (estado = 'pendente' OR decidida_em IS NOT NULL)
);

-- Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.
CREATE TABLE item_sugestao (
  id uuid PRIMARY KEY,
  sugestao_id uuid NOT NULL,
  ordem integer NOT NULL,
  operacao jsonb NOT NULL,
  estado text NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente', 'aprovado', 'editado', 'rejeitado', 'aplicado')),
  registro_resultante_entidade text,
  registro_resultante_id uuid,
  decidido_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_item_sugestao__aplicado_diz_o_registro CHECK (estado <> 'aplicado' OR registro_resultante_id IS NOT NULL)
);

-- Uma regra fixa de aviso, avaliada pelo Cron.
CREATE TABLE regra_lembrete (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('antes_do_prazo', 'antes_do_campo_data', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')),
  parametros jsonb NOT NULL,
  canais jsonb,
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.
CREATE TABLE notificacao (
  id uuid PRIMARY KEY,
  regra_id uuid NOT NULL,
  entidade text,
  entidade_id uuid,
  canal text NOT NULL,
  chave_unica varchar(300) NOT NULL,
  resumo varchar(300) NOT NULL,
  enviada_em timestamptz,
  situacao_envio text NOT NULL DEFAULT 'pendente' CHECK (situacao_envio IN ('pendente', 'enviada', 'falhou')),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_notificacao__enviada_tem_data CHECK (situacao_envio <> 'enviada' OR enviada_em IS NOT NULL)
);

-- Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum.
CREATE TABLE setor (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Pasta com SKILL.md no repositório, cadastrada no sistema.
CREATE TABLE skill (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao text,
  caminho_repositorio varchar(300) NOT NULL,
  conteudo_publicado text,
  versao_commit varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Uma etapa guardada na biblioteca, para usar em mais de um processo. Opcional: a etapa também pode existir só dentro do processo.
CREATE TABLE modelo_etapa (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  situacao text NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual integer NOT NULL DEFAULT 1,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Uma versão da etapa da biblioteca, guardada sem mudar.
CREATE TABLE versao_modelo_etapa (
  id uuid PRIMARY KEY,
  numero integer NOT NULL,
  publicada_em timestamptz NOT NULL,
  nota_mudanca text,
  modelo_id uuid NOT NULL,
  definicao jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- A identidade de um molde de processo.
CREATE TABLE modelo_processo (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao text,
  situacao text NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual integer NOT NULL DEFAULT 1,
  setor_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Uma versão do processo, guardada sem mudar. O processo em uso fica na versão com que nasceu.
CREATE TABLE versao_modelo_processo (
  id uuid PRIMARY KEY,
  modelo_id uuid NOT NULL,
  numero integer NOT NULL,
  publicada_em timestamptz NOT NULL,
  nota_mudanca text,
  definicao jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- Cópia de consulta das etapas de cada versão, uma linha por etapa ou ponto. Serve para saber que processos usam uma etapa da biblioteca.
CREATE TABLE versao_processo_sequencia (
  versao_modelo_processo_id uuid NOT NULL,
  ordem integer NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('etapa', 'ponto')),
  apelido varchar(300) NOT NULL,
  modelo_etapa_id uuid,
  PRIMARY KEY (versao_modelo_processo_id, ordem),
  CONSTRAINT ck_versao_processo_sequencia__ponto_nao_vem_da_biblio_66d7cc CHECK (tipo = 'etapa' OR modelo_etapa_id IS NULL)
);

-- O mapa que liga processos. O conteúdo fica nas versões.
CREATE TABLE bloco (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao text,
  setor_id uuid,
  situacao text NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual integer NOT NULL DEFAULT 1,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Uma versão do bloco, guardada sem mudar.
CREATE TABLE versao_bloco (
  id uuid PRIMARY KEY,
  bloco_id uuid NOT NULL,
  numero integer NOT NULL,
  definicao jsonb NOT NULL,
  publicada_em timestamptz NOT NULL,
  nota_mudanca text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- Um trabalho pronto que a etapa chama com parâmetros. Pode ser consulta, código, serviço ou IA.
CREATE TABLE funcao (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  faz text NOT NULL,
  situacao text NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual integer,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Uma versão da função, com o resultado dos testes. Só a aprovada pode ser usada.
CREATE TABLE versao_funcao (
  id uuid PRIMARY KEY,
  funcao_id uuid NOT NULL,
  numero integer NOT NULL,
  definicao jsonb NOT NULL,
  estado text NOT NULL DEFAULT 'rascunho' CHECK (estado IN ('rascunho', 'testada', 'aprovada', 'a_conferir')),
  teste jsonb,
  testada_em timestamptz,
  aprovada_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_versao_funcao__aprovada_foi_testada_antes CHECK (estado <> 'aprovada' OR (testada_em IS NOT NULL AND aprovada_em IS NOT NULL))
);

-- Que peça usa que peça. É o que responde: se eu desligar este esquema ou esta conexão, o que para?
CREATE TABLE uso_peca (
  dona_entidade text NOT NULL CHECK (dona_entidade IN ('versao_modelo_etapa', 'versao_modelo_processo', 'versao_bloco', 'versao_funcao')),
  dona_id uuid NOT NULL,
  onde varchar(300) NOT NULL,
  peca text NOT NULL CHECK (peca IN ('etapa', 'processo', 'funcao', 'tabela', 'conexao', 'skill')),
  peca_nome varchar(300) NOT NULL,
  acao varchar(300) NOT NULL DEFAULT '',
  opcional boolean NOT NULL DEFAULT false,
  PRIMARY KEY (dona_entidade, dona_id, onde, peca, peca_nome, acao)
);

-- Um acesso da empresa a um serviço de fora, ou a um agente de IA. A senha fica no cofre; aqui, só o nome dela.
CREATE TABLE conexao (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('arquivos', 'rag', 'mcp', 'api', 'modelo', 'aviso')),
  servico varchar(300) NOT NULL,
  nome_segredo varchar(300),
  ligada boolean NOT NULL DEFAULT true,
  estado text NOT NULL DEFAULT 'nao_testada' CHECK (estado IN ('nao_testada', 'funcionando', 'com_problema')),
  testada_em timestamptz,
  problema text,
  se_cair text NOT NULL DEFAULT 'esperar' CHECK (se_cair IN ('esperar', 'trocar', 'passar_para_pessoa')),
  reserva_id uuid,
  sem_limite_ate timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_conexao__trocar_diz_por_qual CHECK (se_cair <> 'trocar' OR reserva_id IS NOT NULL),
  CONSTRAINT ck_conexao__problema_tem_motivo CHECK (estado <> 'com_problema' OR problema IS NOT NULL),
  CONSTRAINT ck_conexao__a_reserva_e_outra CHECK (reserva_id IS NULL OR reserva_id <> id)
);

-- O que cada conexão sabe fazer. Uma ação nova começa bloqueada.
CREATE TABLE acao_conexao (
  id uuid PRIMARY KEY,
  conexao_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  efeito text NOT NULL CHECK (efeito IN ('le', 'altera', 'sensivel')),
  liberada boolean NOT NULL DEFAULT false,
  aceita_repeticao boolean NOT NULL DEFAULT false,
  definicao jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Cada pedido a um serviço de fora que muda algo, é sensível ou foi barrado. As leituras ficam só contadas na execução.
CREATE TABLE chamada (
  id uuid PRIMARY KEY,
  execucao_id uuid,
  etapa_id uuid NOT NULL,
  acao_id uuid,
  pedido varchar(300) NOT NULL,
  chave_repeticao varchar(300) NOT NULL,
  estado text NOT NULL CHECK (estado IN ('barrada', 'esperando_voce', 'enviada', 'feita', 'falhou', 'incerta')),
  motivo text,
  resposta jsonb,
  autorizada_por_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_chamada__barrada_falha_e_incerta_tem_motivo CHECK (estado NOT IN ('barrada', 'falhou', 'incerta') OR motivo IS NOT NULL)
);

-- Os esquemas que existem nesta empresa e se estão ligados.
CREATE TABLE esquema_instalado (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  categoria text NOT NULL CHECK (categoria IN ('essencial', 'livre')),
  versao integer NOT NULL DEFAULT 1,
  ligado boolean NOT NULL DEFAULT true,
  depende jsonb,
  visoes jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Cada tabela criada por um esquema.
CREATE TABLE definicao_tabela (
  id uuid PRIMARY KEY,
  esquema_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  rotulo varchar(300) NOT NULL,
  regras jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Cada campo de cada tabela de esquema.
CREATE TABLE definicao_campo (
  id uuid PRIMARY KEY,
  tabela_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  rotulo varchar(300) NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('texto', 'texto_longo', 'inteiro', 'decimal', 'dinheiro', 'sim_nao', 'data', 'data_hora', 'opcao', 'lista', 'link', 'arquivo', 'referencia', 'registro', 'json')),
  opcoes jsonb,
  lista varchar(300),
  ajuda varchar(300),
  aponta_para varchar(300),
  obrigatorio boolean NOT NULL DEFAULT false,
  sigiloso boolean NOT NULL DEFAULT false,
  escondido boolean NOT NULL DEFAULT false,
  so_se_existir boolean NOT NULL DEFAULT false,
  criado boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_definicao_campo__opcao_tem_as_opcoes CHECK (tipo <> 'opcao' OR opcoes IS NOT NULL),
  CONSTRAINT ck_definicao_campo__referencia_diz_a_tabela CHECK ((tipo = 'referencia') = (aponta_para IS NOT NULL))
);

-- De que pacote veio cada peça e em que versão.
CREATE TABLE peca_instalada (
  id uuid PRIMARY KEY,
  pacote varchar(300) NOT NULL,
  pacote_versao varchar(300) NOT NULL,
  peca text NOT NULL CHECK (peca IN ('etapa', 'processo', 'bloco', 'funcao', 'conexao', 'esquema')),
  peca_nome varchar(300) NOT NULL,
  versao integer NOT NULL,
  original jsonb NOT NULL,
  pendente jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Um bloco em uso, com tudo o que recebeu. O mapa e a versão de cada processo ficam congelados.
CREATE TABLE bloco_aplicado (
  id uuid PRIMARY KEY,
  versao_bloco_id uuid NOT NULL,
  congelado jsonb NOT NULL,
  recebe jsonb,
  assunto_entidade text,
  assunto_id uuid,
  estado text NOT NULL DEFAULT 'em_andamento' CHECK (estado IN ('em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa text,
  parado_desde timestamptz,
  origem text NOT NULL DEFAULT 'manual' CHECK (origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco', 'centralizador')),
  gatilho_id uuid,
  evento_origem_id uuid,
  concluido_em timestamptz,
  item_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_bloco_aplicado__dispensado_tem_motivo CHECK (estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_bloco_aplicado__concluido_tem_data CHECK (estado <> 'concluido' OR concluido_em IS NOT NULL),
  CONSTRAINT ck_bloco_aplicado__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_bloco_aplicado__gatilho_diz_qual_evento CHECK (origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
  CONSTRAINT ck_bloco_aplicado__o_centralizador_diz_o_item CHECK ((origem = 'centralizador') = (item_id IS NOT NULL))
);

-- A cópia de uma versão de um processo, em uso. Pode rodar sozinha ou dentro de um bloco, e nem sempre é sobre um registro da empresa.
CREATE TABLE processo_aplicado (
  id uuid PRIMARY KEY,
  versao_modelo_id uuid NOT NULL,
  congelado jsonb NOT NULL,
  setor_id uuid,
  recebe jsonb,
  estado text NOT NULL DEFAULT 'planejado' CHECK (estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa text,
  ancora text NOT NULL CHECK (ancora IN ('inicio', 'entrega', 'nenhuma')),
  origem_ancora text CHECK (origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'bloco')),
  direcao text CHECK (direcao IN ('para_frente', 'para_tras')),
  tipo_prazo text NOT NULL CHECK (tipo_prazo IN ('rigido', 'flexivel')),
  data_ancora date,
  inicio date,
  prazo_final date,
  prioridade integer,
  data_meta date,
  origem text NOT NULL DEFAULT 'manual' CHECK (origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco')),
  gatilho_id uuid,
  evento_origem_id uuid,
  etapa_origem_id uuid,
  registro_origem_entidade text,
  registro_origem_id uuid,
  assunto_entidade text,
  assunto_id uuid,
  bloco_aplicado_id uuid,
  lugar varchar(300),
  ramo varchar(300),
  resultado varchar(300),
  iniciado_em timestamptz,
  concluido_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_processo_aplicado__dispensado_tem_motivo CHECK (estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_processo_aplicado__bloco_lugar_e_ramo_vem_juntos CHECK ((bloco_aplicado_id IS NULL AND lugar IS NULL AND ramo IS NULL) OR (bloco_aplicado_id IS NOT NULL AND lugar IS NOT NULL AND ramo IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__origem_bloco_e_de_quem_esta_num_bloco CHECK ((origem = 'bloco') = (bloco_aplicado_id IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__concluido_tem_resultado_e_data CHECK (estado <> 'concluido' OR (resultado IS NOT NULL AND concluido_em IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb CHECK ((ancora = 'nenhuma') = (direcao IS NULL)),
  CONSTRAINT ck_processo_aplicado__gatilho_diz_qual_evento CHECK (origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__efeito_de_etapa_diz_qual_etapa CHECK (origem <> 'efeito_de_etapa' OR etapa_origem_id IS NOT NULL),
  CONSTRAINT ck_processo_aplicado__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada ligação do bloco que já foi acionada. É o que garante que um processo nunca começa duas vezes pela mesma ligação.
CREATE TABLE ligacao_aplicada (
  id uuid PRIMARY KEY,
  bloco_aplicado_id uuid NOT NULL,
  ligacao varchar(300) NOT NULL,
  de_processo_id uuid NOT NULL,
  para_lugar varchar(300) NOT NULL,
  ramo varchar(300) NOT NULL,
  item integer NOT NULL DEFAULT 0,
  estado text NOT NULL CHECK (estado IN ('esperando_data', 'esperando_outros', 'cumprida', 'descartada')),
  comeca_em date,
  passa jsonb,
  processo_criado_id uuid,
  motivo text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ligacao_aplicada__cumprida_ou_descartada_com_motivo CHECK (estado <> 'descartada' OR motivo IS NOT NULL)
);

-- Uma etapa em uso, dentro de um processo ou avulsa.
CREATE TABLE etapa (
  id uuid PRIMARY KEY,
  processo_id uuid,
  registro_origem_entidade text,
  registro_origem_id uuid,
  setor_id uuid,
  versao_modelo_id uuid,
  apelido varchar(300),
  posicao integer,
  estado text NOT NULL DEFAULT 'bloqueada' CHECK (estado IN ('bloqueada', 'pronta', 'esperando', 'em_andamento', 'concluida', 'dispensada')),
  prazo date,
  inicio_previsto date,
  prioridade integer,
  responsavel_id uuid,
  estimativa integer,
  recebido jsonb,
  entregue jsonb,
  reservada_por_id uuid,
  reservada_ate timestamptz,
  usa_skills boolean NOT NULL DEFAULT true,
  contexto jsonb,
  motivo_falha text,
  motivo_reabertura text,
  motivo_dispensa text,
  nome varchar(300) NOT NULL,
  quem text NOT NULL CHECK (quem IN ('pessoa', 'agente', 'funcao')),
  assunto_entidade text,
  assunto_id uuid,
  modelos jsonb,
  espera_por text CHECK (espera_por IN ('entrada', 'conexao', 'esquema_desligado', 'limite_de_uso', 'computador', 'autorizacao', 'bloco', 'data', 'context')),
  espera_detalhe text,
  espera_ate timestamptz,
  tentativas integer NOT NULL DEFAULT 1,
  tentativas_usadas integer NOT NULL DEFAULT 0,
  rodada integer NOT NULL DEFAULT 1,
  concluida_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_etapa__dentro_de_um_processo_tem_apelido_e_posicao CHECK (processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)),
  CONSTRAINT ck_etapa__avulsa_vem_da_biblioteca CHECK (processo_id IS NOT NULL OR versao_modelo_id IS NOT NULL),
  CONSTRAINT ck_etapa__reserva_tem_quem_e_ate_quando CHECK ((reservada_por_id IS NULL) = (reservada_ate IS NULL)),
  CONSTRAINT ck_etapa__dispensada_tem_motivo CHECK (estado <> 'dispensada' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_etapa__esperando_diz_o_que_falta_e_so_ela CHECK ((estado = 'esperando') = (espera_por IS NOT NULL)),
  CONSTRAINT ck_etapa__so_o_agente_tem_modelos CHECK (modelos IS NULL OR quem = 'agente'),
  CONSTRAINT ck_etapa__tentativas_nao_negativas CHECK (tentativas >= 1 AND tentativas_usadas >= 0),
  CONSTRAINT ck_etapa__concluida_entregou_e_tem_data CHECK (estado <> 'concluida' OR (entregue IS NOT NULL AND concluida_em IS NOT NULL)),
  CONSTRAINT ck_etapa__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_etapa__origem_com_tabela_e_registro_juntos CHECK ((registro_origem_entidade IS NULL) = (registro_origem_id IS NULL))
);

-- O ponto de controle em uso, que trava o trecho seguinte.
CREATE TABLE ponto_ancoragem (
  id uuid PRIMARY KEY,
  processo_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  apelido varchar(300) NOT NULL,
  posicao integer NOT NULL,
  estado text NOT NULL DEFAULT 'inativo' CHECK (estado IN ('inativo', 'aguardando_validacao', 'aprovado', 'reprovado', 'liberado_forcado', 'parado')),
  foco jsonb,
  prazo_validacao date,
  tentativas integer NOT NULL DEFAULT 0,
  motivo_reprovacao text,
  acompanhamento_testes jsonb,
  preparo jsonb,
  preparado_em timestamptz,
  liberado_por_id uuid,
  liberado_em timestamptz,
  recebido jsonb,
  entregue jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ponto_ancoragem__liberado_diz_quem_e_quando CHECK (estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)),
  CONSTRAINT ck_ponto_ancoragem__tentativas_nao_negativas CHECK (tentativas >= 0),
  CONSTRAINT ck_ponto_ancoragem__preparo_tem_a_data CHECK ((preparo IS NULL) = (preparado_em IS NULL))
);

-- Cada conferência dentro do ponto.
CREATE TABLE item_validacao (
  id uuid PRIMARY KEY,
  ponto_id uuid NOT NULL,
  texto text NOT NULL,
  origem text NOT NULL DEFAULT 'usuario' CHECK (origem IN ('usuario', 'externo')),
  cumprido boolean,
  decidido_por_id uuid,
  decidido_em timestamptz,
  comentario text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_item_validacao__decidido_diz_quem_e_quando CHECK (cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL))
);

-- Cada vez que um hook de um ponto roda.
CREATE TABLE resultado_teste (
  id uuid PRIMARY KEY,
  ponto_id uuid NOT NULL,
  hook varchar(300) NOT NULL,
  tentativa integer NOT NULL,
  passou boolean NOT NULL,
  motivo text,
  etapas_devolvidas jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  CONSTRAINT ck_resultado_teste__falha_tem_motivo CHECK (passou OR motivo IS NOT NULL)
);

-- Um período de trabalho do agente na fila.
CREATE TABLE sessao_agente (
  id uuid PRIMARY KEY,
  ator_id uuid NOT NULL,
  ferramenta text NOT NULL,
  acionada_por text NOT NULL CHECK (acionada_por IN ('aviso', 'mensagem', 'botao', 'rotina')),
  inicio timestamptz NOT NULL,
  fim timestamptz,
  etapas_feitas integer NOT NULL DEFAULT 0,
  motivo_parada varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Cada vez que alguém trabalha numa etapa: você, o agente ou uma função.
CREATE TABLE execucao (
  id uuid PRIMARY KEY,
  etapa_id uuid NOT NULL,
  ator_id uuid NOT NULL,
  sessao_id uuid,
  inicio timestamptz NOT NULL,
  fim timestamptz,
  resultado text CHECK (resultado IN ('entregue', 'falhou', 'interrompida')),
  recebido jsonb,
  entregue jsonb,
  ferramenta text,
  modelo varchar(300),
  consumo jsonb,
  ferramenta_e_prompt jsonb,
  motivo_falha text,
  rodada integer NOT NULL DEFAULT 1,
  no_lugar_de varchar(300),
  motivo_troca varchar(300),
  chamadas jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_execucao__terminada_tem_fim CHECK (resultado IS NULL OR fim IS NOT NULL),
  CONSTRAINT ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta CHECK (sessao_id IS NULL OR ferramenta IS NOT NULL),
  CONSTRAINT ck_execucao__falha_tem_motivo CHECK (resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL),
  CONSTRAINT ck_execucao__troca_tem_motivo CHECK ((no_lugar_de IS NULL) = (motivo_troca IS NULL))
);

-- Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.
CREATE TABLE ajuste (
  id uuid PRIMARY KEY,
  processo_id uuid,
  operacao text NOT NULL CHECK (operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_quem', 'alterar_modelo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_tentativas', 'alterar_parametro', 'seguir_ligacao', 'descartar_ligacao')),
  alvo varchar(300) NOT NULL,
  valor jsonb,
  justificativa text NOT NULL,
  por_onde text NOT NULL CHECK (por_onde IN ('editor', 'texto', 'json', 'sugestao')),
  bloco_aplicado_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  CONSTRAINT ck_ajuste__um_processo_ou_um_bloco CHECK ((processo_id IS NULL) <> (bloco_aplicado_id IS NULL))
);

-- Cada versão de uma peça. Uma peça com 8 imagens é uma versão só.
CREATE TABLE entrega (
  id uuid PRIMARY KEY,
  processo_id uuid NOT NULL,
  bloco_aplicado_id uuid,
  ramo varchar(300),
  peca varchar(300) NOT NULL,
  versao integer NOT NULL,
  itens jsonb NOT NULL,
  situacao text NOT NULL DEFAULT 'pronta' CHECK (situacao IN ('pronta', 'aprovada', 'mudanca_pedida', 'substituida')),
  anterior_id uuid,
  veio_de jsonb,
  decidida_por_processo_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_entrega__a_primeira_nao_tem_anterior_as_outras_tem CHECK ((versao = 1) = (anterior_id IS NULL)),
  CONSTRAINT ck_entrega__decidida_diz_por_qual_processo CHECK (situacao NOT IN ('aprovada', 'mudanca_pedida') OR decidida_por_processo_id IS NOT NULL),
  CONSTRAINT ck_entrega__versao_comeca_em_1 CHECK (versao >= 1)
);

-- Um arquivo que mora no serviço de arquivos. O sistema guarda só o endereço e a marca de conferência.
CREATE TABLE arquivo (
  id uuid PRIMARY KEY,
  conexao_id uuid NOT NULL,
  id_externo varchar(300) NOT NULL,
  nome varchar(300) NOT NULL,
  tipo_conteudo varchar(300),
  tamanho integer,
  marca varchar(300),
  conferido_em timestamptz,
  etapa_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- O que passa de um processo para outro que não é vizinho. Vale só enquanto o bloco anda.
CREATE TABLE informacao_compartilhada (
  id uuid PRIMARY KEY,
  bloco_aplicado_id uuid NOT NULL,
  ramo varchar(300) NOT NULL,
  chave varchar(300) NOT NULL,
  valor jsonb NOT NULL,
  gravada_por_id uuid NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Uma correção sua que virou regra, depois que você aprovou.
CREATE TABLE aprendizado (
  id uuid PRIMARY KEY,
  texto text NOT NULL,
  vale_em text NOT NULL CHECK (vale_em IN ('etapa', 'processo', 'setor', 'tudo')),
  vale_nome varchar(300),
  assunto_entidade text,
  assunto_id uuid,
  estado text NOT NULL DEFAULT 'proposto' CHECK (estado IN ('proposto', 'ativo', 'desligado', 'recusado')),
  ponto_id uuid,
  decidido_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_aprendizado__fora_do_geral_diz_onde_vale CHECK ((vale_em = 'tudo') = (vale_nome IS NULL)),
  CONSTRAINT ck_aprendizado__decidido_tem_data CHECK (estado = 'proposto' OR decidido_em IS NOT NULL),
  CONSTRAINT ck_aprendizado__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada parte do context que a empresa define, com o processo dono: só ele grava essa parte, sempre depois de um ponto aprovado.
CREATE TABLE mh_parte_context (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao text,
  modelo_processo_id uuid NOT NULL,
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- O context do assunto, só a versão atual: uma linha por parte. É o que os processos leem.
CREATE TABLE mh_context (
  id uuid PRIMARY KEY,
  chave varchar(300) NOT NULL,
  assunto_entidade text,
  assunto_id uuid,
  parte_id uuid NOT NULL,
  conteudo jsonb NOT NULL,
  versao integer NOT NULL DEFAULT 1,
  gravado_por_processo_id uuid NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_mh_context__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_mh_context__versao_comeca_em_1 CHECK (versao >= 1)
);

-- O registro de alterações do context: só cresce. Cada linha traz o texto novo completo da parte, o porquê, de onde veio e quem aprovou. A versão de uma data sai daqui.
CREATE TABLE mh_context_registro (
  id uuid PRIMARY KEY,
  chave varchar(300) NOT NULL,
  assunto_entidade text,
  assunto_id uuid,
  parte_id uuid NOT NULL,
  versao integer NOT NULL,
  conteudo jsonb NOT NULL,
  motivo text NOT NULL,
  processo_id uuid NOT NULL,
  ponto_id uuid NOT NULL,
  aprovado_por_id uuid NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  CONSTRAINT ck_mh_context_registro__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_mh_context_registro__versao_comeca_em_1 CHECK (versao >= 1)
);

-- O centralizador de um assunto: um por assunto. Junta os itens de trabalho, os fatos gravados e o fechamento.
CREATE TABLE mh_centralizador (
  id uuid PRIMARY KEY,
  chave varchar(300) NOT NULL,
  assunto_entidade text,
  assunto_id uuid,
  nome varchar(300) NOT NULL,
  de_fora boolean NOT NULL DEFAULT false,
  fechado_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_mh_centralizador__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada item de trabalho de um assunto: que bloco, em que situação, o que recebeu, o que entregou e os prazos. É a tabela de estado do centralizador e o painel.
CREATE TABLE mh_item (
  id uuid PRIMARY KEY,
  centralizador_id uuid NOT NULL,
  bloco_id uuid NOT NULL,
  chave varchar(300) NOT NULL DEFAULT '',
  pedido_entidade text,
  pedido_id uuid,
  periodo varchar(10),
  chave_unica varchar(300) NOT NULL,
  situacao text NOT NULL DEFAULT 'aguardando' CHECK (situacao IN ('aguardando', 'liberado', 'em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa text,
  origem text NOT NULL CHECK (origem IN ('receita', 'bloco', 'pessoa', 'outro_assunto', 'rotina')),
  receita varchar(300),
  recebe jsonb,
  entregue jsonb,
  prazo_final date,
  prazo_calculado date,
  prioridade integer,
  item_pai_id uuid,
  devolve varchar(300),
  bloco_aplicado_id uuid,
  iniciado_em timestamptz,
  concluido_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_mh_item__dispensado_tem_motivo CHECK (situacao <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_mh_item__em_andamento_ou_concluido_tem_o_bloco CHECK (situacao NOT IN ('em_andamento', 'concluido') OR (bloco_aplicado_id IS NOT NULL AND iniciado_em IS NOT NULL)),
  CONSTRAINT ck_mh_item__concluido_tem_data CHECK (situacao <> 'concluido' OR concluido_em IS NOT NULL),
  CONSTRAINT ck_mh_item__receita_diz_qual CHECK (origem <> 'receita' OR receita IS NOT NULL),
  CONSTRAINT ck_mh_item__devolve_so_quem_tem_pai CHECK (devolve IS NULL OR item_pai_id IS NOT NULL),
  CONSTRAINT ck_mh_item__pedido_com_tabela_e_registro_juntos CHECK ((pedido_entidade IS NULL) = (pedido_id IS NULL))
);

-- Cada fato do assunto (a marca, nas conversas): o que um bloco gravou ao terminar, como identidade aprovada. As regras precisa de e começa quando leem os fatos. Valem para todos os pedidos do assunto; com item, o fato vale só para aquele item.
CREATE TABLE mh_fato (
  id uuid PRIMARY KEY,
  chave varchar(300) NOT NULL,
  centralizador_id uuid NOT NULL,
  item_id uuid,
  periodo varchar(10),
  nome varchar(300) NOT NULL,
  valor jsonb,
  gravado_por_item_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- A receita de cada serviço: uma linha por bloco. Ao aplicar a receita num pedido, o motor grava os itens que ainda faltam; o bloco cujo fato o assunto já tem fica como já atendido, a não ser que o pedido peça para refazer. Num serviço que se repete, os blocos por período nascem de novo a cada período. Serviço novo é receita nova.
CREATE TABLE mh_receita (
  id uuid PRIMARY KEY,
  receita varchar(300) NOT NULL,
  bloco_id uuid NOT NULL,
  por_periodo boolean NOT NULL DEFAULT false,
  prazo jsonb,
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- A regra: quando acontecer tal coisa, comece tal processo ou bloco.
CREATE TABLE gatilho_evento (
  id uuid PRIMARY KEY,
  tipo_evento text NOT NULL,
  filtro jsonb,
  modelo_processo_id uuid,
  preenchimento jsonb NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  bloco_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_gatilho_evento__um_processo_ou_um_bloco CHECK ((modelo_processo_id IS NULL) <> (bloco_id IS NULL))
);

-- O trabalho que se repete.
CREATE TABLE rotina (
  id uuid PRIMARY KEY,
  modelo_processo_id uuid,
  modelo_etapa_id uuid,
  setor_id uuid,
  recebe jsonb,
  recorrencia jsonb NOT NULL,
  inicio date NOT NULL,
  fim date,
  ativa boolean NOT NULL DEFAULT true,
  bloco_id uuid,
  assunto_entidade text,
  assunto_id uuid,
  pelo_centralizador boolean NOT NULL DEFAULT false,
  receita varchar(300),
  pedido_entidade text,
  pedido_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_rotina__pelo_centralizador_so_com_bloco_ou_receita CHECK (pelo_centralizador = 0 OR bloco_id IS NOT NULL OR receita IS NOT NULL),
  CONSTRAINT ck_rotina__receita_vai_pelo_centralizador CHECK (receita IS NULL OR pelo_centralizador = 1),
  CONSTRAINT ck_rotina__pedido_com_tabela_e_registro_juntos CHECK ((pedido_entidade IS NULL) = (pedido_id IS NULL)),
  CONSTRAINT ck_rotina__exatamente_um_processo_etapa_bloco_ou_receita CHECK ((CASE WHEN modelo_processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN modelo_etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN receita IS NOT NULL THEN 1 ELSE 0 END) = 1),
  CONSTRAINT ck_rotina__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.
CREATE TABLE ocorrencia (
  id uuid PRIMARY KEY,
  rotina_id uuid NOT NULL,
  periodo varchar(10) NOT NULL,
  processo_id uuid,
  etapa_id uuid,
  bloco_aplicado_id uuid,
  item_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ocorrencia__exatamente_um_processo_etapa_bloco_ou_item CHECK ((CASE WHEN processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_aplicado_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN item_id IS NOT NULL THEN 1 ELSE 0 END) = 1)
);

-- Chaves estrangeiras
ALTER TABLE ator ADD CONSTRAINT fk_ator__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ator ADD CONSTRAINT fk_ator__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE credencial_acesso ADD CONSTRAINT fk_credencial_acesso__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE credencial_acesso ADD CONSTRAINT fk_credencial_acesso__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE credencial_acesso ADD CONSTRAINT fk_credencial_acesso__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__sugestao_id FOREIGN KEY (sugestao_id) REFERENCES sugestao(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__execucao_id FOREIGN KEY (execucao_id) REFERENCES execucao(id);
ALTER TABLE evento_sistema ADD CONSTRAINT fk_evento_sistema__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE configuracao ADD CONSTRAINT fk_configuracao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE configuracao ADD CONSTRAINT fk_configuracao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE sugestao ADD CONSTRAINT fk_sugestao__autor_id FOREIGN KEY (autor_id) REFERENCES ator(id);
ALTER TABLE sugestao ADD CONSTRAINT fk_sugestao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE sugestao ADD CONSTRAINT fk_sugestao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE item_sugestao ADD CONSTRAINT fk_item_sugestao__sugestao_id FOREIGN KEY (sugestao_id) REFERENCES sugestao(id);
ALTER TABLE item_sugestao ADD CONSTRAINT fk_item_sugestao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE item_sugestao ADD CONSTRAINT fk_item_sugestao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE regra_lembrete ADD CONSTRAINT fk_regra_lembrete__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE regra_lembrete ADD CONSTRAINT fk_regra_lembrete__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE notificacao ADD CONSTRAINT fk_notificacao__regra_id FOREIGN KEY (regra_id) REFERENCES regra_lembrete(id);
ALTER TABLE notificacao ADD CONSTRAINT fk_notificacao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE notificacao ADD CONSTRAINT fk_notificacao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE setor ADD CONSTRAINT fk_setor__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE setor ADD CONSTRAINT fk_setor__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE skill ADD CONSTRAINT fk_skill__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE skill ADD CONSTRAINT fk_skill__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_etapa ADD CONSTRAINT fk_modelo_etapa__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_etapa ADD CONSTRAINT fk_modelo_etapa__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE versao_modelo_etapa ADD CONSTRAINT fk_versao_modelo_etapa__modelo_id FOREIGN KEY (modelo_id) REFERENCES modelo_etapa(id);
ALTER TABLE versao_modelo_etapa ADD CONSTRAINT fk_versao_modelo_etapa__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_processo ADD CONSTRAINT fk_modelo_processo__setor_id FOREIGN KEY (setor_id) REFERENCES setor(id);
ALTER TABLE modelo_processo ADD CONSTRAINT fk_modelo_processo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_processo ADD CONSTRAINT fk_modelo_processo__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE versao_modelo_processo ADD CONSTRAINT fk_versao_modelo_processo__modelo_id FOREIGN KEY (modelo_id) REFERENCES modelo_processo(id);
ALTER TABLE versao_modelo_processo ADD CONSTRAINT fk_versao_modelo_processo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE versao_processo_sequencia ADD CONSTRAINT fk_versao_processo_sequencia__versao_modelo_processo_id FOREIGN KEY (versao_modelo_processo_id) REFERENCES versao_modelo_processo(id);
ALTER TABLE versao_processo_sequencia ADD CONSTRAINT fk_versao_processo_sequencia__modelo_etapa_id FOREIGN KEY (modelo_etapa_id) REFERENCES modelo_etapa(id);
ALTER TABLE bloco ADD CONSTRAINT fk_bloco__setor_id FOREIGN KEY (setor_id) REFERENCES setor(id);
ALTER TABLE bloco ADD CONSTRAINT fk_bloco__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE bloco ADD CONSTRAINT fk_bloco__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE versao_bloco ADD CONSTRAINT fk_versao_bloco__bloco_id FOREIGN KEY (bloco_id) REFERENCES bloco(id);
ALTER TABLE versao_bloco ADD CONSTRAINT fk_versao_bloco__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE funcao ADD CONSTRAINT fk_funcao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE funcao ADD CONSTRAINT fk_funcao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE versao_funcao ADD CONSTRAINT fk_versao_funcao__funcao_id FOREIGN KEY (funcao_id) REFERENCES funcao(id);
ALTER TABLE versao_funcao ADD CONSTRAINT fk_versao_funcao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE versao_funcao ADD CONSTRAINT fk_versao_funcao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE conexao ADD CONSTRAINT fk_conexao__reserva_id FOREIGN KEY (reserva_id) REFERENCES conexao(id);
ALTER TABLE conexao ADD CONSTRAINT fk_conexao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE conexao ADD CONSTRAINT fk_conexao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE acao_conexao ADD CONSTRAINT fk_acao_conexao__conexao_id FOREIGN KEY (conexao_id) REFERENCES conexao(id);
ALTER TABLE acao_conexao ADD CONSTRAINT fk_acao_conexao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE acao_conexao ADD CONSTRAINT fk_acao_conexao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE chamada ADD CONSTRAINT fk_chamada__execucao_id FOREIGN KEY (execucao_id) REFERENCES execucao(id);
ALTER TABLE chamada ADD CONSTRAINT fk_chamada__etapa_id FOREIGN KEY (etapa_id) REFERENCES etapa(id);
ALTER TABLE chamada ADD CONSTRAINT fk_chamada__acao_id FOREIGN KEY (acao_id) REFERENCES acao_conexao(id);
ALTER TABLE chamada ADD CONSTRAINT fk_chamada__autorizada_por_id FOREIGN KEY (autorizada_por_id) REFERENCES ator(id);
ALTER TABLE chamada ADD CONSTRAINT fk_chamada__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE chamada ADD CONSTRAINT fk_chamada__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE esquema_instalado ADD CONSTRAINT fk_esquema_instalado__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE esquema_instalado ADD CONSTRAINT fk_esquema_instalado__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE definicao_tabela ADD CONSTRAINT fk_definicao_tabela__esquema_id FOREIGN KEY (esquema_id) REFERENCES esquema_instalado(id);
ALTER TABLE definicao_tabela ADD CONSTRAINT fk_definicao_tabela__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE definicao_tabela ADD CONSTRAINT fk_definicao_tabela__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE definicao_campo ADD CONSTRAINT fk_definicao_campo__tabela_id FOREIGN KEY (tabela_id) REFERENCES definicao_tabela(id);
ALTER TABLE definicao_campo ADD CONSTRAINT fk_definicao_campo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE definicao_campo ADD CONSTRAINT fk_definicao_campo__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE peca_instalada ADD CONSTRAINT fk_peca_instalada__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE peca_instalada ADD CONSTRAINT fk_peca_instalada__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE bloco_aplicado ADD CONSTRAINT fk_bloco_aplicado__versao_bloco_id FOREIGN KEY (versao_bloco_id) REFERENCES versao_bloco(id);
ALTER TABLE bloco_aplicado ADD CONSTRAINT fk_bloco_aplicado__gatilho_id FOREIGN KEY (gatilho_id) REFERENCES gatilho_evento(id);
ALTER TABLE bloco_aplicado ADD CONSTRAINT fk_bloco_aplicado__evento_origem_id FOREIGN KEY (evento_origem_id) REFERENCES evento_sistema(id);
ALTER TABLE bloco_aplicado ADD CONSTRAINT fk_bloco_aplicado__item_id FOREIGN KEY (item_id) REFERENCES mh_item(id);
ALTER TABLE bloco_aplicado ADD CONSTRAINT fk_bloco_aplicado__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE bloco_aplicado ADD CONSTRAINT fk_bloco_aplicado__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__versao_modelo_id FOREIGN KEY (versao_modelo_id) REFERENCES versao_modelo_processo(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__setor_id FOREIGN KEY (setor_id) REFERENCES setor(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__gatilho_id FOREIGN KEY (gatilho_id) REFERENCES gatilho_evento(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__evento_origem_id FOREIGN KEY (evento_origem_id) REFERENCES evento_sistema(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__etapa_origem_id FOREIGN KEY (etapa_origem_id) REFERENCES etapa(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ligacao_aplicada ADD CONSTRAINT fk_ligacao_aplicada__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE ligacao_aplicada ADD CONSTRAINT fk_ligacao_aplicada__de_processo_id FOREIGN KEY (de_processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ligacao_aplicada ADD CONSTRAINT fk_ligacao_aplicada__processo_criado_id FOREIGN KEY (processo_criado_id) REFERENCES processo_aplicado(id);
ALTER TABLE ligacao_aplicada ADD CONSTRAINT fk_ligacao_aplicada__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ligacao_aplicada ADD CONSTRAINT fk_ligacao_aplicada__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__setor_id FOREIGN KEY (setor_id) REFERENCES setor(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__versao_modelo_id FOREIGN KEY (versao_modelo_id) REFERENCES versao_modelo_etapa(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__responsavel_id FOREIGN KEY (responsavel_id) REFERENCES ator(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__reservada_por_id FOREIGN KEY (reservada_por_id) REFERENCES ator(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE etapa ADD CONSTRAINT fk_etapa__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__liberado_por_id FOREIGN KEY (liberado_por_id) REFERENCES ator(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__decidido_por_id FOREIGN KEY (decidido_por_id) REFERENCES ator(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE resultado_teste ADD CONSTRAINT fk_resultado_teste__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE resultado_teste ADD CONSTRAINT fk_resultado_teste__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE sessao_agente ADD CONSTRAINT fk_sessao_agente__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE sessao_agente ADD CONSTRAINT fk_sessao_agente__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE sessao_agente ADD CONSTRAINT fk_sessao_agente__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__etapa_id FOREIGN KEY (etapa_id) REFERENCES etapa(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__sessao_id FOREIGN KEY (sessao_id) REFERENCES sessao_agente(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ajuste ADD CONSTRAINT fk_ajuste__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ajuste ADD CONSTRAINT fk_ajuste__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE ajuste ADD CONSTRAINT fk_ajuste__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE entrega ADD CONSTRAINT fk_entrega__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE entrega ADD CONSTRAINT fk_entrega__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE entrega ADD CONSTRAINT fk_entrega__anterior_id FOREIGN KEY (anterior_id) REFERENCES entrega(id);
ALTER TABLE entrega ADD CONSTRAINT fk_entrega__decidida_por_processo_id FOREIGN KEY (decidida_por_processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE entrega ADD CONSTRAINT fk_entrega__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE entrega ADD CONSTRAINT fk_entrega__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE arquivo ADD CONSTRAINT fk_arquivo__conexao_id FOREIGN KEY (conexao_id) REFERENCES conexao(id);
ALTER TABLE arquivo ADD CONSTRAINT fk_arquivo__etapa_id FOREIGN KEY (etapa_id) REFERENCES etapa(id);
ALTER TABLE arquivo ADD CONSTRAINT fk_arquivo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE arquivo ADD CONSTRAINT fk_arquivo__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE informacao_compartilhada ADD CONSTRAINT fk_informacao_compartilhada__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE informacao_compartilhada ADD CONSTRAINT fk_informacao_compartilhada__gravada_por_id FOREIGN KEY (gravada_por_id) REFERENCES processo_aplicado(id);
ALTER TABLE informacao_compartilhada ADD CONSTRAINT fk_informacao_compartilhada__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE informacao_compartilhada ADD CONSTRAINT fk_informacao_compartilhada__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE aprendizado ADD CONSTRAINT fk_aprendizado__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE aprendizado ADD CONSTRAINT fk_aprendizado__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE aprendizado ADD CONSTRAINT fk_aprendizado__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE mh_parte_context ADD CONSTRAINT fk_mh_parte_context__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE mh_parte_context ADD CONSTRAINT fk_mh_parte_context__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_parte_context ADD CONSTRAINT fk_mh_parte_context__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE mh_context ADD CONSTRAINT fk_mh_context__parte_id FOREIGN KEY (parte_id) REFERENCES mh_parte_context(id);
ALTER TABLE mh_context ADD CONSTRAINT fk_mh_context__gravado_por_processo_id FOREIGN KEY (gravado_por_processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE mh_context ADD CONSTRAINT fk_mh_context__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_context ADD CONSTRAINT fk_mh_context__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE mh_context_registro ADD CONSTRAINT fk_mh_context_registro__parte_id FOREIGN KEY (parte_id) REFERENCES mh_parte_context(id);
ALTER TABLE mh_context_registro ADD CONSTRAINT fk_mh_context_registro__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE mh_context_registro ADD CONSTRAINT fk_mh_context_registro__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE mh_context_registro ADD CONSTRAINT fk_mh_context_registro__aprovado_por_id FOREIGN KEY (aprovado_por_id) REFERENCES ator(id);
ALTER TABLE mh_context_registro ADD CONSTRAINT fk_mh_context_registro__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_centralizador ADD CONSTRAINT fk_mh_centralizador__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_centralizador ADD CONSTRAINT fk_mh_centralizador__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE mh_item ADD CONSTRAINT fk_mh_item__centralizador_id FOREIGN KEY (centralizador_id) REFERENCES mh_centralizador(id);
ALTER TABLE mh_item ADD CONSTRAINT fk_mh_item__bloco_id FOREIGN KEY (bloco_id) REFERENCES bloco(id);
ALTER TABLE mh_item ADD CONSTRAINT fk_mh_item__item_pai_id FOREIGN KEY (item_pai_id) REFERENCES mh_item(id);
ALTER TABLE mh_item ADD CONSTRAINT fk_mh_item__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE mh_item ADD CONSTRAINT fk_mh_item__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_item ADD CONSTRAINT fk_mh_item__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE mh_fato ADD CONSTRAINT fk_mh_fato__centralizador_id FOREIGN KEY (centralizador_id) REFERENCES mh_centralizador(id);
ALTER TABLE mh_fato ADD CONSTRAINT fk_mh_fato__item_id FOREIGN KEY (item_id) REFERENCES mh_item(id);
ALTER TABLE mh_fato ADD CONSTRAINT fk_mh_fato__gravado_por_item_id FOREIGN KEY (gravado_por_item_id) REFERENCES mh_item(id);
ALTER TABLE mh_fato ADD CONSTRAINT fk_mh_fato__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_fato ADD CONSTRAINT fk_mh_fato__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE mh_receita ADD CONSTRAINT fk_mh_receita__bloco_id FOREIGN KEY (bloco_id) REFERENCES bloco(id);
ALTER TABLE mh_receita ADD CONSTRAINT fk_mh_receita__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE mh_receita ADD CONSTRAINT fk_mh_receita__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__bloco_id FOREIGN KEY (bloco_id) REFERENCES bloco(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__modelo_etapa_id FOREIGN KEY (modelo_etapa_id) REFERENCES modelo_etapa(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__setor_id FOREIGN KEY (setor_id) REFERENCES setor(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__bloco_id FOREIGN KEY (bloco_id) REFERENCES bloco(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__rotina_id FOREIGN KEY (rotina_id) REFERENCES rotina(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__etapa_id FOREIGN KEY (etapa_id) REFERENCES etapa(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__bloco_aplicado_id FOREIGN KEY (bloco_aplicado_id) REFERENCES bloco_aplicado(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__item_id FOREIGN KEY (item_id) REFERENCES mh_item(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);

-- Únicos (entre os não excluídos) e índices: os das consultas-chave e um por chave estrangeira
CREATE UNIQUE INDEX uq_ator__representa_entidade_representa_id ON ator (representa_entidade, representa_id) WHERE excluido_em IS NULL AND representa_id IS NOT NULL;
CREATE UNIQUE INDEX uq_ator__email ON ator (email) WHERE excluido_em IS NULL AND email IS NOT NULL;
CREATE UNIQUE INDEX uq_credencial_acesso__segredo_hash ON credencial_acesso (segredo_hash) WHERE excluido_em IS NULL;
CREATE INDEX ix_credencial_acesso__ator_id ON credencial_acesso (ator_id);
CREATE INDEX ix_evento_historico__entidade_entidade_id_momento ON evento_historico (entidade, entidade_id, momento);
CREATE INDEX ix_evento_historico__momento ON evento_historico (momento);
CREATE INDEX ix_evento_historico__correlacao ON evento_historico (correlacao);
CREATE INDEX ix_evento_historico__ator_id ON evento_historico (ator_id);
CREATE INDEX ix_evento_historico__sugestao_id ON evento_historico (sugestao_id);
CREATE INDEX ix_evento_historico__execucao_id ON evento_historico (execucao_id);
CREATE UNIQUE INDEX uq_evento_sistema__ordem ON evento_sistema (ordem);
CREATE INDEX ix_evento_sistema__tipo_ordem ON evento_sistema (tipo, ordem);
CREATE UNIQUE INDEX uq_configuracao__grupo_chave ON configuracao (grupo, chave) WHERE excluido_em IS NULL;
CREATE INDEX ix_sugestao__estado_criado_em ON sugestao (estado, criado_em);
CREATE INDEX ix_sugestao__autor_id ON sugestao (autor_id);
CREATE UNIQUE INDEX uq_item_sugestao__sugestao_id_ordem ON item_sugestao (sugestao_id, ordem) WHERE excluido_em IS NULL;
CREATE INDEX ix_item_sugestao__estado_sugestao_id ON item_sugestao (estado, sugestao_id);
CREATE INDEX ix_item_sugestao__sugestao_id ON item_sugestao (sugestao_id);
CREATE UNIQUE INDEX uq_notificacao__chave_unica ON notificacao (chave_unica) WHERE excluido_em IS NULL;
CREATE INDEX ix_notificacao__regra_id ON notificacao (regra_id);
CREATE UNIQUE INDEX uq_setor__nome ON setor (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_skill__nome ON skill (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_skill__caminho_repositorio ON skill (caminho_repositorio) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_modelo_etapa__nome ON modelo_etapa (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_versao_modelo_etapa__modelo_id_numero ON versao_modelo_etapa (modelo_id, numero);
CREATE UNIQUE INDEX uq_modelo_processo__nome ON modelo_processo (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_modelo_processo__setor_id ON modelo_processo (setor_id);
CREATE UNIQUE INDEX uq_versao_modelo_processo__modelo_id_numero ON versao_modelo_processo (modelo_id, numero);
CREATE UNIQUE INDEX uq_versao_processo_sequencia__versao_modelo_processo__583e80 ON versao_processo_sequencia (versao_modelo_processo_id, apelido);
CREATE INDEX ix_versao_processo_sequencia__modelo_etapa_id ON versao_processo_sequencia (modelo_etapa_id);
CREATE UNIQUE INDEX uq_bloco__nome ON bloco (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_bloco__setor_id ON bloco (setor_id);
CREATE UNIQUE INDEX uq_versao_bloco__bloco_id_numero ON versao_bloco (bloco_id, numero);
CREATE UNIQUE INDEX uq_funcao__nome ON funcao (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_versao_funcao__funcao_id_numero ON versao_funcao (funcao_id, numero) WHERE excluido_em IS NULL;
CREATE INDEX ix_versao_funcao__funcao_id ON versao_funcao (funcao_id);
CREATE INDEX ix_uso_peca__peca_peca_nome ON uso_peca (peca, peca_nome);
CREATE UNIQUE INDEX uq_conexao__nome ON conexao (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_conexao__reserva_id ON conexao (reserva_id);
CREATE UNIQUE INDEX uq_acao_conexao__conexao_id_nome ON acao_conexao (conexao_id, nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_acao_conexao__conexao_id ON acao_conexao (conexao_id);
CREATE UNIQUE INDEX uq_chamada__chave_repeticao ON chamada (chave_repeticao) WHERE excluido_em IS NULL;
CREATE INDEX ix_chamada__etapa_id_criado_em ON chamada (etapa_id, criado_em);
CREATE INDEX ix_chamada__estado_criado_em ON chamada (estado, criado_em);
CREATE INDEX ix_chamada__execucao_id ON chamada (execucao_id);
CREATE INDEX ix_chamada__acao_id ON chamada (acao_id);
CREATE INDEX ix_chamada__autorizada_por_id ON chamada (autorizada_por_id);
CREATE UNIQUE INDEX uq_esquema_instalado__nome ON esquema_instalado (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_definicao_tabela__nome ON definicao_tabela (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_definicao_tabela__esquema_id ON definicao_tabela (esquema_id);
CREATE UNIQUE INDEX uq_definicao_campo__tabela_id_nome ON definicao_campo (tabela_id, nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_definicao_campo__tabela_id ON definicao_campo (tabela_id);
CREATE UNIQUE INDEX uq_peca_instalada__peca_peca_nome ON peca_instalada (peca, peca_nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_bloco_aplicado__gatilho_id_evento_origem_id ON bloco_aplicado (gatilho_id, evento_origem_id) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;
CREATE UNIQUE INDEX uq_bloco_aplicado__item_id ON bloco_aplicado (item_id) WHERE excluido_em IS NULL AND item_id IS NOT NULL;
CREATE INDEX ix_bloco_aplicado__estado_parado_desde ON bloco_aplicado (estado, parado_desde);
CREATE INDEX ix_bloco_aplicado__assunto_entidade_assunto_id_estado_b55e38 ON bloco_aplicado (assunto_entidade, assunto_id, estado, criado_em);
CREATE INDEX ix_bloco_aplicado__versao_bloco_id ON bloco_aplicado (versao_bloco_id);
CREATE INDEX ix_bloco_aplicado__gatilho_id ON bloco_aplicado (gatilho_id);
CREATE INDEX ix_bloco_aplicado__evento_origem_id ON bloco_aplicado (evento_origem_id);
CREATE INDEX ix_bloco_aplicado__item_id ON bloco_aplicado (item_id);
CREATE UNIQUE INDEX uq_processo_aplicado__gatilho_id_evento_origem_id ON processo_aplicado (gatilho_id, evento_origem_id) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;
CREATE INDEX ix_processo_aplicado__assunto_entidade_assunto_id_est_436979 ON processo_aplicado (assunto_entidade, assunto_id, estado, criado_em);
CREATE INDEX ix_processo_aplicado__estado_tipo_prazo_prazo_final ON processo_aplicado (estado, tipo_prazo, prazo_final);
CREATE INDEX ix_processo_aplicado__ancora_estado_prioridade ON processo_aplicado (ancora, estado, prioridade);
CREATE INDEX ix_processo_aplicado__bloco_aplicado_id_ramo_lugar ON processo_aplicado (bloco_aplicado_id, ramo, lugar);
CREATE INDEX ix_processo_aplicado__registro_origem_entidade_regist_815858 ON processo_aplicado (registro_origem_entidade, registro_origem_id);
CREATE INDEX ix_processo_aplicado__versao_modelo_id ON processo_aplicado (versao_modelo_id);
CREATE INDEX ix_processo_aplicado__setor_id ON processo_aplicado (setor_id);
CREATE INDEX ix_processo_aplicado__gatilho_id ON processo_aplicado (gatilho_id);
CREATE INDEX ix_processo_aplicado__evento_origem_id ON processo_aplicado (evento_origem_id);
CREATE INDEX ix_processo_aplicado__etapa_origem_id ON processo_aplicado (etapa_origem_id);
CREATE UNIQUE INDEX uq_ligacao_aplicada__de_processo_id_ligacao_item ON ligacao_aplicada (de_processo_id, ligacao, item) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_ligacao_aplicada__bloco_aplicado_id_ramo ON ligacao_aplicada (bloco_aplicado_id, ramo) WHERE excluido_em IS NULL AND item > 0;
CREATE INDEX ix_ligacao_aplicada__estado_comeca_em ON ligacao_aplicada (estado, comeca_em);
CREATE INDEX ix_ligacao_aplicada__bloco_aplicado_id_para_lugar_ram_3cb051 ON ligacao_aplicada (bloco_aplicado_id, para_lugar, ramo, estado);
CREATE INDEX ix_ligacao_aplicada__de_processo_id ON ligacao_aplicada (de_processo_id);
CREATE INDEX ix_ligacao_aplicada__processo_criado_id ON ligacao_aplicada (processo_criado_id);
CREATE UNIQUE INDEX uq_etapa__processo_id_apelido ON etapa (processo_id, apelido) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;
CREATE INDEX ix_etapa__estado_quem_prioridade_prazo ON etapa (estado, quem, prioridade, prazo);
CREATE INDEX ix_etapa__processo_id_posicao ON etapa (processo_id, posicao);
CREATE INDEX ix_etapa__estado_prazo ON etapa (estado, prazo);
CREATE INDEX ix_etapa__estado_espera_ate ON etapa (estado, espera_ate);
CREATE INDEX ix_etapa__assunto_entidade_assunto_id_estado ON etapa (assunto_entidade, assunto_id, estado);
CREATE INDEX ix_etapa__setor_id ON etapa (setor_id);
CREATE INDEX ix_etapa__versao_modelo_id ON etapa (versao_modelo_id);
CREATE INDEX ix_etapa__responsavel_id ON etapa (responsavel_id);
CREATE INDEX ix_etapa__reservada_por_id ON etapa (reservada_por_id);
CREATE UNIQUE INDEX uq_ponto_ancoragem__processo_id_apelido ON ponto_ancoragem (processo_id, apelido) WHERE excluido_em IS NULL;
CREATE INDEX ix_ponto_ancoragem__estado_prazo_validacao ON ponto_ancoragem (estado, prazo_validacao);
CREATE INDEX ix_ponto_ancoragem__processo_id_posicao ON ponto_ancoragem (processo_id, posicao);
CREATE INDEX ix_ponto_ancoragem__liberado_por_id ON ponto_ancoragem (liberado_por_id);
CREATE INDEX ix_item_validacao__ponto_id ON item_validacao (ponto_id);
CREATE INDEX ix_item_validacao__decidido_por_id ON item_validacao (decidido_por_id);
CREATE INDEX ix_resultado_teste__ponto_id_criado_em ON resultado_teste (ponto_id, criado_em);
CREATE INDEX ix_sessao_agente__inicio ON sessao_agente (inicio);
CREATE INDEX ix_sessao_agente__ator_id ON sessao_agente (ator_id);
CREATE INDEX ix_execucao__etapa_id_inicio ON execucao (etapa_id, inicio);
CREATE INDEX ix_execucao__resultado_inicio ON execucao (resultado, inicio);
CREATE INDEX ix_execucao__ator_id ON execucao (ator_id);
CREATE INDEX ix_execucao__sessao_id ON execucao (sessao_id);
CREATE INDEX ix_ajuste__processo_id_criado_em ON ajuste (processo_id, criado_em);
CREATE INDEX ix_ajuste__bloco_aplicado_id_criado_em ON ajuste (bloco_aplicado_id, criado_em);
CREATE UNIQUE INDEX uq_entrega__processo_id ON entrega (processo_id) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_entrega__bloco_aplicado_id_ramo_peca_versao ON entrega (bloco_aplicado_id, ramo, peca, versao) WHERE excluido_em IS NULL AND bloco_aplicado_id IS NOT NULL;
CREATE INDEX ix_entrega__situacao_criado_em ON entrega (situacao, criado_em);
CREATE INDEX ix_entrega__processo_id ON entrega (processo_id);
CREATE INDEX ix_entrega__bloco_aplicado_id ON entrega (bloco_aplicado_id);
CREATE INDEX ix_entrega__anterior_id ON entrega (anterior_id);
CREATE INDEX ix_entrega__decidida_por_processo_id ON entrega (decidida_por_processo_id);
CREATE UNIQUE INDEX uq_arquivo__conexao_id_id_externo_marca ON arquivo (conexao_id, id_externo, marca) WHERE excluido_em IS NULL;
CREATE INDEX ix_arquivo__etapa_id ON arquivo (etapa_id);
CREATE INDEX ix_arquivo__conexao_id ON arquivo (conexao_id);
CREATE UNIQUE INDEX uq_informacao_compartilhada__bloco_aplicado_id_ramo_chave ON informacao_compartilhada (bloco_aplicado_id, ramo, chave) WHERE excluido_em IS NULL;
CREATE INDEX ix_informacao_compartilhada__bloco_aplicado_id ON informacao_compartilhada (bloco_aplicado_id);
CREATE INDEX ix_informacao_compartilhada__gravada_por_id ON informacao_compartilhada (gravada_por_id);
CREATE INDEX ix_aprendizado__estado_vale_em_vale_nome ON aprendizado (estado, vale_em, vale_nome);
CREATE INDEX ix_aprendizado__ponto_id ON aprendizado (ponto_id);
CREATE UNIQUE INDEX uq_mh_parte_context__nome ON mh_parte_context (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_mh_parte_context__modelo_processo_id ON mh_parte_context (modelo_processo_id);
CREATE UNIQUE INDEX uq_mh_context__chave ON mh_context (chave) WHERE excluido_em IS NULL;
CREATE INDEX ix_mh_context__assunto_entidade_assunto_id ON mh_context (assunto_entidade, assunto_id);
CREATE INDEX ix_mh_context__parte_id ON mh_context (parte_id);
CREATE INDEX ix_mh_context__gravado_por_processo_id ON mh_context (gravado_por_processo_id);
CREATE UNIQUE INDEX uq_mh_context_registro__chave_versao ON mh_context_registro (chave, versao);
CREATE INDEX ix_mh_context_registro__parte_id ON mh_context_registro (parte_id);
CREATE INDEX ix_mh_context_registro__processo_id ON mh_context_registro (processo_id);
CREATE INDEX ix_mh_context_registro__ponto_id ON mh_context_registro (ponto_id);
CREATE INDEX ix_mh_context_registro__aprovado_por_id ON mh_context_registro (aprovado_por_id);
CREATE UNIQUE INDEX uq_mh_centralizador__chave ON mh_centralizador (chave) WHERE excluido_em IS NULL;
CREATE INDEX ix_mh_centralizador__fechado_em ON mh_centralizador (fechado_em);
CREATE UNIQUE INDEX uq_mh_item__chave_unica ON mh_item (chave_unica) WHERE excluido_em IS NULL;
CREATE INDEX ix_mh_item__centralizador_id_situacao ON mh_item (centralizador_id, situacao);
CREATE INDEX ix_mh_item__situacao_prazo_calculado ON mh_item (situacao, prazo_calculado);
CREATE INDEX ix_mh_item__bloco_id_situacao_concluido_em ON mh_item (bloco_id, situacao, concluido_em);
CREATE INDEX ix_mh_item__item_pai_id ON mh_item (item_pai_id);
CREATE INDEX ix_mh_item__bloco_aplicado_id ON mh_item (bloco_aplicado_id);
CREATE INDEX ix_mh_item__pedido_entidade_pedido_id ON mh_item (pedido_entidade, pedido_id);
CREATE UNIQUE INDEX uq_mh_fato__chave ON mh_fato (chave) WHERE excluido_em IS NULL;
CREATE INDEX ix_mh_fato__centralizador_id_nome ON mh_fato (centralizador_id, nome);
CREATE INDEX ix_mh_fato__item_id ON mh_fato (item_id);
CREATE INDEX ix_mh_fato__gravado_por_item_id ON mh_fato (gravado_por_item_id);
CREATE UNIQUE INDEX uq_mh_receita__receita_bloco_id ON mh_receita (receita, bloco_id) WHERE excluido_em IS NULL;
CREATE INDEX ix_mh_receita__receita_ativa ON mh_receita (receita, ativa);
CREATE INDEX ix_mh_receita__bloco_id ON mh_receita (bloco_id);
CREATE INDEX ix_gatilho_evento__tipo_evento_ativo ON gatilho_evento (tipo_evento, ativo);
CREATE INDEX ix_gatilho_evento__modelo_processo_id ON gatilho_evento (modelo_processo_id);
CREATE INDEX ix_gatilho_evento__bloco_id ON gatilho_evento (bloco_id);
CREATE INDEX ix_rotina__ativa ON rotina (ativa);
CREATE INDEX ix_rotina__modelo_processo_id ON rotina (modelo_processo_id);
CREATE INDEX ix_rotina__modelo_etapa_id ON rotina (modelo_etapa_id);
CREATE INDEX ix_rotina__setor_id ON rotina (setor_id);
CREATE INDEX ix_rotina__bloco_id ON rotina (bloco_id);
CREATE UNIQUE INDEX uq_ocorrencia__rotina_id_periodo ON ocorrencia (rotina_id, periodo) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_ocorrencia__processo_id ON ocorrencia (processo_id) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;
CREATE UNIQUE INDEX uq_ocorrencia__etapa_id ON ocorrencia (etapa_id) WHERE excluido_em IS NULL AND etapa_id IS NOT NULL;
CREATE UNIQUE INDEX uq_ocorrencia__bloco_aplicado_id ON ocorrencia (bloco_aplicado_id) WHERE excluido_em IS NULL AND bloco_aplicado_id IS NOT NULL;
CREATE UNIQUE INDEX uq_ocorrencia__item_id ON ocorrencia (item_id) WHERE excluido_em IS NULL AND item_id IS NOT NULL;
CREATE INDEX ix_ocorrencia__rotina_id ON ocorrencia (rotina_id);
CREATE INDEX ix_ocorrencia__processo_id ON ocorrencia (processo_id);
CREATE INDEX ix_ocorrencia__etapa_id ON ocorrencia (etapa_id);
CREATE INDEX ix_ocorrencia__bloco_aplicado_id ON ocorrencia (bloco_aplicado_id);
CREATE INDEX ix_ocorrencia__item_id ON ocorrencia (item_id);
