# Levantamento — Comercial, Propostas, Contratos, Financeiro e Medição

**Status:** levantamento de requisitos em andamento · 07/12/2026
**Fonte:** quatro capturas de tela de um sistema de referência enviadas pelo usuário, mais as instruções faladas dele.

> **Nota de compatibilização (16/12/2026):** este é o levantamento de 07/12 e fica como registro. Partes dele foram mudadas depois: o financeiro ficou só com parcelas e a marcação de paga, sem lançamentos, contas, categorias nem fluxo de caixa (D-041); as páginas que o cliente vê são da Área do cliente, app à parte (D-034); a medição virou o fechamento do período com ajustes decididos por você (D-038). Quando houver diferença, valem `ESPECIFICACAO_TECNICA.md` e `MODELO_CONCEITUAL.md`.

> **Atenção:** do sistema de referência aproveitam-se **ideias de funcionalidade e de negócio**, e **não** a UI/UX. A referência visual oficial continua sendo `REFERENCIA_UX.md` (D-011).

---

## 1. O que o sistema de referência tem (descrição das capturas)

### Menu lateral (módulos)
- **Criar** (atalho) e **Buscar** (⌘K).
- **Módulos:** Dashboard · Demandas (com contador de pendências) · Financeiro · Finanças PF · Contratos · Propostas · Clientes · Acesso.
- Rodapé: tema claro/escuro, e o usuário com o papel (Administrador).

### Módulo Propostas
- **Duas abas:** *Propostas* (lista e editor) e *Funil de vendas*.
- **Indicadores no topo:** quantas propostas existem, quantas foram abertas pelo cliente e quantas foram fechadas. Indicador de conexão com o **Drive** e botão **+ Nova proposta**.
- **Lista de propostas:** busca por cliente, filtro por período e agrupamento por mês. Cada item mostra nome, **valor**, serviço, **"Aberta Nx · há X horas"** (rastreio de abertura pelo cliente) e status (Enviada).
- **Editor de proposta:**
  - topo: "Aberta pelo cliente 2x · última vez há 16 h";
  - **Link do cliente:** gerado a partir do nome, editável, com copiar e abrir. "Salve para ativar o link";
  - **"Pagamento confirmado"** (ação manual): *"Quando o cliente pagar, confirme aqui. O sistema cria a página de onboarding e a pasta no Drive."*;
  - **seção 01, Cliente:** nome que aparece na proposta;
  - **seção 02, Escopo:** serviço, subtítulo, "o que está incluso" (um item por linha), prazo de entrega (por exemplo, "15 a 20 dias"). Também há valor e outros campos;
  - ações: Excluir · Duplicar · Salvar alterações / Criar proposta · indicador de "Não salvo".
- **Pré-visualização ao vivo (à direita):** abas **Envelope | Proposta | Onboarding**, com alternância entre computador e celular.

### Os 3 assets gerados pela proposta (explicação do usuário)
1. **Envelope:** uma página animada (envelope que se abre) que leva ao site da proposta.
2. **Proposta:** um mini-site da proposta, gerado a partir de um padrão e preenchido com o nome do cliente, o escopo e os valores.
3. **Onboarding:** um link. Se o cliente **aceitar e pagar**, ele é levado a um **formulário de briefing** (primeira etapa do onboarding).

### Funil de vendas
- **Kanban de propostas:** Enviada → Em negociação → Fechada / Perdida. Cada coluna mostra a quantidade e a soma de valores. Os cartões são arrastados entre colunas.
- **Indicadores:** propostas no período, valor em andamento, valor fechado, **taxa de fechamento** e **follow-ups para hoje**.
- **Cartão:** cliente, valor, serviço, mês, "Aberta Nx · há X", **Abrir**, **+ Follow-up** e seletor de status.

---

## 2. Requisitos do usuário para a InovaClínicas (07/12/2026)

| ID | Requisito | Situação |
|---|---|---|
| RC-01 | **Ideias comerciais** do sistema de referência servem de base (propostas, funil, follow-ups, rastreio de abertura, automação no aceite). Não usar a UI/UX dele | Validado (direção) |
| RC-02 | **Registros comerciais são alterados por processos.** Propostas, contratos e lançamentos são registros, e as ações sobre eles acontecem **em forma de processo** (Modelos de Processo e tarefas) | Validado (direção) |
| RC-03 | **Proposta com 3 assets:** envelope animado, página da proposta personalizada (nome, escopo, valores) e link de onboarding com formulário de briefing depois do aceite e do pagamento | Validado (direção) |
| RC-04 | **Automação no aceite e pagamento:** por exemplo, criar a pasta do cliente no Google Drive e a página de onboarding | Validado (direção) |
| RC-05 | **Medição** para projetos **pontuais** e **recorrentes** (por exemplo, social media), com **parâmetros configuráveis** e sem modelo fixo agora | Validado (direção) |
| RC-06 | **Financeiro** | Validado (direção) |
| RC-07 | **Contratos** | Validado (direção) |
| RC-08 | **Interface com o Google Drive** onde for necessária, incluindo **estruturas de pastas** padrão | Validado (direção) |
| RC-09 | Tudo será detalhado depois. Agora é **levantamento** | — |
| RC-10 | **Pagamento confirmado manualmente** no MVP; integração futura | Validado |
| RC-11 | **Funil com etapas personalizáveis**, em quadro kanban | Validado |

---

## 3. Leitura do Claude: como isso se encaixa na arquitetura [PROPOSTA]

### 3.1 Registros e processos (RC-02)
- **Registros** são entidades de domínio com estado próprio: Proposta, Contrato, Oportunidade, Lançamento financeiro, Medição…
- **Processos agem sobre registros.** Uma tarefa pode declarar **efeitos** (criar ou atualizar um registro), além de produzir saídas. Exemplo: a tarefa "Montar proposta" tem como saída os dados da proposta e como efeito criar ou atualizar o registro Proposta.
- Os efeitos passam pelas **regras do domínio** (estados e validações), e não por escrita livre. Efeitos sensíveis passam por aprovação (D-005).
- Os registros também são **fontes de dados** para outros processos (`{{proposta.valor}}`, `{{contrato.escopo}}`).

### 3.2 Processos disparados por evento (RC-04)
Hoje os processos começam de duas formas: **manualmente** ou por **recorrência**. Proposta: um terceiro gatilho, **por evento de registro**.
- Exemplo: Proposta passa para **"paga"** → o sistema aplica automaticamente o Modelo de Processo **"Onboarding de cliente"**, cujas tarefas são criar a pasta no Drive, liberar a página de onboarding, enviar o briefing, criar o cliente e o projeto…
- É regra, então fica com o sistema (D-009).

### 3.3 Assets públicos da proposta (RC-03)
- O sistema hospeda **páginas públicas** (no Cloudflare), acessadas por **link com token** e geradas a partir de **modelos de página** preenchidos com dados do registro: envelope, proposta e onboarding.
- **Rastreio de abertura:** quantas vezes e quando o cliente abriu. Isso alimenta o funil e os lembretes de follow-up.
- **Aceite:** registrado pela página. **Pagamento:** confirmação manual no início (como na referência). Integração com um meio de pagamento é tema futuro (Q-044).
- **Briefing:** um formulário público, cujas respostas viram dados do cliente e do projeto, usados como fonte nos processos seguintes.

### 3.4 Funil e follow-ups
- Estágios da proposta (Enviada, Em negociação, Fechada, Perdida) são uma **máquina de estados** do registro Proposta.
- **Follow-up:** lembrete por regra (por exemplo, "proposta aberta e sem resposta há 3 dias") ou tarefa manual. Os "follow-ups para hoje" alimentam o briefing da manhã (D-008).
- Indicadores (taxa de fechamento, valores no período) são consultas determinísticas.

### 3.5 Google Drive (RC-08)
- Criar pastas e estruturas padrão é **determinístico**, então é uma **integração do próprio sistema** com a API do Drive. Isso segue a regra do D-019: integração de criação ou julgamento passa pelos conectores do Claude; integração determinística fica no sistema.
- **Modelos de estrutura de pastas** (por exemplo, `Cliente/Projeto/01-Briefing, 02-Design, 03-Entregas`) são configuráveis e aplicados por tarefas ou eventos.
- Os links das pastas criadas são guardados no Cliente ou Projeto (I-11).

### 3.6 Medição (RC-05) — hipótese a confirmar (Q-046)
- **Projeto pontual:** a medição acompanha **marcos de entrega**. Os pontos de ancoragem aprovados podem servir como marcos mensuráveis e faturáveis (por exemplo, "50% na aprovação do layout").
- **Projeto recorrente (social media):** o contrato define um **escopo por período** (por exemplo, 12 posts e 4 reels por mês). A medição mensal compara o **contratado** com o **entregue**, contando automaticamente os Processos Aplicados concluídos daquele cliente no período. A diferença indica saldo, excedente ou pendência, e alimenta o Financeiro (faturamento).
- Tudo isso é regra (D-009), calculado a partir dos processos.

### 3.7 Outros módulos vistos na referência
- **Demandas:** caixa de entrada de pedidos ou pendências. Pode ser coberta pela fila de tarefas e pela Task "Ajuste pontual" do Marco 01, ou virar um módulo próprio (Q-047).
- **Acesso:** usuários e permissões. Conversa com os atores e permissões do D-005 e com a Q-009.
- **Finanças PF:** finanças de pessoa física. Fora do escopo da InovaClínicas, salvo decisão em contrário (Q-045).
- **Dashboard:** painel de indicadores. A definir junto com os módulos.

---

## 3.8 Respostas do usuário (07/12/2026, tarde)

- **Medição:** o tema é amplo e **não deve ser decidido agora**. O sistema deve oferecer **parâmetros configuráveis** de medição, em vez de um modelo fixo. A hipótese do item 3.6 (marcos para projetos pontuais, contratado × entregue para recorrentes) fica como **um exemplo** de configuração possível, e não como regra.
- **Pagamento:** **confirmação manual** no início (MVP). A integração com meios de pagamento fica para bem mais à frente.
- **Funil de vendas:** **etapas totalmente personalizáveis**, num quadro do tipo kanban, como nos aplicativos populares de gestão de tarefas: colunas criadas, renomeadas e reordenadas pelo usuário, com cartões arrastados entre elas. Os estágios da referência (Enviada, Em negociação, Fechada, Perdida) servem só de exemplo inicial.

**Consequências (proposta do Claude):**
- O funil é um **quadro configurável**. ~~Cada etapa pode ter, opcionalmente, um significado para o sistema (aberta, ganha ou perdida)~~ **Substituído (D-035/Q-062):** as colunas são só as etapas em andamento, e ganho/perdido são ações no cartão (o negócio fechado sai do quadro). Uma mudança de etapa é um **evento** que pode disparar processos (D-024) e lembretes.
- A medição é uma **configuração por contrato ou serviço**: o que se mede, em que período, com que fonte de contagem (por exemplo, processos concluídos de um Modelo) e como é faturado.

## 3.9 Respostas do levantamento (07/12/2026, noite)

Ver **D-031**: cadastro único com leads incompletos; várias oportunidades por contato; propostas com vários itens e opção de mostrar ou esconder a decomposição; modelo geral de páginas com variações; contrato nasce da proposta como rascunho; **termos comerciais, pacotes, recorrências e parcelamentos configuráveis** ("agência é consultoria"); financeiro completo no MVP; administrativo por processos; sem Finanças PF; sem módulo de Demandas.

## 4. Entidades candidatas (para o modelo de domínio)
Proposta · Modelo de página (dos assets) · Asset público com token e rastreio de aberturas · Aceite · Pagamento (confirmação) · Follow-up · Quadro de funil e etapas (configuráveis) · Configuração de medição · Contrato (itens, cronograma de parcelas, recorrência opcional, campos personalizados) · Modelo de condições comerciais · Campo personalizado · Marca (várias por cliente) · Medição (período, contratado × entregue) · Lançamento financeiro (receita, despesa, recorrente) · Modelo de estrutura de pastas · Formulário e respostas (briefing).

## 5. Perguntas abertas
Ver `PERGUNTAS_ABERTAS.md`, Q-043 a Q-049.
