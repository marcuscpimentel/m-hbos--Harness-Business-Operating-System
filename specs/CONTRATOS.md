# Contratos (fase 2)

**Status:** as 4 etapas feitas · **em proposta** (as decisões CT-01 a CT-45 esperam a sua validação na porta da fase 2, na página `visualizacao/revisao_fase2.html`; a CT-15 já segue a sua resposta à Q-088). Etapas 1 e 2 em 17/12/2026; em 20/12/2026 entraram os formatos da arquitetura do harness (CT-27 a CT-31), com as colunas que você aprovou item a item (D-055); em 21/12/2026, a etapa 3, o catálogo de operações (§7, CT-32 a CT-39), e a etapa 4, as portas e a página de revisão (§8, CT-40 a CT-43); em 21/12/2026, os dois caminhos para acordar o agente (CT-44, D-057).
**Código:** pasta `contratos/` (no monorepo, vira `packages/contracts`, METODO_IMPLEMENTACAO.md §2).
**Pesquisa:** `benchmarks/BM-F2_CONTRATOS.md`.

---

## 1. O que é um contrato

Um contrato diz **o formato exato** de tudo o que entra e sai do sistema: um cliente, uma tarefa, uma parcela, o aviso que o canal do Claude recebe, uma operação pedida por JSON.

Todas as portas de entrada usam o mesmo contrato: a interface, a API, o MCP do Claude, o canal e a entrada por JSON (P14). Se um dado não bate com o contrato, ele é **barrado com o motivo**, antes de chegar ao banco.

**Exemplo.** O Claude pede pelo MCP para criar uma parcela com `valor: 250.5`. O contrato diz que dinheiro é inteiro, em centavos. A resposta diz o campo e o motivo, em português: *"valor: Entrada inválida: esperava um número inteiro, recebeu um número"*. Nada é gravado. O Claude corrige (`25050`) e manda de novo.

Os contratos também viram a **descrição** que o Claude lê de cada ferramenta do MCP e a documentação da API. Por isso cada campo tem uma frase em português (CT-10).

**Onde está cada parte:**

| Arquivo | O que tem | Como nasce |
|---|---|---|
| `contratos/src/tipos.ts` | Os tipos básicos (§2) e as listas fechadas com nome | Gerado do modelo lógico |
| `contratos/src/entidades.ts` | Um esquema por tabela (70), campo por campo, e o que as operações precisam de cada tabela (`META`) e de cada regra do banco (`REGRAS_DO_BANCO`) | Gerado do modelo lógico |
| `contratos/src/json.ts` | O formato de cada coluna JSON (§5) | Escrito à mão: cada formato é uma decisão |
| `contratos/src/eventos.ts` | Os avisos do canal e a conferência do histórico | Escrito à mão |
| `contratos/src/regras.ts` | As conferências que olham duas colunas juntas (§3) | Escrito à mão |
| `contratos/src/processos.ts` | Os formatos de Modelo de Tarefa, Modelo de Processo e Processo Aplicado, e o que se confere olhando só a sequência (§5b) | Escrito à mão |
| `contratos/src/conferir_processo.ts` | A conferência das ligações com os outros registros: versões, fontes, tarefas e pontos em uso (§5b) | Escrito à mão |
| `contratos/src/operacoes.ts` | As operações com nome (§7): o que cada uma recebe e devolve, quem chama, o agente, os efeitos e os erros | Escrito à mão |
| `contratos/src/operacoes_cadastro.ts` | As operações de cadastro (`criar_`, `alterar_` e `excluir_`), montadas do esquema de cada tabela (CT-37) | Montado das entidades |
| `contratos/src/catalogo.ts` | O catálogo inteiro e as conferências de qualquer operação: quem chama, efeito, chave de repetição, erro do banco e exclusão (§7) | Escrito à mão |
| `contratos/src/portas.ts` | As portas (§8): a rota da API de cada operação, as ferramentas do MCP com as descrições e as dicas, e o que o canal faz com cada aviso | Montado do catálogo |
| `contratos/portas/openapi.json` · `contratos/portas/mcp.json` · `contratos/portas/canal.json` | Os documentos das três portas: a API (OpenAPI 3.1), as ferramentas do MCP e o canal; `contratos/portas/conferencia.json` guarda o resultado das conferências | Gerados por `contratos/gerar_portas.ts` |
| `contratos/validar_prototipo.ts` | A prova (§6) | — |
| `contratos/gerar_entidades.py` | O gerador de `tipos.ts` e `entidades.ts` | — |
| `contratos/gerar_doc_formatos.ts` | Preenche as tabelas do §5 e do §7 e o resultado da prova (§6) deste documento | — |
| `contratos/gerar_portas.ts` | Monta e confere as três portas e preenche o §8 deste documento | — |
| `contratos/gerar_pagina_revisao.ts` | A página de revisão da fase 2 (`visualizacao/revisao_fase2.html`), em português simples | — |

---

## 2. Os tipos básicos

Cada coluna do modelo lógico tem um tipo (MODELO_LOGICO.md §2). O contrato confere assim:

| Tipo | O que o contrato aceita | Exemplo |
|---|---|---|
| id | Letras, números, `_`, `~` e `-`, sem espaço, até 64 caracteres. O núcleo gera UUIDv7 (CT-03) | `0193f2a4-7b1c-7d2e-9f00-3a1b2c3d4e5f` |
| texto | Até 300 caracteres | `Clínica Sorriso` |
| texto longo | Sem limite prático; pode ter Markdown | — |
| inteiro / decimal | Número inteiro / número com casas | `12` / `1.5` |
| dinheiro | Inteiro, em centavos (L-03) | R$ 2.200,00 = `220000` |
| percentual | Inteiro de 0 a 100 | `30` |
| sim/não | `true` ou `false` (no banco é 0 ou 1; o adaptador converte, CT-04) | `true` |
| data | `AAAA-MM-DD`, no fuso da empresa (L-04) | `2027-01-22` |
| data e hora | Instante em UTC, com `Z` no fim (CT-09) | `2027-01-20T13:30:00Z` |
| período | Mês `AAAA-MM`, semana `AAAA-Www` ou dia `AAAA-MM-DD` | `2027-01` |
| lista aberta | Um valor das Configurações; o núcleo confere se está na lista | `instagram` |
| endereço web | Um endereço válido | `https://…` |
| resumo (hash) | SHA-256 em hexadecimal; o segredo nunca é guardado (L-18) | — |
| lista fechada | Só os valores do modelo lógico | `pendente`, `em_andamento`… |
| JSON | O formato da coluna (§5) | — |

Coluna que pode ficar vazia aceita `null`. Coluna obrigatória não aceita.

---

## 3. Regras que olham duas colunas

Algumas conferências dependem de outra coluna do mesmo registro. Elas ficam em `contratos/src/regras.ts` e valem ao gravar.

| Regra | O que confere |
|---|---|
| Regra de lembrete | Cada tipo de regra exige um parâmetro: horário fixo → `hora`; antes do prazo → `antecedencia_dias`; antes do compromisso → `antecedencia_minutos`; evento → `evento`; sem atividade → `dias_sem_atividade`. Atraso, prazo em risco e pontos em aberto não exigem nenhum (os horários dos pontos em aberto vêm da configuração da varredura, D-053). Os outros parâmetros são opcionais. |
| Gatilho por evento | O filtro pode ter a chave `entidade` (a tabela) só nos eventos `registro_criado` e `registro_alterado` (D-049). |
| Aviso do canal | Os `dados` do aviso seguem o formato do tipo dele (§5, avisos). |
| Histórico | O antes, o depois e a diferença só têm colunas da tabela do registro. |
| Ajuste | O valor tem a forma que a operação pede (CT-25); o tipo de prazo e a ligação a outro processo valem para o processo inteiro (alvo `processo`); no `adicionar`, o alvo é o apelido do item novo. |
| Versão de Modelo de Tarefa | Entradas e saídas com chaves diferentes; cada passo produz saídas que existem e copia entradas que existem; toda saída sai de algum passo; as instruções só citam entradas e saídas; tarefa apta para IA tem instruções para a IA em todos os passos; os efeitos citam o que existe (§5b). |

As regras do banco (os 188 CHECK, as chaves e os únicos) continuam no banco. O contrato repete as que dá para conferir antes, para o erro sair claro.

---

## 4. Decisões

| ID | Decisão | Por quê |
|---|---|---|
| CT-01 | **Os esquemas das tabelas e os tipos básicos são gerados do modelo lógico** (`gerar_entidades.py`), não do esquema do Drizzle. Não se editam à mão: muda-se o modelo lógico e gera-se de novo. | Uma fonte só para o banco e para os contratos. E os contratos não dependem do Drizzle nem de banco nenhum (D-036). |
| CT-02 | **Biblioteca: Zod 4.6.7, versão fixa.** O JSON Schema sai do próprio Zod (`z.toJSONSchema`). | O MCP SDK v2 e o gerador de OpenAPI do Hono já usam Zod 4. O conversor antigo (`zod-to-json-schema`) está descontinuado. BM-F2-01. |
| CT-03 | **Id: qualquer id bem formado** (letras, números, `_~-`, até 64). O núcleo gera UUIDv7. | O protótipo usa ids legíveis (`ct_sorriso`) e o sistema, UUIDv7. O contrato aceita os dois; quem gera é o núcleo. |
| CT-04 | **O contrato descreve o registro como o núcleo o lê:** sim/não como `true`/`false`, JSON como objeto, dinheiro em centavos. Quem converte do banco é o adaptador. | O núcleo e as portas não sabem que o banco é SQLite (D-036). Trocar de banco não muda contrato. |
| CT-05 | **Objeto fechado sempre que as chaves são conhecidas.** Uma chave a mais ou digitada errado é barrada. Onde as chaves são suas (campos personalizados, respostas de formulário, parâmetros, métricas), o objeto é aberto, mas cada chave tem de ser `snake_case`. | Um erro de digitação do Claude ou de uma pessoa (`antecedncia_dias`) seria guardado em silêncio e o lembrete nunca dispararia. |
| CT-06 | **O esquema da tabela descreve o registro lido.** O que entra por uma operação (criar, alterar) tem esquema próprio, fechado (feito na etapa 3: CT-37). | Ao criar, o id, as datas de controle e a versão são do núcleo, não de quem pede. |
| CT-07 | **Aviso do canal só leva ids, datas, números e sim/não**, num formato por tipo (14 tipos desde 20/12/2026; eram 9). Nunca nome, e-mail ou texto do cliente. | O conteúdo é buscado pelo MCP, com permissão. Um texto do cliente no aviso poderia levar instruções escondidas ao Claude (D-023, §12 da especificação). |
| CT-08 | **Os 11 formatos de Processo e Tarefa ficam para a etapa 2.** Até lá, aceitam qualquer JSON, e a prova conta esses valores à parte. *(Feito na etapa 2, em 17/12/2026: CT-14 a CT-26.)* | São os formatos mais ligados entre si (tarefas, ligações, pontos e testes). Merecem uma etapa só deles, com a conferência das ligações. |
| CT-09 | **Data e hora sempre em UTC, com `Z`.** Sem o `Z`, é barrado. Data sem hora (`AAAA-MM-DD`) é outro tipo. | Sem o `Z` não se sabe o fuso: 10h30 de Brasília ou de Londres? (L-04). |
| CT-10 | **Todo campo e todo formato têm uma frase em português** (`.describe`). | A frase vira a descrição que o Claude lê no MCP e a documentação da API. Sem ela, o Claude adivinha. |
| CT-11 | **Dinheiro em centavos também dentro do JSON** (condições comerciais, dados de operação). | A mesma regra em todo lugar. O protótipo tinha uma operação com `250.00` em reais (C-79). |
| CT-12 | **Todo esquema tem de virar JSON Schema**, e a prova confere isso. | A API, o MCP e a entrada por JSON publicam o JSON Schema. Um esquema que não converte não pode ser publicado. |
| CT-13 | **As mensagens de erro saem em português do Brasil** (a tradução que vem com o Zod, ligada em `tipos.ts`). | Você lê o motivo na tela; o Claude lê no MCP. |
| CT-14 | **Dentro dos JSON, os nomes são os do modelo lógico:** `"tipo": "ponto"` (como na tabela da sequência), `modelo_tarefa_id`, `versao_modelo_tarefa_id` (na cópia congelada), `origem_ancora`. O que já é coluna (nome, versão, duração, modo padrão) não se repete dentro do JSON. | Um nome só para a mesma coisa. O `MODELO_PROCESSOS_E_TAREFAS.md` dizia que os nomes eram provisórios até o modelo lógico; ele foi atualizado (C-83). |
| CT-15 | **Cada modelo tem uma versão que vale: a atual** (sua resposta à Q-088). A sequência de um Modelo de Processo aponta para o Modelo de Tarefa (`modelo_tarefa_id`), que entra sempre na versão atual. As versões anteriores são histórico. **Salvar um Modelo de Tarefa confere os Modelos de Processo que o usam:** se a mudança quebrar uma ligação (tirar uma saída que outra tarefa usa, mudar um tipo), a gravação é barrada e diz qual processo e qual ligação. | "Não existe versão 2 de um processo de template. Existe a versão atual. Pode salvar histórico, se quiser" (17/12/2026). A conferência ao salvar evita que a versão atual de um processo fique quebrada sem ninguém ver. |
| CT-16 | **Referência: `{{origem.caminho}}`.** No processo: `{{tN.saidas.chave}}` (só de tarefa anterior), `{{parametros.chave}}` ou `{{fonte.caminho}}`. No Modelo de Tarefa: `{{chave}}` (as próprias entradas e saídas); nos efeitos, também `{{item}}` (com `para_cada`), `{{processo.dono_id}}` e parecidos. Uma referência inteira mantém o tipo do que aponta; um texto com referências dentro vira texto. Entrada sem ligação é preenchida à mão. | Um jeito só de apontar dados, no editor, no MCP e no JSON colado (P14). O que não é referência é valor fixo. |
| CT-17 | **Os tipos têm de combinar** (D-027): iguais; texto alimenta texto longo; arquivo e link se trocam; tudo alimenta `json`; uma referência só alimenta uma entrada da mesma tabela. | Uma legenda (texto longo) não pode virar a data de publicação. O erro aparece ao salvar o modelo, não quando a tarefa roda. |
| CT-18 | **Duas camadas de conferência.** O esquema confere a sequência sozinha (apelidos únicos, ligação só para tarefa anterior, ponto com tarefas antes, foco e testes dentro do trecho, `liberar_sozinho` sem itens manuais). As funções de `conferir_processo.ts` conferem com os outros registros (a saída existe, o parâmetro existe, a fonte resolve o caminho, os tipos combinam, as tabelas de consulta batem, as tarefas e pontos em uso batem). **Erro barra; aviso só mostra.** | O esquema roda em qualquer lugar sem banco. As funções recebem os registros já lidos e não acessam o banco (D-036): o núcleo, a API e o editor usam as mesmas. |
| CT-19 | **Um efeito é uma operação do catálogo** (`op` e `dados`), no mesmo formato da operação sugerida (P14), com referências às saídas e, com `para_cada`, repetida para cada item de uma lista. | Um caminho só para mudar registros: pela tela, pelo MCP, por JSON ou por efeito. O catálogo (etapa 3) diz quais operações existem e quais são sensíveis (D-005: viram sugestão). |
| CT-20 | **A cópia congelada é a sequência da versão aplicada, mais a versão de cada tarefa que estava atual na aplicação** (`versao_modelo_tarefa_id`). Assim, mudar um modelo nunca mexe no que já está rodando (Q-088). Os ajustes ficam à parte. A estrutura efetiva é a cópia mais os ajustes, na ordem, e é conferida de novo (um `remover` pode quebrar uma ligação). | É o desenho validado (D-013, BM-03): o processo aplicado é autossuficiente e cada mudança tem justificativa. |
| CT-21 | **Cada efeito diz quando roda:** ao concluir a tarefa (padrão) ou depois do ponto do trecho dela. A agenda do mês só cria os posts depois que você aprova a agenda; a proposta é criada ao concluir, para o ponto revisar a proposta criada. Efeito "depois do ponto" numa tarefa sem ponto depois é erro. | Sem isso, uma agenda reprovada já teria criado os posts. |
| CT-22 | **Os JSON não levam `schema_version`.** A versão do formato é a do pacote de contratos; mudar um formato vem com uma migração dos dados, como o banco (F-04). | Um número de versão em cada registro duplica a informação e deixa formatos diferentes convivendo no banco. Substitui o princípio 5 do `MODELO_PROCESSOS_E_TAREFAS.md` (C-83). |
| CT-23 | **Catálogo de testes do ponto:** `preenchido`, `tamanho_maximo`, `tamanho_minimo`, `contem`, `nao_contem`, `quantidade_itens`, `formato`, cada um com os valores que pede. Um valor pode vir de um parâmetro ou de uma fonte (`{{parametros.limite}}`). | D-042: um tipo de teste novo é código novo; uma regra nova é configuração. |
| CT-24 | **Cada fonte declara os caminhos que resolve** (`fonte_dados.caminhos`) e acha o registro pelo contexto do processo: o dono, o projeto, o registro de origem, a ocorrência da rotina ou um parâmetro do tipo referência da mesma tabela. Fonte não tem tipo: o caminho é conferido ao salvar; o valor, quando a tarefa é liberada. | É o desenho validado de "referenciar, não fixar esquema" (07/12/2026): o processo não sabe como os dados do cliente são guardados. |
| CT-25 | **Um ajuste tem um alvo só.** Mudar várias tarefas de uma vez ("estas pela IA") grava um ajuste por tarefa, cada um no histórico. O valor depende da operação: prazo (`duracao_dias`, `prazo` ou `prazo_validacao_dias`), tipo de prazo, modo, testes, ou o item novo e depois de quem ele entra. | A tabela `ajuste` tem um alvo por linha (D-044); o lote continua sendo uma ação só na tela (D-029). |
| CT-26 | **O acompanhamento dos testes é uma lista por hook** (tentativas usadas, se passou, última falha) e tem de bater com os resultados gravados. Ponto liberado pelo sistema exige `liberar_sozinho` e todos os hooks aprovados. | D-042, conferido na prova. |
| CT-27 | **Contexto, modelo e tentativas por tarefa** (20/12/2026). Na sequência, cada tarefa aceita `contexto` (`{tipo: novo ou continua, incluir: [tarefas anteriores]}`), `modelo_ia` e `tentativas_ia`; `continua` precisa de uma tarefa antes, e `incluir` só cita tarefas anteriores. Os ajustes `alterar_contexto`, `alterar_modelo_ia` e `alterar_tentativas_ia` mudam um processo em uso. A tarefa em uso guarda os valores efetivos (do processo e dos ajustes ou, sem eles, do Modelo de Tarefa), e a prova confere que batem. | D-051 e D-054. |
| CT-28 | **Processos ligados** (`ProcessosLigados`, na versão do Modelo de Processo): o Modelo de Processo de cada B, o tipo (TI, II, TT, IT), a folga e os parâmetros, que só citam os parâmetros do A. Um processo não nasce ligado a ele mesmo. A ligação à mão é o ajuste `ligar_processo` (alvo `processo`), com o outro processo, o papel (anterior ou seguinte), o tipo e a folga. | D-049. |
| CT-29 | **Preparo do ponto** (`PreparoPonto`): resumo, opções (rótulo e efeito de cada uma), recomendação e motivo; a recomendação é uma das opções. O prazo de validação do ponto é opcional, e o ajuste `alterar_prazo` aceita `null` para tirar o prazo. | D-053. |
| CT-30 | **Ferramenta, modelo e consumo da execução.** A ferramenta de IA (`claude_code` ou `codex`) e o modelo são colunas próprias; o `modelo` saiu de dentro do `FerramentaPrompt`, que ficou com a ferramenta do passo e o prompt. O consumo (`ConsumoExecucao`) é opcional: tokens de entrada e de saída, ou outra unidade com a quantidade. Nenhuma regra depende dele. Quem escolhe a ferramenta continua em aberto (Q-090). | D-051 e D-052; aprovado por você em 20/12/2026 ("eu quero já deixar preparado para usar tanto codex quanto claude code"; "1 e aprovo o modelo"). |
| CT-31 | **Cinco avisos novos do canal:** `processo_iniciado`, `processo_concluido`, `tarefa_falhou`, `registro_criado` e `registro_alterado`, cada um só com ids, datas, números e sim/não (CT-07). Os de registro não têm dados: a tabela e o id já estão no aviso. | D-049 e D-054. |
| CT-32 | **Uma operação é uma função do núcleo, e o catálogo é um só** (`catalogo.ts`): a tela, a API, o MCP, a entrada por JSON e os efeitos de tarefa usam a mesma lista. Cada operação diz o que recebe, o que devolve, por onde pode ser chamada, o que o agente faz com ela, se pode ser efeito, os erros possíveis e a decisão de origem. Toda entrada e saída vira JSON Schema. | D-036 (uma função por operação), P14 e CT-19. Um nome de operação que não existe é barrado em qualquer porta, inclusive dentro de um efeito ou de uma sugestão. |
| CT-33 | **Quem chama e o que o agente pode** (§7.1 e §7.2). Seis portas: você (tela e API), o agente (MCP), o JSON colado, o efeito de tarefa, o sistema (Cron, gatilhos, motor) e o portal (fora do MVP). Para o agente, cada operação é "faz direto", "vira sugestão" ou "não faz". "Não faz" é fixo: aprovar, reprovar ou liberar ponto, decidir sugestão, mudar configuração, credenciais, marcar parcela paga, mudar o estado de um contrato, fechar medição e dispensar. Entre "direto" e "sugestão", o padrão de cada operação pode mudar nas Configurações (autonomia por tipo de ação, Q-005). O JSON colado sempre vira sugestão. Pelo agente, tudo o que grava vira sugestão, menos a fila, o preparo dos pontos, a proposta em rascunho, a data dos entregáveis, notas, links e perguntas. Um efeito só usa as operações marcadas como efeito; as que mexem com dinheiro ou rodam sozinhas (contrato, parcelas, itens, rotinas, gatilhos) só rodam depois do ponto, com a sua aprovação. | D-005, P3, P17, Q-005, Q-016, D-025, D-024 ("efeitos sensíveis passam por aprovação"), CT-21. |
| CT-34 | **Um efeito não se repete quando a tarefa é refeita.** Cada efeito tem uma chave: o processo, o apelido da tarefa, a posição do efeito e, com `para_cada`, o id do item. A chave vai no campo `correlacao` do histórico, que já tem índice. Antes de rodar, o núcleo procura a chave. Se ela já existe, cada operação faz o que declara: **atualiza** o que criou (a proposta ainda em rascunho ganha o texto novo), **repete** com os valores novos (dar data a um entregável) ou **não repete** (as pastas criadas ficam). | Sem tabela nova: o histórico já guarda quem criou o quê (§11). A mesma coisa com outra data tem a mesma chave, porque o item é achado pelo id. |
| CT-35 | **Chave de repetição nas chamadas que gravam.** Na API é o cabeçalho `Idempotency-Key`; no MCP e no JSON, o campo `chave_repeticao`. A mesma chave com os mesmos dados devolve a mesma resposta, sem fazer de novo; com outros dados, é barrada (`repeticao_diferente`); enquanto a primeira ainda roda, `em_andamento`. `entregar_resultado` é idempotente pela tarefa e pela reserva (C-06). | O padrão do IETF em andamento (BM-F2-05). Uma conexão que cai no meio, no celular ou no canal, não pode criar duas parcelas. |
| CT-36 | **Erros com código, mensagem em português e o que ajuda a resolver** (`ErroOperacao`, 12 códigos). Edição cruzada (L-06) traz a versão atual e o registro como está. Exclusão bloqueada (L-08) traz a lista do que ainda está aberto. Regra do banco (F-06) traz o nome e a frase da regra: o nome vem do D1 (regras CHECK) ou da tabela e das colunas (únicos), e a frase sai do modelo lógico (`REGRAS_DO_BANCO`, gerado). | L-06, L-08, F-06. Você lê o motivo na tela; o agente lê no MCP e corrige. |
| CT-37 | **Operações de cadastro montadas do esquema da tabela**: para cada tabela de cadastro, `criar_`, `alterar_` e `excluir_` (nas de ligação, só criar e excluir, pelas duas pontas). Ficam de fora as colunas de controle e as do sistema (estados, datas de transição, versão atual), que só as operações com nome mudam. Ao criar, o que aceita vazio ou tem valor padrão é opcional, e a ordem vazia põe o registro no fim. A regra "exatamente um" (A-8) é conferida já no contrato. Ao alterar, vão só as colunas que mudam e a versão lida (L-06). Processos, tarefas, pontos, ajustes, sugestões, versões, configurações, credenciais, reuniões e o que o sistema grava sozinho não têm cadastro: só operações com nome. | P14 ("tudo o que se cadastra à mão também entra por JSON") sem escrever 118 operações à mão: muda o modelo lógico, muda o cadastro. |
| CT-38 | **Toda operação devolve uma de três respostas:** feito (com os dados e, se houver, avisos), virou sugestão (com o id da sugestão e dos itens) ou erro. | Quem chamou sabe sempre o que aconteceu, inclusive o agente quando pediu algo que você aprova. |
| CT-39 | **As dicas do MCP saem do catálogo**: só lê (`readOnlyHint`), exclui (`destructiveHint`), pode repetir (`idempotentHint`) e fala com serviço de fora (`openWorldHint`). São dicas para o cliente do MCP, não segurança: quem decide o que o agente pode é a porta (CT-33). | Especificação do MCP (BM-F2-05). As ferramentas do MCP são a etapa 4. |
| CT-40 | **A API sai do catálogo** (`portas.ts`, `portas/openapi.json`, OpenAPI 3.1): uma rota por operação que você chama (a porta "tela"). Cadastros: `POST /api/cadastros/{tabela}`, `PATCH /api/cadastros/{tabela}/{id}` e `DELETE /api/cadastros/{tabela}/{id}` (sem corpo; a versão lida vai no endereço). Leituras com dados simples: `GET /api/{operação}`; o resto: `POST /api/{operação}`; os avisos do canal ficam em `GET /api/eventos` (§8.3 da especificação). Toda chamada que grava pede o cabeçalho `Idempotency-Key` (CT-35). A resposta boa é `200` com `{situacao: "feito", dados}`; cada código de erro tem o seu código HTTP. Login: o do Cloudflare Access (a tela) ou um token (o canal e outros clientes). Duas leituras genéricas, `obter_registro` e `listar_registros` (de 50 em 50, até 100, em ordem de id), servem às telas de cadastro; as credenciais de acesso não saem por elas. | D-036 e P12 (a tela chama a API), §3 (Hono e `@hono/zod-openapi` na fase 3), §12. Uma operação nova ganha a rota sozinha. As leituras filtradas de cada tela entram na fase 4, com a medida de linhas lidas (F-11). |
| CT-41 | **As ferramentas do MCP saem do catálogo** (`portas/mcp.json`): cada operação com nome que o agente pode chamar vira uma ferramenta, com a descrição em português, o que acontece (faz na hora, vira sugestão ou só lê), os erros possíveis e as dicas (CT-39). As 118 de cadastro entram por duas ferramentas de apoio: `ver_cadastros` (mostra quais existem e o que recebem) e `operar_cadastro` (faz a operação, com a regra de cada uma, CT-33). As que o agente não faz não viram ferramenta. Toda ferramenta que grava pede `chave_repeticao`. Um erro volta como resultado de erro do MCP, com a mensagem em português. O servidor manda ao agente, ao conectar, um parágrafo de instruções. | Guia da Anthropic para ferramentas de agentes (BM-F2-06): poucas ferramentas bem escolhidas, descrições claras, erros que dizem como corrigir. Com uma ferramenta por operação, a lista dobraria de tamanho e o agente escolheria pior. |
| CT-42 | **O canal é um servidor MCP local de mão única** (`portas/canal.json`): o Claude Code o inicia (stdio), ele declara `claude/channel`, consulta `listar_eventos` com a ordem do último aviso visto e avisa a sessão com `notifications/claude/channel`. Só 4 tipos de aviso acordam o agente: tarefa da IA pronta, ponto esperando você (ele prepara), ponto aprovado e tarefa da IA que falhou e voltou à fila. O aviso leva uma frase fixa e os dados de roteamento (`tipo`, `tabela`, `id`, `ordem` e os números do aviso), nunca texto de cliente. Sem ferramentas e sem repasse de pedidos de permissão. A ordem guardada só avança depois de avisar a sessão. | D-023, §8.3 e §12. Cada aviso que chega ao agente gasta cota; os outros tipos servem aos lembretes, aos gatilhos e ao Telegram. Documentação oficial dos canais (BM-F2-06). |
| CT-43 | **O JSON Schema publicado é mais fraco que o contrato**: regras que olham dois campos (exatamente um dono, A-8) e as conferências de processo não cabem nele. O servidor confere sempre com o Zod; o JSON Schema serve para documentar e para o cliente montar a chamada. | Achado da etapa 4 (C-113). Uma chamada que passa no JSON Schema ainda pode voltar com `formato_invalido`, com a mensagem. |
| CT-44 | **Dois caminhos para acordar o agente, como conectores** (D-057): o Claude Code pelo canal (CT-42); o Codex por um iniciador (`mhbos-iniciador`), no mesmo computador e horário, que faz a mesma consulta e, para os mesmos avisos, abre o Codex pelo Codex App Server com o mesmo pedido (a frase fixa e os dados de roteamento, em texto). O botão é a configuração `ferramenta_preferida`, escolhida na lista `ferramentas_ia`, que você edita; a configuração `conector_por_ferramenta` diz qual conector acorda cada ferramenta (D-058). Os conectores olham o botão, e só o da ferramenta escolhida age. Ficam fora do núcleo, que só publica os avisos. | Decisão do usuário (D-057) e o acoplamento fraco (P12, D-036): trocar ou desligar um caminho não mexe no núcleo. O Codex usa as mesmas ferramentas do MCP, com as mesmas regras (CT-33). |
| CT-45 | **Nada sob medida no núcleo, nos contratos** (D-058): a ferramenta de IA é um valor da lista `ferramentas_ia` (sem lista fechada no contrato); os tipos de aviso e os indicadores são catálogo do código, que o contrato confere e o banco não; `planejar_entregavel` só dá a data e o tema, e o tipo e o pilar do post vão para a publicação (`criar_publicacao`), do lado do social media; a tarefa avulsa guarda a origem como tabela e registro; `enviar_notificacoes` solta cada aviso uma vez, e cada canal ligado recebe a sua cópia. | Decisão do usuário sobre a análise de acoplamento (D-058): uma ferramenta, um canal, um tipo de aviso ou um indicador novo não muda o banco, e desligar uma parte específica não mexe no núcleo. |

---

## 5. Os formatos das colunas JSON

Cada coluna JSON do modelo lógico aponta para um formato pelo nome (MODELO_LOGICO.md §5). A tabela abaixo é gerada do código.

<!-- formatos:inicio (gerado por contratos/gerar_doc_formatos.ts; não editar à mão) -->

**46 formatos:** 46 prontos, todos com desenho.

| Formato | O que guarda | Onde é usado | Situação |
|---|---|---|---|
| `Registro` | O registro inteiro, coluna por coluna (antes e depois no histórico) | `evento_historico.antes`, `evento_historico.depois` | ✅ pronto · 740 no protótipo |
| `Diferenca` | Só as colunas que mudaram: {coluna: [antes, depois]} | `evento_historico.diferenca` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `DadosEvento` | O mínimo para quem ouve o evento: ids, datas e números, sem dados pessoais e sem objetos aninhados | `evento_sistema.dados` | ✅ pronto · 11 no protótipo |
| `EscopoCredencial` | O que a credencial pode fazer | `credencial_acesso.escopo` | ✅ pronto · 3 no protótipo · exemplos: 1 errado |
| `ValorConfiguracao` | O valor de uma configuração, no tipo do valor padrão dela | `configuracao.valor`, `configuracao.valor_padrao` | ✅ pronto · 40 no protótipo |
| `OpcoesCampo` | As opções de um campo personalizado do tipo lista | `definicao_campo_personalizado.opcoes` | ✅ pronto · 1 no protótipo |
| `CamposExtra` | Os valores dos campos personalizados: {chave: valor} | `contato.campos_extra`, `proposta.campos_extra`, `contrato.campos_extra` | ✅ pronto · 19 no protótipo |
| `OperacaoSugerida` | Uma operação do catálogo da API e do MCP, com os dados | `item_sugestao.operacao` | ✅ pronto · 5 no protótipo · exemplos: 1 errado |
| `ParametrosLembrete` | Os parâmetros de uma regra de lembrete | `regra_lembrete.parametros` | ✅ pronto · 5 no protótipo · exemplos: 1 bom e 2 errados |
| `CanaisAviso` | Os canais de aviso de uma regra, da lista canais_aviso; vazio = todos os ligados (D-058) | `regra_lembrete.canais` | ✅ pronto · 5 no protótipo |
| `CondicoesComerciais` | Itens, parcelas e recorrência que o modelo de condições preenche | `modelo_condicoes_comerciais.conteudo` | ✅ pronto · 2 no protótipo · exemplos: 1 errado |
| `ConteudoPagina` | Os blocos de uma página da Área do cliente, na ordem | `modelo_pagina.conteudo` | ✅ pronto · 2 no protótipo · exemplos: 1 bom |
| `PerguntasFormulario` | As perguntas: chave, texto, tipo e se é obrigatória | `formulario.perguntas` | ✅ pronto · 1 no protótipo · exemplos: 1 errado |
| `RespostasFormulario` | As respostas: {chave da pergunta: resposta} | `resposta_formulario.respostas` | ✅ pronto · 1 no protótipo |
| `ResultadoMedicao` | Previsto × entregue × extras, por tipo de entregável | `medicao.resultado` | ✅ pronto · 1 no protótipo |
| `ArvorePastas` | Um caminho por pasta, com os marcadores {cliente}, {projeto}, {servico}, {ano} e {mes} | `modelo_estrutura_pastas.arvore` | ✅ pronto · 1 no protótipo · exemplos: 1 errado |
| `EntradasTarefa` | As entradas da tarefa: chave, tipo, se é obrigatória e, se faltar, o que a produz | `versao_modelo_tarefa.entradas` | ✅ pronto · 25 no protótipo |
| `SaidasTarefa` | As saídas da tarefa: chave e tipo | `versao_modelo_tarefa.saidas` | ✅ pronto · 25 no protótipo |
| `PassosTarefa` | Os passos: ferramenta, instruções para pessoa e para IA, o que copiar e o que produz | `versao_modelo_tarefa.passos` | ✅ pronto · 25 no protótipo |
| `Criterios` | Os critérios de qualidade, um por linha | `versao_modelo_tarefa.criterios_qualidade` | ✅ pronto · 8 no protótipo |
| `EfeitosTarefa` | Os efeitos ao concluir: operações do catálogo, com dados que citam as saídas (D-024) | `versao_modelo_tarefa.efeitos` | ✅ pronto · 6 no protótipo |
| `ParametrosProcesso` | Os parâmetros do processo: chave, tipo e se é obrigatório | `versao_modelo_processo.parametros` | ✅ pronto · 7 no protótipo |
| `SequenciaProcesso` | A sequência do processo: tarefas (com as ligações das entradas) e pontos (com itens, foco, prazo e testes) | `versao_modelo_processo.sequencia` | ✅ pronto · 10 no protótipo |
| `AgendamentoPadrao` | Âncora, origem, direção e tipo de prazo padrão | `versao_modelo_processo.agendamento_padrao` | ✅ pronto · 10 no protótipo |
| `CaminhosFonte` | Os caminhos que uma fonte de dados sabe resolver | `fonte_dados.caminhos` | ✅ pronto · 10 no protótipo |
| `FiltroGatilho` | Condições sobre os dados do evento: {campo: valor esperado}; entidade = a tabela, nos eventos de registro | `gatilho_evento.filtro` | ✅ pronto · 1 no protótipo |
| `PreenchimentoGatilho` | Como preencher dono, projeto, parâmetros e âncora do processo aplicado | `gatilho_evento.preenchimento` | ✅ pronto · 1 no protótipo |
| `SnapshotProcesso` | A cópia congelada da sequência da versão, com a versão de cada tarefa usada na aplicação | `processo_aplicado.snapshot` | ✅ pronto · 38 no protótipo |
| `ValoresParametros` | Os valores dos parâmetros: {chave: valor} | `processo_aplicado.parametros`, `rotina.parametros` | ✅ pronto · 35 no protótipo · exemplos: 1 bom e 1 errado |
| `ValorAjuste` | O novo valor do ajuste; a forma depende da operação | `ajuste.valor` | ✅ pronto · 4 no protótipo |
| `ValoresEntradas` | As entradas já resolvidas: {chave: valor} | `tarefa.entradas_resolvidas`, `execucao.entradas_usadas` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `ValoresSaidas` | As saídas produzidas: {chave: valor} | `tarefa.saidas`, `execucao.saidas` | ✅ pronto · 1 no protótipo |
| `EntradaFaltando` | A entrada que falta e o processo ou cadastro que a produz | `tarefa.entrada_faltando` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `ListaApelidos` | Lista de apelidos de tarefas do processo | `ponto_ancoragem.foco`, `resultado_teste.tarefas_devolvidas` | ✅ pronto · 37 no protótipo · exemplos: 1 bom |
| `AcompanhamentoTestes` | Por hook: tentativas usadas, se passou e a última falha | `ponto_ancoragem.acompanhamento_testes` | ✅ pronto · 1 no protótipo |
| `FerramentaPrompt` | A ferramenta do passo e o prompt usados na execução | `execucao.ferramenta_e_prompt` | ✅ pronto · 1 no protótipo · exemplos: 1 errado |
| `RegraRecorrencia` | A regra da rotina: frequência, dias e prazo de cada ocorrência | `rotina.recorrencia` | ✅ pronto · 5 no protótipo · exemplos: 1 bom e 2 errados |
| `Lembretes` | Antecedências dos lembretes do compromisso | `compromisso.lembretes` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `Participantes` | Nomes e e-mails dos participantes | `compromisso.participantes` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `ParametrosAlternancia` | Os parâmetros da regra de alternância | `regra_alternancia.parametros` | ✅ pronto · 2 no protótipo |
| `MetricasPublicacao` | As métricas configuradas: {métrica: número} | `publicacao.metricas` | ✅ pronto · 25 no protótipo |
| `Briefing` | O briefing usado na reunião, seção por seção | `reuniao.briefing_usado` | ✅ pronto · 1 no protótipo |
| `ProcessosLigados` | Os processos que nascem ligados a este: o Modelo de Processo, o tipo, a folga e os parâmetros (D-049) | `versao_modelo_processo.processos_ligados` | ✅ pronto · 1 no protótipo · exemplos: 1 errado |
| `ContextoTarefa` | O contexto efetivo da tarefa: novo ou continua, e as tarefas anteriores incluídas (D-051) | `tarefa.contexto` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `PreparoPonto` | O preparo do ponto: resumo, opções com o efeito de cada uma, recomendação e motivo (D-053) | `ponto_ancoragem.preparo` | ✅ pronto · 2 no protótipo · exemplos: 2 errados |
| `ConsumoExecucao` | O consumo que a ferramenta informou: tokens de entrada e de saída, ou a unidade dela | `execucao.consumo` | ✅ pronto · 5 no protótipo · exemplos: 1 bom e 2 errados |

**Avisos do canal (14 tipos).** Os dados de cada aviso, em `src/eventos.ts`:

| Tipo de aviso | Quando | Dados |
|---|---|---|
| `tarefa_pronta` | Uma tarefa ficou pronta; modo ia = é da fila do Claude | `modo`, `processo_id` |
| `ponto_aguardando_validacao` | Um ponto de ancoragem espera você | `processo_id` |
| `ponto_aprovado` | Um ponto foi aprovado ou liberado (D-042: o sistema, quando os testes passam) | `processo_id`, `liberado_por` |
| `proposta_aceita` | O cliente aceitou uma proposta | `oportunidade_id`, `contato_id` |
| `pagamento_confirmado` | Uma parcela de contrato foi marcada como paga | `contrato_id`, `contato_id`, `paga_em`, `primeira_parcela` |
| `entregavel_ganhou_data` | Um entregável da reserva ganhou data | `dono_id`, `data_prevista` |
| `contrato_perto_do_fim` | Um contrato está perto do fim da vigência (D-041) | `contato_id`, `fim`, `dias_ate_o_fim` |
| `medicao_pronta_para_fechar` | Uma medição pode ser fechada (D-043); quem fecha é você | `contrato_id`, `item_comercial_id` |
| `testes_esgotados` | Um teste do ponto falhou em todas as tentativas (D-042) | `processo_id`, `hook` |
| `processo_iniciado` | Um processo começou (D-049: gatilhos e ligações início→início) | `modelo_processo_id`, `dono_id`, `nivel` |
| `processo_concluido` | Um processo terminou, com todas as tarefas bem (D-049, D-054) | `modelo_processo_id`, `dono_id`, `nivel` |
| `tarefa_falhou` | Uma execução da IA falhou; a tarefa volta para a fila em modo IA ou, esgotadas as tentativas, em modo manual (D-054) | `processo_id`, `tentativas_ia_usadas`, `volta_como` |
| `registro_criado` | Um registro foi criado; a tabela e o id estão no próprio aviso (D-049) |  |
| `registro_alterado` | Um registro foi alterado; a tabela e o id estão no próprio aviso (D-049) |  |

<!-- formatos:fim -->

---

## 5b. Processos e tarefas: como as peças se ligam

**Um Modelo de Tarefa** (uma versão) declara o que entra, o que sai, o roteiro e o que muda ao concluir:

```json
{ "entradas": [ { "chave": "pauta", "tipo": "texto_longo", "obrigatoria": true },
                { "chave": "tom_de_voz", "tipo": "texto_longo", "obrigatoria": true,
                  "resolver_com": { "tipo": "cadastro", "entidade": "marca", "campo": "tom_de_voz" } } ],
  "saidas":   [ { "chave": "legenda", "tipo": "texto_longo" } ],
  "passos":   [ { "nome": "Escrever a legenda", "ferramenta_id": "fe_claude", "produz": ["legenda"],
                  "instrucoes_ia": "Escreva uma legenda sobre {{pauta}} no tom: {{tom_de_voz}}.",
                  "instrucoes_pessoa": "Abra o Claude, cole o prompt pronto e traga a legenda final." } ],
  "criterios_qualidade": ["Tom de voz da marca", "Até 2.200 caracteres"] }
```

Os efeitos são operações do catálogo (CT-19, CT-21). Exemplo da agenda do mês:

```json
[ { "op": "aplicar_processo", "para_cada": "{{agenda}}", "quando": "depois_do_ponto",
    "dados": { "modelo_processo_id": "mp_post", "dono_id": "{{processo.dono_id}}",
               "parametros": { "entregavel": "{{item.entregavel_id}}" } } } ]
```

**Um Modelo de Processo** (uma versão) liga as tarefas: cada entrada diz de onde vem.

```json
[ { "tipo": "tarefa", "apelido": "t1", "modelo_tarefa_id": "mt_pauta",
    "ligacoes": { "data": "{{entregavel.data_prevista}}", "tema": "{{entregavel.descricao}}" } },
  { "tipo": "tarefa", "apelido": "t2", "modelo_tarefa_id": "mt_legenda",
    "ligacoes": { "pauta": "{{t1.saidas.pauta}}", "tom_de_voz": "{{entregavel.marca.tom_de_voz}}" } },
  { "tipo": "ponto", "apelido": "pA", "nome": "Revisão do post", "itens_validacao": [], "foco": ["t2"], "prazo_validacao_dias": 1 } ]
```

**O que é conferido ao salvar** (CT-18). Exemplos de erro, com a mensagem que você vê:

| Situação | Mensagem |
|---|---|
| A legenda pede uma saída que a pauta não tem | `t2.ligacoes.pauta: {{t1.saidas.roteiro}}: t1 não tem a saída roteiro (tem: pauta)` |
| Uma tarefa usa a saída de uma que vem depois | `{{t3.saidas.arte}} aponta para t3, que vem depois; só vale tarefa anterior` |
| A fonte não sabe aquele dado | `a fonte entregavel não sabe resolver marca.cor_preferida` |
| Tipos que não combinam | `{{parametros.entregavel}} é referencia, e a entrada é texto_longo` |
| O foco do ponto fora do trecho dele | `pA.foco: t4 não está no trecho deste ponto (t1, t2, t3)` |
| Um ajuste remove uma tarefa cuja saída outra usa | `depois dos ajustes: t2.ligacoes.pauta: {{t1.saidas.pauta}}: t1 não é tarefa anterior…` |
| A agenda criaria os posts sem ponto depois | `t1: a tarefa tem efeito "depois do ponto", mas não há ponto depois dela` |
| Salvar a tarefa "Selecionar pauta" sem a saída `pauta` | `processo mp_post (versão 1): t2.ligacoes.pauta: {{t1.saidas.pauta}}: t1 não tem a saída pauta` |

**Aviso, sem barrar:** entrada obrigatória sem ligação (será preenchida à mão); parâmetro que nada usa; tarefa do trecho que usa a saída de uma tarefa testada mas ficou fora do teste (D-042).

**Contexto, modelo e tentativas por tarefa** (CT-27). Na sequência, a tarefa da arte segue a sessão da legenda e recebe também a pauta:

```json
{ "tipo": "tarefa", "apelido": "t3", "modelo_tarefa_id": "mt_arte",
  "contexto": { "tipo": "continua", "incluir": ["t1"] }, "modelo_ia": "modelo_forte", "tentativas_ia": 2 }
```

**Processos ligados** (CT-28). O onboarding traz, no Modelo, o processo que começa junto com ele (início → início):

```json
[ { "modelo_processo_id": "mp_acessos", "tipo": "inicio_inicio", "folga_dias": 0,
    "parametros": { "contrato": "{{parametros.contrato}}" } } ]
```

**Preparo do ponto** (CT-29), gravado pelo agente para você decidir em um minuto:

```json
{ "resumo": "O layout do logo está pronto desde 18/01, nas versões colorida e monocromática.",
  "opcoes": [ { "rotulo": "Aprovar", "efeito": "Libera o manual da marca" },
              { "rotulo": "Reprovar", "efeito": "O logo volta para ajuste" } ],
  "recomendacao": "Aprovar", "motivo": "Os dois itens do ponto estão atendidos" }
```

**Um Processo Aplicado** guarda a cópia congelada (a sequência da versão atual, com a versão atual de cada tarefa naquele momento), os valores dos parâmetros e os ajustes. Mudar um modelo depois nunca mexe nele (Q-088). A prova confere que as tarefas e os pontos em uso batem com a estrutura efetiva (apelido, versão, posição, nome do ponto, foco), que as saídas gravadas são do tipo declarado e que os testes batem com os resultados.

---

## 6. A prova (como repetir)

```bash
cd contratos && npm ci
python3 gerar_entidades.py          # gera tipos.ts e entidades.ts do modelo lógico
npx tsc --noEmit                    # compila
node validar_prototipo.ts           # a prova; escreve resultado_validacao.json
node gerar_doc_formatos.ts          # atualiza a tabela do §5
```

Precisa de Node 22.18 ou mais novo (roda TypeScript direto e tem SQLite embutido). O `modelo_fisico/rodar_tudo.sh` e a bateria (`testes/bateria.py`, testes 2.4 e 3.8) rodam tudo isso.

**O que a prova confere** (resultado em `contratos/resultado_validacao.json`):

1. Cada registro do protótipo (as 71 tabelas) passa no esquema da sua tabela, e cada valor de lista aberta está na lista das Configurações (D-058).
2. Cada valor JSON passa no formato da sua coluna.
3. O histórico só tem colunas da tabela do registro.
4. Os avisos do canal seguem o formato do tipo; as regras de lembrete têm o parâmetro que o tipo exige.
5. Os processos: cada versão de tarefa e de processo, cada processo aplicado, cada ajuste, os parâmetros das rotinas e dos gatilhos (§5b).
6. Ligações erradas de propósito são barradas, uma por tipo de erro, cada uma pelo motivo certo (`node validar_prototipo.ts --motivos` mostra o motivo de cada uma); ligações certas que o protótipo não usa são aceitas.
7. Exemplos errados de propósito são barrados, um por tipo de erro (estado que não existe, instante sem `Z`, dinheiro quebrado, chave digitada errado…).
8. Exemplos bons dos formatos que o protótipo não usa são aceitos.
9. Todo esquema vira JSON Schema.
10. O catálogo de operações (§7): cada operação que o protótipo usa (nos efeitos e nas sugestões) existe, pode ser chamada por onde foi chamada e recebe os dados certos; toda entrada e saída vira JSON Schema; toda regra com nome do banco tem frase, e erros de verdade do banco (criado pela migração) viram a mensagem certa; a exclusão mostra o que está aberto; a chave de repetição de um efeito é a mesma quando a tarefa é refeita; chamadas erradas de propósito são barradas pelo motivo certo (`node validar_prototipo.ts --motivos`), e as certas, aceitas.

<!-- prova:inicio (gerado por contratos/gerar_doc_formatos.ts) -->
**Resultado da última prova: PASSOU.** 1414 registros em 71 tabelas, 0 com erro · 1123 valores JSON em 40 formatos · 0 colunas fora da tabela no histórico · 11 avisos do canal, 0 com erro · 33 de 33 errados barrados · 23 de 23 bons aceitos · processos: 25 versões de tarefa, 10 de processo e 38 processos aplicados, 0 com erro e 1 aviso · 47 de 47 ligações erradas barradas · 16 de 16 ligações certas aceitas · 118 de 118 esquemas em JSON Schema · operações: 185 no catálogo, 370 esquemas de entrada e saída em JSON Schema, 12 usadas no protótipo, 0 problemas, 0 achados no protótipo · 248 regras do banco com frase, 5 erros de verdade do banco traduzidos · 36 de 36 chamadas erradas barradas · 14 de 14 chamadas certas aceitas.
<!-- prova:fim -->

**O que a prova achou no protótipo** (corrigido; COMPATIBILIZACAO.md C-79 a C-82 e C-84 a C-86): datas e horas sem `Z`, formatos JSON informais, um id com acento e dinheiro em reais dentro de uma operação; na etapa 2, a Biblioteca do protótipo estava vazia por dentro (tarefas sem entradas, saídas e passos; processos sem ligações) e foi escrita no formato novo. Na etapa 3, uma sugestão pendente do protótipo pedia uma nota sem dono, e o contrato a barrava pelo motivo certo; na 1.70 o item saiu, porque repetia uma nota que já está na ficha do contato (C-102).

---

## 7. O catálogo de operações (etapa 3)

Uma **operação** é uma ação do sistema: criar um contato, aplicar um processo, entregar o resultado de uma tarefa, marcar uma parcela como paga. Cada uma é **uma função do núcleo** (D-036), e todas as portas usam a mesma: a tela, a API, o agente pelo MCP, o JSON colado por você (P14) e os efeitos de tarefa (CT-19). O catálogo diz, para cada operação, o que ela recebe, o que devolve, quem pode chamar, o que o agente faz com ela, se pode ser efeito de tarefa e os erros (CT-32).

**Exemplo.** A agenda do mês termina, e você aprova a agenda no ponto. O efeito chama `planejar_entregavel` para cada post (dá a data) e `aplicar_processo` para cada um (cria o "Gerar post"). As duas operações são as mesmas que você usaria na tela, com o mesmo contrato. Se o agente tentasse aplicar um processo pelo MCP, a mesma operação viraria uma sugestão para você aprovar.

### 7.1 Quem pode chamar

| Porta | Quem | Como fica |
|---|---|---|
| Você | A tela e a API | Faz na hora |
| Agente | O agente, pelo MCP | Faz direto, vira sugestão ou não faz (§7.2) |
| JSON | O JSON que um LLM prepara e você cola | Sempre vira sugestão; você aprova item a item (P14) |
| Efeito | Um efeito de tarefa, quando ela termina ou depois do ponto | Só as operações marcadas como efeito (§7.3) |
| Sistema | O Cron, os gatilhos por evento e o motor de processos | Só as operações do sistema (ocorrências, gatilhos, varredura, fechamento) |
| Portal | A Área do cliente (fora do MVP) | Só o que o cliente faz: aceitar ou recusar a proposta, responder o formulário, comentar |

### 7.2 O que o agente pode

Cada operação diz o que acontece quando o agente a chama (CT-33):
- **faz direto:** ler, cuidar da fila (assumir, entregar, reportar falha), preparar pontos, criar a proposta em rascunho e dar data a entregáveis, criar e alterar notas, links e perguntas em aberto, e montar sugestões;
- **vira sugestão:** todo o resto que grava: aplicar, ajustar e ligar processos, criar tarefas, enviar proposta, os outros cadastros (contatos, compromissos, itens, parcelas, rotinas, gatilhos, Modelos, skills…) e toda exclusão. "O agente propõe e você aprova" (P3, P17);
- **não faz:** aprovar, reprovar ou liberar ponto (Q-016), decidir sugestão, mudar configuração (D-025), criar ou revogar acesso, marcar parcela como paga, mudar o estado de um contrato, fechar medição e dispensar. Essas são suas.

Entre "faz direto" e "vira sugestão", o padrão de cada operação pode mudar nas Configurações (autonomia por tipo de ação, Q-005). "Não faz" não muda.

### 7.3 Efeitos de tarefa e tarefa refeita

Um efeito só usa as operações marcadas como efeito (a tabela abaixo diz quais). Os efeitos rodam porque você aprovou o Modelo que os declara; por isso não viram sugestão. O que mexe com dinheiro ou roda sozinho (criar o contrato, parcelas, itens, rotinas, gatilhos) só pode ser efeito **depois do ponto**: você aprova antes (D-024). Quando a tarefa é refeita (reprovação no ponto, teste que falhou), **o efeito não se repete do zero** (CT-34). Cada efeito tem uma chave (o processo, a tarefa, a posição do efeito e o item), guardada no histórico. Se a chave já existe, a operação faz o que declara:

| O que a operação faz ao refazer | Exemplo |
|---|---|
| **Atualiza** o que criou, se ainda pode mudar | A proposta criada pela tarefa "Montar proposta" ainda é rascunho: o texto novo entra nela, e não numa proposta nova |
| **Repete** com os valores novos | Dar a data a um entregável de novo não cria nada |
| **Não repete** | As pastas do Drive já criadas ficam; o processo já aplicado não é aplicado de novo |

### 7.4 Chamada repetida

Toda operação que grava aceita uma **chave de repetição** (CT-35). Se a conexão cai no meio e o agente manda de novo, a mesma chave com os mesmos dados devolve a mesma resposta, sem criar duas parcelas. A mesma chave com outros dados é barrada.

### 7.5 Erros

Todo erro tem um código, uma mensagem em português e o que ajuda a resolver (CT-36). Os três casos que o modelo já tinha definido:
- **Edição cruzada (L-06).** Quem altera diz a versão que leu. Se o registro mudou nesse meio-tempo: *"Isto mudou enquanto você editava"*, com a versão atual. Nada é gravado por cima.
- **Exclusão bloqueada (L-08).** Excluir a Clínica X do protótipo volta com o que ainda está aberto: o contrato vigente, os 2 projetos, os 3 entregáveis e os 2 processos. Notas, links e marcas não bloqueiam; as partes do registro (itens, parcelas, etapas) saem juntas.
- **Regra do banco (F-06).** Uma parcela marcada como paga sem a data: o banco diz `ck_parcela__paga_tem_a_data_do_pagamento`, e você lê *"parcela: paga tem a data do pagamento"*. As frases de todas as regras, únicos e índices com nome saem do modelo lógico.

Toda operação devolve uma de três respostas: **feito**, **virou sugestão** ou **erro** (CT-38).

### 7.6 Cadastros

"Tudo o que se cadastra à mão também entra por JSON" (P14). Para cada tabela de cadastro há `criar_`, `alterar_` e `excluir_`, montadas do esquema da tabela (CT-37). Exemplo: `criar_contato` com só `{"instagram": "@clinicanova"}` cria um lead (D-031); `alterar_contato` leva o id, a versão lida e só o que muda. O que é do sistema (o estado de um contrato, a situação de um entregável, a data em que uma parcela foi paga) não entra nos cadastros: só muda pelas operações com nome, com as regras de cada estado (P5).

### 7.7 A lista

<!-- operacoes:inicio (gerado por contratos/gerar_doc_formatos.ts; não editar à mão) -->

**185 operações:** 67 com nome (abaixo) e 118 de cadastro, para os 41 cadastros (`criar_`, `alterar_` e `excluir_`; CT-37).

| Operação | O que faz | Quem chama | O agente | Como efeito |
|---|---|---|---|---|
| **Contexto e leitura** | | | | |
| `resumo_do_dia` | O dia: compromissos, prazos, atrasos, pontos em aberto e a fila da IA *(só lê)* | você, agente | faz direto | — |
| `listar_pendencias` | Tudo o que espera alguém: tarefas, pontos, sugestões e entradas faltando, o externo rígido primeiro (D-050) *(só lê)* | você, agente | faz direto | — |
| `o_que_mudou_desde` | As mudanças do histórico depois de um ponto (o cursor), para o agente se atualizar *(só lê)* | você, agente | faz direto | — |
| `listar_eventos` | Os avisos do canal depois do último que quem lê já viu (a ordem), só com ids, datas e números (CT-07, CT-42) *(só lê)* | você, agente, sistema | faz direto | — |
| `obter_registro` | Um registro qualquer pelo id, com todas as colunas (as telas de cadastro e o agente, CT-40) *(só lê)* | você, agente | faz direto | — |
| `listar_registros` | Os registros de uma tabela, de 50 em 50 (até 100), em ordem de id, sem os excluídos (CT-40) *(só lê)* | você, agente | faz direto | — |
| `obter_processo` | Um processo aplicado com as tarefas, os pontos, os ajustes e as ligações *(só lê)* | você, agente | faz direto | — |
| `obter_contato` | Um contato com as marcas, as negociações, os contratos e os processos abertos *(só lê)* | você, agente | faz direto | — |
| **Fila da IA** | | | | |
| `iniciar_sessao` | Abre a sessão do agente: qual ferramenta e o que a acionou (D-055) | agente | faz direto | — |
| `encerrar_sessao` | Fecha a sessão do agente, com o motivo da parada (ponto, passo humano, entrada faltando, limite) | agente, sistema | faz direto | — |
| `listar_tarefas_prontas_para_ia` | A fila da IA: tarefas prontas em modo IA, na ordem da fila (externo rígido, prazo, prioridade, antiguidade; D-050) *(só lê)* | você, agente | faz direto | — |
| `assumir_tarefa` | Reserva a tarefa para a sessão, com prazo (reserva com expiração, §6) | agente | faz direto | — |
| `obter_contexto_da_tarefa` | O que a tarefa precisa: entradas resolvidas, passos, critérios, saídas esperadas, contexto, modelo e o motivo, se voltou *(só lê)* | você, agente | faz direto | — |
| `entregar_resultado` | Entrega as saídas da tarefa de IA, com a ferramenta, o modelo e o consumo; as saídas são conferidas antes de gravar (D-051) | agente | faz direto | — |
| `reportar_falha` | A IA não conseguiu: a tarefa volta à fila em IA até esgotar as tentativas, depois em modo manual (D-054) | agente, sistema | faz direto | — |
| **Tarefas** | | | | |
| `criar_tarefa_avulsa` | Uma tarefa sem processo, com dono, estado e prazo (D-037) | você, agente, JSON, efeito | vira sugestão | não repete |
| `iniciar_tarefa` | Você começa uma tarefa pronta (pronta → em andamento) | você | não faz | — |
| `concluir_tarefa` | Você conclui a tarefa com as saídas; as saídas são conferidas como na entrega da IA | você | não faz | — |
| `dispensar_tarefa` | Dispensa uma tarefa não concluída, com motivo; só você (D-037) | você | não faz | — |
| **Pontos** | | | | |
| `listar_pontos_pendentes` | Todos os pontos em aberto, os vencidos primeiro, com o preparo quando já existe (D-053) *(só lê)* | você, agente, sistema | faz direto | — |
| `obter_ponto` | O ponto com os itens de validação, o foco, as saídas do trecho e o preparo *(só lê)* | você, agente | faz direto | — |
| `preparar_ponto` | O agente grava o preparo do ponto: resumo, opções, recomendação e motivo. Não decide nada (D-053) | agente, você | faz direto | — |
| `aprovar_ponto` | Você aprova o ponto, item a item; libera o trecho seguinte. O agente nunca aprova (Q-016) | você | não faz | — |
| `reprovar_ponto` | Você reprova: escolhe as tarefas do trecho para refazer ou abre uma sessão de ajuste (§7 item 5) | você | não faz | — |
| `liberar_ponto` | Você libera o ponto à força, com justificativa (ajuste liberar_ponto) | você | não faz | — |
| **Processos** | | | | |
| `aplicar_processo` | Aplica um Modelo de Processo: cópia congelada, parâmetros, dono, prazos e os processos ligados (§7 item 1) | você, agente, JSON, efeito, sistema | vira sugestão | não repete |
| `ajustar_processo` | Ajusta um processo em uso: prazo, modo, testes, contexto, modelo, tentativas, tarefa a mais ou a menos (CT-25) | você, JSON | vira sugestão | — |
| `alterar_prazo` | Desloca o prazo de uma tarefa, ou do processo inteiro, em dias; vira um ajuste e recalcula as datas seguintes (§7 item 6) | você, agente, JSON | vira sugestão | — |
| `ligar_processos` | Liga dois processos aplicados no padrão do MS Project, com folga em dias (D-049). Pelo agente, vira sugestão | você, agente, JSON | vira sugestão | — |
| `dispensar_processo` | Dispensa um processo, com motivo; só você (D-037) | você | não faz | — |
| **Biblioteca** | | | | |
| `publicar_versao_modelo_tarefa` | Grava a versão nova de um Modelo de Tarefa; antes, confere os Modelos de Processo que o usam (CT-15) | você, agente, JSON | vira sugestão | — |
| `publicar_versao_modelo_processo` | Grava a versão nova de um Modelo de Processo, com a conferência das ligações (CT-18) | você, agente, JSON | vira sugestão | — |
| **Comercial** | | | | |
| `criar_proposta` | Cria a proposta v1, em rascunho, de uma negociação; com um modelo de condições, já vem com itens e parcelas | você, agente, JSON, efeito | faz direto | atualiza o que criou |
| `nova_versao_proposta` | Abre a versão seguinte da proposta (a anterior fica como substituída, D-037) | você, agente, JSON | vira sugestão | — |
| `enviar_proposta` | Marca a proposta como enviada e gera o link individual (Área do cliente, D-034) | você, agente, JSON | vira sugestão | — |
| `registrar_aceite` | A proposta foi aceita; gera o aviso proposta_aceita (no MVP, você registra; depois, o cliente no portal) | você, portal | não faz | — |
| `recusar_proposta` | A proposta foi recusada | você, portal | não faz | — |
| `fechar_oportunidade` | Fechou ou não fechou: ações no cartão do funil; a perdida guarda o motivo (Q-062, D-035) | você, agente, JSON | vira sugestão | — |
| **Contratos** | | | | |
| `criar_contrato_da_proposta` | O contrato nasce da proposta aceita, em rascunho, com os itens e as parcelas dela (D-041) | você, agente, JSON, efeito | vira sugestão | não repete, só depois do ponto |
| `ativar_contrato` | O contrato passa de rascunho a vigente (com a data de assinatura, se a assinatura é exigida) | você, JSON | não faz | — |
| `pausar_contrato` | Suspende só a produção: a rotina do pacote para de criar os previstos; as parcelas ficam (D-043) | você, JSON | não faz | — |
| `retomar_contrato` | Volta a produção de um contrato pausado | você, JSON | não faz | — |
| `finalizar_contrato` | Encerra o contrato; sem outro ativo, o cliente vira ex-cliente (D-043) | você, JSON | não faz | — |
| `cancelar_contrato` | Cancela um contrato que ainda é rascunho | você, JSON | não faz | — |
| `marcar_parcela_paga` | Marca a parcela como paga (gera o aviso pagamento_confirmado) ou desfaz a marcação (D-041) | você, JSON | não faz | — |
| `fechar_medicao` | Você fecha a medição: decide cada diferença (passa, perde, compensa, cobra, outra), com justificativa (D-038, D-043) | você, JSON | não faz | — |
| **Entregáveis** | | | | |
| `planejar_entregavel` | Dá a data a um entregável (sai da reserva). O tipo de conteúdo e o pilar ficam na publicação, do lado do social media (D-058) | você, agente, JSON, efeito | faz direto | repete com os valores novos |
| `mudar_situacao_entregavel` | Muda a situação do entregável: previsto → em produção → pronto, ou cancelado (com motivo) | você, agente, JSON, efeito | faz direto | repete com os valores novos |
| `registrar_entrega` | Marca o entregável como entregue, com a data e o link (o do post, por exemplo) | você, agente, JSON, efeito | faz direto | repete com os valores novos |
| **Efeitos do sistema** | | | | |
| `criar_pastas` | Cria a estrutura de pastas no serviço de arquivos ligado (hoje, o Google Drive), pelo modelo (D-024, D-032, D-058) | você, efeito, sistema | não faz | não repete |
| `criar_projetos_do_contrato` | Cria um projeto por item do contrato | você, efeito | não faz | não repete |
| `aplicar_processos_dos_servicos` | Aplica o processo de cada serviço do contrato no projeto dele (âncora: início; origem: evento) | você, efeito | não faz | não repete |
| **Sugestões** | | | | |
| `sugerir_alteracoes` | Cria uma sugestão com operações do catálogo; cada item é conferido antes, como no formulário (P14) | você, agente, JSON | faz direto | — |
| `sugerir_processo` | Sugere aplicar um processo (vira um item aplicar_processo) | agente | faz direto | — |
| `sugerir_ajustes_processo` | Sugere ajustes a um processo em uso (vira um item ajustar_processo) | agente | faz direto | — |
| `decidir_sugestao` | Você decide item a item: aprovar, aprovar editado ou rejeitar. Só o aprovado é aplicado, numa transação (§6) | você | não faz | — |
| **Reunião** | | | | |
| `abrir_reuniao` | Abre a reunião e devolve o briefing montado pelo sistema (§9) | você, agente | faz direto | — |
| `registrar_ata` | Fecha a reunião com a ata e cria uma sugestão com as decisões, tarefas, compromissos, notas e perguntas (§9) | você, agente | faz direto | — |
| **Configurações e acesso** | | | | |
| `alterar_configuracao` | Muda uma configuração; fica no histórico. O agente só lê (D-025) | você, JSON | não faz | — |
| `criar_credencial` | Cria um token (MCP, canal) ou o login de um cliente; o segredo é mostrado uma vez só (L-18) | você | não faz | — |
| `revogar_credencial` | Revoga um token ou login; deixa de valer na hora | você | não faz | — |
| **Rotinas do sistema** | | | | |
| `gerar_ocorrencias` | O Cron cria as ocorrências das rotinas, uma por rotina e período, sem duplicar (§7 item 7) | sistema | não faz | — |
| `disparar_gatilhos` | Um evento do sistema aplica os processos dos gatilhos que combinam com ele, uma vez só (D-024, D-049) | sistema | não faz | — |
| `varrer_pontos_em_aberto` | Nos horários da varredura, avisa de todos os pontos em aberto, os vencidos primeiro; é código, sem modelo (D-053) | sistema | não faz | — |
| `enviar_notificacoes` | Solta cada aviso das regras de lembrete uma vez; cada canal ligado (e-mail, Telegram, WhatsApp, chamada a outro sistema) recebe a sua cópia, uma vez só, pela chave única (§10, D-058) | sistema | não faz | — |
| `fechar_mes` | O fechamento mensal grava os indicadores ligados do mês, num lote só; mês já fechado não fecha de novo (D-046) | sistema | não faz | — |
| `refazer_fechamento` | Você refaz o fechamento de um mês (registro feito com atraso); os números antigos ficam no histórico (D-046) | você | não faz | — |

**Os 41 cadastros:** `definicao_campo_personalizado`, `regra_lembrete`, `contato`, `contato_etiqueta`, `marca`, `servico`, `funil`, `etapa_funil`, `oportunidade`, `proposta`, `item_comercial`, `parcela`, `modelo_condicoes_comerciais`, `modelo_pagina`, `formulario`, `resposta_formulario`, `contrato`, `previsao_entregaveis`, `medicao`, `medicao_entregavel`, `modelo_estrutura_pastas`, `projeto`, `link`, `nota`, `entregavel`, `tipo_entregavel`, `modelo_tarefa`, `modelo_processo`, `skill`, `ferramenta`, `area_interna`, `gatilho_evento`, `rotina`, `compromisso`, `tipo_conteudo`, `pilar`, `regra_alternancia`, `publicacao`, `decisao`, `pergunta_aberta`, `comentario`. Pelo agente, tudo vira sugestão, menos criar e alterar `link`, `nota`, `pergunta_aberta`, que ele faz direto (P3, P17). Como efeito de tarefa, os de `regra_lembrete`, `item_comercial`, `parcela`, `contrato`, `previsao_entregaveis`, `medicao`, `modelo_tarefa`, `modelo_processo`, `skill`, `gatilho_evento`, `rotina` só rodam depois do ponto (D-024). Excluir nunca é efeito. Pelo JSON colado, tudo vira sugestão (P14).

**Erros (12 códigos, CT-36):**

| Código | Quando |
|---|---|
| `formato_invalido` | Os dados não batem com o contrato. Diz o campo e o motivo; nada é gravado |
| `nao_encontrado` | O registro não existe ou foi excluído |
| `sem_permissao` | Quem chamou não pode fazer esta operação por esta porta (por exemplo, o agente aprovando um ponto) |
| `estado_nao_permite` | O registro está num estado em que a operação não vale (por exemplo, enviar uma proposta já aceita) |
| `editado_por_outro` | O registro mudou depois que você o leu (L-06). Traz a versão atual; nada é gravado por cima |
| `exclusao_bloqueada` | Há coisas ligadas ainda ativas (L-08). Traz a lista do que falta finalizar |
| `regra_violada` | Uma regra do banco barrou (F-06). Traz o nome da regra e a frase dela |
| `ligacao_quebrada` | A mudança quebra uma ligação de processo (CT-15, CT-18). Traz a lista |
| `repeticao_diferente` | A mesma chave de repetição chegou com outros dados. Nada é feito (CT-35) |
| `em_andamento` | A mesma chave de repetição ainda está sendo feita. Tente de novo em instantes |
| `limite_atingido` | Um limite das Configurações foi atingido (camada rasa, tarefas por execução, tentativas da IA) |
| `servico_externo` | Um serviço de fora (o Google Drive, por exemplo) falhou. Nada ficou pela metade |

<!-- operacoes:fim -->

---

## 8. As portas (etapa 4)

Uma **porta** é por onde o sistema conversa com o mundo de fora. São três, e todas saem do catálogo (§7), sem nada escrito à mão por operação. Uma operação nova aparece nas três sozinha; uma operação que o agente não faz nunca vira ferramenta dele.

### 8.1 A API (a tela)

A tela chama a API. Cada operação que você faz tem um endereço (CT-40), e o documento com todos eles segue o padrão OpenAPI 3.1 (`contratos/portas/openapi.json`), conferido por um validador independente na bateria (teste 3.10).

**Exemplo.** Você exclui a Clínica X na tela: a tela chama `DELETE /api/cadastros/contato/ct_x?versao_registro=3`, com a chave de repetição. A resposta é `409` com `exclusao_bloqueada` e a lista do que está aberto (o contrato vigente, 2 projetos, 3 entregáveis e 2 processos). Nada é apagado.

As operações só do sistema (gerar ocorrências, disparar gatilhos, fechar o mês) não têm endereço: o Cron chama o núcleo direto. As do portal do cliente ficam para quando ele sair do papel (fora do MVP).

### 8.2 O MCP (o agente)

O agente vê uma ferramenta por operação com nome que ele pode chamar, e duas de apoio para os cadastros (CT-41). Cada descrição diz o que a ferramenta faz e se faz na hora ou vira sugestão.

**Exemplo.** Para anotar "Dra. Ana responde melhor por áudio" na ficha da Clínica X, o agente chama `operar_cadastro` com `criar_nota` e uma chave de repetição: a nota é criada na hora. Com `criar_compromisso`, a mesma ferramenta devolve `virou_sugestao`, com o id da sugestão. Se ele tentasse `aprovar_ponto`, não acharia a ferramenta; e pela operação de cadastro, receberia "o agente não faz aprovar_ponto: é sua".

### 8.3 O canal (o aviso que acorda o agente)

O canal roda no seu computador, das 9h às 17h, junto com o Claude Code (CT-42). A cada 30 segundos ele pergunta `GET /api/eventos?desde=<ordem>`, o que não gasta cota. Quando chega um aviso que pede trabalho do agente, ele avisa a sessão:

```text
<channel source="mhbos-canal" tipo="tarefa_pronta" tabela="tarefa" id="t_123" ordem="4" modo="ia">
Uma tarefa da fila da IA ficou pronta. Chame assumir_tarefa com o id e siga obter_contexto_da_tarefa.
</channel>
```

A frase é fixa e os atributos só têm ids, números e palavras do sistema. Nenhum texto de cliente chega ao agente pelo canal: ele busca o conteúdo pelas ferramentas (§12, contra injeção de instruções).

**Com o Codex no botão (CT-44, D-057, D-058).** O botão "ferramenta preferida" das Configurações escolhe quem é acordado, numa lista de ferramentas que você edita. No Codex, quem age é o iniciador: faz a mesma consulta e, para o mesmo aviso, abre o Codex pelo Codex App Server e começa uma conversa com este pedido:

```text
Aviso do mHBOS (tipo=tarefa_pronta, tabela=tarefa, id=t_123, ordem=4, modo=ia). Uma tarefa da fila da IA ficou pronta. Chame assumir_tarefa com o id e siga obter_contexto_da_tarefa.
```

O canal e o iniciador são conectores fora do núcleo (P12): o núcleo só publica os avisos e não sabe quem está do outro lado.

### 8.4 A página de revisão

`visualizacao/revisao_fase2.html` explica a fase 2 inteira em português simples, com exemplos e a lista das operações com busca e filtros. É a porta da fase 2: você revisa e aprova.

<!-- portas:inicio (gerado por contratos/gerar_portas.ts; não editar à mão) -->
**Conferência das portas: PASSOU.** API: 173 rotas (12 GET, 81 POST, 39 PATCH, 41 DELETE), uma para cada operação que você chama, sem referência quebrada. MCP: 39 ferramentas (13 só leem, 15 fazem na hora, 10 viram sugestão, 2 de apoio); as 118 operações de cadastro entram por `operar_cadastro`; as 29 que o agente não faz não viram ferramenta. A lista de ferramentas tem 214 mil caracteres (com uma ferramenta por operação, seriam 440 mil). Canal: dos 11 avisos do protótipo, 5 iriam para o agente. Com o botão "ferramenta preferida" no Claude Code, quem avisa é o canal; no Codex, o iniciador, com o mesmo pedido (D-057).

**Ferramentas do MCP:**

| Grupo | Ferramenta | O que acontece |
|---|---|---|
| Contexto e leitura | `resumo_do_dia` | só lê |
| Contexto e leitura | `listar_pendencias` | só lê |
| Contexto e leitura | `o_que_mudou_desde` | só lê |
| Contexto e leitura | `listar_eventos` | só lê |
| Contexto e leitura | `obter_registro` | só lê |
| Contexto e leitura | `listar_registros` | só lê |
| Contexto e leitura | `obter_processo` | só lê |
| Contexto e leitura | `obter_contato` | só lê |
| Fila da IA | `iniciar_sessao` | faz na hora |
| Fila da IA | `encerrar_sessao` | faz na hora |
| Fila da IA | `listar_tarefas_prontas_para_ia` | só lê |
| Fila da IA | `assumir_tarefa` | faz na hora |
| Fila da IA | `obter_contexto_da_tarefa` | só lê |
| Fila da IA | `entregar_resultado` | faz na hora |
| Fila da IA | `reportar_falha` | faz na hora |
| Tarefas | `criar_tarefa_avulsa` | vira sugestão |
| Pontos | `listar_pontos_pendentes` | só lê |
| Pontos | `obter_ponto` | só lê |
| Pontos | `preparar_ponto` | faz na hora |
| Processos | `aplicar_processo` | vira sugestão |
| Processos | `alterar_prazo` | vira sugestão |
| Processos | `ligar_processos` | vira sugestão |
| Biblioteca | `publicar_versao_modelo_tarefa` | vira sugestão |
| Biblioteca | `publicar_versao_modelo_processo` | vira sugestão |
| Comercial | `criar_proposta` | faz na hora |
| Comercial | `nova_versao_proposta` | vira sugestão |
| Comercial | `enviar_proposta` | vira sugestão |
| Comercial | `fechar_oportunidade` | vira sugestão |
| Contratos | `criar_contrato_da_proposta` | vira sugestão |
| Entregáveis | `planejar_entregavel` | faz na hora |
| Entregáveis | `mudar_situacao_entregavel` | faz na hora |
| Entregáveis | `registrar_entrega` | faz na hora |
| Sugestões | `sugerir_alteracoes` | faz na hora |
| Sugestões | `sugerir_processo` | faz na hora |
| Sugestões | `sugerir_ajustes_processo` | faz na hora |
| Reunião | `abrir_reuniao` | faz na hora |
| Reunião | `registrar_ata` | faz na hora |
| Apoio | `ver_cadastros` | só lê |
| Apoio | `operar_cadastro` | cadastros: notas, links e perguntas na hora; o resto vira sugestão |

**Avisos do canal:**

| Aviso | Vai para o agente? | Texto que ele lê |
|---|---|---|
| `tarefa_pronta` | só se é da IA | Uma tarefa da fila da IA ficou pronta. Chame assumir_tarefa com o id e siga obter_contexto_da_tarefa. |
| `ponto_aguardando_validacao` | sim | Um ponto de ancoragem espera o usuário. Prepare-o com obter_ponto e preparar_ponto (D-053); não aprove. |
| `ponto_aprovado` | sim | Um ponto foi aprovado. Veja em listar_tarefas_prontas_para_ia se a próxima tarefa do processo é sua. |
| `tarefa_falhou` | só se volta para a IA | Uma tarefa sua falhou e voltou para a fila da IA. Veja o motivo em obter_contexto_da_tarefa e tente de novo. |
| `proposta_aceita` | não | — |
| `pagamento_confirmado` | não | — |
| `entregavel_ganhou_data` | não | — |
| `contrato_perto_do_fim` | não | — |
| `medicao_pronta_para_fechar` | não | — |
| `testes_esgotados` | não | — |
| `processo_iniciado` | não | — |
| `processo_concluido` | não | — |
| `registro_criado` | não | — |
| `registro_alterado` | não | — |

**Erros na API:**

| Erro | Código HTTP |
|---|---|
| `formato_invalido` | 400 |
| `nao_encontrado` | 404 |
| `sem_permissao` | 403 |
| `estado_nao_permite` | 409 |
| `editado_por_outro` | 409 |
| `exclusao_bloqueada` | 409 |
| `regra_violada` | 422 |
| `ligacao_quebrada` | 422 |
| `repeticao_diferente` | 422 |
| `em_andamento` | 409 |
| `limite_atingido` | 429 |
| `servico_externo` | 502 |

<!-- portas:fim -->

## 9. As etapas da fase 2

| Etapa | O que entra | Prova |
|---|---|---|
| ~~Antes da 3~~ ✅ | Feita em 20/12/2026 (CT-27 a CT-31): `ProcessosLigados`, `ContextoTarefa`, `PreparoPonto`, `ConsumoExecucao`, os valores novos de `ValorAjuste`, a sequência com contexto, modelo e tentativas, e os 5 avisos novos do canal | Os processos do protótipo passam com os campos novos; contexto, processos ligados e tentativas errados são barrados |
| ~~2~~ ✅ | Feita em 17/12/2026: os 11 formatos de Processo e Tarefa e a conferência das ligações (§5b) | Os processos do protótipo passam; as ligações erradas são barradas pelo motivo certo |
| ~~3~~ ✅ | Feita em 21/12/2026 (§7, CT-32 a CT-39): o catálogo de operações, com o que cada uma recebe e devolve, quem pode chamar, o que o agente faz, os efeitos e a tarefa refeita, a chave de repetição e os erros (L-06, L-08, F-06), as operações da arquitetura do harness e os cadastros montados das tabelas | Cada operação usada no protótipo tem contrato; os erros saem com o motivo, inclusive os erros de verdade do banco |
| ~~4~~ ✅ | Feita em 21/12/2026 (§8, CT-40 a CT-43): a API (OpenAPI), as ferramentas do MCP com as descrições, o canal e a página de revisão em português simples | Os três documentos saem do catálogo e passam nas conferências (teste 3.10). **Falta a porta da fase 2: você revisa a página** |
