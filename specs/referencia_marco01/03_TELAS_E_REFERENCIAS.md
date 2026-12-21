# InovaClínicas — navegação e wireframes

> **Cópia dos requisitos funcionais do Marco 01 (InovaClínicas).** A vigência de cada item está em `../MATRIZ_MARCO01.md`. Em caso de conflito, valem `../ESPECIFICACAO_TECNICA.md` e `../DECISOES.md`.

<!-- Fonte: 06_MAPA_GLOBAL_DE_NAVEGACAO.md, linhas 43–63 -->

## InovaClínicas — mapa

```text
InovaClínicas
├── GERAL
│   ├── Visão Geral → calendário dia / semana / mês
│   ├── Processos → biblioteca de modelos → editor linear de Tasks
│   └── Tasks → biblioteca → Console de configuração persistente
├── GESTÃO INTERNA
│   └── Rotinas e Execuções
│       ├── Rotinas (recorrência de Processo/Task)
│       └── Execuções (ocorrências recorrentes e avulsas)
└── SERVIÇOS
    ├── Clientes → detalhe → projetos do cliente + informações + eventos
    ├── Projetos → detalhe → processos / tasks avulsas / links / anotações
    │   └── Processo aplicado → lista/fluxo de Tasks → Console de execução
    └── Processos em andamento → lista transversal planejados/em andamento
```

Console InovaClínicas: página completa, acessível a partir de Task ou do zero; **atalho lateral específico A DEFINIR**, sem alterar as três divisões aprovadas. Calendário reúne compromissos independentes e prazos, com edição no calendário e no registro de Task. Gestão Interna não obriga Project interno. Serviços não é CRM de leads.

<!-- Fonte: Marco_01_Geral/04_APENDICE_UI_WIREFRAMES_E_REFERENCIAS.md, linhas 23–32 -->

### 1.2 Princípios de apresentação aprovados pela conversa

- Preferir listas compactas quando a função for administrar muitos registros.
- Reservar cartões para situações em que a expansão progressiva realmente ajude.
- Evitar cartões grandes e espaçamento excessivo nas listas administrativas: o usuário quer visualizar mais itens simultaneamente.
- Ações de linha devem ser discretas, com poucos ícones e sem excesso de botões aparentes.
- Informações secundárias devem aparecer em texto menor/linha auxiliar, sem competir com o nome do registro.
- Mostrar primeiro o que está ativo ou contém conteúdo; manter histórico e itens finalizados acessíveis, mas fora da visualização operacional principal quando assim definido.
- Não transformar os exemplos em obrigação de copiar literalmente cores, ícones ou nomes fictícios. A estrutura e o comportamento são o que foram aprovados.

<!-- Fonte: Marco_01_Geral/04_APENDICE_UI_WIREFRAMES_E_REFERENCIAS.md, linhas 143–346 -->

## 3. InovaClínicas — telas e padrões visuais

### 3.1 Menu lateral

```text
INOVACLÍNICAS
  GERAL
    Visão Geral                 → calendário operacional
    Processos                   → biblioteca de modelos
    Tasks                       → biblioteca de modelos

  GESTÃO INTERNA
    Rotinas e Execuções         → vistas Rotinas / Execuções

  SERVIÇOS
    Clientes
    Projetos
    Processos em andamento
```

A separação **Geral / Gestão Interna / Serviços** foi solicitada pelo usuário. “Rotinas e Execuções” substitui o nome antigo “Processos em andamento” na Gestão Interna. “Processos em andamento” continua como item de Serviços para as execuções ligadas aos Projetos de clientes.

### 3.2 Visão Geral — calendário empresarial

**Direção visual aprovada:** calendário inspirado no Google Calendar. A conversa mostrou referências de calendário do Google, mas não fechou um screenshot pixel-perfect ou um design final próprio.

O calendário deve ter visualizações **Mês / Semana / Dia**, navegação entre períodos e uma área para criar compromissos. Reúne:

- prazos de Tasks e Processos de Serviços;
- prazos de rotinas e execuções da Gestão Interna;
- reuniões, chamadas, apresentações e compromissos gerais;
- eventos independentes, sem vínculo obrigatório.

Um compromisso pode ter vínculo opcional com Cliente, Projeto, Processo ou Task. O mesmo evento aparece no calendário e no contexto vinculado, sem criar cópias. Prazo de Task pode ser editado na própria Task ou no calendário; ambos atualizam a mesma informação. Movimentação direta de evento no calendário (ex.: arrastar para outra data) é parte da experiência desejada.

**Não tratar como implementado no MVP:** sincronização com Google Calendar. O modelo deve ser preparado para uma integração futura, mas a integração externa não foi aprovada para agora.

### 3.3 Lista de Clientes

- lista compacta;
- ordenação alfabética;
- clientes ativos destacados acima dos demais, com indicador visual de status;
- acesso para abrir, editar e gerenciar;
- apenas clientes atuais, sem leads ou pipeline comercial.

A densidade deve seguir o princípio de listas compactas, sem obrigar que todos os detalhes cadastrais apareçam na linha.

### 3.4 Página do Cliente — exemplo de composição aprovado

**O usuário aprovou a proposta de página com três áreas principais:**

```text
┌──────────────────────────────────────────────────────────────┐
│ Nome do Cliente                               [Ativo] [Editar]│
├──────────────────────────────────────────────────────────────┤
│ Informações do cliente                              [Recolher]│
│ Contato, dados cadastrais, observações, ficha e link do Drive │
├──────────────────────────────────────────────────────────────┤
│ Projetos                                      [+ Novo projeto]│
│  [Projeto 01]                                      [Gerenciar]│
│  [Projeto 02]                                      [Gerenciar]│
├──────────────────────────────────────────────────────────────┤
│ Próximos compromissos                                        │
│  Evento / data / acesso ao calendário                         │
└──────────────────────────────────────────────────────────────┘
```

- Informações cadastrais/contato/observações/ficha/links em seção recolhível.
- **Projetos são o conteúdo principal** da página, com criar e abrir/gerenciar.
- Próximos compromissos são resumo vindo do calendário.
- Não listar/expandir todas as Tasks do Cliente nessa página.

### 3.5 Lista de Projetos de Serviços

O menu “Projetos” abre uma lista para consultar e administrar Projetos de clientes. Um Cliente pode ter vários Projetos independentes. A lista deve manter visual administrativo compacto, com busca/criação e status visível na linha, seguindo a linguagem de listas do produto.

Status do Projeto: **Planejado / Em andamento / Pausado / Finalizado**. Em andamento e Planejado aparecem com prioridade na visualização operacional; Pausado vem depois; Finalizado fica em área de histórico/consulta.

### 3.6 Página do Projeto — exemplo de composição aprovado

A página do Projeto não deve ser um repositório de arquivos nem exigir navegação por Tasks para encontrar materiais. Composição discutida:

```text
┌──────────────────────────────────────────────────────────────┐
│ Nome do Projeto                              [Status] [Editar]│
│ Cliente                                                      │
├──────────────────────────────────────────────────────────────┤
│ Processos                                  [+ Adicionar]      │
│  Processo A — progresso / status / prazo       [Abrir]        │
│  Processo B — progresso / status / prazo       [Abrir]        │
├──────────────────────────────────────────────────────────────┤
│ Tasks avulsas                               [+ Adicionar]      │
│  Ajuste pontual — status / prazo                             │
├──────────────────────────────────────────────────────────────┤
│ Arquivos e links                            [+ Adicionar link]│
│  Pasta principal do Google Drive                              │
│  Figma / Docs / planilhas / outros links úteis                │
├──────────────────────────────────────────────────────────────┤
│ Anotações gerais                                              │
└──────────────────────────────────────────────────────────────┘
```

- Processos aplicados são exibidos de forma resumida, com progresso e acesso à execução.
- Tasks avulsas ficam em seção própria; não precisam de Processo artificial.
- Arquivos/links ficam **centralizados no Projeto**. Pasta principal do Google Drive é a referência mais importante; links adicionais podem apontar para Figma, Docs, planilhas etc., com nome e descrição opcional.
- O aplicativo guarda referências/links e metadados, não cópias de todos os arquivos.
- Anotações gerais permanecem acessíveis na página.
- Não expandir todas as Tasks de todos os Processos na página principal.

### 3.7 Bibliotecas — Processos e Tasks

O menu Geral contém duas áreas distintas: **Processos** e **Tasks**.

- Processos: modelos reutilizáveis compostos por Tasks já cadastradas.
- Tasks: modelos padronizados, reutilizáveis em vários Processos ou aplicáveis de forma avulsa.
- As listas e campos específicos de cada biblioteca ainda precisam de detalhamento; não há screenshot final aprovado dessas listagens.

### 3.8 Editor de Processo — sequência linear simples

**Referência visual original preservada:** `referencias_visuais/inovaclinicas_editor_linear_referencia.png`.

![Referência visual de fluxo vertical simples enviada pelo usuário](referencias_visuais/inovaclinicas_editor_linear_referencia.png)

O usuário quer a simplicidade da composição vertical: blocos empilhados, conectores e controles de adicionar entre as etapas. A referência original contém elementos de automação, mas eles **não devem ser copiados**.

**Composição aprovada para o editor:**

- título/nome do Processo;
- sequência vertical de blocos, cada um representando uma Task existente na biblioteca;
- botão/ícone **+** entre blocos para inserir Task naquela posição;
- opção para adicionar Task ao final;
- ações discretas em cada bloco para abrir/consultar, remover e reorganizar;
- salvar Processo.

**Não incluir:** Timer Event, Call Workflow, webhooks, API, Start/End lógicos, condições, bifurcações, caminhos paralelos ou regras de automação. Se houver duas possibilidades de procedimento, criar dois Processos.

### 3.9 Processo aplicado — execução e acompanhamento

A execução usa o mesmo conceito linear, agora com estado operacional:

- cabeçalho com nome do Processo e Projeto/Cliente;
- indicador de progresso (ex.: “3 de 5 Tasks”, barra percentual);
- lista de Tasks na sequência definida;
- cada Task tem status **A fazer / Em andamento / Concluída**;
- permitir reabrir uma Task concluída;
- progresso calculado a partir das Tasks concluídas;
- sem bloqueio automático: a sequência orienta, mas o usuário pode atualizar qualquer Task.

O usuário aprovou duas formas de visualizar a execução: **lista funcional** e **fluxo linear simples somente para consulta**. Não são dois modelos de dados nem dois editores; mostram a mesma execução.

### 3.10 Task — Console de configuração e execução

**Decisão de UX aprovada:** um único Console reutilizado em dois modos, não duas ferramentas independentes.

**Modo Configuração (biblioteca):**
- página/ambiente de Console com dados persistentes;
- criar ou editar Task padrão;
- definir parâmetros, instruções, regras, referências e Skills;
- pré-visualizar prompt;
- salvar configuração da Task.

**Modo Execução (a partir de Task aplicada):**
- abre em **página completa**, não painel lateral;
- pré-carrega dados do modelo/snapshot da Task;
- aceita contexto e ajustes temporários para aquela geração;
- permite revisar e gerar/copiar prompt;
- lista os arquivos/pacotes que devem ser anexados manualmente na IA externa;
- alterações temporárias não alteram a biblioteca nem o snapshot da execução.

Também é possível abrir o Console do zero. O layout detalhado dos campos ainda está pendente; o que foi aprovado é a reutilização da mesma interface e a separação persistente/temporária.

### 3.11 Gestão Interna — Rotinas e Execuções

Item lateral **Gestão Interna → Rotinas e Execuções**. Dentro da mesma página existem duas visualizações:

- **Rotinas:** cadastrar/configurar recorrências de Processos inteiros ou Tasks individuais;
- **Execuções:** acompanhar ocorrências recorrentes e trabalhos avulsos.

Tipos previstos/aprovados:
- Processo recorrente ou avulso;
- Task individual recorrente ou avulsa;
- recorrência semanal com vencimento até determinado dia da semana (ex.: quarta ou sexta);
- recorrência mensal com vencimento até dia X;
- cada ocorrência tem acompanhamento próprio.

Estados de andamento da ocorrência: **Pendente / Em andamento / Concluída / Dispensada**. “Atrasada” é indicação calculada quando o prazo vence e a ocorrência continua não concluída. Ocorrência atrasada permanece, não bloqueia a próxima, pode ser concluída depois ou dispensada manualmente.

Não exigir Projeto interno nem Cliente para iniciar Processos/Tasks da Gestão Interna. Execuções internas e execuções de Serviços usam a mesma biblioteca, mas têm contextos de execução distintos.

**Ainda não há wireframe final aprovado** de Rotinas e Execuções; a separação em duas visualizações está aprovada, mas o controle visual exato (abas, segmented control ou links) não foi fechado.

### 3.12 Serviços — Processos em andamento

Lista transversal de Processos aplicados aos Projetos de clientes, em formato compacto. A linha deve ajudar a identificar:

- nome do Processo;
- Cliente;
- Projeto;
- status;
- progresso das Tasks;
- prazo.

A visualização principal inclui Processos **Planejados** e **Em andamento**. Concluídos ficam acessíveis por filtro/histórico. “Agendado” não é status separado; um Planejado pode já ter data programada.
