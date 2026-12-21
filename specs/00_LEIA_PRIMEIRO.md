# Harness Business Operating System (mHBOS) — Pacote de especificações

**Versão:** 1.73 · **Data:** 21/12/2026

O **mHBOS** (o "m" é de Marcos) é um sistema para **empresas**: comercial, marketing, administrativo e operação, com o harness que organiza os processos e o trabalho dos agentes de IA. Serve para **qualquer tipo de empresa**. Os exemplos deste pacote usam uma **agência**, porque é o primeiro uso; no protótipo, ela se chama **Agência Exemplo** e é fictícia.

> Até a versão 1.63 o projeto se chamava **InovaClínicas**. O nome antigo continua nos registros históricos (`CHANGELOG.md`, `historico/` e `referencia_marco01/`), que não são reescritos.

## Para que serve

Este pacote é a **memória oficial do projeto**. Ele foi escrito para que **qualquer pessoa ou agente** consiga implementar o sistema **sem ter participado das conversas**. Nada importante deve existir só em chat.

> **Vai continuar o trabalho?** Leia primeiro o **`ONDE_PARAMOS.md`**: onde o trabalho parou (pausa até 18/01/2027), o próximo passo e como trabalhar com o usuário.

## Ordem de leitura para quem vai implementar

1. **`ESPECIFICACAO_TECNICA.md`:** o estado atual consolidado (arquitetura, componentes, estados, integração com o Claude, segurança, anti-requisitos e pendências que bloqueiam o código). **Comece por aqui.**
2. **`ARQUITETURA_HARNESS.md`:** como o sistema funciona por dentro (o harness): tudo é processo, tudo é estado, filas, contexto por tarefa, os dois papéis do agente e a parte estratégica, com exemplos de ponta a ponta (D-048 a D-054, 18/12/2026; no banco e nos contratos desde 20/12/2026, D-055).
3. **`MODELO_PROCESSOS_E_TAREFAS.md`:** o formato JSON de Modelos, Processos Aplicados, Tarefas, Pontos e Fontes de dados.
4. **`MATRIZ_MARCO01.md`** e **`referencia_marco01/`:** os requisitos funcionais da operação aprovados antes, com o que continua valendo.
5. **`DECISOES.md`:** cada decisão com contexto, alternativas e razões.
6. **`MODELO_CONCEITUAL.md`:** todas as coisas que o sistema guarda e os dados de cada uma (fase 1, etapa 1).
7. **`MODELO_LOGICO.md`:** cada tabela e coluna, com tipo, obrigatoriedade, regras e índices (fase 1, etapa 2, validado em 17/12).
8. **`MODELO_FISICO.md`:** o esquema Drizzle, as migrações do D1 e a medida das consultas com três anos de histórico (fase 1, etapa 3, validado em 17/12).
9. **`CONTRATOS.md`:** o formato exato de tudo o que entra e sai do sistema, inclusive Processos e Tarefas (fase 2: as 4 etapas feitas, com os formatos da arquitetura do harness, de 20/12, o catálogo de operações e as portas, de 21/12; falta a sua revisão na página `visualizacao/revisao_fase2.html`).
10. **`GLOSSARIO.md`**, **`PERGUNTAS_ABERTAS.md`**, **`MODULOS.md`**, **`REFERENCIA_UX.md`**.
11. **`COMPATIBILIZACAO.md`:** a conferência geral de 16/12/2026, com as regras para resolver conflitos e cada achado.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `ONDE_PARAMOS.md` | Onde o trabalho parou, o próximo passo, as regras de trabalho com o usuário e como gastar menos do limite de uso |
| `ESPECIFICACAO_TECNICA.md` | Especificação consolidada para implementação |
| `ARQUITETURA_HARNESS.md` | Como o sistema (o harness) e o agente trabalham juntos, com exemplos (D-048 a D-054). A parte de Claude Code e Codex está em estudo (Q-090) |
| `Especificação para criação de skills.txt` | Nota do usuário de 18/12/2026: os campos obrigatórios de toda skill (papel, o que lê e grava no banco, pode, não pode, roteiro, para quando, pronto se, contexto), com uma seção que aponta onde cada regra está nas specs |
| `MODELO_PROCESSOS_E_TAREFAS.md` | Formato genérico (JSON) de processos e tarefas |
| `METODO_IMPLEMENTACAO.md` | Como construir: fases, portas, fatias, ciclo de cada tarefa, práticas e, nas fases de código, o fluxo de trabalho com várias IAs (§12, D-056) |
| `DECISOES.md` | Decisões com contexto e razões (índice no topo) |
| `MATRIZ_MARCO01.md` | Vigência das decisões I-01 a I-41 do Marco 01 |
| `referencia_marco01/` | Requisitos funcionais, checklist e telas do Marco 01 (cópia integral) |
| `MODELO_CONCEITUAL.md` | Fase 1, etapa 1 (versão 2): todas as coisas do sistema, os dados de cada uma, as ligações, as três rodadas de revisão e os pontos para decisão. Visualização em `visualizacao/modelo_conceitual.html`; esquema completo em `visualizacao/esquema_completo.svg`, gerado de `visualizacao/modelo_dados.py` |
| `MODELO_LOGICO.md` · `modelo_logico/` | Fase 1, etapa 2 (D-044, validado em 17/12): o dicionário de dados e as decisões L-01 a L-22. Tudo é gerado de `modelo_logico/modelo_logico.py` por `gerar_modelo_logico.py`, que também escreve os esquemas SQLite e Postgres e a página `visualizacao/modelo_logico.html` |
| `MODELO_FISICO.md` · `modelo_fisico/` | Fase 1, etapa 3 (D-045, validado em 17/12): o esquema Drizzle gerado do modelo lógico (`projeto/src/schema.ts`), as migrações do D1 (`projeto/migrations/`), os dados de exemplo (`dados/exemplo.sql`), o teto de linhas por consulta e os scripts que conferem e medem tudo no D1 local (`rodar_tudo.sh`). O documento é gerado das medidas |
| `CONTRATOS.md` · `contratos/` | Fase 2 (D-047, em proposta; etapas 1 e 2 de 4 feitas em 17/12, os formatos da arquitetura do harness em 20/12, D-055, e as etapas 3 e 4 em 21/12): os esquemas Zod de cada tabela (gerados do modelo lógico), dos formatos JSON, dos Processos e Tarefas e dos avisos do canal; a conferência das ligações; o catálogo de operações (§7); as portas (§8: a API em OpenAPI, as ferramentas do MCP e o canal, em `contratos/portas/`); as decisões CT-01 a CT-44; a prova contra o protótipo (`node validar_prototipo.ts`); e a página de revisão da fase 2 (`visualizacao/revisao_fase2.html`, a porta da fase 2) |
| `TESTES_CONFORMIDADE.md` · `testes/` | Bateria de testes de conformidade (pedida em 17/12/2026, antes da fase 2): refazer tudo do zero, os modelos casam, o sistema se comporta, os documentos não se contradizem, as páginas abrem, e a releitura das decisões. Rodar de novo: `python3 testes/bateria.py` |
| `prototipo_validacao/` | Banco de teste (SQLite) gerado do modelo lógico, com dezembro de 2026 e janeiro de 2027 fictícios, as 28 perguntas do dia a dia, as 21 regras e o relatório das quatro rodadas (`RELATORIO.md`, `validacao.html`) |
| `benchmarks/` | Notas de benchmark por fase (pergunta, fontes, o que adotamos/rejeitamos e por quê) |
| `GLOSSARIO.md` | Significado exato de cada termo |
| `PERGUNTAS_ABERTAS.md` | O que falta definir |
| `MODULOS.md` | Mapa de módulos e roteiro de levantamento |
| `REFERENCIA_UX.md` · `referencias/` | Parte 1: padrão visual oficial (D-011). Parte 2: ideias de organização das telas tiradas de um vídeo, com 11 imagens em `referencias/video_comercial/` (proposta). Página de leitura em `visualizacao/referencia_ux.html`, gerada por `visualizacao/build_pagina_md.py` |
| `COMPATIBILIZACAO.md` | Conferência geral de todos os documentos contra as decisões (16/12/2026): regras para resolver conflitos, as rodadas e cada achado com a correção |
| `CHANGELOG.md` | Histórico de versões do pacote |
| `historico/` | Registros de 07/12 que não descrevem o estado atual, guardados para consulta: `historico/ATA_2026-12-07.md` (o raciocínio da sessão de abertura, com as alternativas descartadas) e `historico/LEVANTAMENTO_COMERCIAL.md` (o levantamento comercial; o que mudou depois está na nota do topo). Não precisam ser lidos para implementar |

## Ciclo de vida de cada item

`proposta → em discussão → validada → (substituída)`

- **Proposta:** levantada, ainda sem aprovação. **Validada:** aprovada explicitamente pelo usuário.
- **Nada é apagado.** O item substituído permanece, com o motivo e a referência ao item novo.
- Antes de registrar, verificar conflitos com o que já foi validado. Em conflito, vale a decisão validada mais recente (`COMPATIBILIZACAO.md`).
- A modelagem acompanha as decisões em paralelo.

## Regras de trabalho

- Ao fim de cada conversa importante, os itens novos entram aqui, com contexto, e o CHANGELOG é atualizado.
- **"Registrado" só vale quando está escrito neste pacote.**
- **Toda versão nova do pacote ganha o pedido pronto para o Antigravity subir a versão para o GitHub, depois que o usuário conversa sobre ela e aprova** (modelo no `METODO_IMPLEMENTACAO.md` §12.10, D-056).
- O pacote trata **exclusivamente do mHBOS**, um sistema para qualquer empresa. A agência é o exemplo, não um limite: o que for específico de um negócio fica em processos e configurações, não no núcleo.
- **Linguagem (pedido do usuário):** escrever em português natural do Brasil, sem traduções literais do inglês. Quando um termo técnico em inglês é o usado no dia a dia no Brasil (por exemplo, *commit*, *deploy*, *backlog*, *pipeline*, *kanban*, *ORM*), **manter o termo original** e explicá-lo na primeira vez, em vez de inventar uma tradução. Perguntas ao usuário devem ser diretas, com contexto concreto e sem jargão.
- **Em caso de conflito (ordem única de precedência, usada por todos os documentos):**
  1. as decisões validadas do `DECISOES.md` (vale a mais recente; regras em `COMPATIBILIZACAO.md`);
  2. `ESPECIFICACAO_TECNICA.md`;
  3. `ARQUITETURA_HARNESS.md`;
  4. `MODELO_PROCESSOS_E_TAREFAS.md` (formato de Modelos e Processos);
  5. `CONTRATOS.md` e `contratos/` (proposta, D-047);
  6. o Marco 01 (`referencia_marco01/`, filtrado pela `MATRIZ_MARCO01.md`).
  Uma diferença entre dois documentos é um erro a corrigir: quando não dá para saber qual vale, a pergunta vai para o usuário.
