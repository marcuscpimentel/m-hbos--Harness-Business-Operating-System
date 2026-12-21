# Método de implementação — mHBOS

**Status:** validado · 07/12/2026 · usuário (D-028) · compatibilizado em 16/12/2026 com as decisões até a D-042 (`COMPATIBILIZACAO.md`, rodada 5)
**Diretriz do usuário (D-026):** não sair "criando código"; construir de forma **encadeada**, com **benchmarks e melhores práticas de mercado**. Ordem pedida: modelagem física → telas para validação → pré-MVP → testes com casos reais.

---

## 1. Ideia central

O projeto será construído **do mesmo jeito que o sistema funciona**: uma sequência de etapas com **pontos de ancoragem**. Em cada porta de qualidade, o usuário valida antes de seguir. O código é **derivado da especificação**, e não o contrário.

São três práticas de mercado combinadas:

1. **Desenvolvimento orientado por especificação (*Spec-Driven Development*).** A especificação é a fonte de verdade. O ciclo é especificar → planejar → quebrar em tarefas → implementar, com tarefas pequenas e testáveis isoladamente. Referência de mercado: GitHub Spec Kit, com as fases *Specify, Plan, Tasks, Implement* e uma "constituição" que governa as mudanças feitas por agentes.
2. **Fluxo recomendado para o Claude Code: Explorar → Planejar → Implementar → Commit.**
   - O modo de planejamento separa a exploração da execução.
   - O agente precisa **apresentar evidências** (saída de testes, comandos executados) em vez de apenas afirmar que terminou.
   - O `CLAUDE.md` é lido no início de cada sessão.
   - Isso tudo parte de uma restrição: a janela de contexto enche rápido e o desempenho cai quando ela está cheia.
3. **Arquitetura hexagonal (portas e adaptadores), com testes no núcleo.**
   - O **núcleo de domínio** (regras, estados, motor de processos) é TypeScript puro e testado.
   - API, MCP, interface web, canal, Telegram e Drive são **adaptadores** em volta dele.
   - Isso implementa diretamente o princípio P1 ("a API é o núcleo").

---

## 2. Estrutura do repositório (monorepo)

```text
mhbos/
├── CLAUDE.md                 ← "constituição": princípios, anti-requisitos, comandos, regras de trabalho
├── specs/                    ← ESTE PACOTE (fonte de verdade, versionado)
├── skills/                   ← Skills das tarefas (SKILL.md + apoio), lidas pelo executor local (D-032)
├── db/
│   ├── migrations/           ← migrações SQL versionadas do D1 (0001_..., 0002_...)
│   └── seeds/                ← dados de exemplo fictícios para desenvolvimento e testes
├── packages/
│   ├── contracts/            ← esquemas (Zod/JSON Schema): entidades, Modelo de Processo, API, ferramentas MCP
│   ├── domain/               ← núcleo: casos de uso (uma função por operação) + PORTAS (interfaces). Não importa nada externo (D-036)
│   └── adapters/             ← implementações das portas: d1 (Drizzle), telegram, google-drive, relogio… (D-036)
├── apps/
│   ├── api/                  ← Worker: API HTTP + Cron Triggers + superfície do portal na API (adaptador; sem páginas públicas, D-034)
│   ├── mcp/                  ← servidor MCP (adaptador fino)
│   ├── web/                  ← React + TS + Tailwind + componentes
│   ├── channel/              ← canal local do Claude Code (D-023)
│   └── portal/               ← Área do cliente: app à parte, fora do MVP do sistema principal (D-034)
└── .github/workflows/        ← CI: tipos, lint, testes, migrações
```

**Onde guardar (Q-001, respondida):** um **repositório no GitHub**, com o pacote de especificações na pasta `specs/` (D-028).

---

## 3. Fases encadeadas e portas de qualidade

| Fase | Entrega | Porta de qualidade (o usuário valida) |
|---|---|---|
| **0. Fundação do projeto** | Repositório, `CLAUDE.md` (gerado a partir da ESPECIFICAÇÃO §2 e §15), CI, conta Cloudflare, ambientes de desenvolvimento e produção | `CLAUDE.md` revisado |
| **1. Modelagem física** (primeira etapa pedida) | **Diagrama entidade-relacionamento**, dicionário de dados, migrações SQL, índices para as consultas frequentes, dados de exemplo | Diagrama e "consultas-chave" (por exemplo, pendências do dia, fila de IA, funil) validados com dados de exemplo |
| **2. Contratos** | Esquemas únicos (entidades, JSON de Modelos, API, ferramentas MCP), dos quais saem os tipos para todos os adaptadores | Contratos revisados |
| **3. Núcleo de domínio** | Estados, motor de execução (liberação, ligações, pontos, prazos), propostas, histórico, configurações, com **testes de cenário em linguagem de negócio** | Cenários lidos e aprovados ("dado… quando… então…") |
| **4. Protótipos de tela** (segunda etapa pedida) | Telas navegáveis seguindo a referência de UX, **antes** de implementar | Telas validadas |
| **5. Fatias verticais** | Cada fatia funciona de ponta a ponta (banco → núcleo → API/MCP → tela). Ver §4 | Demonstração de cada fatia |
| **6. Pré-MVP** | Todas as fatias integradas e implantadas | Uso pelo usuário |
| **7. Testes com casos reais** | Processos reais (post, agenda de conteúdos, proposta, os 5 serviços) rodando de verdade | Ajustes registrados como decisões |

**Por que as fases 0 a 3 são horizontais e o resto é vertical:** banco, contratos e núcleo são a base de **tudo**, e errar nessa parte custa caro. Depois disso, construir por **fatias** evita montar telas e integrações em cima de algo que não roda de ponta a ponta.

---

## 4. Fatias verticais propostas (ordem)

1. **Biblioteca e Processos:** Modelos de Tarefa e de Processo (editor com pontos de ancoragem), aplicação com ajustes, execução manual e roteiro guiado.
2. **Fila de IA e canal local:** MCP de execução, reserva, encadeamento, canal próprio, "Aprovar e continuar com Claude".
3. **Agenda, lembretes e rotinas:** calendário, motor de lembretes, Telegram, recorrências, briefing das 7h e fechamento das 19h.
4. **Reunião assistida:** briefing, ata, sugestão e tela de revisão, com a **entrada por JSON** que vira sugestão (P14, D-043).
5. **Comercial I:** clientes e leads, funil configurável, propostas (com versões), follow-ups. Da Área do cliente, só a interface pronta na API (D-034).
6. **Comercial II:** pagamento manual → processo por evento (onboarding, pasta no Drive, briefing), contratos.
7. **Entregáveis e pagamentos:** tela única de entregáveis, previsão por pacote, reserva e fechamento do período (D-038); parcelas com a marcação de paga (D-041).
8. **Configurações e histórico na interface** (linhas do tempo, versões de Modelos).

A ordem pode ser revista. A fatia 1 vem primeiro porque **todo o resto depende do motor de processos**.

---

## 5. Ciclo de cada tarefa de desenvolvimento (com o Claude Code)

1. **Tarefa pequena e testável**, derivada da especificação, com referência ao trecho da spec ou à decisão.
2. **Explorar e planejar** (modo de planejamento). O plano é revisado antes de qualquer código.
3. **Testes primeiro** para regras de negócio, mostrando o comportamento esperado.
4. **Implementar** até os testes passarem.
5. **Evidência:** saída dos testes e da checagem de tipos anexada ao pedido de integração (PR).
6. **Revisão independente:** um agente revisor **separado**, que não escreveu o código, confere o PR contra a especificação e os anti-requisitos.
7. **Commit e PR** com mensagem descritiva. CI verde é obrigatório.
8. **Se a implementação revelar uma lacuna na especificação:** **parar**, registrar em `PERGUNTAS_ABERTAS.md` e decidir. Nunca "inventar" no código.

---

## 6. Práticas técnicas obrigatórias

- **Migrações versionadas** do D1 (`wrangler d1 migrations`). Nunca alterar o banco manualmente. O esquema do Drizzle é **gerado do modelo lógico** e as migrações passam pelo ajuste do D1 (`npm run migracao:gerar`; `MODELO_FISICO.md`, F-01, F-03 e F-10).
- **Testes no runtime real dos Workers** (`@cloudflare/vitest-pool-workers`), aplicando as migrações antes dos testes.
- **Esquemas como fonte única** (pacote `contracts`). Validação nas bordas: API, MCP, importação de JSON.
- **Portas e adaptadores com injeção de dependências** (D-036): casos de uso recebem as dependências; um ponto único de montagem por app; **testes de contrato** dos repositórios que rodam contra qualquer adaptador de banco.
- **Histórico gravado na mesma transação** de cada mudança (ESPEC §11).
- **Índice para toda consulta frequente.** O D1 cobra linhas percorridas (D-003). As consultas seguem as regras do `MODELO_FISICO.md` §6 e cada consulta-chave tem um teto de linhas lidas, testado no CI (F-11).
- **Segredos** só nos *secrets* do Cloudflare.
- **Conventional commits** e versionamento semântico das versões do sistema.
- **Ambientes separados:** local, *staging* e produção, com bancos distintos.

---

## 7. Papéis

| Papel | Quem |
|---|---|
| Dono do produto e validador das portas | Usuário |
| Arquitetura e especificação (este pacote) | Claude (conversa de especificação) |
| Desenvolvimento | Claude Code, seguindo o `CLAUDE.md` e as tarefas |
| Revisão independente | Agente revisor separado |

---

## 8. Cota do Pro durante a construção

- O desenvolvimento consome muito mais cota que a operação. Por isso:
  - sessões focadas em **uma tarefa**;
  - **limpar o contexto** entre tarefas;
  - registrar o progresso em arquivos (e não depender do histórico da conversa).
- Se a cota apertar de forma recorrente, avaliar o Max **com dados de uso** (D-022).

---

## 9. Decisões para começar (respondidas em 07/12/2026)

1. ✅ Método validado.
2. ✅ Repositório no **GitHub**.
3. ✅ **Conta Cloudflare dedicada**, configurada pelo usuário.

---

## 10. Benchmark: como buscar referências de melhores práticas

**Quando fazer:** no **início de cada fase** e antes de cada decisão de desenho relevante. Por exemplo, antes da modelagem física, antes das telas e antes de cada fatia.

**Passo a passo:**
1. **Formular a pergunta concreta.** Exemplos: "como CRMs modelam funis com etapas configuráveis?", "como guardar histórico completo de alterações no SQLite/D1?". Perguntas vagas geram respostas vagas.
2. **Consultar fontes em ordem de confiança:**
   1. **Documentação oficial** das tecnologias escolhidas (Cloudflare, Anthropic, React…). Sempre conferir a **data**, porque esse ecossistema muda rápido.
   2. **Padrões consolidados de engenharia:** arquitetura hexagonal, DDD, padrões de auditoria e de máquinas de estado, artigos de referência (por exemplo, os de Martin Fowler).
   3. **Produtos de referência (benchmark funcional):** como os líderes de cada área resolvem o mesmo problema. Exemplos: Pipedrive e HubSpot (funil e CRM), Trello (kanban configurável), Asana e ClickUp (modelos e instâncias de processo), PandaDoc e Proposify (propostas com rastreio de abertura). Inclui referências trazidas pelo usuário, como o sistema do amigo.
   4. **Código aberto de referência:** templates oficiais e projetos maduros com a mesma stack.
   5. **Artigos técnicos e de pesquisa**, quando o tema for novo (por exemplo, agentes e MCP).
3. **Filtrar pelo nosso contexto.** A pergunta é se a prática cabe no Cloudflare gratuito, num fundador sozinho e num sistema preparado para agentes. O "melhor do mercado" para uma equipe de 200 pessoas pode ser excesso aqui.
4. **Registrar uma Nota de benchmark** em `specs/benchmarks/` com: a pergunta, as fontes consultadas (com links e datas), o que cada uma faz, **o que adotamos, o que rejeitamos e por quê**.
5. **A nota vira decisão** (D-0xx) ou ajuste na especificação, e o usuário valida na porta da fase.

**Ferramentas:** pesquisa na web e leitura das documentações pelo Claude. Para temas grandes, usar a pesquisa aprofundada. Para produtos pagos ou fechados, usar o material público (documentação, telas, vídeos) e as capturas que o usuário trouxer.

**Benchmarks previstos para a fase 1 (modelagem física):**
- histórico completo e auditoria em SQL (tabelas de eventos, *diffs*, exclusão lógica);
- persistência de máquinas de estado;
- modelo × instância de processo (template e execução, versionamento, snapshots);
- modelagem de funis com etapas configuráveis (CRMs);
- boas práticas do D1/SQLite: identificadores, índices, colunas JSON, limites.

---

## 11. Panorama detalhado das fases (o que é feito em cada uma)

**Sempre, em todas as fases:**
- benchmark no início (§10);
- especificação atualizada a cada decisão;
- revisão independente;
- CHANGELOG atualizado;
- lacunas de especificação viram perguntas, e não código inventado.

### Fase 0 — Fundação do projeto
- Criar o repositório no GitHub com a estrutura de monorepo (§2) e levar este pacote para `specs/`.
- Escrever o **`CLAUDE.md`** (a "constituição"): princípios (ESPEC §2), anti-requisitos (§15), comandos, padrão de código, regras do ciclo de tarefas (§5).
- **Usuário:** criar a conta Cloudflare dedicada.
- Criar os bancos D1 de desenvolvimento, *staging* e produção, e configurar o Wrangler.
- CI no GitHub Actions: checagem de tipos, lint, testes e verificação das migrações.
- Padrões: TypeScript estrito, formatação automática, *conventional commits*, segredos no Cloudflare.
- **Porta:** `CLAUDE.md` aprovado e um "olá mundo" publicado no Cloudflare pelo CI.

### Fase 1 — Modelagem física (banco de dados)
- Benchmarks: histórico e auditoria, máquinas de estado, modelo × instância com versões, funis configuráveis, boas práticas do D1.
- **Diagrama entidade-relacionamento de todo o MVP:** fundação, operação, processos, fila de IA, reuniões, comercial, contratos e pagamentos, entregáveis e configurações (já feito no modelo conceitual: `MODELO_CONCEITUAL.md`).
- **Dicionário de dados:** cada tabela e cada coluna com o seu significado (feito no `MODELO_LOGICO.md`, etapa 2).
- Decisões técnicas: formato dos identificadores, colunas JSON (snapshots, ajustes), exclusão lógica, tabela de histórico e tabela de configurações (feitas no modelo lógico: L-01 a L-22).
- **Índices** para as consultas-chave: pendências do dia, fila de IA, funil, briefing, "o que mudou desde" (plano no `MODELO_LOGICO.md` §7; medidos no D1 com três anos de histórico no `MODELO_FISICO.md` §5).
- **Migrações SQL** versionadas (feitas no `MODELO_FISICO.md`, etapa 3: esquema Drizzle gerado do modelo lógico, migração do D1 conferida contra o lógico).
- **Dados de exemplo fictícios:** uma empresa (a Agência Exemplo), clientes, Modelos de "post para o Instagram" e "proposta", processos em vários estados (`modelo_fisico/dados/exemplo.sql`, e o volume de três anos em `modelo_fisico/volume.py`).
- Testes que aplicam as migrações e executam as consultas-chave, medindo as linhas lidas (feitos no D1 local: `modelo_fisico/rodar_tudo.sh`; viram testes do CI na fase 3).
- **Porta:** o usuário valida o diagrama e vê as consultas-chave funcionando com os dados de exemplo.

### Fase 2 — Contratos
*Andamento (20/12/2026): a arquitetura do harness (D-048 a D-054) entrou nos modelos e nos contratos, com as colunas revisadas e aprovadas pelo usuário item a item (D-055, CT-27 a CT-31). Próxima: a etapa 3. Em 17/12/2026: etapas 1 e 2 de 4 feitas — entidades, formatos JSON, avisos do canal, Processo e Tarefa com a conferência das ligações (`CONTRATOS.md`, D-047). Etapas: 1) entidades e formatos simples; 2) Processo e Tarefa; 3) operações; 4) portas e página de revisão.*
- Esquemas únicos (pacote `contracts`) para todas as entidades.
- Esquema do JSON de Modelo de Processo e de Modelo de Tarefa, com validação de estrutura e de ligações.
- Contrato da **API** (endpoints, entradas e saídas, erros).
- Definição das **ferramentas MCP** (nome, descrição para a IA, entradas e saídas, permissões).
- Formato dos eventos do **canal** e dos eventos de histórico.
- Geração automática de tipos para API, MCP, interface e canal.
- **Porta:** o usuário revisa os contratos, apresentados em linguagem simples.

### Fase 3 — Núcleo de domínio (as regras)
- Máquinas de estado: Tarefa, Ponto, Processo, Proposta comercial, Sugestão, Entregável, Contrato.
- **Motor de processos:**
  - aplicar com snapshot e ajustes;
  - liberação sequencial e pontos de ancoragem;
  - resolução de ligações e fontes de dados;
  - entradas obrigatórias;
  - refazer escolhidas e liberação forçada;
  - prazos e recálculo;
  - **ligações entre processos** (término → início, início → início, término → término, início → término, com folga), camada rasa e falha da tarefa (D-049, D-048, D-054; especificação §7 itens 8 a 11).
- **Fila de IA:** reserva com expiração, entrega idempotente, encadeamento, limite por execução, saída conferida antes de gravar (D-051).
- Sugestões (aprovação item a item).
- **Histórico completo** na mesma transação. Leitura e versionamento de **configurações**.
- **Gatilhos:** manual, recorrente (idempotente), por evento de registro e por ligação com outro processo (D-049).
- Regras de lembretes, funil com etapas configuráveis e as ações de fechou e não fechou no cartão (Q-062, D-035), varredura dos pontos em aberto, sem modelo (D-053), **fechamento do período** dos pacotes (D-038).
- **Testes de cenário em português** ("dado… quando… então…") para cada regra.
- **Porta:** o usuário lê e aprova os cenários.

### Fase 4 — Protótipos de tela
- Benchmark de UX dos padrões de cada tela.
- **Inventário de telas** do MVP (operação, processos, validação de ponto, roteiro guiado, revisão da sugestão, reuniões, comercial, contratos e pagamentos, tela única de entregáveis, Rotinas, configurações, linhas do tempo).
- **Protótipos navegáveis** seguindo a referência de UX, com dados de exemplo.
- Fluxos principais clicáveis: aplicar processo, validar ponto, executar roteiro, iniciar reunião, criar e enviar proposta.
- **Porta:** o usuário valida as telas antes de qualquer implementação de interface.

### Fase 5 — Fatias verticais (cada uma de ponta a ponta: banco → núcleo → API e MCP → tela → testes → *staging* → demonstração)
1. **Biblioteca e Processos:** editores de Modelos, aplicação com ajustes, execução manual e roteiro guiado, validação de pontos.
2. **Fila de IA e canal local:** ferramentas MCP de execução, canal próprio, permissões, "Aprovar e continuar com Claude".
3. **Agenda, lembretes e rotinas:** calendário, motor de lembretes, bot do Telegram, recorrências, briefing das 7h e fechamento das 19h.
4. **Reunião assistida:** `abrir_reuniao`, ata, sugestão, tela de revisão e entrada por JSON (P14, D-043).
5. **Comercial I:** clientes e leads, funil configurável, propostas (com versões), follow-ups. Da Área do cliente, só a interface pronta na API (D-034).
6. **Comercial II:** pagamento manual → processo por evento (onboarding, pastas no Drive, briefing), contratos (pausar, finalizar, aviso de fim de vigência, D-041).
7. **Entregáveis e pagamentos:** tela única de entregáveis, previsão por pacote, reserva e fechamento do período (D-038); parcelas com a marcação de paga (D-041).
8. **Configurações e histórico na interface:** linhas do tempo, versões de Modelos.
- **Porta de cada fatia:** demonstração para o usuário.

### Fase 6 — Pré-MVP (colocar no ar)
- Integração final e publicação em produção.
- Login com Cloudflare Access.
- Conectar o Claude Code: MCP, canal, permissões e o `CLAUDE.md` de operação.
- Configurar as rotinas (7h e 19h) e o bot do Telegram.
- Backups (recuperação no tempo do D1), logs e monitoramento.
- Valores padrão de todas as configurações.
- Manual de operação (como usar, como recuperar de falhas).
- **Porta:** o usuário passa a usar o sistema no dia a dia.

### Fase 7 — Testes com casos reais
- Cadastrar os **5 serviços** como Modelos de Processo, e os processos internos (post, agenda de conteúdos, propostas de parceria).
- Rodar por algumas semanas e acompanhar pelo histórico: onde trava, onde atrasa, o que é reprovado.
- Ajustar os contratos das tarefas e decidir **quais passos automatizar**, com base em evidência.
- Avaliar a cota (Pro × Max) e o momento de subir para o Workers Paid, com dados.
- Tudo o que mudar vira decisão registrada.
