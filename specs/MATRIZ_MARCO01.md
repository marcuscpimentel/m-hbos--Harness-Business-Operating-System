# Matriz de vigência — decisões do Marco 01 (I-01 a I-41)

> A coluna **Versão 2** diz o que vale hoje. As colunas do meio citam documentos da 1.73, que estão em `historico/v1.73/`.

**Atualizada em:** 22/12/2026, com a coluna da versão 2 · I-01 e I-05 revistas em 18/12/2026
**Fonte original:** `referencia_marco01/02_CHECKLIST_DE_DECISOES.md`. O texto completo dos requisitos está em `referencia_marco01/01_REQUISITOS_FUNCIONAIS_E_UX.md`.

Esta matriz diz **o que do Marco 01 continua valendo** depois da fase iniciada em 07/12/2026. Quem for implementar deve ler os requisitos do Marco 01 **filtrados por esta matriz**.

**Legenda de status:**
- ✅ **Vigente:** vale como está.
- ➕ **Vigente e ampliada:** vale, com complementos das decisões novas.
- ⚠️ **Em revisão:** há conflito aberto.
- 🔄 **Substituída (total ou parcial):** não vale mais, ou vale só em parte.

| ID | Decisão (resumo) | Status | Referência nova | Versão 2 |
|---|---|---|---|---|
| I-01 | Menu em GERAL / GESTÃO INTERNA / SERVIÇOS | ➕ | Grupos novos virão com os módulos Comercial/CRM e Reuniões (`MODULOS.md`). O controle de custos saiu (D-041) | Muda: o menu mostra o motor e os esquemas ligados |
| I-02 | GERAL: Visão Geral, Processos, Tasks | ✅ | Nomes: Modelos de Processo e Modelos de Tarefa (D-014) | Continua; entram Fluxos, Funções, Conexões e Esquemas |
| I-03 | GESTÃO INTERNA: Rotinas e Execuções | ➕ | É o uso principal em 2027 e se organiza por área (D-017). **A tela passa a se chamar "Rotinas"** (D-037) | Continua (Rotinas) |
| I-04 | SERVIÇOS: Clientes, Projetos, Processos em andamento | ✅ | | Muda: Clientes é essencial; Projetos é livre |
| I-05 | Clientes só atuais, sem CRM nem leads | 🔄 | O CRM entra no escopo (D-001): cadastro único contato → oportunidade → cliente, com leads (D-031, Q-012 respondida) | Já não valia; Leads e Clientes são essenciais separados |
| I-06 | Página do Cliente | ✅ | Os dados do cliente vêm de outro módulo, por referência (`MODELO_PROCESSOS_E_TAREFAS.md`, "Fontes de dados") | Muda: a página é montada dos esquemas ligados |
| I-07 | Um Cliente tem vários Projetos | ✅ | | Vai para o esquema livre Projetos |
| I-08 | Projeto com zero ou mais Processos e Tasks avulsas | ✅ | | Vai para o esquema livre Projetos |
| I-09 | Task genérica "Ajuste pontual" | ✅ | | Continua |
| I-10 | Página do Projeto | ✅ | | Vai para o esquema livre Projetos |
| I-11 | Links e entregáveis centralizados no Projeto (Drive) | ➕ | As saídas das tarefas também ficam registradas (Q-030, Q-040) | Muda: arquivos ficam na entrega e em Documentos |
| I-12 | Status de Projeto: Planejado, Em andamento, Pausado, Finalizado | ✅ | | Vai para o esquema livre Projetos |
| I-13 | Processo = sequência linear de tarefas | ➕ | Continua linear, agora com **pontos de ancoragem** (D-013) | Continua dentro do processo; entre processos, vale o fluxo |
| I-14 | Sem condicionais; caminhos alternativos são processos diferentes | ➕ | Pré-condições viram **entradas obrigatórias** que bloqueiam (D-018) | Continua dentro do processo; o caminho é escolhido no fluxo pelo resultado (D-068) |
| I-15 | Editor vertical simples | ➕ | Passa a incluir pontos de ancoragem (D-013) | Continua; o fluxo ganha um editor próprio |
| I-16 | Template separado da execução | ✅ | Modelo de Tarefa e Tarefa (D-014) | Continua |
| I-17 | Snapshot ao aplicar | ➕ | Snapshot mais **ajustes justificados** (D-013) | Continua; vale também para o fluxo |
| I-18 | Sem histórico, versionamento ou auditoria pesados | 🔄 | **Substituída:** histórico completo e versionamento de Modelos (D-027, `ESPECIFICACAO_TECNICA.md` §11) | Já não valia (D-027) |
| I-19 | Sem bloqueio obrigatório na sequência | 🔄 | Os **pontos de ancoragem bloqueiam** (D-013). Fora deles não há bloqueio, exceto por entrada obrigatória ausente (D-018) | Já não valia inteira; segue a D-013 |
| I-20 | Estados da Task: A fazer, Em andamento, Concluída; reabrir | 🔄 | Estados ampliados (D-027, `ESPECIFICACAO_TECNICA.md` §6) | Continua com os estados da D-027 |
| I-21 | Status do Processo: Planejado, Em andamento, Concluído | ➕ | Mais as condições derivadas (aguardando validação, bloqueado, atrasado). Ver §6 | Continua |
| I-22 | Lista de Processos em andamento | ✅ | | Continua |
| I-23 | Console com modos persistente e temporário | ➕ | Vira base do **roteiro guiado** (D-018) e da **reunião assistida** (D-010) | Continua como roteiro guiado |
| I-24 | Configuração da Task: parâmetros, instruções, Skills | ➕ | Substituída em conteúdo pelo **contrato da tarefa** (D-016) | Continua no contrato da etapa |
| I-25 | Console gera e copia prompt para IA externa | ➕ | Continua no roteiro guiado da tarefa manual (painel de contexto com o prompt pronto). Soma-se a execução pelo Claude via MCP, na tarefa em modo IA (D-018, D-020, D-023, D-029) | Continua |
| I-26 | Ajuste temporário no Console não altera Modelo nem snapshot | ✅ | | Continua |
| I-27 | Skill = pacote de arquivos; sem API de IA | ➕ | Continua sem API. O Claude executa pelo MCP com a conta Pro (D-007, D-023) | Continua |
| I-28 | Exemplo "Criar ficha do cliente" | ➕ | A ficha pronta é guardada como **texto no cadastro do cliente**, e não como arquivo no Drive (D-037) | Coberto pelo modelo geral de receber um cliente (MODELOS) |
| I-29 | Visão Geral = calendário (dia, semana, mês) | ✅ | | Continua; os compromissos dependem do essencial ligado |
| I-30 | Calendário com prazos e compromissos | ➕ | Inclui reuniões assistidas (D-010) | Continua |
| I-31 | Compromisso com vínculo opcional | ✅ | | Vai para o essencial Compromissos |
| I-32 | Prazo editável no calendário e na Task, numa única fonte | ✅ | Prazos padrão e recálculo (D-015) | Continua |
| I-33 | Integração com o Google Calendar no futuro, não no MVP | ✅ | | Continua, para depois da primeira entrega |
| I-34 | Modelagem compatível com eventos do Google | ✅ | | Vai para o essencial Compromissos |
| I-35 | Regras do calendário por status do Projeto | ✅ | | Vai para o esquema livre Projetos |
| I-36 | Gestão Interna sem projetos internos | ➕ | Trabalho interno: o dono é a empresa, com **área**; projeto opcional (D-017, D-037) | Muda: trabalho sem cliente é da empresa (D-102) |
| I-37 | Gestão Interna com visões Rotinas e Execuções | ➕ | As duas visões continuam; a tela se chama "Rotinas" e a visão de acompanhamento ganha outro nome na fase de telas (D-037) | Continua |
| I-38 | Recorrência de Processos e Tasks | ➕ | **Processo recorrente** gerado pelos Cron Triggers (D-002, D-017) | Continua |
| I-39 | Ocorrência atrasada permanece e não bloqueia a próxima | ✅ | | Continua |
| I-40 | "Atrasada" é condição derivada do prazo | ✅ | | Continua |
| I-41 | Calendário único | ✅ | | Continua |

**Também deixam de valer, do pacote do Marco 01:** Firebase/Firestore, plano Spark, a regra "sem backend próprio", o espelho no Supabase, a importação por copiar e colar como mecanismo de IA e o plano de marcos antigo (D-001 a D-004).
