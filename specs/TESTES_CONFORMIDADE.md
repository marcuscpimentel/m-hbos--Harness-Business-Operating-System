# Testes de conformidade — mHBOS

**Gerado** por `testes/bateria.py` (grupos 1 a 5) · revisão manual em `testes/revisao_manual.md` (grupo 6) · pedido do usuário em 17/12/2026: "rode uma bateria de testes para garantir que o andamento até o momento está em conformidade", antes da fase 2.

**Resultado:** 23 de 24 testes automáticos passaram; 1 não rodaram aqui.

## Como repetir

```bash
python3 testes/bateria.py            # completo (uns 10 minutos; precisa de Node, npm e do Postgres para o 2.4)
python3 testes/bateria.py --rapido   # sem refazer tudo do zero
```

## 1. Refazer tudo do zero

| # | Teste | Resultado | Detalhe |
|---|---|---|---|
| 1.1 | O pacote refaz tudo numa cópia limpa (npm ci + rodar_tudo.sh) | ✅ passou |  |
| 1.2 | Tudo o que é gerado sai idêntico ao que está no pacote | ✅ passou | 22 de 22 arquivos iguais |

## 2. Os modelos casam

| # | Teste | Resultado | Detalhe |
|---|---|---|---|
| 2.1 | Conceitual ↔ lógico: cada coisa, campo e ligação do conceitual está no lógico | ✅ passou | 70 tabelas, 930 colunas · 20 campos renomeados ou divididos · 0 colunas novas · 0 avisos |
| 2.2 | Toda coisa do conceitual tem tabela no lógico | ✅ passou | 64 coisas, 70 tabelas |
| 2.3 | Lógico ↔ D1: o banco criado pelas migrações é igual ao modelo lógico | ✅ passou | 930 colunas, 258 chaves estrangeiras, 164 índices, 48 únicos, 44 únicos parciais, 205 regras CHECK, 70 tabelas |
| 2.4 | Lógico ↔ contratos: os esquemas das entidades saem do modelo lógico, estão em dia e compilam | ✅ passou | tipos.ts e entidades.ts: 70 tabelas, 930 colunas, 7 listas com nome, 45 formatos JSON usados |
| 2.5 | Lógico ↔ Postgres: o esquema carrega num Postgres de verdade | ✅ passou | 70 tabelas, 258 chaves estrangeiras |

## 3. O sistema se comporta

| # | Teste | Resultado | Detalhe |
|---|---|---|---|
| 3.1 | Perguntas e regras no banco de teste (SQLite) | ✅ passou | 49 de 49 |
| 3.2 | As mesmas perguntas e regras no D1, com as mesmas respostas | ✅ passou | 49 de 49 |
| 3.3 | Mudança que recria tabela, com dados: falha sem o ajuste, passa com ele, e a proteção continua | ✅ passou |  |
| 3.4 | Com três anos de histórico, cada consulta-chave fica no teto de linhas (F-11) | ✅ passou | 28 de 28 |
| 3.5 | Nenhuma consulta lê mais com o histórico para dar a mesma resposta | ✅ passou |  |
| 3.6 | Um dia de uso fica abaixo de 10% do plano gratuito (leitura e escrita) | ✅ passou | lidas 2.3%, escritas 2.65% |
| 3.7 | As regras continuam valendo com três anos de dados | ✅ passou | 21 de 21 |
| 3.8 | O protótipo passa nos contratos, com as ligações dos processos; os exemplos errados são barrados e os certos, aceitos | ✅ passou | 1344 registros, 1073 valores JSON, 25 versões de tarefa, 10 de processo, 38 processos aplicados, 80 errados, 39 certos, 116 esquemas em JSON Schema |

## 4. Os documentos não se contradizem

| # | Teste | Resultado | Detalhe |
|---|---|---|---|
| 4.1 | Toda decisão (D, L, F) e pergunta (Q) citada existe | ✅ passou | 55 decisões, 91 perguntas |
| 4.2 | O status de cada decisão é o mesmo no índice, na seção e nas perguntas respondidas | ✅ passou |  |
| 4.3 | Todo arquivo citado nos documentos existe no pacote | ✅ passou |  |
| 4.4 | A versão do 00_LEIA_PRIMEIRO é a última do CHANGELOG | ✅ passou | 1.66 × 1.66 |
| 4.5 | Os documentos do estado atual não têm números nem situações velhas | ✅ passou | hoje: 70 tabelas, 64 coisas, 28 perguntas, 21 regras, 2,3% de leitura por dia |
| 4.6 | Nenhum nome antigo sobrou onde não é nota histórica (inclui InovaClínicas, o nome até a 1.63) | ✅ passou |  |
| 4.7 | Os estados da especificação (§6) são os mesmos das listas do banco | ✅ passou | tarefa, ponto, processo, sugestão |
| 4.8 | As consultas-chave apontam para perguntas e índices que existem, e toda pergunta tem teto e uso por dia | ✅ passou | 16 consultas-chave, 28 perguntas |

## 5. As páginas abrem sem erro

| # | Teste | Resultado | Detalhe |
|---|---|---|---|
| 5.1 | As páginas abrem sem erro, no computador e no celular | ⚪ não rodou | Playwright não instalado aqui |

## 6. Releitura das decisões (manual)

Feita pelo Claude em 17/12/2026. Li as decisões de hoje (D-044 a D-046) uma contra a outra, contra as decisões antigas que elas tocam e contra a especificação.

| # | O que foi conferido | Resultado |
|---|---|---|
| 6.1 | L-06 (aviso quando a ficha mudou enquanto você editava) × D-037 (o Claude aplica a sugestão que você aprovou) × MCP | Casa. Pelo MCP, o Claude recebe o mesmo aviso e relê antes de refazer. Nas tarefas o caso não acontece, porque o processo define quem faz cada uma. |
| 6.2 | L-08 (excluir algo com coisas ligadas é bloqueado) × D-043 (pausar e finalizar contrato) | Casa. Finalizar não é excluir. Excluir um cliente com contrato vigente é bloqueado, com aviso. |
| 6.3 | L-15 (estados fixos no código) × "agência é consultoria, nada rígido" (P13) | Casa. Ficam fixos só os estados que o sistema usa para decidir o que fazer. Processos, tarefas, etapas e listas continuam configuráveis. Você validou na Q-085. |
| 6.4 | F-03 (a migração inicial pode ser gerada de novo) × fase 0 (cria os bancos de desenvolvimento, staging e produção) | **Ajustado.** A regra dizia "até o primeiro banco de verdade", e isso ficava ambíguo com os bancos da fase 0. Agora diz "até a primeira aplicação em produção"; desenvolvimento e staging são recriados. |
| 6.5 | D-046 (o fechamento é automático) × Q-078 (as mensalidades não são geradas sozinhas) | Casa. O fechamento grava números calculados, não registros de negócio (C-71). |
| 6.6 | D-046 (o financeiro conta pela data do recebimento) × D-043 (a parcela vence quando a medição fecha) × D-041 (a parcela é paga ou não) | Casa. A medição diz quando a parcela vence; a parcela diz se e quando foi paga; o indicador conta pelo dia do pagamento (C-72). |
| 6.7 | D-046 (o dia do fechamento e os indicadores ligados ficam nas Configurações) × D-025 (a lista de Configurações) | **Ajustado.** A lista da D-025 não tinha o grupo Indicadores. Foi acrescentado. |
| 6.8 | D-046 × especificação §4 (o desenho dos componentes) | **Ajustado.** O desenho não citava o fechamento mensal entre as tarefas do Cron. |
| 6.9 | D-046: "refazer um mês" | É desenho do Claude, não resposta sua. Como o financeiro conta pela data do recebimento, um pagamento atrasado não obriga a refazer nada. Refazer fica só para um registro feito com atraso, como ação sua. A D-046 diz isso. |
| 6.10 | Q-086, item 2 (histórico por páginas) × F-08 (a página do cliente faz uma consulta por seção) | Casa. |
| 6.11 | D-045 (um dia de uso gasta 1,7% do limite) × D-003 (começar no plano gratuito) | Casa. O gratuito sobra. O cuidado com a ferramenta externa (D-046) protege esse limite. |

**O que a bateria achou na primeira rodada, e já foi corrigido nesta versão:**
- **D-018:** o índice dizia "validada", e a seção, "detalhes em proposta". A validação estava na D-031 (resposta 16). A seção foi corrigida.
- **D-022:** a seção não dizia, como o índice, que o escopo do MVP foi substituído pela D-026. Foi corrigida.
- **`MODELO_CONCEITUAL.md`:** os números estavam velhos. Ele dizia "65 coisas" e "65 tabelas, 479 campos e 140 relacionamentos"; o certo hoje é 63, 466 e 131.
- **`00_LEIA_PRIMEIRO.md` e `MODELO_LOGICO.md`:** citavam 24 perguntas e 17 regras; hoje são 26 e 18. O `MODELO_LOGICO.md` agora pega esses números das conferências, em vez de tê-los escritos à mão.
- **Página da Referência de UX:** aberta de dentro do pacote, não mostrava as imagens, porque o caminho estava errado. O gerador (`visualizacao/build_pagina_md.py`) agora calcula o caminho certo.
- A página publicada da Referência de UX não mudou: ela tem as imagens junto, e o gerador mantém o caminho antigo com a opção `--artefato`.

**A bateria também foi testada.** Plantei 8 defeitos numa cópia do pacote: uma decisão inexistente, uma pergunta inexistente, um arquivo inexistente, um número velho, um nome antigo, uma versão errada, um estado trocado na §6 e um status contraditório. A bateria acusou os 8, em 7 testes diferentes.

### Fase 2, etapa 1: contratos (D-047)

Feita pelo Claude em 17/12/2026. Li as decisões CT-01 a CT-13 contra as decisões que elas tocam e contra a especificação.

| # | O que foi conferido | Resultado |
|---|---|---|
| 6.12 | CT-07 (o aviso do canal só leva ids, datas, números e sim/não) × D-023 (o canal só avisa; o conteúdo vem pelo MCP) × especificação §12 (instruções escondidas) | Casa. O formato de cada aviso barra objeto aninhado e texto livre, como o teste "aviso com dado pessoal aninhado" mostra. |
| 6.13 | CT-03 (o contrato aceita qualquer id bem formado) × L-02 e BM-06 (o núcleo gera UUIDv7) | Casa. Quem gera o id é sempre o núcleo (CT-06); o contrato só confere o formato. Por isso os ids legíveis do protótipo passam. |
| 6.14 | CT-05 (objeto fechado) × "agência é consultoria, nada rígido" (P13) | Casa. Fechado vale só para as chaves do sistema. O que é seu (campos personalizados, respostas de formulário, parâmetros, métricas) fica aberto, com a chave em `snake_case`. |
| 6.15 | CT-11 (centavos também dentro do JSON) × L-03 (dinheiro em centavos) | **Ajustado.** O protótipo tinha uma operação com o valor em reais (C-79). |
| 6.16 | CT-09 (data e hora com `Z`) × L-04 (instante em UTC) | **Ajustado.** O protótipo gravava sem o `Z` (C-80). A regra já existia; o contrato passou a conferir. |
| 6.17 | CT-01 (contratos gerados do modelo lógico) × F-01 (esquema Drizzle gerado do modelo lógico) × D-036 (banco trocável) | Casa. Os dois saem da mesma fonte; nenhum depende do outro. A bateria confere que os contratos estão em dia (teste 2.4). |
| 6.18 | BM-F2-02 (`createMcpHandler`, sem sessão) × especificação §3 (não usar `McpAgent`) × Q-008, item c | Casa. A especificação e a Q-008 foram anotadas; as versões se fixam na fase 3. |

### Fase 2, etapa 2: processos e tarefas (D-047)

Feita pelo Claude em 17/12/2026. Li as decisões CT-14 a CT-26 contra as decisões de processos (D-013, D-018, D-024, D-029, D-033, D-037, D-042) e contra o modelo lógico.

| # | O que foi conferido | Resultado |
|---|---|---|
| 6.19 | CT-15 (versão das tarefas num processo) × D-044 (tabela `versao_processo_sequencia`) × D-027 (histórico de versões) × nota da pergunta P18 | **Ajustado pela Q-088.** Só existe a versão atual; as anteriores são histórico, como a D-027 já previa. A tabela passou a apontar para o Modelo de Tarefa; a cópia congelada guarda a versão usada; a nota da P18 foi reescrita (C-89). |
| 6.20 | CT-21 (efeito depois do ponto) × D-013 (o ponto valida o trecho) × D-024 (efeitos de tarefa) | **Ajustado.** Sem a opção, a agenda criaria os posts antes da aprovação (C-88). A proposta continua sendo criada ao concluir, para o ponto revisar a proposta criada. |
| 6.21 | CT-19 (efeito é operação do catálogo) × P14 (tudo entra por JSON) × D-005 (escrita sensível vira sugestão) | Casa. O catálogo (etapa 3) diz quais operações são sensíveis. Fica para a etapa 3: um efeito não se repete quando a tarefa é refeita. |
| 6.22 | CT-22 (sem `schema_version`) × princípio 5 do `MODELO_PROCESSOS_E_TAREFAS.md` | **Ajustado.** O princípio passou a dizer que o formato é versionado pelo pacote de contratos, com migração dos dados (C-83). |
| 6.23 | CT-25 (um alvo por ajuste) × D-029 (mudar o modo em lote) | Casa. O lote é uma ação só na tela, gravada como um ajuste por tarefa, cada um no histórico. |
| 6.24 | CT-24 (a fonte acha o registro pelo contexto) × "referenciar, não fixar esquema" (07/12) × D-037 (dono) | Casa. Quando o cliente tem duas marcas (Clínica Y), a marca vem do entregável (`{{entregavel.marca.…}}`) ou de um parâmetro (agenda), nunca do dono sozinho. |
| 6.25 | Ponto com lista de itens vazia × D-042 (`liberar_sozinho` só sem itens manuais) × D-013 | Casa. Sem itens, você aprova o ponto inteiro; com testes e `liberar_sozinho`, o sistema pode liberar. Itens que você ou o cliente acrescentam no ponto em uso contam como manuais. |

### Passo 0: arquitetura do harness no banco e nos contratos (D-055)

Feita pelo Claude em 20/12/2026. Li os 14 itens aprovados contra as decisões D-048 a D-054, a D-025 e a especificação.

| # | O que foi conferido | Resultado |
|---|---|---|
| 6.x1 | Nível do processo "de 0 a 2" × máximo nas Configurações (D-025) | **Ajustado.** O banco garante só que não é negativo; o máximo é configuração, conferido pelo núcleo (L-24, C-98). |
| 6.x2 | Modelo da execução em coluna × `FerramentaPrompt` com `modelo` | **Ajustado**, como o usuário aprovou: o modelo saiu do JSON (C-97). |
| 6.x3 | Ferramenta `codex` no banco × D-007 e D-023 (só o Claude Code, por enquanto) | Casa. O banco só guarda qual ferramenta fez cada execução; usar o Codex e quem escolhe continuam na Q-090. |
| 6.x4 | Sessão do agente × ator do tipo `claude` | **Pergunta nova (Q-091).** Não estava na lista aprovada. |
| 6.x5 | Tentativas da IA (D-054) × falha volta como manual (D-029) | Casa. Padrão 1 = a regra da D-029; o protótipo tem os dois casos (R23). |

