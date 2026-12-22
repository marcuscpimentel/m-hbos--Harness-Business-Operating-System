# Especificação técnica consolidada — Harness Business Operating System (mHBOS)

**Versão:** consolidação de 07/12/2026, compatibilizada com as decisões até a D-042 em 16/12/2026 (`COMPATIBILIZACAO.md`) e atualizada com a D-042 validada e a D-043 em 17/12/2026, e com a arquitetura do harness (D-048 a D-054) em 18/12/2026; na versão 1.63 do pacote, a antiga §18 foi distribuída pelas seções de cada assunto e entraram os quatro ritmos dos pontos (D-053)
**Leitor-alvo:** quem vai implementar, pessoa ou agente, **sem ter participado das conversas**.

## 0. Como usar este documento

- Este documento descreve o **estado atual** da arquitetura. As **razões, alternativas descartadas e histórico** de cada decisão estão em `DECISOES.md` (referências como D-0xx).
- O formato detalhado de Modelos e Processos (JSON) está em `MODELO_PROCESSOS_E_TAREFAS.md`.
- Como o sistema funciona por dentro (o harness: processos, estados, filas, contexto, ferramentas e o papel do agente), com exemplos de ponta a ponta: `ARQUITETURA_HARNESS.md` (D-048 a D-054).
- Os requisitos funcionais da operação vêm do Marco 01 (`referencia_marco01/`) **filtrados por** `MATRIZ_MARCO01.md`.
- Termos: `GLOSSARIO.md` (D-014, D-037). Pendências: `PERGUNTAS_ABERTAS.md`. Conflitos entre documentos: `COMPATIBILIZACAO.md` (vale a decisão validada mais recente).
- Itens marcados **[PROPOSTA]** ainda não foram validados pelo usuário. Itens marcados **[VALIDADO]** foram.
- **Seções antigas:** até a v1.62 havia uma §18 com as decisões D-029 em diante. Na v1.63 cada parte foi para a seção do seu assunto, sem mudar o conteúdo: 18.1 → §7.1; 18.2 → §5.3; 18.3 → §5.1; 18.4 → §8.6; 18.5 → §7.2; 18.6 → §5.4; 18.7 → §5.2; 18.8 → §5.5; 18.9 → §2.1. Referências antigas no `CHANGELOG.md` e na `COMPATIBILIZACAO.md` seguem esta tabela.
- **Precedência:** a ordem única está no `00_LEIA_PRIMEIRO.md` (Regras de trabalho): decisões validadas, esta especificação, a arquitetura do harness, o formato de processos, os contratos e o Marco 01.

---

## 1. Visão do produto

O mHBOS é um sistema de **gestão, produção de conteúdo e orquestração de agentes** para **empresas** de qualquer tipo. Os exemplos deste pacote usam uma empresa fictícia, a **Agência Exemplo**, que está começando (2027) e é operada por **um fundador**. Ela é só exemplo, não um limite: nada no sistema é feito para um tipo de negócio só. **[VALIDADO, D-001 e D-041]** O que fica fora do sistema está nos anti-requisitos (§15).

Ela cobre:
- **Operação:** clientes, projetos, processos e tarefas, **entregáveis** (D-038), calendário, rotinas.
- **Reuniões e decisões.**
- **Comercial/CRM e controle simples de pagamentos** (D-031, D-041). A gestão administrativa é feita por processos.

Objetivos centrais:
1. **Processos rastreáveis:** em qualquer ponto de um processo, saber qual etapa foi feita, por quem e quando.
2. **Organização constante:** lembretes e organização 24 horas por dia, **sem depender do computador ligado** (D-008).
3. **Automação progressiva com qualidade:** tarefas que começam manuais ou guiadas e passam a ser executadas pelo Claude conforme se provam estáveis (D-016, D-018).
4. **Preparado para agentes:** o sistema é o **harness**: guarda a memória, as tarefas e os dados, e orquestra o trabalho dos agentes de IA, que executam ao lado dele (hoje o Claude Code; usar também o Codex está em estudo, Q-090). Você decide nos pontos de ancoragem; os modelos executam (D-005, D-048).

No exemplo da Agência Exemplo, em 2027 a **maioria dos processos é interna** (marketing para redes sociais, propostas de parceria, materiais comerciais) e o volume é baixo (D-017).

---

## 2. Princípios de arquitetura (obrigatórios)

| # | Princípio | Origem |
|---|---|---|
| P1 | **A API é o núcleo.** Toda regra de negócio fica no backend. A interface web e o MCP são clientes finos da mesma camada de domínio. Nenhuma regra existe só no front. | D-005 |
| P2 | **Regra é do sistema, julgamento é do Claude.** O que pode ser escrito como regra (lembretes, prazos, montagem de briefing, resolução de variáveis, liberação de tarefas) é código determinístico. A IA fica para o que exige julgamento. | D-009 |
| P3 | **Propor e aprovar.** Agentes não alteram dados sensíveis diretamente: criam **sugestões**, e o humano aprova. A autonomia é configurável por tipo de ação. ("Proposta" é só a comercial, D-037.) | D-005, D-010, D-037 |
| P4 | **Histórico de eventos.** Toda mudança registra autor (pessoa ou agente), ação, momento, e o antes e o depois. | D-005 (ver §11 sobre I-18) |
| P5 | **Estados explícitos**, com transições definidas em código e validadas no backend. | D-005 |
| P6 | **Ordem separada dos dados.** A sequência de um processo é linear. A dependência de dados entre tarefas é declarada por ligações. | D-013, modelo |
| P7 | **Referenciar, não acoplar.** Processos referenciam dados de outros módulos por **fonte e caminho**, sem fixar o esquema deles. | modelo, "Fontes de dados" |
| P8 | **A fila fica no sistema, como fonte única de verdade.** Canais, Telegram e rotinas só levam avisos. O Claude sempre lê o conteúdo pelo MCP. | D-023 |
| P9 | **Independente de modelo de IA.** Qualquer cliente MCP pode operar o sistema. | D-006 |
| P10 | **Infraestrutura gratuita ou barata.** Plano gratuito do Cloudflare no início; Workers Paid (US$ 5/mês) quando a operação ficar crítica. | D-003 |
| P11 | **Condições comerciais configuráveis.** Termos comerciais (pacotes, parcelas, vigência) **nunca ficam fixos** no código: itens livres, parcelas livres, modelos de condições nas Configurações e campos personalizados. Renovação e reajuste são manuais (D-041). | D-031, D-041 |
| P12 | **Acoplamento muito fraco e independência do banco.** Portas (interfaces) no núcleo; adaptadores fora dele; **uma função por operação** (caso de uso); **injeção de dependências** por composição explícita; troca de banco = novo adaptador, sem mudar o núcleo, garantida por testes de contrato. **Funcionalidades como conectores:** o que dá para ligar, desligar ou trocar fica fora do núcleo e não o prejudica ("gerenciar funcionalidades como se fossem conectores, sem prejuízo ao core do app"). **Nada sob medida no núcleo (D-058):** o núcleo não aponta para as partes específicas; quando uma delas tem dados de um registro do núcleo, a ligação fica do lado dela. O agente e os canais de aviso são listas que você edita, e nenhum nome de fornecedor fica no núcleo. | D-036, D-057, D-058 |
| P13 | **O comportamento do processo é configuração do processo.** Testes, tentativas, abrangência, escalonamento e regras parecidas ficam no Modelo de Processo ou de Tarefa, como dados. O backend só sabe executar os tipos. Os processos precisam ser flexíveis e ter autonomia. | Diretriz do usuário, 16/12; D-042 |
| P14 | **Tudo o que se cadastra à mão também entra por JSON.** Um LLM (o Claude pelo MCP, ou outro, com o JSON colado por você) prepara as mudanças; o sistema valida com as mesmas regras do formulário e cria uma **sugestão**, que você aprova item a item. As operações são as mesmas da API e do MCP. É o que deixa os LLMs ajudarem a gerir o sistema. | D-043, D-013, D-036, D-037 |
| P15 | **Tudo é processo, tudo é estado, decisão só no ponto.** Todo trabalho (de cliente, rotina, planejamento, estratégia, avulso) é processo com tarefas e pontos de ancoragem. Toda tarefa é sua ou do agente. Decisão sua só acontece num ponto: decisão no meio vira duas tarefas com um ponto entre elas. Processos que organizam processos ficam numa camada rasa (dois níveis). | D-048 |
| P16 | **O banco é a memória; o contexto se escolhe por tarefa.** O que o sistema sabe fica em registros, nunca na conversa. Cada tarefa diz que contexto recebe (`novo`, `continua`, `incluir`) e que modelo a executa, e a saída é conferida antes de ser gravada. | D-051 |
| P17 | **O agente executa e prepara; você decide.** O agente faz as tarefas dele e cuida dos pontos pendentes, levando cada um com contexto, opções e recomendação. Itens estratégicos que ele propõe só entram na fila depois da sua aprovação. | D-050, D-053 |

### 2.1 Arquitetura do harness [VALIDADO, D-048 a D-051, D-053 e D-054; D-052 em estudo]
Documento completo, com exemplos de ponta a ponta: `ARQUITETURA_HARNESS.md`.
- **O sistema é o harness** (D-048): guarda a memória (o banco), as tarefas e os dados, e orquestra. O agente executa ao lado dele. Você decide nos pontos.
- **Tudo é processo e tudo é estado:** trabalho de cliente, rotina, planejamento, estratégia e tarefa avulsa são processos com tarefas e pontos. Cada coisa tem um estado de uma lista fechada (§6), e as listas de trabalho saem de consultas por estado. Nenhum estado novo foi criado.
- **Toda tarefa é sua ou do agente** (o modo, D-029). O que é regra é do sistema (D-009).
- **Decisão só no ponto:** decisão no meio de uma tarefa vira duas tarefas com um ponto entre elas (regra de autoria dos Modelos).
- **Camada rasa:** processos que organizam processos têm no máximo dois níveis (§7 item 9).
- **Quatro gatilhos** (D-049): horário (rotina), manual, ligação com outro processo (padrão MS Project: término → início, início → início, término → término, início → término, com folga em dias; §7 item 8) e mudança nos dados (gatilho por evento). Eventos novos: `processo_iniciado`, `processo_concluido`, `tarefa_falhou`, `registro_criado`, `registro_alterado`.
- **Fila em duas origens** (D-050): por regra (o externo rígido primeiro, depois prazo, prioridade e antiguidade) e pelo modelo (itens estratégicos, que entram só depois da sua aprovação no ponto do processo que os propôs, pela sugestão).
- **Estratégia, Scrum e aprendizado são processos** (D-050), na biblioteca: processos de oportunidade (por horário ou gatilho), Scrum diário (listas por regra e conversa com o agente; as decisões voltam ao banco) e retrospectiva (propõe ajustes; **mudança de skill sempre passa por você**). Os que vão por horário **não têm rotina na nuvem própria**: rodam dentro das rotinas das 7h e das 19h (§8.3).
- **Contexto, modelo e saída por tarefa** (D-051): contexto `novo` (padrão), `continua` ou `incluir`; modelo escolhido por tarefa; saída conferida antes de gravar; a execução grava ferramenta, modelo e consumo.
- **Pontos em aberto** (D-053): prazo opcional; o agente revisa todos os pontos em aberto todo dia, avisa de todos e prepara cada um (contexto, opções, recomendação). Nada é decidido sozinho. **Quatro ritmos:** na hora (o ponto fecha, você é avisado, e o agente prepara se foi ele que fechou o trecho), manual (você pede a lista a qualquer hora), varredura ao longo do dia (código, sem modelo) e Scrum diário (preparado pela rotina das 7h). Só o Scrum usa rotina, e é a que já existe.
- **Erro é da tarefa** (D-054): o processo fica aberto até todas as tarefas terminarem bem; a tarefa que falha volta à fila (em IA até `tentativas_ia`, padrão 1; depois manual); `tarefa_falhou` pode disparar um processo.
- **Em estudo** (D-052, Q-090): Claude Code e Codex, quem escolhe a ferramenta, e como o executor chama cada uma. Até lá, vale o §8.
- **Modelos e contratos:** o que muda no banco e nos contratos está listado em `COMPATIBILIZACAO.md` ("Arquitetura do harness") e é o primeiro passo da próxima etapa.

---

## 3. Stack e infraestrutura

| Camada | Tecnologia | Status |
|---|---|---|
| Backend / API | **Cloudflare Workers** (TypeScript) | [VALIDADO, D-002] |
| Banco | **Cloudflare D1** (SQL/SQLite) | [VALIDADO, D-002] |
| Esquema e migrações do banco | **Drizzle ORM** 0.45.4 e drizzle-kit 0.31.11 (versões fixas), só no adaptador do D1; migrações aplicadas pelo **Wrangler** (`MODELO_FISICO.md`) | [VALIDADO, Q-063 e D-045] |
| Tarefas agendadas do sistema | **Cron Triggers** | [VALIDADO, D-002] |
| Servidor MCP | Worker no mesmo projeto, como **adaptador fino** sobre o domínio. MCP remoto via HTTP (*streamable*), com OAuth (`workers-oauth-provider`) ou token Bearer. Não usar o caminho `McpAgent`, já marcado como legado pela Cloudflare. *(17/12/2026, BM-F2-02: o caminho atual é o `createMcpHandler` do pacote `agents`, sem sessão, com o SDK do MCP versão 2. As versões se fixam na fase 3.)* | [PROPOSTA aceita, D-006] |
| Contratos (formatos de entrada e saída) | **Zod 4** (4.6.7, versão fixa), no pacote `contracts`; o JSON Schema da API e do MCP sai do próprio Zod. API com **Hono** e `@hono/zod-openapi` (fase 3). Ver `CONTRATOS.md` | [PROPOSTA, D-047] |
| Frontend | React + TypeScript, interface responsiva, Tailwind + biblioteca de componentes (por exemplo, shadcn/ui), hospedado no Cloudflare | [VALIDADO, D-027] |
| Autenticação web | **Cloudflare Access** com login Google (confirmar o limite do plano gratuito). O MCP tem OAuth ou token próprio | [VALIDADO, D-027] |
| Notificações | Telegram Bot API (`sendMessage`) pelo Worker. E-mail opcional | Telegram: [VALIDADO, D-023]. E-mail e a lista de avisos: configuração, valores padrão na Q-004 |
| Conta Cloudflare | Dedicada ao mHBOS; o usuário configura | [VALIDADO, D-028] |

**Limites do plano gratuito (conferidos em 07/12/2026, valem por conta):**
- 100 mil requisições por dia nos Workers.
- 10 ms de CPU por chamada.
- D1: 10 bancos de 500 MB, 5 GB no total, **5 milhões de linhas lidas e 100 mil linhas escritas por dia**.
- Desde 01/09/2026, **estourar o limite faz as consultas ao D1 falharem até 00:00 UTC (21h em Brasília)**.

**Workers Paid:**
- 10 milhões de requisições por mês.
- Até 5 min de CPU por chamada; até 15 min nos Cron Triggers.
- D1 com 25 bilhões de linhas lidas e 50 milhões de linhas escritas por mês.

O D1 cobra **linhas percorridas**, não linhas devolvidas: **toda consulta frequente precisa de índice.** (D-003)

**Medido no D1 local com três anos de histórico (17/12/2026, D-045):** um dia de uso estimado gasta 1,7% das linhas lidas e 2,7% das escritas do plano gratuito (com os indicadores da D-046). As consultas seguem as regras do `MODELO_FISICO.md` §6, e cada consulta-chave tem um teto de linhas lidas (F-11).

---

## 4. Componentes

```text
┌──────────────────────── CLOUDFLARE (24h) ────────────────────────┐
│  Web UI (React)  ──►  API  ──►  NÚCLEO DE DOMÍNIO  ──►  D1       │
│                         ▲        (regras, estados, sugestões,    │
│  Servidor MCP ──────────┘         histórico, motor de execução,  │
│                                   motor de lembretes)            │
│  Cron Triggers: recorrências, lembretes, prazos, fechamento mês  │
│  Notificador: Telegram / e-mail                                  │
└──────────▲──────────────────────────▲────────────────────────────┘
           │ consulta a cada ~30 s     │ MCP (HTTP + auth)
┌──────────┴──── COMPUTADOR DO USUÁRIO (9h–17h) ───────────────────┐
│  Canal próprio (servidor MCP local, stdio) ──► sessão Claude Code │
│  Plugin oficial do Telegram ──────────────────► mesma sessão      │
└──────────────────────────────────────────────────────────────────┘
┌──────────────── NUVEM ANTHROPIC ────────────────┐
│  Rotinas: 7h (briefing) e 19h (fechamento)       │
└──────────────────────────────────────────────────┘
```

---

## 5. Modelo de domínio (entidades)

**Tudo são processos na mesma estrutura** (etapas, pontos de ancoragem, agente), **agrupados por setor**: os setores são a área interna, que a empresa cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing), e cada Modelo de Processo pode dizer o seu setor (D-058). Os blocos abaixo dividem os dados, não o sistema: o núcleo são Fundação, Contatos e marcas, Projetos e entregáveis, Biblioteca, Execução e Agenda; as outras partes são específicas, e o núcleo não aponta para elas.

**O modelo de dados tem três camadas:** o `MODELO_CONCEITUAL.md` (todas as coisas que o sistema guarda, os dados de cada uma e as ligações, em linguagem de negócio) e o **`MODELO_LOGICO.md`** (cada tabela e coluna com tipo, obrigatoriedade, regras, únicos e índices, independente de banco; gerado de `modelo_logico/`, D-044, validado em 17/12) e o **`MODELO_FISICO.md`** (o esquema Drizzle gerado do lógico, as migrações do D1 e a medida das consultas com três anos de histórico; D-045, validado em 17/12). Os números de meses passados para análise vêm do **fechamento mensal de indicadores**, guardado numa tabela pequena à parte (`indicador_mensal`, D-046, §5.5). O formato de Modelos, Processos Aplicados, Tarefas e Pontos está em `MODELO_PROCESSOS_E_TAREFAS.md`. Resumo dos blocos:

| Bloco | O que guarda |
|---|---|
| Fundação | Atores (pessoa, agente, sistema, cliente externo), credenciais, histórico completo, eventos do sistema, configurações, campos personalizados, **sugestões**, regras de lembrete e notificações |
| Contatos e marcas | Contato (lead, cliente, ex-cliente; **a empresa é o contato interno**), com etiquetas (por exemplo, `parceiro`) e ficha em texto; marcas |
| Comercial | Funis e etapas, oportunidades, propostas (com versões), itens, parcelas, aberturas, modelos de condições e de página, formulários |
| Contratos e pagamentos | Contratos (com pausar e finalizar, D-041); **parcelas com prazo e marcação de paga**, cadastradas à mão ou por JSON (D-041, D-043); previsão de entregáveis; **o lado do pacote de cada entregável** (de que pacote, em que período, do pacote ou extra, D-058); medições de período e de entrega, com os ajustes (D-038, D-043); modelo de estrutura de pastas |
| Projetos e entregáveis | Projetos (opcionais), links, notas, **entregáveis** e tipos de entregável (D-038) |
| Biblioteca | Serviços (D-058), Modelos de Tarefa e de Processo (versões imutáveis), Skills, ferramentas, fontes de dados, setores (áreas internas), gatilhos por evento |
| Execução | Processos aplicados (com **dono**, D-037), ajustes, tarefas, pontos de ancoragem, itens de validação, execuções, sessões do agente (a ferramenta escolhida na lista, D-055, D-058), ligações entre processos (D-049) |
| Agenda | Rotinas, ocorrências, compromissos |
| Social media (**opcional**, em duas partes, §5.3) | Tipos de conteúdo, pilares, regras de alternância, **publicação como complemento do entregável** (D-038) |
| Reuniões | Reuniões, decisões, perguntas em aberto |
| Área do cliente | Só a preparação: comentários, ator `cliente_externo` e credenciais (D-034) |

### 5.1 Condições comerciais configuráveis [VALIDADO, D-031]
- **Cadastro único:** contato/lead → oportunidade → cliente. Um lead precisa de **um identificador qualquer**.
- Várias oportunidades e propostas por contato ao mesmo tempo.
- **Proposta:** itens livres com valores, com a **opção de mostrar ou esconder a decomposição** ao cliente, e **versões** (D-037). As páginas que o cliente vê ficam na **Área do cliente** (D-034), com um modelo geral e variações por serviço.
- **Contrato:** nasce da proposta aceita, como rascunho. Pode ser **pausado** (suspende só a produção: a rotina do pacote não cria os previstos; as parcelas ficam) ou **finalizado** (encerra; sem outro contrato ativo, o cliente vira ex-cliente). Aviso de fim de vigência 30 dias antes, configurável (D-041, D-043).
- **Sem termos comerciais fixos no código:**
  - parcelas cadastradas à mão no contrato (ou por JSON, P14): descrição, valor, prazo, pago ou não e data do pagamento (Q-077, Q-078). **A parcela vence por data** (D-043): no contrato com recorrência, as mensalidades; no contrato sem recorrência, depois de uma **medição** (§5.2). Não há gatilho;
  - periodicidade opcional por item, só informativa (por exemplo, "por mês"). A produção por período vem da previsão de entregáveis e da rotina do pacote (D-038). As mensalidades **não** são geradas sozinhas (Q-078);
  - modelos de condições comerciais nas Configurações;
  - **campos personalizados** em cliente, proposta e contrato.
- ~~Financeiro completo no MVP~~ → **substituído pela D-041:** só o controle de pago ou não pago das parcelas. Nota fiscal, impostos, contador, contas a pagar, fluxo de caixa e custos ficam fora. Renovação e reajuste de contrato são manuais; o sistema só avisa antes do fim da vigência.
- **Fora do sistema:** módulo administrativo (o administrativo é feito por processos), Demandas, Finanças PF.
- **Pagamento:** confirmação manual. A exigência de assinatura no aceite é uma configuração.
- **Serviços:** cadastro livre, que começa vazio, e cada empresa cadastra o que vende. Exemplo da Agência Exemplo: identidade visual; social media (contínuo e pacote); sites e landing pages; vídeos (edição e institucional); papelaria digital.

### 5.2 Entregáveis [VALIDADO, D-038]
- O **entregável** é a unidade comum de tudo o que a empresa produz, para clientes e para ela mesma: post, carrossel, vídeo, logo, site, peça de papelaria. Situação: previsto → em produção → pronto → entregue (ou cancelado). **Pronto e sem data é reserva.** "Válido até" é opcional.
- **Tipos de entregável:** cadastro livre do usuário. O tipo é opcional.
- **Previsão no contrato (opcional):** um item pode prever um **pacote por período** (tipos e quantidades), uma **entrega única** ou nada. A **rotina do pacote** cria os entregáveis previstos de cada período.
- Cada entregável é **do pacote** ou **extra**. O extra tem um motivo de uma lista aberta nas Configurações, mais "Outro", com texto livre. Isso fica no **entregável do pacote**, do lado do contrato: o entregável não sabe que o contrato existe (D-058).
- **Medição de período (fechamento do pacote):** o sistema mostra previsto × entregue × extras por tipo, e o usuário decide cada diferença (passa adiante, perde, compensa, cobra ou outra), com justificativa. Uma preferência padrão só pré-preenche. O extra **cobrado** vira uma parcela que você adiciona no contrato, e a parcela guarda o ajuste que a originou (Q-079, D-043).
- **Medição de entrega (contrato sem recorrência, D-043):** acontece numa **data definida no registro do contrato** ou **depois de entregas, parciais ou totais**. A parcela pode apontar para a medição. Você marca na medição quais entregáveis ela espera (alguns = parcial; todos = total); quando eles são entregues, o sistema avisa que ela pode ser fechada; ao fechar, o prazo da parcela passa a ser a data do fechamento, e você pode mudar (Q-084).
- **Publicação:** complemento de rede social do entregável, quando o social media está ligado para aquela marca (§5.3). Quais tipos de entregável viram publicação é uma configuração do social media (`tipos_que_viram_publicacao`, D-058).
- **Telas:** tela única de entregáveis (§13).

### 5.3 Social media [D-030, respostas validadas]
- **Opcional, em duas partes independentes** (21/12/2026), cada uma ligada ou desligada nas Configurações (§17):
  - **social media da empresa:** vale para a marca da própria empresa (começa ligado);
  - **social media para clientes:** vale para as marcas dos clientes (começa desligado).
  Por exemplo: uma padaria liga só a da empresa; uma empresa que não posta nada desliga as duas, e nenhuma tela de posts aparece. Nada do núcleo (tarefas, processos, contratos, parcelas, entregáveis) depende do social media.
- **Desligar não apaga nada:** os tipos, pilares, regras e publicações ficam guardados e só deixam de aparecer. Ao ligar de novo, eles voltam.
- Novas entidades:
  - **Marca** (um cliente pode ter várias; a empresa também tem a sua);
  - **Publicação**, o **complemento de rede social de um entregável** (D-038): rede, perfil, tipo de conteúdo, pilar, legenda, descrição do visual, link da publicação e métricas opcionais. As datas e a situação (previsto → em produção → pronto → entregue) são do entregável.
- MVP: **Instagram**. Métricas padrão: **curtidas, comentários e salvos**, todas opcionais e configuráveis. Sem importação de histórico por enquanto.
- Tipos, pilares e **regras de alternância** são configuráveis por marca. O sistema alerta quando uma regra é violada. O agente sugere pautas e analisa o desempenho.
- A estratégia de conteúdo é definida de forma **consultiva**, por um Modelo de Processo próprio.

### 5.4 Área do cliente [VALIDADO, D-034]
- A **Área do cliente** é um **app de frontend separado** (`apps/portal`, endereço próprio), com tudo o que o cliente vê: propostas (envelope, proposta, onboarding e briefing), cópias de contratos, entregas finais e aprovações. **Fica fora do MVP do sistema principal**, mas será trabalhada à parte.
- **O sistema principal não renderiza páginas públicas.** No MVP, ele só deixa a **interface pronta**: a superfície pública/portal da API, com escopo por cliente; o ator `cliente_externo`; e o modelo de dados de entregas, comentários e itens de validação com origem (`usuario` ou `cliente`).
- O portal nunca acessa o banco direto: usa a mesma API (anti-requisito em §15).
- **Acesso:** uma conta por cliente, com um único nível (o cliente vê tudo o que é dele). A forma de login fica para quando o portal for construído (Q-060). Leads recebem o link individual da proposta.
- **A resposta do cliente nunca libera um ponto de ancoragem sozinha:** ela entra como item de validação com origem `cliente`, e quem libera é o usuário.

### 5.5 Indicadores e fechamento mensal [VALIDADO, D-046]
- **Fechamento:** na data configurada (`dia_fechamento`, padrão dia 1º), às 03h, o Cron calcula os indicadores ligados do mês anterior e grava em `indicador_mensal`, num lote só, com o histórico. Idempotente: mês com números não é fechado de novo.
- **Regras de contagem:** produção pela data da entrega; financeiro pela data em que o dinheiro chegou; comercial pela data em que a negociação fechou ou a proposta foi enviada. O atraso de pagamento é um indicador próprio (`em_atraso_centavos`).
- **Leitura:** meses passados vêm da tabela; o mês em andamento é calculado na hora, com as mesmas contas, só com o mês.
- **Refazer um mês:** ação do usuário (registro feito com atraso); os números antigos ficam no histórico.
- **Catálogo:** 13 indicadores de comercial, financeiro e produção (D-046). Cada um é uma função do núcleo; ligar e desligar fica nas Configurações (`indicadores_ligados`).
- **Ferramenta externa** (por exemplo, Fabric): lê a tabela do fechamento ou uma cópia exportada, nunca consultas pesadas no banco em uso, porque elas contam no mesmo limite diário do D1.

---

## 6. Máquinas de estado [VALIDADO, D-027]

### Tarefa
```text
bloqueada ──(anterior concluída e nenhum ponto pendente antes)──► pronta
pronta ──(entrada obrigatória ausente)──► aguardando_entrada ──(entrada disponível)──► pronta
pronta ──► em_andamento ──► concluida               (executada por pessoa)
pronta ──(reservada pelo Claude)──► em_andamento ──► concluida_por_ia
concluida / concluida_por_ia ──(refazer, escolhida no ponto reprovado)──► pronta
qualquer estado não concluído ──(dispensar, só o usuário, com motivo)──► dispensada   (D-037)
```
- **"Pronta para IA"** é uma condição **derivada**: estado `pronta` **e** `modo = ia`. O modo é escolhido por tarefa no processo aplicado e pode mudar depois (D-029).
- **Reserva:** os campos `reservada_por` e `reservada_ate` funcionam como um empréstimo com expiração (por exemplo, 15 min). Uma reserva vencida volta para a fila. Isso evita que duas sessões peguem a mesma tarefa.
- **Atrasada** é uma condição **derivada** do prazo, como no Marco 01 (I-40).
- **Falha da execução (D-054):** quando uma execução termina como falha, a tarefa volta a `pronta`, com o motivo, e o processo continua aberto. Ela volta em modo IA até o limite `tentativas_ia` do Modelo (padrão 1); depois, segue em modo manual (D-029). Não há estado de erro: "com falha" é condição derivada, como "atrasada".
- **Ligação término → término ou início → término (D-049):** a última tarefa do processo fica `bloqueada` até a condição da ligação se cumprir.

### Ponto de ancoragem (em uso)
```text
inativo ──(todas as tarefas do trecho concluídas)──► aguardando_validacao
aguardando_validacao ──(todos os itens de validação ok)──► aprovado
aguardando_validacao ──(reprovado)──► reprovado ──(refazer tarefas escolhidas)──► inativo
qualquer estado ──(ajuste "liberar_ponto" com justificativa)──► liberado_forcado
```
**Aprovado** e **liberado_forcado** liberam a primeira tarefa do trecho seguinte.

**Ponto em aberto (D-053):** o prazo de validação é **opcional** e depende do processo; quando existe, conta desde que o ponto fica `aguardando_validacao`, e passar dele torna o ponto "vencido" (condição derivada). Com ou sem prazo, **todo ponto em aberto é uma pendência**: o agente revisa todos, todo dia, e avisa você de todos até cada um ser decidido, os vencidos primeiro. **Nada é decidido sozinho.** O agente grava no ponto o **preparo** (contexto, opções e recomendação). Os pontos são vistos em quatro ritmos: na hora, manual, pela varredura do sistema (sem modelo) e no Scrum diário, preparado pela rotina das 7h (D-053).

**Ponto com testes [VALIDADO, D-042] — os testes vêm desligados; só existem num ponto se você configurar:**
```text
inativo ──(trecho concluído)──► os hooks rodam na hora
   hook falhou, ainda há tentativas ──► as tarefas do hook voltam a pronta, com o motivo; o ponto continua inativo
   hook falhou, tentativas esgotadas ──► aguardando_validacao (ao_esgotar = passar_para_mim) ou parado (ao_esgotar = parar)
   todos passaram ──► aprovado (liberar_sozinho e nenhum item manual) ou aguardando_validacao
parado ──(o usuário libera, manda refazer ou abre sessão de ajuste)──► liberado_forcado ou inativo
```
Tarefa: `concluida / concluida_por_ia ──(hook do ponto falhou)──► pronta`, com `motivo_reabertura`. A falha de um hook não é reprovação e não conta em `tentativas`. Cada rodada de um hook fica registrada (Resultado de teste). Formato em `MODELO_PROCESSOS_E_TAREFAS.md` §3b; compatibilização na D-042.

### Processo Aplicado
Os estados principais do Marco 01 continuam: **planejado → em_andamento → concluido**.

Mais o estado **dispensado** (D-037): só o usuário dispensa, com motivo. Serve sobretudo às ocorrências de rotina que não fazem sentido num período (Marco 01, I-39 e I-40).

Há também condições **derivadas**, exibidas e não armazenadas como estado:
- `aguardando_validacao` (há um ponto em validação);
- `bloqueado` (há uma entrada ausente);
- `atrasado`.

Um processo **não tem estado de erro** (D-054): enquanto alguma tarefa não terminar bem, ele continua `em_andamento`. Processos podem estar ligados entre si no padrão do MS Project (D-049, §7 item 8).

### Sugestão (antes "pacote de alterações", D-037)
```text
pendente ──► aprovado (todos os itens aplicados)
         ──► parcialmente_aprovado (alguns itens aplicados)
         ──► rejeitado
```
Cada item tem o próprio status. **Só itens aprovados são aplicados**, numa transação, com evento de histórico apontando a origem.

---

## 7. Motor de execução de processos (regras determinísticas)

1. **Aplicar um processo:**
   - copiar o Modelo (snapshot, com a versão);
   - registrar os parâmetros e o **dono** (um cliente ou a empresa; com a empresa, a área é obrigatória; o projeto é opcional, D-037);
   - aplicar os ajustes informados (editor, texto/prompt via sugestão, ou JSON), todos validados contra o esquema;
   - calcular os prazos.
2. **Liberação:** a tarefa N fica `pronta` quando a tarefa anterior está concluída **e** não existe ponto de ancoragem pendente entre elas. O primeiro trecho é liberado no início do processo.
3. **Resolução de entradas:**
   - resolver as ligações (`{{tN.saidas.x}}`, `{{parametros.x}}`, `{{fonte.caminho}}`) no momento da liberação;
   - se faltar uma **entrada obrigatória**, a tarefa vai para `aguardando_entrada`, e o sistema indica o processo ou cadastro que produz aquela entrada (D-018);
   - variáveis dentro das instruções também são resolvidas pelo sistema.
4. **Acionamento dos pontos:** quando todas as tarefas do trecho estão concluídas, o ponto vai para `aguardando_validacao`, e uma notificação é enviada (§10). Num ponto com testes configurados, os hooks rodam antes (D-042, §6).
5. **Reprovação:** o usuário escolhe quais tarefas do trecho reabrir (refazer) ou abre uma **sessão de ajuste**. Cada tentativa incrementa `tentativas` e entra no histórico.
6. **Prazos** (D-015):
   - datas calculadas a partir da data de início, da duração padrão de cada tarefa e do prazo de validação de cada ponto;
   - **recálculo** das datas seguintes quando houver atraso;
   - aviso se o prazo final ficar em risco;
   - dias úteis ou corridos e recálculo automático ou proposto são configurações (D-025); os valores padrão ainda faltam (Q-025);
   - âncora, direção e tipo de prazo: §7.2 (D-033).
7. **Recorrência:** o Cron Trigger gera as ocorrências (Processos Aplicados ou Tarefas) de forma **idempotente**, com chave única de rotina mais período, para nunca duplicar.
8. **Ligações entre processos** (D-049): ao aplicar um processo cujo Modelo declara processos ligados, o sistema cria cada um como `planejado`, com a ligação (tipo e folga em dias). **Término → início:** B começa quando A fica `concluido`, mais a folga. **Início → início:** B começa quando A fica `em_andamento`, mais a folga. **Término → término** e **início → término:** a última tarefa de B fica `bloqueada` até A terminar (ou começar), mais a folga. A ligação também pode ser feita à mão entre dois processos aplicados, por ajuste ou sugestão. A data que vem da ligação é a âncora de B (origem `ligacao`, D-033).
9. **Camada rasa** (D-048): um processo criado por efeito ou por ligação de um processo que já foi criado assim não cria um terceiro nível. O limite fica nas Configurações (`profundidade_max_processos`, padrão 2), e passar dele vira aviso para você, sem criar nada.
10. **Falha de uma tarefa** (D-054): a execução fica como falha, com o motivo; a tarefa volta a `pronta` (em IA até `tentativas_ia`, depois manual) e o evento `tarefa_falhou` pode disparar um processo, se você configurou um gatilho para ele.
11. **Saída conferida** (D-051): `entregar_resultado` confere as saídas contra o formato declarado na tarefa antes de gravar. Fora do formato, nada é gravado e a execução conta como falha, com o motivo.

### 7.1 Modo de execução por tarefa [VALIDADO, D-029]
- `modo` (`manual` ou `ia`) é atributo da **Tarefa** no Processo Aplicado. O Modelo de Tarefa traz `modo_padrao` (padrão: **manual**) e `apta_para_ia`.
- O modo muda na aplicação e depois dela, por tarefa ou em lote, pelo ajuste `alterar_modo`, registrado no histórico. Não muda com a tarefa `em_andamento` ou reservada.
- **Fila de IA:** `estado = pronta` **e** `modo = ia`.
- **Falha da IA** (`reportar_falha`): a tarefa volta a `pronta`, com o motivo registrado e o usuário avisado. Volta em modo `ia` até o limite `tentativas_ia` (padrão 1) e depois em `manual` (D-054); com o padrão, volta direto em manual.
- **Tarefas mistas** devem ser divididas em duas.
- **Painel de contexto:** as mesmas entradas resolvidas, mostradas à pessoa (links, cópia, prompt) e entregues à IA (MCP).

### 7.2 Agendamento de processos [VALIDADO, D-033]
- Cada Processo Aplicado tem:
  - `ancora` (`inicio`, `entrega` ou `nenhuma`);
  - `origem_ancora` (`manual`, `evento`, `recorrencia` ou `registro`);
  - `direcao` (`para_frente` ou `para_tras`);
  - `tipo_prazo` (`rigido` ou `flexivel`).
  O Modelo de Processo traz os valores padrão.
- **Dono cliente (externo)** → prazo `rigido` por padrão. **Dono empresa (interno)** → `flexivel` por padrão. O padrão é alterável caso a caso.
- **Para trás:** o sistema calcula o início de cada tarefa a partir da entrega e avisa se esse início já passou.
- **Rígido:** atraso gera alerta de risco e sugestão de recálculo. **Flexível:** atraso reagenda, com aviso leve.
- **Sem âncora:** o processo vai para o **backlog interno** (prioridade e data-meta opcional), fora do calendário.
- **Prioridade:** no briefing e na fila, o trabalho **externo rígido vem primeiro**.
- **Encadeamento agenda → posts:** a agenda dá data aos **entregáveis** do mês (D-038), e cada um aplica "Gerar post" com âncora na própria data, para trás.

---

## 8. Integração com o Claude

### 8.1 Regras de uso da conta Pro [VALIDADO / restrição externa, D-007]
- O login OAuth das contas Free, Pro e Max é **exclusivo** do Claude Code e do Claude.ai. Usá-lo em qualquer outro produto, **inclusive no Agent SDK**, viola os Termos de Uso (conferido em 07/12/2026).
- **Proibido:** Agent SDK com a conta Pro; programa externo que controle o Claude Code.
- **Permitido:** Claude Code e Claude.ai usando o MCP do sistema, `/loop`, canais e rotinas (recursos oficiais).
- O agente sempre ativo 24 horas (VM ou harness) é fase futura.
- **Em estudo (18/12/2026, Q-090, D-052):** usar também o Codex, o sistema escolher a ferramenta de cada tarefa pela cota, e o executor chamar o Claude Code original sem tela (`claude -p`), logado na sua assinatura, numa VPS 24h. A página oficial da Anthropic conferida em 18/12/2026 aceita o `claude -p` com a assinatura (gasta o limite dela) e continua proibindo o login da assinatura no Agent SDK e em programas de terceiros. **Até você decidir, vale esta seção como está.**
- **Decidido em 21/12/2026 (D-057):** o agente pode ser o Claude Code ou o Codex, conforme o botão "ferramenta preferida" das Configurações. O Claude Code é acordado pelo canal; o Codex, por um iniciador no mesmo computador (§8.3). Antes de construir o iniciador, conferir as regras da OpenAI para o Codex com a assinatura.

### 8.2 Ferramentas MCP [PROPOSTA — catálogo de operações e portas, `CONTRATOS.md` §7 e §8]
Toda chamada é **autenticada** e registrada no histórico com o ator do agente (tipo `agente`, Q-091). Cada ferramenta é uma operação do catálogo, com o mesmo contrato da tela e da API; o catálogo diz o que o agente faz direto, o que vira sugestão e o que ele não faz (CT-33). A tabela abaixo é o resumo. As ferramentas, com as descrições que o agente lê e as dicas do MCP, saem do catálogo (`contratos/portas/mcp.json`, CT-41).

| Grupo | Ferramentas |
|---|---|
| Contexto e leitura | `resumo_do_dia`, `listar_pendencias`, `o_que_mudou_desde(cursor)`, `listar_eventos`, `obter_processo`, `obter_contato`, e as leituras genéricas `obter_registro` e `listar_registros` (CT-40), recursos de leitura (glossário, biblioteca de modelos) |
| Fila de IA | `iniciar_sessao(ferramenta, acionada_por)` e `encerrar_sessao(id, motivo)` (a sessão do agente, D-055), `listar_tarefas_prontas_para_ia`, `assumir_tarefa(id)` (reserva), `obter_contexto_da_tarefa(id)` (contrato, entradas resolvidas e passo atual), `entregar_resultado(id, saidas, ferramenta, modelo, consumo)`, `reportar_falha(id, motivo)` |
| Pontos de ancoragem | `listar_pontos_pendentes` (com os vencidos primeiro, D-053), `preparar_ponto(id, preparo)` (grava o contexto, as opções e a recomendação do agente, D-053), `obter_ponto(id)` para montar o material de revisão, já com o preparo. **Liberar um ponto é ação humana**: o Claude não aprova pontos (Q-016). Exceção (D-042): o **sistema** libera um ponto sem itens manuais quando todos os testes passam, só se você configurou o ponto assim |
| Processos ligados | `ligar_processos(anterior, seguinte, tipo, folga)`: liga dois processos aplicados no padrão do MS Project (D-049). Pelo MCP, entra como sugestão (D-037); na tela, como ajuste `ligar_processo` |
| Reunião | `abrir_reuniao` (devolve o briefing), `registrar_ata(...)` (cria a sugestão pendente) |
| Sugestões | `sugerir_alteracoes(sugestao)`, `sugerir_processo(dono, projeto?)`, `sugerir_ajustes_processo(id, ajustes)`. Todas criam uma sugestão pendente (D-037). `sugerir_alteracoes` aceita qualquer operação do catálogo, em JSON: é a mesma entrada por JSON da tela (P14, D-043) |
| Escrita | As outras operações com nome que o agente pode chamar (`aplicar_processo`, `criar_proposta`, `planejar_entregavel`…), cada uma com a sua ferramenta, e os cadastros pelas ferramentas `ver_cadastros` e `operar_cadastro` (CT-41). Ele faz direto só o que não mexe em nada de ninguém; o resto vira sugestão sozinho (CT-33). Cada chamada que grava leva uma chave de repetição (CT-35). As operações que o agente não faz não viram ferramenta |

**Regras:**
- `entregar_resultado` é **idempotente**: a mesma entrega repetida não duplica.
- **Contexto por tarefa (D-051):** cada tarefa começa numa sessão nova (`novo`, padrão), a não ser que a tarefa diga `continua`; aí o agente segue na mesma sessão da tarefa anterior do mesmo processo. Ele para em ponto de ancoragem, passo humano, entrada ausente ou no limite por execução (D-020).
- `entregar_resultado` recebe, além das saídas, a ferramenta, o modelo e o consumo informado pela ferramenta, e confere as saídas antes de gravar (D-051).
- **Ponto com testes (D-042):** o Claude só para no ponto quando o ponto espera o usuário. Se um hook reabre uma tarefa de IA, ela volta à fila com o motivo, que `obter_contexto_da_tarefa` mostra, e o Claude corrige na mesma sessão. `entregar_resultado` devolve o resultado dos hooks quando a entrega fecha o trecho.

### 8.3 Acionamento (D-023) [VALIDADO]
1. **Automático — canal próprio**, das 9h às 17h, com o Claude Code aberto no computador:
   - o canal é um servidor MCP local (stdio), iniciado junto com o Claude Code;
   - consulta `GET /api/eventos?desde=<ordem do último aviso visto>` a cada ~30 s, com token. Isso **não gasta cota do Claude**;
   - para os avisos que pedem trabalho do agente (tarefa da IA pronta, ponto esperando você, ponto aprovado, tarefa da IA que falhou e voltou à fila; CT-42), emite `notifications/claude/channel` com uma frase fixa e os dados de roteamento (`tipo`, `tabela`, `id`, `ordem`), nunca texto de cliente. Os outros avisos servem aos lembretes, aos gatilhos e ao Telegram, e não acordam o agente;
   - persiste a ordem localmente e só a avança depois de avisar a sessão;
   - é de mão única: sem ferramentas e sem repasse de pedidos de permissão. Não funciona no modo sem tela (`claude -p`): o Claude Code só carrega canais numa sessão interativa (BM-F2-06, Q-090);
   - **com o Codex escolhido no botão (D-057, D-058):** um iniciador no mesmo computador e no mesmo horário faz a mesma consulta e, para os mesmos avisos, abre o Codex pelo Codex App Server (`codex app-server`) com o mesmo pedido; o Codex usa o mesmo servidor MCP do mHBOS. Os dois programas olham o botão "ferramenta preferida", e só o da ferramenta escolhida age. Os dois são conectores fora do núcleo (P12): o núcleo só publica os avisos. A ferramenta é escolhida na lista `ferramentas_ia`, que você edita, e a configuração `conector_por_ferramenta` diz qual conector acorda cada uma (D-058);
   - o Claude reage chamando as ferramentas da fila pelo MCP.
   - Durante a prévia, é carregado com `--dangerously-load-development-channels`. **O `--dangerously-skip-permissions` é proibido.**
   - **Sem limite de quantidade de execuções.** O teto é a cota de uso do Pro.
2. **Humano — mensagens** (hoje, o Telegram, pelo plugin oficial do Claude Code; a resposta vai para a ferramenta escolhida, D-058, e como o Codex recebe fica na Q-090):
   - o sistema avisa pelo bot;
   - o usuário responde, inclusive pelo celular, e o plugin leva a mensagem à sessão;
   - **não é usado para acionamento automático**: o plugin só repassa mensagens de contas pareadas, e mensagens enviadas pelo próprio bot não chegam à sessão.
3. **Gestão — rotinas na nuvem** (da ferramenta escolhida no botão, D-058; como o Codex as roda fica na Q-090):
   - 7h (briefing) e 19h (fechamento);
   - a rotina das 7h também revisa todos os pontos em aberto e grava o preparo de cada um, para o Scrum diário (D-053);
   - os processos estratégicos marcados por horário (oportunidade, retrospectiva) **não têm rotina própria**: o Cron do sistema cria o processo na data, e as tarefas de IA dele são feitas dentro da rotina das 7h ou das 19h, conforme o Modelo (D-053). O uso fica em duas rotinas por dia;
   - limite do Pro: **5 rotinas por dia**; recurso em prévia.
   - Rotinas **não** são usadas para encadear tarefas: a retomada depois de um ponto é disparada pela aprovação do usuário ("Aprovar e continuar com o agente", que vai para a ferramenta escolhida, D-058).
4. **`/loop`:** alternativa sem código ao canal, mas executa o prompt a cada intervalo mesmo com a fila vazia, e gasta cota. Usar só como paliativo.

### 8.4 Permissões do Claude Code
- Lista de permitidos: **apenas as ferramentas MCP do mHBOS** (e os conectores necessários aos passos).
- Sem shell e sem apagar arquivos para a sessão de execução.

### 8.5 Conectores nos passos (D-019)
- O sistema **não integra** com ferramentas externas de criação (Figma etc.). Ele guarda a configuração do passo: ferramenta do catálogo, instruções para IA e para pessoa.
- Na execução, o Claude usa o conector se ele estiver disponível no ambiente dele. **Se não estiver, ele usa `reportar_falha`, e a tarefa volta como manual**, com o roteiro guiado para a pessoa (D-029, §7.1).
- Ferramenta de design de interesse: **Figma Pro com MCP**. Verificar se o MCP permite criar ou apenas ler.
- Canva fora por agora.

### 8.6 Skills [VALIDADO, D-032]
- **Padrão** em todo Modelo de Tarefa (`usa_skills = sim`), **não obrigatório**, desativável no Modelo ou na tarefa.
- Ficam guardadas na **pasta `skills/` do repositório**: o clone local é a pasta no disco, e o GitHub guarda as versões. Formato: `SKILL.md` mais arquivos de apoio leves.
- O **executor local** (Claude Code no computador, D-021) as usa nativamente. O sistema cadastra nome, descrição e caminho, e exibe o conteúdo, atualizado automaticamente a cada envio ao GitHub.
- **Sem o app do Google Drive para computador.** O Drive é usado só pela API: a integração do servidor (pastas de clientes, D-024) e, se for útil numa tarefa, o conector do Claude (esclarecimento do usuário, D-037). O serviço de arquivos fica só no conector: no núcleo, os nomes são genéricos (`pasta`, `id_externo`), para dar para trocar de serviço um dia sem mexer no resto (D-058).

---

## 9. Reunião assistida (MVP) [VALIDADO no MVP; desenho em PROPOSTA, D-010]

1. Botão **"Iniciar reunião"** na UI: abre o agente da ferramenta escolhida (D-058; com o Claude, o Projeto da empresa) com uma mensagem curta. Se não for possível pré-preencher pelo link, copia a mensagem para a área de transferência (Q-007).
2. O Claude chama `abrir_reuniao`. **O sistema monta o briefing** de forma determinística e enxuta:
   - hoje (compromissos, prazos, atrasos);
   - semana (entregas, carga, riscos);
   - decisões pendentes (sugestões e perguntas da última reunião);
   - mudanças desde a última reunião.
3. A conversa é livre. Detalhes são buscados sob demanda.
4. Fechamento: `registrar_ata`, com decisões, tarefas, compromissos, aprendizados (notas ligadas a cliente, projeto ou processo) e perguntas em aberto. Isso gera **uma sugestão pendente**, ligada à reunião.
5. **Tela de revisão da sugestão:** aprovar tudo, aprovar item a item, editar ou rejeitar. Só o aprovado é aplicado, com rastreio da reunião de origem.

---

## 10. Motor de lembretes e notificações (P2) [VALIDADO no MVP, D-008 e D-026; a lista abaixo é de exemplos, e os valores padrão ficam para a Q-004]
- Regras determinísticas avaliadas pelos Cron Triggers. Exemplos:
  - 1 dia antes do prazo;
  - agenda do dia às 7h;
  - rotina atrasada, diariamente até ser resolvida;
  - 30 min antes de cada compromisso;
  - lista de pendências às sextas;
  - ponto aguardando validação;
  - todos os pontos em aberto, nos horários da varredura, até cada um ser decidido, com os de prazo vencido em destaque (D-053; é código, sem modelo; o preparo aparece quando já existe);
  - tarefa que falhou e esgotou as tentativas em IA (D-054);
  - contrato perto do fim da vigência (D-041; 30 dias antes, configurável, D-043);
  - medição pronta para fechar: as entregas que ela espera aconteceram (D-043);
  - testes do ponto esgotaram as tentativas; ponto liberado pelo sistema (D-042);
  - prazo final em risco.
- **Canais, como o SNS (D-058):** o sistema solta cada aviso uma vez; cada canal ligado recebe a sua cópia. Os canais são a lista `canais_aviso` das Configurações (hoje Telegram, pela Bot API, e e-mail); WhatsApp ou uma chamada a outro sistema entram como conector novo, sem mudar o núcleo. A regra de lembrete pode escolher alguns canais (vazio = todos os ligados).
- Toda notificação enviada fica registrada, uma por canal, para evitar repetição.

---

## 11. Histórico de eventos completo [VALIDADO, D-027 — substitui a I-18]
O usuário pediu um histórico **real e completo**, não parcial. A regra antiga (I-18) era de uma versão muito mais simples do sistema.

1. **Auditoria completa de mudanças.** Toda criação, alteração e exclusão (lógica), em **todas** as entidades, gera um evento numa tabela **somente de inclusão**:
   - `id, momento, ator (pessoa|agente|sistema|cliente_externo), origem (ui|mcp|cron|evento|reuniao|canal|portal), entidade, entidade_id, acao, antes_json, depois_json, diff, ref_sugestao, ref_reuniao, ref_execucao, correlacao`.
   - Nada é apagado de fato: exclusões são lógicas e ficam registradas.
2. **Versionamento completo dos Modelos.** Cada versão de Modelo de Processo e de Modelo de Tarefa fica guardada **imutável**: é possível ver, comparar e restaurar versões anteriores. Cada Processo Aplicado aponta para a versão exata que o originou, e mantém o próprio snapshot. **Só existe uma versão que vale, a atual** (Q-088, 17/12/2026): as anteriores são histórico. Um Modelo de Processo usa sempre a versão atual de cada Modelo de Tarefa; ao aplicar, a cópia congelada guarda a versão de cada tarefa, e o que já está rodando nunca muda. Salvar um Modelo de Tarefa confere os Modelos de Processo que o usam (CT-15).
3. **Configurações versionadas** (D-025): quem mudou, quando, antes e depois.
4. **Execuções registradas:** cada tentativa de tarefa (pessoa ou agente), com início, fim, resultado, entradas usadas, saídas e falhas, e, nas de IA, a ferramenta, o modelo e o consumo informado por ela (D-051). É daqui que sai qualquer controle de cota. Cada reprovação e refação nos pontos.
5. **Usos:**
   - rastreabilidade ("quem fez qual etapa, quando");
   - `o_que_mudou_desde` para o agente;
   - evidência para decidir o que automatizar (D-018);
   - linha do tempo de cada cliente, projeto, proposta e processo na interface.
6. **Não é *event sourcing*:** o estado atual continua nas tabelas normais. O histórico é o registro completo **ao lado** delas, gravado na **mesma transação** da mudança, para nunca divergir.

## 12. Segurança
- API e MCP sempre autenticados. Tokens distintos para a UI, o MCP e o canal local.
- Avisos do canal e do Telegram são só **gatilhos**: o conteúdo é sempre buscado pelo MCP. Isso evita injeção de instruções.
- Autonomia do agente por tipo de ação (Q-005). Por padrão, a escrita sensível passa por sugestão.
- Segredos (tokens do Telegram, das APIs) ficam em *secrets* do Cloudflare, nunca no código.

---

## 13. Interface
- Referência visual oficial: `REFERENCIA_UX.md` (parte 1) e `referencias/ux_referencia.png` (D-011).
- Ideias de organização das telas (barra de filtros, abas de situação, listas por dia, painel lateral): `REFERENCIA_UX.md`, parte 2. **Proposta, ainda não validada**; perguntas V-A a V-E.
- O comportamento das telas do Marco 01 continua valendo conforme `MATRIZ_MARCO01.md`.
- **Telas novas identificadas** (a desenhar, Q-028):
  - editor de Modelo de Processo com pontos de ancoragem;
  - editor do contrato de Modelo de Tarefa (passos, entradas, saídas, critérios);
  - tela de **validação do ponto** (itens, foco, refazer as escolhidas, sessão de ajuste);
  - tela de **diferença** da personalização (snapshot comparado com os ajustes);
  - **roteiro guiado** de execução (passo a passo com botões de copiar);
  - **revisão da sugestão**;
  - catálogo de ferramentas;
  - reuniões e decisões;
  - **Rotinas** (antes "Rotinas e Execuções" no Marco 01, D-037);
  - **tela única de entregáveis**, com filtros no link, resumo no topo, calendário e reserva como visões (D-038, §5.2);
  - **entrada por JSON:** colar um JSON de mudanças preparado por um LLM, que vira uma sugestão para você aprovar (P14, D-043);
  - **padrão de todas as listas:** uma tela geral com filtros, e as páginas de contexto abrindo a geral já filtrada (D-038).
- **Comportamentos de todas as telas** [VALIDADO, D-044]:
  - **edição que se cruza** (L-06): se o registro mudou enquanto você editava, a gravação não passa por cima; a tela avisa "isto mudou enquanto você editava", mostra as duas versões e você escolhe qual fica, sem perder o que digitou. Pelo MCP, o Claude recebe o mesmo aviso e relê antes de refazer;
  - **excluir** (L-08): com coisas ligadas ainda ativas, a exclusão é bloqueada e a tela diz o que falta finalizar; as partes do registro (itens, parcelas, etapas…) saem juntas.

---

## 14. Escopo do MVP e ordem de implementação [VALIDADO, D-026]
- **MVP = tudo o que foi especificado:**
  - fundação;
  - operação do Marco 01, ajustada pela matriz;
  - processos com pontos de ancoragem, contrato de tarefa e roteiro guiado;
  - fila de IA com canal próprio, Telegram e rotinas;
  - motor de lembretes;
  - reunião assistida;
  - configurações;
  - **comercial:** propostas (os dados; as páginas que o cliente vê ficam na Área do cliente, D-034), funil configurável, follow-ups, contratos (com pausar, finalizar e aviso de fim de vigência), **controle de pago ou não pago das parcelas** (D-041), integração com o Drive e processos por evento;
  - **entregáveis:** previsão por pacote, reserva, medições (de período e de entrega) e tela única (D-038, D-043, §5.2).
- **Fora do MVP:** gateway de pagamento, VM 24 horas, API paga, concorrência de tarefas e a **Área do cliente** (app à parte; o sistema principal só deixa a interface pronta, D-034).
- **Fora do sistema:** ver anti-requisitos (§15).
- **Ordem:** (1) modelagem física → (2) telas para validação → (3) pré-versão do MVP → testes com casos reais.
- Método de construção: `METODO_IMPLEMENTACAO.md` (D-028).

---

## 15. Anti-requisitos (o que NÃO fazer)
- ❌ Usar o Agent SDK ou qualquer programa externo controlando o Claude Code com a conta Pro.
- ❌ Usar `--dangerously-skip-permissions`.
- ❌ Expor o banco ao agente por um MCP genérico (por exemplo, SQL direto).
- ❌ Qualquer app (portal, integrações) escrevendo direto no banco. Tudo passa pela API (D-034).
- ❌ Núcleo ou caso de uso importando biblioteca de banco (D1, Drizzle) ou de serviço externo; rota ou ferramenta MCP escrevendo SQL; estado global compartilhado (D-036).
- ❌ Colocar regra de negócio só no frontend.
- ❌ Ramificações condicionais ou tarefas concorrentes nos processos (decisão vigente: sem concorrência por enquanto).
- ❌ Fixar o esquema de dados do cliente dentro do formato de processos.
- ❌ Usar o Telegram ou o texto dos avisos como fonte de conteúdo da tarefa.
- ❌ Inventar requisitos antes do levantamento com o usuário.
- ❌ Fixar no código termos comerciais (pacotes, recorrências, parcelamentos, vigências) — D-031.
- ❌ Criar módulos de "Gestão administrativa", "Demandas" ou "Finanças PF" (D-031).
- ❌ Construir gestão de referências dentro do sistema (catálogo, etiquetas, busca, análise de imagens). O usuário escolhe as referências e as coloca num lugar pré-definido; um app separado pode vir no futuro (D-040).
- ❌ Nota fiscal, impostos, contador, contas a pagar, fluxo de caixa ou custo por projeto. O financeiro é só "pago ou não pago" das parcelas (D-041).
- ❌ Automatizar renovação ou reajuste de contrato: são manuais. O sistema só avisa antes do fim da vigência (D-041).
- ❌ Relatórios de resultados para o cliente, pesquisas de satisfação, depoimentos ou cases de portfólio (D-041).
- ❌ Regras de publicidade em saúde ou autorizações de uso de imagem como funcionalidade do sistema: são tratadas pelo usuário (D-041).
- ❌ Operação técnica dos clientes (acessos, senhas, domínio, hospedagem) e gestão de freelancers (D-041).
- ❌ Planejamento, revisão ou capacidade da empresa como funcionalidade: são processos (D-041).
- ❌ Reintroduzir Firebase, Supabase ou um espelho de dados (D-004).
- ❌ Usar o **app do Google Drive para computador** (D-032, esclarecido no D-037). O Drive é acessado **só pela API**: integração do servidor (D-024) e, se for útil numa tarefa, o conector do Claude.

---

## 16. Pendências que bloqueiam o início do código
✅ Os itens que bloqueavam foram validados em 07/12 (D-027): estados, histórico completo, login, stack, tipos de valor e armazenamento. O método (Q-050) e a conta Cloudflare (Q-003) foram respondidos (D-028).

**Fase 2, etapas 3 e 4 (21/12/2026):** o catálogo de operações (`CONTRATOS.md` §7, CT-32 a CT-39) e as portas (§8, CT-40 a CT-43: a API, as ferramentas do MCP e o canal) estão feitos, em proposta. Falta a porta da fase 2: o usuário revisa a página `visualizacao/revisao_fase2.html`.

A etapa 2 (modelo lógico) foi validada em 17/12 (D-044, Q-085). A etapa 3 (modelo físico: Drizzle, migrações do D1 e medida) foi validada em 17/12 (D-045, Q-086). O fechamento mensal de indicadores foi validado na Q-087 (D-046) e entrou no modelo. **A fase 1 está completa**, e a bateria de testes de conformidade passou (`TESTES_CONFORMIDADE.md`). **A fase 2 (contratos, D-047) começou em 17/12:** as etapas 1 e 2 de 4 estão feitas (`CONTRATOS.md`); a Q-088 foi respondida (só existe a versão atual de cada modelo). Ficam para depois os valores padrão das configurações (Q-004, Q-025, Q-032, Q-048); detalhes em `PERGUNTAS_ABERTAS.md`.

**Arquitetura do harness (18/12/2026, D-048 a D-054):** validada, menos a D-052 (Claude Code e Codex), em estudo na Q-090. As colunas e tabelas que ela pede (ligação entre processos, preparo do ponto, contexto, modelo e tentativas da tarefa, ferramenta e consumo da execução, eventos novos) entraram nos modelos e nos contratos em 20/12/2026, depois da revisão do usuário item a item (D-055, `COMPATIBILIZACAO.md`, "Arquitetura do harness"). O banco já guarda qual ferramenta fez cada execução (Claude Code ou Codex); quem escolhe a ferramenta continua na Q-090.

---

## 17. Configurações do sistema [VALIDADO, D-025]
- Toda opção configurável fica numa área central de **Configurações**, guardada no D1, com valor padrão e alterações registradas no histórico. **Nada configurável fica fixo no código.**
- Lista atual de configurações e valores padrão: `DECISOES.md`, D-025.
- O MCP lê as configurações. Alterá-las exige ação humana ou sugestão.
- Regra de projeto: quando surgir uma dúvida do tipo "como deve funcionar X" cuja resposta varia conforme a operação, o padrão é **criar uma configuração com valor padrão**.
- **Novas em 18/12/2026 (D-048 a D-054):** profundidade máxima de processos que organizam processos (`profundidade_max_processos`, padrão 2); lista de modelos de IA (lista aberta, D-051); horários da varredura dos pontos em aberto, feita por código e sem modelo (D-053; valores padrão na Q-004). Se a D-052 for adiante (Q-090): limites de uso por ferramenta e ferramenta preferida.
- **Novas em 21/12/2026 (D-058):** lista das ferramentas de IA (`ferramentas_ia`, hoje `claude_code` e `codex`), o conector de cada uma (`conector_por_ferramenta`), os canais de aviso (`canais_aviso`, hoje Telegram e e-mail) e os tipos de entregável que viram publicação (`tipos_que_viram_publicacao`, do social media).
- **Novas em 21/12/2026 (D-030, D-025):** social media da empresa (`social_media_empresa`, padrão ligado) e social media para clientes (`social_media_clientes`, padrão desligado), independentes uma da outra (§5.3).
