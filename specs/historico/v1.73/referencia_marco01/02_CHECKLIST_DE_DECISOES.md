# InovaClínicas — checklist das decisões

> **Cópia dos requisitos funcionais do Marco 01 (InovaClínicas).** A vigência de cada item está em `../MATRIZ_MARCO01.md`. Em caso de conflito, valem `../ESPECIFICACAO_TECNICA.md` e `../DECISOES.md`.

<!-- Fonte: Marco_01_Geral/02_CHECKLIST_DECISOES_E_ALTERACOES.md, linhas 42–56 -->

## C. Aprovadas — InovaClínicas, navegação e clientes/projetos

- [x] I-01 — Menu agrupado em GERAL / GESTÃO INTERNA / SERVIÇOS.
- [x] I-02 — GERAL: Visão Geral, Processos, Tasks.
- [x] I-03 — GESTÃO INTERNA: Rotinas e Execuções.
- [x] I-04 — SERVIÇOS: Clientes, Projetos, Processos em andamento.
- [x] I-05 — Clientes somente atuais (sem CRM/prospecção/leads); lista compacta, ativos em destaque no topo, alfabética por grupo.
- [x] I-06 — Detalhe do Cliente: dados/links/ficha em seção recolhível, projetos em destaque, próximos eventos relacionados; sem expandir todas as Tasks.
- [x] I-07 — Um Cliente pode ter vários Projetos distintos, como Identidade Visual e Site.
- [x] I-08 — Projeto contém zero, um ou vários Processos; pode conter Task avulsa.
- [x] I-09 — Biblioteca com Task generalista “Ajuste pontual” para demandas pequenas registráveis sem criar Processo.
- [x] I-10 — Detalhe do Projeto: informações gerais, Processos com progresso, Tasks avulsas, Arquivos e links, Anotações.
- [x] I-11 — Links/entregáveis centralizados no Project; principalmente pasta Google Drive, links adicionais com nomes/descrições; não espalhar em Tasks.
- [x] I-12 — Projetos operacionais: Planejado, Em andamento, Pausado, Finalizado. Cancelado ainda não aprovado.

<!-- Fonte: Marco_01_Geral/02_CHECKLIST_DECISOES_E_ALTERACOES.md, linhas 57–75 -->

## D. Aprovadas — InovaClínicas, biblioteca e execução

- [x] I-13 — Processos são modelos independentes de clientes/projetos e constituídos por **sequência linear** de Tasks da biblioteca.
- [x] I-14 — Se existirem caminhos alternativos, criar Processos diferentes; sem condições/ramificações/automação.
- [x] I-15 — Editor visual simples vertical: adicionar Task, inserir no meio, remover, reordenar, consultar e salvar.
- [x] I-16 — Task Template (biblioteca) separada de Task Execution (trabalho real).
- [x] I-17 — Snapshot ao aplicar Processo/Task; biblioteca pode evoluir sem modificar execução anterior.
- [x] I-18 — Não implementar histórico/versionamento/auditoria pesados.
- [x] I-19 — Processo em execução = lista/fluxo linear, status de cada Task, progresso total; sem bloqueio obrigatório.
- [x] I-20 — Task em execução: A fazer, Em andamento, Concluída; reabertura possível.
- [x] I-21 — Processos de Serviços: Planejado, Em andamento, Concluído; **Agendado não é status separado**.
- [x] I-22 — Serviços/Processos em andamento lista Planejados e Em andamento; concluídos apenas via filtro/histórico.
- [x] I-23 — Console configurador e gerador compartilham interface, com modos persistente e temporário.
- [x] I-24 — Configuração Task: parâmetros, instruções, referências/Skills, pré-visualizar prompt, salvar modelo.
- [x] I-25 — Console gerador abre em página inteira de uma Task ou do zero; pré-preenche; gera/copia prompt para IA externa.
- [x] I-26 — Ajuste temporário no Console não altera Template nem Snapshot/Task em execução.
- [x] I-27 — Skill = pacote de arquivos reutilizável para agentes externos; mostrar arquivos a anexar manualmente, sem API de IA.
- [x] I-28 — Task “Criar ficha do cliente” gera prompt para IA externa; arquivo final preenchido no Drive do cliente.

<!-- Fonte: Marco_01_Geral/02_CHECKLIST_DECISOES_E_ALTERACOES.md, linhas 76–91 -->

## E. Aprovadas — InovaClínicas, calendário e rotinas

- [x] I-29 — Visão Geral = calendário empresarial inspirado no Google Calendar (dia/semana/mês).
- [x] I-30 — Calendário reúne deadlines de Processos/Tasks e compromissos gerais independentes.
- [x] I-31 — Compromisso pode ter vínculo opcional a Cliente/Projeto/Processo/Task.
- [x] I-32 — Prazo editável tanto pelo calendário (incluindo reagendar/mover) quanto pela Task; uma fonte de dados.
- [x] I-33 — Eventos recorrentes contemplados; integração Google Calendar futura, **não implementada no MVP**.
- [x] I-34 — Modelagem deve facilitar futura integração com eventos Google, sem copiar indiscriminadamente o serviço.
- [x] I-35 — Projeto Pausado oculta prazos pendentes das Tasks na visão operacional; Finalizado sem novas pendências; eventos/reuniões já agendados não são cancelados pela troca de status.
- [x] I-36 — Gestão Interna não exige Projetos internos; Processos/Tasks executados diretamente.
- [x] I-37 — Gestão Interna: abas/visões Rotinas e Execuções.
- [x] I-38 — Recorrência em Processos completos e Tasks avulsas; exemplos semanal até dia da semana e mensal até dia X; mais execuções avulsas.
- [x] I-39 — Ocorrência atrasada permanece, não impede a próxima, pode ser concluída tardiamente ou dispensada.
- [x] I-40 — “Atrasada” = condição por prazo; andamento/destino separados (pendente, em andamento, concluída, dispensada).
- [x] I-41 — Calendário da agência é único entre Gestão Interna e Serviços.
