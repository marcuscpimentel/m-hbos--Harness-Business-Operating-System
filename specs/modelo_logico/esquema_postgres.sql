-- Gerado por modelo_logico/gerar_modelo_logico.py a partir de modelo_logico.py. Não editar à mão.
-- Esquema Postgres (prova de que o banco é trocável, D-036). O modelo físico definitivo é a etapa 3.

-- Ator: Quem faz alguma coisa no sistema: você, o Claude, o próprio sistema ou um cliente na Área do cliente.
CREATE TABLE ator (
  id uuid PRIMARY KEY,
  tipo text NOT NULL CHECK (tipo IN ('pessoa', 'agente', 'sistema', 'cliente_externo')),
  nome varchar(300) NOT NULL,
  email varchar(300),
  contato_id uuid,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ator__cliente_externo_aponta_para_o_cliente_e_so_ele CHECK ((tipo = 'cliente_externo') = (contato_id IS NOT NULL))
);

-- Credencial de acesso: Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta.
CREATE TABLE credencial_acesso (
  id uuid PRIMARY KEY,
  ator_id uuid,
  tipo text NOT NULL CHECK (tipo IN ('token_mcp', 'token_canal', 'login_cliente', 'link_proposta')),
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
  CONSTRAINT ck_credencial_acesso__link_de_proposta_aponta_para_a__e85263 CHECK (tipo <> 'link_proposta' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)),
  CONSTRAINT ck_credencial_acesso__os_outros_tipos_tem_dono CHECK (tipo = 'link_proposta' OR ator_id IS NOT NULL)
);

-- Evento de histórico: O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote.
CREATE TABLE evento_historico (
  id uuid PRIMARY KEY,
  momento timestamptz NOT NULL,
  ator_id uuid NOT NULL,
  origem text NOT NULL CHECK (origem IN ('ui', 'mcp', 'cron', 'evento', 'reuniao', 'canal', 'portal')),
  entidade text NOT NULL,
  entidade_id uuid NOT NULL,
  acao text NOT NULL CHECK (acao IN ('criar', 'alterar', 'excluir')),
  antes jsonb,
  depois jsonb,
  diferenca jsonb,
  sugestao_id uuid,
  reuniao_id uuid,
  execucao_id uuid,
  correlacao varchar(300)
);

-- Evento do sistema: Um fato de negócio que outras partes precisam ouvir (canal do Claude, gatilhos, lembretes). Numerados em ordem: o canal lê "a partir do nº X".
CREATE TABLE evento_sistema (
  id uuid PRIMARY KEY,
  ordem integer NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
  entidade text NOT NULL,
  entidade_id uuid NOT NULL,
  dados jsonb,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- Configuração: Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025).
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

-- Definição de campo personalizado: Um campo extra criado por você, sem mudar o banco (BM-05).
CREATE TABLE definicao_campo_personalizado (
  id uuid PRIMARY KEY,
  aplica_a text NOT NULL CHECK (aplica_a IN ('contato', 'proposta', 'contrato')),
  chave varchar(300) NOT NULL,
  rotulo varchar(300) NOT NULL,
  tipo_valor text NOT NULL CHECK (tipo_valor IN ('texto', 'texto_longo', 'numero', 'dinheiro', 'data', 'booleano', 'lista', 'link')),
  opcoes jsonb,
  ordem integer NOT NULL DEFAULT 0,
  obrigatorio boolean NOT NULL DEFAULT false,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_definicao_campo_personalizado__lista_tem_opcoes CHECK (tipo_valor <> 'lista' OR opcoes IS NOT NULL)
);

-- Sugestão: Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do Claude, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14).
CREATE TABLE sugestao (
  id uuid PRIMARY KEY,
  autor_id uuid NOT NULL,
  origem text NOT NULL CHECK (origem IN ('claude', 'reuniao', 'usuario')),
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

-- Item da sugestão: Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.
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

-- Regra de lembrete: Uma regra fixa de aviso, avaliada pelo Cron (§10).
CREATE TABLE regra_lembrete (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('antes_do_prazo', 'antes_do_compromisso', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')),
  parametros jsonb NOT NULL,
  canal text NOT NULL DEFAULT 'telegram' CHECK (canal IN ('telegram', 'email')),
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Notificação: Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.
CREATE TABLE notificacao (
  id uuid PRIMARY KEY,
  regra_id uuid NOT NULL,
  entidade text,
  entidade_id uuid,
  canal text NOT NULL CHECK (canal IN ('telegram', 'email')),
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

-- Indicador do mês: Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês.
CREATE TABLE indicador_mensal (
  id uuid PRIMARY KEY,
  periodo varchar(10) NOT NULL,
  indicador text NOT NULL CHECK (indicador IN ('leads_novos', 'propostas_enviadas', 'negociacoes_ganhas', 'negociacoes_perdidas', 'valor_ganho_centavos', 'recebido_centavos', 'em_atraso_centavos', 'entregues', 'entregues_no_prazo', 'extras', 'tarefas_concluidas_voce', 'tarefas_concluidas_claude', 'falhas_claude')),
  recorte text NOT NULL DEFAULT 'total' CHECK (recorte IN ('total', 'funil', 'servico', 'contato')),
  recorte_id uuid,
  rotulo varchar(300),
  valor integer NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_indicador_mensal__total_nao_tem_recorte CHECK ((recorte = 'total') = (recorte_id IS NULL))
);

-- Contato: O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só).
CREATE TABLE contato (
  id uuid PRIMARY KEY,
  tipo text NOT NULL DEFAULT 'externo' CHECK (tipo IN ('interno', 'externo')),
  situacao text CHECK (situacao IN ('lead', 'cliente', 'ex_cliente')),
  nome_pessoa varchar(300),
  empresa varchar(300),
  instagram varchar(300),
  telefone varchar(300),
  email varchar(300),
  origem_lead text,
  observacoes text,
  ficha text,
  campos_extra jsonb NOT NULL DEFAULT '{}',
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_contato__so_o_externo_tem_situacao CHECK ((tipo = 'interno') = (situacao IS NULL)),
  CONSTRAINT ck_contato__um_identificador_qualquer_d_031 CHECK (COALESCE(nome_pessoa, empresa, instagram, telefone, email) IS NOT NULL)
);

-- ligação: As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta.
CREATE TABLE contato_etiqueta (
  contato_id uuid NOT NULL,
  etiqueta text NOT NULL,
  PRIMARY KEY (contato_id, etiqueta)
);

-- Marca: A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua.
CREATE TABLE marca (
  id uuid PRIMARY KEY,
  contato_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  posicionamento text,
  mensagem text,
  tom_de_voz text,
  identidade_visual_texto text,
  identidade_visual_link text,
  guia_de_marca_link text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Serviço: O catálogo do que a empresa vende.
CREATE TABLE servico (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao text,
  modelo_processo_id uuid,
  pagina_padrao_id uuid,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Funil: Um quadro de negociações (Vendas, Parcerias).
CREATE TABLE funil (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  ordem integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Etapa do funil: Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062).
CREATE TABLE etapa_funil (
  id uuid PRIMARY KEY,
  funil_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  ordem integer NOT NULL,
  probabilidade smallint,
  dias_ate_parado integer,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_etapa_funil__probabilidade_de_0_a_100 CHECK (probabilidade IS NULL OR probabilidade BETWEEN 0 AND 100)
);

-- Oportunidade: Uma negociação com um contato, num funil.
CREATE TABLE oportunidade (
  id uuid PRIMARY KEY,
  contato_id uuid NOT NULL,
  funil_id uuid NOT NULL,
  etapa_id uuid,
  titulo varchar(300) NOT NULL,
  valor_estimado bigint,
  situacao text NOT NULL DEFAULT 'aberta' CHECK (situacao IN ('aberta', 'ganha', 'perdida')),
  motivo_perda text,
  fechada_em timestamptz,
  ultima_atividade_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_oportunidade__aberta_esta_numa_etapa_fechada_nao CHECK ((situacao = 'aberta') = (etapa_id IS NOT NULL)),
  CONSTRAINT ck_oportunidade__fechada_tem_data CHECK (situacao = 'aberta' OR fechada_em IS NOT NULL),
  CONSTRAINT ck_oportunidade__perdida_tem_motivo CHECK (situacao <> 'perdida' OR motivo_perda IS NOT NULL)
);

-- Proposta: O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4).
CREATE TABLE proposta (
  id uuid PRIMARY KEY,
  oportunidade_id uuid NOT NULL,
  versao integer NOT NULL DEFAULT 1,
  estado text NOT NULL DEFAULT 'rascunho' CHECK (estado IN ('rascunho', 'enviada', 'aceita', 'recusada', 'substituida')),
  nome_exibido varchar(300),
  titulo varchar(300) NOT NULL,
  subtitulo varchar(300),
  escopo text,
  prazo_entrega varchar(300),
  mostrar_valores_por_item boolean NOT NULL DEFAULT true,
  pagina_id uuid,
  condicoes_id uuid,
  enviada_em timestamptz,
  aceita_em timestamptz,
  aceita_como varchar(300),
  validade date,
  campos_extra jsonb NOT NULL DEFAULT '{}',
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_proposta__aceita_tem_data CHECK (estado <> 'aceita' OR aceita_em IS NOT NULL),
  CONSTRAINT ck_proposta__enviada_tem_data CHECK (estado = 'rascunho' OR enviada_em IS NOT NULL)
);

-- Item comercial: Uma linha de valor de uma proposta ou de um contrato.
CREATE TABLE item_comercial (
  id uuid PRIMARY KEY,
  proposta_id uuid,
  contrato_id uuid,
  ordem integer NOT NULL,
  servico_id uuid,
  descricao varchar(300) NOT NULL,
  quantidade numeric(12,3) NOT NULL DEFAULT 1,
  valor bigint NOT NULL,
  periodicidade text CHECK (periodicidade IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_item_comercial__exatamente_um_entre_proposta_e_con_0f05e1 CHECK ((proposta_id IS NULL) <> (contrato_id IS NULL))
);

-- Parcela: Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043).
CREATE TABLE parcela (
  id uuid PRIMARY KEY,
  proposta_id uuid,
  contrato_id uuid,
  ordem integer NOT NULL,
  descricao varchar(300) NOT NULL,
  valor bigint NOT NULL,
  prazo date,
  paga boolean NOT NULL DEFAULT false,
  paga_em date,
  medicao_id uuid,
  ajuste_origem_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_parcela__exatamente_um_entre_proposta_e_contrato_a_8 CHECK ((proposta_id IS NULL) <> (contrato_id IS NULL)),
  CONSTRAINT ck_parcela__paga_tem_a_data_do_pagamento CHECK (NOT paga OR paga_em IS NOT NULL),
  CONSTRAINT ck_parcela__medicao_e_ajuste_so_em_parcela_de_contrato CHECK (contrato_id IS NOT NULL OR (medicao_id IS NULL AND ajuste_origem_id IS NULL))
);

-- Abertura da proposta: Cada vez que o cliente abre a proposta (registrada pela Área do cliente).
CREATE TABLE abertura_proposta (
  id uuid PRIMARY KEY,
  proposta_id uuid NOT NULL,
  dispositivo varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- Modelo de condições comerciais: Atalho que você aplica para preencher itens e parcelas.
CREATE TABLE modelo_condicoes_comerciais (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  conteudo jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Modelo de página: O padrão das páginas que o cliente vê na Área do cliente.
CREATE TABLE modelo_pagina (
  id uuid PRIMARY KEY,
  tipo text NOT NULL CHECK (tipo IN ('envelope', 'proposta', 'onboarding')),
  servico_id uuid,
  nome varchar(300) NOT NULL,
  conteudo jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Formulário: Um formulário de perguntas, como o briefing.
CREATE TABLE formulario (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  servico_id uuid,
  perguntas jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Resposta de formulário: As respostas de um contato a um formulário: fonte de dados dos processos.
CREATE TABLE resposta_formulario (
  id uuid PRIMARY KEY,
  formulario_id uuid NOT NULL,
  contato_id uuid NOT NULL,
  projeto_id uuid,
  respostas jsonb NOT NULL,
  preenchida_por text NOT NULL CHECK (preenchida_por IN ('cliente', 'usuario')),
  enviada_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Contrato: O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa.
CREATE TABLE contrato (
  id uuid PRIMARY KEY,
  contato_id uuid NOT NULL,
  proposta_origem_id uuid,
  titulo varchar(300) NOT NULL,
  estado text NOT NULL DEFAULT 'rascunho' CHECK (estado IN ('rascunho', 'vigente', 'pausado', 'finalizado', 'cancelado')),
  inicio date,
  fim date,
  assinatura_exigida boolean NOT NULL DEFAULT false,
  assinado_em timestamptz,
  documento_link text,
  visivel_ao_cliente boolean NOT NULL DEFAULT false,
  campos_extra jsonb NOT NULL DEFAULT '{}',
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_contrato__fim_depois_do_inicio CHECK (fim IS NULL OR inicio IS NULL OR fim >= inicio),
  CONSTRAINT ck_contrato__vigente_tem_inicio CHECK (estado IN ('rascunho', 'cancelado') OR inicio IS NOT NULL)
);

-- Previsão de entregáveis: O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038).
CREATE TABLE previsao_entregaveis (
  id uuid PRIMARY KEY,
  item_comercial_id uuid NOT NULL,
  tipo_entregavel_id uuid,
  descricao varchar(300),
  quantidade integer NOT NULL,
  por_periodo text CHECK (por_periodo IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')),
  prazo date,
  preferencia_saldo text CHECK (preferencia_saldo IN ('passa', 'perde', 'compensa', 'cobra', 'outra')),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_previsao_entregaveis__quantidade_positiva CHECK (quantidade > 0)
);

-- Medição: Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043).
CREATE TABLE medicao (
  id uuid PRIMARY KEY,
  item_comercial_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('periodo', 'entrega')),
  periodo varchar(10),
  quando text CHECK (quando IN ('data', 'apos_entrega')),
  data_prevista date,
  situacao text NOT NULL DEFAULT 'aberta' CHECK (situacao IN ('aberta', 'fechada')),
  resultado jsonb,
  fechada_em timestamptz,
  fechada_por_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_medicao__periodo_so_e_sempre_no_tipo_periodo CHECK ((tipo = 'periodo') = (periodo IS NOT NULL)),
  CONSTRAINT ck_medicao__a_medicao_de_entrega_diz_quando CHECK ((tipo = 'entrega') = (quando IS NOT NULL)),
  CONSTRAINT ck_medicao__medicao_em_data_tem_a_data CHECK (quando IS NULL OR quando <> 'data' OR data_prevista IS NOT NULL),
  CONSTRAINT ck_medicao__fechada_diz_quando_e_quem CHECK (situacao = 'aberta' OR (fechada_em IS NOT NULL AND fechada_por_id IS NOT NULL))
);

-- ligação: Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084.
CREATE TABLE medicao_entregavel (
  medicao_id uuid NOT NULL,
  entregavel_id uuid NOT NULL,
  PRIMARY KEY (medicao_id, entregavel_id)
);

-- Ajuste da medição: Cada decisão sua no fechamento sobre uma diferença.
CREATE TABLE ajuste_medicao (
  id uuid PRIMARY KEY,
  medicao_id uuid NOT NULL,
  tipo_entregavel_id uuid,
  quantidade integer NOT NULL,
  decisao text NOT NULL CHECK (decisao IN ('passa', 'perde', 'compensa', 'cobra', 'outra')),
  justificativa text,
  periodo_destino varchar(10),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ajuste_medicao__passa_adiante_diz_para_onde CHECK (decisao <> 'passa' OR periodo_destino IS NOT NULL)
);

-- Modelo de estrutura de pastas: A árvore padrão de pastas que o sistema cria no Drive.
CREATE TABLE modelo_estrutura_pastas (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  arvore jsonb NOT NULL,
  quando_criar text CHECK (quando_criar IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Projeto: Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037).
CREATE TABLE projeto (
  id uuid PRIMARY KEY,
  contato_id uuid NOT NULL,
  contrato_id uuid,
  item_comercial_id uuid,
  servico_id uuid,
  nome varchar(300) NOT NULL,
  descricao text,
  estado text NOT NULL DEFAULT 'planejado' CHECK (estado IN ('planejado', 'em_andamento', 'pausado', 'finalizado')),
  inicio_previsto date,
  fim_previsto date,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Link: Pasta do Drive, Figma, documento e outros links, do contato ou do projeto.
CREATE TABLE link (
  id uuid PRIMARY KEY,
  contato_id uuid,
  projeto_id uuid,
  tipo text NOT NULL CHECK (tipo IN ('pasta_drive', 'figma', 'documento', 'outro')),
  titulo varchar(300) NOT NULL,
  descricao varchar(300),
  endereco text NOT NULL,
  id_drive varchar(300),
  principal boolean NOT NULL DEFAULT false,
  modelo_pastas_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_link__exatamente_um_entre_contato_e_projeto_a_8 CHECK ((contato_id IS NULL) <> (projeto_id IS NULL))
);

-- Nota: Anotação ou aprendizado, com um único dono.
CREATE TABLE nota (
  id uuid PRIMARY KEY,
  contato_id uuid,
  projeto_id uuid,
  modelo_processo_id uuid,
  processo_id uuid,
  tipo text NOT NULL DEFAULT 'anotacao' CHECK (tipo IN ('anotacao', 'aprendizado')),
  texto text NOT NULL,
  reuniao_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_nota__exatamente_um_dono_a_8 CHECK ((CASE WHEN contato_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN projeto_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN modelo_processo_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN processo_id IS NULL THEN 0 ELSE 1 END) = 1)
);

-- Entregável: A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva.
CREATE TABLE entregavel (
  id uuid PRIMARY KEY,
  dono_id uuid NOT NULL,
  projeto_id uuid,
  area_id uuid,
  marca_id uuid,
  servico_id uuid,
  tipo_entregavel_id uuid,
  titulo varchar(300) NOT NULL,
  descricao text,
  situacao text NOT NULL DEFAULT 'previsto' CHECK (situacao IN ('previsto', 'em_producao', 'pronto', 'entregue', 'cancelado')),
  data_prevista date,
  entregue_em timestamptz,
  valido_ate date,
  item_comercial_id uuid,
  periodo varchar(10),
  relacao_pacote text CHECK (relacao_pacote IN ('do_pacote', 'extra')),
  motivo_extra text,
  ajuste_origem_id uuid,
  ocorrencia_id uuid,
  processo_id uuid,
  tarefa_id uuid,
  ponto_id uuid,
  endereco text,
  visivel_ao_cliente boolean NOT NULL DEFAULT false,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_entregavel__extra_tem_motivo_r15 CHECK (relacao_pacote IS NULL OR relacao_pacote <> 'extra' OR motivo_extra IS NOT NULL),
  CONSTRAINT ck_entregavel__relacao_com_o_pacote_so_com_item CHECK (relacao_pacote IS NULL OR item_comercial_id IS NOT NULL),
  CONSTRAINT ck_entregavel__entregue_tem_data CHECK (situacao <> 'entregue' OR entregue_em IS NOT NULL)
);

-- Tipo de entregável: Cadastro livre: imagem, carrossel, vídeo, logo, site…
CREATE TABLE tipo_entregavel (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao varchar(300),
  servico_padrao_id uuid,
  vai_para_rede boolean NOT NULL DEFAULT false,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Modelo de Tarefa: A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088).
CREATE TABLE modelo_tarefa (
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

-- Versão do Modelo de Tarefa: Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088).
CREATE TABLE versao_modelo_tarefa (
  id uuid PRIMARY KEY,
  modelo_id uuid NOT NULL,
  numero integer NOT NULL,
  objetivo text NOT NULL,
  entradas jsonb NOT NULL,
  saidas jsonb NOT NULL,
  passos jsonb NOT NULL,
  criterios_qualidade jsonb,
  duracao_padrao integer,
  modo_padrao text NOT NULL DEFAULT 'manual' CHECK (modo_padrao IN ('manual', 'ia')),
  apta_para_ia boolean NOT NULL DEFAULT false,
  usa_skills boolean NOT NULL DEFAULT true,
  efeitos jsonb,
  contexto_padrao text NOT NULL DEFAULT 'novo' CHECK (contexto_padrao IN ('novo', 'continua')),
  modelo_ia text,
  tentativas_ia integer NOT NULL DEFAULT 1,
  publicada_em timestamptz NOT NULL,
  nota_mudanca text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  CONSTRAINT ck_versao_modelo_tarefa__pelo_menos_uma_tentativa CHECK (tentativas_ia >= 1)
);

-- Modelo de Processo: A identidade de um molde de processo.
CREATE TABLE modelo_processo (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  descricao text,
  situacao text NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual integer NOT NULL DEFAULT 1,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Versão do Modelo de Processo: Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088).
CREATE TABLE versao_modelo_processo (
  id uuid PRIMARY KEY,
  modelo_id uuid NOT NULL,
  numero integer NOT NULL,
  parametros jsonb,
  sequencia jsonb NOT NULL,
  dono_padrao text CHECK (dono_padrao IN ('empresa')),
  area_padrao_id uuid,
  agendamento_padrao jsonb,
  processos_ligados jsonb,
  publicada_em timestamptz NOT NULL,
  nota_mudanca text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- ligação: Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para "que processos usam esta tarefa". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088).
CREATE TABLE versao_processo_sequencia (
  versao_modelo_processo_id uuid NOT NULL,
  ordem integer NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('tarefa', 'ponto')),
  apelido varchar(300) NOT NULL,
  modelo_tarefa_id uuid,
  PRIMARY KEY (versao_modelo_processo_id, ordem),
  CONSTRAINT ck_versao_processo_sequencia__tarefa_aponta_para_o_mo_8f0f63 CHECK ((tipo = 'tarefa') = (modelo_tarefa_id IS NOT NULL))
);

-- ligação: As Skills que cada versão de tarefa usa.
CREATE TABLE versao_tarefa_skill (
  versao_modelo_tarefa_id uuid NOT NULL,
  skill_id uuid NOT NULL,
  PRIMARY KEY (versao_modelo_tarefa_id, skill_id)
);

-- ligação: As ferramentas que os passos de cada versão de tarefa usam.
CREATE TABLE versao_tarefa_ferramenta (
  versao_modelo_tarefa_id uuid NOT NULL,
  ferramenta_id uuid NOT NULL,
  PRIMARY KEY (versao_modelo_tarefa_id, ferramenta_id)
);

-- ligação: As fontes de dados que cada versão de processo referencia.
CREATE TABLE versao_processo_fonte (
  versao_modelo_processo_id uuid NOT NULL,
  fonte_dados_id uuid NOT NULL,
  PRIMARY KEY (versao_modelo_processo_id, fonte_dados_id)
);

-- Skill: Pasta com SKILL.md no repositório, cadastrada no sistema (D-032).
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

-- Ferramenta: O catálogo de ferramentas dos passos (D-019).
CREATE TABLE ferramenta (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  tipo varchar(300),
  link text,
  conector varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Fonte de dados: O catálogo do que os processos referenciam com {{fonte.caminho}}.
CREATE TABLE fonte_dados (
  id uuid PRIMARY KEY,
  chave varchar(300) NOT NULL,
  descricao text,
  caminhos jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Área interna: Marketing, Comercial, Administrativo…
CREATE TABLE area_interna (
  id uuid PRIMARY KEY,
  nome varchar(300) NOT NULL,
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Gatilho por evento: A regra "quando acontecer X, aplique o processo Y" (D-024).
CREATE TABLE gatilho_evento (
  id uuid PRIMARY KEY,
  tipo_evento text NOT NULL CHECK (tipo_evento IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
  filtro jsonb,
  modelo_processo_id uuid NOT NULL,
  preenchimento jsonb NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Processo aplicado: A cópia de uma versão de um Modelo de Processo, em uso, com um dono.
CREATE TABLE processo_aplicado (
  id uuid PRIMARY KEY,
  versao_modelo_id uuid NOT NULL,
  snapshot jsonb NOT NULL,
  dono_id uuid NOT NULL,
  projeto_id uuid,
  area_id uuid,
  parametros jsonb,
  estado text NOT NULL DEFAULT 'planejado' CHECK (estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa text,
  ancora text NOT NULL CHECK (ancora IN ('inicio', 'entrega', 'nenhuma')),
  origem_ancora text CHECK (origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'ligacao')),
  direcao text CHECK (direcao IN ('para_frente', 'para_tras')),
  tipo_prazo text NOT NULL CHECK (tipo_prazo IN ('rigido', 'flexivel')),
  data_ancora date,
  inicio date,
  prazo_final date,
  prioridade integer,
  data_meta date,
  origem text NOT NULL DEFAULT 'manual' CHECK (origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_tarefa', 'sugestao', 'ligacao')),
  gatilho_id uuid,
  evento_origem_id uuid,
  tarefa_origem_id uuid,
  registro_origem_entidade text,
  registro_origem_id uuid,
  ligacao_origem_id uuid,
  nivel integer NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_processo_aplicado__dispensado_tem_motivo CHECK (estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_processo_aplicado__ligacao_diz_qual_ligacao_e_so_e_bfc1b4 CHECK ((origem = 'ligacao') = (ligacao_origem_id IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__nivel_nao_negativo CHECK (nivel >= 0),
  CONSTRAINT ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb CHECK ((ancora = 'nenhuma') = (direcao IS NULL)),
  CONSTRAINT ck_processo_aplicado__gatilho_diz_qual_evento CHECK (origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__efeito_de_tarefa_diz_qual_tarefa CHECK (origem <> 'efeito_de_tarefa' OR tarefa_origem_id IS NOT NULL)
);

-- Ajuste: Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.
CREATE TABLE ajuste (
  id uuid PRIMARY KEY,
  processo_id uuid NOT NULL,
  operacao text NOT NULL CHECK (operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_modo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_modelo_ia', 'alterar_tentativas_ia', 'ligar_processo')),
  alvo varchar(300) NOT NULL,
  valor jsonb,
  justificativa text NOT NULL,
  por_onde text NOT NULL CHECK (por_onde IN ('editor', 'texto', 'json', 'sugestao')),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL
);

-- Tarefa: Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo).
CREATE TABLE tarefa (
  id uuid PRIMARY KEY,
  processo_id uuid,
  dono_id uuid,
  projeto_id uuid,
  oportunidade_id uuid,
  area_id uuid,
  versao_modelo_id uuid NOT NULL,
  apelido varchar(300),
  posicao integer,
  estado text NOT NULL DEFAULT 'bloqueada' CHECK (estado IN ('bloqueada', 'pronta', 'aguardando_entrada', 'em_andamento', 'concluida', 'concluida_por_ia', 'dispensada')),
  modo text NOT NULL DEFAULT 'manual' CHECK (modo IN ('manual', 'ia')),
  prazo date,
  inicio_previsto date,
  prioridade integer,
  responsavel_id uuid,
  estimativa integer,
  entradas_resolvidas jsonb,
  saidas jsonb,
  entrada_faltando jsonb,
  reservada_por_id uuid,
  reservada_ate timestamptz,
  usa_skills boolean NOT NULL DEFAULT true,
  contexto jsonb,
  modelo_ia text,
  tentativas_ia integer NOT NULL DEFAULT 1,
  tentativas_ia_usadas integer NOT NULL DEFAULT 0,
  motivo_falha text,
  motivo_reabertura text,
  motivo_dispensa text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_tarefa__dentro_de_um_processo_ou_avulsa_com_dono_a_8_r09 CHECK (processo_id IS NOT NULL OR dono_id IS NOT NULL),
  CONSTRAINT ck_tarefa__no_processo_tem_apelido_e_posicao CHECK (processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)),
  CONSTRAINT ck_tarefa__reserva_tem_quem_e_ate_quando CHECK ((reservada_por_id IS NULL) = (reservada_ate IS NULL)),
  CONSTRAINT ck_tarefa__dispensada_tem_motivo CHECK (estado <> 'dispensada' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_tarefa__aguardando_entrada_diz_o_que_falta CHECK (estado <> 'aguardando_entrada' OR entrada_faltando IS NOT NULL),
  CONSTRAINT ck_tarefa__pelo_menos_uma_tentativa CHECK (tentativas_ia >= 1),
  CONSTRAINT ck_tarefa__tentativas_usadas_nao_negativas CHECK (tentativas_ia_usadas >= 0)
);

-- Ponto de ancoragem: O ponto de controle em uso, que trava o trecho seguinte.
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

-- Item de validação: Cada conferência dentro do ponto.
CREATE TABLE item_validacao (
  id uuid PRIMARY KEY,
  ponto_id uuid NOT NULL,
  texto text NOT NULL,
  origem text NOT NULL DEFAULT 'usuario' CHECK (origem IN ('usuario', 'cliente')),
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

-- Execução: Cada vez que alguém trabalha numa tarefa, você ou o Claude.
CREATE TABLE execucao (
  id uuid PRIMARY KEY,
  tarefa_id uuid NOT NULL,
  ator_id uuid NOT NULL,
  sessao_id uuid,
  inicio timestamptz NOT NULL,
  fim timestamptz,
  resultado text CHECK (resultado IN ('entregue', 'falhou', 'interrompida')),
  entradas_usadas jsonb,
  saidas jsonb,
  ferramenta text CHECK (ferramenta IN ('claude_code', 'codex')),
  modelo varchar(300),
  consumo jsonb,
  ferramenta_e_prompt jsonb,
  motivo_falha text,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_execucao__terminada_tem_fim CHECK (resultado IS NULL OR fim IS NOT NULL),
  CONSTRAINT ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta CHECK (sessao_id IS NULL OR ferramenta IS NOT NULL),
  CONSTRAINT ck_execucao__falha_tem_motivo CHECK (resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL)
);

-- Resultado de teste: Cada vez que um hook de um ponto roda (D-042).
CREATE TABLE resultado_teste (
  id uuid PRIMARY KEY,
  ponto_id uuid NOT NULL,
  hook varchar(300) NOT NULL,
  tentativa integer NOT NULL,
  passou boolean NOT NULL,
  motivo text,
  tarefas_devolvidas jsonb NOT NULL,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  CONSTRAINT ck_resultado_teste__falha_tem_motivo CHECK (passou OR motivo IS NOT NULL)
);

-- Sessão do agente: Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude).
CREATE TABLE sessao_agente (
  id uuid PRIMARY KEY,
  ator_id uuid NOT NULL,
  ferramenta text NOT NULL DEFAULT 'claude_code' CHECK (ferramenta IN ('claude_code', 'codex')),
  acionada_por text NOT NULL CHECK (acionada_por IN ('canal', 'telegram', 'botao', 'rotina')),
  inicio timestamptz NOT NULL,
  fim timestamptz,
  tarefas_feitas integer NOT NULL DEFAULT 0,
  motivo_parada varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Ligação entre processos: A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049).
CREATE TABLE ligacao_processo (
  id uuid PRIMARY KEY,
  processo_anterior_id uuid NOT NULL,
  processo_seguinte_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('termino_inicio', 'inicio_inicio', 'termino_termino', 'inicio_termino')),
  folga_dias integer NOT NULL DEFAULT 0,
  origem text NOT NULL CHECK (origem IN ('modelo', 'ajuste', 'sugestao')),
  cumprida_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ligacao_processo__um_processo_nao_se_liga_a_ele_mesmo CHECK (processo_anterior_id <> processo_seguinte_id)
);

-- Rotina: O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período.
CREATE TABLE rotina (
  id uuid PRIMARY KEY,
  modelo_processo_id uuid,
  modelo_tarefa_id uuid,
  dono_id uuid NOT NULL,
  projeto_id uuid,
  area_id uuid,
  pacote_id uuid,
  parametros jsonb,
  recorrencia jsonb NOT NULL,
  inicio date NOT NULL,
  fim date,
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_rotina__exatamente_um_entre_modelo_de_processo_e_d_35b107 CHECK ((modelo_processo_id IS NULL) <> (modelo_tarefa_id IS NULL))
);

-- Ocorrência: Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.
CREATE TABLE ocorrencia (
  id uuid PRIMARY KEY,
  rotina_id uuid NOT NULL,
  periodo varchar(10) NOT NULL,
  processo_id uuid,
  tarefa_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_ocorrencia__exatamente_um_entre_processo_e_tarefa_a_8 CHECK ((processo_id IS NULL) <> (tarefa_id IS NULL))
);

-- Compromisso: O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5).
CREATE TABLE compromisso (
  id uuid PRIMARY KEY,
  titulo varchar(300) NOT NULL,
  descricao text,
  inicio timestamptz NOT NULL,
  fim timestamptz,
  dia_inteiro boolean NOT NULL DEFAULT false,
  fuso varchar(300) NOT NULL DEFAULT 'America/Sao_Paulo',
  recorrencia varchar(300),
  lembretes jsonb,
  participantes jsonb,
  local_ou_link varchar(300),
  contato_id uuid,
  projeto_id uuid,
  processo_id uuid,
  tarefa_id uuid,
  oportunidade_id uuid,
  id_externo varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_compromisso__fim_depois_do_inicio CHECK (fim IS NULL OR fim >= inicio)
);

-- Tipo de conteúdo: Os tipos de post de uma marca.
CREATE TABLE tipo_conteudo (
  id uuid PRIMARY KEY,
  marca_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  descricao varchar(300),
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Pilar: Os temas de uma marca.
CREATE TABLE pilar (
  id uuid PRIMARY KEY,
  marca_id uuid NOT NULL,
  nome varchar(300) NOT NULL,
  descricao varchar(300),
  proporcao_alvo smallint,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_pilar__proporcao_de_0_a_100 CHECK (proporcao_alvo IS NULL OR proporcao_alvo BETWEEN 0 AND 100)
);

-- Regra de alternância: Uma regra sobre a distribuição dos conteúdos.
CREATE TABLE regra_alternancia (
  id uuid PRIMARY KEY,
  marca_id uuid NOT NULL,
  tipo_regra text NOT NULL CHECK (tipo_regra IN ('nao_repetir_tipo_seguido')),
  parametros jsonb,
  ativa boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Publicação: O complemento de rede social de um entregável (D-038).
CREATE TABLE publicacao (
  id uuid PRIMARY KEY,
  entregavel_id uuid NOT NULL,
  rede text NOT NULL DEFAULT 'instagram',
  perfil varchar(300),
  tipo_conteudo_id uuid,
  pilar_id uuid,
  legenda text,
  descricao_visual text,
  link_publicacao text,
  metricas jsonb,
  metricas_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Reunião: Uma conversa assistida com o Claude.
CREATE TABLE reuniao (
  id uuid PRIMARY KEY,
  momento timestamptz NOT NULL,
  assunto varchar(300) NOT NULL,
  estado text NOT NULL DEFAULT 'aberta' CHECK (estado IN ('aberta', 'encerrada')),
  briefing_usado jsonb,
  ata text,
  sugestao_id uuid,
  compromisso_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Decisão: Uma decisão de negócio.
CREATE TABLE decisao (
  id uuid PRIMARY KEY,
  texto text NOT NULL,
  estado text NOT NULL DEFAULT 'proposta' CHECK (estado IN ('proposta', 'validada', 'substituida')),
  reuniao_id uuid,
  substituida_por_id uuid,
  contato_id uuid,
  projeto_id uuid,
  modelo_processo_id uuid,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_decisao__substituida_diz_por_qual CHECK ((estado = 'substituida') = (substituida_por_id IS NOT NULL))
);

-- Pergunta em aberto: Uma dúvida que ficou de uma reunião e volta no briefing seguinte.
CREATE TABLE pergunta_aberta (
  id uuid PRIMARY KEY,
  texto text NOT NULL,
  estado text NOT NULL DEFAULT 'aberta' CHECK (estado IN ('aberta', 'respondida', 'descartada')),
  reuniao_id uuid,
  resposta text,
  respondida_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1,
  CONSTRAINT ck_pergunta_aberta__respondida_tem_resposta_e_data CHECK (estado <> 'respondida' OR (resposta IS NOT NULL AND respondida_em IS NOT NULL))
);

-- Comentário: Uma observação sobre um entregável, sua ou do cliente.
CREATE TABLE comentario (
  id uuid PRIMARY KEY,
  entregavel_id uuid NOT NULL,
  autor_id uuid NOT NULL,
  texto text NOT NULL,
  pede_revisao boolean NOT NULL DEFAULT false,
  resolvido_em timestamptz,
  criado_em timestamptz NOT NULL,
  criado_por_id uuid NOT NULL,
  alterado_em timestamptz,
  alterado_por_id uuid,
  excluido_em timestamptz,
  versao_registro integer NOT NULL DEFAULT 1
);

-- Chaves estrangeiras
ALTER TABLE ator ADD CONSTRAINT fk_ator__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE ator ADD CONSTRAINT fk_ator__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ator ADD CONSTRAINT fk_ator__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE credencial_acesso ADD CONSTRAINT fk_credencial_acesso__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE credencial_acesso ADD CONSTRAINT fk_credencial_acesso__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE credencial_acesso ADD CONSTRAINT fk_credencial_acesso__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__sugestao_id FOREIGN KEY (sugestao_id) REFERENCES sugestao(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__reuniao_id FOREIGN KEY (reuniao_id) REFERENCES reuniao(id);
ALTER TABLE evento_historico ADD CONSTRAINT fk_evento_historico__execucao_id FOREIGN KEY (execucao_id) REFERENCES execucao(id);
ALTER TABLE evento_sistema ADD CONSTRAINT fk_evento_sistema__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE configuracao ADD CONSTRAINT fk_configuracao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE configuracao ADD CONSTRAINT fk_configuracao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE definicao_campo_personalizado ADD CONSTRAINT fk_definicao_campo_personalizado__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE definicao_campo_personalizado ADD CONSTRAINT fk_definicao_campo_personalizado__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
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
ALTER TABLE indicador_mensal ADD CONSTRAINT fk_indicador_mensal__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE indicador_mensal ADD CONSTRAINT fk_indicador_mensal__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE contato ADD CONSTRAINT fk_contato__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE contato ADD CONSTRAINT fk_contato__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE contato_etiqueta ADD CONSTRAINT fk_contato_etiqueta__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE marca ADD CONSTRAINT fk_marca__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE marca ADD CONSTRAINT fk_marca__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE marca ADD CONSTRAINT fk_marca__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE servico ADD CONSTRAINT fk_servico__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE servico ADD CONSTRAINT fk_servico__pagina_padrao_id FOREIGN KEY (pagina_padrao_id) REFERENCES modelo_pagina(id);
ALTER TABLE servico ADD CONSTRAINT fk_servico__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE servico ADD CONSTRAINT fk_servico__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE funil ADD CONSTRAINT fk_funil__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE funil ADD CONSTRAINT fk_funil__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE etapa_funil ADD CONSTRAINT fk_etapa_funil__funil_id FOREIGN KEY (funil_id) REFERENCES funil(id);
ALTER TABLE etapa_funil ADD CONSTRAINT fk_etapa_funil__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE etapa_funil ADD CONSTRAINT fk_etapa_funil__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE oportunidade ADD CONSTRAINT fk_oportunidade__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE oportunidade ADD CONSTRAINT fk_oportunidade__funil_id FOREIGN KEY (funil_id) REFERENCES funil(id);
ALTER TABLE oportunidade ADD CONSTRAINT fk_oportunidade__etapa_id FOREIGN KEY (etapa_id) REFERENCES etapa_funil(id);
ALTER TABLE oportunidade ADD CONSTRAINT fk_oportunidade__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE oportunidade ADD CONSTRAINT fk_oportunidade__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE proposta ADD CONSTRAINT fk_proposta__oportunidade_id FOREIGN KEY (oportunidade_id) REFERENCES oportunidade(id);
ALTER TABLE proposta ADD CONSTRAINT fk_proposta__pagina_id FOREIGN KEY (pagina_id) REFERENCES modelo_pagina(id);
ALTER TABLE proposta ADD CONSTRAINT fk_proposta__condicoes_id FOREIGN KEY (condicoes_id) REFERENCES modelo_condicoes_comerciais(id);
ALTER TABLE proposta ADD CONSTRAINT fk_proposta__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE proposta ADD CONSTRAINT fk_proposta__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE item_comercial ADD CONSTRAINT fk_item_comercial__proposta_id FOREIGN KEY (proposta_id) REFERENCES proposta(id);
ALTER TABLE item_comercial ADD CONSTRAINT fk_item_comercial__contrato_id FOREIGN KEY (contrato_id) REFERENCES contrato(id);
ALTER TABLE item_comercial ADD CONSTRAINT fk_item_comercial__servico_id FOREIGN KEY (servico_id) REFERENCES servico(id);
ALTER TABLE item_comercial ADD CONSTRAINT fk_item_comercial__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE item_comercial ADD CONSTRAINT fk_item_comercial__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE parcela ADD CONSTRAINT fk_parcela__proposta_id FOREIGN KEY (proposta_id) REFERENCES proposta(id);
ALTER TABLE parcela ADD CONSTRAINT fk_parcela__contrato_id FOREIGN KEY (contrato_id) REFERENCES contrato(id);
ALTER TABLE parcela ADD CONSTRAINT fk_parcela__medicao_id FOREIGN KEY (medicao_id) REFERENCES medicao(id);
ALTER TABLE parcela ADD CONSTRAINT fk_parcela__ajuste_origem_id FOREIGN KEY (ajuste_origem_id) REFERENCES ajuste_medicao(id);
ALTER TABLE parcela ADD CONSTRAINT fk_parcela__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE parcela ADD CONSTRAINT fk_parcela__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE abertura_proposta ADD CONSTRAINT fk_abertura_proposta__proposta_id FOREIGN KEY (proposta_id) REFERENCES proposta(id);
ALTER TABLE abertura_proposta ADD CONSTRAINT fk_abertura_proposta__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_condicoes_comerciais ADD CONSTRAINT fk_modelo_condicoes_comerciais__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_condicoes_comerciais ADD CONSTRAINT fk_modelo_condicoes_comerciais__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_pagina ADD CONSTRAINT fk_modelo_pagina__servico_id FOREIGN KEY (servico_id) REFERENCES servico(id);
ALTER TABLE modelo_pagina ADD CONSTRAINT fk_modelo_pagina__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_pagina ADD CONSTRAINT fk_modelo_pagina__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE formulario ADD CONSTRAINT fk_formulario__servico_id FOREIGN KEY (servico_id) REFERENCES servico(id);
ALTER TABLE formulario ADD CONSTRAINT fk_formulario__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE formulario ADD CONSTRAINT fk_formulario__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE resposta_formulario ADD CONSTRAINT fk_resposta_formulario__formulario_id FOREIGN KEY (formulario_id) REFERENCES formulario(id);
ALTER TABLE resposta_formulario ADD CONSTRAINT fk_resposta_formulario__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE resposta_formulario ADD CONSTRAINT fk_resposta_formulario__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE resposta_formulario ADD CONSTRAINT fk_resposta_formulario__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE resposta_formulario ADD CONSTRAINT fk_resposta_formulario__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE contrato ADD CONSTRAINT fk_contrato__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE contrato ADD CONSTRAINT fk_contrato__proposta_origem_id FOREIGN KEY (proposta_origem_id) REFERENCES proposta(id);
ALTER TABLE contrato ADD CONSTRAINT fk_contrato__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE contrato ADD CONSTRAINT fk_contrato__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE previsao_entregaveis ADD CONSTRAINT fk_previsao_entregaveis__item_comercial_id FOREIGN KEY (item_comercial_id) REFERENCES item_comercial(id);
ALTER TABLE previsao_entregaveis ADD CONSTRAINT fk_previsao_entregaveis__tipo_entregavel_id FOREIGN KEY (tipo_entregavel_id) REFERENCES tipo_entregavel(id);
ALTER TABLE previsao_entregaveis ADD CONSTRAINT fk_previsao_entregaveis__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE previsao_entregaveis ADD CONSTRAINT fk_previsao_entregaveis__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE medicao ADD CONSTRAINT fk_medicao__item_comercial_id FOREIGN KEY (item_comercial_id) REFERENCES item_comercial(id);
ALTER TABLE medicao ADD CONSTRAINT fk_medicao__fechada_por_id FOREIGN KEY (fechada_por_id) REFERENCES ator(id);
ALTER TABLE medicao ADD CONSTRAINT fk_medicao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE medicao ADD CONSTRAINT fk_medicao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE medicao_entregavel ADD CONSTRAINT fk_medicao_entregavel__medicao_id FOREIGN KEY (medicao_id) REFERENCES medicao(id);
ALTER TABLE medicao_entregavel ADD CONSTRAINT fk_medicao_entregavel__entregavel_id FOREIGN KEY (entregavel_id) REFERENCES entregavel(id);
ALTER TABLE ajuste_medicao ADD CONSTRAINT fk_ajuste_medicao__medicao_id FOREIGN KEY (medicao_id) REFERENCES medicao(id);
ALTER TABLE ajuste_medicao ADD CONSTRAINT fk_ajuste_medicao__tipo_entregavel_id FOREIGN KEY (tipo_entregavel_id) REFERENCES tipo_entregavel(id);
ALTER TABLE ajuste_medicao ADD CONSTRAINT fk_ajuste_medicao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ajuste_medicao ADD CONSTRAINT fk_ajuste_medicao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_estrutura_pastas ADD CONSTRAINT fk_modelo_estrutura_pastas__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_estrutura_pastas ADD CONSTRAINT fk_modelo_estrutura_pastas__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE projeto ADD CONSTRAINT fk_projeto__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE projeto ADD CONSTRAINT fk_projeto__contrato_id FOREIGN KEY (contrato_id) REFERENCES contrato(id);
ALTER TABLE projeto ADD CONSTRAINT fk_projeto__item_comercial_id FOREIGN KEY (item_comercial_id) REFERENCES item_comercial(id);
ALTER TABLE projeto ADD CONSTRAINT fk_projeto__servico_id FOREIGN KEY (servico_id) REFERENCES servico(id);
ALTER TABLE projeto ADD CONSTRAINT fk_projeto__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE projeto ADD CONSTRAINT fk_projeto__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE link ADD CONSTRAINT fk_link__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE link ADD CONSTRAINT fk_link__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE link ADD CONSTRAINT fk_link__modelo_pastas_id FOREIGN KEY (modelo_pastas_id) REFERENCES modelo_estrutura_pastas(id);
ALTER TABLE link ADD CONSTRAINT fk_link__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE link ADD CONSTRAINT fk_link__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__reuniao_id FOREIGN KEY (reuniao_id) REFERENCES reuniao(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE nota ADD CONSTRAINT fk_nota__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__dono_id FOREIGN KEY (dono_id) REFERENCES contato(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__area_id FOREIGN KEY (area_id) REFERENCES area_interna(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__marca_id FOREIGN KEY (marca_id) REFERENCES marca(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__servico_id FOREIGN KEY (servico_id) REFERENCES servico(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__tipo_entregavel_id FOREIGN KEY (tipo_entregavel_id) REFERENCES tipo_entregavel(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__item_comercial_id FOREIGN KEY (item_comercial_id) REFERENCES item_comercial(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__ajuste_origem_id FOREIGN KEY (ajuste_origem_id) REFERENCES ajuste_medicao(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__ocorrencia_id FOREIGN KEY (ocorrencia_id) REFERENCES ocorrencia(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__tarefa_id FOREIGN KEY (tarefa_id) REFERENCES tarefa(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE entregavel ADD CONSTRAINT fk_entregavel__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE tipo_entregavel ADD CONSTRAINT fk_tipo_entregavel__servico_padrao_id FOREIGN KEY (servico_padrao_id) REFERENCES servico(id);
ALTER TABLE tipo_entregavel ADD CONSTRAINT fk_tipo_entregavel__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE tipo_entregavel ADD CONSTRAINT fk_tipo_entregavel__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_tarefa ADD CONSTRAINT fk_modelo_tarefa__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_tarefa ADD CONSTRAINT fk_modelo_tarefa__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE versao_modelo_tarefa ADD CONSTRAINT fk_versao_modelo_tarefa__modelo_id FOREIGN KEY (modelo_id) REFERENCES modelo_tarefa(id);
ALTER TABLE versao_modelo_tarefa ADD CONSTRAINT fk_versao_modelo_tarefa__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_processo ADD CONSTRAINT fk_modelo_processo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE modelo_processo ADD CONSTRAINT fk_modelo_processo__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE versao_modelo_processo ADD CONSTRAINT fk_versao_modelo_processo__modelo_id FOREIGN KEY (modelo_id) REFERENCES modelo_processo(id);
ALTER TABLE versao_modelo_processo ADD CONSTRAINT fk_versao_modelo_processo__area_padrao_id FOREIGN KEY (area_padrao_id) REFERENCES area_interna(id);
ALTER TABLE versao_modelo_processo ADD CONSTRAINT fk_versao_modelo_processo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE versao_processo_sequencia ADD CONSTRAINT fk_versao_processo_sequencia__versao_modelo_processo_id FOREIGN KEY (versao_modelo_processo_id) REFERENCES versao_modelo_processo(id);
ALTER TABLE versao_processo_sequencia ADD CONSTRAINT fk_versao_processo_sequencia__modelo_tarefa_id FOREIGN KEY (modelo_tarefa_id) REFERENCES modelo_tarefa(id);
ALTER TABLE versao_tarefa_skill ADD CONSTRAINT fk_versao_tarefa_skill__versao_modelo_tarefa_id FOREIGN KEY (versao_modelo_tarefa_id) REFERENCES versao_modelo_tarefa(id);
ALTER TABLE versao_tarefa_skill ADD CONSTRAINT fk_versao_tarefa_skill__skill_id FOREIGN KEY (skill_id) REFERENCES skill(id);
ALTER TABLE versao_tarefa_ferramenta ADD CONSTRAINT fk_versao_tarefa_ferramenta__versao_modelo_tarefa_id FOREIGN KEY (versao_modelo_tarefa_id) REFERENCES versao_modelo_tarefa(id);
ALTER TABLE versao_tarefa_ferramenta ADD CONSTRAINT fk_versao_tarefa_ferramenta__ferramenta_id FOREIGN KEY (ferramenta_id) REFERENCES ferramenta(id);
ALTER TABLE versao_processo_fonte ADD CONSTRAINT fk_versao_processo_fonte__versao_modelo_processo_id FOREIGN KEY (versao_modelo_processo_id) REFERENCES versao_modelo_processo(id);
ALTER TABLE versao_processo_fonte ADD CONSTRAINT fk_versao_processo_fonte__fonte_dados_id FOREIGN KEY (fonte_dados_id) REFERENCES fonte_dados(id);
ALTER TABLE skill ADD CONSTRAINT fk_skill__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE skill ADD CONSTRAINT fk_skill__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ferramenta ADD CONSTRAINT fk_ferramenta__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ferramenta ADD CONSTRAINT fk_ferramenta__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE fonte_dados ADD CONSTRAINT fk_fonte_dados__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE fonte_dados ADD CONSTRAINT fk_fonte_dados__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE area_interna ADD CONSTRAINT fk_area_interna__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE area_interna ADD CONSTRAINT fk_area_interna__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE gatilho_evento ADD CONSTRAINT fk_gatilho_evento__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__versao_modelo_id FOREIGN KEY (versao_modelo_id) REFERENCES versao_modelo_processo(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__dono_id FOREIGN KEY (dono_id) REFERENCES contato(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__area_id FOREIGN KEY (area_id) REFERENCES area_interna(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__gatilho_id FOREIGN KEY (gatilho_id) REFERENCES gatilho_evento(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__evento_origem_id FOREIGN KEY (evento_origem_id) REFERENCES evento_sistema(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__tarefa_origem_id FOREIGN KEY (tarefa_origem_id) REFERENCES tarefa(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__ligacao_origem_id FOREIGN KEY (ligacao_origem_id) REFERENCES ligacao_processo(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE processo_aplicado ADD CONSTRAINT fk_processo_aplicado__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ajuste ADD CONSTRAINT fk_ajuste__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ajuste ADD CONSTRAINT fk_ajuste__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__dono_id FOREIGN KEY (dono_id) REFERENCES contato(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__oportunidade_id FOREIGN KEY (oportunidade_id) REFERENCES oportunidade(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__area_id FOREIGN KEY (area_id) REFERENCES area_interna(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__versao_modelo_id FOREIGN KEY (versao_modelo_id) REFERENCES versao_modelo_tarefa(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__responsavel_id FOREIGN KEY (responsavel_id) REFERENCES ator(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__reservada_por_id FOREIGN KEY (reservada_por_id) REFERENCES ator(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE tarefa ADD CONSTRAINT fk_tarefa__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__liberado_por_id FOREIGN KEY (liberado_por_id) REFERENCES ator(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ponto_ancoragem ADD CONSTRAINT fk_ponto_ancoragem__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__decidido_por_id FOREIGN KEY (decidido_por_id) REFERENCES ator(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE item_validacao ADD CONSTRAINT fk_item_validacao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__tarefa_id FOREIGN KEY (tarefa_id) REFERENCES tarefa(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__sessao_id FOREIGN KEY (sessao_id) REFERENCES sessao_agente(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE execucao ADD CONSTRAINT fk_execucao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE resultado_teste ADD CONSTRAINT fk_resultado_teste__ponto_id FOREIGN KEY (ponto_id) REFERENCES ponto_ancoragem(id);
ALTER TABLE resultado_teste ADD CONSTRAINT fk_resultado_teste__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE sessao_agente ADD CONSTRAINT fk_sessao_agente__ator_id FOREIGN KEY (ator_id) REFERENCES ator(id);
ALTER TABLE sessao_agente ADD CONSTRAINT fk_sessao_agente__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE sessao_agente ADD CONSTRAINT fk_sessao_agente__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ligacao_processo ADD CONSTRAINT fk_ligacao_processo__processo_anterior_id FOREIGN KEY (processo_anterior_id) REFERENCES processo_aplicado(id);
ALTER TABLE ligacao_processo ADD CONSTRAINT fk_ligacao_processo__processo_seguinte_id FOREIGN KEY (processo_seguinte_id) REFERENCES processo_aplicado(id);
ALTER TABLE ligacao_processo ADD CONSTRAINT fk_ligacao_processo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ligacao_processo ADD CONSTRAINT fk_ligacao_processo__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__modelo_tarefa_id FOREIGN KEY (modelo_tarefa_id) REFERENCES modelo_tarefa(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__dono_id FOREIGN KEY (dono_id) REFERENCES contato(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__area_id FOREIGN KEY (area_id) REFERENCES area_interna(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__pacote_id FOREIGN KEY (pacote_id) REFERENCES item_comercial(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE rotina ADD CONSTRAINT fk_rotina__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__rotina_id FOREIGN KEY (rotina_id) REFERENCES rotina(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__tarefa_id FOREIGN KEY (tarefa_id) REFERENCES tarefa(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE ocorrencia ADD CONSTRAINT fk_ocorrencia__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__processo_id FOREIGN KEY (processo_id) REFERENCES processo_aplicado(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__tarefa_id FOREIGN KEY (tarefa_id) REFERENCES tarefa(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__oportunidade_id FOREIGN KEY (oportunidade_id) REFERENCES oportunidade(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE compromisso ADD CONSTRAINT fk_compromisso__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE tipo_conteudo ADD CONSTRAINT fk_tipo_conteudo__marca_id FOREIGN KEY (marca_id) REFERENCES marca(id);
ALTER TABLE tipo_conteudo ADD CONSTRAINT fk_tipo_conteudo__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE tipo_conteudo ADD CONSTRAINT fk_tipo_conteudo__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE pilar ADD CONSTRAINT fk_pilar__marca_id FOREIGN KEY (marca_id) REFERENCES marca(id);
ALTER TABLE pilar ADD CONSTRAINT fk_pilar__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE pilar ADD CONSTRAINT fk_pilar__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE regra_alternancia ADD CONSTRAINT fk_regra_alternancia__marca_id FOREIGN KEY (marca_id) REFERENCES marca(id);
ALTER TABLE regra_alternancia ADD CONSTRAINT fk_regra_alternancia__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE regra_alternancia ADD CONSTRAINT fk_regra_alternancia__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE publicacao ADD CONSTRAINT fk_publicacao__entregavel_id FOREIGN KEY (entregavel_id) REFERENCES entregavel(id);
ALTER TABLE publicacao ADD CONSTRAINT fk_publicacao__tipo_conteudo_id FOREIGN KEY (tipo_conteudo_id) REFERENCES tipo_conteudo(id);
ALTER TABLE publicacao ADD CONSTRAINT fk_publicacao__pilar_id FOREIGN KEY (pilar_id) REFERENCES pilar(id);
ALTER TABLE publicacao ADD CONSTRAINT fk_publicacao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE publicacao ADD CONSTRAINT fk_publicacao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE reuniao ADD CONSTRAINT fk_reuniao__sugestao_id FOREIGN KEY (sugestao_id) REFERENCES sugestao(id);
ALTER TABLE reuniao ADD CONSTRAINT fk_reuniao__compromisso_id FOREIGN KEY (compromisso_id) REFERENCES compromisso(id);
ALTER TABLE reuniao ADD CONSTRAINT fk_reuniao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE reuniao ADD CONSTRAINT fk_reuniao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__reuniao_id FOREIGN KEY (reuniao_id) REFERENCES reuniao(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__substituida_por_id FOREIGN KEY (substituida_por_id) REFERENCES decisao(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__contato_id FOREIGN KEY (contato_id) REFERENCES contato(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__projeto_id FOREIGN KEY (projeto_id) REFERENCES projeto(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__modelo_processo_id FOREIGN KEY (modelo_processo_id) REFERENCES modelo_processo(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE decisao ADD CONSTRAINT fk_decisao__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE pergunta_aberta ADD CONSTRAINT fk_pergunta_aberta__reuniao_id FOREIGN KEY (reuniao_id) REFERENCES reuniao(id);
ALTER TABLE pergunta_aberta ADD CONSTRAINT fk_pergunta_aberta__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE pergunta_aberta ADD CONSTRAINT fk_pergunta_aberta__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);
ALTER TABLE comentario ADD CONSTRAINT fk_comentario__entregavel_id FOREIGN KEY (entregavel_id) REFERENCES entregavel(id);
ALTER TABLE comentario ADD CONSTRAINT fk_comentario__autor_id FOREIGN KEY (autor_id) REFERENCES ator(id);
ALTER TABLE comentario ADD CONSTRAINT fk_comentario__criado_por_id FOREIGN KEY (criado_por_id) REFERENCES ator(id);
ALTER TABLE comentario ADD CONSTRAINT fk_comentario__alterado_por_id FOREIGN KEY (alterado_por_id) REFERENCES ator(id);

-- Únicos (entre os não excluídos) e índices: os das consultas-chave e um por chave estrangeira
CREATE UNIQUE INDEX uq_ator__contato_id ON ator (contato_id) WHERE excluido_em IS NULL AND contato_id IS NOT NULL;
CREATE UNIQUE INDEX uq_ator__email ON ator (email) WHERE excluido_em IS NULL AND email IS NOT NULL;
CREATE INDEX ix_ator__contato_id ON ator (contato_id);
CREATE UNIQUE INDEX uq_credencial_acesso__segredo_hash ON credencial_acesso (segredo_hash) WHERE excluido_em IS NULL;
CREATE INDEX ix_credencial_acesso__ator_id ON credencial_acesso (ator_id);
CREATE INDEX ix_evento_historico__entidade_entidade_id_momento ON evento_historico (entidade, entidade_id, momento);
CREATE INDEX ix_evento_historico__momento ON evento_historico (momento);
CREATE INDEX ix_evento_historico__correlacao ON evento_historico (correlacao);
CREATE INDEX ix_evento_historico__ator_id ON evento_historico (ator_id);
CREATE INDEX ix_evento_historico__sugestao_id ON evento_historico (sugestao_id);
CREATE INDEX ix_evento_historico__reuniao_id ON evento_historico (reuniao_id);
CREATE INDEX ix_evento_historico__execucao_id ON evento_historico (execucao_id);
CREATE UNIQUE INDEX uq_evento_sistema__ordem ON evento_sistema (ordem);
CREATE INDEX ix_evento_sistema__tipo_ordem ON evento_sistema (tipo, ordem);
CREATE UNIQUE INDEX uq_configuracao__grupo_chave ON configuracao (grupo, chave) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_definicao_campo_personalizado__aplica_a_chave ON definicao_campo_personalizado (aplica_a, chave) WHERE excluido_em IS NULL;
CREATE INDEX ix_sugestao__estado_criado_em ON sugestao (estado, criado_em);
CREATE INDEX ix_sugestao__autor_id ON sugestao (autor_id);
CREATE UNIQUE INDEX uq_item_sugestao__sugestao_id_ordem ON item_sugestao (sugestao_id, ordem) WHERE excluido_em IS NULL;
CREATE INDEX ix_item_sugestao__estado_sugestao_id ON item_sugestao (estado, sugestao_id);
CREATE INDEX ix_item_sugestao__sugestao_id ON item_sugestao (sugestao_id);
CREATE UNIQUE INDEX uq_notificacao__chave_unica ON notificacao (chave_unica) WHERE excluido_em IS NULL;
CREATE INDEX ix_notificacao__regra_id ON notificacao (regra_id);
CREATE UNIQUE INDEX uq_indicador_mensal__periodo_indicador ON indicador_mensal (periodo, indicador) WHERE excluido_em IS NULL AND recorte = 'total';
CREATE UNIQUE INDEX uq_indicador_mensal__periodo_indicador_recorte_recorte_id ON indicador_mensal (periodo, indicador, recorte, recorte_id) WHERE excluido_em IS NULL AND recorte <> 'total';
CREATE INDEX ix_indicador_mensal__indicador_periodo ON indicador_mensal (indicador, periodo);
CREATE UNIQUE INDEX uq_contato__tipo ON contato (tipo) WHERE excluido_em IS NULL AND tipo = 'interno';
CREATE INDEX ix_contato__situacao ON contato (situacao);
CREATE INDEX ix_contato__tipo_criado_em ON contato (tipo, criado_em);
CREATE INDEX ix_contato_etiqueta__etiqueta ON contato_etiqueta (etiqueta);
CREATE UNIQUE INDEX uq_marca__contato_id_nome ON marca (contato_id, nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_marca__contato_id ON marca (contato_id);
CREATE UNIQUE INDEX uq_servico__nome ON servico (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_servico__modelo_processo_id ON servico (modelo_processo_id);
CREATE INDEX ix_servico__pagina_padrao_id ON servico (pagina_padrao_id);
CREATE UNIQUE INDEX uq_funil__nome ON funil (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_etapa_funil__funil_id_nome ON etapa_funil (funil_id, nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_etapa_funil__funil_id ON etapa_funil (funil_id);
CREATE INDEX ix_oportunidade__funil_id_situacao_etapa_id ON oportunidade (funil_id, situacao, etapa_id);
CREATE INDEX ix_oportunidade__situacao_fechada_em ON oportunidade (situacao, fechada_em);
CREATE INDEX ix_oportunidade__contato_id ON oportunidade (contato_id);
CREATE INDEX ix_oportunidade__etapa_id ON oportunidade (etapa_id);
CREATE UNIQUE INDEX uq_proposta__oportunidade_id_versao ON proposta (oportunidade_id, versao) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_proposta__oportunidade_id ON proposta (oportunidade_id) WHERE excluido_em IS NULL AND estado = 'aceita';
CREATE INDEX ix_proposta__enviada_em ON proposta (enviada_em);
CREATE INDEX ix_proposta__oportunidade_id ON proposta (oportunidade_id);
CREATE INDEX ix_proposta__pagina_id ON proposta (pagina_id);
CREATE INDEX ix_proposta__condicoes_id ON proposta (condicoes_id);
CREATE INDEX ix_item_comercial__proposta_id_ordem ON item_comercial (proposta_id, ordem);
CREATE INDEX ix_item_comercial__contrato_id_ordem ON item_comercial (contrato_id, ordem);
CREATE INDEX ix_item_comercial__servico_id ON item_comercial (servico_id);
CREATE UNIQUE INDEX uq_parcela__ajuste_origem_id ON parcela (ajuste_origem_id) WHERE excluido_em IS NULL AND ajuste_origem_id IS NOT NULL;
CREATE INDEX ix_parcela__contrato_id_ordem ON parcela (contrato_id, ordem);
CREATE INDEX ix_parcela__paga_prazo_parcial ON parcela (paga, prazo) WHERE contrato_id IS NOT NULL;
CREATE INDEX ix_parcela__paga_paga_em_parcial ON parcela (paga, paga_em) WHERE contrato_id IS NOT NULL;
CREATE INDEX ix_parcela__proposta_id ON parcela (proposta_id);
CREATE INDEX ix_parcela__medicao_id ON parcela (medicao_id);
CREATE INDEX ix_parcela__ajuste_origem_id ON parcela (ajuste_origem_id);
CREATE INDEX ix_abertura_proposta__proposta_id_criado_em ON abertura_proposta (proposta_id, criado_em);
CREATE UNIQUE INDEX uq_modelo_condicoes_comerciais__nome ON modelo_condicoes_comerciais (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_modelo_pagina__servico_id ON modelo_pagina (servico_id);
CREATE UNIQUE INDEX uq_formulario__nome ON formulario (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_formulario__servico_id ON formulario (servico_id);
CREATE INDEX ix_resposta_formulario__contato_id_formulario_id ON resposta_formulario (contato_id, formulario_id);
CREATE INDEX ix_resposta_formulario__formulario_id ON resposta_formulario (formulario_id);
CREATE INDEX ix_resposta_formulario__projeto_id ON resposta_formulario (projeto_id);
CREATE UNIQUE INDEX uq_contrato__proposta_origem_id ON contrato (proposta_origem_id) WHERE excluido_em IS NULL AND proposta_origem_id IS NOT NULL;
CREATE INDEX ix_contrato__contato_id_estado ON contrato (contato_id, estado);
CREATE INDEX ix_contrato__estado_fim ON contrato (estado, fim);
CREATE INDEX ix_contrato__proposta_origem_id ON contrato (proposta_origem_id);
CREATE INDEX ix_previsao_entregaveis__item_comercial_id ON previsao_entregaveis (item_comercial_id);
CREATE INDEX ix_previsao_entregaveis__tipo_entregavel_id ON previsao_entregaveis (tipo_entregavel_id);
CREATE UNIQUE INDEX uq_medicao__item_comercial_id_periodo ON medicao (item_comercial_id, periodo) WHERE excluido_em IS NULL AND tipo = 'periodo';
CREATE INDEX ix_medicao__situacao_data_prevista ON medicao (situacao, data_prevista);
CREATE INDEX ix_medicao__item_comercial_id ON medicao (item_comercial_id);
CREATE INDEX ix_medicao__fechada_por_id ON medicao (fechada_por_id);
CREATE INDEX ix_medicao_entregavel__entregavel_id ON medicao_entregavel (entregavel_id);
CREATE INDEX ix_ajuste_medicao__medicao_id ON ajuste_medicao (medicao_id);
CREATE INDEX ix_ajuste_medicao__tipo_entregavel_id ON ajuste_medicao (tipo_entregavel_id);
CREATE UNIQUE INDEX uq_modelo_estrutura_pastas__nome ON modelo_estrutura_pastas (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_projeto__contato_id_estado ON projeto (contato_id, estado);
CREATE INDEX ix_projeto__contrato_id ON projeto (contrato_id);
CREATE INDEX ix_projeto__item_comercial_id ON projeto (item_comercial_id);
CREATE INDEX ix_projeto__servico_id ON projeto (servico_id);
CREATE INDEX ix_link__contato_id ON link (contato_id);
CREATE INDEX ix_link__projeto_id ON link (projeto_id);
CREATE INDEX ix_link__modelo_pastas_id ON link (modelo_pastas_id);
CREATE INDEX ix_nota__contato_id ON nota (contato_id);
CREATE INDEX ix_nota__projeto_id ON nota (projeto_id);
CREATE INDEX ix_nota__modelo_processo_id ON nota (modelo_processo_id);
CREATE INDEX ix_nota__processo_id ON nota (processo_id);
CREATE INDEX ix_nota__reuniao_id ON nota (reuniao_id);
CREATE INDEX ix_entregavel__dono_id_data_prevista ON entregavel (dono_id, data_prevista);
CREATE INDEX ix_entregavel__dono_id_entregue_em ON entregavel (dono_id, entregue_em);
CREATE INDEX ix_entregavel__entregue_em ON entregavel (entregue_em);
CREATE INDEX ix_entregavel__item_comercial_id_periodo ON entregavel (item_comercial_id, periodo);
CREATE INDEX ix_entregavel__situacao_data_prevista ON entregavel (situacao, data_prevista);
CREATE INDEX ix_entregavel__situacao_parcial ON entregavel (situacao) WHERE situacao IN ('previsto', 'em_producao', 'pronto');
CREATE INDEX ix_entregavel__projeto_id ON entregavel (projeto_id);
CREATE INDEX ix_entregavel__area_id ON entregavel (area_id);
CREATE INDEX ix_entregavel__marca_id ON entregavel (marca_id);
CREATE INDEX ix_entregavel__servico_id ON entregavel (servico_id);
CREATE INDEX ix_entregavel__tipo_entregavel_id ON entregavel (tipo_entregavel_id);
CREATE INDEX ix_entregavel__ajuste_origem_id ON entregavel (ajuste_origem_id);
CREATE INDEX ix_entregavel__ocorrencia_id ON entregavel (ocorrencia_id);
CREATE INDEX ix_entregavel__processo_id ON entregavel (processo_id);
CREATE INDEX ix_entregavel__tarefa_id ON entregavel (tarefa_id);
CREATE INDEX ix_entregavel__ponto_id ON entregavel (ponto_id);
CREATE UNIQUE INDEX uq_tipo_entregavel__nome ON tipo_entregavel (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_tipo_entregavel__servico_padrao_id ON tipo_entregavel (servico_padrao_id);
CREATE UNIQUE INDEX uq_modelo_tarefa__nome ON modelo_tarefa (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_versao_modelo_tarefa__modelo_id_numero ON versao_modelo_tarefa (modelo_id, numero);
CREATE UNIQUE INDEX uq_modelo_processo__nome ON modelo_processo (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_versao_modelo_processo__modelo_id_numero ON versao_modelo_processo (modelo_id, numero);
CREATE INDEX ix_versao_modelo_processo__area_padrao_id ON versao_modelo_processo (area_padrao_id);
CREATE UNIQUE INDEX uq_versao_processo_sequencia__versao_modelo_processo__583e80 ON versao_processo_sequencia (versao_modelo_processo_id, apelido);
CREATE INDEX ix_versao_processo_sequencia__modelo_tarefa_id ON versao_processo_sequencia (modelo_tarefa_id);
CREATE INDEX ix_versao_tarefa_skill__skill_id ON versao_tarefa_skill (skill_id);
CREATE INDEX ix_versao_tarefa_ferramenta__ferramenta_id ON versao_tarefa_ferramenta (ferramenta_id);
CREATE INDEX ix_versao_processo_fonte__fonte_dados_id ON versao_processo_fonte (fonte_dados_id);
CREATE UNIQUE INDEX uq_skill__nome ON skill (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_skill__caminho_repositorio ON skill (caminho_repositorio) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_ferramenta__nome ON ferramenta (nome) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_fonte_dados__chave ON fonte_dados (chave) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_area_interna__nome ON area_interna (nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_gatilho_evento__tipo_evento_ativo ON gatilho_evento (tipo_evento, ativo);
CREATE INDEX ix_gatilho_evento__modelo_processo_id ON gatilho_evento (modelo_processo_id);
CREATE UNIQUE INDEX uq_processo_aplicado__gatilho_id_evento_origem_id ON processo_aplicado (gatilho_id, evento_origem_id) WHERE excluido_em IS NULL AND evento_origem_id IS NOT NULL;
CREATE INDEX ix_processo_aplicado__dono_id_estado ON processo_aplicado (dono_id, estado);
CREATE INDEX ix_processo_aplicado__estado_tipo_prazo_prazo_final ON processo_aplicado (estado, tipo_prazo, prazo_final);
CREATE INDEX ix_processo_aplicado__ancora_estado_prioridade ON processo_aplicado (ancora, estado, prioridade);
CREATE INDEX ix_processo_aplicado__registro_origem_entidade_regist_815858 ON processo_aplicado (registro_origem_entidade, registro_origem_id);
CREATE INDEX ix_processo_aplicado__versao_modelo_id ON processo_aplicado (versao_modelo_id);
CREATE INDEX ix_processo_aplicado__projeto_id ON processo_aplicado (projeto_id);
CREATE INDEX ix_processo_aplicado__area_id ON processo_aplicado (area_id);
CREATE INDEX ix_processo_aplicado__gatilho_id ON processo_aplicado (gatilho_id);
CREATE INDEX ix_processo_aplicado__evento_origem_id ON processo_aplicado (evento_origem_id);
CREATE INDEX ix_processo_aplicado__tarefa_origem_id ON processo_aplicado (tarefa_origem_id);
CREATE INDEX ix_processo_aplicado__ligacao_origem_id ON processo_aplicado (ligacao_origem_id);
CREATE INDEX ix_ajuste__processo_id_criado_em ON ajuste (processo_id, criado_em);
CREATE UNIQUE INDEX uq_tarefa__processo_id_apelido ON tarefa (processo_id, apelido) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;
CREATE INDEX ix_tarefa__estado_modo_prioridade_prazo ON tarefa (estado, modo, prioridade, prazo);
CREATE INDEX ix_tarefa__processo_id_posicao ON tarefa (processo_id, posicao);
CREATE INDEX ix_tarefa__estado_prazo ON tarefa (estado, prazo);
CREATE INDEX ix_tarefa__dono_id_estado ON tarefa (dono_id, estado);
CREATE INDEX ix_tarefa__projeto_id ON tarefa (projeto_id);
CREATE INDEX ix_tarefa__oportunidade_id ON tarefa (oportunidade_id);
CREATE INDEX ix_tarefa__area_id ON tarefa (area_id);
CREATE INDEX ix_tarefa__versao_modelo_id ON tarefa (versao_modelo_id);
CREATE INDEX ix_tarefa__responsavel_id ON tarefa (responsavel_id);
CREATE INDEX ix_tarefa__reservada_por_id ON tarefa (reservada_por_id);
CREATE UNIQUE INDEX uq_ponto_ancoragem__processo_id_apelido ON ponto_ancoragem (processo_id, apelido) WHERE excluido_em IS NULL;
CREATE INDEX ix_ponto_ancoragem__estado_prazo_validacao ON ponto_ancoragem (estado, prazo_validacao);
CREATE INDEX ix_ponto_ancoragem__processo_id_posicao ON ponto_ancoragem (processo_id, posicao);
CREATE INDEX ix_ponto_ancoragem__liberado_por_id ON ponto_ancoragem (liberado_por_id);
CREATE INDEX ix_item_validacao__ponto_id ON item_validacao (ponto_id);
CREATE INDEX ix_item_validacao__decidido_por_id ON item_validacao (decidido_por_id);
CREATE INDEX ix_execucao__tarefa_id_inicio ON execucao (tarefa_id, inicio);
CREATE INDEX ix_execucao__resultado_inicio ON execucao (resultado, inicio);
CREATE INDEX ix_execucao__ator_id ON execucao (ator_id);
CREATE INDEX ix_execucao__sessao_id ON execucao (sessao_id);
CREATE INDEX ix_resultado_teste__ponto_id_criado_em ON resultado_teste (ponto_id, criado_em);
CREATE INDEX ix_sessao_agente__inicio ON sessao_agente (inicio);
CREATE INDEX ix_sessao_agente__ator_id ON sessao_agente (ator_id);
CREATE UNIQUE INDEX uq_ligacao_processo__processo_anterior_id_processo_se_a60763 ON ligacao_processo (processo_anterior_id, processo_seguinte_id, tipo) WHERE excluido_em IS NULL;
CREATE INDEX ix_ligacao_processo__processo_seguinte_id ON ligacao_processo (processo_seguinte_id);
CREATE INDEX ix_ligacao_processo__tipo_processo_anterior_id_parcial ON ligacao_processo (tipo, processo_anterior_id) WHERE cumprida_em IS NULL;
CREATE INDEX ix_ligacao_processo__processo_anterior_id ON ligacao_processo (processo_anterior_id);
CREATE INDEX ix_rotina__ativa ON rotina (ativa);
CREATE INDEX ix_rotina__modelo_processo_id ON rotina (modelo_processo_id);
CREATE INDEX ix_rotina__modelo_tarefa_id ON rotina (modelo_tarefa_id);
CREATE INDEX ix_rotina__dono_id ON rotina (dono_id);
CREATE INDEX ix_rotina__projeto_id ON rotina (projeto_id);
CREATE INDEX ix_rotina__area_id ON rotina (area_id);
CREATE INDEX ix_rotina__pacote_id ON rotina (pacote_id);
CREATE UNIQUE INDEX uq_ocorrencia__rotina_id_periodo ON ocorrencia (rotina_id, periodo) WHERE excluido_em IS NULL;
CREATE UNIQUE INDEX uq_ocorrencia__processo_id ON ocorrencia (processo_id) WHERE excluido_em IS NULL AND processo_id IS NOT NULL;
CREATE UNIQUE INDEX uq_ocorrencia__tarefa_id ON ocorrencia (tarefa_id) WHERE excluido_em IS NULL AND tarefa_id IS NOT NULL;
CREATE INDEX ix_ocorrencia__rotina_id ON ocorrencia (rotina_id);
CREATE INDEX ix_ocorrencia__processo_id ON ocorrencia (processo_id);
CREATE INDEX ix_ocorrencia__tarefa_id ON ocorrencia (tarefa_id);
CREATE UNIQUE INDEX uq_compromisso__id_externo ON compromisso (id_externo) WHERE excluido_em IS NULL AND id_externo IS NOT NULL;
CREATE INDEX ix_compromisso__inicio ON compromisso (inicio);
CREATE INDEX ix_compromisso__contato_id ON compromisso (contato_id);
CREATE INDEX ix_compromisso__projeto_id ON compromisso (projeto_id);
CREATE INDEX ix_compromisso__processo_id ON compromisso (processo_id);
CREATE INDEX ix_compromisso__tarefa_id ON compromisso (tarefa_id);
CREATE INDEX ix_compromisso__oportunidade_id ON compromisso (oportunidade_id);
CREATE UNIQUE INDEX uq_tipo_conteudo__marca_id_nome ON tipo_conteudo (marca_id, nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_tipo_conteudo__marca_id ON tipo_conteudo (marca_id);
CREATE UNIQUE INDEX uq_pilar__marca_id_nome ON pilar (marca_id, nome) WHERE excluido_em IS NULL;
CREATE INDEX ix_pilar__marca_id ON pilar (marca_id);
CREATE INDEX ix_regra_alternancia__marca_id ON regra_alternancia (marca_id);
CREATE UNIQUE INDEX uq_publicacao__entregavel_id ON publicacao (entregavel_id) WHERE excluido_em IS NULL;
CREATE INDEX ix_publicacao__entregavel_id ON publicacao (entregavel_id);
CREATE INDEX ix_publicacao__tipo_conteudo_id ON publicacao (tipo_conteudo_id);
CREATE INDEX ix_publicacao__pilar_id ON publicacao (pilar_id);
CREATE UNIQUE INDEX uq_reuniao__sugestao_id ON reuniao (sugestao_id) WHERE excluido_em IS NULL AND sugestao_id IS NOT NULL;
CREATE UNIQUE INDEX uq_reuniao__compromisso_id ON reuniao (compromisso_id) WHERE excluido_em IS NULL AND compromisso_id IS NOT NULL;
CREATE INDEX ix_reuniao__momento ON reuniao (momento);
CREATE INDEX ix_reuniao__sugestao_id ON reuniao (sugestao_id);
CREATE INDEX ix_reuniao__compromisso_id ON reuniao (compromisso_id);
CREATE UNIQUE INDEX uq_decisao__substituida_por_id ON decisao (substituida_por_id) WHERE excluido_em IS NULL AND substituida_por_id IS NOT NULL;
CREATE INDEX ix_decisao__reuniao_id ON decisao (reuniao_id);
CREATE INDEX ix_decisao__substituida_por_id ON decisao (substituida_por_id);
CREATE INDEX ix_decisao__contato_id ON decisao (contato_id);
CREATE INDEX ix_decisao__projeto_id ON decisao (projeto_id);
CREATE INDEX ix_decisao__modelo_processo_id ON decisao (modelo_processo_id);
CREATE INDEX ix_pergunta_aberta__estado ON pergunta_aberta (estado);
CREATE INDEX ix_pergunta_aberta__reuniao_id ON pergunta_aberta (reuniao_id);
CREATE INDEX ix_comentario__entregavel_id_criado_em ON comentario (entregavel_id, criado_em);
CREATE INDEX ix_comentario__autor_id ON comentario (autor_id);
