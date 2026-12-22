# Glossário — mHBOS

| Termo | Definição | Origem |
|---|---|---|
| **mHBOS** | Harness Business Operating System: o sistema descrito neste pacote, para qualquer empresa (o "m" é de Marcos). Até a versão 1.63 se chamava InovaClínicas. Os exemplos usam uma agência; no protótipo, a **Agência Exemplo**, fictícia. | Versão 1.64 |
| **Processo** (da biblioteca) | A receita de um trabalho: etapas e pontos em ordem, o que recebe, o que entrega e como pode terminar. Antes se chamava Modelo de Processo. | D-013, D-063, D-099 |
| **Processo Aplicado** | Cópia (snapshot) de uma versão de um Processo da biblioteca, com o que ele recebeu e as personalizações (ajustes). Pode fazer parte de um fluxo e pode rodar sem cliente: vazio quer dizer que é da própria empresa. Mudanças no Modelo não o afetam. | D-013, D-014, D-102 |
| **Etapa** (da biblioteca) | Uma etapa pronta, para usar em vários processos ou sozinha. Antes se chamava Modelo de Tarefa. | D-014, D-133 |
| **Etapa** (em uso) | Um passo do trabalho, feito por uma pessoa, por um agente ou por uma função. Recebe, faz e entrega. Antes se chamava tarefa. | D-014 |
| **Ponto de ancoragem** | Ponto de controle entre etapas. É acionado quando todas as etapas do trecho estão concluídas e trava as etapas seguintes até ser liberado pelo usuário ou, se você configurou testes e `liberar_sozinho` num ponto sem itens manuais, pelo sistema (D-042). É o único lugar onde você decide (D-048). O prazo é opcional; com ou sem prazo, o agente revisa todos os pontos em aberto todo dia (D-053). | D-013, D-042, D-048, D-053 |
| **Trecho** | O conjunto de etapas coberto por um ponto de ancoragem: as que vêm desde o ponto anterior, ou desde o início do processo, no caso do primeiro ponto. | D-013 |
| **Item de validação** | Cada verificação que o usuário faz dentro de um ponto de ancoragem (revisar, aprovar, conferir). Todos precisam ser cumpridos para liberar o ponto. | D-014 |
| **Hook (teste do ponto)** | Um grupo de testes automáticos configurado num ponto de ancoragem. **Desligado por padrão**: só existe se você configurar. Diz quais etapas do trecho confere; se falha, só essas voltam, com o motivo. Não é reprovação. | D-042 |
| **Refazer** | Reabrir as etapas escolhidas de um trecho reprovado e submeter o ponto de novo. Só vale antes da entrega; depois, é processo novo. | D-013, D-064, D-096 |
| **Sessão de ajuste** | Conversa com o Claude, aberta com o contexto do trecho reprovado, para trabalhar até chegar à aprovação. | D-013 |
| **Ajuste do processo aplicado** | Qualquer desvio em relação ao Modelo (adicionar ou remover etapas ou pontos, liberação forçada), feito por editor, texto, prompt ou JSON, com justificativa registrada. | D-013 |
| **Sugestão** | Conjunto de mudanças preparado pelo Claude (sozinho ou numa reunião) ou pelo usuário, que só é aplicado depois de aprovado, item a item. Antes se chamava "pacote de alterações". | D-005, D-037 |
| **Proposta** | Só a proposta **comercial** enviada a um lead ou cliente (itens, parcelas, versões). Não é usada para as mudanças do Claude (ver Sugestão). | D-031, D-037 |
| **Contrato da etapa** | O que a etapa recebe, o que entrega, o que pode acessar e quando está pronta. Não depende de quem faz. | D-016 |
| **Contexto do processo** | Termo antigo (D-017). Hoje é o **Dono (do trabalho)**: um cliente ou a empresa, com área (D-037). | D-017, D-037 |
| **Processo recorrente** | Rotina que aplica um Processo da biblioteca em intervalo diário, semanal ou mensal. Cada ocorrência é um Processo Aplicado. | D-017 |
| **Roteiro guiado** | Como a etapa manual é mostrada à pessoa: o sistema conduz a execução passo a passo (em que ferramenta entrar, o que copiar, o que fazer e o que trazer de volta). | D-018 (validado na D-031) |
| **Entrada obrigatória** | O que a etapa precisa para começar. Se faltar, ela fica `esperando`, com o motivo, e continua sozinha quando chegar. | D-018, D-027 |
| **Catálogo de ferramentas** | Nome antigo. Hoje é o catálogo de **conexões**. | D-019, D-127 |
| **Fila do agente** | As etapas `pronta` que são do agente. Ele reserva, executa e entrega. | D-020, D-029 |
| **Programa do computador** | O programa do mHBOS no seu computador. Acorda o agente, baixa e envia os arquivos da etapa e confere cada ação. | D-021, D-057, D-111 |
| **Modo de execução (da etapa)** | Quem faz a etapa: `manual` (você), `ia` (o agente) ou `funcao` (o sistema, com uma função do catálogo). O padrão vem do Modelo e pode mudar depois. | D-029, D-087 |
| **Painel de contexto** | Apresentação, para a pessoa, das entradas resolvidas da etapa: links clicáveis, textos copiáveis, prompt pronto. A IA recebe os mesmos dados via MCP. | D-029 |
| **Publicação** | O complemento de rede social de um entregável: rede, perfil, tipo de conteúdo, pilar, legenda, descrição do visual, link e métricas opcionais. As datas e a situação são do entregável. Só aparece quando o social media está ligado para aquela marca (da empresa ou para clientes). | D-030, D-038 |
| **Regra de alternância** | Regra configurável por marca sobre a distribuição de tipos e pilares de conteúdo (por exemplo, não repetir o mesmo tipo em dias seguidos). | D-030 |
| **Lead** | Quem ainda não comprou. Tem o seu próprio esquema essencial e usa a base de Contatos, para virar cliente sem duplicar o cadastro. Basta um identificador. | D-031, D-082, D-116 |
| **Marca** | Identidade comercial de um cliente (posicionamento, tom, identidade visual, publicações). Um cliente pode ter várias. | D-031 |
| **Modelo de condições comerciais** | Atalho configurável que você aplica para preencher itens e parcelas de uma proposta ou contrato, editável caso a caso. | D-031 |
| **Recebimento** | Um valor a receber: descrição, valor, vencimento e se entrou. A parcela da proposta vira recebimento depois que você confere. | D-041, D-084, D-131 |
| **Entrada por JSON** | Um LLM (o Claude pelo MCP, ou outro, com o JSON colado por você) prepara mudanças em JSON; o sistema valida como o formulário e cria uma sugestão, que você aprova item a item. Vale para qualquer cadastro. | D-043 (P14) |
| **Campo da empresa** | Um campo que a empresa acrescenta a uma tabela de esquema. É uma coluna de verdade. Antes, campo personalizado. | D-031, D-079 |
| **Skill** | Pasta reutilizável com `SKILL.md` e arquivos de apoio, guardada na pasta `skills/` do repositório e cadastrada no sistema, associado a todo Etapa da biblioteca. Serve à pessoa (painel de contexto) e à IA (contexto da etapa). | D-032 |
| **Âncora (de agendamento)** | Data de referência de um Processo Aplicado: início, entrega ou nenhuma. Vem de entrada manual, de um evento, de uma recorrência ou de um campo de registro. | D-033 |
| **Direção de agendamento** | Para frente (soma as durações a partir do início) ou para trás (subtrai as durações a partir da entrega). | D-033 |
| **Tipo de prazo** | Rígido (compromisso externo, atraso gera alerta de risco) ou flexível (compromisso interno, atraso reagenda). | D-033 |
| **Backlog interno** | Fila de processos sem âncora, com prioridade e data-meta opcional, fora do calendário. | D-033 |
| **Área do cliente** | App separado (mesma API) com tudo o que o cliente vê: propostas, cópias de contratos, entregas e aprovações. Uma conta por cliente, com link único e revogável. **Fora do MVP do sistema principal**, que só deixa a interface pronta. | D-034 |
| **Execução** | O registro de cada vez que alguém (o usuário ou o Claude) trabalha numa etapa: quem, quando, com que ferramenta e prompt, e o resultado; quando foi o agente, também a ferramenta de IA (Claude Code ou Codex), o modelo e o consumo (D-051, D-055). Uma etapa pode ter várias. A antiga tela "Rotinas e Execuções" do Marco 01 passou a se chamar "Rotinas" para evitar a confusão. | §5, D-037 |
| **Dispensado** | Status que o usuário dá a um processo ou etapa que não será feito naquele período (por exemplo, uma ocorrência de rotina numa semana de feriado), com motivo. | I-39, D-037 |
| **Dono (do trabalho)** | Termo antigo. O processo não tem mais dono obrigatório: se precisa de um cliente, pede um cliente no que recebe. | D-037, D-102 |
| **Etiqueta** | Marcação livre de um contato (por exemplo, `parceiro`: cliente que recebe um projeto sem dinheiro envolvido, como vitrine). A lista fica nas Configurações. | D-037 |
| **Entregável** | A unidade comum de tudo o que a empresa produz, para clientes e para ela mesma (post, carrossel, vídeo, logo, site, peça de papelaria…), com o mesmo ciclo: previsto, em produção, pronto, entregue (ou cancelado). | D-038 |
| **Reserva** | Entregáveis prontos e sem data (por exemplo, posts atemporais), à espera de um dia para sair. Podem ter "válido até". | D-038 |
| **Tipo de entregável** | Cadastro livre do usuário (imagem, carrossel, vídeo, logo, site…). Opcional em cada entregável. | D-038 |
| **Pacote** | Previsão de entregáveis por período num item do contrato (por exemplo, por mês, 6 imagens, 4 carrosséis e 2 vídeos). | D-038 |
| **Extra** | Entregável fora do previsto no pacote, sempre com um motivo (cortesia, cobrado à parte, reposição, adiantado ou "Outro"). | D-038 |
| **Medição** | **De período:** o fechamento de um pacote (previsto × entregue × extras), com as suas decisões registradas como ajustes. **De entrega:** num contrato sem recorrência, a medição numa data do contrato ou depois de entregas, parciais ou totais; a parcela vence depois dela. | RC-05, D-038, D-043 |
| **Modelo lógico** | O dicionário de dados: cada tabela e coluna com tipo, obrigatoriedade, regras e índices, independente de banco. Fica entre o modelo conceitual (negócio) e o físico (SQL do D1). | D-044 |
| **Versão do registro** | Número que sobe a cada alteração. Quem grava diz qual versão leu; se o registro mudou nesse meio-tempo, a gravação não passa por cima: a tela avisa, mostra as duas versões e você escolhe qual fica (concorrência otimista). | D-044 (L-06) |
| **Tabela só de inclusão** | Tabela cujos registros nunca mudam nem são excluídos: versões de Modelos, ajustes, eventos do sistema, aberturas de proposta, resultados de teste. | D-044 (L-05) |
| **Modelo físico** | O banco de verdade no D1: o esquema do Drizzle (gerado do modelo lógico), as migrações SQL que criam e mudam o banco, e as medidas das consultas. | D-045 |
| **Migração** | Arquivo SQL numerado que muda o banco de um jeito registrado e repetível. Aplicada num banco de verdade, nunca muda; cada mudança nova é uma migração nova. | D-045 (F-03) |
| **Linhas lidas** | O que o D1 conta (e cobra) por consulta: todas as linhas que ele percorre, não só as que devolve. O plano gratuito permite 5 milhões por dia. | D-003, D-045 |
| **Índice parcial** | Índice só das linhas que cumprem uma condição (por exemplo, só os entregáveis abertos). Fica pequeno mesmo com anos de histórico. | D-045 (F-07) |
| **Teto de linhas** | O máximo de linhas que uma consulta-chave pode ler com três anos de histórico. Passar dele quebra o teste. | D-045 (F-11) |
| **Fechamento mensal de indicadores** | Na data de fechamento (padrão: dia 1º), o sistema calcula uma vez os números estratégicos do mês anterior (comercial, financeiro, produção) e guarda numa tabela pequena (`indicador_mensal`). As análises de meses passados leem dessa tabela; o mês em andamento é calculado na hora. Produção conta pela data da entrega; financeiro, pela data em que o dinheiro chegou. | D-046 |
| **Contrato (de dados)** | O formato exato de um dado que entra ou sai do sistema: que campos tem, de que tipo, o que é obrigatório. Escrito em Zod, no pacote `contracts`. Não confundir com o **contrato** com o cliente (comercial) nem com o **contrato da etapa**. | D-047 |
| **Esquema de formato** | Na conferência de dados, a definição de um formato, campo por campo. Não confundir com o **esquema** de dados da empresa, abaixo. | D-047 |
| **JSON Schema** | O jeito padrão de publicar um formato para outros programas. A API e o MCP publicam os contratos assim; o Claude lê dali o que cada ferramenta aceita. | D-047 |
| **Objeto fechado** | Formato que recusa chaves que não conhece. Uma chave digitada errado é barrada, em vez de ser guardada em silêncio. | CT-05 |
| **Referência (`{{ }}`)** | O jeito de apontar um dado: `{{t1.saidas.pauta}}` (a saída de uma etapa anterior), `{{parametros.entregavel}}` (um parâmetro do processo) ou `{{marca.tom_de_voz}}` (uma fonte de dados). O sistema troca a referência pelo valor quando a etapa é liberada. | CT-16 |
| **Estrutura efetiva** | O processo aplicado como ele é de fato: a cópia congelada do Modelo mais os ajustes, na ordem. É conferida de novo depois de cada ajuste. | CT-20 |
| **Efeito (de etapa)** | Uma operação que o sistema faz quando a etapa termina, ou depois do ponto do trecho dela: criar a proposta, planejar os entregáveis, aplicar outro processo. Quando a etapa é refeita, o efeito não se repete do zero. | D-024, CT-19, CT-21, CT-34 |
| **Operação** | Uma ação do sistema (criar um contato, aplicar um processo, entregar o resultado de uma etapa). A tela, a API, o agente, o JSON colado e os efeitos usam as mesmas, com o mesmo contrato. A lista é o catálogo de operações. | D-036, CT-32, `CONTRATOS.md` §7 |
| **Porta** | Por onde uma operação é chamada: você (tela e API), o agente (MCP), o JSON colado, um efeito de etapa, o sistema ou o portal do cliente. Cada operação diz por quais portas pode ser chamada e o que o agente faz com ela: direto, vira sugestão ou não faz. | CT-33 |
| **API** | Os endereços que a tela chama para ler e gravar. Saem do catálogo de operações: cada operação que você faz tem um endereço. O documento com todos eles segue o padrão de mercado (OpenAPI). | CT-40 |
| **Ferramenta (do MCP)** | Uma ação que o agente enxerga e pode chamar, com uma descrição em português. Cada operação com nome que o agente pode chamar vira uma; os cadastros entram por duas ferramentas de apoio. | CT-41 |
| **Canal** | O programa que roda no seu computador junto com o Claude Code e acorda o agente quando há trabalho para ele (etapa da IA pronta, ponto para preparar). Leva só o tipo e o número do registro, nunca texto de cliente. | D-023, CT-42 |
| **Iniciador** | O programa que faz o papel do canal quando o botão "ferramenta preferida" está no Codex: recebe os mesmos avisos e abre o Codex com o mesmo pedido. | D-057, CT-44 |
| **Canal de aviso** | Por onde um aviso chega até você: hoje Telegram e e-mail; WhatsApp ou uma chamada a outro sistema entram como conector novo. O sistema solta cada aviso uma vez e cada canal ligado recebe a sua cópia, como no AWS SNS. A lista fica nas Configurações (`canais_aviso`). Não confundir com o **canal** que acorda o agente. | D-058 |
| **Setor** | Um grupo de processos da empresa (por exemplo, Comercial, Operações, Marketing). No banco é a **área interna**. A empresa cria, renomeia e desativa os seus; os processos de todos os setores seguem a mesma estrutura. | D-017, D-058 |
| **Núcleo e partes específicas** | O núcleo é o **motor**: processos, etapas, pontos, testes, fluxos e de onde vêm os dados. Ele não conhece nenhum negócio. Contatos, clientes, vendas, projetos e o resto são **esquemas**, fora dele. | D-036, D-058, D-059 |
| **Entregável do pacote** | O lado de contrato de um entregável: de que pacote ou entrega única ele é, em que período e se conta no pacote ou é extra. Fica do lado do contrato, como a publicação fica do lado do social media. | D-038, D-058 |
| **Chave de repetição** | Uma chave que vai com cada chamada que grava. Mandada de novo com os mesmos dados (por exemplo, depois de a conexão cair), não faz duas vezes. | CT-34, CT-35 |
| **Versão atual (de um modelo)** | A única versão de um Etapa da biblioteca ou de Processo que vale para o que é novo. As anteriores são histórico: dá para ver, comparar e restaurar. O que já está rodando guarda a versão com que nasceu. | Q-088, D-027 |
| **Harness** | O próprio sistema: guarda a memória (o banco), as etapas e os dados, controla os estados, monta as listas e lembra os prazos. Não é o agente: o agente trabalha ao lado dele. | D-048 |
| **Agente** | O modelo de IA que trabalha ao lado do harness: a ferramenta escolhida no botão "ferramenta preferida", numa lista que você edita (hoje Claude Code ou Codex, D-057, D-058). Tem dois papéis: executar as etapas em modo IA e cuidar dos pontos de ancoragem em aberto, preparando cada um. **Hoje o agente é o Claude**, por isso o pacote diz "o Claude" e "o agente" para a mesma coisa. Se o Codex entrar (Q-090), os textos que valem para os dois passam a dizer "o agente". | D-048, D-053, Q-090 |
| **Camada rasa** | Termo antigo. Limitava os níveis de processos que organizam processos. Saiu na versão 2: não há limite. | D-048, D-069 |
| **Gatilho** | O que começa um processo. São quatro: horário (rotina), manual, ligação com outro processo e mudança nos dados (gatilho por evento). | D-049 |
| **Ligação entre processos** | O caminho de um processo para outro, gravado no **fluxo**. Diz o resultado que a ativa, o tipo (término → início, início → início, término → término ou início → término), a folga em dias e o que passa de um para o outro. | D-049, D-067, D-068 |
| **Folga** | Os dias somados (ou tirados, se negativa) a uma ligação entre processos. Ex.: "término → início, +2 dias". | D-049 |
| **Fila em duas origens** | A fila tem itens que nascem por regra do banco e itens estratégicos propostos pelo modelo; estes só entram depois que você aprova no ponto. | D-050 |
| **Processo de oportunidade** | Processo estratégico, disparado por horário ou gatilho, em que o modelo olha o negócio como um todo e, se acha uma oportunidade, a transforma em algo concreto para você avaliar. Por horário, roda dentro das rotinas das 7h ou das 19h, sem rotina própria. | D-050, D-053 |
| **Scrum diário** | A revisão do dia: a rotina das 7h prepara os pontos em aberto, o sistema monta as listas (suas etapas, decisões, pontos, falhas) e você resolve com o agente pelo chat. As decisões voltam ao banco. É um dos quatro ritmos dos pontos. | D-050, D-010, D-053 |
| **Retrospectiva** | Processo que olha execuções, falhas e decisões passadas e propõe ajustes nas skills e nos Modelos. Mudança de skill sempre passa pela sua aprovação. Roda dentro da rotina das 19h, sem rotina própria. | D-050, D-053 |
| **Ritmos dos pontos** | As quatro formas de ver os pontos em aberto: na hora (quando o ponto fecha), manual (você pede a lista), varredura (o sistema lista e avisa nos horários configurados, sem modelo) e Scrum diário (preparado pela rotina das 7h). Só o Scrum usa rotina. | D-053 |
| **Contexto da etapa** | O que o modelo recebe numa etapa: `novo` (sessão limpa, só o que a etapa precisa; padrão), `continua` (segue a sessão da etapa anterior) e, opcionalmente, `incluir` (o resultado de etapas anteriores escolhidas). Escolhido por etapa. | D-051 |
| **Consumo** | O uso de modelo que cada execução de IA grava (tokens ou a unidade que a ferramenta informar), com a ferramenta e o modelo. É a base do controle de cota. | D-051 |
| **Preparo do ponto** | O que o agente grava num ponto em aberto: o contexto resumido, as opções e a recomendação, para você decidir em um minuto. Não libera nada. | D-053 |
| **Ponto vencido** | Ponto em aberto que tem prazo e passou dele. É condição derivada; aparece primeiro na lista, na varredura e no Scrum. | D-053 |
| **Tentativas da IA** | Quantas vezes uma etapa volta à fila em modo IA depois de uma falha, antes de seguir como manual. Fica no Modelo; padrão 1. | D-054 |
| **Sessão do agente** | Um período de trabalho do agente na fila, com a ferramenta de IA usada (Claude Code ou Codex). Até a versão 1.64 se chamava "Sessão do Claude" (`sessao_claude`). | D-052, D-055 |
| **Ferramenta de IA** | A ferramenta com que o agente fez uma execução: `claude_code` ou `codex`. O banco já guarda as duas; quem escolhe a ferramenta de cada etapa está em aberto (Q-090). | D-052, D-055 |
| **Processos ligados** | Termo antigo. A ligação saiu do Processo da biblioteca e fica no **fluxo**. | D-049, D-067 |
| **Nível da etapa de código** | A (crítica: banco, motor de processos, núcleo, contratos, segurança), B (normal: telas, ligações, funções comuns) ou C (simples: textos, ajustes, documentação). Decide quem escreve e quem revisa a etapa. Vale só para construir o sistema. | D-056 |
| **Ficha da etapa** | O registro de cada etapa de código, em português simples, na pasta `controle/etapas/` do repositório: o que vai ser feito, o risco, o que pode dar errado e o resultado, com o pedido e o relatório. | D-056 |
| **Painel de controle** | A página `controle/PAINEL.md` do repositório, com cada etapa de código em verde (tudo certo), amarelo (em andamento ou revisão) ou vermelho (com problema), a fase atual e a próxima etapa. Não confundir com o Painel de contexto. | D-056 |
| **Merge** | Juntar uma *branch* (cópia separada do código) à versão principal do repositório. Nas fases de código, só o usuário faz, depois de o Claude dizer "pode juntar". | D-056 |
| **Motor** | A parte do mHBOS que executa o que você configurou. É o mesmo que núcleo ou core. | D-059 |
| **Fluxo** | O mapa que liga processos: quem vem depois de quem, em que resultado e o que passa. Exemplo: Post estático → Avaliação do cliente → Publicar post. | D-067, D-068 |
| **Entrega** | O que um processo deixa pronto. Por padrão, é o que sai da última etapa. Cada entrega é uma versão completa: um carrossel de 8 imagens é uma entrega só. | D-063, D-098, D-113 |
| **Resultado** | Como um processo terminou, entre as opções que você deixou prontas. Exemplo: aprovado ou pede alteração. Escolhe a ligação que o fluxo segue. | D-068 |
| **O que recebe** | A lista do que um processo precisa para começar, sem dizer de quem vem. | D-099 |
| **Função** | Uma peça pronta que a etapa chama com parâmetros. Por dentro pode ser uma consulta, um código, um serviço ou uma IA. Exemplo: últimos posts, do cliente X, 10. | D-087, D-105 |
| **Consulta pronta** | Uma função que só lê dados, escrita e testada antes, com limite e com o cliente como parâmetro. | D-078, D-107 |
| **Conexão** | A ligação da empresa com um serviço de fora, como o Google Drive ou o Figma, com a lista do que cada ação faz. | D-125, D-127 |
| **Porteiro** | A conferência de cada chamada a uma conexão, na hora: a ação está liberada nesta etapa? Ação nova começa bloqueada. | D-127 |
| **Esquema** | Um conjunto de tabelas de um assunto da empresa, como Clientes ou Contratos, instalado no banco dela. | D-079, D-092 |
| **Esquema essencial** | Um dos 11 que quase toda empresa usa. Vem com o sistema e tem botão de ligar e desligar. Desligar não apaga. | D-081, D-119 |
| **Esquema livre** | Um esquema que a empresa escolhe, adapta ou cria. Pode apontar para um essencial, nunca o contrário. | D-081, D-118 |
| **Informação compartilhada** | Um item que passa de um processo para outro, sem ser vizinho. Fica no fluxo, com nome, quem grava e quem lê. Dentro de um processo não é preciso: as etapas já leem o que as anteriores entregaram. No fim do fluxo, fica só no histórico. | D-094, D-122 |
| **Lista de substitutos** | O que fazer quando o agente chega no limite de uso: trocar de agente ou de modelo, esperar, ou esperar só se a troca não der certo. | D-089 |
| **Transferência de arquivo** | O programa do seu computador baixa do Drive só os arquivos da etapa, envia a versão nova e apaga a cópia. | D-080, D-111 |
| **Instalação virgem** | O mHBOS novo de uma empresa, com o banco só dela e nenhum dado. | D-092 |
| **Pacote de peças** | Um conjunto de processos, fluxos, funções e esquemas prontos para instalar numa empresa, sem mexer no core. | D-123, D-128 |
| **Aprendizado** | Uma correção sua que virou regra, depois que você aprovou, com o lugar onde ela vale. | D-121 |
| **Molde** | O mHBOS como ele é: sem nada de uma empresa. Cada empresa instala a sua cópia. | D-133 |
| **Modelo** | Um processo ou etapa geral que vem pronto para copiar. A cópia é da empresa. | D-133 |
| **Fábrica de tabelas** | A parte que cria e muda as tabelas da empresa pela definição, mostrando antes o que vai acontecer. | D-079 |
| **Ação de um esquema** | O que mexe em mais de um registro de uma vez, como aceitar uma proposta. | CT-48 |
