# Contratos (fase 2)

**Status:** etapas 1 e 2 de 4 feitas em 17/12/2026 · **em proposta** (as decisões CT-01 a CT-26 esperam a sua validação; a CT-15 já segue a sua resposta à Q-088). Em 20/12/2026 entraram os formatos da arquitetura do harness (CT-27 a CT-31), com as colunas que você aprovou item a item (D-055).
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
| `contratos/src/entidades.ts` | Um esquema por tabela (69), campo por campo | Gerado do modelo lógico |
| `contratos/src/json.ts` | O formato de cada coluna JSON (§5) | Escrito à mão: cada formato é uma decisão |
| `contratos/src/eventos.ts` | Os avisos do canal e a conferência do histórico | Escrito à mão |
| `contratos/src/regras.ts` | As conferências que olham duas colunas juntas (§3) | Escrito à mão |
| `contratos/src/processos.ts` | Os formatos de Modelo de Tarefa, Modelo de Processo e Processo Aplicado, e o que se confere olhando só a sequência (§5b) | Escrito à mão |
| `contratos/src/conferir_processo.ts` | A conferência das ligações com os outros registros: versões, fontes, tarefas e pontos em uso (§5b) | Escrito à mão |
| `contratos/validar_prototipo.ts` | A prova (§6) | — |
| `contratos/gerar_entidades.py` | O gerador de `tipos.ts` e `entidades.ts` | — |
| `contratos/gerar_doc_formatos.ts` | Preenche a tabela do §5 deste documento | — |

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
| CT-06 | **O esquema da tabela descreve o registro lido.** O que entra por uma operação (criar, alterar) terá esquema próprio, fechado, na etapa 3. | Ao criar, o id, as datas de controle e a versão são do núcleo, não de quem pede. |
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

---

## 5. Os formatos das colunas JSON

Cada coluna JSON do modelo lógico aponta para um formato pelo nome (MODELO_LOGICO.md §5). A tabela abaixo é gerada do código.

<!-- formatos:inicio (gerado por contratos/gerar_doc_formatos.ts; não editar à mão) -->

**45 formatos:** 45 prontos, todos com desenho.

| Formato | O que guarda | Onde é usado | Situação |
|---|---|---|---|
| `Registro` | O registro inteiro, coluna por coluna (antes e depois no histórico) | `evento_historico.antes`, `evento_historico.depois` | ✅ pronto · 702 no protótipo |
| `Diferenca` | Só as colunas que mudaram: {coluna: [antes, depois]} | `evento_historico.diferenca` | ✅ pronto · sem dado no protótipo · exemplos: 1 bom e 1 errado |
| `DadosEvento` | O mínimo para quem ouve o evento: ids, datas e números, sem dados pessoais e sem objetos aninhados | `evento_sistema.dados` | ✅ pronto · 11 no protótipo |
| `EscopoCredencial` | O que a credencial pode fazer | `credencial_acesso.escopo` | ✅ pronto · 3 no protótipo · exemplos: 1 errado |
| `ValorConfiguracao` | O valor de uma configuração, no tipo do valor padrão dela | `configuracao.valor`, `configuracao.valor_padrao` | ✅ pronto · 32 no protótipo |
| `OpcoesCampo` | As opções de um campo personalizado do tipo lista | `definicao_campo_personalizado.opcoes` | ✅ pronto · 1 no protótipo |
| `CamposExtra` | Os valores dos campos personalizados: {chave: valor} | `contato.campos_extra`, `proposta.campos_extra`, `contrato.campos_extra` | ✅ pronto · 19 no protótipo |
| `OperacaoSugerida` | Uma operação do catálogo da API e do MCP, com os dados | `item_sugestao.operacao` | ✅ pronto · 6 no protótipo · exemplos: 1 errado |
| `ParametrosLembrete` | Os parâmetros de uma regra de lembrete | `regra_lembrete.parametros` | ✅ pronto · 5 no protótipo · exemplos: 1 bom e 2 errados |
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

1. Cada registro do protótipo (as 70 tabelas) passa no esquema da sua tabela.
2. Cada valor JSON passa no formato da sua coluna.
3. O histórico só tem colunas da tabela do registro.
4. Os avisos do canal seguem o formato do tipo; as regras de lembrete têm o parâmetro que o tipo exige.
5. Os processos: cada versão de tarefa e de processo, cada processo aplicado, cada ajuste, os parâmetros das rotinas e dos gatilhos (§5b).
6. Ligações erradas de propósito são barradas, uma por tipo de erro, cada uma pelo motivo certo (`node validar_prototipo.ts --motivos` mostra o motivo de cada uma); ligações certas que o protótipo não usa são aceitas.
7. Exemplos errados de propósito são barrados, um por tipo de erro (estado que não existe, instante sem `Z`, dinheiro quebrado, chave digitada errado…).
8. Exemplos bons dos formatos que o protótipo não usa são aceitos.
9. Todo esquema vira JSON Schema.

<!-- prova:inicio (gerado por contratos/gerar_doc_formatos.ts) -->
**Resultado da última prova: PASSOU.** 1344 registros em 70 tabelas, 0 com erro · 1073 valores JSON em 39 formatos · 0 colunas fora da tabela no histórico · 11 avisos do canal, 0 com erro · 33 de 33 errados barrados · 23 de 23 bons aceitos · processos: 25 versões de tarefa, 10 de processo e 38 processos aplicados, 0 com erro e 1 aviso · 47 de 47 ligações erradas barradas · 16 de 16 ligações certas aceitas · 116 de 116 esquemas em JSON Schema.
<!-- prova:fim -->

**O que a prova achou no protótipo** (corrigido; COMPATIBILIZACAO.md C-79 a C-82 e C-84 a C-86): datas e horas sem `Z`, formatos JSON informais, um id com acento e dinheiro em reais dentro de uma operação; na etapa 2, a Biblioteca do protótipo estava vazia por dentro (tarefas sem entradas, saídas e passos; processos sem ligações) e foi escrita no formato novo.

---

## 7. Próximas etapas da fase 2

| Etapa | O que entra | Prova |
|---|---|---|
| ~~Antes da 3~~ ✅ | Feita em 20/12/2026 (CT-27 a CT-31): `ProcessosLigados`, `ContextoTarefa`, `PreparoPonto`, `ConsumoExecucao`, os valores novos de `ValorAjuste`, a sequência com contexto, modelo e tentativas, e os 5 avisos novos do canal | Os processos do protótipo passam com os campos novos; contexto, processos ligados e tentativas errados são barrados |
| ~~2~~ ✅ | Feita em 17/12/2026: os 11 formatos de Processo e Tarefa e a conferência das ligações (§5b) | Os processos do protótipo passam; as ligações erradas são barradas pelo motivo certo |
| 3 | O catálogo de operações: o que cada operação recebe e devolve, quem pode chamar, e os erros (edição cruzada L-06, exclusão bloqueada L-08, regra com nome F-06). Inclui as operações dos efeitos (`criar_proposta`, `aplicar_processo`, `planejar_entregavel`…), quais são sensíveis e como um efeito não se repete quando a tarefa é refeita. Entram também as da arquitetura do harness: `listar_pontos_pendentes`, `preparar_ponto`, `ligar_processos`, e o `entregar_resultado` recebendo ferramenta, modelo e consumo e conferindo as saídas antes de gravar (D-051, D-053) | Cada operação usada no protótipo tem contrato, e os erros saem com o motivo |
| 4 | As portas: a API (OpenAPI), as ferramentas do MCP com as descrições, o canal; e uma página de revisão em português simples | A porta da fase 2: você revisa a página |
