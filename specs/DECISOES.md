# Registro de decisões — mHBOS

> **Estado consolidado:** o texto vigente e integrado de todas as decisões está em `ESPECIFICACAO_TECNICA.md`. Este arquivo guarda **o histórico e as razões**. Quando uma decisão tem complementos posteriores (por exemplo, D-020 e D-021), **o complemento mais recente prevalece**.

## Índice

| ID | Título | Status |
|---|---|---|
| D-001 | Escopo: o sistema completo da empresa | Validada (direção) · **v2: muda em parte** |
| D-002 | Cloudflare como infraestrutura | Validada · **v2: continua** |
| D-003 | Plano gratuito → Workers Paid | Validada · **v2: continua** |
| D-004 | Sem espelho no Supabase | Validada · **v2: continua** |
| D-005 | Sistema preparado para agentes (fundação) | Validada (diretriz) · **v2: continua** |
| D-006 | MCP próprio como camada fina | Proposta aceita · **v2: muda em parte** |
| D-007 | Claude Code com a conta Pro; restrição de OAuth | Proposta aceita · **v2: continua** |
| D-008 | Três camadas: organização sem depender do computador | Validada · **v2: continua** |
| D-009 | Regra é do sistema, julgamento é do Claude | Validada · **v2: continua** |
| D-010 | Reunião assistida no MVP | Validada (MVP) / desenho em proposta · **v2: muda em parte** |
| D-011 | Referência de UX | Validada · **v2: continua** |
| D-012 | Método das especificações | Validada · **v2: continua** |
| D-013 | Processos com pontos de ancoragem, sem concorrência | Validada (conceito) · **v2: muda em parte** |
| D-014 | Vocabulário (Modelo de Processo, Processo Aplicado…) | Validada · **v2: muda em parte** |
| D-015 | Prazos padrão editáveis | Validada (direção) · **v2: continua** |
| D-016 | Tarefa como contrato automatizável | Validada (direção) · **v2: muda em parte** |
| D-017 | Tudo é processo; interno e externo; recorrência | Validada · **v2: muda em parte** |
| D-018 | Roteiro guiado e entradas obrigatórias | Validada (D-031, resposta 16) · **v2: muda em parte** |
| D-019 | Conectores no nível da tarefa; catálogo de ferramentas | Validada (conectores no nível da tarefa) / resto em proposta · **v2: muda em parte** |
| D-020 | Fila de IA e gatilhos (com complementos) | Proposta, superada em parte pelo D-023 · **v2: continua** |
| D-021 | Executor local (com complementos) | Validada; texto de referência na D-023 · **v2: continua** |
| D-022 | Síntese do caminho recomendado | Proposta; **escopo do MVP substituído pelo D-026** · **v2: continua** |
| D-023 | **Mecanismo oficial de acionamento e controle de acesso** | **Validada** · **v2: muda em parte** |
| D-024 | Registros alterados por processos; gatilho por evento | Direção do usuário / proposta · **v2: muda em parte** |
| D-025 | **Tudo o que é configurável fica nas Configurações do sistema** | **Validada** · **v2: muda em parte** |
| D-026 | **Escopo do MVP = tudo o que foi discutido; ordem de implementação** | **Validada** · **v2: muda em parte** |
| D-027 | Validação dos itens que bloqueavam o código (estados, histórico completo, login, stack, tipos de valor) | **Validada** · **v2: muda em parte** |
| D-028 | Método de implementação (orientado por especificação, fases com portas, fatias verticais, benchmark) | **Validada** · **v2: continua** |
| D-029 | Modo de execução (manual ou IA) decidido por tarefa no processo aplicado; contexto da tarefa acessível a pessoa e à IA | **Validada** · **v2: muda em parte** |
| D-030 | Social media: registro de publicações (histórico de conteúdo) com métricas opcionais | Direção do usuário / desenho em proposta · **v2: vira esquema livre** |
| D-031 | Condições comerciais configuráveis; respostas do levantamento comercial e financeiro | **Validada** · **v2: muda em parte** |
| D-032 | Skills: padrão em toda tarefa, não obrigatórias, desativáveis; pasta no repositório (GitHub). O Drive pode ser usado pela API (corrigido pela D-037) | **Validada** · **v2: muda em parte** |
| D-033 | Agendamento de processos: âncora, direção e tipo de prazo (resolve os processos internos); marcação externo/interno | **Validada** · **v2: muda em parte** |
| D-034 | **Área do cliente**: app separado (sobre a mesma API) com tudo o que o cliente vê; branding; **fora do MVP**, com o sistema preparado para ela | **Validada** · **v2: vira esquema livre** |
| D-035 | Resultados dos benchmarks da fase 1 (auditoria, estados, versões, funil, campos personalizados, IDs, D1/Drizzle) | Proposta · **v2: continua** |
| D-036 | **Acoplamento muito fraco, operações em funções separadas, injeção de dependências, troca de banco a qualquer momento** | **Validada** (exigência do usuário) · **v2: muda em parte** |
| D-037 | Respostas ao modelo conceitual v2: dono do trabalho, status "dispensado", versões de proposta, "sugestão", "execução" e tela "Rotinas", parceiros como clientes com etiqueta, ficha como texto; esclarecimento sobre o Drive | **Validada** · **v2: muda em parte** |
| D-038 | Entregável como unidade comum de tudo o que a empresa produz; reserva (pronto sem data); tipos livres; previsão por pacote no contrato; publicação como complemento; tela única de entregáveis com filtros; saldo e extras decididos no fechamento | **Validada** · **v2: vira esquema livre** |
| D-039 | Gestão de referências dentro do sistema (proposta) | **Substituída pela D-040** · **v2: sem efeito** |
| D-040 | A gestão de referências fica fora do sistema: o usuário escolhe as referências e as coloca num lugar pré-definido; um app separado pode vir no futuro | Validada · **v2: muda em parte** |
| D-041 | Fronteira do sistema: gestão, produção de conteúdo e orquestração de agentes. Financeiro só com pago ou não pago; aviso antes do fim da vigência; contrato contínuo pode ser pausado ou finalizado; o resto fica fora | Validada (detalhes: Q-077, Q-078 e D-043) · **v2: muda em parte** |
| D-042 | Testes automáticos nos pontos de ancoragem (hooks configurados no ponto), **desligados por padrão**. Princípio P13: o comportamento do processo é configuração do processo, não do backend | Validada (17/12/2026) · **v2: continua** |
| D-043 | Respostas de 17/12: extra cobrado vira parcela; entrada por JSON preparada por LLMs; parcela vence por data, e contrato sem recorrência paga por medições (em data ou depois de entregas); pausar e finalizar contrato | Validada (17/12; a Q-084 confirmou a ligação parcela–medição) · **v2: vira esquema livre** |
| D-044 | Modelo lógico de dados (fase 1, etapa 2): 68 tabelas com tipos, obrigatoriedade, regras, únicos e índices, independente de banco; decisões L-01 a L-22 | **Validada** em 17/12/2026 (Q-085) · **v2: refeita** |
| D-045 | Modelo físico (fase 1, etapa 3): esquema Drizzle gerado do modelo lógico, migrações do D1, medida com três anos de histórico; decisões F-01 a F-13 e índices novos | **Validada** em 17/12/2026 (Q-086), exceto a taxa do funil, que virou a D-046 · **v2: refeita** |
| D-046 | Fechamento mensal de indicadores (Data e Analytics): no dia 1º, o sistema grava os números estratégicos do mês anterior numa tabela pequena (`indicador_mensal`); produção pela data da entrega, financeiro pela data do recebimento | **Validada** em 17/12/2026 (Q-087); a lista de indicadores foi delegada ao Claude · **v2: vira esquema livre** |
| D-047 | Contratos (fase 2): os esquemas de tudo o que entra e sai, em Zod 4, gerados do modelo lógico para as tabelas e escritos à mão para os formatos JSON, os processos e os avisos do canal; decisões CT-01 a CT-45 | Proposta em 17/12/2026 (etapas 1 e 2 de 4), com a etapa 3 (catálogo de operações) e a etapa 4 (portas e página de revisão) em 21/12/2026; a revisão é na porta da fase 2 (`visualizacao/revisao_fase2.html`); Q-088 respondida (só a versão atual vale) · **v2: refeita** |
| D-048 | O sistema é o harness: tudo é processo, tudo é estado, decisão só no ponto de ancoragem (decisão no meio vira duas tarefas); camada rasa de processos que organizam processos; o agente executa e cuida dos pontos pendentes | Validada (18/12/2026) · **v2: muda em parte** |
| D-049 | Quatro tipos de gatilho (horário, manual, ligação com outro processo, mudança nos dados) e ligações entre processos no padrão do MS Project (TI, II, TT, IT, com folga) | Validada (18/12/2026) · **v2: muda em parte** |
| D-050 | Fila em duas origens (regra do banco e itens estratégicos do modelo, aprovados por você); oportunidade, Scrum diário e retrospectiva como processos; mudança de skill passa por você | Validada (18/12/2026) · **v2: muda em parte** |
| D-051 | Contexto (novo, continua, incluir), modelo e conferência da saída escolhidos por tarefa; a execução grava ferramenta, modelo e consumo | Validada (18/12/2026) · **v2: muda em parte** |
| D-052 | Ferramentas de execução (Claude Code e Codex), quem escolhe a ferramenta e como o harness aciona cada uma | Proposta (18/12/2026); em aberto na Q-090, vale a regra atual (D-007, D-023) · **v2: muda em parte** |
| D-053 | Pontos em aberto: prazo opcional por ponto; o agente revisa todos os pontos em aberto todo dia, sempre avisa e prepara cada um com contexto, opções e recomendação; nada se decide sozinho; quatro ritmos (na hora, manual, varredura sem modelo, Scrum preparado às 7h); estratégia dentro das rotinas das 7h e 19h | Validada (18/12/2026) · **v2: continua** |
| D-054 | Erro é da tarefa: o processo fica aberto até tudo dar certo; tentativas da IA no Modelo (padrão 1, como a D-029) | Validada (18/12/2026) · **v2: continua** |
| D-055 | Passo 0: a arquitetura do harness no banco e nos contratos, coluna por coluna (os 14 itens do `COMPATIBILIZACAO.md`), com três mudanças: o modelo da execução em coluna própria, o banco já preparado para Claude Code e Codex, e os limites de uso por ferramenta nas Configurações | Validada (20/12/2026), item a item · **v2: muda em parte** |
| D-056 | Fluxo de trabalho nas fases de código: Claude como arquiteto e desenvolvedor do código importante, Antigravity como executor com acesso ao GitHub, ChatGPT como segunda opinião; três níveis de tarefa; ciclo de cada tarefa; painel e fichas em linguagem simples; merge só pelo usuário. Testes, versão principal travada, AGENTS.md como arquivo único de regras e uso da cota; toda versão nova vem com o pedido pronto para subir | Validada (21/12/2026), item a item · **v2: continua** |
| D-057 | Acordar o agente: Claude Code ou Codex, conforme o botão "ferramenta preferida"; o Claude Code pelo canal, o Codex pelo iniciador, dois conectores fora do núcleo, com o mesmo aviso e as mesmas ferramentas do MCP | Validada (21/12/2026); responde os itens (1) e (2) da Q-090 · **v2: muda em parte** |
| D-058 | Acoplamento fraco: tudo são processos na mesma estrutura, agrupados por setores que a empresa cria; o núcleo não aponta para nenhuma parte específica (a ligação fica do lado dela); o agente é uma coluna escolhida numa lista que você edita; os avisos saem uma vez e cada canal ligado recebe (como o SNS); rotinas e botões seguem o agente escolhido; nomes genéricos no lugar de nomes de fornecedor | Validada (21/12/2026), sobre a análise de acoplamento da 1.72 · **v2: muda em parte** |
| D-059 | O motor não conhece o negócio (V2-01) | **Validada** |
| D-060 | Serve para qualquer empresa (V2-02) | **Validada** |
| D-061 | Tudo é configurado antes, por você (V2-03) | **Validada** |
| D-062 | Tudo é configurável e ajustável (V2-04) | **Validada** |
| D-063 | Todo processo tem uma entrega (V2-05) | **Validada** |
| D-064 | Alteração é um processo novo (V2-06) | **Validada** |
| D-065 | A avaliação do cliente é um processo à parte (V2-07) | **Validada** |
| D-066 | Publicar é sempre um processo próprio (V2-08) | **Validada** |
| D-067 | A ligação fica fora do processo, no fluxo (V2-09) | **Validada** |
| D-068 | O resultado indica qual ligação seguir (V2-10) | **Validada** |
| D-069 | Não há limite (V2-11) | **Validada** |
| D-070 | Processos que administram processos são parte do sistema (V2-12) | **Validada** |
| D-071 | O setor estratégico só faz o que você autorizou (V2-13) | **Validada** |
| D-072 | As decisões críticas são suas, uma a uma (V2-14) | **Validada** |
| D-073 | Regra complexa é processo com etapas (V2-15) | **Validada** |
| D-074 | Cada fila de referências é um processo (V2-16) | **Validada** |
| D-075 | Três tipos de fonte: (V2-17) | **Validada** |
| D-076 | O sistema funciona inteiro sem RAG (V2-18) | **Validada** |
| D-077 | A etapa recebe só o que precisa (V2-19) | **Validada** |
| D-078 | As consultas ficam prontas antes, fora do motor (V2-20) | **Validada** |
| D-079 | Tabelas se criam pela configuração (V2-21) | **Validada** |
| D-080 | Os arquivos ficam no Drive (V2-22) | **Validada** |
| D-081 | Duas categorias (V2-23) | **Validada** |
| D-082 | Clientes, leads e fornecedores são separados (V2-24) | **Validada** |
| D-083 | O comercial entra nos essenciais (V2-25) | **Validada** |
| D-084 | Contratos e recebimentos são assuntos diferentes (V2-26) | **Validada** |
| D-085 | O que tinha saído do sistema só volta como esquema livre (V2-27) | **Validada** |
| D-086 | Áreas diferentes merecem esquemas diferentes (V2-28) | **Validada** |
| D-087 | Existe um catálogo de funções (V2-29) | **Validada** |
| D-088 | Primeiro se usa o que já existe (V2-30) | **Validada** |
| D-089 | Quando acaba o limite de uso (V2-31) | **Validada** |
| D-090 | A primeira entrega é só o core, com os esquemas essenciais (V2-32) | **Validada** |
| D-091 | Tudo segue um padrão de item, na linha do n8n (V2-33) | **Validada** |
| D-092 | Cada empresa nasce de uma instalação virgem (V2-34) | **Validada** |
| D-093 | Os arquivos entram por um conector (V2-35) | **Validada** |
| D-094 | Algumas informações precisam durar mais que uma etapa: (V2-36) | **Validada** |
| D-095 | Ferramenta diferente, processo diferente (V2-37) | **Validada** |
| D-096 | Refazer dentro do processo continua existindo (P-01) | **Validada** |
| D-097 | A alteração não começa do zero (P-02) | **Validada** |
| D-098 | A entrega pode apontar outra etapa (P-03) | **Validada** |
| D-099 | O processo diz só o que precisa receber (P-04) | **Validada** |
| D-100 | Os quatro tipos de ligação e a folga em dias continuam (P-05) | **Validada** |
| D-101 | Fluxo que se repete sem parar (P-06) | **Validada** |
| D-102 | O processo pode rodar sem cliente (P-07) | **Validada** |
| D-103 | O que já está rodando não muda (P-08) | **Validada** |
| D-104 | Enviar junto, responder separado (P-09) | **Validada** |
| D-105 | Consulta e função viram um catálogo só (P-10) | **Validada** |
| D-106 | As consultas nascem ao montar a etapa (P-11) | **Validada** |
| D-107 | O sistema testa cada consulta sozinho: (P-12) | **Validada** |
| D-108 | Cada função diz o que fazer quando não acha nada: (P-13) | **Validada** |
| D-109 | O agente só usa as funções liberadas naquela etapa (P-14) | **Validada** |
| D-110 | Material fixo é um parâmetro fixo da etapa (P-15) | **Validada** |
| D-111 | Quem baixa e envia é o programa que já acorda o agente (P-16) | **Validada** |
| D-112 | Etapa com arquivo só roda com o computador ligado (P-17) | **Validada** |
| D-113 | A entrega é a peça inteira (P-18) | **Validada** |
| D-114 | A aprovação vale para aquela versão (P-19) | **Validada** |
| D-115 | A peça lembra de onde veio: (P-20) | **Validada** |
| D-116 | Clientes, leads e fornecedores dividem uma base comum (P-21) | **Validada** |
| D-117 | O comercial se divide em três: (P-22) | **Validada** |
| D-118 | Um livre pode apontar para um essencial, nunca o contrário (P-23) | **Validada** |
| D-119 | Desligar não apaga (P-24) | **Validada** |
| D-120 | Regras de dinheiro ficam travadas (P-25) | **Validada** |
| D-121 | O sistema aprende com as suas correções (P-26) | **Validada** |
| D-122 | Informação compartilhada, em vez de cache (P-27) | **Validada** |
| D-123 | Adaptar uma empresa nunca mexe no core (P-28) | **Validada** |
| D-124 | A primeira entrega é provada com duas empresas fictícias diferentes (P-29) | **Validada** |
| D-125 | Todo conector tem um contrato curto (P-30) | **Validada** |
| D-126 | O conector de RAG liga a um serviço de busca pronto (P-31) | **Validada** |
| D-127 | Conexões MCP são geridas em três níveis (P-32) | **Validada** |
| D-128 | O que entra na primeira entrega: (P-33) | **Validada** |
| D-129 | Um usuário só no começo (P-34) | **Validada** |
| D-130 | Quando um lead vira cliente | **Validada** |
| D-131 | As parcelas de uma proposta aceita | **Validada** |
| D-132 | Nenhuma etapa é pulada por condição | **Validada** |
| D-133 | O mHBOS é um molde; o que é de uma empresa fica fora dele | **Validada** |
| D-134 | A versão 2.0 está aprovada: as fases 1 e 2, refeitas | **Validada** |
| D-135 | A fundação: um banco de teste, a chave no GitHub, a trava e a publicação automática | **Validada** |
| D-136 | A revisão do ChatGPT no código crítico vale a partir da fase 3 | **Validada** |
| D-137 | O context do assunto fica no motor | **Validada** |
| D-138 | O fluxo passa a se chamar bloco | **Validada** |
| D-139 | Um centralizador por assunto | **Validada** |
| D-140 | A receita de cada serviço | **Validada** |
| D-141 | Fluxo volta só como nome do caminho de um pedido | **Validada** |
| D-142 | O serviço que se repete | **Validada** |
| D-143 | A gestão de prazo no centralizador | **Validada** |
| D-144 | A ligação entre assuntos | **Validada** |
| D-145 | A conferência e o fechamento do centralizador | **Validada** |
| D-146 | Recomeça a partir de | **Validada** |
| D-147 | Quem faz a etapa pode vir do que o processo recebe | **Validada** |
| D-148 | Regras de bloco que os testes de uso pediram | **Validada** |
| D-149 | Os outros itens do pedido esperam o item marcado (2.3) | **Validada** |

Formato de cada item: **status · data · origem**, seguido de contexto, decisão, alternativas consideradas, consequências e conflitos.

---

## Bloco A — Base e escopo

### D-001 — Escopo: o sistema completo da empresa
**Status:** validada como direção · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O escopo é o motor geral, com os essenciais. A agência é só um exemplo. Ver D-090.

> **Nota de compatibilização (16/12/2026):** o módulo administrativo saiu (D-031: o administrativo é feito por processos), e o controle de custos também (D-041).

**Contexto.** O Marco 01 tratava principalmente da operação produtiva: processos, tasks, calendário, rotinas e Console. O usuário quer que o mHBOS atenda **uma empresa por inteiro**. Isso significa ter processos bem definidos e rastreáveis: no meio de um processo, saber exatamente qual etapa já foi feita e por quem.

**Decisão.**
- Os **requisitos funcionais da operação** aprovados no Marco 01 continuam válidos.
- A **forma de construção** do pacote anterior é histórica: plano de marcos, ordem de desenvolvimento e infraestrutura.
- O escopo passa a incluir também **comercial, CRM, controle de custos e gestão administrativa**.

**Uso previsto em 2027.** A empresa está começando. O ano deve ter muito CRM para parcerias comerciais, projetos-base para amadurecer os processos e muita **produção de material de marketing**. O volume de uso esperado é baixo.

**Consequências.**
- Os módulos novos ainda **não têm requisitos levantados**. Nada deve ser inventado antes do levantamento (Q-006).
- A modelagem anda em duas camadas: o **núcleo estável** (operação já especificada) e os **módulos em descoberta**.

---

## Bloco B — Infraestrutura

### D-002 — Cloudflare como infraestrutura
**Status:** validada · 07/12/2026 · usuário (com recomendação do Claude)

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** O pacote anterior previa React, Firebase Auth, Firestore, plano Spark e nenhum backend próprio. Com o escopo ampliado (D-001) e a preparação para agentes (D-005), essa base deixou de servir.

**Decisão.** Usar Cloudflare Workers como API e backend, o D1 (banco SQL) e os Cron Triggers para tarefas agendadas.

**Por quê:**
1. **Os dados são relacionais.** CRM, custos, comercial e operação se cruzam (por exemplo, custo por projeto por cliente). O D1 é SQL. No Firestore, que é orientado a documentos, esses relatórios ficam trabalhosos.
2. **O backend vem incluído.** Os Workers rodam código de servidor, e o Firebase gratuito não tem Cloud Functions.
3. **Os Cron Triggers geram as rotinas recorrentes** sem serviço pago. Isso resolve boa parte da antiga pendência Q-07 do Marco 01.
4. **Ter uma API própria é a base para o agente** (D-005, D-006).

**O que se perde em relação ao Firebase:** autenticação pronta, tempo real e modo offline nativos, além de mais código de backend para escrever.

**Substitui:** Firebase/Firestore como banco oficial, o plano Spark e a regra "sem backend HTTP próprio".

---

### D-003 — Plano: começar no gratuito e subir para o Workers Paid (US$ 5/mês)
**Status:** validada · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Limites conferidos em 07/12/2026.** Os limites valem **por conta**, não por projeto.

| | Gratuito | Workers Paid (mín. US$ 5/mês) |
|---|---|---|
| Requisições Workers | 100 mil/dia | 10 milhões/mês incluídas |
| CPU por chamada | 10 ms | até 5 min (padrão 30 s); Cron até 15 min |
| D1: bancos e tamanho | 10 bancos, 500 MB cada, 5 GB no total | 10 GB por banco |
| D1: linhas lidas | 5 milhões/dia | 25 bilhões/mês |
| D1: linhas escritas | 100 mil/dia | 50 milhões/mês |
| Durable Objects | — | incluídos |

**Atenção.** Desde 01/09/2026, quando o plano gratuito passa do limite diário, as consultas ao D1 **falham** até a meia-noite UTC (21h em Brasília). Na prática, o sistema fica fora do ar até lá.

**Decisão.** Começar no plano gratuito e subir para o Workers Paid quando o sistema entrar em operação crítica ou quando o agente entrar.

**Análise para produção com agente.** O plano pago sobra. Um agente fazendo 100 chamadas por hora, 24 horas por dia, gera cerca de 72 mil requisições por mês, menos de 1% do que está incluído. **O custo que conta é o do modelo de IA, não o da infraestrutura.**

**Riscos.**
- O D1 conta as linhas percorridas, não as devolvidas. Uma consulta sem índice consome a cota rápido.
- Um agente consultando o sistema em excesso também consome a cota.

---

### D-004 — Sem espelho no Supabase
**Status:** validada · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** O pacote anterior previa o Supabase como espelho somente para leitura pela IA, com importação de dados por copiar e colar.

**Decisão.** O espelho sai. O agente lê e propõe mudanças pela própria API e pelo MCP (D-005, D-006).

---

## Bloco C — Preparação para agentes

### D-005 — O sistema é desenhado para ser operado também por agentes
**Status:** validada como diretriz · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

> **Nota de compatibilização (16/12/2026):** o conflito com a I-18 (item 2) foi resolvido pela D-027: o histórico é completo.

**Contexto (segundo o usuário, o ponto mais importante para a arquitetura).** O sistema não precisa ser um agente. Ele precisa **dar a base** para, no futuro, conversar muito bem com agentes, inclusive agentes construídos na abordagem *harness* e um agente sempre ativo. Esse agente deve conseguir saber o que precisa ser feito e quando, priorizar e orquestrar o trabalho, como um gerente da empresa.

**O que NÃO muda:** os requisitos funcionais da operação (processos lineares, snapshots, calendário, rotinas e Console).

**O que muda na fundação.** O usuário pediu que estes pontos estejam nas especificações técnicas, já prontos para virar código:
1. **API como núcleo.** As regras de negócio ficam no backend. A interface web e o agente são dois clientes da mesma API, e nenhuma regra existe só na tela.
2. **Histórico de eventos.** Cada mudança fica registrada: quem fez (pessoa ou agente), o quê, quando, e o antes e o depois. É isso que dá rastreabilidade e dá ao agente o contexto de que ele precisa.
3. **Estados com transições explícitas**, definidos em contrato. Nenhum registro fica num estado inválido.
4. **Atores e permissões.** Pessoas e agentes são identidades com permissões próprias, mesmo com um único usuário hoje.
5. **Propor e aprovar.** O agente propõe e uma pessoa aprova. A autonomia é configurável por tipo de ação.
6. **Dados para priorizar.** Prazo, prioridade, responsável, estimativa e bloqueios são campos estruturados.
7. **Domínio legível por máquina.** IDs estáveis, nomes consistentes, glossário e esquema documentado. As especificações também servem de contexto para o agente.

**⚠️ Conflito.** O item 2 entra em choque com a decisão I-18 do Marco 01 ("não implementar histórico, versionamento ou auditoria pesados"). Ver Q-002.

---

### D-006 — Comunicação do agente com o sistema: um MCP próprio, como camada fina
**Status:** proposta aceita como direção · 07/12/2026 · Claude, discutida com o usuário

> **Versão 2 (22/12/2026):** Muda em parte. As ferramentas do agente passam a depender do que a etapa libera (D-109), e as chamadas a outros serviços passam pelo porteiro (D-127). Ver D-078, D-109, D-127.

**Contexto.** O usuário perguntou como o agente se comunicaria com o sistema: criando um MCP próprio ou usando um MCP externo.

**Decisão proposta.** Um **servidor MCP próprio**, na mesma conta Cloudflare, funcionando como **camada fina** sobre o núcleo de domínio.

```text
   Interface Web            Claude / agente harness / outro agente
         │                                │
         ▼                                ▼
   (cliente da API)                  Servidor MCP  ← adaptadores finos
         └──────────── API (contrato) ────┘
                          │
        NÚCLEO DE DOMÍNIO: regras, estados, permissões,
        propostas, histórico de eventos
                          │
                     D1 (SQL)   +  Cron Triggers
```

**Por que não um MCP externo genérico** (por exemplo, acesso SQL direto ao banco): o agente passaria por cima de todas as regras de negócio.

**Princípios das ferramentas MCP:**
- **Ferramentas por intenção**, e não por tabela. Exemplos: `listar_pendencias`, `resumo_do_dia`, `concluir_task`, `propor_processo_para_projeto`, `o_que_mudou_desde`.
- **Recursos de leitura** com contexto: glossário, biblioteca de processos, ficha do cliente.
- **Leitura livre e escrita controlada**, pelo mecanismo de propostas.
- **Toda chamada tem autor** identificado e entra no histórico.
- **Base para um agente sempre ativo:** a consulta "o que mudou desde X" e os Cron Triggers.
- **Não depende de um modelo específico:** qualquer cliente MCP se conecta.

**Observação técnica.** A Cloudflare oferece MCP remoto com OAuth (`workers-oauth-provider`), e a documentação dela já marcou o caminho antigo (`McpAgent`) como obsoleto. Como esse ecossistema muda rápido, o MCP precisa ser fino: se o padrão mudar, troca-se só o adaptador.

---

### D-007 — Cenário 1: o Claude Code (conta Pro) como "cérebro", conectado pelo MCP
**Status:** proposta aceita como primeiro cenário · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** O usuário quer usar o Claude Code com a conta Pro dele como modelo de IA, sem montar um harness próprio por enquanto. A referência de arquitetura para um agente sempre ativo tem cinco peças: entrada de eventos, timers, memória, permissões e saída.

**Achado importante (regras da Anthropic, conferidas em 07/12/2026).** O login OAuth dos planos Free, Pro e Max serve exclusivamente ao Claude Code e ao Claude.ai. Usar esses tokens em qualquer outro produto, ferramenta ou serviço, **inclusive no Agent SDK**, viola os Termos de Uso. A Anthropic bloqueia isso no servidor desde janeiro de 2026.
- **Agent SDK com a conta Pro está fora de questão.** Esse caminho exige chave de API, com cobrança por uso.
- **Um executor próprio que controle o Claude Code em modo automático é zona cinzenta.** Não depender disso sem conferir a página oficial de conformidade.

**Decisão proposta.** Nenhum executor próprio. O trabalho se divide assim:
- **o sistema** faz a parte determinística: entrada e saída de eventos, timers, memória e regras;
- **o Claude Code** faz a parte inteligente, usando apenas recursos nativos e oficiais.

**Conexão.** `claude mcp add --transport http <nome> <url>`, com login OAuth (pelo `/mcp`) ou token Bearer.

| Peça | Quem faz |
|---|---|
| Entrada de eventos | O sistema (Worker): recebe e registra eventos sem chamar o modelo |
| Timers | Cron Triggers do sistema para o que é determinístico; Rotinas do Claude Code para o que precisa de IA |
| Memória | O sistema (D1), mais `CLAUDE.md` e as instruções. Fica sob controle do sistema, independente do runtime |
| Permissões | OAuth do MCP, propostas e aprovações, permissões do Claude Code |
| Saída | Notificações enviadas pelo próprio sistema (por exemplo, Telegram), sem IA |

**Recursos oficiais do Claude Code:**
- **Rotinas:** execuções agendadas na nuvem da Anthropic, que funcionam com o computador desligado. Podem ser disparadas por horário ou por API (cada uma tem endereço e token próprios). **No Pro, o limite é de 5 por dia**, e elas consomem a cota normal. Estão em prévia.
- **Channels (Telegram):** plugin oficial. **Só responde enquanto uma sessão do Claude Code está aberta.** Também está em prévia.

**Fases (cada uma evolui sem refazer a anterior):**

| Fase | Agente | O que muda |
|---|---|---|
| 1 | Claude Code sob demanda, com o MCP | Só o MCP |
| 2 | Rotinas agendadas ou acordadas pelo Worker, mais notificações | Só o agendamento |
| 3 | Agente sempre ativo (Channels numa VM ou harness próprio) | O mesmo MCP, com outro cliente |

**Limites:** a cota do Pro é compartilhada com o uso normal e com o desenvolvimento; são 5 rotinas por dia; e os recursos são novos, sujeitos a mudança.

---

### D-008 — Sempre organizado, sem depender do computador: três camadas
**Status:** validada (essência) · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** Para o usuário, "sempre ativo" não significa um agente analisando tudo o tempo todo. Significa **o sistema sempre organizando as tarefas, mandando lembretes e ajudando na organização, sem depender do computador aberto nem do horário comercial** ("não dá para trabalhar só das 9 às 6").

**Decisão.**
1. **O sistema, 24 horas por dia, no Cloudflare:** lembretes, avisos de atraso, geração de rotinas, agenda do dia e notificações. Sem IA e sem computador ligado.
2. **O Claude em horários marcados, pelas Rotinas na nuvem:** por exemplo, um briefing às 7h e o fechamento do dia às 19h. Até 5 por dia no Pro.
3. **Conversa sob demanda pelo celular:** o MCP adicionado como conector no Claude.ai e usado pelo app. Precisa ser verificado na implementação (Q-008).

**Fora do escopo por enquanto:** um agente que toma iniciativa sozinho a qualquer momento. Isso exigiria uma máquina sempre ligada ou API paga por uso, e fica para uma fase futura.

**Exemplo de um dia:**
- **7h00:** o sistema manda a agenda do dia.
- **7h05:** chega a análise do Claude.
- **15h:** pelo celular, o Claude registra a proposta de uma reunião, e o usuário aprova.
- **18h:** o sistema avisa sobre uma rotina.
- **19h:** o Claude manda o fechamento do dia.
- **Fim de semana:** os lembretes continuam chegando.

---

### D-009 — Princípio: "regra é do sistema, julgamento é do Claude"
**Status:** validada · 07/12/2026 · usuário ("achei bem interessante")

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** O usuário percebeu que muita coisa que ele imaginava como "o Claude intervindo e conversando comigo" pode ser feita **pelo próprio sistema**, com lembretes e integração com a agenda.

**Decisão.** O teste é simples: **se dá para escrever como regra, é do sistema. Se exige julgamento, é do Claude.**

**Exemplos do sistema (regra):**
- avisar 1 dia antes de cada prazo;
- mandar a agenda do dia às 7h;
- lembrar todos os dias de uma rotina atrasada até ela ser resolvida;
- avisar 30 minutos antes de cada reunião;
- toda sexta, mandar a lista do que ficou pendente.

**Exemplos do Claude (julgamento):**
- "por onde começo esta semana?";
- "surgiu algo urgente, o que dá para remanejar?";
- "por que este cliente está com 3 projetos atrasados?";
- "monte o plano de produção do novo cliente".

**Por que este é o desenho mais robusto:**
- os lembretes nunca falham por falta de cota da IA;
- não têm custo nem limite;
- a IA fica reservada para o que realmente agrega, e as 5 rotinas do Pro passam a sobrar.

**Próximo passo:** a lista de lembretes e automações (Q-004).

---

## Bloco D — Reuniões assistidas

### D-010 — A reunião assistida entra no MVP
**Status:** validada (entrada no MVP) · desenho detalhado ainda como proposta · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. A reunião assistida vira processo, com o esquema livre Reuniões e decisões.

**Contexto.** O usuário vai ter conversas com o Claude todos os dias, às vezes mais de uma, funcionando **como reuniões**: alinhamentos, decisões, aprendizado e validações. Essas conversas **não podem começar soltas**. Precisam partir do contexto do sistema (o status do dia e da semana, os pontos em aberto), ser conduzidas pelo Claude e deixar espaço para assuntos novos. Ao final, o sistema precisa ser atualizado com o que foi decidido.

**Ideia do usuário.** Um **botão no sistema** que inicia a conversa já com todo o contexto.

**Desenho proposto:**
1. **Botão "Iniciar reunião".** Abre o Claude no Projeto da empresa com uma mensagem curta. Se o link não permitir mensagem pré-preenchida, o botão copia a mensagem para o usuário colar (Q-007).
2. **Briefing em uma única consulta.** O Claude chama `abrir_reuniao`, e **o sistema monta o briefing**, porque juntar pendências é regra (D-009). A estrutura é sempre a mesma:
   - **Hoje:** compromissos, prazos e atrasos.
   - **Semana:** entregas, carga de trabalho e projetos em risco.
   - **Decisões pendentes:** propostas aguardando aprovação e perguntas da última reunião.
   - **O que mudou desde a última reunião.**
   O briefing é um resumo enxuto. Os detalhes são consultados só quando necessário.
3. **Conversa livre**, com o Claude conduzindo a pauta e abrindo espaço para assuntos novos.
4. **Fechamento com ata estruturada:** decisões com status, tarefas, compromissos, aprendizados (em forma de notas ligadas a cliente, projeto ou processo) e perguntas em aberto.
5. **Pacote de alterações revisado no sistema.** O Claude não altera nada durante a conversa. No fim, envia **um pacote** ligado à reunião. O usuário revisa esse pacote **na tela do sistema**: aprova tudo, aprova item por item, edita ou rejeita. Só o que for aprovado é aplicado, e cada alteração fica rastreada até a reunião de origem.
6. **A reunião vira um registro no sistema:** data, assunto e ata, ligados às decisões, tasks e notas que ela gerou. Ela também aparece no calendário.

**Cota.** O limite do Pro é medido pelo volume de uso, e não pela quantidade de conversas. Uma conversa iniciada pelo usuário não conta nas 5 rotinas. O cuidado necessário é manter o briefing enxuto.

**Ligação com o Marco 01.** É uma evolução do **Console**, que já montava prompts com contexto. Funciona como um "Console de reunião".

**Consequência para o MVP.** Passam a ser **obrigatórios desde o início**: o MCP, o mecanismo de propostas e aprovação, o briefing e o registro de reuniões e decisões.

**Ideia relacionada (proposta).** O método deste registro (decisões com status, nada apagado, perguntas em aberto) pode virar um **histórico de decisões da empresa**.

**Enquanto o sistema não existe.** Cada conversa importante termina com uma ata nesse formato, registrada neste pacote.

---

## Bloco E — UX e método

### D-011 — Referência oficial de UX
**Status:** validada · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Decisão.** A referência visual passa a ser a interface fornecida pelo usuário (`referencias/ux_referencia.png`), detalhada em `REFERENCIA_UX.md`. A imagem do editor linear do pacote anterior deixa de ser a referência visual principal, mas o comportamento do editor continua aprovado.

---

### D-012 — Método de organização das especificações
**Status:** validada (estrutura) · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Decisão.** Vale a estrutura deste pacote, com o ciclo de vida `proposta → em discussão → validada → substituída` (ver `00_LEIA_PRIMEIRO.md`). A modelagem acompanha as decisões em paralelo.

**Em aberto:** onde guardar o pacote (Q-001).

---

## Bloco F — Processos

### D-013 — Processos com pontos de ancoragem (sem concorrência)
**Status:** validada (conceito) · detalhes em discussão · 07/12/2026 · usuário

> **Versão 2.2 (29/12/2026):** proposta de trocar "refazer só as escolhidas" por "recomeça a partir de" (D-146).

> **Versão 2 (22/12/2026):** Muda em parte. Refazer só vale antes da entrega; depois, é processo novo (D-064, D-096). Ver D-063, D-064, D-065, D-096, D-103.

**Contexto (palavras do usuário, resumidas).**
- Um processo é um conjunto de tarefas encadeadas.
- O **processo template** funciona como uma imagem-base (o usuário comparou a uma AMI). Ao ser atribuído a um cliente, vira um **processo aplicado** com controle próprio: cada tarefa tem o seu status e o encadeamento é respeitado.
- Entre as tarefas existem **pontos de ancoragem**: pontos que exigem uma ação do usuário, como revisão manual ou aprovação. **A próxima tarefa só é liberada depois que o ponto é cumprido.**
- Os processos são **consultivos e personalizados**.

**Decisões do usuário (07/12/2026):**
1. **Sem tarefas concorrentes por enquanto.** O usuário entendeu que a concorrência traz complexidade. As tarefas continuam em sequência.
2. **Existe um único conceito: o ponto de ancoragem.** Não há "tipos de ponto". Um mesmo ponto pode exigir **mais de uma ação** (por exemplo, revisão e aprovação).
3. **Abrangência.** Um ponto de ancoragem cobre **todas as tarefas desde o ponto anterior**. Se for o primeiro ponto, cobre todas as tarefas desde o início do trabalho. O trecho entre dois pontos fica chamado provisoriamente de **trecho**.
4. **Reprovação.** Há dois caminhos:
   - **Refazer:** reabrir as tarefas do trecho e submeter o ponto de novo.
   - **Sessão de ajuste:** abrir um chat com bastante contexto (as tarefas do trecho, o que foi produzido e o motivo da reprovação) para o usuário trabalhar manualmente até chegar à aprovação. É o mesmo padrão do Console e da reunião assistida (D-010).
5. **Personalização na atribuição.** Ao atribuir um template a um cliente, o usuário pode informar um texto, um prompt ou uma entrada estruturada (JSON ou outro formato) para **adicionar ou remover tarefas e pontos de ancoragem** daquele processo aplicado.

**Modelo resultante (proposta do Claude):**

```text
PROCESSO TEMPLATE (biblioteca, "a imagem")
  Tarefa 1 → Tarefa 2 → ◆ Ponto A → Tarefa 3 → Tarefa 4 → Tarefa 5 → ◆ Ponto B → Tarefa 6
                         (ações: revisão)                            (ações: revisão + aprovação)

PROCESSO APLICADO (cliente X) = cópia (snapshot) do template + personalizações
  Trecho 1 = Tarefas 1–2  → validado pelo Ponto A
  Trecho 2 = Tarefas 3–5  → validado pelo Ponto B   (Tarefa 3 só é liberada após o Ponto A)
```

**Como fazer a personalização (proposta).** Não é difícil, porque se apoia na regra de snapshot que já existe:
- **Caminho visual:** o processo aplicado é aberto no **mesmo editor** do template, antes de começar, para adicionar ou remover tarefas e pontos.
- **Caminho por texto ou prompt:** o usuário escreve, por exemplo, "tirar o moodboard e adicionar uma revisão extra antes da entrega". O Claude (pelo MCP ou pelo Console) gera a nova estrutura como **proposta**. O sistema mostra a **diferença** em relação ao template, e o usuário aprova. É o padrão de propor e aprovar do D-005.
- **Caminho por JSON:** para entrada direta, validada pelo sistema da mesma forma.
- **Em todos os casos, o sistema valida a estrutura.** Mudanças no template não afetam processos já aplicados.

**Substitui, do Marco 01:**
- **I-19 / 3.10**, "sem bloqueio obrigatório": os pontos de ancoragem **bloqueiam**.
- **3.8**, "sem obrigatoriedade sequencial automática": passa a haver obrigatoriedade, nos pontos.

**Mantém, do Marco 01:** a sequência linear (I-13) e a ausência de ramificações condicionais (I-14).

**Ligação com o D-005.** Os pontos de ancoragem são o lugar natural do controle humano. O agente prepara e propõe, e o usuário libera (a confirmar em Q-016).

**Respostas complementares do usuário (07/12/2026, tarde):**
6. **Acionamento.** O ponto de ancoragem é acionado quando **todas as tarefas do trecho** estão concluídas. Não há concorrência: são tarefas rápidas feitas em sequência (1, 2, 3) que, ao final, acionam o ponto. A partir daí, a validação fica com o usuário.
7. **Refazer só as tarefas escolhidas.** Um ponto cobre várias tarefas, mas às vezes só uma foi reprovada.
8. **Onde colocar os pontos.** O usuário pretende colocar pontos **apenas depois das tarefas críticas**. Exemplo: com 3 tarefas seguidas, sendo 2 simples e 1 crítica, o ponto vem depois da crítica e cobre as 3.
   - **Opinião do Claude:** manter a abrangência sobre **o trecho inteiro**, porque é uma regra simples e o resultado é validado como um todo. Acrescentar, opcionalmente, um **foco da revisão**: marcar quais tarefas do trecho são críticas, para que a tela de validação as destaque. Somado a "refazer só as escolhidas", isso dá precisão sem complicar o modelo (Q-023).
9. **Liberação forçada** em casos excepcionais: **sim**. Ela entra pelo **mesmo mecanismo de ajustes** do processo aplicado (texto, prompt ou JSON), com justificativa registrada no histórico. Todos os desvios em relação ao template passam por esse mesmo caminho.

**Nomenclatura:** o usuário quer nomes distintos para o processo template e o processo aplicado (Q-022).

**Dúvidas abertas:** Q-016, Q-022, Q-023.

---

### D-014 — Vocabulário de processos e tarefas
**Status:** validada (nomes) · a separação entre tarefa e item de validação foi adotada na reunião de 07/12/2026 (`historico/ATA_2026-12-07.md`) · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O vocabulário ganha fluxo, entrega, resultado, conexão, função e esquema. Ver D-091, D-103.

**Contexto.**
- O usuário achou confuso que o template e a cópia aplicada se chamassem igualmente "processo".
- Ele também notou que pode estar usando "ação" e "tarefa" como sinônimos sem perceber. Nas mensagens de 07/12, "ação" apareceu nos dois sentidos: como o que se faz dentro do ponto de ancoragem ("mais de um tipo de ação necessária") e como as próprias tarefas do trecho ("3 ações seguidas, 3 tarefas seguidas").

**Decisão (nomes validados pelo usuário):**

| Na biblioteca | Em uso |
|---|---|
| **Modelo de Processo** | **Processo Aplicado** |
| **Modelo de Tarefa** | **Tarefa** |

**Proposta do Claude (separar os dois sentidos):**
- **Tarefa:** a unidade de trabalho do processo. Produz algo, tem status e fica num trecho.
- **Item de validação:** o que o usuário confere **dentro** de um ponto de ancoragem (revisar, aprovar, conferir). É um checklist do ponto. O ponto só é liberado quando **todos os itens de validação** forem cumpridos.
- A palavra "ação" **deixa de ser usada** no vocabulário do sistema, para evitar ambiguidade.

Ver `GLOSSARIO.md`.

---

### D-015 — Prazos padrão no Modelo, editáveis na aplicação
**Status:** direção validada · detalhes em proposta · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Continua.

**Contexto (usuário).** O Modelo de Processo pode ter um **prazo padrão** para o processo e para cada tarefa. Esses prazos podem ser editados na aplicação, por exemplo pelo JSON de ajustes (D-013).

**Proposta do Claude:**
- Cada Modelo de Tarefa tem uma **duração padrão**, em dias úteis.
- Cada ponto de ancoragem tem um **prazo padrão de validação**.
- Ao aplicar, informa-se a **data de início**, e o sistema **calcula as datas** em sequência. O prazo do processo resulta da soma das durações, ou é informado e serve de verificação.
- **Se uma validação atrasar, as datas seguintes são recalculadas.** O sistema também avisa se o prazo final do processo ficou em risco. É regra, então fica com o sistema (D-009).
- Todas as datas podem ser ajustadas na aplicação (editor, texto, prompt ou JSON).

**Em aberto:** Q-025 (dias úteis ou corridos, recálculo automático ou proposta de recálculo).

---

### D-016 — A tarefa como "contrato" automatizável: manual, assistida ou automatizada
**Status:** direção validada · estrutura em proposta · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O contrato da tarefa segue o formato único de item (D-091). Ver D-063, D-091, D-098.

> **Nota de compatibilização (16/12/2026):** na tarefa em uso, o modo é **manual** ou **ia** (D-029). O "assistido" é o roteiro guiado de uma tarefa manual (D-018), e não um terceiro modo.

**Contexto (usuário).**
- No começo, as tarefas serão em geral controladas manualmente.
- O **objetivo futuro é automatizar o máximo possível**: usar IA para produzir os assets e o restante do trabalho, **sempre garantindo a qualidade**.
- A forma de executar precisa ser **intercambiável**: sem IA, a tarefa é feita à mão.
- A execução deve usar a estrutura do Claude Code, **sem API, se possível**.
- O usuário pediu que o Claude seja **proativo** neste tema, que exige reflexão profunda.

**Proposta do Claude.** Toda tarefa é descrita como um **contrato**, independente de quem a executa. Se o contrato é claro, automatizar é só trocar o executor.

| Parte do contrato | O que é |
|---|---|
| **Objetivo** | O que a tarefa precisa alcançar |
| **Entradas** | O que ela precisa receber: ficha do cliente, briefing, **saídas de tarefas anteriores** (referência explícita) |
| **Saídas (entregáveis)** | O que deve ser produzido, em que formato (texto, imagem, documento, link) e onde fica guardado |
| **Critérios de qualidade** | Checklist do que define "pronto e bem feito". Serve a quem revisa, à autoverificação da IA e aos itens de validação dos pontos de ancoragem |
| **Instruções para pessoa** | Passo a passo manual |
| **Instruções para IA** | Prompt com variáveis, Skills e exemplos de referência (o Console do Marco 01) |
| **Modo de execução** | **Manual**, **Assistida** ou **Automatizada** (ver abaixo) |
| **Duração padrão e responsável** | Pessoa ou agente (D-015) |

**Três modos, com o mesmo contrato:**
1. **Manual:** a pessoa executa e registra a saída.
2. **Assistida:** o Console monta o prompt com as entradas, a pessoa roda no Claude e traz o resultado.
3. **Automatizada:** o Claude Code (sessão ou rotina) pega as tarefas prontas para IA, lê as entradas pelo MCP, produz as saídas e as entrega como **"aguardando revisão"**. A pessoa revisa.

**Encadeamento de dados.** A saída de uma tarefa vira a entrada da seguinte. É esse fluxo de dados pelo processo que torna a automação possível.

**Qualidade.** Os critérios explícitos e os pontos de ancoragem nos trechos críticos (D-013) são a garantia de qualidade da automação.

**Limites sem API (honestidade técnica):**
- Os textos, roteiros, legendas, planos, fichas e propostas são **produzíveis pelo Claude Code** dentro da cota do Pro.
- **Imagens e vídeo:** o Claude não gera imagens nativamente. Assets visuais exigem outras ferramentas (por exemplo, design por código ou HTML, ferramentas de design com conector, ou serviços de geração de imagem que podem ser pagos). É preciso decidir o caminho por tipo de asset (Q-029).
- A cota do Pro e o limite de 5 rotinas por dia restringem o volume de automação (D-007).

---

### D-017 — "Tudo é processo": interno e externo, contínuo e recorrente
**Status:** validada (conceito) · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. Interno e externo deixam de depender de um cliente cadastrado (D-102). Ver D-102.

> **Nota de compatibilização (16/12/2026):** o "contexto" interno/externo virou o **dono** do trabalho (D-037): todo trabalho pertence a um contato (um cliente ou a empresa), e a área é obrigatória quando o dono é a empresa. Os processos que alimentam outros (Q-031) foram resolvidos como efeito de tarefa (D-031, resposta 13) e pelo agendamento da D-033.

**Contexto (usuário).**
- No primeiro ano, **a grande maioria dos processos será interna**.
- Processos não servem apenas para entregar os 5 serviços que a empresa vai oferecer no início. **Tudo é processo**, por exemplo:
  - gerar um post para o Instagram;
  - organizar a agenda de conteúdos do Instagram;
  - gerar a ficha de um cliente fictício;
  - gerar propostas de parcerias comerciais;
  - gerar material para o comercial.
- A diferença está em ser para **cliente interno** (a própria empresa) ou **cliente externo**.
- Há processos que rodam **todos os dias, toda semana ou todo mês**.

**Consequências (proposta do Claude):**
- A Gestão Interna deixa de ser secundária: **é o uso principal em 2027**.
- Cada Processo Aplicado tem um **contexto**:
  - **Externo:** cliente e projeto.
  - **Interno:** uma **área da empresa**, como Marketing, Comercial ou Administrativo. Isso dá organização sem exigir "projetos internos" (o que respeita a regra do Marco 01).
- **Processo recorrente:** uma rotina que aplica um Modelo de Processo num horário (diário, semanal ou mensal). Cada ocorrência é um Processo Aplicado próprio, gerado pelos Cron Triggers (D-002).
- **Processos que alimentam outros** (por exemplo, a agenda mensal de conteúdos gera os posts do mês): é um caso a estudar mais tarde (Q-031).

---

### D-018 — Modo assistido como "roteiro guiado" e entradas obrigatórias
**Status:** **validada** em 08/12/2026 (D-031, resposta 16: "validados") · direção do usuário de 07/12/2026 · usuário + Claude

> **Versão 2 (22/12/2026):** Muda em parte. Material fixo vira parâmetro fixo da etapa (D-110). Ver D-075, D-077, D-099, D-108, D-110.

> **Nota de compatibilização (16/12/2026):** validada pela D-031 (resposta 16): roteiro guiado e entradas obrigatórias.

**Contexto (usuário).**
- "Gerar post" não é uma tarefa só. Antes de gerar, é preciso:
  - verificar se **já existe identidade visual**: se existe, selecioná-la; se não existe, criá-la;
  - pegar a **ficha do cliente**;
  - pegar o **contexto dos tipos de post** daquele cliente;
  - saber **qual post** será gerado agora, com base no **roteiro**.
- O usuário concorda que a tarefa como contrato (D-016) faz muito sentido, até porque **as ferramentas mudam** de uma tarefa para outra.
- No começo será difícil automatizar. Como ponto de partida, ele sugere que o sistema **guie a execução**: "Marcos, entre na ferramenta X, copie o prompt Y, copie o arquivo Z, cole tudo na ferramenta, rode e traga o resultado para cá".

**Decisão proposta.**
1. **O modo Assistido funciona como roteiro guiado.** O contrato da tarefa ganha uma lista de **passos guiados**. Cada passo traz:
   - a **ferramenta**, com link;
   - **o que copiar**: o prompt já preenchido com as variáveis resolvidas, os arquivos ou links de entrada, com botão de copiar;
   - **o que fazer**;
   - **o que trazer de volta**: texto, arquivo ou link, que vira a saída registrada da tarefa.
2. **Primeiro guiar, depois automatizar.** Cada execução guiada fica registrada: ferramenta, prompt usado, resultado e se foi aprovado no ponto de ancoragem. Com o tempo, os passos que se mostram estáveis viram candidatos a automação, ou seja, passam ao modo Automatizado.
3. **A ferramenta é parte do contrato, não do processo.** Trocar de ferramenta muda as instruções da tarefa, e o Modelo de Processo continua o mesmo.
4. **Entradas obrigatórias no lugar de ramificações.** Verificações como "existe identidade visual?" **não** viram um desvio dentro do processo (D-013 mantém a ausência de condicionais). Elas viram **entradas obrigatórias** da tarefa. Se uma entrada estiver faltando, o sistema **bloqueia a tarefa e indica o processo que produz aquela entrada** (por exemplo, "Criar identidade visual"). Assim o processo continua linear, e a dependência fica explícita entre processos. Relaciona-se à Q-031.
5. **"Gerar post" vira um Modelo de Processo**, e não uma tarefa. Exemplo de estrutura:
   - selecionar a pauta no roteiro;
   - montar o contexto (ficha do cliente, tipo de post, identidade visual);
   - gerar o texto;
   - gerar o visual;
   - ◆ ponto de ancoragem: revisão.

**Em aberto:** Q-034.

---

### D-019 — Conectores do Claude como forma de execução dos passos
**Status:** direção do usuário · conectores no nível da tarefa validados em 07/12/2026 (ver "Atualização") · resto em proposta · usuário + Claude

> **Versão 2 (22/12/2026):** Muda em parte. Conectores ganham catálogo, liberação na etapa e porteiro (D-127). Ver D-087, D-088, D-095, D-105, D-109, D-127.

> **Nota de compatibilização (16/12/2026):** o modo de execução é da **tarefa**, e não do passo (D-029); se a tarefa em modo IA não puder ser feita, ela volta como manual. Sobre o Drive, valem a D-032 e a D-037.

**Contexto (usuário).** O Claude trabalha com conectores em geral, e o usuário quer que isso seja explorado na execução das tarefas.

**Proposta do Claude:**
1. **O modo de execução passa a valer por passo, e não por tarefa.** No mesmo roteiro, um passo pode ser:
   - **Você:** manual, em qualquer ferramenta;
   - **Claude com conector:** o Claude executa o passo usando um conector, como Canva, Google Drive ou Gmail.
   A tarefa evolui passo a passo. Primeiro guiar, depois automatizar (D-018).
2. **Onde ficam as integrações** (aplicação do D-009):
   - **Integração que exige criação ou julgamento** (gerar um design, redigir uma proposta): passa pelos **conectores do Claude**. O Claude lê a tarefa pelo MCP do mHBOS, usa o conector, salva o resultado e devolve a saída ao sistema. **O sistema não precisa integrar com essas ferramentas.**
   - **Integração determinística** (sincronizar agenda, enviar lembrete): fica **no próprio sistema**.
3. **Conectores relevantes conferidos no diretório em 07/12/2026:**
   - **Canva:** buscar, criar, **preencher modelos automaticamente (autofill)** e exportar designs. É um caminho candidato para os assets visuais (Q-029), com posts a partir de modelos da marca. A disponibilidade de recursos por plano do Canva ainda precisa ser verificada.
   - **Google Drive** (já conectado): ler fichas e guardar saídas (Q-030).
   - **Gmail** (já conectado): **rascunhos** de propostas e e-mails comerciais. O envio passa por aprovação.
   - **Google Calendar** (já conectado): consulta e criação de eventos.
   - **Figma:** leitura de contexto de design e diagramas.
4. **Conectores funcionam no Claude Code e nas Rotinas** (que incluem os conectores escolhidos), sempre dentro da cota do Pro (D-007).
5. **No contrato da tarefa,** cada passo declara: **executor** (você ou Claude), **ferramenta ou conector**, **o que entra**, **o que sai** e **critério de qualidade**.

**Em aberto:** Q-035.

**Atualização em 07/12/2026 (usuário):**
- **Canva:** não agora.
- **Figma:** o usuário tem **Figma Pro com MCP**, e essa é a ferramenta de design de interesse.
- **Validado: os conectores são configurados no nível da tarefa, e não no nível do sistema.** O sistema precisa ter a capacidade e a flexibilidade para isso. A definição item a item fica em cada Modelo de Tarefa.

**Como funciona (proposta do Claude):**
- **O sistema não chama ferramentas externas nem conhece conectores.** Ele só **guarda a configuração** dos passos como dados.
- **Catálogo de ferramentas** (cadastro simples): nome, tipo (design, texto, imagem, vídeo…), link e, se houver, o conector. Cadastrar uma ferramenta nova não exige código. Os passos apontam para o catálogo, o que evita repetição e erro de digitação.
- **Cada passo do Modelo de Tarefa declara:** executor preferido (você ou Claude), ferramenta (do catálogo), entradas, instruções (para pessoa e para IA), saída esperada e critério de qualidade.
- **Na execução**, o Claude lê o passo pelo MCP e usa o conector se ele estiver disponível no ambiente dele (Claude Code ou Rotina). **Se o conector não estiver disponível, o passo cai automaticamente para o roteiro guiado** (D-018), executado por você.
- Mudar de ferramenta ou de conector é **editar a tarefa**, sem mexer no sistema nem no processo.

---

### D-020 — Como o sistema aciona o Claude para executar tarefas (sem API)
**Status:** proposta · 07/12/2026 · Claude (pergunta do usuário)

> **Versão 2 (22/12/2026):** Continua.

> **Nota (18/12/2026):** encadear tarefas na mesma sessão virou uma opção por tarefa, o contexto `continua`; o padrão passou a ser sessão nova (D-051). A falha da tarefa e as tentativas estão na D-054.

> **Nota de compatibilização (16/12/2026):** os estados finais da tarefa estão na D-027 (mais `dispensada`, D-037) e a fila na D-029; o mecanismo oficial de acionamento é a D-023.

**Contexto (usuário).** Se uma tarefa é um JSON com instruções para o Claude executar, como o sistema aciona essa execução? É fácil automatizar?

**Princípio.** Sem API paga, o sistema **não chama o Claude diretamente**. O que ele faz é **deixar as tarefas prontas numa fila**. O Claude é acionado por um gatilho, busca as tarefas pelo MCP, executa e devolve o resultado.

**Fila de execução de IA (lado do sistema):**
- Os estados da tarefa incluem **"pronta para IA"** (todas as entradas disponíveis e passo com executor = Claude) e **"aguardando revisão"** (depois da entrega).
- **Reserva:** quando o Claude pega uma tarefa, ela fica reservada, para que duas execuções não peguem a mesma.
- **Ferramentas MCP:** `listar_tarefas_prontas_para_ia`, `assumir_tarefa`, `obter_contexto_da_tarefa` (contrato e entradas resolvidas), `entregar_resultado` e `reportar_falha`.
- Tudo entra no histórico de eventos, com o Claude como autor.

**Gatilhos possíveis, do mais simples ao mais automático:**

| # | Gatilho | Como funciona | Automação | Limite |
|---|---|---|---|---|
| 1 | **Pedido manual** | Você abre o Claude e diz "execute as tarefas prontas" | Manual | Cota do Pro |
| 2 | **Botão no sistema** | Em "Executar com Claude", o sistema abre o Claude com "executar tarefa T-123" (mesmo padrão da reunião, D-010) | Um clique | Cota do Pro |
| 3 | **Rotina agendada** | Em horários fixos (por exemplo, 8h e 14h), uma rotina pega **todas** as tarefas prontas e executa em lote, com o computador desligado | Automática | 5 execuções/dia no Pro, cada uma processando várias tarefas |
| 4 | **Rotina acionada pelo sistema** | Quando uma tarefa fica pronta, o Worker chama o endereço da rotina | Quase em tempo real | Mesmo limite (confirmar, Q-008b). Agrupar para economizar |
| 5 | **API paga** (futuro) | O Worker chama o modelo direto | Instantânea, sem teto | Custo por uso |

**Recomendação:** começar pelos gatilhos 2 e 3 (botão e rotinas em lote). Passar ao 4 quando o volume justificar, e ao 5 só se for preciso.

**O que realmente dá trabalho não é o gatilho.** É a qualidade do contrato (D-016): entradas completas, instruções claras, critérios de qualidade e revisão nos pontos de ancoragem.

**Em aberto:** Q-036.

**Complemento ao D-020 (07/12/2026): tarefas dependentes e a cota de rotinas**

**Dúvida do usuário.** Num processo de 7 tarefas em que cada uma depende da saída da anterior, o Claude precisaria de 7 chamadas, uma por tarefa? Isso não seria um problema, já que as mesmas 5 rotinas diárias também cuidam da gestão (briefing e fechamento)?

**Resposta (proposta do Claude): não é preciso uma chamada por tarefa.**
- **Encadeamento numa mesma execução.** Assim que o Claude entrega a T1, o sistema já a marca como concluída e libera a T2 na hora. Na mesma sessão, o Claude pede a próxima tarefa pronta e segue: T1 → T2 → T3… Ele para quando:
  - chega a um **ponto de ancoragem** (precisa da sua validação, por desenho);
  - chega a um passo de executor humano;
  - falta uma entrada;
  - atinge o limite definido por execução.
- **A revisão acontece só nos pontos de ancoragem, e não a cada tarefa.** Isso refina o D-020: a saída de uma tarefa feita pelo Claude vira **"concluída (por IA)"** e segue para a próxima. A revisão fica no ponto de ancoragem que cobre o trecho (D-013). Exemplo: com 7 tarefas e pontos depois da T3 e da T7, são **2 execuções**, e não 7.
- **O estado fica no sistema, não na conversa.** A cada tarefa, o Claude relê pelo MCP o contrato e as entradas, incluindo a saída da anterior. A sessão não precisa "lembrar" de tudo, o que reduz contexto e erro.
- **Juntar gestão e execução nas mesmas rotinas.** Exemplo de distribuição das 5 rotinas do Pro:
  - 7h: briefing do dia **e** fila;
  - 12h: fila;
  - 16h: fila;
  - 19h: fechamento **e** fila;
  - uma de reserva.
- **Execuções iniciadas por você não gastam rotinas.** Depois de validar um ponto de ancoragem, o botão **"Continuar com Claude"** (gatilho 2) retoma o processo na hora. Isso usa apenas a cota normal do Pro.
- **Cuidados:** definir um limite de tarefas por execução, por causa da cota e do tamanho da sessão, e registrar onde cada execução parou.

**Segundo complemento ao D-020 (07/12/2026): muitos pontos de ancoragem e as 5 rotinas por dia**

**Esclarecimento do usuário.** A preocupação era outra: se um processo tem **vários pontos de ancoragem** no meio das 7 tarefas, cada ponto exige uma nova "visita" do Claude. Com só 5 visitas por dia, um único processo poderia consumir as rotinas do dia ou levar dias para terminar.

**Análise (proposta do Claude).**
- **A preocupação procede se a continuação depender das rotinas.** Com N pontos, são N+1 retomadas.
- **Mas o ponto de ancoragem só é liberado com você presente**, porque é você quem valida. Logo, a retomada pode ser disparada **no momento da validação**, por você:
  - **"Aprovar e continuar com Claude":** na tela de validação, aprovar abre o Claude, que segue até o próximo ponto. É uma sessão sua, então **não gasta rotinas**.
  - **Validar dentro da própria conversa:** numa sessão com o Claude, você valida e ele continua na mesma sessão.
- **Conclusão: os pontos de ancoragem não consomem rotinas.** As rotinas ficam para o que começa **sem você**: o briefing, o fechamento do dia, o início de processos recorrentes gerados pelo Cron e lotes fora do horário.
- **O limite real passa a ser a cota de uso do Pro** (volume) e o seu próprio tempo de validação. A quantidade de visitas deixa de ser o gargalo.
- **Boas práticas:**
  - pontos só depois das tarefas críticas, como o usuário já planeja;
  - agrupar tarefas não críticas num mesmo trecho.
- **Se um dia o volume não couber:** o plano Max permite 15 rotinas por dia e tem mais cota. A API (gatilho 5) remove o teto.

---

### D-021 — Executor local: Claude Code no computador do usuário processando a fila
**Status:** validada · fechamento de 07/12/2026 (canal próprio, das 9h às 17h) · o texto de referência é a D-023

> **Versão 2 (22/12/2026):** Continua.

**Contexto (ideia do usuário).** Um software local (ou um artefato) conversaria com a API do sistema na nuvem, manteria as tarefas e as próximas tarefas atualizadas, e o Claude Code rodando no computador do usuário executaria as tarefas uma a uma. Isso evitaria depender do limite de rotinas.

**Análise.** A ideia faz sentido e tem caminho oficial. **Não é preciso uma cópia local das tarefas**: o Claude Code já acessa o sistema na nuvem pelo MCP (D-006). O que falta é só um jeito de **acordá-lo** enquanto a sessão está aberta. Há duas formas oficiais:

1. **`/loop` (mais simples, sem código).** Dentro de uma sessão aberta, por exemplo `/loop 10m processe a fila de tarefas prontas`. O Claude Code repete o pedido no intervalo definido **enquanto a sessão estiver aberta**. As tarefas agendadas desse jeito vivem só na sessão: fechar o terminal apaga todos os loops ativos.
2. **Canal próprio (*channel*), quase em tempo real.** Um canal é um pequeno servidor MCP que roda **na mesma máquina** do Claude Code e empurra eventos para dentro da sessão aberta.
   - O canal do mHBOS consultaria a API do sistema e avisaria a sessão: "tarefa T-123 ficou pronta". O Claude executaria pelo MCP.
   - **Ressalva:** durante a prévia de pesquisa, canais próprios não estão na lista aprovada e exigem `--dangerously-load-development-channels` para testar.

**Por que não é zona cinzenta.** Quem roda o laço é o **próprio Claude Code**, com recursos oficiais (`/loop` e canais). Não há um programa externo controlando o Claude Code (D-007).

**Artefato.** Um artefato do Claude é uma página web. Pode servir de interface, mas **não consegue comandar o Claude Code**. Não serve como executor.

**Modelo híbrido resultante:**
- **Computador ligado e sessão aberta:** o Claude Code local processa a fila de forma contínua (com `/loop` ou com o canal), **sem gastar rotinas**.
- **Computador desligado:** as rotinas na nuvem assumem, em lotes (D-020).

**Limites e cuidados:**
- A cota de uso do Pro continua valendo.
- Se o computador dormir, o processamento para.
- Execução sem supervisão exige liberar previamente as ferramentas MCP nas permissões do Claude Code, sem dar permissões amplas.
- `/loop` e canais são recursos novos e podem mudar.

---

### D-022 — Caminho recomendado para o contexto real do usuário (síntese)
**Status:** proposta para validação · 07/12/2026 · Claude (a pedido do usuário: "pense no meu contexto, não jogue opções avulsas") · **o escopo do MVP daqui foi substituído pela D-026**

> **Versão 2 (22/12/2026):** Continua.

> **Nota de compatibilização (16/12/2026):** o canal próprio e o Telegram entraram no mecanismo oficial (D-023); o escopo do MVP é o da D-026, ajustado pelas D-034, D-040 e D-041.

**Contexto considerado:**
- Fundador sozinho, com a empresa começando em 2027.
- No primeiro ano, os processos serão sobretudo internos (marketing para o Instagram, propostas de parceria, fichas fictícias) e servirão para amadurecer os processos.
- Objetivos: organização constante sem depender do computador; automação com qualidade; rastreabilidade.
- Restrições: conta Pro sem API, orçamento baixo, preferência por simplicidade.

**Diagnóstico.** Em 2027, o gargalo **não será a capacidade de execução do Claude**. Será **definir bons processos e bons contratos de tarefa**. A maior parte das tarefas nasce manual ou guiada, e a automação vem conforme cada passo se prova bom (D-018).

**Recomendação. Para o MVP, três motores, um para cada momento do dia:**
1. **Sistema na nuvem (24 horas por dia):** guarda tudo, faz lembretes e avisos por regra (D-009) e gera os processos recorrentes.
2. **Claude Code no computador (horário de trabalho):** o motor principal. Executa e conduz reuniões e roteiros guiados, acionado pelo botão ou por "processe a fila". Não gasta rotinas.
3. **Duas rotinas na nuvem:** briefing às 7h e fechamento às 19h. Fazem gestão, e não produção.

**Ficam para depois, sem retrabalho, porque a fundação (API, MCP, fila e contrato) é a mesma:**
- `/loop`: quando houver tarefas automatizadas estáveis;
- rotinas de produção em lote;
- canal próprio;
- Telegram;
- API paga e agente sempre ativo.

**Risco principal.** A cota do Pro será dividida entre **construir o sistema** (desenvolvimento intenso com o Claude Code) e **operar a empresa**. A subida para o Max deve ser decidida **com dados de uso**, não por antecipação.

**Próximo passo sugerido.** Fechar o módulo de processos e tarefas usando processos reais (post do Instagram, agenda de conteúdos, proposta de parceria) como teste do contrato da tarefa.

**Complemento ao D-021 (07/12/2026): a forma mais eficiente para execuções ilimitadas no dia**

**Pergunta direta do usuário.** Qual é a forma mais eficiente de manter o Claude Code o dia inteiro com acesso à lista de tarefas atualizada, **fora das 5 rotinas**, de modo que, se houver 37 pontos de ancoragem no dia, ele execute 37 vezes?

**Resposta.** Uma **sessão do Claude Code sempre aberta no computador**, conectada ao sistema pelo MCP, com um **canal próprio**:
- O canal é um pequeno servidor local. Ele **consulta a API do sistema a cada ~30 s**, e isso **não gasta cota do Claude**, porque é só código.
- Quando aparece algo novo (um ponto aprovado, uma tarefa pronta), o canal **empurra o evento para a sessão**, e o Claude executa na hora pelo MCP.
- **O Claude só é acionado quando há trabalho.** Não há limite de quantidade de execuções: 37 pontos geram 37 execuções. O teto é só a **cota de uso do Pro**.
- Custo no Cloudflare: cerca de 2.880 consultas por dia a cada 30 s, bem dentro do plano gratuito.

**Por que o canal é mais eficiente que o `/loop`.** O `/loop` executa o prompt **a cada intervalo, mesmo com a fila vazia**, e cada execução consome cota do Claude. O `/loop` serve como solução imediata sem código, com intervalo curto, mas desperdiça cota.

**Requisitos:**
- sessão aberta em terminal persistente ou no app Desktop;
- computador acordado;
- ferramentas MCP liberadas nas permissões;
- canal próprio iniciado com `--dangerously-load-development-channels` enquanto o recurso estiver em prévia.

**Computador desligado:** nada executa. Os pontos de ancoragem dependem da sua validação de qualquer forma.

**Fechamento do D-021 (07/12/2026, usuário).**
- **Validado:** sessão do Claude Code aberta no computador **das 9h às 17h**, com canal próprio, processando a fila sem gastar rotinas.
- **Sobre o `--dangerously-load-development-channels`:**
  - O nome se refere a carregar um canal **que não está na lista aprovada pela Anthropic** durante a prévia.
  - O risco real é de **injeção de instruções**: quem consegue mandar eventos para o canal consegue "falar" com o Claude.
  - **Não confundir com o `--dangerously-skip-permissions`**, que desliga as confirmações. Esse **não será usado**.
- **Mitigações obrigatórias:**
  - o canal só consulta a API do próprio sistema, com autenticação;
  - os eventos são estruturados (tipo e ID da tarefa), sem texto livre;
  - o Claude busca os detalhes pelo MCP;
  - as permissões liberam apenas as ferramentas MCP do mHBOS, sem shell nem apagar arquivos;
  - o canal é código próprio e revisado.
- **Futuro (a conversar):** uma **VM** com o Claude Code permitiria uma sessão 24 horas por dia, e o celular serviria para validar pela interface web do sistema (responsiva) ou por Telegram. Isso fica fora do MVP.
- **Dificuldade:** baixa. O canal é um arquivo pequeno, como no exemplo de webhook da documentação. O trabalho maior (MCP, fila e estados) já faz parte da fundação.

**Alternativa avaliada (07/12/2026): Telegram como segunda forma de acionar**

**Pergunta do usuário.** Não seria mais fácil o sistema mandar cada etapa nova por Telegram, como uma fila, e isso acionar o Claude Code no computador?

**Análise:**
- **Vantagem.** O plugin oficial do Telegram para canais **já está aprovado**. Não precisa da flag de canais em desenvolvimento nem de código local.
- **Limitação técnica (verificar em teste).**
  - O plugin só repassa à sessão mensagens **enviadas ao bot por contas pareadas** (lista de permitidos, que é a conta do usuário).
  - Uma mensagem que o próprio sistema envia pelo bot é uma mensagem **do** bot, e não **para** o bot, então não chega à sessão.
  - Historicamente, o Telegram também não entrega a um bot mensagens enviadas por outro bot.
  - Conclusão: **o sistema não consegue acionar a sessão sozinho pelo Telegram** de forma confiável.
- **Onde o Telegram brilha: no acionamento humano.** O sistema avisa no Telegram ("T-123 pronta" ou "ponto A aguardando validação"). O usuário responde "executa", **inclusive do celular**, e o plugin oficial leva isso à sessão aberta.
- **O Telegram não é a fila.** A fila continua no sistema, que é a fonte única de verdade. O Telegram só leva avisos, e o Claude busca os detalhes pelo MCP. Não é preciso atualizar nada no computador.

**Recomendação:**
- **Canal próprio** para o acionamento **automático**.
- **Telegram (plugin oficial)** como segunda via, **humana**: receber avisos e acionar ou conversar pelo celular.
- Os dois podem conviver na mesma sessão.

---

### D-023 — Mecanismo oficial de acionamento e controle de acesso do Claude
**Status:** validada · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O programa que acorda o agente também baixa e envia arquivos (D-111). As rotinas das 7h e das 19h não abrem arquivos (D-112). Ver D-111, D-112.

> **Nota de compatibilização (16/12/2026):** a especificação (§8.4) concilia o item 5 com a D-019: além das ferramentas do mHBOS, ficam liberados os conectores necessários aos passos das tarefas.

Consolida o D-020 e o D-021. Em caso de dúvida, **este é o texto de referência**.

**1. Acionamento automático (oficial): canal próprio.**
- Uma sessão do Claude Code fica aberta no computador do usuário (**das 9h às 17h**), conectada ao sistema pelo MCP.
- Um **canal próprio** (servidor local pequeno, código nosso) consulta a API do sistema a cada ~30 s. Isso **não gasta cota do Claude**.
- Quando surge trabalho (uma tarefa pronta para IA ou um ponto de ancoragem aprovado), o canal empurra **um aviso estruturado** para a sessão. O Claude executa pelo MCP.
- **Não há limite de quantidade de execuções.** O teto é a cota de uso do Pro. Nada passa pelas 5 rotinas.

**2. Acionamento humano (segunda via): Telegram, com o plugin oficial.**
- O sistema avisa no Telegram. O usuário responde ("executa", "aprovado"), inclusive pelo celular, e o plugin leva a mensagem à sessão.
- O Telegram **não** é usado para acionamento automático (D-021).

**3. Gestão fora do horário: rotinas na nuvem.** Briefing às 7h e fechamento às 19h (D-008, D-022).

**4. A fila fica sempre no sistema**, como fonte única de verdade. Canal e Telegram só levam avisos. O Claude sempre lê os detalhes pelo MCP.

**5. Controle de acesso e segurança:**
- O canal só consulta a API do próprio sistema, com **token de autenticação**.
- Os avisos são **estruturados**: tipo e ID, sem texto livre.
- O Claude busca o conteúdo da tarefa pelo MCP, **nunca** a partir do aviso.
- Permissões do Claude Code: **apenas as ferramentas MCP do mHBOS** ficam liberadas. Nada de shell, nada de apagar arquivos.
- O MCP do mHBOS exige autenticação, e toda chamada é registrada com o Claude como autor (D-005).
- Durante a prévia, o canal próprio é carregado com `--dangerously-load-development-channels`. **O `--dangerously-skip-permissions` é proibido.**
- O código do canal é próprio, pequeno e revisado.

**6. Futuro:** uma VM permitiria uma sessão 24 horas por dia, com validação pelo celular. Fica fora do MVP.

---

### D-024 — Registros alterados por processos e processos disparados por evento
**Status:** direção do usuário · desenho em proposta · 07/12/2026

> **Versão 2 (22/12/2026):** Muda em parte. Efeitos e eventos ficam genéricos, para qualquer tabela. Ver D-075, D-105, D-115.

> **Nota de compatibilização (16/12/2026):** o Lançamento sai do modelo (D-041): o financeiro é só "pago ou não pago" das parcelas. O efeito sobre o financeiro depende da Q-079.

**Contexto (usuário).**
- Na parte comercial, os registros (propostas e outros) são **alterados por processos**.
- No sistema de referência, a confirmação de pagamento de uma proposta **dispara automações**: cria a página de onboarding e a pasta no Google Drive.
- Detalhes em `historico/LEVANTAMENTO_COMERCIAL.md`.

**Proposta do Claude:**
1. **Efeitos de tarefa.** Além de saídas, um Modelo de Tarefa pode declarar **efeitos** sobre registros (criar ou atualizar Proposta, Contrato, Lançamento…). Os efeitos são aplicados **pelas regras do domínio** (estados e validações). Efeitos sensíveis passam por aprovação (D-005).
2. **Gatilho por evento.** Um processo pode começar de três formas:
   - **manual**;
   - **recorrente** (D-017);
   - **por evento de registro**. Exemplo: a Proposta muda para "paga" e o sistema aplica o Modelo "Onboarding de cliente".
   Isso é regra, então é o sistema que faz (D-009). A aplicação é idempotente: o mesmo evento nunca gera dois processos.
3. **Registros como fontes de dados.** Os registros comerciais ficam disponíveis como fontes (`{{proposta.valor}}`, `{{contrato.escopo}}`) para os processos.
4. **Integração com o Drive no próprio sistema.** Criar pastas e estruturas padrão é determinístico, então fica **no sistema** (API do Drive), e não nos conectores do Claude (aplicação do D-019).

---

### D-025 — Tudo o que é configurável fica nas Configurações do sistema
**Status:** validada · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. Saem da lista a profundidade máxima e o que é de um esquema; entram os substitutos do agente e os dados da empresa. Ver D-062, D-079.

> **Nota de compatibilização (16/12/2026):** o fechamento da medição é decidido pelo usuário (D-038), e não há regra de faturamento (D-041). O comportamento de cada processo (por exemplo, os testes de um ponto) fica no próprio Modelo, e não nas Configurações (P13).

**Contexto (usuário).** "Tudo isso que a gente falou que é configurável, deixa nas configurações do sistema. Inclusive essa última pergunta", referindo-se a se o aceite da proposta exige assinatura de contrato.

**Decisão.**
- O sistema tem uma área central de **Configurações**. Toda opção que discutimos como configurável **mora ali**, com um valor padrão, e não fixa no código.
- Quando uma pergunta em aberto for do tipo "como deve funcionar X", e a resposta puder variar conforme a operação, a solução padrão é **virar uma configuração com valor padrão**.

**Configurações já identificadas** (valores padrão sugeridos entre parênteses):

| Grupo | Configuração | Origem |
|---|---|---|
| Comercial | Etapas do funil (kanban), ordem e significado de cada etapa: aberta, ganha, perdida (Enviada, Em negociação, Fechada, Perdida) | Q-049 |
| Comercial | **O aceite da proposta exige assinatura de contrato?** (não) | Q-044 |
| Comercial | Modo de confirmação de pagamento (manual) | RC-10 |
| Comercial | Regras de follow-up: após quantos dias sem resposta, ou depois de N aberturas (3 dias) | LEVANTAMENTO 3.4 |
| Comercial | Modelos de página dos assets: envelope, proposta, onboarding | Q-043 |
| Medição | Parâmetros de medição por contrato ou serviço: o que se mede, período, fonte de contagem, regra de faturamento (sem padrão fixo) | Q-046 |
| Drive | Modelos de estrutura de pastas e o momento de criação (no pagamento) | Q-048 |
| Processos | Prazos em dias úteis ou corridos (úteis), feriados, recálculo automático ou proposto (proposto) | Q-025 |
| Processos | Áreas internas da empresa, os setores (exemplos: Marketing, Comercial, Administrativo; a empresa cria os seus) | Q-032, D-058 |
| Processos | Catálogo de ferramentas | D-019 |
| Lembretes | Regras de lembrete: antecedência, horários, canais (da lista de canais de aviso) | Q-004, D-058 |
| Agente | Autonomia por tipo de ação: direto ou por proposta (escrita sensível por proposta) | Q-005 |
| Agente | Limite de tarefas por execução do Claude (10) e duração da reserva (15 min) | D-020, ESPEC §6 |
| Agente | Horário do executor local (9h–17h) e intervalo do canal (30 s) | D-023 |
| Reuniões | Seções e tamanho máximo do briefing | D-010 |
| Geral | Fuso horário (America/Sao_Paulo) | Marco 01 |
| Indicadores | Dia do fechamento mensal (1) e indicadores ligados (todos os 13) — acrescentado em 17/12/2026 | D-046 |
| Processos | Profundidade máxima de processos que organizam processos (`profundidade_max_processos`, 2) — acrescentado em 18/12/2026 | D-048 |
| Agente | Lista de modelos de IA que uma tarefa pode escolher (lista aberta) — acrescentado em 18/12/2026 | D-051 |
| Lembretes | Horários da varredura dos pontos em aberto, feita por código, sem modelo (valores padrão na Q-004) — acrescentado em 18/12/2026 | D-053 |
| Agente | Limite de uso por ferramenta de IA (Claude Code e Codex; vazio = sem limite; valores na Q-090) e ferramenta preferida (`claude_code`) — acrescentado em 20/12/2026 | D-052, D-055 |
| Social media | Social media da empresa, para a marca da própria empresa (`social_media_empresa`, ligado) — acrescentado em 21/12/2026 | D-030 |
| Social media | Social media para clientes, para as marcas dos clientes (`social_media_clientes`, desligado) — acrescentado em 21/12/2026 | D-030 |
| Agente | Lista das ferramentas de IA (`ferramentas_ia`: `claude_code`, `codex`) e o conector que acorda cada uma (`conector_por_ferramenta`) — acrescentado em 21/12/2026 | D-058 |
| Lembretes | Canais de aviso (`canais_aviso`: Telegram e e-mail); cada canal ligado recebe a sua cópia de cada aviso — acrescentado em 21/12/2026 | D-058 |
| Social media | Tipos de entregável que viram publicação (`tipos_que_viram_publicacao`; até a 1.72, uma marcação no tipo de entregável) — acrescentado em 21/12/2026 | D-058 |

**Consequência técnica.** As configurações ficam guardadas no D1 e são **versionadas no histórico de eventos** (quem mudou, quando, antes e depois). O núcleo lê as configurações em vez de constantes. O MCP pode **ler** as configurações, mas alterar exige ação humana ou proposta.

---

### D-026 — Escopo do MVP e ordem de implementação
**Status:** validada · 07/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. A primeira entrega é só o core com os essenciais (D-090). Ver D-081, D-090, D-124, D-128.

> **Nota de compatibilização (16/12/2026):** o financeiro ficou só "pago ou não pago" (D-041); as páginas da proposta são da Área do cliente, um app à parte (D-034); a gestão de referências ficou fora (D-040); a D-041 lista outros itens fora.

**Decisão (usuário).** **Tudo o que foi discutido entra no MVP**, inclusive todo o comercial (propostas com os 3 assets, funil, follow-ups, contratos, financeiro, medição configurável, Drive) e tudo o que está nas decisões D-001 a D-025. **Substitui** a divisão anterior entre MVP e pós-MVP (`ESPECIFICACAO_TECNICA.md` §14 e D-022).

Continuam **fora do MVP**, porque foram explicitamente adiados:
- integração com meios de pagamento (RC-10);
- VM com sessão do Claude 24 horas (D-023);
- API paga;
- concorrência de tarefas (D-013).

**Ordem de implementação (usuário):**
1. **Modelagem física** (banco de dados). É a primeira etapa.
2. **Telas**, como segunda etapa de validação.
3. **Pré-versão do MVP**, e só então **testes do modelo com casos reais**.

**Diretriz de método (usuário).** Não sair "criando código" de qualquer jeito. Construir de forma **encadeada**, com **benchmarks e melhores práticas de mercado**. O método de implementação será discutido (Q-050).

---

### D-027 — Validação dos itens que bloqueavam o código
**Status:** validada · 07/12/2026 · usuário ("eu valido tudo")

> **Versão 2.2 (29/12/2026):** entra a lista fechada do item do centralizador: aguardando, liberado, em andamento, concluído e dispensado (D-139).

> **Versão 2 (22/12/2026):** Muda em parte. O modo ganha `funcao`. Arquivos continuam no Drive. Ver D-080, D-114, D-119.

> **Nota de compatibilização (16/12/2026):** a tarefa e o processo ganharam o estado `dispensada`/`dispensado` (D-037). A D-042, validada em 17/12, acrescentou o estado `parado` ao ponto, para quando os testes esgotam as tentativas e o ponto está configurado para parar.

1. **Estados da Tarefa:** bloqueada · pronta · aguardando_entrada · em_andamento · concluida · concluida_por_ia, mais a reabertura (de volta a pronta) ao refazer. "Atrasada" é condição derivada. Detalhe em `ESPECIFICACAO_TECNICA.md` §6.
2. **Estados do Ponto de ancoragem:** inativo · aguardando_validacao · aprovado · reprovado · liberado_forcado.
3. **Estados do Processo Aplicado:** planejado → em_andamento → concluido. "Aguardando validação", "bloqueado" e "atrasado" são **avisos derivados**, não estados.
4. **Histórico de eventos: completo, e não parcial.**
   - **Contexto do usuário:** a regra antiga do Marco 01 (I-18, "não fazer histórico pesado") pertencia a uma versão muito mais simples do sistema. A versão atual busca automação e precisa de **um histórico real e completo**.
   - **A I-18 fica substituída.** O §11 da especificação foi atualizado.
5. **Login da interface web:** Cloudflare Access com login Google. O limite do plano gratuito será confirmado na implementação. O MCP tem autenticação própria.
6. **Stack da interface:** React + TypeScript, hospedado no Cloudflare, com Tailwind e uma biblioteca de componentes (por exemplo, shadcn/ui).
7. **Tipos de valor:** texto, texto_longo, link, arquivo, data, numero, lista, json, referencia. **Armazenamento das saídas:** textos e dados no D1; arquivos no Google Drive, guardados como link.

---

### D-028 — Método de implementação
**Status:** validada · 07/12/2026 · usuário ("o método serve sim")

> **Versão 2 (22/12/2026):** Continua.

Ver `METODO_IMPLEMENTACAO.md`. Em resumo:
- **Desenvolvimento orientado por especificação**, com o fluxo explorar → planejar → implementar → commit no Claude Code;
- **arquitetura hexagonal**, com núcleo testado;
- **fases encadeadas com portas de qualidade validadas pelo usuário**: fundação → modelagem física → contratos → núcleo → protótipos de tela → fatias verticais → pré-MVP → casos reais;
- **revisão independente** por agente separado;
- **monorepo** com a especificação dentro (`specs/`).

Pressupõe a Q-001 resolvida a favor de um repositório Git.

**Complementos validados em 07/12/2026:**
- **Q-001:** o projeto (código e especificações) fica num **repositório no GitHub**, com este pacote na pasta `specs/`.
- **Q-003:** **conta Cloudflare dedicada** ao mHBOS. O usuário fará a configuração.
- **Benchmark:** o processo de busca de referências de mercado faz parte do método (`METODO_IMPLEMENTACAO.md` §10).

---

### D-029 — Modo de execução por tarefa e contexto acessível a pessoa e à IA
**Status:** validada · 07/12/2026 (noite) · usuário ("concordo com tudo")

> **Versão 2 (22/12/2026):** Muda em parte. Quem executa: pessoa, agente ou função. Ver D-087, D-129.

**Contexto (usuário, ajuste fino):**
1. Toda tarefa deve **sempre** poder ser configurada para trabalho **manual** ou **com IA**, com **a mesma estrutura** (parâmetros, informações etc.).
2. Os parâmetros precisam ser **de fácil acesso para uma pessoa**. Exemplo: a identidade visual da empresa X aparece como um link pronto quando a pessoa vai fazer a tarefa. Também precisam estar **prontos para entregar à IA** quando a tarefa for automatizada.
3. No **processo real (aplicado)**, a pessoa precisa de uma **visão geral de todas as tarefas** e de poder abrir **tarefa por tarefa**, marcando em cada uma se será feita **à mão ou pela IA**.
4. **Na aplicação** (Modelo → processo real do cliente X), a pessoa decide o modo: tarefa por tarefa, ou **em lote** ("estas à mão, o resto pela IA", "só esta pela IA").
5. Pode **mudar depois**.
6. **O que entra na fila de execução da IA depende do que estiver marcado.**

**Decisão proposta (refina o D-016, o D-019 e o D-020):**
- **O modo de execução é propriedade da Tarefa no processo aplicado:** `manual` ou `ia`.
  - O Modelo de Tarefa traz um **modo padrão** e diz se a tarefa é **apta para IA** (tem instruções para IA).
  - Na aplicação, o modo pode ser alterado tarefa a tarefa ou em lote. Depois, a qualquer momento, como **ajuste registrado no histórico** (D-013, D-027).
  - **Restrição:** a tarefa não pode ser `em_andamento` nem estar reservada no momento da troca.
- **Fila de IA:** uma tarefa só entra se estiver `pronta` **e** com `modo = ia`. Isso substitui a regra anterior, que derivava a fila do `executor_preferido` do passo.
- **Os passos continuam existindo como instruções** (roteiro), com instruções para pessoa e para IA e a ferramenta do catálogo. **A decisão manual × IA é da tarefa, não do passo.** Se uma tarefa tem um trecho que precisa ser manual, a recomendação é **dividi-la em duas tarefas**.
- **Queda para manual:** se uma tarefa em modo `ia` não puder ser executada (por exemplo, falta o conector no ambiente do Claude, ou houve falha), o Claude usa `reportar_falha`. A tarefa volta como `pronta` em modo `manual`, com o motivo registrado e o usuário avisado.
- **Contexto da tarefa com duas apresentações dos mesmos dados.** As entradas resolvidas (fontes, saídas anteriores, parâmetros) são **uma única coisa**, mostrada de dois jeitos:
  - **Para a pessoa:** um **painel de contexto** na tarefa. Links clicáveis (por exemplo, "Identidade visual — Clínica X ↗"), textos com botão de copiar, arquivos para abrir e o prompt pronto (modo Assistido, D-018).
  - **Para a IA:** o mesmo conteúdo em formato estruturado, via `obter_contexto_da_tarefa` (MCP).
  - Assim, trocar o modo **não exige preparar nada a mais**: a tarefa já está pronta para os dois.
- **Visão geral do processo aplicado (pipeline):**
  - lista de todas as tarefas e pontos de ancoragem, na ordem, com estado, prazo e **modo (seletor manual/IA)**;
  - ações em lote ("marcar todas como IA", "marcar selecionadas como manual");
  - acesso a cada tarefa com o painel de contexto.

**Validação (07/12/2026, noite):** o usuário concordou com tudo, inclusive com:
- a restrição de troca de modo durante a execução;
- a queda automática para manual em caso de falha;
- a **regra de dividir tarefas mistas** (parte IA, parte manual) em duas tarefas, cada uma com um modo claro.

---

### D-030 — Social media: registro de publicações e histórico inteligente de conteúdo
**Status:** direção do usuário (requisito do MVP, D-026) · desenho em proposta · 07/12/2026 (noite)

> **Versão 2 (22/12/2026):** Passa a descrever um esquema livre: Redes sociais. Ver D-066.

> **Nota de compatibilização (16/12/2026):** a publicação virou o complemento de rede social do **entregável** (D-038): o ciclo (previsto → em produção → pronto → entregue) é do entregável, a agenda distribui entregáveis, e a medição conta os entregáveis do pacote.
>
> **Nota (21/12/2026, usuário):** o social media é **opcional, em duas partes independentes**, cada uma ligada ou desligada nas Configurações (D-025): **social media da empresa** (a marca da própria empresa; começa ligado, porque quase toda empresa faz marketing) e **social media para clientes** (as marcas dos clientes; começa desligado). Desligar não apaga nada: os dados ficam guardados e só deixam de aparecer. Nada do núcleo (tarefas, processos, contratos, parcelas, entregáveis) depende dele. O texto abaixo fica como foi decidido.

**Contexto (usuário).**
- O recurso **nasce no social media da própria empresa** e **serve também para o social media dos clientes**.
- Social media é trabalho **dentro de um contexto**. É preciso conhecer:
  - **a marca:** o que quer passar, identidade visual etc.;
  - **o que já foi feito:** o que foi postado, quando, e o que deu certo (métricas de cada post).
- O registro crucial é **tudo o que já foi postado**: datas, conteúdo, descrição da imagem, legenda, "descrevendo tudo".
- Objetivo: evitar repetição ("se semana passada postei um post do jeito X, não faz sentido fazer igual esta semana") e **definir melhor o espaçamento e a alternância dos tipos de conteúdo**. Exemplo: com 3 tipos, não fazer um deles 3 dias seguidos e deixar outro parado; revezar de forma inteligente.
- Métricas por publicação são **opcionais**. Servem para um **histórico inteligente**: entender os dados, o que está funcionando e quais são os próximos passos.

**Proposta do Claude:**
1. **Registro "Publicação"**, ligado a uma **marca** (cliente externo ou a própria empresa como cliente interno). Campos:
   - rede e canal;
   - data planejada e data publicada;
   - estado (planejada, aprovada, publicada, cancelada);
   - **tipo de conteúdo** e **pilar ou tema**;
   - formato (post, carrossel, reels, story…);
   - legenda;
   - **descrição do visual** (o que a imagem ou o vídeo mostra);
   - links (arquivo, Figma, publicação);
   - processo de origem;
   - **métricas opcionais**.
2. **A publicação nasce do processo** (D-024, efeitos de tarefa). O processo "Gerar post" cria ou atualiza o registro. Depois de publicado, o estado e as métricas são atualizados, à mão no MVP.
3. **Métricas configuráveis** (D-025): a lista de métricas por rede (alcance, curtidas, comentários, salvamentos, compartilhamentos, cliques…) fica nas Configurações. **Todas são opcionais.** A importação automática (API da rede ou conector) fica para o futuro.
4. **Tipos de conteúdo e pilares configuráveis por marca**, com **regras de alternância** também configuráveis. Exemplos: "não repetir o mesmo tipo em dias seguidos", "proporção alvo por pilar".
5. **Aplicação do D-009 (regra × julgamento):**
   - **sistema (regra):** guarda o histórico, mostra a distribuição por tipo e pilar no período, **alerta quando uma publicação planejada viola uma regra de alternância**, calcula médias de métricas por tipo, formato e pilar;
   - **Claude (julgamento):** recebe o histórico recente e a distribuição como **fonte de dados** (por exemplo, `{{marca.publicacoes_recentes}}`, `{{marca.distribuicao_conteudo}}`) nas tarefas de pauta e planejamento. Ele **sugere a próxima pauta** evitando repetição e equilibrando os tipos, e, nas reuniões e rotinas, **analisa o desempenho** e propõe próximos passos.
6. **Agenda de conteúdos:** visão em calendário das publicações planejadas e publicadas por marca, integrada ao calendário geral (I-29/I-41).
7. **Ligação com a medição (RC-05).** Para contratos recorrentes de social media, a medição pode **contar as publicações** entregues ou publicadas no período (parâmetro configurável).
8. **Fonte única para a marca.** As informações da marca (posicionamento, mensagem, tom, identidade visual) são **fonte de dados** referenciada (não fixada) pelos processos (ver `MODELO_PROCESSOS_E_TAREFAS.md`, "Fontes de dados").

**Em aberto:** Q-051 a Q-054.

**Respostas do usuário ao D-030 (07/12/2026, noite):**
- **A geração inicial de postagens é bem consultiva.** A estratégia de conteúdo (tipos, pilares, regras de alternância) de uma marca é definida num trabalho consultivo. Proposta: tratar como um **Modelo de Processo de estratégia de conteúdo**, com pontos de ancoragem. O resultado alimenta as configurações daquela marca.
- **Redes:** Instagram no MVP.
- **Métricas padrão:** curtidas, comentários e salvos (opcionais e configuráveis).
- **Tipos e pilares da empresa:** serão definidos de forma consultiva, e não agora.
- **Importar o que já foi postado:** não, por enquanto. O conteúdo atual se baseia apenas na identidade visual e ainda será bastante expandido.

---

### Respostas do usuário em 07/12/2026 (noite), consolidadas
- **Pontos de ancoragem:** **só o usuário** libera (Q-016). O agente prepara o material de revisão, mas não aprova. *(Nota de 17/12: a D-042, validada, abriu uma exceção: o sistema libera um ponto sem itens manuais quando todos os testes passam, só se você configurou o ponto assim.)*
- **Os 5 serviços iniciais** (Q-033):
  1. Identidade visual;
  2. Social media (**contínuo** e **pacote**);
  3. Desenvolvimento de sites e landing pages;
  4. Vídeos (edição e criação de vídeo institucional);
  5. Papelaria digital.
  Cada um tende a virar um Modelo de Processo externo.
- **Imagem e vídeo** (Q-029): manual no início. No futuro, conexão com ferramentas de geração (por exemplo, Higgsfield), via catálogo de ferramentas e conectores no nível da tarefa (D-019).
- **Autonomia do agente** (Q-005): definida no Modelo (modo por tarefa, D-029), com **padrão sempre manual**.
- **Usuários** (Q-009): **MVP com um único usuário**.
- **Áreas internas** (Q-032): a decidir, sem urgência.
- **Catálogo de ferramentas e teste do Figma** (Q-035): não agora.
- **UX** (Q-011): a referência já foi fornecida. A extração detalhada fica para a fase 4.

---

### D-031 — Comercial flexível e respostas do levantamento comercial e financeiro
**Status:** validada · 07/12/2026 (noite) · usuário

> **Versão 2 (22/12/2026):** Muda em parte. Contatos vira base; Clientes, Leads e Fornecedores se separam; o comercial se divide. Ver D-081, D-082, D-083, D-116, D-117.

> **Atualização (13/12/2026):** o "financeiro completo no MVP" desta decisão foi **substituído pela D-041**: o sistema só controla se cada parcela foi paga ou não.
>
> **Nota de compatibilização (16/12/2026):** a resposta 15 (Skills no Drive) foi substituída pela D-032 (Skills no repositório). A resposta 6 (reajuste e renovação configuráveis) foi substituída pela D-041: são manuais, e o sistema só avisa antes do fim da vigência. As parcelas são cadastradas à mão, com valor, prazo, pago e data (Q-077, Q-078). No modelo (rodada 3 da compatibilização): a recorrência por item virou só uma periodicidade informativa, porque nada é gerado sozinho; a forma de pagamento saiu da parcela, que ficou com o que a Q-077 lista (descrição, valor, prazo, paga e data). O gatilho de parcela saiu (Q-083, D-043, 17/12): a parcela vence por data; num contrato sem recorrência, vence depois de uma medição, em data definida ou depois de uma entrega.

**Princípio (palavras do usuário):** condições comerciais "não devem estar acopladas ao sistema, mas ser configuráveis. **Agência é consultoria.**" Cada negociação pode ser diferente. O sistema **não fixa** regras comerciais: oferece estruturas flexíveis e configuráveis, como fez com processos (fontes de dados por referência) e com as configurações (D-025).

**Respostas:**
1. **Leads e clientes:** **cadastro único** que evolui (contato → oportunidade → cliente). **Um lead pode ser muito incompleto:** talvez nem se saiba o nome da pessoa. *Regra proposta:* basta **um identificador qualquer** (nome, empresa, @ do Instagram, telefone ou e-mail) para criar um lead. Os demais campos são opcionais até a conversão.
2. **Várias oportunidades ou propostas por contato ao mesmo tempo:** sim.
3. **Proposta com vários serviços/itens**, cada um com o seu valor. **Opção por proposta: mostrar ou não ao cliente a decomposição de valores** (só o total, ou item a item).
4. **Modelos de página da proposta:** um **modelo geral com variações por serviço**.
5. **Contrato nasce da proposta aceita**, como **rascunho** que o usuário revisa.
6. **Termos de contrato recorrente** (vigência, valor mensal, dia de cobrança, reajuste, renovação…): **não ficam fixos no sistema. São configuráveis.**
7. **"Pacote" e "contínuo" do social media:** **configuráveis**, não definidos no código.
8. **Financeiro no MVP: tudo** — contas a receber, contas a pagar, fluxo de caixa, categorias e custo por projeto/cliente (margem).
9. **Parcelamentos e cronogramas de pagamento:** **configuráveis**, não fixos.
10. **Gestão administrativa:** **"isso tudo é processo"**. Não há módulo próprio. O administrativo é feito por **processos internos** (área Administrativo).
11. **Finanças PF:** **fora do sistema.**
12. **Demandas:** **não há módulo próprio.** A fila de tarefas e a tarefa "Ajuste pontual" bastam.
13. **Processos que geram processos:** **sim**, como **efeito de tarefa** (D-024). Exemplo: a agenda mensal de conteúdos aplica "Gerar post" para cada publicação planejada.
14. **Foco da revisão nos pontos de ancoragem:** **sim, opcional.**
15. **Skills:** arquivos **no Google Drive, com link no sistema.**
16. **Roteiro guiado e entradas obrigatórias** (D-018): **validados.**
17. **Marcas:** **um cliente pode ter várias marcas.**

**Como a flexibilidade comercial fica no desenho (proposta do Claude):**
- **Itens livres** em propostas e contratos: descrição, serviço (opcional), quantidade, valor, recorrência opcional.
- **Cronograma de pagamentos como lista livre de parcelas.** Cada parcela tem valor, data **ou** gatilho (por exemplo, "na aprovação do ponto X", "na assinatura") e forma. Sem padrões fixos.
- **Recorrência opcional por item:** periodicidade, valor, dia, vigência, renovação. Todos opcionais e configuráveis.
- **Modelos de condições comerciais** nas Configurações. Exemplos: "Social media contínuo", "Social media pacote", "50/50". São **atalhos** que preenchem a proposta ou o contrato e podem ser editados caso a caso.
- **Campos personalizados** em proposta, contrato e cliente, com os mesmos tipos de valor do sistema (D-027), para qualquer informação que surgir sem mudar o banco.
- A **medição** continua configurável (RC-05).

---

### D-032 — Toda tarefa tem Skills associadas
**Status:** validada (direção) · detalhes em proposta · 08/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. A Skill vale para etapa feita por pessoa ou agente; etapa que é só função não precisa (D-087). Os arquivos vêm pela API (D-111). Ver D-080, D-093, D-111.

**Contexto (usuário):** "Todas as tarefas terão skills associadas."

**Decisão.** Todo **Modelo de Tarefa** tem **uma ou mais Skills** associadas. As Tarefas em uso herdam essas Skills pelo snapshot.

**Proposta do Claude (detalhes):**
- **Skill como entidade própria e reutilizável.** Tem nome, descrição, **link da pasta no Google Drive** (D-031) e um rótulo de versão. A relação é muitos-para-muitos: uma Skill serve a várias tarefas, e uma tarefa pode ter várias Skills.
- **A Skill serve aos dois modos** (D-029):
  - **Manual:** aparece no **painel de contexto** como material de apoio (guia, checklist, exemplos), com link.
  - **IA:** é entregue ao Claude junto com o contexto da tarefa (`obter_contexto_da_tarefa`).
- **Formato recomendado: o padrão de Skills do Claude** (pasta com `SKILL.md` e arquivos de apoio). Assim as mesmas Skills podem ser usadas **diretamente pelo Claude Code**, que lê o `SKILL.md` e carrega os arquivos sob demanda (Q-055).
- **Acesso do Claude às Skills no Drive.** Isso exige o conector do Google Drive no ambiente do Claude, ou uma cópia sincronizada da pasta de Skills na máquina do executor local (Q-055).
- **Obrigatoriedade:** ver Q-056.

**Atualização em 08/12/2026:**
- **Q-056 respondida (usuário concorda com a sugestão):** é **permitido salvar** um Modelo de Tarefa sem Skill, com o aviso **"Skill pendente"**. Um Modelo com Skill pendente aparece destacado na biblioteca, e o aviso também aparece ao aplicá-lo.
- **Q-055 em discussão.** Proposta do Claude para pensar em conjunto:
  - **Fonte de verdade:** a pasta de Skills no **Google Drive** (D-031). O sistema guarda o link e o nome de cada Skill.
  - **Execução:** a produção pela IA acontece no **executor local** (D-023). O **Google Drive para computador** sincroniza a pasta de Skills na máquina, e o Claude Code passa a usá-las como **Skills nativas** (pasta de Skills pessoal ou do projeto). Ele lê só a descrição de cada Skill e carrega o conteúdo quando precisa, o que economiza cota e é rápido. É preciso testar se o Claude Code aceita a pasta sincronizada (ou um link simbólico para ela).
  - **Na nuvem** (rotinas, Claude.ai pelo celular): como reserva, usa-se o **conector do Google Drive**. As rotinas são de gestão (D-023) e raramente precisam de Skills.
  - `obter_contexto_da_tarefa` devolve os **nomes** das Skills da tarefa, e o Claude Code aciona cada uma pelo nome.
  - **Versões:** o histórico de versões do próprio Drive, mais um rótulo de versão no cadastro da Skill. No futuro, se as Skills mudarem muito, avaliar versioná-las também no GitHub.

**Atualização em 08/12/2026 (substitui a regra do "Skill pendente"):**
- **Regra (usuário):** as tarefas **têm Skills como padrão**, mas **não é obrigatório**, e o usuário **pode desativar**.
  - *Proposta de implementação:* o Modelo de Tarefa tem a opção `usa_skills` (padrão: **sim**). O usuário pode desativá-la no Modelo, e também numa tarefa já aplicada, por meio de ajuste (D-013).
  - Se `usa_skills = sim` e nenhuma Skill estiver ligada, aparece um **indicador discreto**. Se estiver desativado, não aparece nada. Nunca bloqueia o salvamento.
- **Restrição (usuário):** **não usar o Google Drive para computador.** Ele entraria em conflito com outra conta do Google Drive que o usuário precisa manter no computador. **A proposta anterior de sincronização local fica descartada.**
- **Nova proposta do Claude para a Q-055 (acesso às Skills):**
  - **Opção A (recomendada) — híbrida:** o **texto da Skill** (`SKILL.md` e instruções) fica **no repositório GitHub** do projeto, que já existe (D-028), na pasta de Skills do projeto. Assim:
    - o executor local o lê **nativamente**, carregando só o necessário;
    - ele é versionado com histórico e comparação de versões;
    - não depende de app do Drive.
    Os **arquivos pesados** (exemplos de imagens, templates, materiais de marca) ficam **no Drive**, com links dentro do `SKILL.md`. O sistema guarda o nome e o link de cada Skill (para o GitHub) e mostra o conteúdo no painel de contexto.
  - **Opção B — só o Drive, via conector:** o Claude lê as Skills pelo **conector do Google Drive** (OAuth na conta da empresa, sem app no computador). É mais simples de manter, mas não tem o carregamento nativo e gasta mais cota a cada leitura.
  - **Opção C — o sistema guarda as Skills** e as entrega pelo MCP. Exige mais código.
  - Se a opção A for escolhida, ela **revisa a resposta 15 do D-031** ("Skills no Drive"): o texto passa ao GitHub, e os arquivos de apoio continuam no Drive.

**Decisão final sobre o acesso às Skills (08/12/2026, usuário):**
- O usuário **quer uma pasta no disco com as Skills**, e **também o texto no GitHub**.
- **Restrição:** **nenhum conector do Google Drive** no computador ou no Claude do usuário, porque o computador já é dominado por outra conta do Google Drive.

**Como fica:**
- **A pasta de Skills é uma pasta do repositório do projeto** (por exemplo, `skills/`, ou a pasta de Skills do projeto do Claude Code). O **clone do repositório no computador** é a "pastinha no disco". O **GitHub** guarda o histórico e as versões.
- O usuário edita as Skills na pasta local com qualquer editor, ou pede ao Claude Code. As mudanças vão para o GitHub por commit.
- O **executor local** (Claude Code no computador, D-023) usa as Skills **nativamente** a partir dessa pasta.
- **Arquivos de apoio** (exemplos, templates) ficam **dentro da pasta da Skill**, se forem leves. Arquivos muito pesados devem ser evitados nas Skills; se aparecerem, decide-se caso a caso.
- **No sistema:** cada Skill é cadastrada com nome, descrição e **caminho no repositório**. O painel de contexto mostra o conteúdo da Skill. *Detalhe de implementação:* a cada envio ao GitHub, uma automação publica no sistema o índice e o texto das Skills.
- **Na nuvem** (rotinas, app do celular): sem Skills. Essas execuções são de gestão (D-023) e não precisam delas.

**Revisões decorrentes:**
- **D-031, resposta 15** ("Skills no Drive, com link no sistema") fica **substituída**: as Skills ficam na pasta local e no GitHub.
- **D-019:** o conector do Google Drive **não** será usado pelo Claude. O Claude lê os dados de clientes e projetos **pelo MCP do sistema** (fontes de dados). A **integração do próprio sistema com a API do Drive** (criar pastas de clientes, D-024) **continua**: ela roda no servidor (Cloudflare), com a conta da empresa, e não toca o computador do usuário.


> **Correção (D-037, 08/12/2026, 22h42):** o usuário esclareceu que a restrição é só ao **app do Google Drive para computador**. O Drive pode ser usado pela API, inclusive com conector do Claude. A pasta de Skills no repositório continua como decidido acima.

---

### D-033 — Agendamento de processos: âncora, direção e tipo de prazo
**Status:** validada · 08/12/2026 · Claude (questão levantada pelo usuário) · ver "Validação e complemento"

> **Versão 2.2 (29/12/2026):** no centralizador, o prazo final é do item e os anteriores são calculados de trás para a frente (D-143).

> **Versão 2 (22/12/2026):** Muda em parte. O prazo rígido vem da configuração do processo ou do fluxo, e não do dono. Ver D-102.

> **Nota de compatibilização (16/12/2026):** a agenda cria **entregáveis** com data, e cada um aplica "Gerar post" ancorado na própria data (D-038); o "contexto" interno/externo virou o **dono** do trabalho (D-037).

**Contexto (usuário).**
- Para processos de **clientes/serviços**, transformar um Modelo em Processo Aplicado é simples: o **marco de início** é a contratação ou o fechamento da parceria.
- Para os **processos internos**, que fazem a empresa funcionar, **não existe uma regra única** de data de execução e de entrega que sirva para todos. Como fazer?

**Diagnóstico.** O problema não é "interno × externo". É que **cada tipo de processo tem uma referência de tempo diferente**. Exemplos:
- um serviço começa **a partir** da contratação;
- um post é planejado **de trás para frente** a partir da data de publicação;
- um fechamento financeiro **se repete** todo mês;
- estruturar um processo novo **não tem data**.

**Proposta: toda aplicação de processo tem uma regra de agendamento com três partes. O Modelo traz a regra padrão, que pode ser ajustada na aplicação (D-013):**

1. **Âncora:** a data de referência.
   - `inicio`: uma data de início (por exemplo, a contratação);
   - `entrega`: uma data-alvo (por exemplo, a publicação de um post ou o lançamento de um site);
   - `nenhuma`: sem data (trabalho de fundo, sob demanda).
2. **Origem da âncora:** de onde vem a data.
   - `manual`: informada na aplicação;
   - `evento`: a data de um evento de registro (por exemplo, pagamento confirmado, D-024);
   - `recorrencia`: gerada pela rotina (diária, semanal, mensal, D-017);
   - `registro`: um campo de um registro (por exemplo, a data planejada de uma Publicação, D-030).
3. **Direção:**
   - `para_frente`: as durações das tarefas somam a partir do início;
   - `para_tras`: as durações são subtraídas a partir da data de entrega. O sistema calcula **quando cada tarefa precisa começar** e avisa se a data de início calculada já passou.

**Mais um atributo: o tipo de prazo** (configurável no Modelo e na aplicação).
- `rigido`: tem compromisso externo (cliente, publicação marcada). Atraso gera **alerta de risco** e proposta de recálculo.
- `flexivel`: tem compromisso interno. Atraso **reagenda** as datas seguintes, com aviso leve, sem alarme.

**Processos sem âncora (`nenhuma`):**
- não aparecem no calendário;
- ficam numa **fila de trabalho interno (backlog)**, com prioridade e uma **data-meta opcional**;
- o Claude ajuda a encaixá-los nos espaços livres da semana: é julgamento (D-009), e entra no briefing e nas reuniões.

**Exemplos:**

| Processo | Âncora | Origem | Direção | Prazo |
|---|---|---|---|---|
| Serviço de identidade visual (cliente) | início | evento (pagamento ou contrato) | para frente | rígido |
| Site com data de lançamento combinada | entrega | manual | para trás | rígido |
| Gerar post do Instagram | entrega | registro (data planejada da Publicação) | para trás | rígido |
| Agenda mensal de conteúdos | entrega | recorrência (até o dia 25 de cada mês) | para trás | flexível |
| Fechamento financeiro mensal | entrega | recorrência (dia 5) | para trás | rígido |
| Prospecção comercial semanal | início | recorrência (toda segunda) | para frente | flexível |
| Onboarding de cliente | início | evento (pagamento) | para frente | rígido |
| Estruturar um processo novo / ficha de cliente fictício | nenhuma | — | — | backlog com data-meta opcional |

**Consequências:**
- A mesma regra serve a processos **externos e internos**. A distinção interno/externo continua sendo de **contexto** (D-017), e não de agendamento.
- Resolve o encadeamento "agenda mensal → posts" (Q-031). A agenda cria Publicações com datas, e cada Publicação aplica "Gerar post" ancorado **na própria data, para trás**.
- O motor de prazos (D-015) passa a calcular nos dois sentidos. As regras de dias úteis e de recálculo continuam configuráveis (D-025).
- Os campos `ancora`, `origem_ancora`, `direcao` e `tipo_prazo` entram no Modelo de Processo (padrão) e no Processo Aplicado (valor efetivo).

**Em aberto:** Q-057.

**Validação e complemento (08/12/2026, usuário):**
- **D-033 validada:** "faz sentido, encaixa marketing, comercial, administrativo etc."
- **Pedido do usuário:** uma **marcação** que indique quando o processo é de **cliente externo** (prazos mais rígidos) e quando não é.
- **Como fica (proposta aceita como desenho):**
  - A marcação é o **contexto** que já existe (D-017): **externo** (cliente e projeto) ou **interno** (área). Ela fica **visível em todo lugar**: selo nas listas, cor no calendário, filtros.
  - **O contexto define o padrão do tipo de prazo:** externo → **rígido**; interno → **flexível**.
  - **O padrão pode ser trocado caso a caso**, porque existem exceções: um processo interno pode ter prazo rígido (fechamento financeiro, post com data marcada), e um externo pode ter prazo flexível (um ajuste sem pressa).
  - **Prioridade:** no briefing, na fila e nas sugestões do Claude, o trabalho **externo com prazo rígido vem primeiro**. Isso é regra (D-009) para ordenar, e julgamento para sugerir encaixes.

---

### D-034 — Portal de aprovação do cliente: futuro, com o terreno preparado agora
**Status:** validada (conclusão de 08/12/2026, noite) · a Área do cliente é um app à parte, fora do MVP do sistema principal, que só deixa a interface pronta · Claude (ideia do usuário)

> **Versão 2 (22/12/2026):** Passa a descrever um esquema livre: Área do cliente. Ver D-065, D-104.

**Contexto (usuário).** No futuro, ter um lugar onde os clientes entrem para **aprovar ou não posts e sites**, **apontar detalhes** de que não gostaram e **pedir revisões**. O usuário perguntou se isso seria uma tarefa com conector para outro app onde os clientes entrariam.

**Análise.**
- **O sistema já vai ter quase toda a base no MVP:** páginas públicas acessadas por link com token, com rastreio de abertura e registro de aceite (os 3 assets da proposta, D-024/RC-03). Uma "página de aprovação" é o mesmo mecanismo aplicado a uma entrega.
- **Um app externo de aprovação** (ferramenta de revisão) traria custo e outra conta para o cliente. Também **separaria do sistema** os comentários e o histórico de aprovações, que hoje são a base da rastreabilidade e da evidência para automação (D-027).
- **Exceção:** anotação muito precisa, como marcar um ponto exato numa imagem ou num site publicado. Ferramentas especializadas fazem isso bem, e podem entrar como **ferramenta do catálogo num passo de tarefa** (D-019) se um dia for preciso.

**Proposta:**
1. **Construir dentro do sistema, depois do MVP**, como extensão das páginas públicas. A entrega fica numa página com link e token. O cliente **aprova**, **reprova** ou **comenta item a item** e pede revisão.
2. **Coerência com o D-013 e a Q-016 (só o usuário libera pontos):** a resposta do cliente **não libera** o ponto de ancoragem sozinha. Ela vira um **item de validação** com origem "cliente" ("Aprovação do cliente: aprovado em 12/03, com 2 comentários"). Quem libera continua sendo o usuário. Um pedido de revisão alimenta o "refazer as tarefas escolhidas".
3. **Preparar o terreno já na fase 1 (modelagem), sem custo de construção agora:**
   - **página pública genérica com token** (serve à proposta hoje e à aprovação amanhã);
   - **item de validação com origem** (usuário ou cliente);
   - **comentários estruturados** ligados a uma entrega (saída de tarefa ou Publicação), com autor externo identificado pelo token.
   Assim, o portal futuro não exige mudar o banco.

**Status no escopo:** **fora do MVP** ("no futuro", nas palavras do usuário). Apenas a preparação do modelo de dados entra na fase 1.

**Esclarecimento do usuário (08/12/2026, noite):** ele imaginou **outro app** que escreva **no mesmo banco**, ou **uma API bem completa**, de modo que **só o frontend** fique separado.

**Como fica (ajuste do D-034):**
- O portal do cliente será um **app de frontend separado** (por exemplo, `apps/portal` no monorepo, num endereço próprio como `portal.<domínio>`). Ele é **mais um cliente da mesma API**, ao lado da interface interna e do MCP. Isso é a arquitetura hexagonal (P1) funcionando como foi desenhada.
- **Nunca escrever no banco diretamente a partir de outro app.** Toda leitura e escrita passa pela API. É isso que garante as regras, os estados, o histórico completo (D-027) e as permissões. "Escrever no mesmo banco" = **usar a mesma API**.
- **A API terá superfícies com escopos separados:**
  - **interna** (usuário);
  - **MCP** (Claude);
  - **pública/portal** (clientes externos): enxerga **somente** as entregas, propostas e comentários do próprio cliente.
- **Novo tipo de ator:** `cliente_externo` (D-005), com autenticação própria para clientes. A forma (link com token, código por e-mail etc.) será decidida quando o portal for construído.
- **A resposta do cliente continua não liberando pontos de ancoragem.** Ela entra como item de validação com origem "cliente" (a ressalva anterior continua valendo).
- **Preparação na fase 1 e na fase 2** (sem construir o portal):
  - o modelo de dados do §5.4 da especificação (antes §18.6);
  - o tipo de ator `cliente_externo`;
  - os **escopos da API** previstos no contrato (fase 2).


**Correção (08/12/2026, noite):** o Claude registrou como "validado" e acrescentou uma nota de capacidade **sem que o usuário tivesse concluído a discussão**. A nota foi removida, e o D-034 volta a **em discussão**. O usuário levantou que, por ser uma empresa pequena, o uso seria bem pequeno. O sentido dessa observação para a decisão ainda será conversado.

**Conclusão da conversa (08/12/2026, noite) — validada pelo usuário:**
- **Motivação do usuário para separar:** **não complicar o acesso** do sistema principal e **não renderizar páginas e links públicos dentro dele**. Como a empresa é pequena e o uso é baixo, basta algo simples e separado.
- **Decisão:** existe um **app separado, a "Área do cliente"**, com **tudo o que o cliente vê**:
  - **propostas** (envelope, página da proposta, onboarding e briefing);
  - **cópias de contratos**;
  - **links de resultados de trabalhos** (entregas finais);
  - **aprovações** de posts e sites, com comentários e pedidos de revisão.
- **Branding (usuário):** a Área do cliente dá aos clientes **um espaço deles**, e isso **valoriza a empresa**.
- **O sistema principal fica só interno**, com um único usuário e o login do Cloudflare Access. **Não renderiza nenhuma página pública.**
- **Arquitetura:**
  - a Área do cliente é um **frontend separado** (`apps/portal`, endereço próprio) que usa **a mesma API**, na superfície pública/portal com escopo por cliente;
  - nunca acessa o banco direto;
  - um modelo de página por tipo de conteúdo, preenchido com os dados de cada cliente.
- **Acesso dos clientes (proposta):**
  - sem conta e sem senha;
  - cada cliente tem um **link único e revogável** para o seu espaço;
  - **leads** (que ainda não são clientes) recebem o **link da proposta** individual; depois da conversão, a proposta passa a aparecer no espaço do cliente.
- **Escopo:** a Área do cliente **nasce no MVP**, já com propostas, cópias de contratos e links de resultados (tudo isso é MVP, D-026). **Aprovações** eram "futuro" na fala original do usuário; a confirmação está em Q-059.
- A ressalva continua: a aprovação do cliente **não libera** pontos de ancoragem. Ela entra como item de validação, e quem libera é o usuário.

**Acesso à Área do cliente — correção e decisões do usuário (08/12/2026, noite):**
- **Correção:** o cliente **tem um acesso próprio (login)**, e não apenas um link. Isso substitui a proposta anterior de "sem conta e sem senha".
- **Sem controle de permissões sofisticado:** **um único nível**. O cliente vê tudo o que é dele, e nada além disso.
- **Uma conta por cliente.**
- **Em aberto:** a forma de login (código por e-mail ou senha) e se as aprovações entram no MVP (Q-059, Q-060).
- O link individual de proposta para **leads** (que ainda não têm conta) continua sendo a proposta em vigor, a confirmar junto com a Q-060.

**Escopo (08/12/2026, noite, usuário):** **toda a Área do cliente fica fora do MVP.** No MVP, o sistema principal só precisa estar **pronto para fazer interface** com ela:
- superfície pública/portal da API prevista no contrato;
- ator `cliente_externo` e conta única por cliente previstos no modelo;
- modelo de dados de entregas, comentários e itens de validação com origem.

Com isso:
- **Q-059 está respondida** (aprovações: fora do MVP, junto com toda a Área do cliente);
- **Q-060 fica adiada** para quando a Área for construída.

**⚠️ Conflito a resolver (Q-061):** as **páginas da proposta que o cliente vê** (envelope, proposta, onboarding e briefing, RC-03) estavam no MVP (D-026) e foram transferidas para a Área do cliente. Se a Área sai do MVP, é preciso decidir como as propostas chegam ao cliente no MVP.

**Esclarecimento final (08/12/2026, noite, usuário):** a Área do cliente **também será trabalhada**, como um app à parte. Ela não foi descartada. Para o MVP do sistema principal, a instrução é **deixar a interface pronta**. As páginas da proposta (envelope, proposta, onboarding e briefing) pertencem à Área do cliente e serão feitas nela. O sistema principal entrega os dados pela API. **Q-061 respondida.**

---

### D-035 — Resultados dos benchmarks da fase 1
**Status:** proposta (para a porta da fase 1) · 08/12/2026 · Claude

> **Versão 2 (22/12/2026):** Continua.

Ver `benchmarks/BM-F1_MODELAGEM.md`. Resumo:
- **Auditoria:** uma tabela única, só de inclusão, com o antes e o depois em JSON, gravada pela aplicação no mesmo `batch()`. Sem *triggers*. Exclusão lógica.
- **Estados:** coluna com `CHECK`; regras de transição no núcleo; transições no histórico.
- **Versões:** versões imutáveis dos Modelos; o processo aplicado aponta para a versão e guarda o snapshot; sem migração automática no MVP; contratos longos viram recorrência.
- **Funil:** vários funis, etapas configuráveis e **status ganho/perdido separado das etapas** (Q-062).
- **Campos personalizados:** coluna JSON e tabela de definições; coluna gerada com índice quando um campo for muito filtrado. Sem EAV.
- **IDs:** UUIDv7 como TEXT, gerado na aplicação. Tokens com valor aleatório seguro.
- **D1:** sem transações interativas. `batch()` atômico; escrita condicional com conferência de linhas alteradas para reservas e idempotência; limite de 50 consultas por chamada no plano gratuito; Drizzle mais Wrangler para as migrações (Q-063).

---

### D-036 — Acoplamento fraco, funções separadas, injeção de dependências e independência do banco
**Status:** validada (exigência explícita do usuário) · 08/12/2026

> **Versão 2 (22/12/2026):** Muda em parte. Continua inteira; ganha as portas de função, conexão e transferência de arquivo. Ver D-059, D-118, D-123, D-125, D-126.

**Exigências do usuário:**
1. O app deve ter um **nível de acoplamento muito fraco**.
2. **Todas as operações devem estar em funções separadas.**
3. Deve seguir os **padrões de injeção de dependências**.
4. Deve ser possível, **facilmente e a qualquer momento, mudar de banco**.

**Como isso se traduz na arquitetura** (detalha o P1 e a arquitetura hexagonal do método):
- **Portas (interfaces) no núcleo.** O pacote `domain` define **interfaces** para tudo o que é externo:
  - repositórios por agregado (por exemplo, `RepositorioProcessoAplicado`, `RepositorioTarefa`);
  - `UnidadeDeTrabalho` (executa um conjunto de escritas de forma atômica);
  - `Relogio`, `GeradorDeId`;
  - `Notificador` (Telegram), `ArmazenamentoDeArquivos` (Drive);
  - `PublicadorDeEventos`.
  **O núcleo nunca importa D1, Drizzle, Cloudflare, Telegram ou Google.**
- **Adaptadores fora do núcleo** (`packages/adapters/…`): `d1` (implementa os repositórios e a unidade de trabalho com D1 + Drizzle), `telegram`, `google-drive`, `relogio-sistema` etc. Cada adaptador implementa uma porta.
- **Uma função (caso de uso) por operação**, sempre com a mesma forma: recebe as dependências injetadas e um comando, e devolve um resultado. Exemplos: `aplicarProcesso`, `reservarTarefaParaIA`, `entregarResultado`, `aprovarPonto`, `registrarAta`, `moverOportunidade`. API, MCP, Cron e interface **só chamam casos de uso**. Nunca acessam o banco.
- **Injeção de dependências por composição explícita.** Um ponto único de montagem (`composition root`) por aplicação (`apps/api`, `apps/mcp`…) cria os adaptadores e os injeta nos casos de uso, por parâmetros de construtor ou de função. Sem contêiner pesado, nem dependências globais escondidas.
- **Trocar de banco = escrever um novo adaptador** (por exemplo, Postgres) que implemente as mesmas portas, e mudar a montagem. Nenhuma linha do núcleo muda. Para garantir isso:
  - **Testes de contrato dos repositórios:** a mesma bateria de testes roda contra **qualquer** adaptador de banco. Um adaptador novo só é aceito se passar.
  - **Recursos específicos do D1** (`batch()`, funções JSON, colunas geradas, escrita condicional) ficam **só dentro do adaptador `d1`**. A porta `UnidadeDeTrabalho` expressa "atômico". No D1 isso vira `batch()`; num Postgres, uma transação normal.
  - **SQL padrão sempre que possível** nas migrações e consultas. Recursos exclusivos do SQLite/D1 ficam documentados no adaptador.
  - O **Drizzle** ajuda, porque trabalha com SQLite, Postgres e MySQL, mas **não é ele que garante a troca**. Quem garante é o isolamento por portas.
- **Funcionalidades como conectores (complemento de 21/12/2026, D-057).** O usuário: "lembre-se que, no geral, o app deve ser fracamente acoplado, isso é muito importante para dar para gerenciar funcionalidades como se fossem conectores, sem prejuízo ao core do app, entende?" O que dá para ligar, desligar ou trocar (o social media para clientes, §5.3 da especificação; os dois caminhos que acordam o agente, D-057) fica fora do núcleo, como um conector: o núcleo publica o que acontece e oferece as suas portas, sem saber quem está do outro lado. Desligar ou trocar um conector não mexe no núcleo.
- **Sem nada sob medida no núcleo (complemento de 21/12/2026, D-058).** Nenhuma tabela do núcleo aponta para as partes específicas: quando uma parte específica tem dados de um registro do núcleo, a ligação fica do lado dela (como a publicação e, desde a 1.73, o entregável do pacote). O agente e os canais de aviso são listas que você edita, e os nomes de fornecedor saíram do núcleo.
- **Anti-requisitos novos:**
  - caso de uso ou núcleo que importe biblioteca de banco ou de serviço externo;
  - rota da API ou ferramenta MCP que escreva SQL direto;
  - estado global compartilhado entre operações.

**Atualização D-035 (08/12/2026, noite):** **Q-062 validada pelo usuário.** No funil, ganho/perdido (o cliente fechou ou não) são **ações no cartão**, e não colunas. O negócio fechado sai do quadro e fica no histórico, com o motivo da perda registrado. As colunas continuam totalmente personalizáveis e representam só as etapas em andamento. Isso **substitui o "significado da etapa"** proposto no RC-11 e no D-025.

**Atualização D-035 (08/12/2026, noite):** **Q-063 validada pelo usuário.** O **Drizzle ORM** fica restrito ao adaptador de banco (D-036), com as migrações geradas pelo drizzle-kit e aplicadas pelo Wrangler.

---

### D-037 — Respostas do usuário ao modelo conceitual (versão 2)
**Status:** validada · 08/12/2026, 22h42 (itens 1 a 5) e 22h54 (itens 6 a 8) · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O dono vira opcional (D-102). O resto continua. Ver D-080, D-082, D-102, D-116.

**Contexto.** O `MODELO_CONCEITUAL.md` (versão 2) trouxe seis pontos para decisão (P-1 a P-6). Na primeira redação, as perguntas estavam difíceis de entender, e o usuário pediu que fossem reescritas. As respostas abaixo são à versão reescrita.

**Validado:**
1. **Dono do trabalho (P-1).** Todo processo aplicado, tarefa avulsa e rotina pertence a um contato: um **cliente** (trabalho externo) ou a **própria empresa** (trabalho interno). O **projeto é opcional**. Quando o dono é a empresa, a **área** é obrigatória. Refina o contexto do D-017 (interno = área) e o contato interno do D-030. Motivos: o trabalho da empresa deixa de ficar solto, e o onboarding, que roda antes de existir projeto, passa a ter onde ficar.
2. **Status "dispensado" (P-2).** Processo aplicado e tarefa ganham o status `dispensado`, usado só pelo usuário e com motivo. Concilia o Marco 01 (I-39, I-40: a ocorrência pode ser dispensada) com os estados do D-027. `ESPECIFICACAO_TECNICA.md` §6 atualizada.
3. **Versões de proposta (P-4).** Reenviar uma proposta com mudanças cria uma nova versão; a anterior fica guardada como substituída. Só a última enviada pode ser aceita.
4. **"Sugestão" (P-6, nome escolhido pelo usuário).** O conjunto de mudanças preparado pelo Claude (sozinho ou numa reunião) passa a se chamar **sugestão**, e não mais "pacote de alterações" nem "proposta". **"Proposta"** fica reservada à proposta comercial. Especificação e glossário atualizados; os textos históricos deste arquivo mantêm o nome antigo.
5. **"Execução" mantida (P-6).** A proposta de renomear o registro de cada trabalho numa tarefa para "tentativa" foi descartada: o usuário não viu ganho. O registro continua se chamando **execução**, e a tela "Rotinas e Execuções" mantém o nome do Marco 01. Se o nome atrapalhar, revê-se na fase de telas (fase 4). *(A frase sobre o nome da tela foi substituída pelo item 8: a tela passa a se chamar "Rotinas".)*

**Esclarecimento do usuário sobre o Drive (corrige a leitura do D-032):**
- O Drive **pode** ser usado, inclusive com conector. A restrição é só **não usar o app do Google Drive para Windows**; no máximo, a API.
- As automações do sistema no Drive (por exemplo, criar a pasta do projeto do cliente, D-024) continuam.
- O D-032 tinha registrado "nenhum conector do Google Drive no computador ou no Claude". Essa frase fica **corrigida**: o que está fora é o app para computador. A decisão sobre as Skills (pasta `skills/` no repositório) não muda.
- `ESPECIFICACAO_TECNICA.md` §15 e §8.6 (antes §18.4) atualizadas.

**Validado às 22h54** (o usuário respondeu "4 e 5, ok"; lido como resposta aos dois itens em aberto, parceiros e ficha, já que o 4 tinha sido validado antes):
6. **Parceiros (P-3).** O usuário explicou a estratégia: fazer um projeto sem dinheiro envolvido para um parceiro, como vitrine dos serviços, e sugeriu que o parceiro seja cliente com uma marcação a mais. Proposta do Claude: contato como **cliente**, com a **etiqueta** `parceiro` (etiquetas livres, nas Configurações); negociação num funil próprio "Parcerias"; sem parcelas nem valor; custos do projeto lançados normalmente, para mostrar o investimento em cada parceria. **Validado.** A ideia de etiqueta veio do próprio usuário ("cliente, mas com uma tag a mais").
7. **Ficha do cliente (P-5).** Com o Drive liberado pela API, o Claude mantém a proposta de guardar a ficha como **texto no cadastro do cliente**, por três motivos: o D-027 já decidiu que textos ficam no sistema e arquivos no Drive; o Claude recebe a ficha junto com o contexto da tarefa, numa única leitura; e as mudanças ficam no histórico. **Validado.**
8. **Tela "Rotinas" (P-6, decisão do usuário).** Para não repetir a palavra "execução", a tela "Rotinas e Execuções" do Marco 01 (I-03, I-37) passa a se chamar **"Rotinas"**. A visão de acompanhamento dentro dela recebe nome na fase de telas, sem usar "execuções".

---

### D-038 — Entregável como unidade comum, reserva, previsão por pacote e tela única de entregáveis
**Status:** validada · itens 1 a 5 em 09/12/2026, 10h22 ("pode registrar"); item 6 em 09/12/2026, 10h24 · usuário

> **Versão 2 (22/12/2026):** Passa a descrever um esquema livre: Entregas e Medição. Ver D-113.

**Contexto.** O usuário tem posts prontos e atemporais que ainda não foram publicados, e perguntou como tratar esse "buffer". A conversa evoluiu: ele não quer tratar o social media à parte. Nas palavras dele, "os serviços possuem um mesmo nível": uma imagem, um site ou qualquer outra entrega aparecem juntos quando se filtra o cliente. O social media é um **pacote** (por exemplo, por mês, X imagens, Y carrosséis e Z vídeos), que entra na rotina da empresa pelo mesmo mecanismo das rotinas internas. Ele também pediu **uma tela geral**, e não uma tela por cliente, com filtros em vários níveis e atalhos que a abram já filtrada.

**Validado:**
1. **Entregável é a unidade comum** de tudo o que a empresa produz, para clientes e para ela mesma: post, carrossel, vídeo, logo, site, peça de papelaria… O ciclo é previsto → em produção → pronto → entregue (ou cancelado). **Pronto e sem data é reserva**. O campo **"válido até"** é opcional (os posts atemporais ficam sem ele). Substitui a "Entrega" do modelo conceitual.
2. **Tipos de entregável são um cadastro livre** do usuário, que ele cria, renomeia e arquiva. As sugestões iniciais são imagem, carrossel, vídeo, logo, manual da marca, site, landing page e peça de papelaria. O tipo é **opcional**: um entregável pode ter só a descrição. Nada fica fixo no código ("agência é consultoria").
3. **A previsão no contrato é opcional.** Um item do contrato pode prever um **pacote por período** (qualquer combinação de tipos e quantidades) ou uma **entrega única** (por exemplo, "1 site até 30/03"), ou não prever entregável nenhum (consultoria). A **rotina** do pacote cria os entregáveis previstos de cada período, com o mesmo mecanismo das rotinas internas.
4. **A publicação vira o complemento** do entregável que vai para uma rede social: rede, legenda, métricas. Se a aprovação do cliente estiver antiga, o sistema pede confirmação antes de publicar. O prazo fica nas Configurações.
5. **Telas (para a fase 4):**
   - **uma tela única de entregáveis**, com filtros combináveis: cliente ou empresa, interno ou externo, serviço, tipo, período (este mês, anteriores, futuro, sem data), situação, projeto, contrato, marca e área;
   - um **resumo no topo** que acompanha os filtros (quantidades por serviço e tipo; contratado × entregue quando há pacote) e agrupamento por mês, cliente ou serviço;
   - **atalhos de contexto** que abrem a tela já filtrada: a página do cliente abre com o cliente; a área interna, com "interno"; o contrato e o projeto, com eles mesmos;
   - os **filtros ficam no link**, para guardar e reabrir visões;
   - **o calendário e a reserva são visões dessa mesma lista**;
   - **o mesmo padrão vale para todas as telas de lista** do sistema: uma tela geral com filtros, e as páginas de contexto abrindo a geral já filtrada.

**Validado às 10h24:**
6. **Saldo do pacote e situações fora do pacote: o sistema registra e sugere; quem decide é o usuário, no fechamento.** A primeira proposta (uma regra fixa por pacote: acumula com limite, se perde, ou decide no fechamento) foi considerada rígida: "podem acontecer outras situações", como um post extra no mês. Ficou assim:
   - cada entregável diz qual é a sua **relação com o pacote**: **do pacote** (conta no período) ou **extra**, com um **motivo**;
   - os **motivos de extra** formam uma **lista aberta** nas Configurações (sugestões iniciais: cortesia, cobrado à parte, reposição de um período anterior, adiantado do próximo), e sempre existe a opção **"Outro"**, com texto livre. Um "outro" que se repete pode virar motivo da lista. Nas palavras do usuário: "faz sentido agora, mas no dia a dia pode aparecer outra coisa";
   - no **fechamento do período**, o sistema mostra previsto × entregue × extras por tipo, e o usuário decide cada diferença (passa para o próximo período, perde, compensa com um extra, cobra, ou outra decisão), sempre com justificativa no histórico;
   - **as consequências saem da decisão**: o que passa adiante entra na previsão do período seguinte; um extra cobrado gera um lançamento a receber no contrato *(nota de 16/12: não há mais lançamento, D-041; o que acontece com o extra cobrado depende da Q-079)*; uma cortesia aparece como bônus na lista do cliente;
   - uma **preferência padrão** pode existir, mas só **pré-preenche** o fechamento.

**Impacto no modelo (feito em 09/12/2026, numa passada só; ver CHANGELOG 1.41):** "Entrega" vira "Entregável"; entram o "Tipo de entregável" e a previsão no item do contrato; a publicação passa a complementar o entregável; a medição passa a usar a previsão; depois, rodada 3 de validação no banco de teste.

---

### D-039 — Gestão de referências visuais e criativas
**Status:** **substituída pela D-040** (10/12/2026, 19h57). Fica só como histórico: nada desta decisão vale para o sistema. Antes: itens 1 a 6 validados (decididos pelo usuário no texto "Nova frente: Gestão inteligente de referências", 10/12/2026, 12h09) e desenho em proposta.

> **Versão 2 (22/12/2026):** Já não valia.

**Contexto (usuário).** A empresa quer referências organizadas de forma que a IA consiga analisá-las: não copiar uma referência, e sim entender o que um conjunto tem em comum (o "DNA"), cruzar com o briefing e gerar algo novo e único para cada cliente. Dois usos:
- **curadoria:** a IA filtra, analisa e apresenta 2 ou 3 direções com justificativa, e o usuário escolhe e ajusta;
- **execução automática (futuro):** entra o briefing, sai uma primeira versão, a partir das referências que mais combinam com o pedido.

No longo prazo, o usuário quer que o sistema produza conteúdo sozinho com base nas boas referências e nos processos (inclui os conteúdos fictícios de portfólio, D-017).

**Decidido pelo usuário:**
1. **Entra no MVP**, numa versão mínima: a execução técnica é simples (um índice das pastas e um serviço de busca); o resto é análise da IA.
2. **Os arquivos ficam no Google Drive** (imagens, PDFs, HTML com seus arquivos, documentos). No sistema fica só o índice de cada pasta.
3. **A unidade inicial é a pasta** (coleção ou moodboard). A referência individual pode vir depois.
4. **Sempre deve ser possível fazer tudo à mão, do zero.** A biblioteca acelera, mas nunca é pré-requisito:
   - as entradas de referência nos Modelos de Tarefa são **opcionais** (para não cair no bloqueio do D-018 com a biblioteca vazia);
   - a tarefa de seleção aceita **links de pastas colados direto**, sem exigir que estejam catalogadas.
5. **Nunca repetir:** cada trabalho é único. Cores, textos e conceitos entregues não se repetem entre clientes.
6. **Dois cenários de uso,** tratados de formas diferentes:
   - **onboarding** (vários projetos do mesmo cliente, I-07): a seleção fica no nível do cliente, como uma direção visual definida uma vez; o primeiro projeto (normalmente a identidade) a consome, e os demais usam a direção e, depois, a identidade;
   - **projeto único** (o cliente já tem identidade): a identidade manda; as referências entram só para formato, layout, estrutura e ritmo, nunca para cor ou tipografia;
   - mais o **uso interno** (marketing da empresa), com o DNA da empresa.

**Proposta do Claude** (detalhe em `REFERENCIAS.md`; nada validado ainda):
- **M-1:** etiquetas no sistema e texto ("o que aproveitar", "o que evitar") no `_GUIA` da pasta, sem duplicar. No sistema, só um resumo de 1 a 2 linhas.
- **M-2:** as três camadas viram o **escopo** da coleção (DNA da empresa, biblioteca, cliente), mais as diretrizes no cadastro do Serviço e a direção na Marca.
- **M-3:** a direção visual mora na **Marca** (o modelo já permite várias marcas por cliente, e a identidade já está na marca).
- **M-4:** "o que foi entregue" vira **Elementos entregues**, um complemento do entregável com paleta, fontes, conceito e frases-chave em campos separados, registrado desde o MVP para permitir a checagem de repetição depois.
- **M-5:** as imagens chegam ao Claude **pelo próprio MCP do sistema** (miniaturas geradas pelo Drive), sem depender do conector do Drive na sessão de execução (§8.4). O conector fica como reserva.
- **M-6:** classificações sugeridas pela IA entram como **Sugestão** (o texto original dizia "Proposta", nome que a D-037 reservou ao comercial).
- Regra de precedência: **identidade > direção > referências**, resolvida pelo sistema em `{{marca.escopo_referencias}}` (P2).
- Novidade pequena no formato de tarefa: **grupo de entradas "pelo menos uma"** (identidade ou direção).

**Conferência com o que já foi validado:**
- **D-018:** as entradas de referência opcionais evitam o bloqueio com a biblioteca vazia (item 4). O grupo "pelo menos uma" mantém o processo linear (D-013).
- **D-019 e §8.4:** a sessão de execução só tem as ferramentas do mHBOS; por isso a M-5.
- **D-032 e D-037:** o Drive é usado pela API do sistema e, se útil, pelo conector do Claude. Nada usa o app para computador.
- **D-024:** a pasta "Referências do cliente" entra no modelo de estrutura de pastas; o registro na marca é um efeito de tarefa.
- **D-038:** a coleção se liga ao Tipo de entregável; os Elementos entregues complementam o Entregável, como a Publicação.
- **P3:** gravar a direção na marca pelo Claude vira Sugestão enquanto a autonomia não for liberada.
- Nenhum conflito encontrado.

**Observação:** o texto do usuário cita o pacote "v1.5". O desenho usa a versão atual (1.43), que já inclui o modelo conceitual v2 e as decisões D-037 e D-038.

**Em aberto:** Q-064 a Q-075.

---

### D-040 — A gestão de referências fica fora do sistema
**Status:** validada · 10/12/2026, 19h57 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. Referências podem voltar como esquema livre, com uma fila por processo (D-074, D-085). Ver D-074, D-085.

**Contexto.** Na discussão da D-039, o desenho cresceu: catálogo de pastas, etiquetas, direção visual na marca, tabela de elementos entregues e ferramentas para o Claude ver as imagens. O teste com o conector do Drive (10/12) mostrou que o Claude não vê imagens por ele, então seria preciso programar uma ferramenta própria. O usuário avaliou que a complexidade e o risco não compensam.

**Decisão:**
1. **Tudo o que era da gestão de referências sai do sistema.** O desenho da D-039 deixa de valer por inteiro, inclusive a direção visual na marca, a tabela de elementos entregues e as regras "nunca repetir" e "a identidade manda" como mecanismos do sistema.
2. **O usuário sempre escolhe as referências de cada trabalho** e as coloca num **lugar pré-definido** (por exemplo, uma pasta específica dentro de uma pasta de assets). O lugar exato será definido depois (Q-076).
3. **No futuro, se fizer sentido, um app totalmente separado** faz a gestão das referências e coloca a escolhida no lugar certo. A ligação com o mHBOS, se houver, será por conector.

**O teste do conector do Drive (10/12), para quando o app separado for pensado:**
- listar os arquivos de uma pasta funciona, mas devolve muitos dados de cada arquivo;
- pedir o conteúdo de uma imagem devolveu um texto vazio;
- o download devolve a imagem codificada em texto (base64), que o Claude só vê depois de convertê-la num arquivo, um passo que exige terminal e que foi excluído da sessão automática.

**Impacto aplicado (versão 1.44):**
- removidos `REFERENCIAS.md`, os esboços em `telas/referencias/` e a página de leitura;
- tiradas as menções da especificação, do glossário, do índice e do mapa de módulos;
- Q-064 a Q-075 encerradas e Q-076 aberta;
- anti-requisito novo na especificação (§15).

O modelo de dados não tinha sido alterado.

---

### D-041 — Fronteira do sistema: o que fica fora
**Status:** validada · 13/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O que ficou fora continua fora do motor; pode ser esquema livre (D-085). Ver D-084, D-085, D-120.

**Contexto.** Em 10/12, o Claude listou as linhas de processo já combinadas e os pontos ainda não conversados, para achar o que faltava tratar. O usuário respondeu ponto a ponto em 13/12.

**O que o sistema é (usuário):** "sistema de gestão, de produção de conteúdo e de orquestração de agentes". Muito do que foi listado não é coisa de sistema de execução: ou fica fora, ou entra na especificação de processos específicos.

**Decisão:**
1. **Financeiro mínimo:** o sistema só controla se cada parcela foi paga ou não, de forma bem simples. Nota fiscal, impostos e contador ficam fora. **Isso substitui o "financeiro completo no MVP" da D-031** (contas a pagar, fluxo de caixa, categorias, custo por projeto e cliente). As consequências no modelo de dados estão nas Q-077 a Q-079.
2. **Contratos:**
   - o sistema **avisa antes do fim da vigência**;
   - **renovação e reajuste são manuais**: o sistema não gerencia nada disso;
   - um contrato contínuo pode ser **pausado** ou **finalizado**, e pronto. Essa é a "saída do cliente" (Q-080).
3. **Fora do sistema:**
   - relatório de resultados para o cliente (se um dia existir, será um programa separado);
   - satisfação, depoimentos e cases de portfólio;
   - regras de publicidade em saúde e autorização de uso de imagem de pacientes (tratadas pelo usuário);
   - operação técnica dos clientes (acessos, domínio, hospedagem). No futuro pode haver um sistema do cliente, separado; no máximo, um conector leva o conteúdo de um para o outro;
   - freelancers.
4. **Pedidos avulsos e novos trabalhos:** o usuário cuida deles com o que já existe (tarefa, entregável extra, proposta). Contexto comercial, fora do sistema: o pacote de social media inclui sempre um asset a mais que o cliente pode usar, e o que passar disso ele compra a preço unitário contratado. Isso já cabe na Previsão de entregáveis e nos extras da D-038, sem nada novo.
5. **Planejamento, revisão e capacidade da empresa:** tratados **por processos** (cada tipo de tarefa tem os seus, com as especificidades dentro deles), e não como funcionalidade do sistema.

**Impacto aplicado (versão 1.45):**
- `ESPECIFICACAO_TECNICA.md`: §14 e §5.1 (antes §18.3) ajustados e anti-requisitos novos em §15;
- `MODULOS.md`: o Financeiro vira "Controle de pagamentos", o módulo Contratos foi ajustado e há uma linha nova de itens fora;
- Q-077 a Q-080 abertas.

O **modelo de dados muda depois das respostas** às Q-077 a Q-080.

**Atualização (13/12/2026, 11h11), respostas do usuário:**
- **Compras da empresa** (contas a pagar) ficam fora do controle.
- **Contas a receber** entram, de forma muito simples: ao registrar um contrato, o usuário adiciona as mensalidades (quantas, quais e o valor de cada uma). Cada uma tem uma **marcação de pago**, uma **data** e um **prazo**. Nada é gerado sozinho (Q-077 e Q-078 respondidas).

---

### D-042 — Testes automáticos nos pontos de ancoragem
**Status:** **validada em 17/12/2026** · usuário ("Sim, mas lembre-se, por padrão eles estão desligados, e para eles acontecerem é necessário que eu configure") · proposta em 16/12/2026 (Q-081 e Q-082 respondidas) · compatibilizada com o pacote. O item 6 (P13) já valia desde 16/12.

> **Versão 2 (22/12/2026):** Continua.

> **Validação (17/12/2026):** os testes são **desligados por padrão**. Um ponto sem `testes` configurados funciona exatamente como antes: só você libera. Nada roda sem você configurar no ponto, e `liberar_sozinho` também começa desligado. As mudanças da lista "O que muda quando for validada" foram aplicadas no pacote 1.50.

**Ideia (usuário):**
1. **Por padrão, o ponto de ancoragem é como hoje:** itens de validação que o usuário confere.
2. **Opção ativável no próprio ponto:** o usuário ativa os testes num ponto e configura ali os **hooks**, no Modelo de Processo, como dados.
   - Exemplos de teste: tamanho máximo de texto, palavras proibidas, campo preenchido.
   - O código só sabe executar os **tipos** de teste. O que testar e com quais valores fica no ponto.
3. **Funciona como um stop hook.** Quando o trecho termina, os hooks rodam antes de tudo:
   - se um hook falha, as tarefas que **ele abrange** voltam com o motivo, e quem as executa corrige (o Claude, se a tarefa for de IA);
   - se todos passam, o ponto segue para os itens manuais, se houver.
4. **Tudo é configurado no ponto** (Q-082): o que cada hook abrange, quantas vezes o loop roda, o que acontece quando as tentativas acabam e se o ponto pode ser liberado pelo sistema.
5. **Q-081, sim:** um ponto **sem itens manuais**, com todos os hooks aprovados, pode ser liberado pelo sistema, se estiver configurado assim.
6. **Princípio (P13):** os processos precisam ser flexíveis e ter autonomia. O comportamento do processo é configuração do processo, e não do backend.

**Compatibilização com o que já foi validado:**

| Decisão | Ponto de contato | Como fica |
|---|---|---|
| **Q-016** (só o usuário libera) | Liberação pelo sistema | Exceção estreita: só o **sistema**, só num ponto **sem nenhum item manual**, só com `liberar_sozinho` ligado e só com todos os hooks aprovados. O Claude e o cliente continuam sem poder liberar. |
| **D-034** (a resposta do cliente nunca libera sozinha) | Item com origem `cliente` | Conta como item manual. Um ponto com item do cliente **nunca** é liberado pelo sistema. |
| **D-013, item 4, e §7 item 5** (só o usuário reprova e escolhe o que refazer) | Reabertura pelo hook | A falha de um hook **não é uma reprovação**: o trecho só conta como terminado quando os hooks passam. O contador `tentativas` do ponto continua contando só as reprovações do usuário; os hooks têm contador próprio. |
| **D-013, item 2** (um só conceito de ponto) | Ponto com testes | Mantido. Os testes são uma parte opcional do ponto, e não um tipo novo. |
| **D-013, item 3** (o ponto cobre o trecho) | Abrangência do hook | Um hook só pode abranger tarefas **do próprio trecho**. As anteriores já foram aprovadas noutro ponto. |
| **D-013, item 7** ("refazer só as escolhidas") | Dados encadeados | Se o hook reabre `t2` e `t3` usa a saída de `t2`, `t3` fica com dado velho. **Regra:** ao salvar o Modelo, o sistema avisa quando uma tarefa do trecho usa a saída de uma tarefa reaberta pelo hook e não está no hook. Quem decide incluir ou não é o usuário (P13). |
| **D-020 e §8.2** (o Claude para no ponto) | Loop na mesma sessão | O Claude para no ponto só quando o ponto espera o usuário. Se o hook reabre uma tarefa de IA, ela volta à fila e o Claude segue na mesma sessão. Se o sistema libera o ponto, o trecho seguinte fica pronto e o Claude continua. |
| **D-020 e D-023** (a retomada depois do ponto é disparada pela aprovação do usuário) | Liberação pelo sistema | A retomada vem do evento `ponto_aprovado`, que o canal já entrega (D-023). Sem sessão aberta, o aviso vai pelo Telegram. |
| **D-027** (estados do ponto validados) | Estado novo | Entra o estado `parado`, para quando as tentativas acabam com `ao_esgotar = parar`. Os outros estados continuam. |
| **D-025** (configuração nas Configurações) | Onde fica a configuração | Fica **no ponto**, e não nas Configurações. O backend guarda só o catálogo de tipos de teste. |
| **D-031 e D-041** (parcela com gatilho "na aprovação do ponto X") | Liberação pelo sistema | Sem conflito novo: a liberação pelo sistema também gera `ponto_aprovado`. *(17/12: a parcela não tem mais gatilho; vence por data ou depois de uma medição, D-043.)* |
| **D-009** (regra é do sistema) e **D-016** (critérios de qualidade) | — | Encaixam: os testes são a parte dos critérios que dá para escrever como regra. |

**Regras de consistência** (validadas ao salvar o Modelo):
- `liberar_sozinho` só vale se o ponto não tiver itens manuais.
- `abrange` só aceita tarefas do trecho do ponto.
- `alvo` precisa ser uma saída de uma tarefa que o hook abrange.
- `teste` precisa existir no catálogo de tipos.
- Aviso (não bloqueia) para tarefas que usam a saída de uma tarefa reaberta e ficaram fora do hook.

**O que muda com a validação** (aplicado em 17/12/2026, pacote 1.50):
- **`MODELO_CONCEITUAL.md` e `modelo_dados.py`:**
  - Ponto: estado `parado` e contador de tentativas por hook;
  - Tarefa: `motivo_reabertura`;
  - coisa nova **Resultado de teste** (ponto, hook, tentativa, passou, motivo, quando), para o histórico e para a evidência de automação;
  - quem liberou pode ser o ator `sistema`;
  - regra R-53 e cenário S6 atualizados.
- **`DECISOES.md`:** estados do ponto na D-027 e nota de exceção na resposta consolidada de 07/12.
- **`GLOSSARIO.md`:** o verbete "Ponto de ancoragem" passa a dizer "liberado pelo usuário ou, se configurado, pelo sistema".
- **`prototipo_validacao`:** estado `parado`; a regra R11 passa a ser "só uma pessoa libera, ou o sistema num ponto só com testes"; e uma pergunta nova de teste para o loop.
- **`ESPECIFICACAO_TECNICA.md`:** as notas marcadas "Proposta (D-042)" viram texto definitivo.

---

### D-043 — Respostas de 17/12/2026: pagamentos, medições e entrada por JSON
**Status:** validada · 17/12/2026 · usuário (respostas às Q-079, Q-080 e Q-083). O item 3c foi proposto pelo Claude e **confirmado pelo usuário na Q-084** (17/12, "Sim").

> **Versão 2 (22/12/2026):** Passa a descrever um esquema livre: Contratos e Medição; as regras de pagamento vão para Recebimentos. Ver D-084, D-120.

**Respostas (usuário):**
1. **Q-079, sim:** o extra cobrado no fechamento vira uma **parcela** que você adiciona no contrato. A parcela guarda o ajuste que a originou (opcional), para o fechamento mostrar o que já foi cobrado.
2. **Entrada por JSON** ("lembre-se também do sisteminha de inputs json que permite os llms me ajudarem a gerir o sistema"): "adicionar à mão" também vale por JSON.
   - Um LLM prepara as mudanças em JSON: o Claude pelo MCP, ou outro LLM, com o JSON colado por você.
   - O sistema valida com as mesmas regras do formulário e cria uma **sugestão** (D-037). Você aprova item a item.
   - As operações do JSON são as mesmas da API e do MCP (D-036: uma função por operação).
   - Vale para qualquer cadastro ou mudança, e não só para parcelas. Já existia para os processos (D-013, "caminho por JSON"); aqui fica geral.
3. **Q-083: a parcela vence por data.** Não há gatilho.
   - a. **Contrato com recorrência:** as parcelas têm datas (as mensalidades).
   - b. **Contrato sem recorrência:** o pagamento segue as **medições**, que acontecem em **datas definidas no registro do contrato** ou **depois de entregas, parciais ou totais**.
   - c. **Como fica no modelo (confirmado na Q-084):** a Medição ganha o tipo `entrega`, além do `periodo` da D-038, com "quando" (`data` ou `apos_entrega`) e os entregáveis que contam (alguns = parcial; todos = total). A parcela pode apontar para a medição. Quando as entregas acontecem, o sistema avisa; você fecha a medição, e o prazo da parcela passa a ser a data do fechamento (você pode mudar).
4. **Q-080, sim:** pausar suspende só a **produção** (a rotina do pacote não cria os previstos até retomar); as parcelas ficam como estão. Finalizar encerra de vez e, se o cliente não tiver outro contrato ativo, ele vira ex-cliente. O aviso de fim de vigência sai 30 dias antes, configurável.
5. **D-042, sim**, com os testes desligados por padrão (ver D-042).

**Compatibilização:**
| Decisão | O que muda |
|---|---|
| D-031 (parcela por "data ou gatilho") | Só data. O caso "na aprovação do layout" vira uma medição depois da entrega do layout. |
| D-038 (Medição = fechamento do período do pacote) | Continua. A medição ganha um segundo tipo, `entrega`, para contratos sem recorrência. O "cobra" do fechamento agora tem destino: a parcela (item 1). |
| D-041 (nada de lançamentos; só parcelas) | Sem conflito: a parcela continua sendo todo o financeiro. |
| Q-078 (nada é gerado sozinho) | Sem conflito: o sistema só **avisa** que uma medição pode ser fechada; quem fecha e cadastra é você (ou um JSON que você aprova). |
| D-037 (sugestão) e D-036 (uma função por operação) | A entrada por JSON usa a sugestão e o mesmo catálogo de operações. |

---

### D-044 — Modelo lógico de dados (fase 1, etapa 2)
**Status:** **validada em 17/12/2026** · proposta de 17/12/2026 · Claude (pedido do usuário: "faça a etapa 2") · validada pelo usuário na Q-085: "Concordo com tudo."

> **Versão 2 (22/12/2026):** Refeita na versão 2 (Modelo lógico).

**O que foi feito:**
- `MODELO_LOGICO.md`, gerado de uma fonte única (`modelo_logico/modelo_logico.py`): cada tabela e cada coluna com o tipo lógico, se é obrigatória, o valor padrão e o que significa, as regras que o banco garante, os únicos, os índices e as regras que ficam no núcleo.
- O gerador confere que nada do modelo conceitual ficou de fora: cada coisa virou uma tabela, cada campo virou coluna (ou tabela de ligação) e cada ligação virou chave estrangeira.
- **Independente de banco (D-036):** o mesmo gerador escreve o esquema do D1 (SQLite) e o de um Postgres. Os dois foram carregados sem erro: o SQLite no banco de teste e o Postgres num Postgres 16 de verdade.
- **Prova:** o banco de teste do protótipo passou a ser gerado do modelo lógico. As 24 perguntas e as 17 regras passaram (41 de 41), cada regra barrada pelo motivo certo; 21 das 24 perguntas usam índice nas tabelas grandes, e as 3 que leem a tabela inteira são painéis gerais, explicados no §7.

**Decisões (L-01 a L-22, detalhadas no `MODELO_LOGICO.md` §3).** As que você sente no uso:
- **L-06 (edições que se cruzam):** se a mesma ficha mudou enquanto você editava (você no celular e no computador, o sistema recalculando um prazo, o Claude aplicando uma sugestão que você aprovou), a gravação não passa por cima: a tela avisa "isto mudou enquanto você editava", mostra as duas versões e você escolhe qual fica, sem perder o que digitou. Pelo MCP, o Claude recebe o mesmo aviso e relê antes de refazer. Nas tarefas isso não acontece: o processo define quem faz cada uma (você ou o Claude; padrão no Modelo, editável). Mecanismo: versão do registro.
- **L-08 (excluir algo com coisas ligadas):** excluir nunca apaga de verdade, e o banco nunca exclui em cascata. Com coisas ligadas ainda ativas, a exclusão é bloqueada com aviso do que falta (ex.: "Clínica X tem 1 contrato vigente e 1 processo em andamento. Finalize-os antes."). As partes que compõem o registro saem juntas (ex.: excluir uma proposta em rascunho leva os itens e as parcelas dela).
- **L-15 (listas):** estados e tipos que o sistema usa para decidir o que fazer ficam fixos (ex.: contrato vigente ou finalizado; medição por período ou por entrega). Etiquetas, motivos de extra, redes sociais e origens do lead são listas que você edita nas Configurações.
- **L-16:** dispensar processo ou tarefa pede motivo (regra da D-037; faltava a coluna).
- **L-22:** o valor do item comercial é o total da linha; a quantidade é informativa.

As outras 17 são técnicas e não mudam o que você vê: nomes, tipos, dinheiro em centavos, horário em UTC mostrado no horário de São Paulo, colunas padrão, exclusão lógica, "um ou outro" como regra da tabela (A-8), agendamento e origem do processo em colunas (A-4), ocorrência em tabela própria, JSON ou tabela, apontar para qualquer registro, índices, segredos só em resumo, nomes dos estados da sugestão, recorrência no padrão do Google Agenda, momento = data de criação.

**Validação (17/12/2026):** cada decisão que muda o uso foi explicada com exemplo antes (L-06, L-08, L-15); o usuário respondeu "Concordo com tudo." A L-22 já tinha sido aprovada ("concordo com o número 3"). As 17 técnicas foram validadas em bloco. **Mudou na validação:** a L-06 deixou de ser "a segunda gravação é recusada e a tela recarrega" e passou a ser o aviso com as duas versões, sem perder o que foi digitado.

**O que mudou no modelo conceitual por causa da etapa 2:** processo aplicado e tarefa ganharam o motivo da dispensa (a D-037 exige); a regra de lembrete ganhou um nome; os estados da sugestão ficaram no masculino, como na especificação §6.

**O que fica para a etapa 3 (modelo físico):** o esquema Drizzle no adaptador `d1`, as migrações (drizzle-kit + Wrangler), os índices parciais e as colunas geradas, e a medida real das consultas-chave no D1.

**Nota (17/12/2026, Q-088):** por direção do usuário ("só existe uma versão atual"), a tabela `versao_processo_sequencia` passou a apontar para o Modelo de Tarefa (`modelo_tarefa_id`), que entra sempre na versão atual; as versões ficam como histórico (D-047, C-89).

**Nota (17/12/2026, etapa 3):** as 3 perguntas que liam a tabela inteira (P04, P09, P21) foram reescritas na medida do modelo físico e agora usam índice; o modelo lógico ganhou 4 índices da medida (em proposta, D-045).

---

### D-045 — Modelo físico de dados (fase 1, etapa 3)
**Status:** **validada em 17/12/2026** (Q-086), exceto a taxa do funil · proposta de 17/12/2026 · Claude (pedido do usuário: "Pode começar", depois da validação da etapa 2).

> **Versão 2 (22/12/2026):** Refeita na versão 2 (Modelo físico).

**Validação (17/12/2026, Q-086):** as 13 decisões técnicas, F-01 a F-13 ("Faz sentido, eu aceito"); a página do cliente e as listas de histórico mostram o aberto e o recente, e o resto vem por páginas ("pode ser o item 2 assim"). **Não validada:** a taxa de fechamento do funil pelos últimos 90 dias. O usuário trocou por um fechamento mensal de indicadores, que vale para toda a parte de dados e indicadores (D-046).

**O que foi feito** (detalhes e números no `MODELO_FISICO.md`, gerado das próprias medidas):
- **Esquema Drizzle gerado do modelo lógico** (`modelo_fisico/gerar_drizzle.py` → `schema.ts`), com tabelas, tipos, chaves estrangeiras, regras CHECK com nome, únicos parciais e índices. Compila em TypeScript estrito.
- **Migração do D1** gerada pelo drizzle-kit e aplicada pelo Wrangler num D1 local (o mesmo motor da Cloudflare). O banco criado é **igual ao modelo lógico**, conferido coluna por coluna, índice por índice e regra por regra.
- **As 24 perguntas e as 17 regras do protótipo rodaram no D1**: 41 de 41, com respostas iguais às do SQLite.
- **Mudança com dados:** recriar a tabela `contato` (a mais ligada) com dados falha com o SQL puro do drizzle-kit; com o ajuste (`defer_foreign_keys`), passa, e a proteção das ligações continua.
- **Medida com três anos de histórico** (151 mil registros fictícios): as consultas do dia a dia leem o mesmo número de linhas com um mês ou com três anos. Um dia de uso estimado gasta 1,6% das leituras e 2,7% das escritas do plano gratuito (D-003 confirmada).

**Achados da medida** (corrigidos; `COMPATIBILIZACAO.md`, etapa 3):
- O D1 aceita no máximo **5 SELECTs ligados por UNION** numa consulta (o SQLite comum aceita 500): a pergunta P14 falhou. Telas com muitas partes fazem várias consultas num lote.
- A primeira medida deu **15,8% do gratuito por dia**: 9 perguntas liam o histórico inteiro quando só precisavam do que está aberto ou do período atual. Foram reescritas com regras simples (período como intervalo, estados pelo nome, linha do tempo a partir do registro, janela de tempo para o que se acumula, ordem fixa) e ganharam índices. Caiu para 1,6%.
- As estatísticas do `PRAGMA optimize` (que a Cloudflare recomenda) **pioraram** duas consultas (de 83 para 68 mil linhas lidas). As consultas-chave passaram a ser medidas com e sem elas.

**Decisões (F-01 a F-13, detalhadas no `MODELO_FISICO.md` §2).** Nenhuma muda o que você vê, e duas têm consequência nas telas (Q-086):
- **Funil:** a taxa de fechamento conta os últimos 90 dias, e o período fica nas Configurações.
- **Página do cliente e listas de histórico:** mostram o que está aberto e o recente; o resto vem por páginas.
As técnicas: esquema gerado (ninguém edita à mão); versões fixas (Drizzle 0.45.4 estável; o 1.0 ainda é candidato); fluxo das migrações (gerar, ajustar, ler, aplicar local, staging, produção; nunca `push`); nomes iguais no código; tipos no código; regras com nome; índices parciais para o que está aberto; até 5 partes por UNION; regras para escrever consultas; ajuste das migrações que recriam tabela; teto de linhas lidas por consulta (vira teste na fase 3); dados de exemplo e volume; o físico é só do D1.

**Mudou no modelo lógico:** 4 índices vindos da medida: `oportunidade(situacao, fechada_em)`, `entregavel(dono_id, entregue_em)`, `entregavel(situacao)` só dos abertos, e os de `parcela` só para parcelas de contrato (com um novo, `parcela(paga, paga_em)`). O formato do modelo lógico passou a aceitar índice parcial.

**Mudou no protótipo:** as perguntas P04, P09, P11, P12, P14, P19, P21, P23, P24 e P26 foram reescritas como o núcleo deve escrever. Cada uma tem uma nota explicando por quê.

**Fica para depois:** os bancos de verdade e o CI (fase 0); os tipos de cada JSON (fase 2); os testes de contrato dos repositórios e o teto de linhas como teste (fase 3); o Drizzle 1.0, quando sair estável.

---

### D-046 — Fechamento mensal de indicadores (Data e Analytics)
**Status:** **validada em 17/12/2026** (Q-087) · direção e respostas do usuário; a lista de indicadores foi delegada ao Claude ("aí você pode definir") e está abaixo.

> **Versão 2 (22/12/2026):** Passa a descrever um esquema livre: Metas e indicadores; o fechamento vira processo com função. Ver D-115.

**O que o usuário disse** (resposta à Q-086, item 1, sobre a taxa de fechamento do funil): não só para o funil, mas para tudo o que é dado e indicador, deve haver um **fechamento mensal**. Os números do fechamento ficam guardados **numa tabela à parte, pequena e simples**, só com os dados estratégicos, "para não ter que ser feita consultas complexas toda vez".

**O que isso muda:**
- Substitui a proposta da taxa de fechamento pelos últimos 90 dias (D-045, consequência 1).
- Os números de meses passados (taxa de fechamento, valor ganho, recebido no mês, entregas no prazo…) são **lidos da tabela do fechamento**, não calculados de novo sobre todo o histórico.
- O mês em andamento, ainda sem fechamento, é calculado na hora, só com os dados do mês (consulta pequena, pelos índices da D-045).

**Desenho** (entrou no modelo depois da Q-087):
- Uma tabela só, `indicador_mensal`: o mês, o indicador, um recorte opcional (um funil, um serviço, um cliente) e o valor. Uma linha por número.
- Indicador novo não muda o banco: é uma linha a mais. O cálculo de cada indicador fica no código (uma função por indicador, D-036); quais estão ligados fica nas Configurações (D-025).

**Respostas do usuário (Q-087, 17/12/2026):**
1. **Data de fechamento:** há uma data, que pode ser o dia 1º. O sistema fecha sozinho, nessa data, o mês anterior. O dia fica nas Configurações (`dia_fechamento`, padrão 1).
2. **Medição e financeiro são separados:** "talvez eu terminei um produto dia 31 do mês anterior, mas no dia 1º ele ainda não está, eu ainda não recebi. Então ele é fechado a partir do momento em que ele é recebido". Por isso, **produção conta pela data da entrega** e **financeiro pela data em que o dinheiro chegou**. O atraso de pagamento fica à vista num indicador próprio (`em_atraso_centavos`), sem refazer meses.
3. **Indicadores:** "aí você pode definir… não é para ser um negócio muito estupendo". Lista definida pelo Claude, abaixo.
4. **Personalização:** se um dia precisar de outras análises, o usuário pode usar uma ferramenta externa (por exemplo, o Fabric) sobre os dados. **Cuidado registrado:** as consultas da ferramenta externa contam no mesmo limite diário do D1; no plano gratuito, passar do limite para o sistema até as 21h. Então a ferramenta externa lê a tabela `indicador_mensal` ou uma cópia exportada do banco, nunca consultas pesadas no banco em uso. Como conectar (API da Cloudflare ou exportação) se confere quando for usar.

**Os 13 indicadores** (definição de cada conta em `prototipo_validacao/indicadores.py`; no sistema, uma função do núcleo por indicador):

| Grupo | Indicador | O que conta | Recorte além do total |
|---|---|---|---|
| Comercial | `leads_novos` | Contatos externos cadastrados no mês | — |
| Comercial | `propostas_enviadas` | Propostas (cada versão) enviadas no mês | — |
| Comercial | `negociacoes_ganhas`, `negociacoes_perdidas` | Negociações fechadas no mês (a taxa de fechamento sai das duas) | funil |
| Comercial | `valor_ganho_centavos` | Valor estimado das negociações ganhas no mês | funil |
| Financeiro | `recebido_centavos` | Parcelas de contrato pagas no mês, pela data do pagamento | cliente |
| Financeiro | `em_atraso_centavos` | Parcelas vencidas e não pagas no dia do fechamento | cliente |
| Produção | `entregues`, `entregues_no_prazo` | Entregáveis entregues no mês, pela data da entrega, e os que saíram até a data prevista | serviço |
| Produção | `extras` | Extras (fora do pacote) entregues no mês | cliente |
| Produção | `tarefas_concluidas_voce`, `tarefas_concluidas_claude` | Tarefas concluídas no mês, por quem fez | — |
| Produção | `falhas_claude` | Execuções do Claude que falharam no mês | — |

**Como funciona:**
- **Fechamento:** na data configurada, às 03h, o sistema calcula os indicadores ligados do mês anterior e grava tudo num lote só, com o histórico. Se o mês já tem números, não faz nada.
- **Refazer um mês:** ação sua, para quando um registro do mês foi feito com atraso. Os números antigos são excluídos (exclusão lógica, ficam no histórico) e os novos gravados no mesmo lote.
- **Mês em andamento:** as mesmas contas, calculadas na hora, só com o mês.
- **Ligar e desligar indicadores:** nas Configurações (`indicadores_ligados`). Indicador novo é uma função nova no núcleo e uma linha a mais na tabela, sem mudar o banco.
- **Tabela:** `indicador_mensal` (modelo lógico e físico): mês, indicador, recorte (total, funil, serviço ou cliente), o nome do recorte no dia do fechamento e o valor (quantidade ou centavos). Dezenas de linhas por mês.

**Provado no protótipo e no D1:** novembro e dezembro de 2026 fechados no banco de teste (P28); o mês em andamento calculado na hora (P29); a taxa do funil lida dos meses fechados (P04); a regra "um número por indicador e mês" barrada pelo banco (R20). Medido com três anos de histórico: `MODELO_FISICO.md` §5.

---

### D-047 — Contratos (fase 2)
**Status:** proposta em 17/12/2026 · Claude (pedido do usuário: "pode", depois da bateria de testes; etapa 2: "Sim, por favor"). As 4 etapas feitas (a 3 e a 4 em 21/12/2026). A revisão é na porta da fase 2, numa página em português simples (METODO_IMPLEMENTACAO.md, fase 2).

> **Versão 2 (22/12/2026):** Refeita na versão 2 (Contratos dos formatos).

**O que é.** O formato exato de tudo o que entra e sai do sistema: cada tabela, cada coluna JSON, cada aviso do canal e, nas próximas etapas, cada operação da API e do MCP. Todas as portas usam o mesmo contrato; o que não bate é barrado com o motivo, em português, antes de chegar ao banco. Detalhes, decisões CT-01 a CT-13 e a tabela dos formatos: `CONTRATOS.md`. Pesquisa: `benchmarks/BM-F2_CONTRATOS.md`.

**Etapa 1 (17/12/2026):**
- **69 esquemas de tabela e os tipos básicos, gerados do modelo lógico** (`contratos/gerar_entidades.py`), sem depender do Drizzle (D-036).
- **30 dos 41 formatos JSON desenhados**, com objeto fechado onde as chaves são conhecidas (uma chave digitada errado é barrada). Os 11 de Processo e Tarefa ficam para a etapa 2.
- **Os 9 avisos do canal**, cada um com os seus dados: só ids, datas, números e sim/não (D-023).
- **Prova:** todos os 1287 registros do protótipo passam; exemplos errados de propósito são barrados; exemplos bons dos formatos sem dado no protótipo são aceitos; todo esquema vira JSON Schema (`CONTRATOS.md` §6).

**Achados no protótipo** (corrigidos; COMPATIBILIZACAO.md C-79 a C-82): datas e horas sem o `Z`; formatos JSON informais; um id com acento; dinheiro em reais dentro de uma operação.

**Pesquisa (BM-F2):** o caminho atual da Cloudflare para o servidor MCP é o `createMcpHandler`, sem sessão, com o SDK do MCP versão 2. Isso responde o item (c) da Q-008. A especificação (§3) foi atualizada.

**Etapa 2 (17/12/2026): Processos e Tarefas** (`CONTRATOS.md` §5b, decisões CT-14 a CT-26):
- **Os 11 formatos** de Modelo de Tarefa (entradas, saídas, passos, critérios, efeitos), Modelo de Processo (parâmetros, sequência, agendamento) e Processo Aplicado (cópia congelada, valor do ajuste, acompanhamento dos testes).
- **Referências `{{origem.caminho}}`** com regras claras: só de tarefa anterior, de parâmetro ou de fonte de dados; os tipos têm de combinar.
- **Conferência das ligações em duas camadas:** a sequência sozinha (no esquema) e com os outros registros (funções puras em `conferir_processo.ts`, sem banco). Erro barra; aviso só mostra.
- **Efeitos são operações do catálogo**, e cada um diz se roda ao concluir a tarefa ou depois do ponto (a agenda só cria os posts depois da sua aprovação).
- **Prova:** os 24 Modelos de Tarefa, os 9 Modelos de Processo e os 37 processos aplicados do protótipo passam; 33 ligações erradas de propósito são barradas, cada uma pelo motivo certo.
- **Achado:** a Biblioteca do protótipo estava vazia por dentro (tarefas sem entradas, saídas e passos; processos sem ligações). Foi escrita no formato novo (C-84).
- **Q-088 respondida (17/12/2026):** "Não existe versão 2 de um processo de template. Existe a versão atual. Pode salvar histórico, se quiser, mas só existe uma versão atual." E: "alterações nos processos de template não influenciam no que já está rodando." **Aplicado:** a sequência de um Modelo de Processo aponta para o Modelo de Tarefa, que entra sempre na versão atual; as versões anteriores ficam como histórico (D-027); a cópia congelada guarda a versão de cada tarefa usada na aplicação; salvar um Modelo de Tarefa confere os Modelos de Processo que o usam e barra a mudança que quebraria uma ligação (CT-15, CT-20). **Mudou no modelo lógico (validado na D-044):** a tabela `versao_processo_sequencia` aponta para `modelo_tarefa` (`modelo_tarefa_id`), e não mais para uma versão (C-89).

**Etapa 3 (21/12/2026): o catálogo de operações** (`CONTRATOS.md` §7, decisões CT-32 a CT-39). Pedido do usuário: seguir para o próximo passo do pacote, trabalhando com autonomia ("faça suas próprias revisões e validações, e me dê revisões mais abrangentes").
- **Um catálogo só** para a tela, a API, o MCP, o JSON colado e os efeitos de tarefa: 65 operações com nome (escritas à mão) e as de cadastro de 41 cadastros, montadas do esquema de cada tabela (`criar_`, `alterar_`, `excluir_`). Cada operação diz o que recebe, o que devolve, quem pode chamar, o que o agente faz com ela e os erros.
- **O agente propõe, você aprova** (P3, P17): pelo MCP, ele faz direto só a fila, o preparo dos pontos, a proposta em rascunho, a data dos entregáveis, notas, links e perguntas; o resto que grava vira sugestão; aprovar pontos, decidir sugestões, configurações, acessos, pagamentos, estado de contrato, medição e dispensa são só seus.
- **Efeitos:** só as operações marcadas; as de dinheiro e as que rodam sozinhas só depois do ponto; a tarefa refeita não repete o efeito (a chave vai no histórico, sem tabela nova).
- **Erros** com código e mensagem em português: edição cruzada (L-06), exclusão bloqueada com a lista do que está aberto (L-08) e regra do banco com nome e frase (F-06), conferida com erros de verdade do banco criado pela migração.
- **Prova:** todas as operações que o protótipo usa têm contrato; 33 chamadas erradas são barradas pelo motivo certo e 12 certas, aceitas; 5 erros de verdade do banco viram a frase da regra. **Achado:** uma sugestão pendente do protótipo pedia uma nota sem dono; na 1.70, com o aval do usuário, o item saiu dos dados de teste, porque repetia a nota que já está na ficha da Dra. Ana (C-102).

**Etapa 4 (21/12/2026): as portas e a página de revisão** (`CONTRATOS.md` §8, decisões CT-40 a CT-43). Pedido do usuário: "Tá, pode começar", no mesmo jeito de trabalhar da etapa 3.
- **A API** sai do catálogo: uma rota por operação que você chama, num documento OpenAPI 3.1 (`contratos/portas/openapi.json`), com a chave de repetição em toda chamada que grava e um código HTTP para cada erro. Duas leituras genéricas servem às telas de cadastro (sem as credenciais de acesso).
- **O MCP:** uma ferramenta por operação com nome que o agente pode chamar, e os cadastros por duas ferramentas de apoio, para a lista não dobrar de tamanho. As operações que o agente não faz não viram ferramenta.
- **O canal:** servidor local de mão única; só os 4 avisos que pedem trabalho do agente o acordam, com uma frase fixa e sem texto de cliente.
- **A página de revisão** (`visualizacao/revisao_fase2.html`) explica a fase 2 em português simples, com exemplos e a lista das operações.
- **Prova:** os três documentos saem do catálogo e passam nas conferências; o OpenAPI passa num validador independente; as operações das sugestões do protótipo passam nos esquemas publicados (teste 3.10).
- **Achados:** a leitura dos avisos usava dois formatos de cursor (C-109); a tela não tinha como ler os cadastros (C-110); o canal não funciona no modo sem tela do Claude Code, o que importa para a Q-090 (C-112); o JSON Schema publicado não leva as regras de dois campos (C-113, CT-43).

**Complemento (21/12/2026, versão 1.72):** na conversa de revisão, o usuário decidiu os dois caminhos para acordar o agente, Claude Code ou Codex, pelo botão "ferramenta preferida" (D-057, CT-44). **Complemento (21/12/2026, versão 1.73):** sobre a análise de acoplamento, o usuário decidiu que nada no núcleo é sob medida e que o agente e os avisos são listas que ele edita (D-058, CT-45).

**Próximo passo:** a porta da fase 2. O usuário revisa a página e diz se aprova. Depois, a fase 0.

---

## Bloco H — Arquitetura do harness (18/12/2026)

> **Origem deste bloco.** Em 18/12/2026, numa conversa longa, o usuário fechou "como o sistema funciona por dentro": o sistema é o **harness** (guarda memória, tarefas e dados) e o agente trabalha ao lado dele. O Claude escreveu um documento de trabalho e depois reescreveu as ideias em 21 itens curtos; o usuário validou item a item, com correções. As decisões D-048 a D-054 registram o resultado, com as frases dele. O documento completo, com exemplos, é o `ARQUITETURA_HARNESS.md`.

### D-048 — O sistema é o harness: tudo é processo, tudo é estado, decisão só no ponto
**Status:** validada · 18/12/2026 · usuário (itens 1 a 4, 7, 8, 15 e 18 da conversa de 18/12)

> **Versão 2 (22/12/2026):** Muda em parte. Sai o item 3, a camada rasa (D-069, D-070). Os outros ficam. Ver D-061, D-067, D-069, D-070, D-072, D-073, D-101.

**Contexto (usuário).** "O meu problema hoje não é executar, é orquestrar. São muitas tarefas, muitas coisas diferentes, nada conversa com nada." O sistema "não é agente, ele é para gerenciar a memória, para gerenciar tarefas, para gerenciar dados. Então ele é o harness". O agente trabalha "do lado dele". O objetivo não é autonomia total: "eu sempre estarei tomando decisões e guiando o trabalho, mas o trabalho vai ser sempre realizado por modelos".

**Decisão (validada):**
1. **Tudo é processo.** Trabalho de cliente, rotina diária, planejamento, estratégia e tarefa avulsa são processos com tarefas e pontos de ancoragem. Confirma e amplia a D-017. Frase do usuário: "tudo seja processo e que todas as decisões sejam baseadas no ponto de ancoragem".
2. **Toda tarefa é atribuída a você ou ao agente.** É o modo da tarefa (D-029): `manual` = você; `ia` = o agente. O que é regra (liberar, lembrar, montar listas, aplicar efeitos) não é tarefa: é o sistema (D-009).
3. **Processos que organizam processos existem, numa camada rasa.** Um processo pode criar, ordenar ou acompanhar outros (efeito `aplicar_processo`, D-024, e ligações entre processos, D-049), com no máximo dois níveis: o trabalho e quem organiza o trabalho. Um processo que organiza não organiza outro processo que organiza. Usuário: "Processos que organizam processos. Concordo."
4. **Decisão só no ponto de ancoragem.** Nenhuma decisão sua acontece no meio de uma tarefa. "Caso deva existir uma decisão no meio de uma etapa, então essa etapa deve ser 2 etapas e no meio, entre as duas, ter o ponto de ancoragem." É uma regra de autoria dos Modelos, como a de dividir tarefa mista (D-029).
5. **O banco é a memória.** O que o sistema sabe fica em registros, e não na conversa com o modelo. Cada tarefa lê do banco o que precisa e grava lá o que produz (D-020, D-029; nota de skills de 18/12).
6. **Cada coisa tem um estado de uma lista fechada,** e as listas de trabalho saem de consultas por estado. São os estados validados na D-027 (mais `dispensada`, D-037, e `parado`, D-042); nenhum estado novo foi criado (ver D-054 sobre falhas).
7. **O agente tem dois papéis:** executar as tarefas atribuídas a ele e **cuidar dos pontos de ancoragem pendentes**, para que nenhum fique esquecido (D-053). Usuário: "O agente tem a função de realizar as tarefas, etapas que são atribuídas a ele... E ele tem a função de organizar os pontos de ancoragem."
8. **Decisão vira registro.** Tudo o que você decide (num ponto, no Scrum ou numa reunião) volta ao banco e muda o estado dos itens. O caminho é o que já existe: a liberação do ponto, ou a sugestão aprovada (D-010, D-037).

**Compatibilização:**
| Decisão | Como fica |
|---|---|
| D-013 (sem concorrência) | Mantida **dentro** de um processo. Processos diferentes já rodam ao mesmo tempo; a D-049 só dá nome às ligações entre eles. |
| D-017 (tudo é processo) | Confirmada; ganha a camada rasa e o trabalho estratégico (D-050). |
| D-029 (modo por tarefa) | É o "atribuída a você ou ao agente". Nada muda no modelo. |
| D-009 (regra é do sistema) | Mantida, com a D-050: a fila também tem itens que vêm do julgamento do modelo, aprovados por você. |

---

### D-049 — Quatro tipos de gatilho e ligações entre processos no padrão do MS Project
**Status:** validada · 18/12/2026 · usuário (item 6, com correção)

> **Versão 2.2 (29/12/2026):** o bloco ganha mais uma origem, o centralizador, e os blocos não se chamam (D-138, D-139).

> **Versão 2 (22/12/2026):** Muda em parte. As ligações vão para o fluxo; os quatro tipos e a folga continuam (D-067, D-100). Ver D-067, D-068, D-099, D-100.

**Contexto.** O Claude listou quatro tipos de gatilho: horário (cron), manual, fim de outro processo e mudança nos dados. O usuário corrigiu: "Esse fim de processo não é só fim de processo, então ele segue aquele padrão igual do Microsoft Project... Então tem início, fim." Na conversa ele já tinha dito: "processos que são iniciados através de após a finalização desse processo" e "se naquela planilha surgiu um novo cliente, então entra um processo".

**Decisão (validada):**
1. **Um processo começa de quatro formas:**
   - **horário:** a rotina, pelos Cron Triggers (D-017, I-38);
   - **manual:** você, ou uma sugestão aprovada;
   - **ligação com outro processo:** item 2;
   - **mudança nos dados:** o gatilho por evento (D-024), por exemplo um contato novo ou uma proposta aceita.
2. **Ligação entre processos**, como no MS Project, sempre com **folga em dias** (positiva ou negativa; padrão 0):
   - **término → início (TI):** B começa quando A termina. Ex.: identidade visual concluída, +2 dias, começa a papelaria digital.
   - **início → início (II):** B começa quando A começa. Ex.: o onboarding começa e, no mesmo dia, começa "Preparar pastas e acessos internos".
   - **término → término (TT):** B só termina quando A termina. Ex.: o fechamento da medição do mês só termina quando a produção do mês termina.
   - **início → término (IT):** B só termina depois que A começa. Ex.: "Encerrar pacote antigo" só termina depois que "Pacote novo" começa.
3. **Como fica no sistema (desenho do Claude, dentro do que foi validado):**
   - a ligação é declarada no **Modelo de Processo** (os processos ligados, com tipo e folga) e também pode ser feita à mão entre dois processos aplicados (por ajuste ou sugestão);
   - ao aplicar o processo A, o sistema cria os processos ligados no estado `planejado`, com a ligação gravada; **TI e II** dizem quando cada um começa; **TT e IT** seguram a última tarefa de B (fica `bloqueada`) até a condição se cumprir;
   - a ligação conta na camada rasa (D-048, item 3): um processo criado por ligação não cria outro por ligação além de dois níveis;
   - "terminar" é o processo ficar `concluido` (D-054: um processo não termina com erro).
4. **Eventos novos do sistema**, para os gatilhos e as ligações: `processo_iniciado`, `processo_concluido`, `registro_criado` e `registro_alterado` (com a coisa e o id). O "fim com erro" que estava na conversa não existe: o erro é da tarefa (D-054), e uma falha pode disparar um processo pelo evento `tarefa_falhou`.

**Compatibilização:**
| Decisão | Como fica |
|---|---|
| D-024 (gatilho por evento; efeito de tarefa) | Continuam. O efeito `aplicar_processo` serve ao processo que cria processos **para cada** item (a agenda do mês cria os posts). A ligação serve à dependência entre dois processos certos. |
| D-033 (agendamento) | A ligação passa a ser mais uma origem da âncora (`ligacao`): a data de início ou de entrega de B vem de A, mais a folga. |
| D-013 (sem concorrência) | II deixa dois processos andando juntos. Isso já era permitido entre processos; a regra vale dentro de um processo. |

---

### D-050 — Fila em duas origens e trabalho estratégico como processo
**Status:** validada · 18/12/2026 · usuário (itens 9, 11 a 14 e 17, com correções)

> **Versão 2.2 (29/12/2026):** a fila põe o que é para alguém de fora primeiro, e usa a folga do item (D-143).

> **Versão 2 (22/12/2026):** Muda em parte. Continua; o setor estratégico só faz o que foi configurado (D-071). Ver D-070, D-071, D-121.

> **Complemento (18/12/2026, D-053):** o Scrum diário é a revisão do dia, preparada pela rotina na nuvem das 7h; os pontos também são vistos na hora, a qualquer momento e por uma varredura sem modelo. Os processos de oportunidade e de retrospectiva não têm rotina própria: rodam dentro das rotinas das 7h e das 19h.

**Contexto.** O Claude escreveu "fila sem modelo: o harness monta a fila só por regra". O usuário corrigiu: "pode existir itens de fila criados automaticamente e pode existir itens de fila criados a partir do modelo, ou seja, itens de fila que são mais estratégicos, eles devem vir do modelo... não é tudo que dá para colocar em back-end. Eu quero aproveitar também a parte de inteligência, a parte estratégica do modelo, eu não quero que o modelo seja apenas executor, eu quero que ele seja um planejador também." Sobre o planejamento: "podem existir processos para fazer isso... ativados por gatilhos específicos ou por cron. E nem sempre o processo precisa retornar em um super plano mirabolante, mas ele precisa olhar para o negócio como um todo e se achar uma oportunidade, converter aquela oportunidade em algo interessante."

**Decisão (validada):**
1. **A fila tem duas origens:**
   - **por regra:** o que fica pronto pelas regras do banco (liberação, rotina, gatilho, ligação), ordenado por regra: o externo rígido primeiro (D-033), depois prazo, prioridade e quem está esperando há mais tempo;
   - **pelo modelo:** itens estratégicos propostos pelo agente (um processo novo, uma tarefa avulsa, uma prioridade). **Entram na fila só depois que você aprova no ponto de ancoragem** do processo que os propôs (item 14 da conversa: "concordo"). O caminho é a sugestão (D-037, P14): cada item aprovado é aplicado; o resto fica no histórico.
2. **Estratégia é processo.** O modelo planeja dentro de **processos de oportunidade**, disparados por horário ou por gatilho. Eles olham o negócio como um todo (a partir de consultas que o sistema monta) e, se acham uma oportunidade, a transformam em algo concreto para você avaliar. Nem sempre sai um plano grande; às vezes sai nada.
3. **Scrum diário é processo** (item 17): uma rotina diária cujo processo monta, por regra, a lista das suas tarefas, das decisões e dos pontos pendentes, e uma conversa em que você resolve com o modelo, "principalmente por chat". É a reunião assistida (D-010) com horário fixo. As decisões voltam ao banco como na D-048, item 8.
4. **Aprendizado é processo, e mudança de skill passa por você.** Um processo de **retrospectiva** olha execuções, falhas, reprovações e decisões passadas e propõe ajustes nas skills e nos processos. Usuário: "as melhorias nas skills devem passar por mim, por aprovação." A proposta termina num ponto de ancoragem; o que você aprova vira um *commit* na pasta `skills/` (D-032) ou uma nova versão do Modelo (Q-088).
5. **Os três ficam na biblioteca como Modelos de Processo** (exemplos em `MODELO_PROCESSOS_E_TAREFAS.md` §6 e no `ARQUITETURA_HARNESS.md`), e não como funcionalidade do sistema, como pede a D-041 ("planejamento, revisão e capacidade são processos").

**Compatibilização:**
| Decisão | Como fica |
|---|---|
| D-009 e P2 (regra é do sistema) | Continuam. Montar listas, ordenar e lembrar é regra. Achar oportunidade e propor é julgamento, e entra pela sugestão. |
| P3 e Q-016 (propor e aprovar; só você libera) | Mantidos: nada do modelo entra na fila sem a sua aprovação no ponto. |
| D-010 (reunião assistida) | Vira a parte de conversa do Scrum diário e continua servindo a reuniões avulsas. |
| D-032 (Skills no repositório) | Mantida; a mudança de skill passa a ter um caminho próprio, sempre com a sua aprovação. |

---

### D-051 — Contexto, modelo e conferência da saída escolhidos por tarefa
**Status:** validada · 18/12/2026 · usuário (itens 10, 19 e 21, com correção no 10)

> **Versão 2 (22/12/2026):** Muda em parte. Continua; a etapa também declara funções, conexões e parâmetros. Ver D-077, D-094, D-097, D-122.

**Contexto.** O Claude escreveu "contexto mínimo: cada etapa recebe só os registros de que precisa". O usuário corrigiu: "para cada caso eu vou escolher se o modelo recebe apenas o contexto daquela etapa ou se ele recebe um contexto de mais de uma etapa". A nota de skills de 18/12 já tinha o campo CONTEXTO ("continua" ou "novo"). Antes, na conversa: "essa etapa, o modelo tal que vai executar, ele vai carregar contexto das etapas anteriores, ou o contexto que ele vai carregar é simplesmente as informações de banco".

**Decisão (validada):**
1. **Contexto por tarefa.** O Modelo de Tarefa traz um padrão, e cada tarefa num Modelo de Processo pode mudar:
   - **`novo`** (padrão): sessão limpa, que recebe só as entradas resolvidas, as skills e as instruções da tarefa;
   - **`continua`**: segue a sessão da tarefa anterior do mesmo processo, quando a mesma ferramenta faz as duas (mais barato para criação, pela nota de skills);
   - **`incluir`** (opcional, com qualquer um dos dois): a lista de tarefas anteriores cujo resultado e resumo da execução entram também.
   Revisão roda sempre com `novo` (nota de skills, regras gerais).
2. **Modelo por tarefa.** Cada tarefa diz qual modelo a executa, para usar o mais forte só onde vale (item 19). A lista de modelos fica nas Configurações (lista aberta), porque muda com o tempo.
3. **Saída conferida antes de gravar** (item 21). `entregar_resultado` confere a saída contra o formato declarado (tipos, obrigatórias) antes de gravar. Saída fora do formato não é gravada: a execução fica como `falhou`, com o motivo (D-054). Os critérios que dá para escrever como regra continuam nos testes do ponto (D-042).
4. **Registro de execuções com ferramenta, modelo e consumo.** Cada execução de IA grava também a ferramenta, o modelo e o consumo que a ferramenta informa (tokens ou unidades de uso), além do que já guardava (§11 item 4). Usuário: "registro de execuções já estava registrado que ia ter... Controle de cota." É a base de qualquer controle de cota, com ou sem a D-052.

**Compatibilização:**
| Decisão | Como fica |
|---|---|
| D-020 (encadear na mesma sessão) | Vira uma opção: é o `continua`. O padrão passa a ser `novo`. |
| D-029 (contexto acessível à pessoa e à IA) | Mantido: as entradas resolvidas são as mesmas nos dois modos. |
| CT-18 (as saídas gravadas são do tipo declarado) | Passa a valer na entrega, não só na prova. |

---

### D-052 — Ferramentas de execução: Claude Code e Codex, e como o harness aciona cada uma
**Status:** proposta · 18/12/2026 · os itens (1) e (2) da Q-090 foram respondidos em 21/12/2026 (D-057); o item (3) continua em aberto

> **Versão 2 (22/12/2026):** Muda em parte. Fica resolvida em parte pela lista de substitutos (D-089). Ver D-089.

**Contexto (usuário).** "Quando eu falei que o sistema deveria poder rodar tanto no Claude Code quanto no Codex, e que deveria existir uma forma inteligente de direcionar isso, seria para tentar fazer esse controle de cota." Em 18/12, perguntado se o executor pode chamar o Claude Code e o Codex direto, uma chamada por tarefa, ele respondeu: "O número 2 eu ainda não sei. Porque se eles chamam o Claude Code e o Codex, eles tinham que chamar um dos dois, eles tinham que decidir qual chamar. Realmente eu ainda preciso estudar um pouco mais... Então por enquanto eu deixo isso como uma pendência."

> **Complemento (20/12/2026, D-055):** o usuário pediu: "eu quero já deixar preparado para usar tanto codex quanto claude code" e, perguntado, respondeu "Sim, incluir agora". O banco e os contratos já guardam a ferramenta (`claude_code` ou `codex`) em cada execução e em cada sessão (`sessao_claude` virou `sessao_agente`), e as Configurações têm o limite de uso por ferramenta e a ferramenta preferida. **Nada disto decide a Q-090:** usar o Codex de fato, quem escolhe a ferramenta de cada tarefa e como chamar cada uma continuam em aberto, e até lá vale a regra atual.

**O que vale até a Q-090 ser respondida:** a regra atual. O agente é o Claude Code com a conta Pro, numa sessão aberta, acionada pelo canal próprio e pelo Telegram (D-007, D-021, D-023, §8 da especificação). Nada do que segue está decidido.

**Desenho proposto pelo Claude (para estudo, não validado):**
1. **Adaptador por ferramenta.** Cada ferramenta de execução (Claude Code, Codex) tem um adaptador fora do núcleo (D-036). Os dois recebem a mesma entrada (o contexto da tarefa, D-051) e devolvem a mesma saída (`entregar_resultado` ou `reportar_falha`). O contrato da tarefa não muda com a ferramenta.
2. **Contador de uso.** O sistema soma o consumo de cada ferramenta no dia e na semana, a partir do registro de execuções (que já grava ferramenta, modelo e consumo, D-051). Os limites de cada uma ficam nas Configurações.
3. **Quem escolhe a ferramenta (a dúvida do usuário):** o sistema, por regra, antes de cada tarefa de IA: a ferramenta que a tarefa pede, ou, se ela aceita qualquer uma, a que ainda tem cota (preferida primeiro). Se as duas estão no limite, a tarefa espera na fila, sem falhar. Não gasta modelo para decidir.
4. **Como chamar cada uma.** Pela página oficial da Anthropic conferida em 18/12/2026 (atualizada em 30/10/2026), o Claude Code original rodando sem tela (`claude -p`), logado com a própria assinatura, é aceito e gasta o limite da assinatura; continua proibido usar o login da assinatura no Agent SDK ou em programas de terceiros, e os limites supõem uso comum, individual. O Codex (`codex exec`) teria de ser conferido nas regras da OpenAI. Isso mudaria a proibição da D-007 (§8.1 e §15), e o executor rodaria 24h numa VPS, que hoje é "fase futura" (D-008, D-023).

**Para decidir na Q-090:** usar ou não o Codex; quem escolhe a ferramenta; se o executor chama as ferramentas direto e onde ele roda.

> **Respondido em 21/12/2026 (D-057):** usar os dois, e quem escolhe é você, por um botão no sistema (a ferramenta preferida), e não o sistema pela cota (o item 3 do desenho acima fica superado). Continuam em aberto o executor na VPS (item 4 do desenho) e o que fazer quando a ferramenta escolhida chega no limite de uso.

---

### D-053 — Pontos de ancoragem em aberto: o agente revisa todos, todo dia, e sempre avisa
**Status:** validada · 18/12/2026 · usuário (itens 5 e 16, com correção no 5, e resposta de 18/12)

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** O Claude propôs "cada ponto tem um prazo e uma decisão padrão caso ninguém decida a tempo". O usuário: "essa parte é polêmica do ponto com prazo. É porque eu quero que o agente faça sempre o controle dos pontos que estão pendentes para não deixar nada para trás." Depois, sobre um prazo padrão geral: "eu não vou trabalhar com um prazo específico... pode ter dentro do ponto um campo opcional de prazo... a gente pode trabalhar com ou sem prazo, e aí depende do processo... Mas acho que é uma regra muito importante que todas as análises do modelo em relação aos pontos, o modelo sempre vai ver todos os pontos que estão em aberto e o modelo sempre vai me avisar sobre eles. Ou seja, sempre vai ser uma pendência ali."

**Decisão (validada):**
1. **Prazo opcional.** O prazo de validação do ponto (`prazo_validacao_dias`) passa a ser **opcional**, definido no Modelo de Processo ou por ajuste, conforme o processo. Não existe prazo padrão geral.
2. **Todo ponto em aberto é uma pendência, com ou sem prazo.** Todo dia, o agente revisa **todos** os pontos em aberto (`aguardando_validacao` e `parado`) e avisa você de todos, até cada um ser decidido. Os que têm prazo vencido vêm primeiro. Isso é o segundo papel do agente (D-048, item 7). A lista vem do banco, por regra (D-009); o agente entra para preparar e avisar.
3. **Nada é decidido sozinho.** Só você libera (Q-016). Não existe "decisão padrão" ao vencer um prazo.
4. **O agente prepara o ponto** (item 16): junta o contexto, mostra as opções e dá uma recomendação, e grava esse **preparo** no ponto, para você decidir em um minuto. `obter_ponto` devolve o preparo junto com o material.

**Compatibilização:**
| Decisão | Como fica |
|---|---|
| D-015 (prazo de validação de cada ponto) | Passa a ser opcional. Sem prazo, o cálculo das datas seguintes não soma tempo de validação para aquele ponto. |
| D-042 (liberação pelo sistema) | Continua só para o ponto com testes configurados e sem itens manuais. Prazo nunca libera nada. |
| §10 (lembrete "ponto aguardando validação") | Vira o aviso diário de **todos** os pontos em aberto, com os vencidos em destaque. Com o complemento: continua o aviso na hora, e o aviso de todos sai nos horários da varredura. |
| D-008, D-020 e D-023 (5 rotinas por dia) | Mantidos: continuam só as rotinas das 7h e das 19h; Scrum e estratégia cabem nelas. |

**Complemento (18/12/2026, resposta do usuário na revisão final): os quatro ritmos dos pontos e a estratégia dentro das rotinas.** Sobre o Scrum: "essa visualização das pendências, das atividades e das decisões, elas não vão ser tomadas uma vez por dia, entendeu? Porque vai ter o dia inteiro pontos de ancoragem a serem atualizados aí... existem processos cron, que, por exemplo, processos estratégicos, etc., que podem ficar rodando aí nesse horário prefixado." Depois: "eu preciso ter a opção de, agora eu vou dar uma olhada nas coisas, a qualquer momento do dia, e conseguir ver isso"; sobre as 5 rotinas por dia: "eu só quero entender e garantir que não vai... que essa forma de planejar agora não vai ultrapassar isso." E, por fim: "Pode fechar assim e acho que eles podem entrar dentro da rotina."
1. **Os pontos em aberto são vistos em quatro ritmos:**
   - **na hora:** quando um trecho fecha e o ponto fica `aguardando_validacao`, o sistema avisa na hora (lembrete "ponto aguardando validação", §10). Se foi o agente que fechou o trecho, ele grava o preparo na mesma sessão, antes de parar no ponto (D-020). Se foi você, o preparo é feito quando você abre o ponto ou pede a lista;
   - **manual:** a qualquer hora você pede "me lista tudo" (a tela ou `listar_pontos_pendentes`), e o agente prepara, na mesma conversa, os pontos que ainda não têm preparo;
   - **varredura:** ao longo do dia, nos horários configurados, o Cron do sistema lista todos os pontos em aberto, os vencidos primeiro, e avisa você. É código no Cloudflare, **sem modelo**: não gasta rotina nem cota;
   - **Scrum diário:** a revisão do dia. A **rotina na nuvem das 7h** (o briefing) revisa todos os pontos em aberto e grava o preparo de cada um, e o sistema monta as listas. A conversa acontece quando você abre o Scrum.
2. **Na hora e manual acontecem com você presente** e não gastam rotina (D-007, segundo complemento à D-020). A varredura não usa modelo. Só o Scrum usa uma rotina, e é a das 7h, que já existe.
3. **Processos estratégicos rodam dentro das rotinas que já existem.** Oportunidade e retrospectiva não têm rotina na nuvem própria: o Cron do sistema cria o processo na data marcada, e as tarefas de IA dele são feitas dentro da rotina das 7h ou das 19h (o Modelo diz qual). Os disparados por gatilho seguem a fila normal (canal das 9h às 17h, D-023). Assim, o uso continua em **duas rotinas por dia**, dentro do limite de 5 do Pro.
4. Isso fecha a revisão diária do item 2: o agente revisa todos os pontos em aberto na rotina das 7h, e a varredura avisa ao longo do dia.

---

### D-054 — Erro é da tarefa: o processo fica aberto até tudo dar certo
**Status:** validada · 18/12/2026 · usuário (item 20, com correção) · o padrão de tentativas foi escolhido pelo Claude para manter a D-029

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** O Claude escreveu "erro também é estado: quando uma etapa falha, ela fica em erro". O usuário: "os erros, eles não são saídas de processos, acho que eles são saídas de etapas. Então, se todas as etapas não foram concluídas com sucesso, o processo não foi concluído. Então ele continua na fila." Sobre o limite de tentativas: "é uma decisão que é definida no modelo de processo" (P13).

**Decisão:**
1. **O erro é da tarefa.** Uma execução pode terminar como `falhou` (já previsto na execução, §11 item 4). O processo não tem estado de erro: ele continua `em_andamento` enquanto alguma tarefa não terminar bem.
2. **A tarefa que falha volta para a fila** (`pronta`), com o motivo. Quantas vezes ela volta em modo IA fica **no Modelo** (`tentativas_ia`, por tarefa, alterável por ajuste, P13). Esgotadas as tentativas, ela segue em modo manual, como na D-029. **Padrão: 1**, que é exatamente a regra validada da D-029 (falhou, volta como manual). Mais tentativas, só se você configurar.
3. **Uma falha pode disparar um processo** pelo evento `tarefa_falhou` (D-049), por exemplo um processo de correção. É opcional, configurado como qualquer gatilho.
4. **Nenhum estado novo.** "Com falha" é condição derivada (há execução falha e a tarefa ainda não terminou), como "atrasada".

**Compatibilização:**
| Decisão | Como fica |
|---|---|
| D-029 (falha da IA volta como manual) | Mantida como padrão. |
| D-042 (tentativas dos testes do ponto) | Não muda: são as tentativas dos hooks. As da D-054 são as da tarefa. |
| D-027 (estados) | Sem estado novo. |

---

### D-055 — Passo 0: a arquitetura do harness no banco e nos contratos
**Status:** validada · 20/12/2026 · usuário, item a item (revisão das colunas antes de gerar tudo de novo, como pedia o `ONDE_PARAMOS.md`)

> **Versão 2 (22/12/2026):** Muda em parte. As colunas do harness continuam, menos o nível.

**Contexto.** As decisões de 18/12 (D-048 a D-054) pediam tabelas, colunas, listas e formatos novos. A lista exata ficou no `COMPATIBILIZACAO.md` ("Arquitetura do harness", itens 1 a 14), para o usuário revisar antes de entrar (C-96). Em 20/12/2026, o usuário revisou cada item, com a pergunta "é novo ou é alteração?" respondida contra o esquema real, e aprovou um a um.

**Decisão (validada).** Os 14 itens entram como estão na lista, com três mudanças aprovadas por ele:
1. **Tabela nova `ligacao_processo`** (D-049): A, B, tipo, folga, origem e quando se cumpriu. "Sim, aprovo".
2. **`processos_ligados`** na versão do Modelo de Processo. "Sim, aprovo".
3. **Processo aplicado:** origem e origem da âncora ganham `ligacao`; colunas novas `ligacao_origem_id` e `nivel`. "Sim, aprovo".
4. **Versão do Modelo de Tarefa:** `contexto_padrao` (padrão `novo`), `modelo_ia` (opcional) e `tentativas_ia` (padrão 1). "Sim, aprovo".
5. **Sequência:** cada tarefa aceita `contexto`, `modelo_ia` e `tentativas_ia`. O prazo do ponto já era opcional no contrato. "Sim, aprovo".
6. **Tarefa:** `contexto`, `modelo_ia`, `tentativas_ia` e `tentativas_ia_usadas`. "Sim, aprovo".
7. **Ponto:** `preparo` e `preparado_em`; o prazo de validação já era opcional no banco. "Sim, aprovo".
8. **Execução: ferramenta, modelo e consumo.** Mudou em dois pontos. (a) O **modelo** vira coluna própria e sai de dentro do JSON `FerramentaPrompt`, para não ficar em dois lugares; o **consumo** é opcional e simples: grava o que a ferramenta informar, e nenhuma regra depende dele (o usuário lembrou que usa a assinatura, não a API). Frase: "1 e aprovo o modelo". (b) **A parte do Codex entra agora**, sem esperar a Q-090: "eu quero já deixar preparado para usar tanto codex quanto claude code"; perguntado, "Sim, incluir agora". Coluna `ferramenta` (`claude_code` ou `codex`) na execução e na sessão; `sessao_claude` vira `sessao_agente`.
9. **Ajustes novos:** `alterar_contexto`, `alterar_modelo_ia`, `alterar_tentativas_ia` e `ligar_processo`; `alterar_prazo` aceita `null` no prazo do ponto. "Sim, aprovo".
10. **Cinco eventos novos** (`processo_iniciado`, `processo_concluido`, `tarefa_falhou`, `registro_criado`, `registro_alterado`); o filtro do gatilho aceita a tabela nos dois últimos. "Sim, aprovo".
11. **Lembrete `pontos_em_aberto`.** "Sim, aprovo".
12. **Configurações** (linhas novas na tabela `configuracao`, sem coluna nova): `profundidade_max_processos` (2), `modelos_ia`, os horários da varredura (padrão na Q-004) e, mudou com o item 8, o **limite de uso por ferramenta** e a **ferramenta preferida**. "Sim, aprovo".
13. **Catálogo de operações** (etapa 3): `listar_pontos_pendentes`, `preparar_ponto`, `ligar_processos` e `entregar_resultado` com ferramenta, modelo e consumo. "Sim, aprovo".
14. **Protótipo e testes:** 2 perguntas novas e 3 regras novas. "Sim, pode".

Depois: "Sim, pode começar" (aplicar tudo no pacote e gerar a versão 1.65).

**O que continua em aberto:** a Q-090 (usar o Codex de fato, quem escolhe a ferramenta de cada tarefa e como chamar cada uma); os valores dos limites de uso (Q-090) e dos horários da varredura (Q-004); e a Q-091 (o tipo de ator `claude`), respondida em 21/12/2026: "Sim, troca". O tipo de ator passou a se chamar `agente` (versão 1.66).

**Como foi aplicado (20/12/2026, versão 1.65):** modelo conceitual (64 coisas), lógico (70 tabelas, decisões L-23 a L-27), físico (migração inicial gerada de novo, F-03), contratos (CT-27 a CT-31) e protótipo (P30, P31, R21 a R23), com a conferência completa. As escolhas de detalhe feitas no caminho estão no `COMPATIBILIZACAO.md` (C-97 a C-101).

### D-056 — Fluxo de trabalho nas fases de código
**Status:** validada · 21/12/2026 · usuário, item a item

> **Versão 2 (22/12/2026):** Continua.

**Contexto.** Nas férias, o usuário vai ter tempo, mas só o celular. A conversa de especificação com o Claude não escreve no GitHub, e o ChatGPT do usuário também não tem acesso ao repositório. O Jules, do Google, já não aceita tarefas e sai do ar em 31/12/2026. O Antigravity do Google (plano Google AI Pro do usuário) roda agentes na nuvem, funciona no navegador do celular, mexe no GitHub e oferece os modelos Claude. O primeiro teste deu certo em 21/12/2026: o Antigravity subiu as especificações 1.66 para `specs/`, com a tag `specs-v1.66`. O usuário pediu, então, um plano para o trabalho de código com o Claude como arquiteto e desenvolvedor principal, o ChatGPT Pro para desenvolver ou revisar e o Antigravity.

**Alcance (frase do usuário).** "esse que eu tô falando é apenas para as fases de code; ou seja, ele não substitui nada, apenas acrescente um nível de planejamento para os casos que existe código". O método (D-026, D-028) continua inteiro. Esta decisão é sobre construir o mHBOS; os agentes que vão trabalhar dentro dele continuam na Q-090.

**Decisão (validada).** Texto completo no `METODO_IMPLEMENTACAO.md` §12.
1. **Papéis (§12.1):** o Claude planeja, divide em tarefas, escreve o código e os testes importantes e confere cada entrega; o Antigravity executa no GitHub; o ChatGPT é a segunda opinião; o usuário faz o trabalho braçal e as aprovações. Frase: "eu não quero ter que gerenciar na parte técnica, pensante, de planejamento. o trabalho braçal eu vou fazer". Aprovação dos itens 1 a 4 do plano: "até o 4 eu aprovo".
2. **Três níveis de tarefa (§12.2):** A (crítica), B (normal) e C (simples), e o nível decide quem escreve e quem revisa.
3. **Ciclo de cada tarefa (§12.3 e §12.5):** pedido, execução numa cópia separada, relatório com a saída real dos testes, conferência pelo Claude, revisão extra no nível A, merge.
4. **Controle (§12.4):** pasta `controle/`, fora de `specs/`, com o painel e uma ficha por tarefa. Frase: "eu preciso que tudo siga procedimento documental que permita eu entender e saber se teremos problemas, se vai dar erros, etc". Formato da ficha (o que vai ser feito, risco, o que pode dar errado, resultado) e cores do painel: "sim".
5. **Aprovação no Antigravity (§12.7):** modo que pede aprovação antes de cada ação sensível. Frase: "não tem problema eu dar aprovação toda hora".
6. **Merge só pelo usuário (§12.3, passo 7),** depois de o Claude dizer "pode juntar". Frase: "pode ser".
7. **A conversa de especificação** fica com o Claude normal. O usuário tirou o Duet do plano por enquanto, porque a cota dele vai só até 07/01 e gasta mais.

8. **Testes, versão principal travada, regras e cota (§12.6 a §12.9):** as três barreiras de teste, a versão principal travada no GitHub, o `AGENTS.md` como arquivo único de regras (o `CLAUDE.md` aponta para ele) e o uso da cota. Antes, o usuário pediu para estudar melhor os recursos ("precisamos estudar um pouco melhor os recursos que existem"); a pesquisa foi feita no mesmo dia (§12.11). Depois de ler, aprovou os quatro: "sim".
9. **Toda versão nova vem com o pedido para subir (§12.10):** quem entregar uma versão nova do pacote entrega junto o pedido pronto para o Antigravity subir essa versão para `specs/`. Frase: "sempre que fosse feito coisas e surgissem novas versões, surgisse uma opção para já me dar um prompt e mandar subir no antigravity".

**Como foi aplicado (21/12/2026, versão 1.68):** `METODO_IMPLEMENTACAO.md` (§2, §5, §7, fase 0 e o §12 novo), glossário, `00_LEIA_PRIMEIRO.md` e `ONDE_PARAMOS.md`. A bateria passou a aceitar `AGENTS.md` e `controle/` como arquivos do repositório, fora do pacote.

---

### D-057 — Acordar o agente: Claude Code ou Codex, pelo botão
**Status:** validada · 21/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. O botão continua, como o primeiro da lista. Se ele não puder trabalhar, segue a regra de troca que você deixou (D-089). Ver D-089, D-111.

**Contexto.** Na revisão da fase 2, o usuário soube que o canal (D-023) acorda só o Claude Code, com a janela aberta. O Codex não tem esse aviso numa sessão aberta, mas pode ser aberto por outro programa, pelo Codex App Server, que a OpenAI documenta. O usuário decidiu: "então, acho que eu quero que vc deixe um caminho nocódigo para isso, e se ele vai chamar o codex ou o claude code depende de um botão que eu deixei selecionado no sistema".

**Decisão (validada):**
1. **Os dois caminhos ficam no código.** O Claude Code é acordado pelo canal (CT-42), como já era. O Codex é acordado por um **iniciador**: um programa no mesmo computador e no mesmo horário do canal, que faz a mesma consulta aos avisos e, quando chega um dos 4 avisos que pedem trabalho do agente, abre o Codex pelo Codex App Server e começa uma conversa com o pedido do aviso.
2. **O botão é a ferramenta preferida** das Configurações (`ferramenta_preferida`, grupo agente, criada na D-055, padrão `claude_code`). Os dois programas olham o botão; só o da ferramenta escolhida age.
3. **O mesmo aviso e as mesmas ferramentas.** O Codex recebe a mesma frase fixa e os mesmos dados de roteamento do canal, sem texto de cliente (§12), e trabalha pelas mesmas ferramentas do MCP do mHBOS. As regras do que o agente pode fazer (CT-33) valem para os dois.
4. **Os dois caminhos são conectores** (P12, D-036). Na mesma conversa, o usuário lembrou: "lembre-se que, no geral, o app deve ser fracamente acoplado, isso é muito importante para dar para gerenciar funcionalidades como se fossem conectores, sem prejuízo ao core do app, entende?" O núcleo só publica os avisos (`GET /api/eventos`) e não sabe quem acorda o agente. O canal e o iniciador ficam fora do núcleo, cada um no seu app (`apps/channel` e `apps/iniciador`), e trocar ou desligar um não mexe no núcleo. Uma terceira ferramenta, no futuro, seria um conector novo e um valor novo no botão.

**O que fica em aberto (Q-090):** o executor na VPS (`claude -p` e `codex exec`), o que fazer quando a ferramenta escolhida chega no limite de uso e os valores desses limites. Antes de construir o iniciador, conferir nas regras da OpenAI o uso do Codex com a assinatura por outro programa.

**Como foi aplicado (21/12/2026, versão 1.72):** D-036 e P12 (funcionalidades como conectores), `METODO_IMPLEMENTACAO.md` §2 (`apps/iniciador`), `CONTRATOS.md` (CT-44, §8.3, `contratos/src/portas.ts`, `contratos/portas/canal.json`), especificação (§8.1, §8.3), `ARQUITETURA_HARNESS.md` §13, Q-090, glossário (iniciador), modelo lógico (descrição da ferramenta e de "acionada por") e a página de revisão da fase 2.

### D-058 — Acoplamento fraco: processos por setor, núcleo sem nada sob medida, agente e avisos como listas
**Status:** validada · 21/12/2026 · usuário

> **Versão 2 (22/12/2026):** Muda em parte. É levada até o fim: contatos, marcas, projetos e entregáveis também saem do núcleo. Ver D-059, D-060, D-092, D-093, D-118, D-123.

**Contexto.** O usuário pediu uma análise a fundo pela premissa da D-057: "o app deve ser fracamente acoplado, isso é muito importante para dar para gerenciar funcionalidades como se fossem conectores, sem prejuízo ao core do app". A análise (`analise_acoplamento_v1.72.md`, fora do pacote) achou listas fechadas no banco, o núcleo apontando para as partes específicas em 13 lugares e nomes de fornecedor no núcleo. Sobre ela, o usuário decidiu:
- sobre "módulos": "eles tem a mesma estrutura, de processos montados na mesma estrutura de etapas, pontos e agente. o que muda de um para outro é que são agrupados em categorias, tipo categoria de comercial, de operações, etc";
- e completou: "as categorias também precisam ser mutáveis: estamos falando de um sistema generalista, que pode se elasticar para qualquer tipo de empresa, e isso, do mesmo jeito que funciona na vida real, cada empresa tem os seus setores que carregam seus conjuntos de processos";
- sobre o agente e os avisos: "não deveria ter uma coluna única que dá para selecionar qual é o agente? [...] ou uma forma generalista para mensageria, independente se for email, telegram, whatsapp, ou até mesmo requisição api? tipo a ideia de aws sns?" ("ótimo", na confirmação);
- sobre as rotinas e os botões: "isso não deveria estar atrelado ao agente que estivesse escolhido/selecionado?" ("ótimo");
- sobre o Drive: "acho que pode ser o drive. mas vc entende que seria inteligente deixar aberto a possibilidade de mduar futuramente? não estou falando de já fazer tudo isso agora".

**Decisão (validada):**
1. **Não há "módulos".** Comercial, contratos, social media, operações e o que mais a empresa tiver são processos na mesma estrutura (etapas, pontos de ancoragem, agente), agrupados por **setor**. Os setores são a área interna (D-017), que a empresa cria, renomeia e desativa; Comercial, Operações e Marketing são só exemplos. O Modelo de Processo ganha o setor a que pertence (opcional).
2. **O núcleo não tem nada sob medida para um serviço ou um tipo de negócio.** Nenhuma tabela do núcleo aponta para uma tabela das partes específicas (Comercial, Contratos e pagamentos, Social media, Reuniões, Área do cliente). Quando uma parte específica tem dados de um registro do núcleo, a ligação fica do lado dela, e o núcleo nem sabe que ela existe, como a publicação já fazia (D-038). Assim: o pacote, o período e o extra do entregável vão para o **entregável do pacote**, do lado do contrato; o item do contrato guarda o projeto que nasceu dele e a rotina do pacote; a tarefa avulsa, o compromisso, a nota e o link guardam a origem como tabela e registro (como o processo aplicado, L-14); o histórico liga a reunião pela sugestão; quais tipos de entregável viram publicação é uma configuração do social media. O serviço vai para a Biblioteca, com os moldes. O `contato.instagram` fica (D-031).
3. **O agente é uma coluna só, escolhida numa lista que você edita.** As ferramentas de IA são a lista `ferramentas_ia` das Configurações (hoje `claude_code` e `codex`), e não uma lista fechada no banco. O botão continua sendo a ferramenta preferida (D-057), escolhida nessa lista. A configuração `conector_por_ferramenta` diz qual conector acorda cada ferramenta. Uma ferramenta nova é um valor novo na lista e um conector novo, sem mudar o banco.
4. **Avisos como o SNS.** O sistema solta cada aviso uma vez; cada canal ligado (hoje Telegram e e-mail; WhatsApp ou uma chamada a outro sistema entram como conector novo) recebe a sua cópia, e a notificação registra cada canal, uma vez só. Os canais são a lista `canais_aviso` das Configurações, e a regra de lembrete pode escolher alguns (vazio = todos os ligados).
5. **Tudo segue o agente escolhido.** As rotinas das 7h e das 19h, o botão "Aprovar e continuar", o "Iniciar reunião" e a resposta por mensagem vão para a ferramenta escolhida no botão. Como cada ferramenta faz cada um continua na Q-090.
6. **Nomes genéricos no lugar de nomes de fornecedor**, para poder trocar depois sem quebrar o código: o link tem tipo `pasta` e `design` (antes `pasta_drive` e `figma`) e `id_externo` (antes `id_drive`); o Google Drive continua sendo o serviço de arquivos, e a troca, se um dia vier, fica só no conector. Os nomes que ainda diziam "Claude" no núcleo dizem "agente" (a origem `claude` da sugestão, os indicadores `tarefas_concluidas_agente` e `falhas_agente`).
7. **Listas que crescem com o código não ficam presas no banco.** Os tipos de aviso do sistema e os indicadores são um **catálogo** no código: o contrato confere, o banco não. Um tipo ou indicador novo não muda o banco.

**Como foi aplicado (21/12/2026, versão 1.73):** modelo lógico (tabela nova `entregavel_pacote`; tipo `catalogo`; colunas movidas, L-28) e conceitual (65 coisas), contratos (`portas.ts`, `operacoes.ts`, `json.ts`), protótipo (os mesmos dados, só mudados de lugar ou de nome; configurações novas `ferramentas_ia`, `conector_por_ferramenta`, `canais_aviso` e `tipos_que_viram_publicacao`), especificação (§2, §5, §8, §9, §10, §17), D-036 e P12, `ARQUITETURA_HARNESS.md`, `CONTRATOS.md` (CT-44), glossário, Q-090 e o teste 4.9 da bateria, que agora confere todas as partes específicas.

---

## Bloco I — Versão 2 (22/12/2026)

**Aprovado pelo usuário em 22/12/2026, às 11h16** ("tá aprovado"), num documento só, com 37 decisões dele (V2) e 34 propostas do Claude (P). Em conflito com uma decisão mais antiga, vale este bloco. O código do registro fica entre parênteses no título.

### D-059 — O motor não conhece o negócio (V2-01)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** O motor não conhece o negócio. Ele só sabe de processos, etapas, pontos de ancoragem, testes, fluxos e de onde vêm os dados de cada etapa.

**Tipo:** alteração. **Toca:** D-058, D-036.

**Motivo.** Sem isso, cada empresa nova exigiria mexer no sistema.

### D-060 — Serve para qualquer empresa (V2-02)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Serve para qualquer empresa. O mHBOS é o molde. A agência e a Ética são projetos separados, e os dados nunca se misturam.

**Tipo:** reforço. **Toca:** D-058.

**Motivo.** O mHBOS é o molde; os projetos de cada empresa não podem contaminar o molde nem uns aos outros.

### D-061 — Tudo é configurado antes, por você (V2-03)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Tudo é configurado antes, por você. O motor não inventa caminho nem decide nada.

**Tipo:** reforço. **Toca:** D-009, D-048.

**Motivo.** O resultado precisa ser previsível: quem configura decide, o motor executa.

### D-062 — Tudo é configurável e ajustável (V2-04)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Tudo é configurável e ajustável, como um lego.

**Tipo:** reforço. **Toca:** D-025, D-042.

**Motivo.** Cada empresa trabalha de um jeito.

### D-063 — Todo processo tem uma entrega (V2-05)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Todo processo tem uma entrega. Por padrão, é a da última etapa. No Post estático, é o arquivo do post.

**Tipo:** novo. **Toca:** D-013, D-016.

**Motivo.** O próximo processo precisa saber exatamente o que recebe.

### D-064 — Alteração é um processo novo (V2-06)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Alteração é um processo novo. Cada processo gera uma versão; versão nova pede processo novo.

**Tipo:** novo. **Toca:** D-013.

**Motivo.** Cada versão fica completa e rastreável, sem reabrir um trabalho que já terminou.

### D-065 — A avaliação do cliente é um processo à parte (V2-07)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** A avaliação do cliente é um processo à parte. É um exemplo seu, e não uma regra para todos: cada processo é personalizado.

**Tipo:** alteração. **Toca:** D-013, D-034.

**Motivo.** A resposta do cliente demora e pode mudar o caminho; presa dentro do processo, ela o deixaria aberto.

### D-066 — Publicar é sempre um processo próprio (V2-08)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Publicar é sempre um processo próprio.

**Tipo:** reforço. **Toca:** D-030.

**Motivo.** Publicar depende de aprovação e de data, e não de quem fez a peça.

### D-067 — A ligação fica fora do processo, no fluxo (V2-09)
**Status:** validada · 22/12/2026 · usuário

> **Versão 2.2 (29/12/2026):** o fluxo passa a se chamar bloco (D-138); a ligação continua fora do processo, dentro do bloco.

**Decisão.** A ligação fica fora do processo, no fluxo. O processo não sabe quem vem antes nem depois.

**Tipo:** alteração. **Toca:** D-049, D-048.

**Motivo.** O mesmo processo serve em fluxos diferentes. Na simulação, a ligação gravada no processo começou 28 processos errados; no fluxo, nenhum.

### D-068 — O resultado indica qual ligação seguir (V2-10)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** O resultado indica qual ligação seguir, sempre entre as que você deixou prontas. Resultado sem ligação não começa nada.

**Tipo:** novo. **Toca:** D-049.

**Motivo.** O caminho muda conforme o resultado, sem o motor decidir nada.

### D-069 — Não há limite (V2-11)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Não há limite. de processos, de corrente nem de níveis.

**Tipo:** alteração. **Toca:** D-048.

**Motivo.** Tudo pode depender de tudo; um limite fixo quebraria fluxos reais.

### D-070 — Processos que administram processos são parte do sistema (V2-12)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Processos que administram processos são parte do sistema. O setor estratégico funciona assim.

**Tipo:** alteração. **Toca:** D-048, D-050.

**Motivo.** O setor estratégico trabalha organizando outros processos.

### D-071 — O setor estratégico só faz o que você autorizou (V2-13)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** O setor estratégico só faz o que você autorizou. As tarefas são definidas antes, sem mais poder do que ele precisa. Pode ser gatilho de outro processo, se você configurou.

**Tipo:** reforço. **Toca:** D-050, D-053.

**Motivo.** O poder dele vem da configuração, e não da iniciativa do agente.

### D-072 — As decisões críticas são suas, uma a uma (V2-14)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** As decisões críticas são suas, uma a uma. Nada de aprovar em lote: cada cliente é diferente.

**Tipo:** reforço. **Toca:** D-048, D-053.

**Motivo.** Cada cliente é diferente; aprovar em bloco esconderia erros.

### D-073 — Regra complexa é processo com etapas (V2-15)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Regra complexa é processo com etapas, e não código dentro do motor.

**Tipo:** novo. **Toca:** D-048, D-042.

**Motivo.** A regra fica visível e ajustável, em vez de escondida no código.

### D-074 — Cada fila de referências é um processo (V2-16)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Cada fila de referências é um processo. Elas não se misturam, e a IA não escolhe referência por projeto.

**Tipo:** novo. **Toca:** D-040.

**Motivo.** Referências de assuntos diferentes não podem se misturar.

### D-075 — Três tipos de fonte: (V2-17)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Três tipos de fonte:: tabelas, arquivos e busca por sentido (RAG).

**Tipo:** novo. **Toca:** D-018, D-024.

**Motivo.** Tabela, arquivo e texto longo se consultam de jeitos diferentes.

### D-076 — O sistema funciona inteiro sem RAG (V2-18)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** O sistema funciona inteiro sem RAG. Ele é um conector que se liga se um dia fizer falta.

**Tipo:** novo.

**Motivo.** A empresa não pode depender de um serviço extra para funcionar.

### D-077 — A etapa recebe só o que precisa (V2-19)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** A etapa recebe só o que precisa. Os parâmetros que filtram os dados ficam guardados na etapa.

**Tipo:** alteração. **Toca:** D-018, D-051.

**Motivo.** Menos tokens, menos erro e nenhum dado que não interessa à etapa.

### D-078 — As consultas ficam prontas antes, fora do motor (V2-20)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** As consultas ficam prontas antes, fora do motor. A IA ajuda a escrever. O cliente entra como parâmetro.

**Tipo:** novo. **Toca:** D-005, D-006.

**Motivo.** O agente não escreve consulta na hora: sai mais barato, testado e sem risco de misturar clientes.

### D-079 — Tabelas se criam pela configuração (V2-21)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Tabelas se criam pela configuração, sem programar, e várias etapas e processos usam a mesma.

**Tipo:** novo. **Toca:** D-025.

**Motivo.** Uma empresa nova não pode depender de programador para guardar os seus dados.

### D-080 — Os arquivos ficam no Drive (V2-22)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Os arquivos ficam no Drive. Na hora de usar, são baixados para o computador.

**Tipo:** reforço. **Toca:** D-032, D-037, D-027.

**Motivo.** O Drive já guarda os arquivos; copiar tudo para o sistema duplicaria.

### D-081 — Duas categorias (V2-23)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Duas categorias. Os **essenciais** são os que quase toda empresa usa, vêm com o sistema e têm botão de ligar e desligar. Os **livres** cada empresa escolhe e adapta.

**Tipo:** novo. **Toca:** D-026, D-031.

**Motivo.** Quase toda empresa usa o mesmo básico; o resto varia muito.

### D-082 — Clientes, leads e fornecedores são separados (V2-24)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Clientes, leads e fornecedores são separados.

**Tipo:** alteração. **Toca:** D-031, D-037.

**Motivo.** Cada um tem dados e caminhos próprios.

### D-083 — O comercial entra nos essenciais (V2-25)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** O comercial entra nos essenciais, com botão, e precisa ser mais bem trabalhado.

**Tipo:** alteração. **Toca:** D-031.

**Motivo.** Quase toda empresa vende.

### D-084 — Contratos e recebimentos são assuntos diferentes (V2-26)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Contratos e recebimentos são assuntos diferentes. Um cliente pode ter vários contratos.

**Tipo:** alteração. **Toca:** D-041, D-043.

**Motivo.** Um cliente pode ter vários contratos, e existe recebimento sem contrato.

### D-085 — O que tinha saído do sistema só volta como esquema livre (V2-27)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** O que tinha saído do sistema só volta como esquema livre, desligado até você querer: referências, financeiro completo, satisfação.

**Tipo:** alteração. **Toca:** D-040, D-041.

**Motivo.** O que não serve a uma empresa pode ser o centro de outra.

### D-086 — Áreas diferentes merecem esquemas diferentes (V2-28)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Áreas diferentes merecem esquemas diferentes. Não forçar um padrão único de conhecimento.

**Tipo:** novo.

**Motivo.** O conhecimento de design e o de código, por exemplo, não cabem no mesmo molde.

### D-087 — Existe um catálogo de funções (V2-29)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Existe um catálogo de funções, e cada etapa usa as que precisar, como as ferramentas de um agente.

**Tipo:** novo. **Toca:** D-019, D-029.

**Motivo.** Trabalho repetido e exato não precisa gastar o agente.

### D-088 — Primeiro se usa o que já existe (V2-30)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Primeiro se usa o que já existe, inclusive funções de IA. Só se constrói o que não dá para conseguir pronto.

**Tipo:** novo. **Toca:** D-019.

**Motivo.** Construir custa tempo e manutenção.

### D-089 — Quando acaba o limite de uso (V2-31)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Quando acaba o limite de uso, você deixa configurado: trocar o agente ou o modelo, esperar, ou esperar só se a troca não der certo.

**Tipo:** novo. **Toca:** D-052, D-057.

**Motivo.** O trabalho não pode parar sem aviso, nem trocar de agente sem você ter deixado.

### D-090 — A primeira entrega é só o core, com os esquemas essenciais (V2-32)
**Status:** validada · 22/12/2026 · usuário

> **Versão 2.2 (29/12/2026):** o context e o centralizador são parte do motor e entram na primeira entrega (D-137, D-139).

**Decisão.** A primeira entrega é só o core, com os esquemas essenciais. É uma versão geral, que não é de nenhuma empresa e pode ser replicada para qualquer uma. O resto é peça adicional.

**Tipo:** alteração. **Toca:** D-026, D-001.

**Motivo.** Um core pequeno fica pronto antes e serve para qualquer empresa.

### D-091 — Tudo segue um padrão de item, na linha do n8n (V2-33)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Tudo segue um padrão de item, na linha do n8n. Cada item tem entrada, saída, parâmetros e conexões com dados e com modelos. O processo reúne etapas, e cada etapa tem as suas conexões.

**Tipo:** alteração. **Toca:** D-016, D-014.

**Motivo.** Peças com o mesmo formato se encaixam; sem isso, não há lego.

### D-092 — Cada empresa nasce de uma instalação virgem (V2-34)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Cada empresa nasce de uma instalação virgem, com o seu próprio banco. Os esquemas viram tabelas dentro desse banco.

**Tipo:** novo. **Toca:** D-003, D-058.

**Motivo.** Os dados de uma empresa nunca encostam nos de outra.

### D-093 — Os arquivos entram por um conector (V2-35)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Os arquivos entram por um conector. Por enquanto, só o Google Drive. S3, Blob Storage e parecidos podem vir depois; agora fica só o espaço aberto.

**Tipo:** reforço. **Toca:** D-058, D-032.

**Motivo.** Começar simples, sem fechar a porta para outros serviços.

### D-094 — Algumas informações precisam durar mais que uma etapa: (V2-36)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Algumas informações precisam durar mais que uma etapa:: no processo inteiro ou entre processos. Só o estritamente essencial e bem configurado.

**Tipo:** novo. **Toca:** D-051.

**Motivo.** Algumas informações servem a várias etapas; repetir a busca gasta tokens.

### D-095 — Ferramenta diferente, processo diferente (V2-37)
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Ferramenta diferente, processo diferente. Trabalhar com o Figma é um processo; com o Canva, outro.

**Tipo:** novo. **Toca:** D-019.

**Motivo.** As etapas e os cuidados mudam com a ferramenta.

### D-096 — Refazer dentro do processo continua existindo (P-01)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Refazer dentro do processo continua existindo, mas só antes da entrega. Na revisão interna, você manda refazer. Depois que a versão saiu, é processo novo.

**Tipo:** novo. **Toca:** D-013.

**Motivo.** Mantém a revisão interna rápida sem mexer em versão entregue.

### D-097 — A alteração não começa do zero (P-02)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** A alteração não começa do zero. Recebe a versão anterior, o comentário do cliente e o que já estava bom.

**Tipo:** novo. **Toca:** D-051.

**Motivo.** Refazer do zero perde o que o cliente já aprovou.

### D-098 — A entrega pode apontar outra etapa (P-03)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** A entrega pode apontar outra etapa, quando a última não produz o que interessa.

**Tipo:** novo. **Toca:** D-016.

**Motivo.** A última etapa às vezes só confere ou arquiva.

### D-099 — O processo diz só o que precisa receber (P-04)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O processo diz só o que precisa receber, sem dizer de quem. É como o aparelho que diz “110V”. O sistema confere se combina antes de salvar o fluxo.

**Tipo:** novo. **Toca:** D-018, D-049.

**Motivo.** O processo continua independente e o erro aparece antes de rodar.

### D-100 — Os quatro tipos de ligação e a folga em dias continuam (P-05)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Os quatro tipos de ligação e a folga em dias continuam, agora no fluxo. São os que você aprovou no padrão do MS Project.

**Tipo:** reforço. **Toca:** D-049.

**Motivo.** O padrão já tinha sido aprovado; muda só o lugar.

### D-101 — Fluxo que se repete sem parar (P-06)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Fluxo que se repete sem parar. gera um aviso ao salvar, e não um bloqueio.

**Tipo:** novo. **Toca:** D-048.

**Motivo.** Repetir pode ser de propósito, como numa rotina.

### D-102 — O processo pode rodar sem cliente (P-07)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O processo pode rodar sem cliente. Vazio quer dizer que é da própria empresa.

**Tipo:** alteração. **Toca:** D-037, D-017, D-033.

**Motivo.** Nem toda empresa tem clientes cadastrados, e nem todo trabalho é para um.

### D-103 — O que já está rodando não muda (P-08)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O que já está rodando não muda. quando você altera um processo ou um fluxo.

**Tipo:** reforço. **Toca:** D-013, D-014.

**Motivo.** Já valia para o processo; passa a valer para o fluxo.

### D-104 — Enviar junto, responder separado (P-09)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Enviar junto, responder separado. Os seus processos pedem mandar vários posts de uma vez ao cliente. A mensagem pode levar vários, mas cada post tem a sua avaliação e a sua resposta.

**Tipo:** novo. **Toca:** D-034.

**Motivo.** Uma peça reprovada não pode segurar as outras.

### D-105 — Consulta e função viram um catálogo só (P-10)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Consulta e função viram um catálogo só. A etapa chama, por exemplo, “últimos posts”, com o cliente e a quantidade. Por dentro pode ser uma consulta, um código, um serviço ou uma IA.

**Tipo:** novo. **Toca:** D-024, D-019.

**Motivo.** Para a etapa, tanto faz como o dado é buscado.

### D-106 — As consultas nascem ao montar a etapa (P-11)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** As consultas nascem ao montar a etapa. Você vê o resultado com dados reais e quantos tokens ele ocupa, e aprova.

**Tipo:** novo. **Toca:** D-042.

**Motivo.** Só dá para aprovar uma consulta vendo o que ela traz.

### D-107 — O sistema testa cada consulta sozinho: (P-12)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O sistema testa cada consulta sozinho:: só lê, tem limite, respeita o cliente e não gasta demais do banco. Se a tabela mudar, testa de novo.

**Tipo:** novo. **Toca:** D-042, D-003.

**Motivo.** Uma consulta errada mistura clientes ou estoura o uso do banco.

### D-108 — Cada função diz o que fazer quando não acha nada: (P-13)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Cada função diz o que fazer quando não acha nada:: seguir, avisar ou esperar.

**Tipo:** novo. **Toca:** D-018, D-054.

**Motivo.** Resultado vazio não é sempre erro.

### D-109 — O agente só usa as funções liberadas naquela etapa (P-14)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O agente só usa as funções liberadas naquela etapa, e nunca troca o cliente nem o limite.

**Tipo:** novo. **Toca:** D-019, D-006.

**Motivo.** O agente fica dentro do que a etapa precisa.

### D-110 — Material fixo é um parâmetro fixo da etapa (P-15)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Material fixo é um parâmetro fixo da etapa. Exemplo: o mesmo arquivo-modelo do Figma em todo post. Responde a Q-089, que estava aberta na 1.73.

**Tipo:** novo. **Toca:** D-018.

**Motivo.** Evita ligar o mesmo arquivo em cada processo. Responde a Q-089.

### D-111 — Quem baixa e envia é o programa que já acorda o agente (P-16)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Quem baixa e envia é o programa que já acorda o agente. no seu computador. Ele baixa só os arquivos daquela etapa, sobe a versão nova e apaga a cópia.

**Tipo:** novo. **Toca:** D-023, D-057, D-032.

**Motivo.** O programa já existe e já tem acesso autorizado; o agente não precisa de um acesso novo.

### D-112 — Etapa com arquivo só roda com o computador ligado (P-17)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Etapa com arquivo só roda com o computador ligado. As rotinas das 7h e das 19h, na nuvem, não abrem arquivos.

**Tipo:** novo. **Toca:** D-008, D-023.

**Motivo.** Na nuvem não existe a cópia do arquivo.

### D-113 — A entrega é a peça inteira (P-18)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** A entrega é a peça inteira. Um carrossel de 8 imagens é uma versão só, e você aprova o conjunto.

**Tipo:** novo. **Toca:** D-038.

**Motivo.** Trocar uma imagem muda o conjunto.

### D-114 — A aprovação vale para aquela versão (P-19)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** A aprovação vale para aquela versão. Se o arquivo mudar depois, o sistema percebe e avisa.

**Tipo:** novo. **Toca:** D-027.

**Motivo.** Aprovar uma versão e publicar outra é um erro caro.

### D-115 — A peça lembra de onde veio: (P-20)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** A peça lembra de onde veio:: modelo, foto, tema e resultado. Assim dá para saber o que funciona.

**Tipo:** novo. **Toca:** D-024, D-046.

**Motivo.** Sem a origem, não dá para aprender com o resultado.

### D-116 — Clientes, leads e fornecedores dividem uma base comum (P-21)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Clientes, leads e fornecedores dividem uma base comum, Contatos, com nome e telefone. A mesma pessoa pode ser lead em janeiro e cliente em março sem duplicar.

**Tipo:** novo. **Toca:** D-031, D-037.

**Motivo.** Evita cadastrar a mesma pessoa duas vezes.

### D-117 — O comercial se divide em três: (P-22)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O comercial se divide em três:: Leads, Negociações e Propostas. O próximo passo aparece na negociação, e as conversas com cada pessoa ficam num lugar só.

**Tipo:** novo. **Toca:** D-031, D-035.

**Motivo.** São três momentos diferentes da venda.

### D-118 — Um livre pode apontar para um essencial, nunca o contrário (P-23)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Um livre pode apontar para um essencial, nunca o contrário. Assim, desligar um livre não quebra um essencial.

**Tipo:** novo. **Toca:** D-036, D-058.

**Motivo.** Desligar uma peça não pode quebrar outra.

### D-119 — Desligar não apaga (P-24)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Desligar não apaga. Antes, o sistema mostra quais processos e fluxos vão parar.

**Tipo:** novo. **Toca:** D-027.

**Motivo.** Desligar por engano não pode custar os dados.

### D-120 — Regras de dinheiro ficam travadas (P-25)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Regras de dinheiro ficam travadas, mesmo num esquema livre, como Contratos.

**Tipo:** novo. **Toca:** D-043, D-041.

**Motivo.** Erro de dinheiro não pode depender de configuração.

### D-121 — O sistema aprende com as suas correções (P-26)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O sistema aprende com as suas correções. O motivo de uma reprovação pode virar regra, se você aprovar.

**Tipo:** novo. **Toca:** D-050, D-053.

**Motivo.** A mesma correção não deveria ser feita duas vezes.

### D-122 — Informação compartilhada, em vez de cache (P-27)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

> **Versão 2.2 (29/12/2026):** continua valendo só dentro do bloco. O lugar permanente do assunto é o context (D-137).

**Decisão.** Informação compartilhada, em vez de cache. Você declara cada item: o nome, quem grava e quem pode ler. Vale só no fluxo (ajustado com você em 22/12, às 11h34), porque dentro do processo as etapas já leem o que as anteriores entregaram. Quando o fluxo termina, ela deixa de valer e fica só no histórico. Guarda o endereço do dado, e não uma cópia, para não ficar velha; textos curtos, como a legenda, podem ir inteiros.

**Tipo:** novo. **Toca:** D-051.

**Motivo.** Um cache comum envelhece e ninguém sabe quem gravou.

### D-123 — Adaptar uma empresa nunca mexe no core (P-28)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Adaptar uma empresa nunca mexe no core. Só entram configurações e peças. Assim, uma melhoria no core pode ir para todas as empresas.

**Tipo:** novo. **Toca:** D-036, D-058.

**Motivo.** Só assim uma melhoria chega a todas as empresas.

### D-124 — A primeira entrega é provada com duas empresas fictícias diferentes (P-29)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** A primeira entrega é provada com duas empresas fictícias diferentes, por exemplo uma padaria e uma agência, com o mesmo core.

**Tipo:** novo. **Toca:** D-026, D-028.

**Motivo.** Uma empresa só não prova que o core é geral.

### D-125 — Todo conector tem um contrato curto (P-30)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Todo conector tem um contrato curto. O de arquivos: listar, baixar, enviar e conferir a versão. Trocar de serviço é trocar o conector, sem mexer nos processos.

**Tipo:** novo. **Toca:** D-036.

**Motivo.** Trocar de serviço não pode mexer nos processos.

### D-126 — O conector de RAG liga a um serviço de busca pronto (P-31)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** O conector de RAG liga a um serviço de busca pronto. O contrato é: enviar ou atualizar um documento, remover, e buscar trechos com a origem. Os documentos continuam no Drive. Nada é construído na primeira entrega.

**Tipo:** novo. **Toca:** D-036.

**Motivo.** Serviços prontos já resolvem; construir seria desperdício.

### D-127 — Conexões MCP são geridas em três níveis (P-32)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Conexões MCP são geridas em três níveis. O **catálogo** da empresa diz que conexões existem e o que cada ação faz: só lê, altera ou é sensível. A **etapa** libera as ações de que precisa. O **porteiro** confere cada chamada na hora. Ação nova que aparecer num serviço começa bloqueada.

**Tipo:** novo. **Toca:** D-019, D-006.

**Motivo.** Um serviço externo pode ganhar ações novas sem você saber.

### D-128 — O que entra na primeira entrega: (P-33)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

> **Versão 2.2 (29/12/2026):** a primeira entrega inclui também o context e o centralizador, com receitas, prazos e conferência (D-137 a D-145).

**Decisão.** O que entra na primeira entrega:: o motor com processos e fluxos, os 11 esquemas essenciais, a informação compartilhada, as funções básicas e as consultas prontas, o conector do Drive, o porteiro das conexões MCP e o mecanismo de instalar uma peça adicional. Sem esse mecanismo, a versão geral não se adapta a nenhuma empresa. RAG e outros conectores de arquivo ficam só com o encaixe.

**Tipo:** novo. **Toca:** D-026.

**Motivo.** Define o que é preciso para a versão geral funcionar e se adaptar.

### D-129 — Um usuário só no começo (P-34)
**Status:** validada · 22/12/2026 · proposta do Claude, aprovada pelo usuário

**Decisão.** Um usuário só no começo, como a 1.73 já diz. Mas cada etapa já guarda qual pessoa é a responsável, para uma empresa com equipe não exigir refazer isso.

**Tipo:** reforço. **Toca:** D-005, D-029.

**Motivo.** Evita refazer tudo quando uma empresa tiver equipe.

### Descartado na versão 2

Fica registrado para não voltar por engano.

- Guardar os arquivos dentro do sistema
- Decidir vários pontos de uma vez
- Voltar a uma etapa antiga depois da entrega
- Gravar a ligação dentro do processo, em quem entrega ou em quem recebe
- Qualquer limite de níveis ou de corrente entre processos
- Uma função para apagar os dados de uma pessoa
- RAG como parte obrigatória
- O agente cortar ou converter arquivos por conta própria: a sessão dele não tem esse acesso
- O botão "aprovar tudo" na revisão de uma sugestão (aplicação da D-072)

### D-130 — Quando um lead vira cliente
**Status:** validada · 22/12/2026 · usuário (passo 4)

**Decisão.** De dois jeitos: quando você marca à mão e quando a proposta é aceita. Cada empresa pode desligar o segundo.

**Tipo:** alteração. **Toca:** D-031.

**Motivo.** Na 1.73, dependia do primeiro pagamento; nem toda empresa espera por ele, e nem toda venda tem proposta.

### D-133 — O mHBOS é um molde; o que é de uma empresa fica fora dele
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Os processos de uma empresa nunca entram no mHBOS, nem como pacote. Eles podem servir de inspiração para modelos, esquemas e funções de uso geral. Um modelo é copiado, e a cópia é personalizada pela empresa: quem avalia, quantos contatos, que intervalo, que ferramenta, um processo ou vários.

**Tipo:** reforço. **Toca:** D-031.

**Motivo (usuário).** O m-hbos é um molde para qualquer empresa; os processos que ele mostrou são da agência, e estão separados por isso.

### D-132 — Nenhuma etapa é pulada por condição
**Status:** validada · 22/12/2026 · usuário

**Decisão.** Quando existe uma decisão que muda o caminho, o processo termina ali, com um resultado, e o caminho segue por processos encadeados. Dispensar uma etapa à mão, com motivo, continua possível.

**Tipo:** reforço. **Toca:** D-013, D-068.

**Motivo (usuário).** "Por isso existe encadeamento de processos": na prática, uma situação dessas é mais do que um processo.

### D-131 — As parcelas de uma proposta aceita
**Status:** validada · 22/12/2026 · usuário (passo 4)

**Decisão.** Quando a proposta é aceita, o sistema mostra as parcelas. O usuário confere, ajusta e confirma. Só então elas entram em "a receber".

**Tipo:** alteração. **Toca:** D-041, D-043.

**Motivo.** É dinheiro, e as datas costumam mudar no fechamento.

### D-134 — A versão 2.0 está aprovada: as fases 1 e 2, refeitas
**Status:** validada · 22/12/2026, 15h35 · usuário ("aprovo")

**Decisão.** O banco e os contratos da versão 2.0 estão aprovados. As decisões CT-01 a CT-48 passam a validadas, e a D-047 sai de proposta. Vale só para as fases 1 e 2: cada fase seguinte começa quando o usuário mandar.

**Tipo:** aprovação. **Toca:** D-044, D-045, D-047.

### D-135 — A fundação: um banco de teste, a chave no GitHub, a trava e a publicação automática
**Status:** validada · 27/12/2026 · usuário

**Decisão.**

1. **Banco na nuvem:** um só, de teste. Quem desenvolve usa um banco local. O de produção nasce com cada empresa, na instalação dela. Frase do usuário: "velho, é 1 banco só kkkk".
2. **Chave de publicar:** no cofre do GitHub, copiada direto pelo usuário. Só publica e mexe no banco, só nessa conta, e vale um ano. As chaves do próprio sistema continuam nos segredos da Cloudflare.
3. **Proteção:** a trava do GitHub. Ninguém muda a versão principal direto, nem o dono, e só se junta com a conferência verde. O modo do Antigravity que pede aprovação não vale na nuvem.
4. **Testes:** o Claude roda antes de enviar, e o GitHub, a cada pedido de junção. O Antigravity não roda, porque o ambiente dele não acessa o registro do npm.
5. **Publicação automática:** depois de cada junção, o GitHub confere, atualiza o banco de teste, publica e prova que está no ar. Se um passo falha, os seguintes não rodam.
6. **Endereço de teste:** `mhbos.marcus-cpimentel.workers.dev`. A Cloudflare põe sempre o nome do sistema na frente do nome da conta.
7. **Pasta `ferramentas/`** na raiz do repositório, para os programas de apoio ao desenvolvimento.

**Tipo:** alteração (itens 1 a 4) e novo (itens 5 a 7). **Toca:** D-028, D-056.

**Motivo.** Os três bancos serviriam a uma empresa só, e o mHBOS é um molde (D-133). O resto foi o que a prática da fase 0 mostrou.

**Provado em 27/12/2026:** um erro de propósito ficou vermelho e não pôde ser juntado; a mudança direta foi recusada ao dono; as 45 tabelas do motor estão no banco de teste; a página abre na internet.

**Limite.** A trava não impede que uma IA com acesso junte um pedido verde. Isso continua sendo regra escrita: quem junta é o usuário.

### D-136 — A revisão do ChatGPT no código crítico vale a partir da fase 3
**Status:** validada · 27/12/2026 · usuário ("Sim")

**Decisão.** O código do nível A passa pela revisão do ChatGPT antes de o Claude dizer "pode juntar", como o método já pedia (§12.3). Na fase 0 isso não foi feito. A partir da fase 3, é obrigatório.

**Tipo:** reforço. **Toca:** D-056.

**Motivo.** Na fase 0, quase tudo era cópia do que já estava aprovado. Na fase 3, é código novo, com as regras do sistema.

## Bloco J — Versão 2.2: blocos, context e centralizador (29/12/2026)

**Origem.** Conversa de 29/12/2026 no canal do usuário: a ata aprovada às 15h14 (seções 6, 9 e 11, só o que é do mHBOS) e a proposta de arquitetura das 18h, com as decisões dele das 18h02 às 18h42. O que é dos processos da agência dele fica na instalação dela (D-133). O plano de desenvolvimento não muda: a próxima fase continua sendo a 3.

### D-137 — O context do assunto fica no motor
**Status:** validada · 29/12/2026 · usuário

**Decisão.** Cada assunto tem um context: o que se sabe dele, em partes com nome que a empresa define. O motor guarda a versão atual (uma linha por parte, lida por uma consulta simples, sem cache) e um registro de alterações que só cresce, com o texto inteiro, o porquê, o processo e quem aprovou. Cada parte tem um processo dono, que só grava depois de um ponto aprovado. Arquivar fora do banco o que tiver alguns anos fica anotado para quando o tamanho pedir.

**Tipo:** novo. **Toca:** D-122, D-094, D-077.

**Motivo (usuário).** 18h04: "context dentro do motor". 18h05: o registro cresce sempre, com a saída futura anotada; leitura por consulta simples, e cache só se a medição da fase 3 pedir. O desenho de 23/12: versão atual mais registro que só cresce, mudando só por um processo com o seu ponto.

### D-138 — O fluxo passa a se chamar bloco
**Status:** validada · 29/12/2026 · usuário

**Decisão.** O fluxo da 2.1 passa a se chamar bloco e reaproveita por dentro tudo o que o motor de fluxo fazia. Ganha um lado de fora, as regras: precisa de, começa quando, de onde vem o que recebe, ao terminar grava e tempo estimado. Um bloco só termina com a peça aprovada. Os blocos não se chamam: tudo começa pelo centralizador.

**Tipo:** alteração. **Toca:** D-067, D-068, D-100, D-103.

**Motivo (usuário).** 18h02: a visão geral (context, bloco, centralizador) e o bloco como o fluxo renomeado fazem sentido ("Sim"). Conversa de 29/12: o fluxo é um caminho desenhado de uma vez, e uma mistura de serviços pedidos juntos não tem caminho pronto.

### D-139 — Um centralizador por assunto
**Status:** validada · 29/12/2026 · usuário

**Decisão.** Cada assunto tem um centralizador: a tabela de itens de trabalho (o tipo de bloco, a situação, o que recebeu, o que entregou e os prazos), os fatos que os blocos gravam e uma função do motor que roda depois de cada gravação, lê as regras e começa o que ficou liberado. É código previsível, sem IA. A inteligência fica nos processos. A tabela de itens é também o painel. Qualquer combinação de serviços funciona sem mapa fixo.

**Tipo:** novo. **Toca:** D-048, D-049, D-059, D-073.

**Motivo (usuário).** 18h17 a 18h19: o centralizador coordena os blocos, como um reducer e um listener.

### D-140 — A receita de cada serviço
**Status:** validada · 29/12/2026 · usuário

**Decisão.** Cada serviço tem uma receita: uma tabela configurável, com uma linha por bloco. Ao aplicar a receita, o motor grava os itens que faltam. A chave única do item é pedido + tipo de bloco + período. Os fatos ficam no assunto e valem entre pedidos: no pedido novo, o bloco feito uma vez cujo fato já existe fica como já atendido, e só é refeito se o pedido pedir. Serviço novo é receita nova.

**Tipo:** novo. **Toca:** D-139.

**Motivo (usuário).** 18h17 a 18h19: a receita, com a chave única que evita duplicar a preparação. Alterada às 18h39 (a chave passa a ser do contrato, e não do assunto) e às 18h42 (entra o período). Exemplo dele: em janeiro, identidade e social media (fluxo 1); em junho, site (fluxo 2), que aproveita a identidade do fluxo 1.

### D-141 — Fluxo volta só como nome do caminho de um pedido
**Status:** validada · 29/12/2026 · usuário

**Decisão.** "Fluxo" volta como nome, sem tabela nem configuração própria: é o caminho inteiro dos blocos de um pedido (numa agência, um contrato), do primeiro ao último bloco. Cada pedido tem o seu fluxo. No motor, o pedido é um registro de qualquer tabela (`pedido_entidade`, `pedido_id`), e o fluxo são os itens com o mesmo pedido.

**Tipo:** alteração. **Toca:** D-138.

**Motivo (usuário).** 18h35 a 18h39: "fluxo não precisa ser algo tão importante, mais um nome mesmo para todo o caminho dos blocos"; "em um próximo contrato de um mesmo cliente tem um outro fluxo". O glossário avisa que o nome mudou de sentido.

### D-142 — O serviço que se repete
**Status:** validada · 29/12/2026 · usuário

**Decisão.** O serviço que se repete é um pedido e um fluxo que se repete por dentro, por período. A receita marca cada bloco como "uma vez" ou "por período". Uma regra de data, configurável e ligada enquanto o pedido estiver ativo, cria os itens do período seguinte antes de ele começar. O fato de um período vale só para aquele período.

**Tipo:** novo. **Toca:** D-140, D-017.

**Motivo (usuário).** 18h40 a 18h42: "Mas e o social media, entra como aí? Que é recorrente". O dia exato é configuração. Usa a rotina que já existe e os períodos dos esquemas livres.

### D-143 — A gestão de prazo no centralizador
**Status:** validada · 29/12/2026 · usuário

**Decisão.** Cada item tem um prazo final, e os prazos de quem vem antes são calculados de trás para a frente, pela corrente de fatos e pelo tempo estimado de cada bloco. O tempo começa no palpite do desenho e passa a seguir o histórico real. Só contam dias úteis. A fila põe o que é para alguém de fora antes do interno, depois a folga, depois a prioridade. O relógio continua a cada 15 minutos, e as regras de data do centralizador são conferidas uma vez por hora.

**Tipo:** alteração. **Toca:** D-033, D-015, D-025, D-050, D-054.

**Motivo (usuário).** 18h22: o relógio fica em 15 minutos. 18h24: a gestão de prazo como na proposta.

### D-144 — A ligação entre assuntos
**Status:** validada · 29/12/2026 · usuário

**Decisão.** Um item pode pedir um item em outro assunto. O pedido herda o prazo calculado e, quando termina, grava o fato no item que pediu. Um assunto nunca lê a tabela do outro: a ligação é o pedido e a resposta.

**Tipo:** novo. **Toca:** D-139.

**Motivo (usuário).** 18h25. O uso que uma empresa faz dela é da instalação dessa empresa (D-133).

### D-145 — A conferência e o fechamento do centralizador
**Status:** validada · 29/12/2026 · usuário

**Decisão.** Ao salvar um bloco ou uma receita: o fato que nenhum bloco grava, a espera circular e a simulação das combinações de serviços. Durante: o item que espera o que não vem, o parado, o prazo em risco e a entrega incompleta. No fim: cada item pronto ou dispensado com motivo, e as entregas prometidas existem. Só avisa, com o problema, o assunto e o que fazer.

**Tipo:** novo. **Toca:** D-053, D-054.

**Motivo (usuário).** Conversa de 29/12: poder confiar no software sem conferir no olho.

### D-146 — Recomeça a partir de
**Status:** validada · 29/12/2026, 19h25 · usuário ("Ok")

**Decisão.** Ao reprovar um ponto, o trabalho recomeça de uma etapa do trecho, e ela e todas as seguintes voltam. O ponto diz a etapa padrão, e você pode trocar na hora. Sem nada dito, recomeça da primeira do trecho. Toma o lugar de "refazer só as etapas escolhidas" (D-013, item 7).

**Tipo:** alteração. **Toca:** D-013, D-096.

**Motivo.** O usuário mandou registrar, em 29/12; a ferramenta dele de processos já usa assim desde 23/12. Refazer uma etapa sem refazer as seguintes deixaria as seguintes com o que leram da versão antiga, porque cada etapa lê o que a anterior entregou (P6). Troca uma decisão dele de 07/12; ele aprovou a troca às 19h25.

### D-147 — Quem faz a etapa pode vir do que o processo recebe
**Status:** validada · 29/12/2026, 19h25 · usuário ("Ok")

**Decisão.** Uma etapa pode dizer que quem a faz vem de um valor que o processo recebe (pessoa ou agente). Assim o mesmo bloco serve quando quem responde muda pelo assunto, sem um bloco diferente.

**Tipo:** novo. **Toca:** D-029.

**Motivo.** Conversa e proposta de 29/12: o mesmo bloco serve quando quem responde muda pelo assunto. Exemplo (numa agência): num caso de teste, a IA responde como o cliente; num cliente real, uma pessoa registra a resposta. O motor só precisa deixar quem faz variar por um valor do assunto. Aprovada pelo usuário às 19h25.

### D-148 — Regras de bloco que os testes de uso pediram
**Status:** validada · 29/12/2026 · cumpre decisões do usuário já registradas nas D-138 a D-145; o jeito de fazer é do Claude

**Decisão.** Depois da aprovação da 2.2, processos de exemplo de uma empresa real rodaram no motor, em duas passadas. O que o motor ainda não fazia entrou, sempre como mecanismo geral:
1. O fato de quando todos os itens pedidos por um bloco terminam (`quando_todos_terminarem`): quem espera esse trabalho espera o último, e não o primeiro. Lista vazia grava na hora.
2. A devolução entre assuntos espera os itens que o pedido gerou, e eles herdam o prazo inteiro.
3. O mesmo bloco troca o processo do meio pelo valor que recebe (`processo_por`); cada opção é conferida ao salvar.
4. `precisa_de` com alternativa: um fato ou outro.
5. Quantos itens de um bloco andam juntos (`no_maximo_em_andamento`), por grupo (`por`), na vez da prioridade; a prioridade pode vir do bloco que pede o item, e `alterar_prioridade_item` a muda.
6. Começar no fim do fluxo (`fim_do_fluxo`): depois de todos os outros itens do mesmo pedido.
7. O prazo do período na receita e nas rotinas do centralizador, em qualquer frequência: um dia do mês (o último, no mês curto) ou dias depois do começo ou do fim.
8. O item que ainda vai pedir itens termina antes o bastante para eles.
9. O assunto do bloco vale para todos os processos dele.
10. A etapa em que quem faz vem do assunto aceita o modelo da IA escrito, para quando for o agente (D-147).
11. Um prazo que cai num dia não útil conta, para começar o bloco, do último dia útil antes dele (D-143: só dias úteis).

**Exemplo (numa agência).** A grade de um mês espera todos os posts aprovados (1); o mesmo lego de post serve para post estático, carrossel e story (3); a papelaria começa com a identidade aprovada ou com o sistema visual extraído (4).

**Tipo:** alteração. **Toca:** D-139, D-140, D-143, D-144, D-145, D-147.

**Motivo.** O usuário pediu, às 19h25, "2 iterações de testes (...) para garantir que tá tudo certo e que não vai dar problemas no início do desenvolvimento". Cada ponto acima era um caso que o motor não conseguia rodar como as decisões D-138 a D-145 pedem. Os cenários com os dados do exemplo ficam fora do pacote: o mHBOS é independente de qualquer empresa (D-133).

## Bloco K — Versão 2.3: o item que os outros do pedido esperam (30/12/2026)

### D-149 — Os outros itens do pedido esperam o item marcado
**Status:** validada · 29/12/2026, 22h01 · usuário ("Concordo")

**Decisão.** Um bloco pode dizer, nas suas regras, que os outros esperam por ele (`os_outros_esperam`). Se um pedido tem um item desse bloco, os outros itens do mesmo pedido que precisam de um fato que ele grava esperam esse item terminar, com tudo o que ele pediu. Vale mesmo quando o outro item tem uma alternativa em `precisa_de` (D-148, item 4), e mesmo quando o fato já existe de um pedido anterior. Sem esse item no pedido, a alternativa vale como antes.
1. **Só no mesmo pedido.** Outro pedido do mesmo assunto não espera. Sem pedido, valem os itens do assunto, como no fim do fluxo (D-148, item 6).
2. **Dispensado, a espera acaba.** Se o item marcado é dispensado, os outros voltam a aceitar a alternativa.
3. **Entrou depois.** Se o item marcado entra no pedido depois que o outro já foi liberado, mas antes de ele começar, o outro ainda espera. O que já começou não para.
4. **Conferido ao salvar.** O bloco marcado tem de gravar algum fato. A espera circular passa a contar o caminho por um bloco marcado, mesmo dentro de uma alternativa. A simulação das combinações de serviços avisa quando o bloco marcado nunca começa e trava quem espera por ele.

**Exemplo (numa agência).** O contrato da Dra. Ana tem identidade nova e social media. A agenda do mês começa com a identidade aprovada ou com o sistema visual extraído. Como o contrato tem a identidade nova, a agenda espera a identidade nova ser aprovada, e não usa o logo antigo extraído. Num contrato só de social media, a agenda começa com o sistema visual extraído.

**Tipo:** novo. **Toca:** D-139, D-140, D-145, D-148.

**Motivo.** O usuário concordou, às 22h01, com a proposta: "se o mesmo contrato tem Identidade visual, os outros serviços desse contrato esperam a identidade nova ser aprovada. O sistema visual extraído só serve quando o contrato não tem identidade nova." A regra fica no bloco, e não no motor: o motor só sabe que um item do pedido é esperado; quais blocos são assim é escolha da empresa (D-059, D-133). Não muda o banco: as regras do bloco já ficam na definição dele.
