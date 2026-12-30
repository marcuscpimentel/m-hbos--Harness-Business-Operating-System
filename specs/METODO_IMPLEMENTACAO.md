# Método de implementação — mHBOS


**Status:** validado · 07/12/2026 · usuário (D-028) · compatibilizado em 16/12/2026 com as decisões até a D-042 (`historico/v1.73/COMPATIBILIZACAO.md`) · em 21/12/2026, o fluxo de trabalho nas fases de código (§12, D-056) · em 22/12/2026, os nomes e a situação das fases 1 e 2 pela versão 2.0. O planejamento é o mesmo da 1.73 · em 27/12/2026, o que a fase 0 decidiu (D-135, D-136)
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
├── AGENTS.md                 ← "constituição": princípios, anti-requisitos, comandos, regras de trabalho, lida por todas as IAs (§12.8)
├── CLAUDE.md                 ← aponta para o AGENTS.md (§12.8)
├── controle/                 ← painel e fichas das tarefas de código, para o usuário acompanhar (§12.4, D-056)
├── specs/                    ← ESTE PACOTE (fonte de verdade, versionado)
├── skills/                   ← Skills das tarefas (SKILL.md + apoio), lidas pelo executor local (D-032)
├── ferramentas/              ← programas de apoio: conferir o banco e provar a publicação. Não vão para o ar (D-135)
├── db/
│   ├── migrations/           ← migrações SQL versionadas do D1 (0001_..., 0002_...)
│   └── seeds/                ← dados de exemplo fictícios para desenvolvimento e testes
├── packages/
│   ├── contracts/            ← esquemas (Zod/JSON Schema): motor, peças, contrato montado de cada tabela, API, ferramentas MCP
│   ├── domain/               ← núcleo: casos de uso (uma função por operação) + PORTAS (interfaces). Não importa nada externo (D-036)
│   └── adapters/             ← implementações das portas: d1 (Drizzle), telegram, google-drive, relogio… (D-036)
├── apps/
│   ├── api/                  ← Worker: API HTTP + Cron Triggers + superfície do portal na API (adaptador; sem páginas públicas, D-034)
│   ├── mcp/                  ← servidor MCP (adaptador fino)
│   ├── web/                  ← React + TS + Tailwind + componentes
│   ├── channel/              ← canal local do Claude Code (D-023): conector que acorda o Claude Code
│   ├── iniciador/            ← conector que abre o Codex quando o botão "ferramenta preferida" está nele (D-057)
│   ├── computador/           ← programa do computador: baixa e envia os arquivos da etapa, e o porteiro (D-111, D-127)
│   └── portal/               ← Área do cliente: app à parte, fora do MVP do sistema principal (D-034)
└── .github/workflows/        ← CI: tipos, lint, testes, banco e publicação no ambiente de teste
```

**Onde guardar (Q-001, respondida):** um **repositório no GitHub**, com o pacote de especificações na pasta `specs/` (D-028).

---

## 3. Fases encadeadas e portas de qualidade

| Fase | Entrega | Porta de qualidade (o usuário valida) |
|---|---|---|
| **0. Fundação do projeto** | Repositório, `CLAUDE.md` (gerado a partir da ESPECIFICAÇÃO §2 e §15), CI, conta Cloudflare, ambiente de teste com publicação automática (D-135) | `AGENTS.md` revisado e a prova final |
| **1. Modelagem física** (primeira etapa pedida) | **Diagrama entidade-relacionamento**, dicionário de dados, migrações SQL, índices para as consultas frequentes, dados de exemplo | Diagrama e "consultas-chave" (por exemplo, pendências do dia, fila de IA, funil) validados com dados de exemplo |
| **2. Contratos** | Esquemas únicos (entidades, JSON de Modelos, API, ferramentas MCP), dos quais saem os tipos para todos os adaptadores | Contratos revisados |
| **3. Núcleo de domínio** | Estados, motor de execução (liberação, ligações, blocos, pontos, prazos), fábrica de tabelas, ações dos essenciais, histórico, configurações, com **testes de cenário em linguagem de negócio** | Cenários lidos e aprovados ("dado… quando… então…") |
| **4. Protótipos de tela** (segunda etapa pedida) | Telas navegáveis seguindo a referência de UX, **antes** de implementar | Telas validadas |
| **5. Fatias verticais** | Cada fatia funciona de ponta a ponta (banco → núcleo → API/MCP → tela). Ver §4 | Demonstração de cada fatia |
| **6. Pré-MVP** | Todas as fatias integradas e implantadas | Uso pelo usuário |
| **7. Testes com casos reais** | Processos reais (post, agenda de conteúdos, proposta, os 5 serviços) rodando de verdade | Ajustes registrados como decisões |

**Situação em 27/12/2026:**

| Fase | Situação |
|---|---|
| 0 | Feita em 27/12/2026 (D-135). O registro de cada tarefa está em `controle/`, na raiz do repositório |
| 1 e 2 | Refeitas na versão 2.0 e aprovadas em 22/12/2026 (D-134) |
| 3 a 7 | Não começaram. Uma fase só começa quando o usuário mandar |

**Por que as fases 0 a 3 são horizontais e o resto é vertical:** banco, contratos e núcleo são a base de **tudo**, e errar nessa parte custa caro. Depois disso, construir por **fatias** evita montar telas e integrações em cima de algo que não roda de ponta a ponta.

---

## 4. Fatias verticais propostas (ordem)

São as mesmas oito fatias da 1.73, na mesma ordem. Mudou só onde cada coisa mora na versão 2.

1. **Biblioteca e Processos:** etapas, processos e **blocos**; aplicação com ajustes, execução manual e roteiro guiado.
2. **Fila do agente e canal local:** MCP de execução, reserva, canal próprio, "Aprovar e continuar com o agente", e as **conexões** com o programa do computador e o porteiro.
3. **Agenda, lembretes e rotinas:** calendário, motor de lembretes, canais de aviso, recorrências, preparo das 7h e fechamento das 19h.
4. **Reunião assistida:** a revisão de sugestão e a **entrada por JSON** (P14, D-043). A reunião em si é um processo, com o livre Reuniões e decisões.
5. **Comercial I:** os essenciais Contatos, Clientes, Leads, Negociações e Propostas, com versões e follow-ups.
6. **Comercial II:** Recebimentos, e o bloco que começa quando algo é pago. Contratos é um livre.
7. **Entregáveis e pagamentos:** os livres Entregas e Medição.
8. **Configurações e histórico na interface:** linhas do tempo, versões, e as telas de esquemas, funções e pacotes.

A primeira entrega é o motor com os essenciais (D-090). O que está marcado como livre entra depois, como peça, sem mexer no motor.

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

**Quem faz cada passo** quando várias IAs trabalham juntas (Claude, Antigravity e ChatGPT), com o usuário no celular: §12 (D-056).

---

## 6. Práticas técnicas obrigatórias

- **Migrações versionadas** do D1 (`wrangler d1 migrations`). Nunca alterar o banco manualmente. O esquema Drizzle do motor é **gerado do modelo** (`BANCO.md` §2). As tabelas de esquema são criadas pela fábrica, e nunca à mão (`INSTALACAO.md`).
- **Testes no runtime real dos Workers** (`@cloudflare/vitest-pool-workers`), aplicando as migrações antes dos testes.
- **Esquemas como fonte única** (pacote `contracts`). Validação nas bordas: API, MCP, importação de JSON.
- **Portas e adaptadores com injeção de dependências** (D-036): casos de uso recebem as dependências; um ponto único de montagem por app; **testes de contrato** dos repositórios que rodam contra qualquer adaptador de banco.
- **Histórico gravado na mesma transação** de cada mudança (ESPEC §11).
- **Índice para toda consulta frequente.** O D1 cobra linhas percorridas (D-003). As consultas seguem o `BANCO.md` §4, e cada consulta-chave tem um teto de linhas lidas, testado no CI (F-11).
- **Segredos:** os do sistema, nos *secrets* do Cloudflare; a chave de publicar, nos do GitHub (D-135).
- **Conventional commits** e versionamento semântico das versões do sistema.
- **Ambientes separados:** local e teste, com bancos distintos. O de produção é de cada empresa e nasce na instalação dela (D-135).

---

## 7. Papéis

| Papel | Quem |
|---|---|
| Dono do produto e validador das portas | Usuário |
| Arquitetura e especificação (este pacote) | Claude (conversa de especificação) |
| Desenvolvimento | Claude Code, seguindo o `CLAUDE.md` e as tarefas |
| Revisão independente | Agente revisor separado |

Nas fases de código, os papéis estão detalhados no §12.1 (D-056): o Claude como arquiteto e desenvolvedor do código importante, o Antigravity como executor com acesso ao GitHub, o ChatGPT como segunda opinião e o usuário no trabalho braçal e nas aprovações.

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
*Feita em 27/12/2026 (D-135). Pesquisa e versões das ferramentas: `benchmarks/BM-F0_FUNDACAO.md`.*
- Criar o repositório no GitHub com a estrutura de monorepo (§2) e levar este pacote para `specs/`.
- Escrever o **`CLAUDE.md`** (a "constituição"): princípios (ESPEC §2), anti-requisitos (§15), comandos, padrão de código, regras do ciclo de tarefas (§5). Com a §12.8, esse conteúdo vai para o `AGENTS.md`, e o `CLAUDE.md` aponta para ele.
- **Usuário:** criar a conta Cloudflare dedicada.
- Criar o banco D1 de teste e configurar o Wrangler. O de desenvolvimento é local, e o de produção é de cada empresa.
- CI no GitHub Actions: checagem de tipos, lint, testes, o banco contra a especificação e, depois de juntar, a publicação no ambiente de teste.
- Padrões: TypeScript estrito, formatação automática, *conventional commits*, segredos nos cofres da Cloudflare e do GitHub.
- Fluxo de trabalho com várias IAs (§12, D-056): `AGENTS.md` com as regras e o `CLAUDE.md` apontando para ele, a pasta `controle/` com o painel, e a regra do GitHub que trava a versão principal. O Antigravity não recebe chave nenhuma.
- **Porta:** `CLAUDE.md` aprovado e um "olá mundo" publicado no Cloudflare pelo CI.

### Fase 1 — Modelagem física (banco de dados)
*Feita na 1.73 e refeita na 2.0, em 22/12/2026. Aprovada no mesmo dia (D-134).*
- As tabelas do motor (52 desde a 2.2), com dicionário, regras, índices, esquema Drizzle e migração (`BANCO.md`, `motor/`).
- Os 11 essenciais e a fábrica que cria as tabelas de cada empresa (`ESSENCIAIS.md`, `INSTALACAO.md`).
- As consultas do dia a dia, com os dados da 1.73 dando as mesmas respostas (`conferencia/`).
- Medida no D1 local com três anos de histórico.
- As mesmas provas viram testes do CI na fase 3.
- **Porta:** o usuário leu a `REVISAO_2.0.md` e aprovou.

### Fase 2 — Contratos
*Feita na 1.73 e refeita na 2.0, em 22/12/2026. Aprovada no mesmo dia (D-134).*
- O formato de cada peça, com a conferência das ligações.
- O catálogo de operações, com quem pode chamar, o que o agente faz e os erros.
- O contrato de cada tabela da empresa, montado da definição dela.
- A API, as ferramentas do agente, o canal e os avisos (`CONTRATOS.md`).
- **Porta:** o usuário leu a `REVISAO_2.0.md` e aprovou.

### Fase 3 — Núcleo de domínio (as regras)
*Não começou. O código em Python do pacote é a referência do que o núcleo tem que fazer, e não o núcleo.*
- Máquinas de estado: etapa, ponto, processo, bloco, versão da peça, sugestão e pedido a serviço de fora.
- **Motor de processos e de blocos:**
  - aplicar com cópia da versão e ajustes;
  - liberação em ordem e pontos de ancoragem;
  - resolução do que cada etapa recebe, e a espera quando falta algo;
  - recomeça a partir de uma etapa e liberação forçada (D-146);
  - prazos, dias úteis, cálculo de trás para a frente e recálculo;
  - as **ligações do bloco** pelo resultado, nos quatro tipos, com folga, um caminho por item e os encontros (`MOTOR.md` §4);
  - falha da etapa (D-054).
- **Context e centralizador de cada assunto** (`MOTOR.md` §11, D-137 a D-145): o context com o registro que só cresce; o centralizador com os itens, os fatos e a regra que começa o que ficou liberado; as receitas, com os blocos feitos uma vez ou por período; a gestão de prazo, com a folga na fila; a ligação entre assuntos; a conferência ao salvar, durante e no fechamento; a volta depois de uma queda; as regras que os testes de uso pediram (D-148) e o item que os outros do pedido esperam (D-149).
- **Fila do agente:** reserva com prazo, entrega que não duplica, limite por sessão, saída conferida antes de gravar (D-051), a lista de substitutos (D-089).
- Sugestões (aprovação item a item), efeitos da etapa e aprendizados.
- **Fábrica de tabelas, funções, conexões e pacotes** (`INSTALACAO.md`, `FUNCOES.md`, `CONEXOES.md`).
- As ações dos essenciais (`CONTRATOS.md` §4.2).
- **Histórico completo** na mesma transação. Leitura e versionamento de **configurações**.
- **Gatilhos:** manual, recorrente (sem repetir), por evento e pela ligação do bloco (D-049).
- Regras de lembretes e varredura dos pontos em aberto, sem modelo (D-053).
- **Testes de cenário em português** ("dado… quando… então…") para cada regra. As que ainda não têm teste no motor estão no `TESTES_CONFORMIDADE.md`.
- **Porta:** o usuário lê e aprova os cenários.

### Fase 4 — Protótipos de tela
- Benchmark de UX dos padrões de cada tela.
- **Inventário de telas** da primeira entrega. A lista está na `ESPECIFICACAO_TECNICA.md` §13. As telas dos livres (reuniões, contratos, entregáveis) entram com cada peça.
- **Protótipos navegáveis** seguindo a referência de UX, com dados de exemplo.
- Caminhos principais clicáveis: aplicar processo, montar um bloco, validar ponto, executar roteiro, iniciar reunião, criar e enviar proposta.
- **Porta:** o usuário valida as telas antes de qualquer implementação de interface.

### Fase 5 — Fatias verticais (cada uma de ponta a ponta: banco → núcleo → API e MCP → tela → testes → ambiente de teste → demonstração)
As oito fatias do §4, na ordem de lá.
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
- Instalar o mHBOS para uma empresa de verdade e cadastrar os processos dela. A primeira é a agência do usuário: os serviços e os processos internos. Os dela ficam na instalação dela, e não neste pacote (D-133).
- Rodar por algumas semanas e acompanhar pelo histórico: onde trava, onde atrasa, o que é reprovado.
- Ajustar as etapas e decidir **o que passa para o agente**, com base em evidência.
- Avaliar a cota (Pro × Max) e o momento de subir para o Workers Paid, com dados.
- Tudo o que mudar vira decisão registrada.

---

## 12. Fluxo de trabalho nas fases de código (D-056)

**Status:** validado em 21/12/2026 pelo usuário (D-056), inteiro. Os testes (12.6), a versão principal travada (no 12.7), as regras para todas as IAs (12.8) e o uso da cota (12.9) foram aprovados por último, com um "sim". O pedido pronto para subir cada versão nova (12.10) entrou a pedido dele.

**Quando vale.** Só nas fases em que existe código. Frase do usuário: "esse que eu tô falando é apenas para as fases de code; ou seja, ele não substitui nada, apenas acrescente um nível de planejamento para os casos que existe código". Tudo o que está nas seções 1 a 11 continua valendo. Esta seção acrescenta quem faz cada passo do ciclo (§5) quando várias IAs trabalham juntas e o usuário acompanha só pelo celular.

**O que esta seção não trata.** Ela é sobre **construir** o mHBOS. Quais agentes vão trabalhar **dentro** do mHBOS depois de pronto (Claude Code, Codex, quem escolhe a ferramenta) continua na Q-090.

**Por que existe.** Em 21/12/2026 o usuário avisou que, nas férias, vai ter tempo mas só o celular. A conversa de especificação com o Claude não consegue escrever no GitHub, e o ChatGPT do usuário também não tem acesso ao repositório. O Antigravity do Google (plano Google AI Pro do usuário) roda agentes na nuvem, funciona no navegador do celular, mexe no GitHub e oferece os modelos Claude. O primeiro teste deu certo no mesmo dia: o Antigravity subiu as especificações 1.66 para a pasta `specs/` do repositório, com a tag `specs-v1.66`.

### 12.1 Papéis

| Quem | O que faz |
|---|---|
| **Usuário** | Dono do produto. Faz o trabalho braçal: copia e cola entre as ferramentas e aperta o botão de *merge* (explicado no 12.3). **Não gerencia a parte técnica.** Frase dele: "eu não quero ter que gerenciar na parte técnica, pensante, de planejamento. o trabalho braçal eu vou fazer". |
| **Claude** (conversa de especificação) | Arquiteto e desenvolvedor do código importante. Planeja, divide o trabalho em tarefas, escreve o pedido e a ficha de cada tarefa, escreve o código e os testes do nível A, roda os testes antes de enviar, confere cada entrega no repositório e diz "pode juntar". Também mantém este pacote. Lê o repositório porque ele é público, mas não escreve nele. |
| **Antigravity** (agentes na nuvem do Google) | Executor com acesso ao GitHub. Coloca no lugar o código pronto, desenvolve as tarefas dos níveis B e C, faz o *commit* (o registro de uma mudança no repositório), abre o *pull request* (o pedido para juntar uma mudança à versão principal) e atualiza o controle (12.4). Usa os modelos Claude nas tarefas importantes e o Gemini nas simples. |
| **ChatGPT Pro** | Segunda opinião. Revisa o código do nível A e, quando a cota do Claude apertar, desenvolve partes menos críticas. Não tem acesso ao GitHub: recebe tudo por colagem. |

**Continua como está (§5, item 6):** quem escreveu um código nunca é quem revisa esse código.

### 12.2 Níveis de tarefa

Cada tarefa de código recebe um nível, e o nível decide quem faz.

| Nível | O que entra | Quem escreve | Quem revisa | Exemplo |
|---|---|---|---|---|
| **A, crítica** | Banco de dados e migrações, motor de processos, regras do núcleo, contratos, segurança | Claude escreve o código e os testes; o Antigravity só coloca no lugar ("aplique exatamente este código, sem mudar nada") | ChatGPT, e o Claude confere a entrega | A regra que libera a próxima etapa de um processo |
| **B, normal** | Telas, ligações entre as partes, funções comuns | Antigravity, a partir do pedido do Claude | Claude | A tela da lista de tarefas |
| **C, simples** | Textos, ajustes pequenos, documentação | Antigravity | Claude, numa conferência rápida | Trocar o texto de um botão |

### 12.3 Ciclo de uma tarefa de código

Detalha quem faz cada passo do §5:

1. **Pedido.** O Claude escreve o pedido da tarefa (formato no 12.5) e a ficha (12.4).
2. **Execução.** O usuário cola o pedido no Antigravity, com o arquivo anexado quando houver código pronto. O Antigravity trabalha numa *branch* (uma cópia separada do código, sem mexer na versão principal), confere se os arquivos chegaram iguais, faz o *commit* e abre o *pull request*.
3. **Relatório.** O Antigravity devolve o relatório no formato padrão (12.5). O usuário traz o relatório para o Claude.
4. **Conferência.** O Claude abre a *branch* no GitHub e confere a entrega contra a especificação e o pedido.
5. **Revisão extra (só nível A, obrigatória a partir da fase 3, D-136).** O Claude monta o pacote de revisão (o trecho da especificação e a mudança). O usuário cola no ChatGPT e traz o parecer.
6. **Correção, se precisar.** O Claude escreve o pedido de correção, e o ciclo volta ao passo 2.
7. **Merge.** *Merge* é juntar a *branch* à versão principal. O usuário só aperta o botão de *merge*, no app do GitHub, depois que o Claude disser "pode juntar". Frase dele: "pode ser".
8. **Registro.** A ficha e o painel ficam atualizados (12.4).

**Continua como está (§5, item 8):** se a tarefa mostrar uma lacuna na especificação, o trabalho para e vira pergunta em `PERGUNTAS_ABERTAS.md`. Ninguém inventa no código.

### 12.4 Controle: o painel e as fichas

Frase do usuário: "eu preciso que tudo siga procedimento documental que permita eu entender e saber se teremos problemas, se vai dar erros, etc".

- **Onde fica:** na pasta `controle/` da raiz do repositório, separada de `specs/`. O painel é `controle/PAINEL.md`, e cada tarefa tem uma ficha em `controle/tarefas/` (por exemplo, `controle/tarefas/T-001.md`).
- **Linguagem:** português simples, sem termos técnicos. Quem lê é o usuário.
- **Ficha da tarefa.** Quatro partes:
  1. **O que vai ser feito**, numa frase. Exemplo: "criar a regra que libera a próxima etapa de um processo".
  2. **Risco:** baixo, médio ou alto, com o motivo. Exemplo: "alto, porque todo o sistema depende dessa regra".
  3. **O que pode dar errado**, e como os testes vão pegar isso.
  4. **Resultado:** testes verdes ou vermelhos, o que o Claude conferiu e se está liberado para juntar.
  A ficha também guarda o pedido e o relatório da tarefa, para o histórico ficar completo.
- **Painel.** Cada tarefa aparece com uma cor:
  - **verde:** tudo certo;
  - **amarelo:** em andamento ou em revisão;
  - **vermelho:** tem problema, e a ficha diz qual é e o que vai ser feito.
  O painel também mostra a fase atual e a próxima tarefa. Assim o usuário sabe em poucos segundos se há algo errado, sem precisar entender o código.
- **Quem atualiza:** o Antigravity, no mesmo *commit* da tarefa, porque a conversa do Claude não escreve no repositório. O Claude confere.
- **Dia a dia:** o usuário pergunta "qual é a próxima?", o Claude lê o painel e entrega o pedido pronto.

### 12.5 Formatos do pedido e do relatório

**Pedido da tarefa** (escrito pelo Claude):
- número e nível da tarefa;
- objetivo, numa frase;
- o trecho da especificação ou a decisão de onde ela vem;
- os arquivos que podem ser mexidos e o que não pode ser tocado;
- o modo: "aplicar exatamente" (nível A) ou "desenvolver";
- os testes que precisam passar, e quem roda (12.6);
- o que conta como pronto;
- o que atualizar na ficha e no painel.

**Relatório** (devolvido pelo Antigravity):
- o que foi feito e em quais arquivos;
- a saída real dos comandos do pedido (escrever "funcionou" não vale; §5, item 5);
- as dúvidas e o que ficou de fora.

### 12.6 Testes

Três barreiras, nesta ordem:
1. **Antes de enviar:** o Claude roda os testes e ensaia a entrega numa cópia limpa. No que o Antigravity escreve (níveis B e C), o Claude roda os testes na *branch*, antes de dizer "pode juntar". O ambiente do Antigravity não acessa o registro do npm, então ele não roda testes (D-135).
2. **Na hora do envio:** o GitHub roda os testes sozinho a cada *pull request* (§6; é grátis em repositório público). Se der vermelho, a mudança não entra.
3. **Validação do usuário (continua como está, fase 3):** ele lê os cenários em português ("dado… quando… então…") e aprova.

No nível A, o Claude escreve os testes antes do código, e o código só é aceito se passar neles.

### 12.7 Segurança

- **Aprovação no Antigravity (mudou, D-135):** o modo que pede aprovação antes de cada ação ("Request Review") foi ligado e testado em 22/12/2026, e na nuvem ele roda sem perguntar. Quem protege é a trava da versão principal.
- **Merge só pelo usuário (validado):** como no 12.3, passo 7.
- **Versão principal travada:** uma regra do GitHub (gratuita em repositório público) impede mudança direta na versão principal. Tudo passa por *pull request*, com a conferência verde. Vale também para o dono: a lista de exceções fica vazia.
- **Chaves e senhas (§6, D-135):** as do sistema, nos *secrets* do Cloudflare; a de publicar, nos do GitHub, copiada direto pelo usuário. Nenhuma IA recebe chave. Nada disso vai para o repositório, que é público. Também nunca entram dados reais.
- **Uma IA por parte do código:** duas IAs nunca mexem no mesmo arquivo ao mesmo tempo.
- **Especificações:** o Antigravity nunca altera `specs/` por conta própria. A pasta só muda com uma versão nova deste pacote, vinda da conversa de especificação, com a tag `specs-v<versão>`.

### 12.8 Regras para todas as IAs

O Antigravity lê o `AGENTS.md` da raiz do repositório, e não lê o `CLAUDE.md`. O Claude Code lê o `CLAUDE.md`. Para existir um único lugar com as regras, elas ficam no `AGENTS.md`, e o `CLAUDE.md` só aponta para ele. Para o ChatGPT, que não lê o repositório, as regras que importam para a tarefa vão junto no pacote de revisão.

### 12.9 Uso da cota

- **Claude:** o que exige mais cabeça (arquitetura e nível A).
- **Antigravity com Gemini:** o volume de trabalho (níveis B e C).
- **ChatGPT:** revisões e reserva quando faltar cota.
- **Tarefas pequenas:** um ou dois arquivos por vez, para cada volta ser rápida.

### 12.10 Toda versão nova vem com o pedido para subir

Pedido do usuário (21/12/2026): "sempre que fosse feito coisas e surgissem novas versões, surgisse uma opção para já me dar um prompt e mandar subir no antigravity".

**Regra.** Quem entregar uma versão nova deste pacote entrega também o pedido pronto para o Antigravity subir essa versão para `specs/`, **depois que o usuário conversar sobre a versão e aprovar**. Frase dele (21/12/2026): "precisamos conversar e decidir as coisas antes de vc já sair trazendo prompt do antigravity. o prompt do antigravity é só quando a versão tiver pronta." O usuário só anexa o zip e cola o pedido. Depois que subir, o Claude confere no GitHub se ficou igual ao pacote.

**Modelo do pedido** (trocar `X.YY` pelo número da versão; a lista de arquivos esperados é opcional):

```text
Tarefa: atualizar as especificações para a versão X.YY.

1. Use o arquivo zip das especificações X.YY que anexei a este projeto.

2. Substitua TODO o conteúdo da pasta "specs" pelo conteúdo do zip:
   - Se o zip tiver uma única pasta por fora, use o que está DENTRO dela. O nome da versão não deve aparecer em nenhuma pasta.
   - Arquivos que existem na pasta "specs" mas não estão no zip devem ser APAGADOS.
   - Arquivos novos do zip devem ser adicionados.
   - Mantenha exatamente a organização interna do pacote: mesmas pastas, mesmos nomes de arquivo.

3. Não altere, não corrija, não renomeie e não reformate nenhum arquivo. Copie exatamente como está.

4. Não mexa em nada fora da pasta "specs".

5. Trabalhe numa branch. Faça um único commit com a mensagem:
   "docs(specs): versão X.YY"

6. Crie a tag "specs-vX.YY" nesse commit, envie a branch e a tag e abra um pull request. Não faça o merge.

7. Ao final, me mostre três listas: arquivos adicionados, alterados e apagados.
```

### 12.11 Limites conhecidos (pesquisa de 21/12/2026)

- **Arquivos enviados ao Antigravity:** no máximo 8 MB por arquivo e 50 arquivos por projeto.
- **Antigravity na nuvem:** roda tudo sem perguntar, mesmo no modo que pede aprovação (ver 12.7), e não acessa o registro do npm (visto em 27/12/2026).
- **Revisor automático do Gemini no GitHub:** a versão gratuita foi encerrada em 2026. A revisão fica com o Claude e o ChatGPT.
- **O Jules** (o agente anterior do Google) já não aceita tarefas e sai do ar em 31/12/2026. Não usar.
