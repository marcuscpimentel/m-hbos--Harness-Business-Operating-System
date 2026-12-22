# Mapa de módulos — mHBOS

**Status:** rascunho para discussão · 07/12/2026 · proposta do Claude · **situações atualizadas em 16/12/2026** (`COMPATIBILIZACAO.md`, rodada 8) e em 18/12/2026 (Console absorvido; a base de conhecimento saiu da lista, porque as notas de aprendizado já estão no modelo como Nota)

**Nota (21/12/2026, D-058):** "módulo" aqui é só um jeito de agrupar as telas e as funções para a conversa. No sistema não há módulos: tudo são processos na mesma estrutura (etapas, pontos de ancoragem, agente), agrupados por setores que a empresa cria, e o núcleo não depende de nenhuma parte específica.

Situação de cada item:
- **Especificado** — aprovado no Marco 01.
- **Novo · MVP** — decidido nesta fase, com as decisões indicadas e os dados no `MODELO_CONCEITUAL.md`.
- **A levantar** — ainda sem requisitos. Nada deve ser inventado antes do levantamento.

## Fundação (transversal: todos os módulos usam)

| Peça | Situação | Origem |
|---|---|---|
| Atores, identidade e permissões (pessoas e agentes) | Novo · MVP | D-005 |
| Histórico de eventos completo (quem, o quê, quando, antes e depois; versões de Modelos e configurações) | Novo · MVP | D-005, D-027 (substitui a I-18) |
| Sugestões e aprovação item a item (antes "pacotes de alterações") | Novo · MVP | D-005, D-010, D-037 |
| Motor de lembretes e automações (regras, Cron Triggers, notificações) | Novo · MVP | D-008, D-009 |
| API (contrato) e servidor MCP | Novo · MVP | D-005, D-006 |
| Entrada por JSON (LLMs preparam, vira sugestão, você aprova) | Novo · MVP | D-043 (P14) |
| Configurações (tudo o que é configurável, com valor padrão e histórico) | Novo · MVP | D-025 |

## Módulos de negócio

| # | Módulo | Situação | Observação |
|---|---|---|---|
| 1 | **Agenda** (Visão Geral, calendário) | Especificado | Dia, semana e mês; eventos com vínculo opcional; um único registro de prazo |
| 2 | **Contatos e clientes** | Novo · MVP | Cadastro único: lead → cliente → ex-cliente; a empresa é o contato interno; etiquetas livres, como `parceiro`; ficha em texto; marcas (D-031, D-037, D-030) |
| 3 | **Projetos** | Especificado | Processos aplicados, tarefas avulsas, links e anotações. O projeto é opcional: todo trabalho tem um dono, cliente ou empresa (D-037) |
| 4 | **Biblioteca de Processos e Tarefas** | Especificado | Sequência linear; editor vertical; versões imutáveis; Skills (D-032) |
| 5 | **Execução** (Processos em andamento; Rotinas, D-037) | Especificado | Snapshots, status e progresso; recorrência gerada pelos Cron Triggers |
| 6 | **Console** (prompts com contexto) | Especificado, **absorvido** | O Console do Marco 01 virou o **roteiro guiado** da tarefa manual, com o painel de contexto e o prompt pronto (D-018, D-029), e a **reunião assistida** (D-010) (`MATRIZ_MARCO01.md`, I-23 a I-26). Não é um módulo à parte; a posição do atalho fica para a fase 4 (Q-010) |
| 7 | **Reuniões e Decisões** | Novo · MVP | Reunião assistida, ata e histórico de decisões (D-010) |
| 8 | **Comercial / CRM** (propostas com versões, funis, follow-ups) | Novo · MVP | D-031, D-035, D-037. As páginas que o cliente vê ficam na Área do cliente (D-034) |
| 9 | **Controle de pagamentos** (cada parcela: paga ou não) | Novo · MVP, simplificado (D-041) | Parcelas cadastradas à mão no contrato, com prazo e a marcação de paga (Q-077, Q-078). Vencem por data ou depois de uma medição de entrega; o extra cobrado vira parcela (D-043). Nota fiscal, impostos, contador, contas a pagar, fluxo de caixa e custos ficam fora |
| 9b | **Contratos** | Novo · MVP | Nasce da proposta aceita; vigência; pausar ou finalizar; aviso antes do fim da vigência; renovação e reajuste manuais (D-031, D-041, D-043) |
| 9c | **Entregáveis e medições** | Novo · MVP | Entregável como unidade comum, reserva, previsão por pacote, tela única de entregáveis (D-038); medição de período (fechamento do pacote) e medição de entrega (D-043, Q-084) |
| 9d | **Indicadores** (fechamento mensal) | Novo · MVP | No dia 1º, o sistema grava os 13 números estratégicos do mês anterior (comercial, financeiro, produção) numa tabela pequena; meses passados são lidos dela, o mês em andamento é calculado na hora (D-046) |
| 10 | ~~Gestão administrativa~~ | **Retirado** | "Isso tudo é processo": o administrativo é feito por processos internos (D-031) |
| 11 | **Social media e conteúdo** (agenda de conteúdos, publicação como complemento do entregável, métricas opcionais, regras de alternância). **Opcional, em duas partes independentes:** social media da empresa (a marca da própria empresa) e social media para clientes (as marcas dos clientes), cada uma ligada ou desligada nas Configurações | Novo · MVP · opcional | D-030, D-038, D-025 (21/12/2026). Também cobre a Q-013 (marketing da própria empresa) |
| 12 | **Área do cliente** (app separado): propostas, cópias de contratos, entregas, aprovações | **Fora do MVP** do sistema principal | D-034. O MVP só deixa a interface pronta (API, ator `cliente_externo`, dados). Login: Q-060 |
| — | ~~Demandas~~ · ~~Finanças PF~~ | **Fora** | Demandas: a fila de tarefas basta. Finanças PF: fora do sistema (D-031) |
| — | ~~Gestão de referências~~ | **Fora** | O usuário escolhe as referências e as coloca num lugar pré-definido. Um app separado pode vir no futuro (D-040) |
| — | ~~Nota fiscal, impostos e contador~~ · ~~Relatórios para o cliente~~ · ~~Satisfação, depoimentos e cases~~ · ~~Regras de publicidade em saúde e autorização de imagem~~ · ~~Operação técnica do cliente~~ · ~~Freelancers~~ | **Fora** | D-041. Planejamento, revisão e capacidade da empresa são processos, não módulos |

## Roteiro de levantamento para cada módulo

1. **Objetivo:** que problema resolve e quem usa.
2. **Entidades:** o que se cadastra e como se relaciona com o resto.
3. **Estados e transições:** ciclo de vida de cada entidade.
4. **Fluxos principais:** o passo a passo do dia a dia.
5. **Telas:** seguindo a referência de UX.
6. **Regras e automações:** o que o sistema faz sozinho (D-009).
7. **Papel do agente:** o que o Claude lê, o que propõe e o que precisa de aprovação.
8. **MVP ou fase seguinte.**
