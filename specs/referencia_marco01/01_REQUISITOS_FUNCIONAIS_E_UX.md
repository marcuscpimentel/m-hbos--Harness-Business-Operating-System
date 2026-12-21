# InovaClínicas — registro funcional integral

> **Cópia dos requisitos funcionais do Marco 01 (InovaClínicas).** A vigência de cada item está em `../MATRIZ_MARCO01.md`. Em caso de conflito, valem `../ESPECIFICACAO_TECNICA.md` e `../DECISOES.md`.

<!-- Fonte: Marco_01_Geral/01_REGISTRO_COMPLETO_MARCO_01.md, linhas 184–381 -->

## 3. InovaClínicas — especificação funcional e de UX aprovada

### 3.1 Finalidade

Sistema operacional para **clientes já existentes**, projetos de serviços, procedimentos internos e entregas. O foco não é um CRM de prospecção: **sem leads, pipeline comercial ou negociações no MVP**.

Processos e Tasks ajudam o usuário a **acompanhar e executar** o trabalho; não devem transformar cada microajuste em burocracia nem virar repositório de arquivos. A IA é usada **externamente**.

### 3.2 Navegação lateral — aprovado

```text
INOVACLÍNICAS
  GERAL
    Visão Geral                → calendário operacional
    Processos                  → biblioteca de modelos de Processos
    Tasks                     → biblioteca de modelos de Tasks
  GESTÃO INTERNA
    Rotinas e Execuções        → duas visualizações: Rotinas / Execuções
  SERVIÇOS
    Clientes                   → lista de clientes atuais
    Projetos                   → lista de projetos de clientes
    Processos em andamento     → lista transversal das execuções dos clientes
```

- A separação em **Geral / Gestão Interna / Serviços** foi expressamente pedida pelo usuário.
- Renomeação **aprovada**: Gestão Interna → **Rotinas e Execuções** (não “Processos em andamento”, que não abarcava Tasks isoladas e histórico).
- A InovaClínicas tem Console próprio, acessível a partir de Task e também **do zero**. A **posição exata de seu atalho no menu geral** ainda pode ser definida; não inventar item sem confirmação.
- Um item independente **Skills** no menu foi cogitado, mas a orientação posterior foi administrar Skill Packages **a partir das Tasks** inicialmente; biblioteca central de Skills como seção própria não foi aprovada como item de menu.

### 3.3 Visão Geral/calendário — aprovado

A Visão Geral é **calendário empresarial completo** inspirado no **Google Calendar**, **não só lista de prazos**.

Abrange:
- prazos operacionais de Tasks/Processos de **Serviços e Gestão Interna**;
- compromissos gerais: reuniões, apresentações, chamadas, entregas, atividades administrativas e eventos independentes;
- **eventos recorrentes** quando pertinente;
- visualizações **mês, semana e dia**;
- criação/edição direta pelo calendário, inclusive movimentação de data (interação do tipo arrastar, quando implementada);
- edição de prazo **tanto pelo calendário quanto pela Task**: ambos acessam a mesma informação lógica, sem cadastrar vencimento duplicado;
- compromisso com vínculo **opcional** com **Cliente, Projeto, Processo ou Task**, aparecendo também no contexto correspondente; vínculo não obrigatório;
- ao selecionar prazo vinculado, navegar para seu registro de origem;
- **integração futura possível** com Google Calendar — **não é requisito de integração ativa do MVP**.

**Diretriz de modelagem aprovada:** preparar a estrutura de eventos com compatibilidade conceitual com Google Calendar, contemplando início/fim, dia inteiro, fuso, recorrência, lembretes, participantes e identificadores externos **conforme a necessidade a detalhar na modelagem**. Compatibilidade futura não significa implementar toda a API Google nem sincronização agora. Evitar custos e serviços novos no MVP.

### 3.4 Regras de calendário conforme o status do Projeto — aprovado

Status dos **Projetos da agência**:
- **Planejado**;
- **Em andamento**;
- **Pausado**;
- **Finalizado**.

“Cancelado” foi sugerido como eventual necessidade futura, **não aprovado como status obrigatório**.

Regra de apresentação operacional do calendário:
- Projeto **Em andamento**: mostrar prazos das Tasks normalmente.
- Projeto **Planejado**: mostrar compromissos e prazos já definidos.
- Projeto **Pausado**: **não mostrar prazos pendentes das Tasks na visualização operacional padrão**, preservando registros.
- Projeto **Finalizado**: não gerar novas pendências; preservar histórico.
- **Reuniões/eventos já agendados NÃO são cancelados automaticamente** por mudança de status do Projeto.

A ordenação da lista de Projetos destaca Em andamento e Planejado, depois Pausado; Finalizado em consulta histórica separada.

### 3.5 Gestão de Clientes — aprovado

- Cadastro apenas de **clientes atuais/efetivos**; sem leads e CRM comercial.
- Lista **compacta**, em ordem **alfabética dentro de grupos**, com **clientes ativos destacados no topo** e indicador visual do status.
- Permitir entrar, editar e gerenciar.
- **Página do Cliente:**
  - cabeçalho com identificação/status;
  - **informações cadastrais, contato, observações, link da pasta Drive e ficha do cliente** em seção **recolhível**;
  - **Projetos do cliente como conteúdo principal**, com abrir/gerenciar e criar novo;
  - **próximos compromissos** vinculados ao cliente como resumo vindo do calendário;
  - **não** expandir todas as Tasks do cliente nessa página.
- Um Cliente pode possuir **diversos Projetos** em paralelo.

### 3.6 Gestão de Projetos de Clientes — aprovado

- Serviços distintos, como **Identidade Visual** e **Site Institucional**, normalmente são **Projetos distintos**, ainda que do mesmo Cliente.
- **Um mesmo Projeto pode ter zero, um ou vários Processos aplicados**. A possibilidade de mais de um Processo fica disponível mesmo que o usuário frequentemente utilize um só.
- **Tasks avulsas** também podem existir no Projeto, sem exigir a criação de um Processo artificial.
- A biblioteca terá Task genérica **“Ajuste pontual”** para registrar quando conveniente demandas simples; não exigir registrar todos os pequenos ajustes.
- **Página de Projeto:**
  1. informações gerais, cliente, status, contexto e links básicos;
  2. lista de **Processos aplicados** com progresso/status e acesso para abrir;
  3. **Tasks avulsas**;
  4. **Arquivos e links** centralizados;
  5. **Anotações gerais**.
- Não expandir automaticamente todas as Tasks de todos os Processos na página principal do Projeto; o usuário abre um Processo para ver sua sequência de Tasks.

### 3.7 Arquivos, entregáveis, assets — aprovado

- **Opção A, centralizada por Projeto**, escolhida explicitamente pelo usuário.
- O app **não é** repositório principal de arquivos, nem obriga a abrir Task/Processo para localizar documentos.
- Principal referência: **pasta do Projeto no Google Drive**.
- Possibilidade de cadastrar **links adicionais** úteis (Figma, Docs, planilhas, briefing, apresentações), com título e descrição opcional.
- Arquivos em si permanecem em Drive/Figma/serviços próprios; o app armazena **links e metadados**, sem cópia obrigatória de arquivos e sem integração automática Drive.
- Associação individual de cada arquivo a uma Task **não é obrigatória**.

### 3.8 Biblioteca geral de Processos e Tasks — aprovado

- **Processos** são **modelos reutilizáveis compostos por uma sequência linear de Tasks existentes** da biblioteca.
- **Tasks** também são modelos padronizados reutilizáveis; podem pertencer a múltiplos Processos e ser usadas avulsamente.
- Processos/Tasks da biblioteca existem **independentemente** de Clientes e Projetos.
- **Não há ramificações, lógica condicional, caminhos alternativos, obrigatoriedade sequencial automática ou editor DAG no Processo**.
- Se houver dois caminhos diferentes para um trabalho, serão **dois Processos diferentes**.
- A ordem das Tasks orienta a sequência de execução, **não bloqueia automaticamente** Tasks posteriores.

**Editor visual de Processo — aprovado como direção:** blocos compactos/empilhados **verticalmente**, ligados por linha/seta, com opção de **adicionar Task** (inclusive entre blocos), **reordenar**, **remover**, **abrir para consulta** e **salvar**. Interface simples, inspirada na imagem de referência que o usuário enviou; **não** copiar um editor completo de automação/fluxogramas.

**Substituído:** propostas antigas de Processos com fluxos paralelos, dependências complexas, editor de conexões e decisões condicionais. Também está substituída a descrição de “gestão de conexões” no sentido de grafo: no estado atual, trata-se essencialmente de **ordem linear**.

### 3.9 Instâncias aplicadas e Snapshot — aprovado

- Ao aplicar Processo ou Task a Projeto/execução, preservar **snapshot** da configuração utilizada (modelo e instruções relevantes).
- Alterações posteriores na biblioteca **não alteram retroativamente** aplicações anteriores.
- Nova aplicação usa configuração atual.
- Execução real é **mutável** para status, progresso, informações operacionais, links e entregas.
- Preservar o suficiente para consulta histórica, mas **não construir auditoria/versionamento completo** ou manutenção retroativa de modelos; utilidade diária prevalece.

### 3.10 Execução de Processo — aprovado

- O Processo em execução apresenta **lista/fluxo linear** das Tasks e progresso (ex.: **3 de 5 concluídas**, 60%).
- Task em execução com status: **A fazer**, **Em andamento**, **Concluída**.
- Alterar status diretamente; permitir **reabrir** Task concluída.
- O progresso do Processo é derivado das Tasks concluídas.
- Sem bloqueio obrigatório na sequência; usuário controla execução.
- Duas formas de visualizar a mesma execução: **lista funcional** e **fluxo visual simples, somente leitura**. Essas duas vistas não justificam editor separado nem grafo de ramificações.
- Ao abrir Task, acessar detalhes/configuração e botão de gerar prompt.

**Status do Processo dos Serviços — aprovado:** **Planejado** (com ou sem data programada), **Em andamento**, **Concluído**. Não criar status separado **Agendado**: o usuário rejeitou a distinção.

**Serviços → Processos em andamento:** lista compacta, cruzando Clientes e Projetos, com nome do Processo, cliente, projeto, status, progresso e prazo. Exibir **Planejados e Em andamento** por padrão; **Concluídos** acessíveis por filtro/histórico. O nome do menu continua “Processos em andamento”, embora também mostre planejados.

### 3.11 Task e Console InovaClínicas — aprovado

A edição de uma Task padronizada é **um Console construtor de prompts com dados salvos**. Reutilizar a mesma base de interface em dois modos:

**Modo configuração persistente (Biblioteca de Tasks):**
- criar/editar Task padrão;
- definir parâmetros, instruções/regras, referências, documentos e associações de Skills;
- **pré-visualizar prompt**;
- **salvar Task**.

**Modo geração temporária (execução):**
- abrir Console em **página completa** a partir de Task em execução; ou abrir Console do zero;
- chegar **pré-preenchido** com as informações da Task;
- permitir ajustes temporários na configuração e contexto;
- gerar/revisar/copiar prompt para ChatGPT/Claude/outro serviço **externo**;
- mostrar checklist/indicação de arquivos e **pacotes de Skills a anexar manualmente**;
- **não alterar** com esses ajustes nem a Task Template da biblioteca, nem o snapshot da Task em execução.

A execução da IA, perguntas de esclarecimento da IA e obtenção de resultados **ocorrem fora do aplicativo**.

**Exemplo aprovado:** Task **“Criar ficha do cliente”** prepara instruções para que o usuário envie o que sabe da clínica à IA externa, que deverá estruturar uma ficha padronizada e fazer perguntas se faltarem dados. A ficha real preenchida é guardada na pasta do cliente no Drive; demais Processos/Tasks a utilizam como referência externa, não como registro integral no app.

### 3.12 Skills — aprovado e pendente

- **Skills de agentes de IA**, não competências profissionais.
- **Pacotes de arquivos**, não apenas tags.
- Biblioteca/conjunto de Skills **reutilizáveis**, associadas a Tasks específicas.
- O Console da Task informa **quais arquivos/pacotes anexar manualmente** em serviço de IA externo.
- **Não** inserir automaticamente conteúdo de Skill no prompt, não exigir execução de Skill dentro do app e não integrar APIs de modelos.
- Formato, metadados, armazenamento físico/link externo, atualização do pacote e impacto do snapshot na Skill permanecem **pendentes** para modelagem/especificação.

### 3.13 Gestão Interna — Rotinas e Execuções — aprovado

O usuário prefere **não cadastrar Projetos internos obrigatórios**. Em Gestão Interna, pode iniciar diretamente um **Processo** ou **Task avulsa**, sem Cliente/Projeto.

Haverá duas visualizações na mesma página:

**Rotinas** — definição e configuração de recorrências;
**Execuções** — acompanhamento do que precisa ser feito (recorrentes e avulsos), incluindo histórico, atrasos e dispensas.

A recorrência poderá incidir sobre **Processo inteiro ou Task individual**. Exemplos:
- semanal: uma vez por semana **até quarta-feira** ou **até sexta-feira**;
- mensal: uma vez por mês **até o dia X**;
- execuções **avulsas** sem regra de recorrência, com prazo opcional.

Cada período/ocorrência gera acompanhamento próprio. Uma ocorrência atrasada:
- permanece pendente e sinalizada como **Atrasada**;
- **não** é apagada nem concluída automaticamente;
- **não impede** que surja a ocorrência seguinte;
- pode ser **concluída tardiamente** ou **dispensada manualmente**.

Andamento da ocorrência: Pendente / Em andamento / Concluída (e Dispensada). **Atrasada é condição calculada pelo prazo**, não estado que substitui andamento.

Prazos das rotinas e das Tasks aparecem no calendário da agência. **Como materializar ocorrências sem backend agendado pago** será definido na modelagem/implementação, mantendo Spark.

### 3.14 Operação de Serviços versus Gestão Interna — aprovado

- **Gestão Interna → Rotinas e Execuções**: somente trabalhos **internos da agência**, sem cliente obrigatório, tanto Processos quanto Tasks.
- **Serviços → Processos em andamento**: somente Processos **aplicados aos Projetos dos Clientes**.
- Ambas utilizam a **mesma biblioteca de modelos** Geral → Processos e Geral → Tasks, mas operam sobre **instâncias de execução distintas**.
- Não criar duas bibliotecas duplicadas nem duas agendas autônomas. O calendário operacional da InovaClínicas é único para sua operação.
