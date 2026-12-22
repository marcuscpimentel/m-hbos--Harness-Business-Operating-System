# Inventário: para onde foi cada coisa da 1.73

**Situação em 22/12/2026:** 784 linhas. Todas têm um destino e uma situação.

Este arquivo existe para nada se perder. Ele lista o que existe na 1.73 e diz para onde cada coisa vai. A 1.73 inteira está guardada em `historico/v1.73/`. O plano está ao lado, em `PLANO.md`.

Os códigos V2 e P são os do registro aprovado; a decisão de cada um está no `DECISOES.md`.

| Situação | Linhas |
|---|---|
| Feito | 706 |
| Fase 4 | 43 |
| Histórico | 26 |
| Aberta | 4 |
| Fase 5 | 3 |
| Fase 6 | 2 |

**Feito** quer dizer que está no desenho da 2.0, ou que saiu com motivo. **Fase 4, 5 e 6** são do planejamento, que continua. **Aberta** é pergunta que espera a hora certa.

## O que foi levantado

| Parte | Linhas |
|---|---|
| Tabelas | 71 |
| Colunas do motor que ainda falam de negócio | 19 |
| Decisões do projeto | 58 |
| Decisões do modelo lógico | 28 |
| Decisões do modelo físico | 13 |
| Decisões dos contratos | 45 |
| Regras do Marco 01 | 41 |
| Regras testadas | 23 |
| Perguntas do dia a dia | 28 |
| Operações com nome | 67 |
| Operações de cadastro, por tabela | 41 |
| Configurações | 35 |
| Avisos do sistema | 14 |
| Lembretes | 14 |
| Indicadores | 13 |
| Formatos de dados guardados | 46 |
| Telas | 28 |
| O que não fazer | 21 |
| Perguntas do projeto | 13 |
| Partes da especificação técnica | 32 |
| Arquivos do pacote | 131 |
| Conteúdo da agência | 3 |

## 1. Tabelas (71)

As colunas seguem a tabela, menos as da seção 2.

| Tabela | Grupo | O que acontece | Situação |
|---|---|---|---|
| `ator` | Motor | Continua. O tipo `cliente_externo` vira `externo` | Feito |
| `credencial_acesso` | Motor | Continua | Feito |
| `evento_historico` | Motor | Continua | Feito |
| `evento_sistema` | Motor | Continua; eventos passam a ser genéricos | Feito |
| `configuracao` | Motor | Continua; ganha os dados da própria empresa e a lista de substitutos do agente | Feito |
| `sugestao` | Motor | Continua | Feito |
| `item_sugestao` | Motor | Continua | Feito |
| `regra_lembrete` | Motor | Continua; vale para qualquer campo de data | Feito |
| `notificacao` | Motor | Continua | Feito |
| `modelo_tarefa` | Motor | Vira o modelo de etapa | Feito |
| `versao_modelo_tarefa` | Motor | Continua; ganha funções, conexões, responsável e modelo de IA com substitutos | Feito |
| `modelo_processo` | Motor | Continua; ganha o que recebe, o que entrega e os resultados | Feito |
| `versao_modelo_processo` | Motor | Continua; perde os processos ligados | Feito |
| `versao_processo_sequencia` | Motor | Continua | Feito |
| `skill` | Motor | Continua | Feito |
| `area_interna` | Motor | Vira `setor` | Feito |
| `gatilho_evento` | Motor | Continua; pode começar um processo ou um fluxo | Feito |
| `processo_aplicado` | Motor | Continua; perde dono e projeto obrigatórios e o nível; ganha o fluxo e o lugar nele | Feito |
| `ajuste` | Motor | Continua; vale também para o fluxo em uso | Feito |
| `tarefa` | Motor | Vira a etapa em uso; ganha a pessoa responsável | Feito |
| `ponto_ancoragem` | Motor | Continua | Feito |
| `item_validacao` | Motor | Continua | Feito |
| `execucao` | Motor | Continua; registra também funções chamadas e arquivos usados | Feito |
| `resultado_teste` | Motor | Continua | Feito |
| `sessao_agente` | Motor | Continua | Feito |
| `rotina` | Motor | Continua; pode começar um fluxo | Feito |
| `ocorrencia` | Motor | Continua | Feito |
| `versao_tarefa_skill` | Trocada por peça nova | Uso de peças (`uso_peca`) | Feito |
| `ligacao_processo` | Trocada por peça nova | Ligação do fluxo | Feito |
| `versao_processo_fonte` | Trocada por peça nova | Funções declaradas na etapa | Feito |
| `versao_tarefa_ferramenta` | Trocada por peça nova | Conexões e ações liberadas na etapa | Feito |
| `ferramenta` | Trocada por peça nova | Conexão e ação da conexão | Feito |
| `fonte_dados` | Trocada por peça nova | Conexão, consultas prontas e funções | Feito |
| `definicao_campo_personalizado` | Trocada por peça nova | Definição de campo do esquema | Feito |
| `nota` | Trocada por peça nova | Anotação vira `conversa`; aprendizado vira `aprendizado`, no motor | Feito |
| `contato` | Essencial | Contatos, Clientes e Leads. O contato interno vira os dados da empresa | Feito |
| `contato_etiqueta` | Essencial | Contatos | Feito |
| `servico` | Essencial | Produtos e serviços | Feito |
| `compromisso` | Essencial | Compromissos | Feito |
| `funil` | Essencial | Negociações | Feito |
| `etapa_funil` | Essencial | Negociações | Feito |
| `oportunidade` | Essencial | Negociações (`negociacao`) | Feito |
| `proposta` | Essencial | Propostas | Feito |
| `item_comercial` | Essencial | Propostas (`item_proposta`); os itens de contrato vão para Contratos | Feito |
| `abertura_proposta` | Essencial | Propostas | Feito |
| `modelo_condicoes_comerciais` | Essencial | Propostas (`modelo_condicoes`) | Feito |
| `parcela` | Essencial | Propostas (`parcela_proposta`) e Recebimentos (`recebimento`) | Feito |
| `link` | Essencial | Documentos | Feito |
| `modelo_estrutura_pastas` | Essencial | Documentos (`modelo_pastas`) | Feito |
| `contrato` | Livre | Contratos | Feito |
| `previsao_entregaveis` | Livre | Medição | Feito |
| `medicao` | Livre | Medição | Feito |
| `medicao_entregavel` | Livre | Medição | Feito |
| `ajuste_medicao` | Livre | Medição | Feito |
| `entregavel_pacote` | Livre | Medição | Feito |
| `marca` | Livre | Marcas | Feito |
| `projeto` | Livre | Projetos | Feito |
| `entregavel` | Livre | Entregas. As versões e os arquivos da peça ficam no motor (`entrega`) | Feito |
| `tipo_entregavel` | Livre | Entregas | Feito |
| `tipo_conteudo` | Livre | Redes sociais | Feito |
| `pilar` | Livre | Redes sociais | Feito |
| `regra_alternancia` | Livre | Redes sociais | Feito |
| `publicacao` | Livre | Redes sociais | Feito |
| `formulario` | Livre | Formulários e briefings | Feito |
| `resposta_formulario` | Livre | Formulários e briefings | Feito |
| `modelo_pagina` | Livre | Área do cliente | Feito |
| `comentario` | Livre | Área do cliente | Feito |
| `reuniao` | Livre | Reuniões e decisões | Feito |
| `decisao` | Livre | Reuniões e decisões | Feito |
| `pergunta_aberta` | Livre | Reuniões e decisões | Feito |
| `indicador_mensal` | Livre | Metas e indicadores | Feito |

## 2. Colunas do motor que ainda falam de negócio (19)

Achadas pela conferência do modelo do banco. Todas as outras colunas do motor continuam com ele.

| Coluna | Hoje | O que acontece | Situação |
|---|---|---|---|
| `ator.contato_id` | Aponta para o cliente | Vira registro genérico: tabela e id | Feito |
| `processo_aplicado.dono_id` | Obrigatório, aponta para o contato | Sai. Quem precisa de cliente pede um cliente no que recebe (P-04, P-07) | Feito |
| `processo_aplicado.projeto_id` | Aponta para o projeto | Sai; o livre Projetos guarda a ligação do lado dele (P-23) | Feito |
| `processo_aplicado.ligacao_origem_id` | Aponta para a ligação antiga | Vira o fluxo em uso e o lugar nele | Feito |
| `processo_aplicado.nivel` | Camada rasa | Sai (V2-11) | Feito |
| `tarefa.dono_id` | Obrigatório na avulsa | Sai; vira registro de origem opcional (P-07) | Feito |
| `tarefa.projeto_id` | Aponta para o projeto | Sai; o livre Projetos guarda a ligação (P-23) | Feito |
| `rotina.dono_id` | Obrigatório | Sai; o cliente vai nos parâmetros da rotina (P-07) | Feito |
| `rotina.projeto_id` | Aponta para o projeto | Sai; o livre Projetos guarda a ligação (P-23) | Feito |
| `ator.tipo` | Tem `cliente_externo` | Vira `externo` | Feito |
| `credencial_acesso.tipo` | Tem `login_cliente` e `link_proposta` | Viram `login_externo` e `link_registro` | Feito |
| `sugestao.origem` | Tem `reuniao` | Vira `processo`: a reunião assistida é um processo | Feito |
| `item_validacao.origem` | Tem `cliente` | Vira `externo`; a avaliação do cliente é processo próprio (V2-07) | Feito |
| `regra_lembrete.tipo` | Tem `antes_do_compromisso` | Vira `antes_do_campo_data`, para qualquer tabela | Feito |
| `versao_modelo_processo.dono_padrao` | Tem `empresa` | Sai (P-07) | Feito |
| `gatilho_evento.preenchimento` | Traz dono e projeto | Passa a preencher o que o processo ou o fluxo recebe | Feito |
| `ajuste.operacao` | Tem `ligar_processo` | Sai; ajusta-se o fluxo em uso | Feito |
| `processo_aplicado.origem` e `origem_ancora` | Têm `ligacao` | Vira `fluxo` | Feito |
| `tarefa.modo` | Tem manual e IA | Ganha `funcao`: etapa que o sistema faz sozinho (V2-29) | Feito |

## 3. Decisões do projeto (58)

| Decisão | Assunto | O que acontece | Situação |
|---|---|---|---|
| D-001 | Escopo: o sistema completo da empresa | Muda em parte: O escopo é o motor geral, com os essenciais. A agência é só um exemplo | Feito |
| D-002 | Cloudflare como infraestrutura | Continua | Feito |
| D-003 | Plano: começar no gratuito e subir para o Workers Paid (US$ 5/mês) | Continua | Feito |
| D-004 | Sem espelho no Supabase | Continua | Feito |
| D-005 | O sistema é desenhado para ser operado também por agentes | Continua | Feito |
| D-006 | Comunicação do agente com o sistema: um MCP próprio, como camada fina | Muda em parte: As ferramentas do agente passam a depender do que a etapa libera (P-14), e as chamadas a outros serviços passam pelo porteiro (P-32) | Feito |
| D-007 | Cenário 1: o Claude Code (conta Pro) como "cérebro", conectado pelo MCP | Continua | Feito |
| D-008 | Sempre organizado, sem depender do computador: três camadas | Continua | Feito |
| D-009 | Princípio: "regra é do sistema, julgamento é do Claude" | Continua | Feito |
| D-010 | A reunião assistida entra no MVP | Muda em parte: A reunião assistida vira processo, com o esquema livre Reuniões e decisões | Feito |
| D-011 | Referência oficial de UX | Continua | Feito |
| D-012 | Método de organização das especificações | Continua | Feito |
| D-013 | Processos com pontos de ancoragem (sem concorrência) | Muda em parte: Refazer só vale antes da entrega; depois, é processo novo (V2-06, P-01) | Feito |
| D-014 | Vocabulário de processos e tarefas | Muda em parte: O vocabulário ganha fluxo, entrega, resultado, conexão, função e esquema | Feito |
| D-015 | Prazos padrão no Modelo, editáveis na aplicação | Continua | Feito |
| D-016 | A tarefa como "contrato" automatizável: manual, assistida ou automatizada | Muda em parte: O contrato da tarefa segue o formato único de item (V2-33) | Feito |
| D-017 | "Tudo é processo": interno e externo, contínuo e recorrente | Muda em parte: Interno e externo deixam de depender de um cliente cadastrado (P-07) | Feito |
| D-018 | Modo assistido como "roteiro guiado" e entradas obrigatórias | Muda em parte: Material fixo vira parâmetro fixo da etapa (P-15) | Feito |
| D-019 | Conectores do Claude como forma de execução dos passos | Muda em parte: Conectores ganham catálogo, liberação na etapa e porteiro (P-32) | Feito |
| D-020 | Como o sistema aciona o Claude para executar tarefas (sem API) | Continua | Feito |
| D-021 | Executor local: Claude Code no computador do usuário processando a fila | Continua | Feito |
| D-022 | Caminho recomendado para o contexto real do usuário (síntese) | Continua | Feito |
| D-023 | Mecanismo oficial de acionamento e controle de acesso do Claude | Muda em parte: O programa que acorda o agente também baixa e envia arquivos (P-16). As rotinas das 7h e das 19h não abrem arquivos (P-17) | Feito |
| D-024 | Registros alterados por processos e processos disparados por evento | Muda em parte: Efeitos e eventos ficam genéricos, para qualquer tabela | Feito |
| D-025 | Tudo o que é configurável fica nas Configurações do sistema | Muda em parte: Saem da lista a profundidade máxima e o que é de um esquema; entram os substitutos do agente e os dados da empresa | Feito |
| D-026 | Escopo do MVP e ordem de implementação | Muda em parte: A primeira entrega é só o core com os essenciais (V2-32) | Feito |
| D-027 | Validação dos itens que bloqueavam o código | Muda em parte: O modo ganha `funcao`. Arquivos continuam no Drive | Feito |
| D-028 | Método de implementação | Continua | Feito |
| D-029 | Modo de execução por tarefa e contexto acessível a pessoa e à IA | Muda em parte: Quem executa: pessoa, agente ou função | Feito |
| D-030 | Social media: registro de publicações e histórico inteligente de conteúdo | Passa a descrever: Redes sociais | Feito |
| D-031 | Comercial flexível e respostas do levantamento comercial e financeiro | Muda em parte: Contatos vira base; Clientes, Leads e Fornecedores se separam; o comercial se divide | Feito |
| D-032 | Toda tarefa tem Skills associadas | Muda em parte: A Skill vale para etapa feita por pessoa ou agente; etapa que é só função não precisa (V2-29). Os arquivos vêm pela API (P-16) | Feito |
| D-033 | Agendamento de processos: âncora, direção e tipo de prazo | Muda em parte: O prazo rígido vem da configuração do processo ou do fluxo, e não do dono | Feito |
| D-034 | Portal de aprovação do cliente: futuro, com o terreno preparado agora | Passa a descrever: Área do cliente | Feito |
| D-035 | Resultados dos benchmarks da fase 1 | Continua | Feito |
| D-036 | Acoplamento fraco, funções separadas, injeção de dependências e independência do banco | Muda em parte: Continua inteira; ganha as portas de função, conexão e transferência de arquivo | Feito |
| D-037 | Respostas do usuário ao modelo conceitual (versão 2) | Muda em parte: O dono vira opcional (P-07). O resto continua | Feito |
| D-038 | Entregável como unidade comum, reserva, previsão por pacote e tela única de entregáveis | Passa a descrever: Entregas e Medição | Feito |
| D-039 | Gestão de referências visuais e criativas | Já não valia; fica no histórico | Feito |
| D-040 | A gestão de referências fica fora do sistema | Muda em parte: Referências podem voltar como esquema livre, com uma fila por processo (V2-16, V2-27) | Feito |
| D-041 | Fronteira do sistema: o que fica fora | Muda em parte: O que ficou fora continua fora do motor; pode ser esquema livre (V2-27) | Feito |
| D-042 | Testes automáticos nos pontos de ancoragem | Continua | Feito |
| D-043 | Respostas de 17/12/2026: pagamentos, medições e entrada por JSON | Passa a descrever: Contratos e Medição; as regras de pagamento vão para Recebimentos | Feito |
| D-044 | Modelo lógico de dados (fase 1, etapa 2) | Refaz: Modelo lógico | Feito |
| D-045 | Modelo físico de dados (fase 1, etapa 3) | Refaz: Modelo físico | Feito |
| D-046 | Fechamento mensal de indicadores (Data e Analytics) | Passa a descrever: Metas e indicadores; o fechamento vira processo com função | Feito |
| D-047 | Contratos (fase 2) | Refaz: Contratos dos formatos | Feito |
| D-048 | O sistema é o harness: tudo é processo, tudo é estado, decisão só no ponto | Muda em parte: Sai o item 3, a camada rasa (V2-11, V2-12). Os outros ficam | Feito |
| D-049 | Quatro tipos de gatilho e ligações entre processos no padrão do MS Project | Muda em parte: As ligações vão para o fluxo; os quatro tipos e a folga continuam (V2-09, P-05) | Feito |
| D-050 | Fila em duas origens e trabalho estratégico como processo | Muda em parte: Continua; o setor estratégico só faz o que foi configurado (V2-13) | Feito |
| D-051 | Contexto, modelo e conferência da saída escolhidos por tarefa | Muda em parte: Continua; a etapa também declara funções, conexões e parâmetros | Feito |
| D-052 | Ferramentas de execução: Claude Code e Codex, e como o harness aciona cada uma | Muda em parte: Fica resolvida em parte pela lista de substitutos (V2-31) | Feito |
| D-053 | Pontos de ancoragem em aberto: o agente revisa todos, todo dia, e sempre avisa | Continua | Feito |
| D-054 | Erro é da tarefa: o processo fica aberto até tudo dar certo | Continua | Feito |
| D-055 | Passo 0: a arquitetura do harness no banco e nos contratos | Muda em parte: As colunas do harness continuam, menos o nível | Feito |
| D-056 | Fluxo de trabalho nas fases de código | Continua | Feito |
| D-057 | Acordar o agente: Claude Code ou Codex, pelo botão | Muda em parte: O botão continua, como o primeiro da lista. Se ele não puder trabalhar, segue a regra de troca que você deixou (V2-31) | Feito |
| D-058 | Acoplamento fraco: processos por setor, núcleo sem nada sob medida, agente e avisos como… | Muda em parte: É levada até o fim: contatos, marcas, projetos e entregáveis também saem do núcleo | Feito |

## 4. Decisões do modelo lógico (28)

| Item | Assunto | O que acontece | Situação |
|---|---|---|---|
| L-01 | Nomes | Continua | Feito |
| L-02 | Tipos lógicos | Continua; ganha o tipo registro (tabela e id) | Feito |
| L-03 | Dinheiro | Continua; regra travada nos esquemas com dinheiro (P-25) | Feito |
| L-04 | Datas e fuso | Continua | Feito |
| L-05 | Colunas padrão por tipo de tabela | Continua; as tabelas criadas por esquema ganham as mesmas colunas de controle | Feito |
| L-06 | Edições que se cruzam | Continua | Feito |
| L-07 | Exclusão lógica | Continua; vale também para tabelas de esquema | Feito |
| L-08 | Excluir algo com coisas ligadas | Continua, genérica: o aviso sai da definição do esquema, e não de contrato ou cliente | Feito |
| L-09 | "Um ou outro" | Muda: a regra de um dono só perde o cliente do motor | Feito |
| L-10 | Agendamento em colunas | Continua | Feito |
| L-11 | "De onde veio" em colunas | Continua; ganha o fluxo como origem | Feito |
| L-12 | Ocorrência | Continua | Feito |
| L-13 | JSON ou tabela | Continua; saem da lista as tabelas de negócio | Feito |
| L-14 | Registros que apontam para qualquer tabela | Continua; vira o jeito padrão de o motor apontar para um registro de esquema | Feito |
| L-15 | Listas fechadas e abertas | Muda: etiquetas, redes e origens do lead vão para o esquema de cada uma | Feito |
| L-16 | Dispensa com motivo | Continua | Feito |
| L-17 | Índices | Continua; os índices das tabelas de esquema saem da definição | Feito |
| L-18 | Segredos | Continua | Feito |
| L-19 | Estados da sugestão | Continua | Feito |
| L-20 | Recorrência de compromisso | Vai para o essencial Compromissos | Feito |
| L-21 | Momento dos eventos | Continua no motor; a parte das propostas vai para Propostas | Feito |
| L-22 | Valor do item comercial | Vai para o essencial Propostas | Feito |
| L-23 | Ligação entre processos | Sai: a ligação passa a ser do fluxo. Os quatro tipos e a folga continuam (V2-09, P-05) | Feito |
| L-24 | Camada rasa | Sai, com a coluna `nivel` e a configuração (V2-11) | Feito |
| L-25 | Contexto, modelo e tentativas por tarefa | Continua; o modelo ganha a lista de substitutos (V2-31) | Feito |
| L-26 | Ferramenta, modelo e consumo da execução | Continua; a execução registra também a troca de agente e o motivo | Feito |
| L-27 | Preparo do ponto | Continua | Feito |
| L-28 | O núcleo não aponta para as partes específicas | Muda: contato, marca, projeto e entregável também saem do motor (V2-01) | Feito |

## 5. Decisões do modelo físico (13)

| Item | Assunto | O que acontece | Situação |
|---|---|---|---|
| F-01 | Fonte única | Continua para o motor; as tabelas de esquema saem da definição instalada | Feito |
| F-02 | Versões fixas | Continua; conferir as versões de novo | Feito |
| F-03 | Fluxo das migrações | Continua para o motor; o esquema tem migração própria (instalar, alterar) | Feito |
| F-04 | Nomes iguais no código | Continua | Feito |
| F-05 | Tipos no código | Continua | Feito |
| F-06 | Regras e índices com nome | Continua | Feito |
| F-07 | Índices parciais | Continua; o índice das parcelas vai para Recebimentos | Feito |
| F-08 | Até 5 SELECTs por UNION | Continua; vale para as consultas prontas | Feito |
| F-09 | Como escrever as consultas | Continua; vira regra do teste automático de consultas (P-12) | Feito |
| F-10 | Mudança que recria tabela | Continua; atenção ao alterar tabela de esquema com dados | Feito |
| F-11 | Orçamento de linhas | Continua; cada consulta pronta tem o seu teto (P-12) | Feito |
| F-12 | Dados de exemplo e volume | Refaz: os dados de exemplo passam a ser as duas empresas fictícias (P-29) | Feito |
| F-13 | Banco trocável | Continua | Feito |

## 6. Decisões dos contratos (45)

| Item | Assunto | O que acontece | Situação |
|---|---|---|---|
| CT-01 | Os esquemas das tabelas e os tipos básicos são gerados do modelo lógico (gerar_entidades.py), não do esquema… | Muda: os formatos dos esquemas saem da definição, e não de código escrito | Feito |
| CT-02 | Biblioteca: Zod 4.6.7, versão fixa. O JSON Schema sai do próprio Zod (z.toJSONSchema). | Continua; conferir a versão de novo | Feito |
| CT-03 | Id: qualquer id bem formado (letras, números, _~-, até 64). O núcleo gera UUIDv7. | Continua | Feito |
| CT-04 | O contrato descreve o registro como o núcleo o lê: sim/não como true/false, JSON como objeto, dinheiro em… | Continua | Feito |
| CT-05 | Objeto fechado sempre que as chaves são conhecidas. Uma chave a mais ou digitada errado é barrada. Onde as… | Continua | Feito |
| CT-06 | O esquema da tabela descreve o registro lido. O que entra por uma operação (criar, alterar) tem esquema… | Continua | Feito |
| CT-07 | Aviso do canal só leva ids, datas, números e sim/não, num formato por tipo (14 tipos desde 20/12/2026; eram… | Continua; os avisos com nome de negócio ficam genéricos | Feito |
| CT-08 | Os 11 formatos de Processo e Tarefa ficam para a etapa 2. Até lá, aceitam qualquer JSON, e a prova conta… | Histórico: já foi feita | Feito |
| CT-09 | Data e hora sempre em UTC, com Z. Sem o Z, é barrado. Data sem hora (AAAA-MM-DD) é outro tipo. | Continua | Feito |
| CT-10 | Todo campo e todo formato têm uma frase em português (.describe). | Continua; vale para cada campo de esquema | Feito |
| CT-11 | Dinheiro em centavos também dentro do JSON (condições comerciais, dados de operação). | Continua | Feito |
| CT-12 | Todo esquema tem de virar JSON Schema, e a prova confere isso. | Continua | Feito |
| CT-13 | As mensagens de erro saem em português do Brasil (a tradução que vem com o Zod, ligada em tipos.ts). | Continua | Feito |
| CT-14 | Dentro dos JSON, os nomes são os do modelo lógico: "tipo": "ponto" (como na tabela da sequência),… | Continua; ganha os nomes do fluxo | Feito |
| CT-15 | Cada modelo tem uma versão que vale: a atual (sua resposta à Q-088). A sequência de um Modelo de Processo… | Continua; vale também para fluxo, função e esquema | Feito |
| CT-16 | Referência: {{origem.caminho}}. No processo: {{tN.saidas.chave}} (só de tarefa anterior),… | Muda: entram `{{fluxo...}}`, a entrega e a informação compartilhada; sai `{{processo.dono_id}}` | Feito |
| CT-17 | Os tipos têm de combinar (D-027): iguais; texto alimenta texto longo; arquivo e link se trocam; tudo alimenta… | Continua; vale também na ligação entre processos | Feito |
| CT-18 | Duas camadas de conferência. O esquema confere a sequência sozinha (apelidos únicos, ligação só para tarefa… | Continua; ganha a conferência do fluxo (P-04) | Feito |
| CT-19 | Um efeito é uma operação do catálogo (op e dados), no mesmo formato da operação sugerida (P14), com… | Continua; os efeitos usam qualquer tabela de esquema | Feito |
| CT-20 | A cópia congelada é a sequência da versão aplicada, mais a versão de cada tarefa que estava atual na… | Continua; o fluxo também é congelado (P-08) | Feito |
| CT-21 | Cada efeito diz quando roda: ao concluir a tarefa (padrão) ou depois do ponto do trecho dela. A agenda do mês… | Continua | Feito |
| CT-22 | Os JSON não levam schema_version. A versão do formato é a do pacote de contratos; mudar um formato vem com… | Muda: o pacote de peças traz a versão do core que ele pede (P-28) | Feito |
| CT-23 | Catálogo de testes do ponto: preenchido, tamanho_maximo, tamanho_minimo, contem, nao_contem,… | Continua; ganha a conferência de arquivo da entrega | Feito |
| CT-24 | Cada fonte declara os caminhos que resolve (fonte_dados.caminhos) e acha o registro pelo contexto do… | Muda: a fonte vira função com parâmetros guardados na etapa (V2-19, P-10) | Feito |
| CT-25 | Um ajuste tem um alvo só. Mudar várias tarefas de uma vez ("estas pela IA") grava um ajuste por tarefa, cada… | Continua | Feito |
| CT-26 | O acompanhamento dos testes é uma lista por hook (tentativas usadas, se passou, última falha) e tem de bater… | Continua | Feito |
| CT-27 | Contexto, modelo e tentativas por tarefa (20/12/2026). Na sequência, cada tarefa aceita contexto ({tipo: novo… | Continua; o contexto recebe também a informação compartilhada (P-27) | Feito |
| CT-28 | Processos ligados (ProcessosLigados, na versão do Modelo de Processo): o Modelo de Processo de cada B, o tipo… | Sai do processo e vira a ligação do fluxo | Feito |
| CT-29 | Preparo do ponto (PreparoPonto): resumo, opções (rótulo e efeito de cada uma), recomendação e motivo; a… | Continua | Feito |
| CT-30 | Ferramenta, modelo e consumo da execução. A ferramenta de IA (claude_code ou codex) e o modelo são colunas… | Continua | Feito |
| CT-31 | Cinco avisos novos do canal: processo_iniciado, processo_concluido, tarefa_falhou, registro_criado e… | Continua; entram os avisos de fluxo e de conexão | Feito |
| CT-32 | Uma operação é uma função do núcleo, e o catálogo é um só (catalogo.ts): a tela, a API, o MCP, a entrada por… | Continua; perde as operações de negócio, que passam a vir dos esquemas | Feito |
| CT-33 | Quem chama e o que o agente pode (§7.1 e §7.2). Seis portas: você (tela e API), o agente (MCP), o JSON… | Continua; ganha a liberação por etapa e o porteiro (P-14, P-32) | Feito |
| CT-34 | Um efeito não se repete quando a tarefa é refeita. Cada efeito tem uma chave: o processo, o apelido da… | Continua; vale também para a ligação do fluxo | Feito |
| CT-35 | Chave de repetição nas chamadas que gravam. Na API é o cabeçalho Idempotency-Key; no MCP e no JSON, o campo… | Continua | Feito |
| CT-36 | Erros com código, mensagem em português e o que ajuda a resolver (ErroOperacao, 12 códigos). Edição cruzada… | Continua; ganha os erros de conexão, função e arquivo | Feito |
| CT-37 | Operações de cadastro montadas do esquema da tabela: para cada tabela de cadastro, criar_, alterar_ e… | Muda: o cadastro é montado da definição do esquema instalado | Feito |
| CT-38 | Toda operação devolve uma de três respostas: feito (com os dados e, se houver, avisos), virou sugestão (com o… | Continua | Feito |
| CT-39 | As dicas do MCP saem do catálogo: só lê (readOnlyHint), exclui (destructiveHint), pode repetir… | Continua | Feito |
| CT-40 | A API sai do catálogo (portas.ts, portas/openapi.json, OpenAPI 3.1): uma rota por operação que você chama (a… | Continua; as rotas de cadastro dependem dos esquemas ligados | Feito |
| CT-41 | As ferramentas do MCP saem do catálogo (portas/mcp.json): cada operação com nome que o agente pode chamar… | Continua; o agente vê só o que a etapa libera (P-14) | Feito |
| CT-42 | O canal é um servidor MCP local de mão única (portas/canal.json): o Claude Code o inicia (stdio), ele declara… | Muda: o programa local também baixa e envia arquivos (P-16) | Feito |
| CT-43 | O JSON Schema publicado é mais fraco que o contrato: regras que olham dois campos (exatamente um dono, A-8) e… | Continua | Feito |
| CT-44 | Dois caminhos para acordar o agente, como conectores (D-057): o Claude Code pelo canal (CT-42); o Codex por… | Muda: ganha a lista de substitutos (V2-31) e a transferência de arquivos (P-16) | Feito |
| CT-45 | Nada sob medida no núcleo, nos contratos (D-058): a ferramenta de IA é um valor da lista ferramentas_ia (sem… | Continua; é levada até o fim (V2-01) | Feito |

## 7. Regras do Marco 01 (41)

| Item | Assunto | O que acontece | Situação |
|---|---|---|---|
| I-01 | Menu em GERAL / GESTÃO INTERNA / SERVIÇOS | Muda: o menu mostra o motor e os esquemas ligados | Fase 4 |
| I-02 | GERAL: Visão Geral, Processos, Tasks | Continua; entram Fluxos, Funções, Conexões e Esquemas | Fase 4 |
| I-03 | GESTÃO INTERNA: Rotinas e Execuções | Continua (Rotinas) | Fase 4 |
| I-04 | SERVIÇOS: Clientes, Projetos, Processos em andamento | Muda: Clientes é essencial; Projetos é livre | Fase 4 |
| I-05 | Clientes só atuais, sem CRM nem leads | Já não valia; Leads e Clientes são essenciais separados | Feito |
| I-06 | Página do Cliente | Muda: a página é montada dos esquemas ligados | Fase 4 |
| I-07 | Um Cliente tem vários Projetos | Vai para o esquema livre Projetos | Feito |
| I-08 | Projeto com zero ou mais Processos e Tasks avulsas | Vai para o esquema livre Projetos | Feito |
| I-09 | Task genérica "Ajuste pontual" | Continua | Feito |
| I-10 | Página do Projeto | Vai para o esquema livre Projetos | Feito |
| I-11 | Links e entregáveis centralizados no Projeto (Drive) | Muda: arquivos ficam na entrega e em Documentos | Feito |
| I-12 | Status de Projeto: Planejado, Em andamento, Pausado, Finalizado | Vai para o esquema livre Projetos | Feito |
| I-13 | Processo = sequência linear de tarefas | Continua dentro do processo; entre processos, vale o fluxo | Feito |
| I-14 | Sem condicionais; caminhos alternativos são processos diferentes | Continua dentro do processo; o caminho é escolhido no fluxo pelo resultado (V2-10) | Feito |
| I-15 | Editor vertical simples | Continua; o fluxo ganha um editor próprio | Fase 4 |
| I-16 | Template separado da execução | Continua | Feito |
| I-17 | Snapshot ao aplicar | Continua; vale também para o fluxo | Feito |
| I-18 | Sem histórico, versionamento ou auditoria pesados | Já não valia (D-027) | Feito |
| I-19 | Sem bloqueio obrigatório na sequência | Já não valia inteira; segue a D-013 | Feito |
| I-20 | Estados da Task: A fazer, Em andamento, Concluída; reabrir | Continua com os estados da D-027 | Feito |
| I-21 | Status do Processo: Planejado, Em andamento, Concluído | Continua | Feito |
| I-22 | Lista de Processos em andamento | Continua | Fase 4 |
| I-23 | Console com modos persistente e temporário | Continua como roteiro guiado | Fase 4 |
| I-24 | Configuração da Task: parâmetros, instruções, Skills | Continua no contrato da etapa | Feito |
| I-25 | Console gera e copia prompt para IA externa | Continua | Fase 4 |
| I-26 | Ajuste temporário no Console não altera Modelo nem snapshot | Continua | Feito |
| I-27 | Skill = pacote de arquivos; sem API de IA | Continua | Feito |
| I-28 | Exemplo "Criar ficha do cliente" | Coberto pelo modelo geral de receber um cliente (MODELOS) | Feito |
| I-29 | Visão Geral = calendário (dia, semana, mês) | Continua; os compromissos dependem do essencial ligado | Fase 4 |
| I-30 | Calendário com prazos e compromissos | Continua | Fase 4 |
| I-31 | Compromisso com vínculo opcional | Vai para o essencial Compromissos | Feito |
| I-32 | Prazo editável no calendário e na Task, numa única fonte | Continua | Feito |
| I-33 | Integração com o Google Calendar no futuro, não no MVP | Continua, para depois da primeira entrega | Fase 5 |
| I-34 | Modelagem compatível com eventos do Google | Vai para o essencial Compromissos | Feito |
| I-35 | Regras do calendário por status do Projeto | Vai para o esquema livre Projetos | Feito |
| I-36 | Gestão Interna sem projetos internos | Muda: trabalho sem cliente é da empresa (P-07) | Feito |
| I-37 | Gestão Interna com visões Rotinas e Execuções | Continua | Fase 4 |
| I-38 | Recorrência de Processos e Tasks | Continua | Feito |
| I-39 | Ocorrência atrasada permanece e não bloqueia a próxima | Continua | Feito |
| I-40 | "Atrasada" é condição derivada do prazo | Continua | Feito |
| I-41 | Calendário único | Continua | Fase 4 |

## 8. Regras testadas (23)

| Regra | O que garante | O que acontece | Situação |
|---|---|---|---|
| R01 | Uma rotina nunca gera duas ocorrências no mesmo período | Continua no motor | Feito |
| R02 | O mesmo evento nunca aplica o mesmo gatilho duas vezes | Continua no motor | Feito |
| R03 | Processo dentro de um projeto tem o mesmo dono do projeto | Vai para o esquema livre Projetos | Feito |
| R04 | Trabalho da empresa sempre tem área | Muda: o setor continua, mas não depende de o dono ser a empresa (P-07) | Feito |
| R05 | Só uma proposta aceita por oportunidade | Vai para o essencial Propostas | Feito |
| R06 | Existe uma única empresa (contato interno) | Sai: os dados da própria empresa vão para as Configurações | Feito |
| R07 | A mensalidade de um mês nunca é lançada duas vezes | Já tinha saído na 1.73, com o fim dos lançamentos automáticos. `confirmar_parcelas` só lança uma vez | Feito |
| R08 | Item comercial pertence a uma proposta ou a um contrato (exatamente um) | Vai para Propostas; o lado do contrato vai para o livre Contratos | Feito |
| R09 | Tarefa avulsa sempre tem dono | Sai: a tarefa avulsa pode não ter cliente (P-07) | Feito |
| R10 | Um lead sem conta pode receber o link da proposta | Vai para o essencial Propostas | Feito |
| R11 | Só uma pessoa libera ponto, ou o sistema num ponto com testes configurados | Continua no motor | Feito |
| R12 | Nada se apaga de verdade | Continua no motor e nas tabelas de esquema | Feito |
| R13 | Toda criação fica no histórico | Continua no motor e nas tabelas de esquema | Feito |
| R14 | Tarefa do agente em andamento está sempre reservada | Continua no motor | Feito |
| R15 | Todo extra tem um motivo | Vai para o esquema livre Medição | Feito |
| R16 | Um entregável tem no máximo um complemento de publicação | Vai para o esquema livre Redes sociais | Feito |
| R17 | Um período de um pacote tem um só fechamento | Vai para o esquema livre Medição | Feito |
| R18 | Todo extra cobrado no fechamento virou um lançamento | Vai para o livre Medição, com efeito em Recebimentos | Feito |
| R19 | Parcela paga sempre tem a data do pagamento | Vai para o essencial Recebimentos | Feito |
| R20 | Um mês fechado tem um número só por indicador | Vai para o esquema livre Metas e indicadores | Feito |
| R21 | Uma ligação entre processos nunca liga um processo a ele mesmo nem forma um ciclo | Muda: um processo pode voltar no fluxo; a volta sem parada só gera aviso (P-06) | Feito |
| R22 | Camada rasa: quem nasce de efeito ou ligação sobe um nível, até o máximo das Configurações | Sai: não há mais limite de níveis (V2-11) | Feito |
| R23 | Tarefa que falha volta para a fila em modo IA até esgotar as tentativas, e depois segue em modo manual | Continua no motor | Feito |

## 9. Perguntas do dia a dia (28)

| Pergunta | Texto | O que acontece | Situação |
|---|---|---|---|
| P01 do protótipo | O que eu tenho para hoje? | Consulta do motor, com Compromissos se estiver ligado | Feito |
| P02 do protótipo | O que está na fila do agente agora? | Consulta do motor | Feito |
| P03 do protótipo | Que pontos de ancoragem esperam a minha validação? | Consulta do motor | Feito |
| P04 do protótipo | Como estão os funis de vendas e de parcerias? (abertas agora, fechadas neste mês e a taxa dos 3 últimos meses fechados) | Consulta pronta de Negociações | Feito |
| P08 do protótipo | Como está o pacote da Clínica Y em janeiro? | Consulta pronta do livre Medição | Feito |
| P09 do protótipo | Que posts de janeiro quebram a regra de alternância de tipos? | Consulta pronta do livre Redes sociais | Feito |
| P10 do protótipo | O que está atrasado? (externo com prazo rígido primeiro) | Consulta do motor | Feito |
| P11 do protótipo | Quem fez cada etapa da identidade visual da Clínica X, e quando? | Consulta do motor | Feito |
| P12 do protótipo | O que mudou desde a última reunião? | Consulta do motor (o que mudou desde) | Feito |
| P13 do protótipo | O que está no backlog interno? | Consulta do motor | Feito |
| P14 do protótipo | Tudo sobre a Clínica X, numa tela | Tela montada dos esquemas ligados, uma parte por esquema | Feito |
| P15 do protótipo | Onde o agente falhou, e para onde a tarefa voltou? | Consulta do motor | Feito |
| P16 do protótipo | O que o agente recebe a partir do aviso nº 2? | Consulta do motor | Feito |
| P17 do protótipo | Que sugestões esperam a minha aprovação? | Consulta do motor | Feito |
| P18 do protótipo | Que processos usam a tarefa “Gerar legenda“, e em que versão? | Consulta do motor | Feito |
| P19 do protótipo | Tela de entregáveis filtrada: Clínica Y, janeiro | Consulta pronta do livre Entregas | Feito |
| P20 do protótipo | O que está na reserva (pronto, sem data)? | Consulta pronta do livre Entregas | Feito |
| P21 do protótipo | Visão geral: o que está em aberto, por serviço, interno × externo | Consulta do motor por setor; o corte por serviço usa Produtos e serviços | Feito |
| P22 do protótipo | Como foi fechado dezembro no pacote da Clínica Y? | Consulta pronta do livre Medição | Feito |
| P23 do protótipo | O que tenho a receber, e o que já foi pago em janeiro? | Consulta pronta de Recebimentos | Feito |
| P24 do protótipo | Que parcelas venceram e não foram pagas? | Consulta pronta de Recebimentos | Feito |
| P25 do protótipo | Que contratos terminam nos próximos 30 dias? | Consulta pronta do livre Contratos | Feito |
| P26 do protótipo | Que parcelas esperam uma medição, e o que falta entregar? | Consulta pronta do livre Medição | Feito |
| P27 do protótipo | Em que pontos os testes automáticos rodaram, e o que aconteceu? | Consulta do motor | Feito |
| P28 do protótipo | Como foram os meses fechados? (do fechamento mensal) | Consulta pronta do livre Metas e indicadores | Feito |
| P29 do protótipo | Como está o mês em andamento? (calculado na hora) | Consulta pronta do livre Metas e indicadores | Feito |
| P30 do protótipo | Todos os pontos em aberto, com o preparo, os vencidos primeiro | Consulta do motor | Feito |
| P31 do protótipo | Que processos ligados estão prontos para começar? | Muda: consulta do motor sobre as ligações do fluxo | Feito |

## 10. Operações com nome (67)

| Operação | O que acontece | Situação |
|---|---|---|
| `resumo_do_dia` | Continua no motor | Feito |
| `listar_pendencias` | Continua no motor | Feito |
| `o_que_mudou_desde` | Continua no motor | Feito |
| `listar_eventos` | Continua no motor | Feito |
| `obter_registro` | Continua no motor | Feito |
| `listar_registros` | Continua no motor | Feito |
| `obter_processo` | Continua no motor | Feito |
| `iniciar_sessao` | Continua no motor | Feito |
| `encerrar_sessao` | Continua no motor | Feito |
| `listar_tarefas_prontas_para_ia` | Continua no motor | Feito |
| `assumir_tarefa` | Continua no motor | Feito |
| `obter_contexto_da_tarefa` | Continua no motor | Feito |
| `entregar_resultado` | Continua no motor | Feito |
| `reportar_falha` | Continua no motor | Feito |
| `criar_tarefa_avulsa` | Continua no motor | Feito |
| `iniciar_tarefa` | Continua no motor | Feito |
| `concluir_tarefa` | Continua no motor | Feito |
| `dispensar_tarefa` | Continua no motor | Feito |
| `listar_pontos_pendentes` | Continua no motor | Feito |
| `obter_ponto` | Continua no motor | Feito |
| `preparar_ponto` | Continua no motor | Feito |
| `aprovar_ponto` | Continua no motor | Feito |
| `reprovar_ponto` | Continua no motor | Feito |
| `liberar_ponto` | Continua no motor | Feito |
| `aplicar_processo` | Continua no motor | Feito |
| `ajustar_processo` | Continua no motor | Feito |
| `alterar_prazo` | Continua no motor | Feito |
| `dispensar_processo` | Continua no motor | Feito |
| `publicar_versao_modelo_tarefa` | Continua no motor | Feito |
| `publicar_versao_modelo_processo` | Continua no motor | Feito |
| `sugerir_alteracoes` | Continua no motor | Feito |
| `sugerir_processo` | Continua no motor | Feito |
| `sugerir_ajustes_processo` | Continua no motor | Feito |
| `decidir_sugestao` | Continua no motor | Feito |
| `alterar_configuracao` | Continua no motor | Feito |
| `criar_credencial` | Continua no motor | Feito |
| `revogar_credencial` | Continua no motor | Feito |
| `gerar_ocorrencias` | Continua no motor | Feito |
| `disparar_gatilhos` | Continua no motor | Feito |
| `varrer_pontos_em_aberto` | Continua no motor | Feito |
| `enviar_notificacoes` | Continua no motor | Feito |
| `ligar_processos` | Sai; a ligação é feita no fluxo | Feito |
| `obter_contato` | Vira consulta pronta de Contatos | Feito |
| `criar_proposta` | Vai para Propostas | Feito |
| `nova_versao_proposta` | Vai para Propostas | Feito |
| `enviar_proposta` | Vai para Propostas | Feito |
| `registrar_aceite` | Vai para Propostas | Feito |
| `recusar_proposta` | Vai para Propostas | Feito |
| `fechar_oportunidade` | Vai para Negociações | Feito |
| `marcar_parcela_paga` | Vai para Recebimentos | Feito |
| `criar_contrato_da_proposta` | Vai para o esquema livre Contratos | Feito |
| `ativar_contrato` | Vai para o esquema livre Contratos | Feito |
| `pausar_contrato` | Vai para o esquema livre Contratos | Feito |
| `retomar_contrato` | Vai para o esquema livre Contratos | Feito |
| `finalizar_contrato` | Vai para o esquema livre Contratos | Feito |
| `cancelar_contrato` | Vai para o esquema livre Contratos | Feito |
| `criar_projetos_do_contrato` | Vai para o esquema livre Contratos | Feito |
| `fechar_medicao` | Vai para o esquema livre Medição | Feito |
| `planejar_entregavel` | Vai para o esquema livre Entregas | Feito |
| `mudar_situacao_entregavel` | Vai para o esquema livre Entregas | Feito |
| `registrar_entrega` | Vai para o esquema livre Entregas | Feito |
| `criar_pastas` | Vira função básica | Feito |
| `aplicar_processos_dos_servicos` | Vira um fluxo | Feito |
| `abrir_reuniao` | Vai para o esquema livre Reuniões e decisões, com um processo | Feito |
| `registrar_ata` | Vai para o esquema livre Reuniões e decisões, com um processo | Feito |
| `fechar_mes` | Vai para o esquema livre Metas e indicadores, com um processo | Feito |
| `refazer_fechamento` | Vai para o esquema livre Metas e indicadores, com um processo | Feito |

## 11. Operações de cadastro, por tabela (41)

São 118 operações em 41 cadastros.

| Tabela | Quantas | O que acontece | Situação |
|---|---|---|---|
| `definicao_campo_personalizado` | criar, alterar ou excluir | Segue a peça que substitui; montada da definição | Feito |
| `regra_lembrete` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `contato` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `contato_etiqueta` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `marca` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `servico` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `funil` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `etapa_funil` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `oportunidade` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `proposta` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `item_comercial` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `parcela` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `modelo_condicoes_comerciais` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `modelo_pagina` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `formulario` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `resposta_formulario` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `contrato` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `previsao_entregaveis` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `medicao` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `medicao_entregavel` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `modelo_estrutura_pastas` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `projeto` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `link` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `nota` | criar, alterar ou excluir | Segue a peça que substitui; montada da definição | Feito |
| `entregavel` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `tipo_entregavel` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `modelo_tarefa` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `modelo_processo` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `skill` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `ferramenta` | criar, alterar ou excluir | Segue a peça que substitui; montada da definição | Feito |
| `area_interna` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `gatilho_evento` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `rotina` | criar, alterar ou excluir | Segue o motor; montada da definição | Feito |
| `compromisso` | criar, alterar ou excluir | Segue o esquema essencial; montada da definição | Feito |
| `tipo_conteudo` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `pilar` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `regra_alternancia` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `publicacao` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `decisao` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `pergunta_aberta` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |
| `comentario` | criar, alterar ou excluir | Segue o esquema livre; montada da definição | Feito |

## 12. Configurações (35)

| Configuração | O que acontece | Situação |
|---|---|---|
| `fuso` | Continua | Feito |
| `limite_tarefas_por_sessao` | Continua | Feito |
| `reserva_minutos` | Continua | Feito |
| `prazo_em_dias` | Continua | Feito |
| `etiquetas_contato` | Vai para Contatos | Feito |
| `assinatura_no_aceite` | Vai para Propostas | Feito |
| `metricas_instagram` | Vai para o livre Redes sociais | Feito |
| `motivos_extra` | Vai para o livre Medição | Feito |
| `confirmar_aprovacao_apos_dias` | Muda: vira parâmetro do processo que usar | Feito |
| `dia_fechamento` | Vai para o livre Metas e indicadores | Feito |
| `indicadores_ligados` | Vai para o livre Metas e indicadores | Feito |
| `profundidade_max_processos` | Sai (V2-11) | Feito |
| `modelos_ia` | Continua | Feito |
| `horarios_varredura_pontos` | Continua | Feito |
| `limites_uso_por_ferramenta` | Continua, junto da lista de substitutos | Feito |
| `ferramenta_preferida` | Continua: é o primeiro da lista de substitutos | Feito |
| `ferramentas_ia` | Continua | Feito |
| `conector_por_ferramenta` | Continua | Feito |
| `canais_aviso` | Continua | Feito |
| `tipos_que_viram_publicacao` | Vai para o livre Redes sociais | Feito |
| `social_media_empresa` | Vira o botão do livre Redes sociais, por marca | Feito |
| `social_media_clientes` | Vira o botão do livre Redes sociais, por marca | Feito |
| Etapas do funil | Vai para Negociações | Feito |
| Modo de confirmação de pagamento | Vai para Recebimentos | Feito |
| Regras de follow-up | Vai para Negociações; o lembrete continua genérico | Feito |
| Modelos de página: envelope, proposta, onboarding | Vai para o livre Área do cliente | Feito |
| Parâmetros de medição | Vai para o livre Medição | Feito |
| Modelos de estrutura de pastas e momento de criação | Vai para Documentos | Feito |
| Feriados e recálculo automático ou proposto | Continua | Feito |
| Setores da empresa | Continua; a instalação virgem começa sem setores | Feito |
| Catálogo de ferramentas | Vira o catálogo de conexões | Feito |
| Regras de lembrete | Continua, para qualquer campo de data | Feito |
| Autonomia por tipo de ação | Continua, com o porteiro (P-32) | Feito |
| Horário do executor local e intervalo do canal | Continua | Feito |
| Seções e tamanho do briefing de reunião | Vai para o livre Reuniões e decisões | Feito |

## 13. Avisos do sistema (14)

| Aviso | O que acontece | Situação |
|---|---|---|
| `tarefa_pronta` | Continua | Feito |
| `ponto_aguardando_validacao` | Continua | Feito |
| `ponto_aprovado` | Continua | Feito |
| `proposta_aceita` | Vira aviso genérico de mudança em registro, usado por Propostas | Feito |
| `pagamento_confirmado` | Vira aviso genérico de mudança em registro, usado por Recebimentos | Feito |
| `entregavel_ganhou_data` | Vira aviso genérico, usado pelo livre Entregas | Feito |
| `contrato_perto_do_fim` | Vira lembrete de campo de data, usado pelo livre Contratos | Feito |
| `medicao_pronta_para_fechar` | Vira aviso genérico, usado pelo livre Medição | Feito |
| `testes_esgotados` | Continua | Feito |
| `processo_iniciado` | Continua | Feito |
| `processo_concluido` | Continua; leva o resultado e a entrega | Feito |
| `tarefa_falhou` | Continua | Feito |
| `registro_criado` | Continua; vale para toda tabela de esquema | Feito |
| `registro_alterado` | Continua; vale para toda tabela de esquema | Feito |

## 14. Lembretes (14)

| Lembrete | O que acontece | Situação |
|---|---|---|
| 1 dia antes do prazo | Continua | Feito |
| Agenda do dia às 7h | Continua | Feito |
| Rotina atrasada, todo dia até resolver | Continua | Feito |
| 30 minutos antes de cada compromisso | Vai para Compromissos, com o lembrete genérico | Feito |
| Lista de pendências às sextas | Continua | Feito |
| Ponto aguardando validação | Continua | Feito |
| Todos os pontos em aberto | Continua | Feito |
| Tarefa que esgotou as tentativas da IA | Continua | Feito |
| Contrato perto do fim | Vai para o livre Contratos | Feito |
| Medição pronta para fechar | Vai para o livre Medição | Feito |
| Testes esgotados, ou ponto liberado pelo sistema | Continua | Feito |
| Prazo final em risco | Continua | Feito |
| Follow-up sem resposta | Vai para Negociações | Feito |
| Conexão que parou de funcionar (novo) | Entra com as conexões | Feito |

## 15. Indicadores (13)

| Indicador | O que acontece | Situação |
|---|---|---|
| `leads_novos` | Vai para o livre Metas e indicadores, calculado sobre Leads | Feito |
| `propostas_enviadas` | Vai para o livre Metas e indicadores, calculado sobre Propostas | Feito |
| `negociacoes_ganhas` | Vai para o livre Metas e indicadores, calculado sobre Negociações | Feito |
| `negociacoes_perdidas` | Vai para o livre Metas e indicadores, calculado sobre Negociações | Feito |
| `valor_ganho_centavos` | Vai para o livre Metas e indicadores, calculado sobre Negociações | Feito |
| `recebido_centavos` | Vai para o livre Metas e indicadores, calculado sobre Recebimentos | Feito |
| `em_atraso_centavos` | Vai para o livre Metas e indicadores, calculado sobre Recebimentos | Feito |
| `entregues` | Vai para o livre Metas e indicadores, calculado sobre Entregas | Feito |
| `entregues_no_prazo` | Vai para o livre Metas e indicadores, calculado sobre Entregas | Feito |
| `extras` | Vai para o livre Metas e indicadores, calculado sobre Medição | Feito |
| `tarefas_concluidas_voce` | Vai para o livre Metas e indicadores, calculado sobre o motor | Feito |
| `tarefas_concluidas_agente` | Vai para o livre Metas e indicadores, calculado sobre o motor | Feito |
| `falhas_agente` | Vai para o livre Metas e indicadores, calculado sobre o motor | Feito |

## 16. Formatos de dados guardados (46)

| Formato | O que acontece | Situação |
|---|---|---|
| `AcompanhamentoTestes` | Continua, no formato da peça a que pertence | Feito |
| `AgendamentoPadrao` | Continua, no formato da peça a que pertence | Feito |
| `ArvorePastas` | Vai para Documentos | Feito |
| `Briefing` | Vai para o livre Reuniões e decisões | Feito |
| `CaminhosFonte` | Vira a declaração da função | Feito |
| `CamposExtra` | Vira campo do esquema | Feito |
| `CanaisAviso` | Continua, no formato da peça a que pertence | Feito |
| `CondicoesComerciais` | Vai para Propostas | Feito |
| `ConsumoExecucao` | Continua, no formato da peça a que pertence | Feito |
| `ConteudoPagina` | Vai para o livre Área do cliente | Feito |
| `ContextoTarefa` | Continua, no formato da peça a que pertence | Feito |
| `Criterios` | Continua, no formato da peça a que pertence | Feito |
| `DadosEvento` | Continua, no formato da peça a que pertence | Feito |
| `Diferenca` | Continua, no formato da peça a que pertence | Feito |
| `EfeitosTarefa` | Continua, no formato da peça a que pertence | Feito |
| `EntradaFaltando` | Continua, no formato da peça a que pertence | Feito |
| `EntradasTarefa` | Continua, no formato da peça a que pertence | Feito |
| `EscopoCredencial` | Continua, no formato da peça a que pertence | Feito |
| `FerramentaPrompt` | Continua, no formato da peça a que pertence | Feito |
| `FiltroGatilho` | Continua, no formato da peça a que pertence | Feito |
| `Lembretes` | Vai para Compromissos | Feito |
| `ListaApelidos` | Continua, no formato da peça a que pertence | Feito |
| `MetricasPublicacao` | Vai para o livre Redes sociais | Feito |
| `OpcoesCampo` | Vira a definição de campo | Feito |
| `OperacaoSugerida` | Continua, no formato da peça a que pertence | Feito |
| `ParametrosAlternancia` | Vai para o livre Redes sociais | Feito |
| `ParametrosLembrete` | Continua, no formato da peça a que pertence | Feito |
| `ParametrosProcesso` | Continua, no formato da peça a que pertence | Feito |
| `Participantes` | Vai para Compromissos | Feito |
| `PassosTarefa` | Continua, no formato da peça a que pertence | Feito |
| `PerguntasFormulario` | Vai para o livre Formulários e briefings | Feito |
| `PreenchimentoGatilho` | Muda: perde dono e projeto fixos; passa o que o processo ou o fluxo recebe | Feito |
| `PreparoPonto` | Continua, no formato da peça a que pertence | Feito |
| `ProcessosLigados` | Sai do processo; vira a ligação do fluxo | Feito |
| `Registro` | Continua, no formato da peça a que pertence | Feito |
| `RegraRecorrencia` | Continua, no formato da peça a que pertence | Feito |
| `RespostasFormulario` | Vai para o livre Formulários e briefings | Feito |
| `ResultadoMedicao` | Vai para o livre Medição | Feito |
| `SaidasTarefa` | Continua, no formato da peça a que pertence | Feito |
| `SequenciaProcesso` | Continua, no formato da peça a que pertence | Feito |
| `SnapshotProcesso` | Continua, no formato da peça a que pertence | Feito |
| `ValorAjuste` | Continua, no formato da peça a que pertence | Feito |
| `ValorConfiguracao` | Continua, no formato da peça a que pertence | Feito |
| `ValoresEntradas` | Continua, no formato da peça a que pertence | Feito |
| `ValoresParametros` | Continua, no formato da peça a que pertence | Feito |
| `ValoresSaidas` | Continua, no formato da peça a que pertence | Feito |

## 17. Telas (28)

| Tela | O que acontece | Situação |
|---|---|---|
| Editor de processo, com os pontos | Continua; mostra o que recebe, a entrega e os resultados | Fase 4 |
| Editor da etapa (contrato da tarefa) | Continua; ganha funções, conexões e parâmetros | Fase 4 |
| Validação do ponto | Continua | Fase 4 |
| Diferença da personalização | Continua | Fase 4 |
| Roteiro guiado | Continua | Fase 4 |
| Revisão da sugestão | Muda: sai o botão "aprovar tudo"; cada item é decidido por si (V2-14) | Fase 4 |
| Catálogo de ferramentas | Vira a tela de conexões | Fase 4 |
| Reuniões e decisões | Vai para o livre Reuniões e decisões | Fase 4 |
| Rotinas | Continua | Fase 4 |
| Entregáveis | Vai para o livre Entregas | Fase 4 |
| Entrada por JSON | Continua | Fase 4 |
| Padrão das listas com filtros | Continua; vale para toda tabela de esquema | Fase 4 |
| Aviso de edição que se cruza | Continua | Fase 4 |
| Exclusão bloqueada | Continua | Fase 4 |
| Visão geral e calendário | Continua | Fase 4 |
| Página do cliente | Montada dos esquemas ligados | Fase 4 |
| Lista e página de projeto | Vai para o livre Projetos | Fase 4 |
| Biblioteca de processos e tarefas | Continua | Fase 4 |
| Processo em uso | Continua | Fase 4 |
| Processos em andamento | Continua | Fase 4 |
| Configurações | Continua | Fase 4 |
| Funil em colunas e painel do negócio | Vai para Negociações | Fase 4 |
| Montar fluxo (nova) | Entra | Fase 4 |
| Fluxo em andamento (nova) | Entra | Fase 4 |
| Funções e consultas (nova) | Entra | Fase 4 |
| Esquemas, com o botão (nova) | Entra | Fase 4 |
| Instalar peça (nova) | Entra | Fase 4 |
| Informação compartilhada (nova) | Entra, dentro da tela do fluxo | Fase 4 |

## 18. O que não fazer (21)

| Regra | O que acontece | Situação |
|---|---|---|
| Agent SDK ou programa externo controlando o Claude Code | Continua proibido | Feito |
| `--dangerously-skip-permissions` | Continua proibido | Feito |
| Expor o banco ao agente | Continua proibido; as consultas prontas são o caminho (V2-20) | Feito |
| App escrevendo direto no banco | Continua proibido | Feito |
| Núcleo importando banco ou serviço externo | Continua proibido | Feito |
| Regra só na tela | Continua proibido | Feito |
| Condições e tarefas ao mesmo tempo dentro do processo | Continua dentro do processo; entre processos, o fluxo resolve | Feito |
| Fixar o esquema do cliente no formato de processo | Continua proibido | Feito |
| Conteúdo da tarefa pelo Telegram ou pelo aviso | Continua proibido | Feito |
| Inventar requisitos | Continua proibido | Feito |
| Termos comerciais no código | Continua; vale para qualquer termo de negócio | Feito |
| Módulos Gestão administrativa, Demandas e Finanças PF | Continua fora do motor | Feito |
| Gestão de referências | Fora do motor; pode ser esquema livre (V2-27) | Feito |
| Financeiro completo | Fora do motor; pode ser esquema livre (V2-27) | Feito |
| Renovar ou reajustar contrato sozinho | Vai para o livre Contratos | Feito |
| Relatórios, satisfação, depoimentos | Fora do motor; pode ser esquema livre (V2-27) | Feito |
| Regras de publicidade em saúde | Fora do motor; uma empresa pode ter Normas como livre | Feito |
| Operação técnica do cliente e freelancers | Fora do motor; pode ser esquema livre | Feito |
| Planejamento e capacidade como função | Continua: são processos | Feito |
| Firebase, Supabase, espelho | Continua proibido | Feito |
| Google Drive para computador | Continua proibido; os arquivos vêm pela API (V2-22, P-16) | Feito |

## 19. Perguntas do projeto (13)

| Pergunta | Assunto | O que acontece | Situação |
|---|---|---|---|
| Q-004 | Lista de lembretes e automações do sistema (camada 1 do D-010): quais avisos, com que antecedência,… | Continua aberta: valores padrão dos lembretes | Fase 6 |
| Q-007 | O botão de reunião consegue abrir o Claude com a mensagem já preenchida pelo link? Se não, a… | Continua aberta: conferir ao construir | Fase 5 |
| Q-008 | Verificações técnicas: (a) conector MCP personalizado no Claude.ai disponível no app do celular;… | Continua aberta: conferir ao construir | Fase 5 |
| Q-010 | Pendências do Marco 01 (parcial): ✅ Skills ficam no Drive, com link no sistema (D-031); *(mudou:… | Continua aberta: itens de tela e calendário | Fase 4 |
| Q-025 | Prazos nos processos: cada tarefa tem uma data fixa ou um prazo relativo ao início (D+3)? Como os… | Continua aberta: valores padrão dos prazos | Fase 6 |
| Q-028 | Telas novas: editor do Modelo com pontos de ancoragem, tela de validação do ponto, tela de… | Continua aberta e cresce com as telas novas | Fase 4 |
| Q-032 | 🛠️ Configuração (D-025). Áreas internas a decidir pelo usuário (sem urgência; antes da fase 6). | Muda: setores são da empresa, e não do pacote geral | Feito |
| Q-048 | Estrutura de pastas no Drive: quais modelos de árvore (por cliente, por projeto, por serviço)?… | Continua aberta: estrutura de pastas padrão | Aberta |
| Q-060 | Adiada: forma de login da Área do cliente, a decidir quando ela for construída (pós-MVP). | Vai para o livre Área do cliente | Aberta |
| Q-076 | Lugar das referências escolhidas: em que pasta o usuário coloca as referências de cada trabalho… | Continua aberta; cada fila de referências é um processo (V2-16) | Aberta |
| Q-089 | Onde ficam os anexos fixos de uma tarefa? Exemplo: a tarefa "Montar arte" usa sempre o mesmo… | Respondida pela P-15 | Feito |
| Q-090 | Claude Code e Codex (D-052; itens 1 e 2 respondidos em 21/12, D-057): (1) usar também o Codex, além… | Respondida em parte pela V2-31; o resto continua aberto | Aberta |
| As outras 79 | Já respondidas até a 1.73 | Ficam no histórico; valem onde não contradizem a versão 2 | Feito |

## 20. Partes da especificação técnica (32)

| Parte | Assunto | O que acontece | Situação |
|---|---|---|---|
| §0 | Como usar este documento | Reescreve conforme as peças novas | Feito |
| §1 | Visão do produto | Reescreve conforme as peças novas | Feito |
| §2 | Princípios de arquitetura (obrigatórios) | Reescreve conforme as peças novas | Feito |
| §2.1 | Arquitetura do harness | Reescreve conforme as peças novas | Feito |
| §3 | Stack e infraestrutura | Reescreve conforme as peças novas | Feito |
| §4 | Componentes | Reescreve conforme as peças novas | Feito |
| §5 | Modelo de domínio (entidades) | Reescreve conforme as peças novas | Feito |
| §5.1 | Condições comerciais configuráveis | Vira texto dos essenciais | Feito |
| §5.2 | Entregáveis | Vira texto do esquema livre | Feito |
| §5.3 | Social media | Vira texto do esquema livre | Feito |
| §5.4 | Área do cliente | Vira texto do esquema livre | Feito |
| §5.5 | Indicadores e fechamento mensal | Vira texto do esquema livre | Feito |
| §6 | Máquinas de estado | Reescreve conforme as peças novas | Feito |
| §7 | Motor de execução de processos (regras determinísticas) | Reescreve conforme as peças novas | Feito |
| §7.1 | Modo de execução por tarefa | Reescreve conforme as peças novas | Feito |
| §7.2 | Agendamento de processos | Reescreve conforme as peças novas | Feito |
| §8 | Integração com o Claude | Reescreve conforme as peças novas | Feito |
| §8.1 | Regras de uso da conta Pro | Reescreve conforme as peças novas | Feito |
| §8.2 | Ferramentas MCP | Reescreve conforme as peças novas | Feito |
| §8.3 | Acionamento (D-023) | Reescreve conforme as peças novas | Feito |
| §8.4 | Permissões do Claude Code | Reescreve conforme as peças novas | Feito |
| §8.5 | Conectores nos passos (D-019) | Reescreve conforme as peças novas | Feito |
| §8.6 | Skills | Reescreve conforme as peças novas | Feito |
| §9 | Reunião assistida (MVP) | Vira texto do esquema livre | Feito |
| §10 | Motor de lembretes e notificações (P2) | Reescreve conforme as peças novas | Feito |
| §11 | Histórico de eventos completo | Reescreve conforme as peças novas | Feito |
| §12 | Segurança | Reescreve conforme as peças novas | Feito |
| §13 | Interface | Reescreve conforme as peças novas | Feito |
| §14 | Escopo do MVP e ordem de implementação | Reescreve conforme as peças novas | Feito |
| §15 | Anti-requisitos (o que NÃO fazer) | Reescreve conforme as peças novas | Feito |
| §16 | Pendências que bloqueiam o início do código | Reescreve conforme as peças novas | Feito |
| §17 | Configurações do sistema | Reescreve conforme as peças novas | Feito |

## 21. Arquivos do pacote (131)

| Arquivo | O que acontece | Situação |
|---|---|---|
| `.gitignore` | Atualiza no fechamento | Feito |
| `00_LEIA_PRIMEIRO.md` | Atualiza no fechamento | Feito |
| `ARQUITETURA_HARNESS.md` | Reescreve | Feito |
| `CHANGELOG.md` | Atualiza no fechamento | Feito |
| `COMPATIBILIZACAO.md` | Atualiza no fechamento | Feito |
| `CONTRATOS.md` | Reescreve | Feito |
| `DECISOES.md` | Atualizado neste passo e a cada passo seguinte | Feito |
| `ESPECIFICACAO_TECNICA.md` | Atualiza no fechamento | Feito |
| `Especificação para criação de skills.txt` | Continua; confere com o formato da etapa | Feito |
| `GLOSSARIO.md` | Atualizado neste passo e a cada passo seguinte | Feito |
| `MATRIZ_MARCO01.md` | Atualizado neste passo e a cada passo seguinte | Feito |
| `METODO_IMPLEMENTACAO.md` | Atualiza no fechamento | Feito |
| `MODELO_CONCEITUAL.md` | Reescreve | Feito |
| `MODELO_FISICO.md` | Reescreve | Feito |
| `MODELO_LOGICO.md` | Reescreve | Feito |
| `MODELO_PROCESSOS_E_TAREFAS.md` | Reescreve com o formato novo | Feito |
| `MODULOS.md` | Vira a lista de esquemas e peças | Feito |
| `ONDE_PARAMOS.md` | Atualiza no fechamento | Feito |
| `PERGUNTAS_ABERTAS.md` | Atualizado neste passo e a cada passo seguinte | Feito |
| `README.md` | Atualiza no fechamento | Feito |
| `REFERENCIA_UX.md` | Reescreve | Feito |
| `TESTES_CONFORMIDADE.md` | Sai da bateria nova | Feito |
| `benchmarks/BM-F1_MODELAGEM.md` | Continua; ganha as pesquisas novas | Feito |
| `benchmarks/BM-F2_CONTRATOS.md` | Continua; ganha as pesquisas novas | Feito |
| `contratos/gerar_doc_formatos.ts` | Refaz | Feito |
| `contratos/gerar_entidades.py` | Refaz | Feito |
| `contratos/gerar_pagina_revisao.ts` | Refaz | Feito |
| `contratos/gerar_portas.ts` | Refaz | Feito |
| `contratos/package-lock.json` | Refaz | Feito |
| `contratos/package.json` | Refaz | Feito |
| `contratos/portas/canal.json` | Refaz com a transferência de arquivos | Feito |
| `contratos/portas/conferencia.json` | Refaz | Feito |
| `contratos/portas/mcp.json` | Refaz | Feito |
| `contratos/portas/openapi.json` | Refaz | Feito |
| `contratos/resultado_validacao.json` | Refaz | Feito |
| `contratos/src/catalogo.ts` | Refaz | Feito |
| `contratos/src/conferir_processo.ts` | Refaz | Feito |
| `contratos/src/entidades.ts` | Refaz | Feito |
| `contratos/src/eventos.ts` | Refaz | Feito |
| `contratos/src/index.ts` | Refaz | Feito |
| `contratos/src/json.ts` | Refaz | Feito |
| `contratos/src/operacoes.ts` | Refaz | Feito |
| `contratos/src/operacoes_cadastro.ts` | Refaz | Feito |
| `contratos/src/portas.ts` | Refaz | Feito |
| `contratos/src/processos.ts` | Refaz | Feito |
| `contratos/src/regras.ts` | Refaz | Feito |
| `contratos/src/tipos.ts` | Refaz | Feito |
| `contratos/tsconfig.json` | Refaz | Feito |
| `contratos/validar_prototipo.ts` | Refaz | Feito |
| `historico/ATA_2026-12-07.md` | Continua como registro ou referência | Feito |
| `historico/LEVANTAMENTO_COMERCIAL.md` | Continua como registro ou referência | Feito |
| `modelo_fisico/.gitignore` | Refaz | Feito |
| `modelo_fisico/conferencia_fisico.json` | Refaz | Feito |
| `modelo_fisico/conferir_fisico.py` | Refaz | Feito |
| `modelo_fisico/d1_local.py` | Refaz | Feito |
| `modelo_fisico/dados/exemplo.sql` | Refaz | Feito |
| `modelo_fisico/dados/volume.json` | Refaz | Feito |
| `modelo_fisico/gerar_drizzle.py` | Refaz | Feito |
| `modelo_fisico/gerar_modelo_fisico.py` | Refaz | Feito |
| `modelo_fisico/medicao.json` | Refaz | Feito |
| `modelo_fisico/medir.py` | Refaz | Feito |
| `modelo_fisico/orcamento_linhas.json` | Refaz | Feito |
| `modelo_fisico/projeto/drizzle.config.ts` | Refaz | Feito |
| `modelo_fisico/projeto/migrations/0000_inicial.sql` | Refaz | Feito |
| `modelo_fisico/projeto/migrations/meta/0000_snapshot.json` | Refaz | Feito |
| `modelo_fisico/projeto/migrations/meta/_journal.json` | Refaz | Feito |
| `modelo_fisico/projeto/package-lock.json` | Refaz | Feito |
| `modelo_fisico/projeto/package.json` | Refaz | Feito |
| `modelo_fisico/projeto/scripts/ajustar_migracoes.mjs` | Refaz | Feito |
| `modelo_fisico/projeto/scripts/ponte_d1.mjs` | Refaz | Feito |
| `modelo_fisico/projeto/src/schema.ts` | Refaz | Feito |
| `modelo_fisico/projeto/tsconfig.json` | Refaz | Feito |
| `modelo_fisico/projeto/wrangler.jsonc` | Refaz | Feito |
| `modelo_fisico/resultado_d1_base.json` | Refaz | Feito |
| `modelo_fisico/rodar_no_d1.py` | Refaz | Feito |
| `modelo_fisico/rodar_tudo.sh` | Refaz | Feito |
| `modelo_fisico/testar_mudanca.py` | Refaz | Feito |
| `modelo_fisico/teste_mudanca.json` | Refaz | Feito |
| `modelo_fisico/volume.py` | Refaz | Feito |
| `modelo_logico/esquema_postgres.sql` | Refaz | Feito |
| `modelo_logico/esquema_sqlite.sql` | Refaz | Feito |
| `modelo_logico/gerar_modelo_logico.py` | Refaz | Feito |
| `modelo_logico/modelo_logico.json` | Refaz | Feito |
| `modelo_logico/modelo_logico.py` | Refaz | Feito |
| `modelo_logico/pagina_modelo.html` | Refaz | Feito |
| `modelo_logico/verificacao.json` | Refaz | Feito |
| `modelo_logico/verificar_indices.py` | Refaz | Feito |
| `prototipo_validacao/RELATORIO.md` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/biblioteca.py` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/build_relatorio.py` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/dados_janeiro_2027.py` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/gerar_banco.py` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/indicadores.py` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/perguntas.py` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/rodada1.json` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/rodada2.json` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/rodada3.json` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/rodada4.json` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/schema.sql` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/teste.db` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `prototipo_validacao/validacao.html` | Os dados viraram a prova de comparação, em `conferencia/` | Histórico |
| `referencia_marco01/01_REQUISITOS_FUNCIONAIS_E_UX.md` | Continua como registro ou referência | Feito |
| `referencia_marco01/02_CHECKLIST_DE_DECISOES.md` | Continua como registro ou referência | Feito |
| `referencia_marco01/03_TELAS_E_REFERENCIAS.md` | Continua como registro ou referência | Feito |
| `referencia_marco01/` (imagem do editor linear) | Continua como registro ou referência | Feito |
| `referencias/ux_referencia.png` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v01_funil_kanban.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v02_negocio_painel_lateral.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v03_painel_indicadores.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v04_lista_tabela.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v05_conversas_tres_colunas.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v06_agenda_abas_por_dia.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v07_lista_filtros_url.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v08_detalhe_abas_painel.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v09_inicio_resumo.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v10_mestre_detalhe.jpg` | Continua como registro ou referência | Feito |
| `referencias/video_comercial/v11_analise_com_dicas.jpg` | Continua como registro ou referência | Feito |
| `testes/bateria.py` | Refaz; a bateria acompanha cada passo | Feito |
| `testes/resultado_bateria.json` | Refaz; a bateria acompanha cada passo | Feito |
| `testes/revisao_manual.md` | Refaz; a bateria acompanha cada passo | Feito |
| `visualizacao/build_esquema.py` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/build_pagina_md.py` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/build_viewer.py` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/esquema.json` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/esquema_completo.dot` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/esquema_completo.svg` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/modelo_conceitual.html` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/modelo_dados.py` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/modelo_logico.html` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/referencia_ux.html` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |
| `visualizacao/revisao_fase2.html` | Páginas da 1.73; a revisão da 2.0 é o `REVISAO_2.0.md` | Histórico |

## 22. Conteúdo da agência (3)

| O que | O que acontece | Situação |
|---|---|---|
| Os 47 processos da sua lista | Ficam fora do mHBOS (D-133); só inspiraram os modelos gerais | Feito |
| Os 9 que têm a aprovação do cliente embutida | Decisão da empresa, dentro dos processos dela (D-133) | Feito |
| Os processos de exemplo do protótipo | A padaria e o post são os exemplos dos testes; os dados antigos servem à comparação | Histórico |
