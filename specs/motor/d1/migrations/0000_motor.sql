-- Gerado por motor/gerar_motor.py a partir de modelo_motor.py. Não editar à mão.
-- Esquema de teste (SQLite, o motor do D1).

PRAGMA foreign_keys = ON;

-- Quem faz alguma coisa no sistema: uma pessoa, o agente, o próprio sistema ou alguém de fora.
CREATE TABLE ator (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('pessoa', 'agente', 'sistema', 'externo')),
  nome TEXT NOT NULL,
  email TEXT,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  representa_entidade TEXT,
  representa_id TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ator__externo_diz_quem_representa_e_so_ele CHECK ((tipo = 'externo') = (representa_id IS NOT NULL)),
  CONSTRAINT ck_ator__representa_tem_tabela_e_registro_juntos CHECK ((representa_entidade IS NULL) = (representa_id IS NULL))
);

-- Cada chave que dá acesso à API: a do agente, a do programa do computador, o login de alguém de fora e o link de um registro.
CREATE TABLE credencial_acesso (
  id TEXT PRIMARY KEY,
  ator_id TEXT REFERENCES ator(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('token_mcp', 'token_programa', 'login_externo', 'link_registro')),
  segredo_hash TEXT NOT NULL,
  escopo TEXT CHECK (json_valid(escopo)),
  alvo_entidade TEXT,
  alvo_id TEXT,
  validade TEXT,
  revogada_em TEXT,
  ultimo_uso_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_credencial_acesso__link_de_registro_aponta_para_um_ea021c CHECK (tipo <> 'link_registro' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)),
  CONSTRAINT ck_credencial_acesso__os_outros_tipos_tem_dono CHECK (tipo = 'link_registro' OR ator_id IS NOT NULL)
);

-- O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois. Gravado junto com a mudança, no mesmo lote.
CREATE TABLE evento_historico (
  id TEXT PRIMARY KEY,
  momento TEXT NOT NULL,
  ator_id TEXT NOT NULL REFERENCES ator(id),
  origem TEXT NOT NULL CHECK (origem IN ('ui', 'mcp', 'cron', 'evento', 'programa', 'externo')),
  entidade TEXT NOT NULL,
  entidade_id TEXT NOT NULL,
  acao TEXT NOT NULL CHECK (acao IN ('criar', 'alterar', 'excluir')),
  antes TEXT CHECK (json_valid(antes)),
  depois TEXT CHECK (json_valid(depois)),
  diferenca TEXT CHECK (json_valid(diferenca)),
  sugestao_id TEXT REFERENCES sugestao(id),
  execucao_id TEXT REFERENCES execucao(id),
  correlacao TEXT
);

-- Um fato que outras partes precisam ouvir: o agente, gatilhos, lembretes. Numerados em ordem: quem ouve lê a partir do número que já viu.
CREATE TABLE evento_sistema (
  id TEXT PRIMARY KEY,
  ordem INTEGER NOT NULL,
  tipo TEXT NOT NULL,
  entidade TEXT NOT NULL,
  entidade_id TEXT NOT NULL,
  dados TEXT CHECK (json_valid(dados)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- Cada opção configurável, com valor padrão. As mudanças ficam no histórico.
CREATE TABLE configuracao (
  id TEXT PRIMARY KEY,
  grupo TEXT NOT NULL,
  chave TEXT NOT NULL,
  valor TEXT NOT NULL CHECK (json_valid(valor)),
  valor_padrao TEXT NOT NULL CHECK (json_valid(valor_padrao)),
  descricao TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Um conjunto de mudanças que espera a sua decisão, item a item. Vem do agente, de um processo ou de você, inclusive como JSON preparado por uma IA.
CREATE TABLE sugestao (
  id TEXT PRIMARY KEY,
  autor_id TEXT NOT NULL REFERENCES ator(id),
  origem TEXT NOT NULL CHECK (origem IN ('agente', 'processo', 'usuario')),
  titulo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente', 'aprovado', 'parcialmente_aprovado', 'rejeitado')),
  decidida_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_sugestao__decidida_tem_data CHECK (estado = 'pendente' OR decidida_em IS NOT NULL)
);

-- Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.
CREATE TABLE item_sugestao (
  id TEXT PRIMARY KEY,
  sugestao_id TEXT NOT NULL REFERENCES sugestao(id),
  ordem INTEGER NOT NULL,
  operacao TEXT NOT NULL CHECK (json_valid(operacao)),
  estado TEXT NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente', 'aprovado', 'editado', 'rejeitado', 'aplicado')),
  registro_resultante_entidade TEXT,
  registro_resultante_id TEXT,
  decidido_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_item_sugestao__aplicado_diz_o_registro CHECK (estado <> 'aplicado' OR registro_resultante_id IS NOT NULL)
);

-- Uma regra fixa de aviso, avaliada pelo Cron.
CREATE TABLE regra_lembrete (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('antes_do_prazo', 'antes_do_campo_data', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')),
  parametros TEXT NOT NULL CHECK (json_valid(parametros)),
  canais TEXT CHECK (json_valid(canais)),
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.
CREATE TABLE notificacao (
  id TEXT PRIMARY KEY,
  regra_id TEXT NOT NULL REFERENCES regra_lembrete(id),
  entidade TEXT,
  entidade_id TEXT,
  canal TEXT NOT NULL,
  chave_unica TEXT NOT NULL,
  resumo TEXT NOT NULL,
  enviada_em TEXT,
  situacao_envio TEXT NOT NULL DEFAULT 'pendente' CHECK (situacao_envio IN ('pendente', 'enviada', 'falhou')),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_notificacao__enviada_tem_data CHECK (situacao_envio <> 'enviada' OR enviada_em IS NOT NULL)
);

-- Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum.
CREATE TABLE setor (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Pasta com SKILL.md no repositório, cadastrada no sistema.
CREATE TABLE skill (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  caminho_repositorio TEXT NOT NULL,
  conteudo_publicado TEXT,
  versao_commit TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Uma etapa guardada na biblioteca, para usar em mais de um processo. Opcional: a etapa também pode existir só dentro do processo.
CREATE TABLE modelo_etapa (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  situacao TEXT NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Uma versão da etapa da biblioteca, guardada sem mudar.
CREATE TABLE versao_modelo_etapa (
  id TEXT PRIMARY KEY,
  numero INTEGER NOT NULL,
  publicada_em TEXT NOT NULL,
  nota_mudanca TEXT,
  modelo_id TEXT NOT NULL REFERENCES modelo_etapa(id),
  definicao TEXT NOT NULL CHECK (json_valid(definicao)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- A identidade de um molde de processo.
CREATE TABLE modelo_processo (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  situacao TEXT NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual INTEGER NOT NULL DEFAULT 1,
  setor_id TEXT REFERENCES setor(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Uma versão do processo, guardada sem mudar. O processo em uso fica na versão com que nasceu.
CREATE TABLE versao_modelo_processo (
  id TEXT PRIMARY KEY,
  modelo_id TEXT NOT NULL REFERENCES modelo_processo(id),
  numero INTEGER NOT NULL,
  publicada_em TEXT NOT NULL,
  nota_mudanca TEXT,
  definicao TEXT NOT NULL CHECK (json_valid(definicao)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- Cópia de consulta das etapas de cada versão, uma linha por etapa ou ponto. Serve para saber que processos usam uma etapa da biblioteca.
CREATE TABLE versao_processo_sequencia (
  versao_modelo_processo_id TEXT NOT NULL REFERENCES versao_modelo_processo(id),
  ordem INTEGER NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('etapa', 'ponto')),
  apelido TEXT NOT NULL,
  modelo_etapa_id TEXT REFERENCES modelo_etapa(id),
  PRIMARY KEY (versao_modelo_processo_id, ordem),
  CONSTRAINT ck_versao_processo_sequencia__ponto_nao_vem_da_biblio_66d7cc CHECK (tipo = 'etapa' OR modelo_etapa_id IS NULL)
);

-- O mapa que liga processos. O conteúdo fica nas versões.
CREATE TABLE bloco (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  setor_id TEXT REFERENCES setor(id),
  situacao TEXT NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Uma versão do bloco, guardada sem mudar.
CREATE TABLE versao_bloco (
  id TEXT PRIMARY KEY,
  bloco_id TEXT NOT NULL REFERENCES bloco(id),
  numero INTEGER NOT NULL,
  definicao TEXT NOT NULL CHECK (json_valid(definicao)),
  publicada_em TEXT NOT NULL,
  nota_mudanca TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- Um trabalho pronto que a etapa chama com parâmetros. Pode ser consulta, código, serviço ou IA.
CREATE TABLE funcao (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  faz TEXT NOT NULL,
  situacao TEXT NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual INTEGER,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Uma versão da função, com o resultado dos testes. Só a aprovada pode ser usada.
CREATE TABLE versao_funcao (
  id TEXT PRIMARY KEY,
  funcao_id TEXT NOT NULL REFERENCES funcao(id),
  numero INTEGER NOT NULL,
  definicao TEXT NOT NULL CHECK (json_valid(definicao)),
  estado TEXT NOT NULL DEFAULT 'rascunho' CHECK (estado IN ('rascunho', 'testada', 'aprovada', 'a_conferir')),
  teste TEXT CHECK (json_valid(teste)),
  testada_em TEXT,
  aprovada_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_versao_funcao__aprovada_foi_testada_antes CHECK (estado <> 'aprovada' OR (testada_em IS NOT NULL AND aprovada_em IS NOT NULL))
);

-- Que peça usa que peça. É o que responde: se eu desligar este esquema ou esta conexão, o que para?
CREATE TABLE uso_peca (
  dona_entidade TEXT NOT NULL CHECK (dona_entidade IN ('versao_modelo_etapa', 'versao_modelo_processo', 'versao_bloco', 'versao_funcao')),
  dona_id TEXT NOT NULL,
  onde TEXT NOT NULL,
  peca TEXT NOT NULL CHECK (peca IN ('etapa', 'processo', 'funcao', 'tabela', 'conexao', 'skill')),
  peca_nome TEXT NOT NULL,
  acao TEXT NOT NULL DEFAULT '',
  opcional INTEGER NOT NULL DEFAULT 0 CHECK (opcional IN (0, 1)),
  PRIMARY KEY (dona_entidade, dona_id, onde, peca, peca_nome, acao)
);

-- Um acesso da empresa a um serviço de fora, ou a um agente de IA. A senha fica no cofre; aqui, só o nome dela.
CREATE TABLE conexao (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('arquivos', 'rag', 'mcp', 'api', 'modelo', 'aviso')),
  servico TEXT NOT NULL,
  nome_segredo TEXT,
  ligada INTEGER NOT NULL DEFAULT 1 CHECK (ligada IN (0, 1)),
  estado TEXT NOT NULL DEFAULT 'nao_testada' CHECK (estado IN ('nao_testada', 'funcionando', 'com_problema')),
  testada_em TEXT,
  problema TEXT,
  se_cair TEXT NOT NULL DEFAULT 'esperar' CHECK (se_cair IN ('esperar', 'trocar', 'passar_para_pessoa')),
  reserva_id TEXT REFERENCES conexao(id),
  sem_limite_ate TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_conexao__trocar_diz_por_qual CHECK (se_cair <> 'trocar' OR reserva_id IS NOT NULL),
  CONSTRAINT ck_conexao__problema_tem_motivo CHECK (estado <> 'com_problema' OR problema IS NOT NULL),
  CONSTRAINT ck_conexao__a_reserva_e_outra CHECK (reserva_id IS NULL OR reserva_id <> id)
);

-- O que cada conexão sabe fazer. Uma ação nova começa bloqueada.
CREATE TABLE acao_conexao (
  id TEXT PRIMARY KEY,
  conexao_id TEXT NOT NULL REFERENCES conexao(id),
  nome TEXT NOT NULL,
  efeito TEXT NOT NULL CHECK (efeito IN ('le', 'altera', 'sensivel')),
  liberada INTEGER NOT NULL DEFAULT 0 CHECK (liberada IN (0, 1)),
  aceita_repeticao INTEGER NOT NULL DEFAULT 0 CHECK (aceita_repeticao IN (0, 1)),
  definicao TEXT CHECK (json_valid(definicao)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Cada pedido a um serviço de fora que muda algo, é sensível ou foi barrado. As leituras ficam só contadas na execução.
CREATE TABLE chamada (
  id TEXT PRIMARY KEY,
  execucao_id TEXT REFERENCES execucao(id),
  etapa_id TEXT NOT NULL REFERENCES etapa(id),
  acao_id TEXT REFERENCES acao_conexao(id),
  pedido TEXT NOT NULL,
  chave_repeticao TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('barrada', 'esperando_voce', 'enviada', 'feita', 'falhou', 'incerta')),
  motivo TEXT,
  resposta TEXT CHECK (json_valid(resposta)),
  autorizada_por_id TEXT REFERENCES ator(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_chamada__barrada_falha_e_incerta_tem_motivo CHECK (estado NOT IN ('barrada', 'falhou', 'incerta') OR motivo IS NOT NULL)
);

-- Os esquemas que existem nesta empresa e se estão ligados.
CREATE TABLE esquema_instalado (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('essencial', 'livre')),
  versao INTEGER NOT NULL DEFAULT 1,
  ligado INTEGER NOT NULL DEFAULT 1 CHECK (ligado IN (0, 1)),
  depende TEXT CHECK (json_valid(depende)),
  visoes TEXT CHECK (json_valid(visoes)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Cada tabela criada por um esquema.
CREATE TABLE definicao_tabela (
  id TEXT PRIMARY KEY,
  esquema_id TEXT NOT NULL REFERENCES esquema_instalado(id),
  nome TEXT NOT NULL,
  rotulo TEXT NOT NULL,
  regras TEXT CHECK (json_valid(regras)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Cada campo de cada tabela de esquema.
CREATE TABLE definicao_campo (
  id TEXT PRIMARY KEY,
  tabela_id TEXT NOT NULL REFERENCES definicao_tabela(id),
  nome TEXT NOT NULL,
  rotulo TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('texto', 'texto_longo', 'inteiro', 'decimal', 'dinheiro', 'sim_nao', 'data', 'data_hora', 'opcao', 'lista', 'link', 'arquivo', 'referencia', 'registro', 'json')),
  opcoes TEXT CHECK (json_valid(opcoes)),
  lista TEXT,
  ajuda TEXT,
  aponta_para TEXT,
  obrigatorio INTEGER NOT NULL DEFAULT 0 CHECK (obrigatorio IN (0, 1)),
  sigiloso INTEGER NOT NULL DEFAULT 0 CHECK (sigiloso IN (0, 1)),
  escondido INTEGER NOT NULL DEFAULT 0 CHECK (escondido IN (0, 1)),
  so_se_existir INTEGER NOT NULL DEFAULT 0 CHECK (so_se_existir IN (0, 1)),
  criado INTEGER NOT NULL DEFAULT 1 CHECK (criado IN (0, 1)),
  ordem INTEGER NOT NULL,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_definicao_campo__opcao_tem_as_opcoes CHECK (tipo <> 'opcao' OR opcoes IS NOT NULL),
  CONSTRAINT ck_definicao_campo__referencia_diz_a_tabela CHECK ((tipo = 'referencia') = (aponta_para IS NOT NULL))
);

-- De que pacote veio cada peça e em que versão.
CREATE TABLE peca_instalada (
  id TEXT PRIMARY KEY,
  pacote TEXT NOT NULL,
  pacote_versao TEXT NOT NULL,
  peca TEXT NOT NULL CHECK (peca IN ('etapa', 'processo', 'bloco', 'funcao', 'conexao', 'esquema')),
  peca_nome TEXT NOT NULL,
  versao INTEGER NOT NULL,
  original TEXT NOT NULL CHECK (json_valid(original)),
  pendente TEXT CHECK (json_valid(pendente)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Um bloco em uso, com tudo o que recebeu. O mapa e a versão de cada processo ficam congelados.
CREATE TABLE bloco_aplicado (
  id TEXT PRIMARY KEY,
  versao_bloco_id TEXT NOT NULL REFERENCES versao_bloco(id),
  congelado TEXT NOT NULL CHECK (json_valid(congelado)),
  recebe TEXT CHECK (json_valid(recebe)),
  assunto_entidade TEXT,
  assunto_id TEXT,
  estado TEXT NOT NULL DEFAULT 'em_andamento' CHECK (estado IN ('em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa TEXT,
  parado_desde TEXT,
  origem TEXT NOT NULL DEFAULT 'manual' CHECK (origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco', 'centralizador')),
  gatilho_id TEXT REFERENCES gatilho_evento(id),
  evento_origem_id TEXT REFERENCES evento_sistema(id),
  concluido_em TEXT,
  item_id TEXT REFERENCES mh_item(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_bloco_aplicado__dispensado_tem_motivo CHECK (estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_bloco_aplicado__concluido_tem_data CHECK (estado <> 'concluido' OR concluido_em IS NOT NULL),
  CONSTRAINT ck_bloco_aplicado__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_bloco_aplicado__gatilho_diz_qual_evento CHECK (origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
  CONSTRAINT ck_bloco_aplicado__o_centralizador_diz_o_item CHECK ((origem = 'centralizador') = (item_id IS NOT NULL))
);

-- A cópia de uma versão de um processo, em uso. Pode rodar sozinha ou dentro de um bloco, e nem sempre é sobre um registro da empresa.
CREATE TABLE processo_aplicado (
  id TEXT PRIMARY KEY,
  versao_modelo_id TEXT NOT NULL REFERENCES versao_modelo_processo(id),
  congelado TEXT NOT NULL CHECK (json_valid(congelado)),
  setor_id TEXT REFERENCES setor(id),
  recebe TEXT CHECK (json_valid(recebe)),
  estado TEXT NOT NULL DEFAULT 'planejado' CHECK (estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa TEXT,
  ancora TEXT NOT NULL CHECK (ancora IN ('inicio', 'entrega', 'nenhuma')),
  origem_ancora TEXT CHECK (origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'bloco')),
  direcao TEXT CHECK (direcao IN ('para_frente', 'para_tras')),
  tipo_prazo TEXT NOT NULL CHECK (tipo_prazo IN ('rigido', 'flexivel')),
  data_ancora TEXT,
  inicio TEXT,
  prazo_final TEXT,
  prioridade INTEGER,
  data_meta TEXT,
  origem TEXT NOT NULL DEFAULT 'manual' CHECK (origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_etapa', 'sugestao', 'bloco')),
  gatilho_id TEXT REFERENCES gatilho_evento(id),
  evento_origem_id TEXT REFERENCES evento_sistema(id),
  etapa_origem_id TEXT REFERENCES etapa(id),
  registro_origem_entidade TEXT,
  registro_origem_id TEXT,
  assunto_entidade TEXT,
  assunto_id TEXT,
  bloco_aplicado_id TEXT REFERENCES bloco_aplicado(id),
  lugar TEXT,
  ramo TEXT,
  resultado TEXT,
  iniciado_em TEXT,
  concluido_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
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
  id TEXT PRIMARY KEY,
  bloco_aplicado_id TEXT NOT NULL REFERENCES bloco_aplicado(id),
  ligacao TEXT NOT NULL,
  de_processo_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  para_lugar TEXT NOT NULL,
  ramo TEXT NOT NULL,
  item INTEGER NOT NULL DEFAULT 0,
  estado TEXT NOT NULL CHECK (estado IN ('esperando_data', 'esperando_outros', 'cumprida', 'descartada')),
  comeca_em TEXT,
  passa TEXT CHECK (json_valid(passa)),
  processo_criado_id TEXT REFERENCES processo_aplicado(id),
  motivo TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ligacao_aplicada__cumprida_ou_descartada_com_motivo CHECK (estado <> 'descartada' OR motivo IS NOT NULL)
);

-- Uma etapa em uso, dentro de um processo ou avulsa.
CREATE TABLE etapa (
  id TEXT PRIMARY KEY,
  processo_id TEXT REFERENCES processo_aplicado(id),
  registro_origem_entidade TEXT,
  registro_origem_id TEXT,
  setor_id TEXT REFERENCES setor(id),
  versao_modelo_id TEXT REFERENCES versao_modelo_etapa(id),
  apelido TEXT,
  posicao INTEGER,
  estado TEXT NOT NULL DEFAULT 'bloqueada' CHECK (estado IN ('bloqueada', 'pronta', 'esperando', 'em_andamento', 'concluida', 'dispensada')),
  prazo TEXT,
  inicio_previsto TEXT,
  prioridade INTEGER,
  responsavel_id TEXT REFERENCES ator(id),
  estimativa INTEGER,
  recebido TEXT CHECK (json_valid(recebido)),
  entregue TEXT CHECK (json_valid(entregue)),
  reservada_por_id TEXT REFERENCES ator(id),
  reservada_ate TEXT,
  usa_skills INTEGER NOT NULL DEFAULT 1 CHECK (usa_skills IN (0, 1)),
  contexto TEXT CHECK (json_valid(contexto)),
  motivo_falha TEXT,
  motivo_reabertura TEXT,
  motivo_dispensa TEXT,
  nome TEXT NOT NULL,
  quem TEXT NOT NULL CHECK (quem IN ('pessoa', 'agente', 'funcao')),
  assunto_entidade TEXT,
  assunto_id TEXT,
  modelos TEXT CHECK (json_valid(modelos)),
  espera_por TEXT CHECK (espera_por IN ('entrada', 'conexao', 'esquema_desligado', 'limite_de_uso', 'computador', 'autorizacao', 'bloco', 'data', 'context')),
  espera_detalhe TEXT,
  espera_ate TEXT,
  tentativas INTEGER NOT NULL DEFAULT 1,
  tentativas_usadas INTEGER NOT NULL DEFAULT 0,
  rodada INTEGER NOT NULL DEFAULT 1,
  concluida_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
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
  id TEXT PRIMARY KEY,
  processo_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  nome TEXT NOT NULL,
  apelido TEXT NOT NULL,
  posicao INTEGER NOT NULL,
  estado TEXT NOT NULL DEFAULT 'inativo' CHECK (estado IN ('inativo', 'aguardando_validacao', 'aprovado', 'reprovado', 'liberado_forcado', 'parado')),
  foco TEXT CHECK (json_valid(foco)),
  prazo_validacao TEXT,
  tentativas INTEGER NOT NULL DEFAULT 0,
  motivo_reprovacao TEXT,
  acompanhamento_testes TEXT CHECK (json_valid(acompanhamento_testes)),
  preparo TEXT CHECK (json_valid(preparo)),
  preparado_em TEXT,
  liberado_por_id TEXT REFERENCES ator(id),
  liberado_em TEXT,
  recebido TEXT CHECK (json_valid(recebido)),
  entregue TEXT CHECK (json_valid(entregue)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ponto_ancoragem__liberado_diz_quem_e_quando CHECK (estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)),
  CONSTRAINT ck_ponto_ancoragem__tentativas_nao_negativas CHECK (tentativas >= 0),
  CONSTRAINT ck_ponto_ancoragem__preparo_tem_a_data CHECK ((preparo IS NULL) = (preparado_em IS NULL))
);

-- Cada conferência dentro do ponto.
CREATE TABLE item_validacao (
  id TEXT PRIMARY KEY,
  ponto_id TEXT NOT NULL REFERENCES ponto_ancoragem(id),
  texto TEXT NOT NULL,
  origem TEXT NOT NULL DEFAULT 'usuario' CHECK (origem IN ('usuario', 'externo')),
  cumprido INTEGER CHECK (cumprido IN (0, 1)),
  decidido_por_id TEXT REFERENCES ator(id),
  decidido_em TEXT,
  comentario TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_item_validacao__decidido_diz_quem_e_quando CHECK (cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL))
);

-- Cada vez que um hook de um ponto roda.
CREATE TABLE resultado_teste (
  id TEXT PRIMARY KEY,
  ponto_id TEXT NOT NULL REFERENCES ponto_ancoragem(id),
  hook TEXT NOT NULL,
  tentativa INTEGER NOT NULL,
  passou INTEGER NOT NULL CHECK (passou IN (0, 1)),
  motivo TEXT,
  etapas_devolvidas TEXT NOT NULL CHECK (json_valid(etapas_devolvidas)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  CONSTRAINT ck_resultado_teste__falha_tem_motivo CHECK (passou OR motivo IS NOT NULL)
);

-- Um período de trabalho do agente na fila.
CREATE TABLE sessao_agente (
  id TEXT PRIMARY KEY,
  ator_id TEXT NOT NULL REFERENCES ator(id),
  ferramenta TEXT NOT NULL,
  acionada_por TEXT NOT NULL CHECK (acionada_por IN ('aviso', 'mensagem', 'botao', 'rotina')),
  inicio TEXT NOT NULL,
  fim TEXT,
  etapas_feitas INTEGER NOT NULL DEFAULT 0,
  motivo_parada TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Cada vez que alguém trabalha numa etapa: você, o agente ou uma função.
CREATE TABLE execucao (
  id TEXT PRIMARY KEY,
  etapa_id TEXT NOT NULL REFERENCES etapa(id),
  ator_id TEXT NOT NULL REFERENCES ator(id),
  sessao_id TEXT REFERENCES sessao_agente(id),
  inicio TEXT NOT NULL,
  fim TEXT,
  resultado TEXT CHECK (resultado IN ('entregue', 'falhou', 'interrompida')),
  recebido TEXT CHECK (json_valid(recebido)),
  entregue TEXT CHECK (json_valid(entregue)),
  ferramenta TEXT,
  modelo TEXT,
  consumo TEXT CHECK (json_valid(consumo)),
  ferramenta_e_prompt TEXT CHECK (json_valid(ferramenta_e_prompt)),
  motivo_falha TEXT,
  rodada INTEGER NOT NULL DEFAULT 1,
  no_lugar_de TEXT,
  motivo_troca TEXT,
  chamadas TEXT CHECK (json_valid(chamadas)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_execucao__terminada_tem_fim CHECK (resultado IS NULL OR fim IS NOT NULL),
  CONSTRAINT ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta CHECK (sessao_id IS NULL OR ferramenta IS NOT NULL),
  CONSTRAINT ck_execucao__falha_tem_motivo CHECK (resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL),
  CONSTRAINT ck_execucao__troca_tem_motivo CHECK ((no_lugar_de IS NULL) = (motivo_troca IS NULL))
);

-- Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.
CREATE TABLE ajuste (
  id TEXT PRIMARY KEY,
  processo_id TEXT REFERENCES processo_aplicado(id),
  operacao TEXT NOT NULL CHECK (operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_quem', 'alterar_modelo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_tentativas', 'alterar_parametro', 'seguir_ligacao', 'descartar_ligacao')),
  alvo TEXT NOT NULL,
  valor TEXT CHECK (json_valid(valor)),
  justificativa TEXT NOT NULL,
  por_onde TEXT NOT NULL CHECK (por_onde IN ('editor', 'texto', 'json', 'sugestao')),
  bloco_aplicado_id TEXT REFERENCES bloco_aplicado(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  CONSTRAINT ck_ajuste__um_processo_ou_um_bloco CHECK ((processo_id IS NULL) <> (bloco_aplicado_id IS NULL))
);

-- Cada versão de uma peça. Uma peça com 8 imagens é uma versão só.
CREATE TABLE entrega (
  id TEXT PRIMARY KEY,
  processo_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  bloco_aplicado_id TEXT REFERENCES bloco_aplicado(id),
  ramo TEXT,
  peca TEXT NOT NULL,
  versao INTEGER NOT NULL,
  itens TEXT NOT NULL CHECK (json_valid(itens)),
  situacao TEXT NOT NULL DEFAULT 'pronta' CHECK (situacao IN ('pronta', 'aprovada', 'mudanca_pedida', 'substituida')),
  anterior_id TEXT REFERENCES entrega(id),
  veio_de TEXT CHECK (json_valid(veio_de)),
  decidida_por_processo_id TEXT REFERENCES processo_aplicado(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_entrega__a_primeira_nao_tem_anterior_as_outras_tem CHECK ((versao = 1) = (anterior_id IS NULL)),
  CONSTRAINT ck_entrega__decidida_diz_por_qual_processo CHECK (situacao NOT IN ('aprovada', 'mudanca_pedida') OR decidida_por_processo_id IS NOT NULL),
  CONSTRAINT ck_entrega__versao_comeca_em_1 CHECK (versao >= 1)
);

-- Um arquivo que mora no serviço de arquivos. O sistema guarda só o endereço e a marca de conferência.
CREATE TABLE arquivo (
  id TEXT PRIMARY KEY,
  conexao_id TEXT NOT NULL REFERENCES conexao(id),
  id_externo TEXT NOT NULL,
  nome TEXT NOT NULL,
  tipo_conteudo TEXT,
  tamanho INTEGER,
  marca TEXT,
  conferido_em TEXT,
  etapa_id TEXT REFERENCES etapa(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- O que passa de um processo para outro que não é vizinho. Vale só enquanto o bloco anda.
CREATE TABLE informacao_compartilhada (
  id TEXT PRIMARY KEY,
  bloco_aplicado_id TEXT NOT NULL REFERENCES bloco_aplicado(id),
  ramo TEXT NOT NULL,
  chave TEXT NOT NULL,
  valor TEXT NOT NULL CHECK (json_valid(valor)),
  gravada_por_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Uma correção sua que virou regra, depois que você aprovou.
CREATE TABLE aprendizado (
  id TEXT PRIMARY KEY,
  texto TEXT NOT NULL,
  vale_em TEXT NOT NULL CHECK (vale_em IN ('etapa', 'processo', 'setor', 'tudo')),
  vale_nome TEXT,
  assunto_entidade TEXT,
  assunto_id TEXT,
  estado TEXT NOT NULL DEFAULT 'proposto' CHECK (estado IN ('proposto', 'ativo', 'desligado', 'recusado')),
  ponto_id TEXT REFERENCES ponto_ancoragem(id),
  decidido_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_aprendizado__fora_do_geral_diz_onde_vale CHECK ((vale_em = 'tudo') = (vale_nome IS NULL)),
  CONSTRAINT ck_aprendizado__decidido_tem_data CHECK (estado = 'proposto' OR decidido_em IS NOT NULL),
  CONSTRAINT ck_aprendizado__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada parte do context que a empresa define, com o processo dono: só ele grava essa parte, sempre depois de um ponto aprovado.
CREATE TABLE mh_parte_context (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  modelo_processo_id TEXT NOT NULL REFERENCES modelo_processo(id),
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- O context do assunto, só a versão atual: uma linha por parte. É o que os processos leem.
CREATE TABLE mh_context (
  id TEXT PRIMARY KEY,
  chave TEXT NOT NULL,
  assunto_entidade TEXT,
  assunto_id TEXT,
  parte_id TEXT NOT NULL REFERENCES mh_parte_context(id),
  conteudo TEXT NOT NULL CHECK (json_valid(conteudo)),
  versao INTEGER NOT NULL DEFAULT 1,
  gravado_por_processo_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_mh_context__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_mh_context__versao_comeca_em_1 CHECK (versao >= 1)
);

-- O registro de alterações do context: só cresce. Cada linha traz o texto novo completo da parte, o porquê, de onde veio e quem aprovou. A versão de uma data sai daqui.
CREATE TABLE mh_context_registro (
  id TEXT PRIMARY KEY,
  chave TEXT NOT NULL,
  assunto_entidade TEXT,
  assunto_id TEXT,
  parte_id TEXT NOT NULL REFERENCES mh_parte_context(id),
  versao INTEGER NOT NULL,
  conteudo TEXT NOT NULL CHECK (json_valid(conteudo)),
  motivo TEXT NOT NULL,
  processo_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  ponto_id TEXT NOT NULL REFERENCES ponto_ancoragem(id),
  aprovado_por_id TEXT NOT NULL REFERENCES ator(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  CONSTRAINT ck_mh_context_registro__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL)),
  CONSTRAINT ck_mh_context_registro__versao_comeca_em_1 CHECK (versao >= 1)
);

-- O centralizador de um assunto: um por assunto. Junta os itens de trabalho, os fatos gravados e o fechamento.
CREATE TABLE mh_centralizador (
  id TEXT PRIMARY KEY,
  chave TEXT NOT NULL,
  assunto_entidade TEXT,
  assunto_id TEXT,
  nome TEXT NOT NULL,
  de_fora INTEGER NOT NULL DEFAULT 0 CHECK (de_fora IN (0, 1)),
  fechado_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_mh_centralizador__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada item de trabalho de um assunto: que bloco, em que situação, o que recebeu, o que entregou e os prazos. É a tabela de estado do centralizador e o painel.
CREATE TABLE mh_item (
  id TEXT PRIMARY KEY,
  centralizador_id TEXT NOT NULL REFERENCES mh_centralizador(id),
  bloco_id TEXT NOT NULL REFERENCES bloco(id),
  chave TEXT NOT NULL DEFAULT '',
  pedido_entidade TEXT,
  pedido_id TEXT,
  periodo TEXT,
  chave_unica TEXT NOT NULL,
  situacao TEXT NOT NULL DEFAULT 'aguardando' CHECK (situacao IN ('aguardando', 'liberado', 'em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa TEXT,
  origem TEXT NOT NULL CHECK (origem IN ('receita', 'bloco', 'pessoa', 'outro_assunto', 'rotina')),
  receita TEXT,
  recebe TEXT CHECK (json_valid(recebe)),
  entregue TEXT CHECK (json_valid(entregue)),
  prazo_final TEXT,
  prazo_calculado TEXT,
  prioridade INTEGER,
  item_pai_id TEXT REFERENCES mh_item(id),
  devolve TEXT,
  bloco_aplicado_id TEXT REFERENCES bloco_aplicado(id),
  iniciado_em TEXT,
  concluido_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_mh_item__dispensado_tem_motivo CHECK (situacao <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_mh_item__em_andamento_ou_concluido_tem_o_bloco CHECK (situacao NOT IN ('em_andamento', 'concluido') OR (bloco_aplicado_id IS NOT NULL AND iniciado_em IS NOT NULL)),
  CONSTRAINT ck_mh_item__concluido_tem_data CHECK (situacao <> 'concluido' OR concluido_em IS NOT NULL),
  CONSTRAINT ck_mh_item__receita_diz_qual CHECK (origem <> 'receita' OR receita IS NOT NULL),
  CONSTRAINT ck_mh_item__devolve_so_quem_tem_pai CHECK (devolve IS NULL OR item_pai_id IS NOT NULL),
  CONSTRAINT ck_mh_item__pedido_com_tabela_e_registro_juntos CHECK ((pedido_entidade IS NULL) = (pedido_id IS NULL))
);

-- Cada fato do assunto (a marca, nas conversas): o que um bloco gravou ao terminar, como identidade aprovada. As regras precisa de e começa quando leem os fatos. Valem para todos os pedidos do assunto; com item, o fato vale só para aquele item.
CREATE TABLE mh_fato (
  id TEXT PRIMARY KEY,
  chave TEXT NOT NULL,
  centralizador_id TEXT NOT NULL REFERENCES mh_centralizador(id),
  item_id TEXT REFERENCES mh_item(id),
  periodo TEXT,
  nome TEXT NOT NULL,
  valor TEXT CHECK (json_valid(valor)),
  gravado_por_item_id TEXT REFERENCES mh_item(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- A receita de cada serviço: uma linha por bloco. Ao aplicar a receita num pedido, o motor grava os itens que ainda faltam; o bloco cujo fato o assunto já tem fica como já atendido, a não ser que o pedido peça para refazer. Num serviço que se repete, os blocos por período nascem de novo a cada período. Serviço novo é receita nova.
CREATE TABLE mh_receita (
  id TEXT PRIMARY KEY,
  receita TEXT NOT NULL,
  bloco_id TEXT NOT NULL REFERENCES bloco(id),
  por_periodo INTEGER NOT NULL DEFAULT 0 CHECK (por_periodo IN (0, 1)),
  prazo TEXT CHECK (json_valid(prazo)),
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- A regra: quando acontecer tal coisa, comece tal processo ou bloco.
CREATE TABLE gatilho_evento (
  id TEXT PRIMARY KEY,
  tipo_evento TEXT NOT NULL,
  filtro TEXT CHECK (json_valid(filtro)),
  modelo_processo_id TEXT REFERENCES modelo_processo(id),
  preenchimento TEXT NOT NULL CHECK (json_valid(preenchimento)),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  bloco_id TEXT REFERENCES bloco(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_gatilho_evento__um_processo_ou_um_bloco CHECK ((modelo_processo_id IS NULL) <> (bloco_id IS NULL))
);

-- O trabalho que se repete.
CREATE TABLE rotina (
  id TEXT PRIMARY KEY,
  modelo_processo_id TEXT REFERENCES modelo_processo(id),
  modelo_etapa_id TEXT REFERENCES modelo_etapa(id),
  setor_id TEXT REFERENCES setor(id),
  recebe TEXT CHECK (json_valid(recebe)),
  recorrencia TEXT NOT NULL CHECK (json_valid(recorrencia)),
  inicio TEXT NOT NULL,
  fim TEXT,
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  bloco_id TEXT REFERENCES bloco(id),
  assunto_entidade TEXT,
  assunto_id TEXT,
  pelo_centralizador INTEGER NOT NULL DEFAULT 0 CHECK (pelo_centralizador IN (0, 1)),
  receita TEXT,
  pedido_entidade TEXT,
  pedido_id TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_rotina__pelo_centralizador_so_com_bloco_ou_receita CHECK (pelo_centralizador = 0 OR bloco_id IS NOT NULL OR receita IS NOT NULL),
  CONSTRAINT ck_rotina__receita_vai_pelo_centralizador CHECK (receita IS NULL OR pelo_centralizador = 1),
  CONSTRAINT ck_rotina__pedido_com_tabela_e_registro_juntos CHECK ((pedido_entidade IS NULL) = (pedido_id IS NULL)),
  CONSTRAINT ck_rotina__exatamente_um_processo_etapa_bloco_ou_receita CHECK ((CASE WHEN modelo_processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN modelo_etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN receita IS NOT NULL THEN 1 ELSE 0 END) = 1),
  CONSTRAINT ck_rotina__assunto_com_tabela_e_registro_juntos CHECK ((assunto_entidade IS NULL) = (assunto_id IS NULL))
);

-- Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.
CREATE TABLE ocorrencia (
  id TEXT PRIMARY KEY,
  rotina_id TEXT NOT NULL REFERENCES rotina(id),
  periodo TEXT NOT NULL,
  processo_id TEXT REFERENCES processo_aplicado(id),
  etapa_id TEXT REFERENCES etapa(id),
  bloco_aplicado_id TEXT REFERENCES bloco_aplicado(id),
  item_id TEXT REFERENCES mh_item(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ocorrencia__exatamente_um_processo_etapa_bloco_ou_item CHECK ((CASE WHEN processo_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN etapa_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN bloco_aplicado_id IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN item_id IS NOT NULL THEN 1 ELSE 0 END) = 1)
);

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
