-- Gerado por modelo_logico/gerar_modelo_logico.py a partir de modelo_logico.py. Não editar à mão.
-- Esquema de teste (SQLite, o motor do D1). O modelo físico definitivo é a etapa 3.

PRAGMA foreign_keys = ON;

-- Ator: Quem faz alguma coisa no sistema: você, o Claude, o próprio sistema ou um cliente na Área do cliente.
CREATE TABLE ator (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('pessoa', 'agente', 'sistema', 'cliente_externo')),
  nome TEXT NOT NULL,
  email TEXT,
  contato_id TEXT REFERENCES contato(id),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ator__cliente_externo_aponta_para_o_cliente_e_so_ele CHECK ((tipo = 'cliente_externo') = (contato_id IS NOT NULL))
);

-- Credencial de acesso: Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta.
CREATE TABLE credencial_acesso (
  id TEXT PRIMARY KEY,
  ator_id TEXT REFERENCES ator(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('token_mcp', 'token_canal', 'login_cliente', 'link_proposta')),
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
  CONSTRAINT ck_credencial_acesso__link_de_proposta_aponta_para_a__e85263 CHECK (tipo <> 'link_proposta' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)),
  CONSTRAINT ck_credencial_acesso__os_outros_tipos_tem_dono CHECK (tipo = 'link_proposta' OR ator_id IS NOT NULL)
);

-- Evento de histórico: O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote.
CREATE TABLE evento_historico (
  id TEXT PRIMARY KEY,
  momento TEXT NOT NULL,
  ator_id TEXT NOT NULL REFERENCES ator(id),
  origem TEXT NOT NULL CHECK (origem IN ('ui', 'mcp', 'cron', 'evento', 'reuniao', 'canal', 'portal')),
  entidade TEXT NOT NULL,
  entidade_id TEXT NOT NULL,
  acao TEXT NOT NULL CHECK (acao IN ('criar', 'alterar', 'excluir')),
  antes TEXT CHECK (json_valid(antes)),
  depois TEXT CHECK (json_valid(depois)),
  diferenca TEXT CHECK (json_valid(diferenca)),
  sugestao_id TEXT REFERENCES sugestao(id),
  reuniao_id TEXT REFERENCES reuniao(id),
  execucao_id TEXT REFERENCES execucao(id),
  correlacao TEXT
);

-- Evento do sistema: Um fato de negócio que outras partes precisam ouvir (canal do Claude, gatilhos, lembretes). Numerados em ordem: o canal lê "a partir do nº X".
CREATE TABLE evento_sistema (
  id TEXT PRIMARY KEY,
  ordem INTEGER NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
  entidade TEXT NOT NULL,
  entidade_id TEXT NOT NULL,
  dados TEXT CHECK (json_valid(dados)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- Configuração: Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025).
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

-- Definição de campo personalizado: Um campo extra criado por você, sem mudar o banco (BM-05).
CREATE TABLE definicao_campo_personalizado (
  id TEXT PRIMARY KEY,
  aplica_a TEXT NOT NULL CHECK (aplica_a IN ('contato', 'proposta', 'contrato')),
  chave TEXT NOT NULL,
  rotulo TEXT NOT NULL,
  tipo_valor TEXT NOT NULL CHECK (tipo_valor IN ('texto', 'texto_longo', 'numero', 'dinheiro', 'data', 'booleano', 'lista', 'link')),
  opcoes TEXT CHECK (json_valid(opcoes)),
  ordem INTEGER NOT NULL DEFAULT 0,
  obrigatorio INTEGER NOT NULL DEFAULT 0 CHECK (obrigatorio IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_definicao_campo_personalizado__lista_tem_opcoes CHECK (tipo_valor <> 'lista' OR opcoes IS NOT NULL)
);

-- Sugestão: Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do Claude, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14).
CREATE TABLE sugestao (
  id TEXT PRIMARY KEY,
  autor_id TEXT NOT NULL REFERENCES ator(id),
  origem TEXT NOT NULL CHECK (origem IN ('claude', 'reuniao', 'usuario')),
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

-- Item da sugestão: Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.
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

-- Regra de lembrete: Uma regra fixa de aviso, avaliada pelo Cron (§10).
CREATE TABLE regra_lembrete (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('antes_do_prazo', 'antes_do_compromisso', 'horario_fixo', 'atraso', 'prazo_em_risco', 'evento', 'sem_atividade', 'pontos_em_aberto')),
  parametros TEXT NOT NULL CHECK (json_valid(parametros)),
  canal TEXT NOT NULL DEFAULT 'telegram' CHECK (canal IN ('telegram', 'email')),
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Notificação: Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.
CREATE TABLE notificacao (
  id TEXT PRIMARY KEY,
  regra_id TEXT NOT NULL REFERENCES regra_lembrete(id),
  entidade TEXT,
  entidade_id TEXT,
  canal TEXT NOT NULL CHECK (canal IN ('telegram', 'email')),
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

-- Indicador do mês: Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês.
CREATE TABLE indicador_mensal (
  id TEXT PRIMARY KEY,
  periodo TEXT NOT NULL,
  indicador TEXT NOT NULL CHECK (indicador IN ('leads_novos', 'propostas_enviadas', 'negociacoes_ganhas', 'negociacoes_perdidas', 'valor_ganho_centavos', 'recebido_centavos', 'em_atraso_centavos', 'entregues', 'entregues_no_prazo', 'extras', 'tarefas_concluidas_voce', 'tarefas_concluidas_claude', 'falhas_claude')),
  recorte TEXT NOT NULL DEFAULT 'total' CHECK (recorte IN ('total', 'funil', 'servico', 'contato')),
  recorte_id TEXT,
  rotulo TEXT,
  valor INTEGER NOT NULL,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_indicador_mensal__total_nao_tem_recorte CHECK ((recorte = 'total') = (recorte_id IS NULL))
);

-- Contato: O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só).
CREATE TABLE contato (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL DEFAULT 'externo' CHECK (tipo IN ('interno', 'externo')),
  situacao TEXT CHECK (situacao IN ('lead', 'cliente', 'ex_cliente')),
  nome_pessoa TEXT,
  empresa TEXT,
  instagram TEXT,
  telefone TEXT,
  email TEXT,
  origem_lead TEXT,
  observacoes TEXT,
  ficha TEXT,
  campos_extra TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(campos_extra)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_contato__so_o_externo_tem_situacao CHECK ((tipo = 'interno') = (situacao IS NULL)),
  CONSTRAINT ck_contato__um_identificador_qualquer_d_031 CHECK (COALESCE(nome_pessoa, empresa, instagram, telefone, email) IS NOT NULL)
);

-- ligação: As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta.
CREATE TABLE contato_etiqueta (
  contato_id TEXT NOT NULL REFERENCES contato(id),
  etiqueta TEXT NOT NULL,
  PRIMARY KEY (contato_id, etiqueta)
);

-- Marca: A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua.
CREATE TABLE marca (
  id TEXT PRIMARY KEY,
  contato_id TEXT NOT NULL REFERENCES contato(id),
  nome TEXT NOT NULL,
  posicionamento TEXT,
  mensagem TEXT,
  tom_de_voz TEXT,
  identidade_visual_texto TEXT,
  identidade_visual_link TEXT,
  guia_de_marca_link TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Serviço: O catálogo do que a empresa vende.
CREATE TABLE servico (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  modelo_processo_id TEXT REFERENCES modelo_processo(id),
  pagina_padrao_id TEXT REFERENCES modelo_pagina(id),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Funil: Um quadro de negociações (Vendas, Parcerias).
CREATE TABLE funil (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Etapa do funil: Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062).
CREATE TABLE etapa_funil (
  id TEXT PRIMARY KEY,
  funil_id TEXT NOT NULL REFERENCES funil(id),
  nome TEXT NOT NULL,
  ordem INTEGER NOT NULL,
  probabilidade INTEGER,
  dias_ate_parado INTEGER,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_etapa_funil__probabilidade_de_0_a_100 CHECK (probabilidade IS NULL OR probabilidade BETWEEN 0 AND 100)
);

-- Oportunidade: Uma negociação com um contato, num funil.
CREATE TABLE oportunidade (
  id TEXT PRIMARY KEY,
  contato_id TEXT NOT NULL REFERENCES contato(id),
  funil_id TEXT NOT NULL REFERENCES funil(id),
  etapa_id TEXT REFERENCES etapa_funil(id),
  titulo TEXT NOT NULL,
  valor_estimado INTEGER,
  situacao TEXT NOT NULL DEFAULT 'aberta' CHECK (situacao IN ('aberta', 'ganha', 'perdida')),
  motivo_perda TEXT,
  fechada_em TEXT,
  ultima_atividade_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_oportunidade__aberta_esta_numa_etapa_fechada_nao CHECK ((situacao = 'aberta') = (etapa_id IS NOT NULL)),
  CONSTRAINT ck_oportunidade__fechada_tem_data CHECK (situacao = 'aberta' OR fechada_em IS NOT NULL),
  CONSTRAINT ck_oportunidade__perdida_tem_motivo CHECK (situacao <> 'perdida' OR motivo_perda IS NOT NULL)
);

-- Proposta: O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4).
CREATE TABLE proposta (
  id TEXT PRIMARY KEY,
  oportunidade_id TEXT NOT NULL REFERENCES oportunidade(id),
  versao INTEGER NOT NULL DEFAULT 1,
  estado TEXT NOT NULL DEFAULT 'rascunho' CHECK (estado IN ('rascunho', 'enviada', 'aceita', 'recusada', 'substituida')),
  nome_exibido TEXT,
  titulo TEXT NOT NULL,
  subtitulo TEXT,
  escopo TEXT,
  prazo_entrega TEXT,
  mostrar_valores_por_item INTEGER NOT NULL DEFAULT 1 CHECK (mostrar_valores_por_item IN (0, 1)),
  pagina_id TEXT REFERENCES modelo_pagina(id),
  condicoes_id TEXT REFERENCES modelo_condicoes_comerciais(id),
  enviada_em TEXT,
  aceita_em TEXT,
  aceita_como TEXT,
  validade TEXT,
  campos_extra TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(campos_extra)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_proposta__aceita_tem_data CHECK (estado <> 'aceita' OR aceita_em IS NOT NULL),
  CONSTRAINT ck_proposta__enviada_tem_data CHECK (estado = 'rascunho' OR enviada_em IS NOT NULL)
);

-- Item comercial: Uma linha de valor de uma proposta ou de um contrato.
CREATE TABLE item_comercial (
  id TEXT PRIMARY KEY,
  proposta_id TEXT REFERENCES proposta(id),
  contrato_id TEXT REFERENCES contrato(id),
  ordem INTEGER NOT NULL,
  servico_id TEXT REFERENCES servico(id),
  descricao TEXT NOT NULL,
  quantidade REAL NOT NULL DEFAULT 1,
  valor INTEGER NOT NULL,
  periodicidade TEXT CHECK (periodicidade IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_item_comercial__exatamente_um_entre_proposta_e_con_0f05e1 CHECK ((proposta_id IS NULL) <> (contrato_id IS NULL))
);

-- Parcela: Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043).
CREATE TABLE parcela (
  id TEXT PRIMARY KEY,
  proposta_id TEXT REFERENCES proposta(id),
  contrato_id TEXT REFERENCES contrato(id),
  ordem INTEGER NOT NULL,
  descricao TEXT NOT NULL,
  valor INTEGER NOT NULL,
  prazo TEXT,
  paga INTEGER NOT NULL DEFAULT 0 CHECK (paga IN (0, 1)),
  paga_em TEXT,
  medicao_id TEXT REFERENCES medicao(id),
  ajuste_origem_id TEXT REFERENCES ajuste_medicao(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_parcela__exatamente_um_entre_proposta_e_contrato_a_8 CHECK ((proposta_id IS NULL) <> (contrato_id IS NULL)),
  CONSTRAINT ck_parcela__paga_tem_a_data_do_pagamento CHECK (NOT paga OR paga_em IS NOT NULL),
  CONSTRAINT ck_parcela__medicao_e_ajuste_so_em_parcela_de_contrato CHECK (contrato_id IS NOT NULL OR (medicao_id IS NULL AND ajuste_origem_id IS NULL))
);

-- Abertura da proposta: Cada vez que o cliente abre a proposta (registrada pela Área do cliente).
CREATE TABLE abertura_proposta (
  id TEXT PRIMARY KEY,
  proposta_id TEXT NOT NULL REFERENCES proposta(id),
  dispositivo TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- Modelo de condições comerciais: Atalho que você aplica para preencher itens e parcelas.
CREATE TABLE modelo_condicoes_comerciais (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  conteudo TEXT NOT NULL CHECK (json_valid(conteudo)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Modelo de página: O padrão das páginas que o cliente vê na Área do cliente.
CREATE TABLE modelo_pagina (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('envelope', 'proposta', 'onboarding')),
  servico_id TEXT REFERENCES servico(id),
  nome TEXT NOT NULL,
  conteudo TEXT NOT NULL CHECK (json_valid(conteudo)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Formulário: Um formulário de perguntas, como o briefing.
CREATE TABLE formulario (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  servico_id TEXT REFERENCES servico(id),
  perguntas TEXT NOT NULL CHECK (json_valid(perguntas)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Resposta de formulário: As respostas de um contato a um formulário: fonte de dados dos processos.
CREATE TABLE resposta_formulario (
  id TEXT PRIMARY KEY,
  formulario_id TEXT NOT NULL REFERENCES formulario(id),
  contato_id TEXT NOT NULL REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  respostas TEXT NOT NULL CHECK (json_valid(respostas)),
  preenchida_por TEXT NOT NULL CHECK (preenchida_por IN ('cliente', 'usuario')),
  enviada_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Contrato: O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa.
CREATE TABLE contrato (
  id TEXT PRIMARY KEY,
  contato_id TEXT NOT NULL REFERENCES contato(id),
  proposta_origem_id TEXT REFERENCES proposta(id),
  titulo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'rascunho' CHECK (estado IN ('rascunho', 'vigente', 'pausado', 'finalizado', 'cancelado')),
  inicio TEXT,
  fim TEXT,
  assinatura_exigida INTEGER NOT NULL DEFAULT 0 CHECK (assinatura_exigida IN (0, 1)),
  assinado_em TEXT,
  documento_link TEXT,
  visivel_ao_cliente INTEGER NOT NULL DEFAULT 0 CHECK (visivel_ao_cliente IN (0, 1)),
  campos_extra TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(campos_extra)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_contrato__fim_depois_do_inicio CHECK (fim IS NULL OR inicio IS NULL OR fim >= inicio),
  CONSTRAINT ck_contrato__vigente_tem_inicio CHECK (estado IN ('rascunho', 'cancelado') OR inicio IS NOT NULL)
);

-- Previsão de entregáveis: O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038).
CREATE TABLE previsao_entregaveis (
  id TEXT PRIMARY KEY,
  item_comercial_id TEXT NOT NULL REFERENCES item_comercial(id),
  tipo_entregavel_id TEXT REFERENCES tipo_entregavel(id),
  descricao TEXT,
  quantidade INTEGER NOT NULL,
  por_periodo TEXT CHECK (por_periodo IN ('semanal', 'quinzenal', 'mensal', 'bimestral', 'trimestral', 'semestral', 'anual')),
  prazo TEXT,
  preferencia_saldo TEXT CHECK (preferencia_saldo IN ('passa', 'perde', 'compensa', 'cobra', 'outra')),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_previsao_entregaveis__quantidade_positiva CHECK (quantidade > 0)
);

-- Medição: Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043).
CREATE TABLE medicao (
  id TEXT PRIMARY KEY,
  item_comercial_id TEXT NOT NULL REFERENCES item_comercial(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('periodo', 'entrega')),
  periodo TEXT,
  quando TEXT CHECK (quando IN ('data', 'apos_entrega')),
  data_prevista TEXT,
  situacao TEXT NOT NULL DEFAULT 'aberta' CHECK (situacao IN ('aberta', 'fechada')),
  resultado TEXT CHECK (json_valid(resultado)),
  fechada_em TEXT,
  fechada_por_id TEXT REFERENCES ator(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_medicao__periodo_so_e_sempre_no_tipo_periodo CHECK ((tipo = 'periodo') = (periodo IS NOT NULL)),
  CONSTRAINT ck_medicao__a_medicao_de_entrega_diz_quando CHECK ((tipo = 'entrega') = (quando IS NOT NULL)),
  CONSTRAINT ck_medicao__medicao_em_data_tem_a_data CHECK (quando IS NULL OR quando <> 'data' OR data_prevista IS NOT NULL),
  CONSTRAINT ck_medicao__fechada_diz_quando_e_quem CHECK (situacao = 'aberta' OR (fechada_em IS NOT NULL AND fechada_por_id IS NOT NULL))
);

-- ligação: Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084.
CREATE TABLE medicao_entregavel (
  medicao_id TEXT NOT NULL REFERENCES medicao(id),
  entregavel_id TEXT NOT NULL REFERENCES entregavel(id),
  PRIMARY KEY (medicao_id, entregavel_id)
);

-- Ajuste da medição: Cada decisão sua no fechamento sobre uma diferença.
CREATE TABLE ajuste_medicao (
  id TEXT PRIMARY KEY,
  medicao_id TEXT NOT NULL REFERENCES medicao(id),
  tipo_entregavel_id TEXT REFERENCES tipo_entregavel(id),
  quantidade INTEGER NOT NULL,
  decisao TEXT NOT NULL CHECK (decisao IN ('passa', 'perde', 'compensa', 'cobra', 'outra')),
  justificativa TEXT,
  periodo_destino TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ajuste_medicao__passa_adiante_diz_para_onde CHECK (decisao <> 'passa' OR periodo_destino IS NOT NULL)
);

-- Modelo de estrutura de pastas: A árvore padrão de pastas que o sistema cria no Drive.
CREATE TABLE modelo_estrutura_pastas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  arvore TEXT NOT NULL CHECK (json_valid(arvore)),
  quando_criar TEXT CHECK (quando_criar IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Projeto: Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037).
CREATE TABLE projeto (
  id TEXT PRIMARY KEY,
  contato_id TEXT NOT NULL REFERENCES contato(id),
  contrato_id TEXT REFERENCES contrato(id),
  item_comercial_id TEXT REFERENCES item_comercial(id),
  servico_id TEXT REFERENCES servico(id),
  nome TEXT NOT NULL,
  descricao TEXT,
  estado TEXT NOT NULL DEFAULT 'planejado' CHECK (estado IN ('planejado', 'em_andamento', 'pausado', 'finalizado')),
  inicio_previsto TEXT,
  fim_previsto TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Link: Pasta do Drive, Figma, documento e outros links, do contato ou do projeto.
CREATE TABLE link (
  id TEXT PRIMARY KEY,
  contato_id TEXT REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('pasta_drive', 'figma', 'documento', 'outro')),
  titulo TEXT NOT NULL,
  descricao TEXT,
  endereco TEXT NOT NULL,
  id_drive TEXT,
  principal INTEGER NOT NULL DEFAULT 0 CHECK (principal IN (0, 1)),
  modelo_pastas_id TEXT REFERENCES modelo_estrutura_pastas(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_link__exatamente_um_entre_contato_e_projeto_a_8 CHECK ((contato_id IS NULL) <> (projeto_id IS NULL))
);

-- Nota: Anotação ou aprendizado, com um único dono.
CREATE TABLE nota (
  id TEXT PRIMARY KEY,
  contato_id TEXT REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  modelo_processo_id TEXT REFERENCES modelo_processo(id),
  processo_id TEXT REFERENCES processo_aplicado(id),
  tipo TEXT NOT NULL DEFAULT 'anotacao' CHECK (tipo IN ('anotacao', 'aprendizado')),
  texto TEXT NOT NULL,
  reuniao_id TEXT REFERENCES reuniao(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_nota__exatamente_um_dono_a_8 CHECK ((CASE WHEN contato_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN projeto_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN modelo_processo_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN processo_id IS NULL THEN 0 ELSE 1 END) = 1)
);

-- Entregável: A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva.
CREATE TABLE entregavel (
  id TEXT PRIMARY KEY,
  dono_id TEXT NOT NULL REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  area_id TEXT REFERENCES area_interna(id),
  marca_id TEXT REFERENCES marca(id),
  servico_id TEXT REFERENCES servico(id),
  tipo_entregavel_id TEXT REFERENCES tipo_entregavel(id),
  titulo TEXT NOT NULL,
  descricao TEXT,
  situacao TEXT NOT NULL DEFAULT 'previsto' CHECK (situacao IN ('previsto', 'em_producao', 'pronto', 'entregue', 'cancelado')),
  data_prevista TEXT,
  entregue_em TEXT,
  valido_ate TEXT,
  item_comercial_id TEXT REFERENCES item_comercial(id),
  periodo TEXT,
  relacao_pacote TEXT CHECK (relacao_pacote IN ('do_pacote', 'extra')),
  motivo_extra TEXT,
  ajuste_origem_id TEXT REFERENCES ajuste_medicao(id),
  ocorrencia_id TEXT REFERENCES ocorrencia(id),
  processo_id TEXT REFERENCES processo_aplicado(id),
  tarefa_id TEXT REFERENCES tarefa(id),
  ponto_id TEXT REFERENCES ponto_ancoragem(id),
  endereco TEXT,
  visivel_ao_cliente INTEGER NOT NULL DEFAULT 0 CHECK (visivel_ao_cliente IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_entregavel__extra_tem_motivo_r15 CHECK (relacao_pacote IS NULL OR relacao_pacote <> 'extra' OR motivo_extra IS NOT NULL),
  CONSTRAINT ck_entregavel__relacao_com_o_pacote_so_com_item CHECK (relacao_pacote IS NULL OR item_comercial_id IS NOT NULL),
  CONSTRAINT ck_entregavel__entregue_tem_data CHECK (situacao <> 'entregue' OR entregue_em IS NOT NULL)
);

-- Tipo de entregável: Cadastro livre: imagem, carrossel, vídeo, logo, site…
CREATE TABLE tipo_entregavel (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  servico_padrao_id TEXT REFERENCES servico(id),
  vai_para_rede INTEGER NOT NULL DEFAULT 0 CHECK (vai_para_rede IN (0, 1)),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Modelo de Tarefa: A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088).
CREATE TABLE modelo_tarefa (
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

-- Versão do Modelo de Tarefa: Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088).
CREATE TABLE versao_modelo_tarefa (
  id TEXT PRIMARY KEY,
  modelo_id TEXT NOT NULL REFERENCES modelo_tarefa(id),
  numero INTEGER NOT NULL,
  objetivo TEXT NOT NULL,
  entradas TEXT NOT NULL CHECK (json_valid(entradas)),
  saidas TEXT NOT NULL CHECK (json_valid(saidas)),
  passos TEXT NOT NULL CHECK (json_valid(passos)),
  criterios_qualidade TEXT CHECK (json_valid(criterios_qualidade)),
  duracao_padrao INTEGER,
  modo_padrao TEXT NOT NULL DEFAULT 'manual' CHECK (modo_padrao IN ('manual', 'ia')),
  apta_para_ia INTEGER NOT NULL DEFAULT 0 CHECK (apta_para_ia IN (0, 1)),
  usa_skills INTEGER NOT NULL DEFAULT 1 CHECK (usa_skills IN (0, 1)),
  efeitos TEXT CHECK (json_valid(efeitos)),
  contexto_padrao TEXT NOT NULL DEFAULT 'novo' CHECK (contexto_padrao IN ('novo', 'continua')),
  modelo_ia TEXT,
  tentativas_ia INTEGER NOT NULL DEFAULT 1,
  publicada_em TEXT NOT NULL,
  nota_mudanca TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  CONSTRAINT ck_versao_modelo_tarefa__pelo_menos_uma_tentativa CHECK (tentativas_ia >= 1)
);

-- Modelo de Processo: A identidade de um molde de processo.
CREATE TABLE modelo_processo (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  situacao TEXT NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'arquivado')),
  versao_atual INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Versão do Modelo de Processo: Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088).
CREATE TABLE versao_modelo_processo (
  id TEXT PRIMARY KEY,
  modelo_id TEXT NOT NULL REFERENCES modelo_processo(id),
  numero INTEGER NOT NULL,
  parametros TEXT CHECK (json_valid(parametros)),
  sequencia TEXT NOT NULL CHECK (json_valid(sequencia)),
  dono_padrao TEXT CHECK (dono_padrao IN ('empresa')),
  area_padrao_id TEXT REFERENCES area_interna(id),
  agendamento_padrao TEXT CHECK (json_valid(agendamento_padrao)),
  processos_ligados TEXT CHECK (json_valid(processos_ligados)),
  publicada_em TEXT NOT NULL,
  nota_mudanca TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- ligação: Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para "que processos usam esta tarefa". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088).
CREATE TABLE versao_processo_sequencia (
  versao_modelo_processo_id TEXT NOT NULL REFERENCES versao_modelo_processo(id),
  ordem INTEGER NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('tarefa', 'ponto')),
  apelido TEXT NOT NULL,
  modelo_tarefa_id TEXT REFERENCES modelo_tarefa(id),
  PRIMARY KEY (versao_modelo_processo_id, ordem),
  CONSTRAINT ck_versao_processo_sequencia__tarefa_aponta_para_o_mo_8f0f63 CHECK ((tipo = 'tarefa') = (modelo_tarefa_id IS NOT NULL))
);

-- ligação: As Skills que cada versão de tarefa usa.
CREATE TABLE versao_tarefa_skill (
  versao_modelo_tarefa_id TEXT NOT NULL REFERENCES versao_modelo_tarefa(id),
  skill_id TEXT NOT NULL REFERENCES skill(id),
  PRIMARY KEY (versao_modelo_tarefa_id, skill_id)
);

-- ligação: As ferramentas que os passos de cada versão de tarefa usam.
CREATE TABLE versao_tarefa_ferramenta (
  versao_modelo_tarefa_id TEXT NOT NULL REFERENCES versao_modelo_tarefa(id),
  ferramenta_id TEXT NOT NULL REFERENCES ferramenta(id),
  PRIMARY KEY (versao_modelo_tarefa_id, ferramenta_id)
);

-- ligação: As fontes de dados que cada versão de processo referencia.
CREATE TABLE versao_processo_fonte (
  versao_modelo_processo_id TEXT NOT NULL REFERENCES versao_modelo_processo(id),
  fonte_dados_id TEXT NOT NULL REFERENCES fonte_dados(id),
  PRIMARY KEY (versao_modelo_processo_id, fonte_dados_id)
);

-- Skill: Pasta com SKILL.md no repositório, cadastrada no sistema (D-032).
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

-- Ferramenta: O catálogo de ferramentas dos passos (D-019).
CREATE TABLE ferramenta (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT,
  link TEXT,
  conector TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Fonte de dados: O catálogo do que os processos referenciam com {{fonte.caminho}}.
CREATE TABLE fonte_dados (
  id TEXT PRIMARY KEY,
  chave TEXT NOT NULL,
  descricao TEXT,
  caminhos TEXT NOT NULL CHECK (json_valid(caminhos)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Área interna: Marketing, Comercial, Administrativo…
CREATE TABLE area_interna (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Gatilho por evento: A regra "quando acontecer X, aplique o processo Y" (D-024).
CREATE TABLE gatilho_evento (
  id TEXT PRIMARY KEY,
  tipo_evento TEXT NOT NULL CHECK (tipo_evento IN ('tarefa_pronta', 'ponto_aguardando_validacao', 'ponto_aprovado', 'proposta_aceita', 'pagamento_confirmado', 'entregavel_ganhou_data', 'contrato_perto_do_fim', 'medicao_pronta_para_fechar', 'testes_esgotados', 'processo_iniciado', 'processo_concluido', 'tarefa_falhou', 'registro_criado', 'registro_alterado')),
  filtro TEXT CHECK (json_valid(filtro)),
  modelo_processo_id TEXT NOT NULL REFERENCES modelo_processo(id),
  preenchimento TEXT NOT NULL CHECK (json_valid(preenchimento)),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Processo aplicado: A cópia de uma versão de um Modelo de Processo, em uso, com um dono.
CREATE TABLE processo_aplicado (
  id TEXT PRIMARY KEY,
  versao_modelo_id TEXT NOT NULL REFERENCES versao_modelo_processo(id),
  snapshot TEXT NOT NULL CHECK (json_valid(snapshot)),
  dono_id TEXT NOT NULL REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  area_id TEXT REFERENCES area_interna(id),
  parametros TEXT CHECK (json_valid(parametros)),
  estado TEXT NOT NULL DEFAULT 'planejado' CHECK (estado IN ('planejado', 'em_andamento', 'concluido', 'dispensado')),
  motivo_dispensa TEXT,
  ancora TEXT NOT NULL CHECK (ancora IN ('inicio', 'entrega', 'nenhuma')),
  origem_ancora TEXT CHECK (origem_ancora IN ('manual', 'evento', 'recorrencia', 'registro', 'ligacao')),
  direcao TEXT CHECK (direcao IN ('para_frente', 'para_tras')),
  tipo_prazo TEXT NOT NULL CHECK (tipo_prazo IN ('rigido', 'flexivel')),
  data_ancora TEXT,
  inicio TEXT,
  prazo_final TEXT,
  prioridade INTEGER,
  data_meta TEXT,
  origem TEXT NOT NULL DEFAULT 'manual' CHECK (origem IN ('manual', 'rotina', 'gatilho', 'efeito_de_tarefa', 'sugestao', 'ligacao')),
  gatilho_id TEXT REFERENCES gatilho_evento(id),
  evento_origem_id TEXT REFERENCES evento_sistema(id),
  tarefa_origem_id TEXT REFERENCES tarefa(id),
  registro_origem_entidade TEXT,
  registro_origem_id TEXT,
  ligacao_origem_id TEXT REFERENCES ligacao_processo(id),
  nivel INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_processo_aplicado__dispensado_tem_motivo CHECK (estado <> 'dispensado' OR motivo_dispensa IS NOT NULL),
  CONSTRAINT ck_processo_aplicado__ligacao_diz_qual_ligacao_e_so_e_bfc1b4 CHECK ((origem = 'ligacao') = (ligacao_origem_id IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__nivel_nao_negativo CHECK (nivel >= 0),
  CONSTRAINT ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb CHECK ((ancora = 'nenhuma') = (direcao IS NULL)),
  CONSTRAINT ck_processo_aplicado__gatilho_diz_qual_evento CHECK (origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)),
  CONSTRAINT ck_processo_aplicado__efeito_de_tarefa_diz_qual_tarefa CHECK (origem <> 'efeito_de_tarefa' OR tarefa_origem_id IS NOT NULL)
);

-- Ajuste: Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.
CREATE TABLE ajuste (
  id TEXT PRIMARY KEY,
  processo_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  operacao TEXT NOT NULL CHECK (operacao IN ('adicionar', 'remover', 'alterar_prazo', 'alterar_tipo_prazo', 'alterar_modo', 'desativar_skills', 'liberar_ponto', 'alterar_testes', 'alterar_contexto', 'alterar_modelo_ia', 'alterar_tentativas_ia', 'ligar_processo')),
  alvo TEXT NOT NULL,
  valor TEXT CHECK (json_valid(valor)),
  justificativa TEXT NOT NULL,
  por_onde TEXT NOT NULL CHECK (por_onde IN ('editor', 'texto', 'json', 'sugestao')),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id)
);

-- Tarefa: Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo).
CREATE TABLE tarefa (
  id TEXT PRIMARY KEY,
  processo_id TEXT REFERENCES processo_aplicado(id),
  dono_id TEXT REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  oportunidade_id TEXT REFERENCES oportunidade(id),
  area_id TEXT REFERENCES area_interna(id),
  versao_modelo_id TEXT NOT NULL REFERENCES versao_modelo_tarefa(id),
  apelido TEXT,
  posicao INTEGER,
  estado TEXT NOT NULL DEFAULT 'bloqueada' CHECK (estado IN ('bloqueada', 'pronta', 'aguardando_entrada', 'em_andamento', 'concluida', 'concluida_por_ia', 'dispensada')),
  modo TEXT NOT NULL DEFAULT 'manual' CHECK (modo IN ('manual', 'ia')),
  prazo TEXT,
  inicio_previsto TEXT,
  prioridade INTEGER,
  responsavel_id TEXT REFERENCES ator(id),
  estimativa INTEGER,
  entradas_resolvidas TEXT CHECK (json_valid(entradas_resolvidas)),
  saidas TEXT CHECK (json_valid(saidas)),
  entrada_faltando TEXT CHECK (json_valid(entrada_faltando)),
  reservada_por_id TEXT REFERENCES ator(id),
  reservada_ate TEXT,
  usa_skills INTEGER NOT NULL DEFAULT 1 CHECK (usa_skills IN (0, 1)),
  contexto TEXT CHECK (json_valid(contexto)),
  modelo_ia TEXT,
  tentativas_ia INTEGER NOT NULL DEFAULT 1,
  tentativas_ia_usadas INTEGER NOT NULL DEFAULT 0,
  motivo_falha TEXT,
  motivo_reabertura TEXT,
  motivo_dispensa TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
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

-- Item de validação: Cada conferência dentro do ponto.
CREATE TABLE item_validacao (
  id TEXT PRIMARY KEY,
  ponto_id TEXT NOT NULL REFERENCES ponto_ancoragem(id),
  texto TEXT NOT NULL,
  origem TEXT NOT NULL DEFAULT 'usuario' CHECK (origem IN ('usuario', 'cliente')),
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

-- Execução: Cada vez que alguém trabalha numa tarefa, você ou o Claude.
CREATE TABLE execucao (
  id TEXT PRIMARY KEY,
  tarefa_id TEXT NOT NULL REFERENCES tarefa(id),
  ator_id TEXT NOT NULL REFERENCES ator(id),
  sessao_id TEXT REFERENCES sessao_agente(id),
  inicio TEXT NOT NULL,
  fim TEXT,
  resultado TEXT CHECK (resultado IN ('entregue', 'falhou', 'interrompida')),
  entradas_usadas TEXT CHECK (json_valid(entradas_usadas)),
  saidas TEXT CHECK (json_valid(saidas)),
  ferramenta TEXT CHECK (ferramenta IN ('claude_code', 'codex')),
  modelo TEXT,
  consumo TEXT CHECK (json_valid(consumo)),
  ferramenta_e_prompt TEXT CHECK (json_valid(ferramenta_e_prompt)),
  motivo_falha TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_execucao__terminada_tem_fim CHECK (resultado IS NULL OR fim IS NOT NULL),
  CONSTRAINT ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta CHECK (sessao_id IS NULL OR ferramenta IS NOT NULL),
  CONSTRAINT ck_execucao__falha_tem_motivo CHECK (resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL)
);

-- Resultado de teste: Cada vez que um hook de um ponto roda (D-042).
CREATE TABLE resultado_teste (
  id TEXT PRIMARY KEY,
  ponto_id TEXT NOT NULL REFERENCES ponto_ancoragem(id),
  hook TEXT NOT NULL,
  tentativa INTEGER NOT NULL,
  passou INTEGER NOT NULL CHECK (passou IN (0, 1)),
  motivo TEXT,
  tarefas_devolvidas TEXT NOT NULL CHECK (json_valid(tarefas_devolvidas)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  CONSTRAINT ck_resultado_teste__falha_tem_motivo CHECK (passou OR motivo IS NOT NULL)
);

-- Sessão do agente: Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude).
CREATE TABLE sessao_agente (
  id TEXT PRIMARY KEY,
  ator_id TEXT NOT NULL REFERENCES ator(id),
  ferramenta TEXT NOT NULL DEFAULT 'claude_code' CHECK (ferramenta IN ('claude_code', 'codex')),
  acionada_por TEXT NOT NULL CHECK (acionada_por IN ('canal', 'telegram', 'botao', 'rotina')),
  inicio TEXT NOT NULL,
  fim TEXT,
  tarefas_feitas INTEGER NOT NULL DEFAULT 0,
  motivo_parada TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Ligação entre processos: A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049).
CREATE TABLE ligacao_processo (
  id TEXT PRIMARY KEY,
  processo_anterior_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  processo_seguinte_id TEXT NOT NULL REFERENCES processo_aplicado(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('termino_inicio', 'inicio_inicio', 'termino_termino', 'inicio_termino')),
  folga_dias INTEGER NOT NULL DEFAULT 0,
  origem TEXT NOT NULL CHECK (origem IN ('modelo', 'ajuste', 'sugestao')),
  cumprida_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ligacao_processo__um_processo_nao_se_liga_a_ele_mesmo CHECK (processo_anterior_id <> processo_seguinte_id)
);

-- Rotina: O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período.
CREATE TABLE rotina (
  id TEXT PRIMARY KEY,
  modelo_processo_id TEXT REFERENCES modelo_processo(id),
  modelo_tarefa_id TEXT REFERENCES modelo_tarefa(id),
  dono_id TEXT NOT NULL REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  area_id TEXT REFERENCES area_interna(id),
  pacote_id TEXT REFERENCES item_comercial(id),
  parametros TEXT CHECK (json_valid(parametros)),
  recorrencia TEXT NOT NULL CHECK (json_valid(recorrencia)),
  inicio TEXT NOT NULL,
  fim TEXT,
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_rotina__exatamente_um_entre_modelo_de_processo_e_d_35b107 CHECK ((modelo_processo_id IS NULL) <> (modelo_tarefa_id IS NULL))
);

-- Ocorrência: Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.
CREATE TABLE ocorrencia (
  id TEXT PRIMARY KEY,
  rotina_id TEXT NOT NULL REFERENCES rotina(id),
  periodo TEXT NOT NULL,
  processo_id TEXT REFERENCES processo_aplicado(id),
  tarefa_id TEXT REFERENCES tarefa(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_ocorrencia__exatamente_um_entre_processo_e_tarefa_a_8 CHECK ((processo_id IS NULL) <> (tarefa_id IS NULL))
);

-- Compromisso: O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5).
CREATE TABLE compromisso (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT,
  inicio TEXT NOT NULL,
  fim TEXT,
  dia_inteiro INTEGER NOT NULL DEFAULT 0 CHECK (dia_inteiro IN (0, 1)),
  fuso TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  recorrencia TEXT,
  lembretes TEXT CHECK (json_valid(lembretes)),
  participantes TEXT CHECK (json_valid(participantes)),
  local_ou_link TEXT,
  contato_id TEXT REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  processo_id TEXT REFERENCES processo_aplicado(id),
  tarefa_id TEXT REFERENCES tarefa(id),
  oportunidade_id TEXT REFERENCES oportunidade(id),
  id_externo TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_compromisso__fim_depois_do_inicio CHECK (fim IS NULL OR fim >= inicio)
);

-- Tipo de conteúdo: Os tipos de post de uma marca.
CREATE TABLE tipo_conteudo (
  id TEXT PRIMARY KEY,
  marca_id TEXT NOT NULL REFERENCES marca(id),
  nome TEXT NOT NULL,
  descricao TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Pilar: Os temas de uma marca.
CREATE TABLE pilar (
  id TEXT PRIMARY KEY,
  marca_id TEXT NOT NULL REFERENCES marca(id),
  nome TEXT NOT NULL,
  descricao TEXT,
  proporcao_alvo INTEGER,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_pilar__proporcao_de_0_a_100 CHECK (proporcao_alvo IS NULL OR proporcao_alvo BETWEEN 0 AND 100)
);

-- Regra de alternância: Uma regra sobre a distribuição dos conteúdos.
CREATE TABLE regra_alternancia (
  id TEXT PRIMARY KEY,
  marca_id TEXT NOT NULL REFERENCES marca(id),
  tipo_regra TEXT NOT NULL CHECK (tipo_regra IN ('nao_repetir_tipo_seguido')),
  parametros TEXT CHECK (json_valid(parametros)),
  ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Publicação: O complemento de rede social de um entregável (D-038).
CREATE TABLE publicacao (
  id TEXT PRIMARY KEY,
  entregavel_id TEXT NOT NULL REFERENCES entregavel(id),
  rede TEXT NOT NULL DEFAULT 'instagram',
  perfil TEXT,
  tipo_conteudo_id TEXT REFERENCES tipo_conteudo(id),
  pilar_id TEXT REFERENCES pilar(id),
  legenda TEXT,
  descricao_visual TEXT,
  link_publicacao TEXT,
  metricas TEXT CHECK (json_valid(metricas)),
  metricas_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Reunião: Uma conversa assistida com o Claude.
CREATE TABLE reuniao (
  id TEXT PRIMARY KEY,
  momento TEXT NOT NULL,
  assunto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'aberta' CHECK (estado IN ('aberta', 'encerrada')),
  briefing_usado TEXT CHECK (json_valid(briefing_usado)),
  ata TEXT,
  sugestao_id TEXT REFERENCES sugestao(id),
  compromisso_id TEXT REFERENCES compromisso(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

-- Decisão: Uma decisão de negócio.
CREATE TABLE decisao (
  id TEXT PRIMARY KEY,
  texto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'proposta' CHECK (estado IN ('proposta', 'validada', 'substituida')),
  reuniao_id TEXT REFERENCES reuniao(id),
  substituida_por_id TEXT REFERENCES decisao(id),
  contato_id TEXT REFERENCES contato(id),
  projeto_id TEXT REFERENCES projeto(id),
  modelo_processo_id TEXT REFERENCES modelo_processo(id),
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_decisao__substituida_diz_por_qual CHECK ((estado = 'substituida') = (substituida_por_id IS NOT NULL))
);

-- Pergunta em aberto: Uma dúvida que ficou de uma reunião e volta no briefing seguinte.
CREATE TABLE pergunta_aberta (
  id TEXT PRIMARY KEY,
  texto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'aberta' CHECK (estado IN ('aberta', 'respondida', 'descartada')),
  reuniao_id TEXT REFERENCES reuniao(id),
  resposta TEXT,
  respondida_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT ck_pergunta_aberta__respondida_tem_resposta_e_data CHECK (estado <> 'respondida' OR (resposta IS NOT NULL AND respondida_em IS NOT NULL))
);

-- Comentário: Uma observação sobre um entregável, sua ou do cliente.
CREATE TABLE comentario (
  id TEXT PRIMARY KEY,
  entregavel_id TEXT NOT NULL REFERENCES entregavel(id),
  autor_id TEXT NOT NULL REFERENCES ator(id),
  texto TEXT NOT NULL,
  pede_revisao INTEGER NOT NULL DEFAULT 0 CHECK (pede_revisao IN (0, 1)),
  resolvido_em TEXT,
  criado_em TEXT NOT NULL,
  criado_por_id TEXT NOT NULL REFERENCES ator(id),
  alterado_em TEXT,
  alterado_por_id TEXT REFERENCES ator(id),
  excluido_em TEXT,
  versao_registro INTEGER NOT NULL DEFAULT 1
);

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
