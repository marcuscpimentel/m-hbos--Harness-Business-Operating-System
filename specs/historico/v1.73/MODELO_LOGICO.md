# Modelo lógico de dados — mHBOS

**Status:** [VALIDADO, D-044] fase 1, etapa 2 · proposta de 17/12/2026 (Claude) · validada pelo usuário em 17/12/2026 (Q-085: "Concordo com tudo."). Os índices marcados "etapa 3" vieram da medida no D1 e foram validados com a D-045 (§9). Atualizado em 20/12/2026 com a arquitetura do harness (D-048 a D-054, decisões L-23 a L-27), com as colunas novas aprovadas pelo usuário item a item.
**Gerado** por `modelo_logico/gerar_modelo_logico.py` a partir de `modelo_logico/modelo_logico.py`. Não editar à mão: mude a fonte e gere de novo.

**O que é:** cada tabela, cada coluna com o tipo, se é obrigatória, o valor padrão e o que significa, as regras que o banco garante, os únicos e os índices. São **71 tabelas** e **939 colunas**. Sai do `MODELO_CONCEITUAL.md`, e o gerador confere que nada do conceitual ficou de fora.
**O que não é:** o modelo físico. Como isso vira SQL no D1 (Drizzle, migrações) é a etapa 3. O modelo lógico é **independente de banco** (D-036): o mesmo gerador escreve um esquema SQLite (o motor do D1) e um Postgres.
**Prova:** o banco de teste do protótipo agora é gerado daqui, e as 28 perguntas e 21 regras passam (§7). No D1 e com três anos de histórico: `MODELO_FISICO.md`.

**Arquivos:** `modelo_logico/modelo_logico.py` (fonte) · `modelo_logico/modelo_logico.json` · `modelo_logico/esquema_sqlite.sql` · `modelo_logico/esquema_postgres.sql` · página `visualizacao/modelo_logico.html`.

---

## 1. Convenções

| Regra | Como fica |
|---|---|
| Tabela do tipo **registro** | Registro comum: pode ser alterado e excluído (exclusão lógica). Colunas padrão: `id`, `criado_em`, `criado_por_id`, `alterado_em`, `alterado_por_id`, `excluido_em`, `versao_registro`. |
| Tabela do tipo **inclusao** | Só de inclusão: nunca é alterado nem excluído (versões, ajustes, aberturas, resultados, eventos). Colunas padrão: `id`, `criado_em`, `criado_por_id`. |
| Tabela do tipo **historico** | O próprio histórico: só de inclusão, com o momento e o ator nas colunas dele. Colunas padrão: `id`. |
| Tabela do tipo **ligacao** | Ligação de muitos para muitos: só as duas pontas (e a ordem, quando houver). As mudanças ficam no histórico do registro dono. |
| Regras e regras do núcleo | O que depende só da própria linha vira regra do banco (CHECK). O que depende de outras tabelas fica no núcleo (fase 3), listado em cada tabela. |
| Chaves estrangeiras | Sem cascata no banco (L-08). Toda chave estrangeira tem índice (L-17). |

## 2. Tipos lógicos

| Tipo | O que é | No D1 (SQLite) | Num Postgres |
|---|---|---|---|
| `id` | Identificador UUIDv7, gerado pela aplicação (36 caracteres) | TEXT | uuid |
| `ref` | Aponta para o id de outra tabela (chave estrangeira) | TEXT | uuid |
| `texto` | Texto curto, de uma linha (até 300 caracteres) | TEXT | varchar(300) |
| `texto_longo` | Texto sem limite prático; pode ter Markdown | TEXT | text |
| `inteiro` | Número inteiro | INTEGER | integer |
| `decimal` | Número com casas decimais (quantidades fracionadas) | REAL | numeric(12,3) |
| `dinheiro` | Valor em reais, guardado em centavos inteiros (R$ 2.200,00 = 220000) | INTEGER | bigint |
| `percentual` | Inteiro de 0 a 100 | INTEGER | smallint |
| `booleano` | Sim ou não | INTEGER 0/1 | boolean |
| `data` | Dia do calendário, no fuso da empresa: AAAA-MM-DD | TEXT | date |
| `data_hora` | Instante em UTC, ISO 8601 com Z: AAAA-MM-DDThh:mm:ss.sssZ; mostrado no fuso da empresa | TEXT | timestamptz |
| `periodo` | Período de rotina ou de pacote: AAAA-MM (mês), AAAA-Www (semana ISO) ou AAAA-MM-DD (dia) | TEXT | varchar(10) |
| `enum` | Lista fechada, definida no código (estados, tipos). Mudar a lista exige versão nova do sistema | TEXT + CHECK | text + CHECK |
| `lista` | Valor de uma lista aberta das Configurações (você edita). Validado pela aplicação | TEXT | text |
| `catalogo` | Lista que cresce com o código (tipos de aviso, indicadores): o contrato confere, o banco não. Um valor novo não muda o banco (D-058) | TEXT | text |
| `json` | Documento JSON com esquema nomeado, validado pela aplicação (fase 2, contratos) | TEXT (JSON) | jsonb |
| `url` | Endereço web (link de uma pasta, de um arquivo, de um site…) | TEXT | text |
| `hash` | Resumo SHA-256 de um segredo, em hexadecimal. O segredo nunca é guardado | TEXT | char(64) |
| `entidade` | Nome de uma tabela deste modelo (para registros que apontam para qualquer tabela) | TEXT | text |

## 3. Decisões da etapa 2 [VALIDADO, D-044]

Respondem ao §6 do `MODELO_CONCEITUAL.md` ("o que fica para a etapa 2") e ao que apareceu no caminho. L-23 a L-27 levam a arquitetura do harness (D-048 a D-054) para o banco; as colunas foram revisadas e aprovadas pelo usuário, item a item, em 20/12/2026 ("Sim, aprovo").

| # | Assunto | Decisão | Por quê |
|---|---|---|---|
| L-01 | Nomes | Tabelas e colunas em `snake_case`, português sem acento, no singular. Chave estrangeira = papel + `_id` (`dono_id`, `tarefa_origem_id`). Os nomes do protótipo foram mantidos, com uma correção: `pergunta_aberto` virou `pergunta_aberta`. | Continuidade com o protótipo e leitura fácil para agentes. |
| L-02 | Tipos lógicos | Cada coluna tem um tipo lógico (§2), independente de banco, com a tradução para o D1 e para um Postgres. | D-036: trocar de banco sem mexer no modelo. |
| L-03 | Dinheiro | Em centavos inteiros (R$ 2.200,00 = 220000). Só reais: sem coluna de moeda. | Inteiros não têm erro de arredondamento. |
| L-04 | Datas e fuso | Dia do calendário (`data`) no fuso da empresa; instante (`data_hora`) em UTC. O fuso da empresa fica nas Configurações (America/Sao_Paulo). | Prazos são dias; registros de quando algo aconteceu são instantes. |
| L-05 | Colunas padrão por tipo de tabela | Registro comum: quem e quando criou e alterou, exclusão lógica e versão do registro. Só de inclusão (versões, ajustes, aberturas, resultados de teste, eventos do sistema): só quem e quando criou. Histórico: as colunas dele. Ligação: só as pontas. | §1 do conceitual; o que nunca muda não precisa de "alterado". |
| L-06 | Edições que se cruzam | Cada registro tem `versao_registro`. Quem grava diz qual versão leu. Se o registro mudou nesse meio-tempo, a gravação não passa por cima: a tela avisa "isto mudou enquanto você editava", mostra as duas versões e você escolhe qual fica, sem perder o que digitou. Pelo MCP, o Claude recebe o mesmo aviso e relê antes de refazer. Nas tarefas isso não acontece, porque o processo define quem faz cada uma (você ou o Claude; o padrão vem do Modelo e você pode mudar). Sobram casos raros: você no celular e no computador ao mesmo tempo, o sistema recalculando um prazo, o Claude aplicando uma sugestão que você aprovou. É o mesmo mecanismo que torna segura a reserva da fila do Claude. | Sem isso, a última gravação apaga a outra sem avisar. O D1 não tem transação interativa (BM-07). |
| L-07 | Exclusão lógica | Toda tabela de registro tem `excluido_em`. Os únicos valem só entre os não excluídos. Toda consulta filtra os excluídos. | §11: nada se apaga. |
| L-08 | Excluir algo com coisas ligadas | Excluir nunca apaga de verdade (L-07); a questão é o que acontece com o que está ligado. O banco nunca exclui em cascata. Se houver coisas ligadas ainda ativas, a exclusão é bloqueada com um aviso do que falta (ex.: "Clínica X tem 1 contrato vigente e 1 processo em andamento. Finalize-os antes."). As partes que compõem o registro (itens, parcelas, etapas, itens de validação…) saem juntas no mesmo lote, cada uma com o seu histórico (ex.: excluir uma proposta em rascunho leva os itens e as parcelas dela). | Excluir em cascata levaria contratos, processos e tarefas junto com o cliente. |
| L-09 | "Um ou outro" | Regra da própria tabela (CHECK), como testado no protótipo. | Achado A-8. |
| L-10 | Agendamento em colunas | No processo aplicado, âncora, origem da âncora, direção, tipo de prazo e data da âncora são colunas. O padrão do molde continua em JSON, porque não é consultado. | Achado A-4: o tipo de prazo ordena a fila e os atrasos. |
| L-11 | "De onde veio" em colunas | O processo aplicado guarda a origem (manual, rotina, gatilho, efeito de tarefa, sugestão) e aponta para o gatilho, o evento, a tarefa ou o registro que o originou. | Consultável e com regras (R02). |
| L-12 | Ocorrência | Tabela própria, com rotina + período único. | Funcionou no protótipo e garante R01. |
| L-13 | JSON ou tabela | JSON quando o dado é lido e gravado inteiro junto com o dono e nunca filtrado sozinho (snapshot, passos, parâmetros, resultado, métricas, campos extras). Tabela quando é filtrado, contado ou apontado: sequência das versões (para consulta), Skills, ferramentas, fontes, entregáveis esperados pela medição e etiquetas do contato. | §6 do conceitual. |
| L-14 | Registros que apontam para qualquer tabela | Par `entidade` + `entidade_id` (histórico, eventos, notificações, item da sugestão, credencial, registro de origem). Sem chave estrangeira; o núcleo confere. | Nome igual ao da especificação §11. |
| L-15 | Listas fechadas e abertas | Estados e tipos são listas fechadas, no código. Etiquetas, motivos de extra, redes e origens do lead são listas abertas, nas Configurações. | D-025: o que varia com a operação não fica no código. |
| L-16 | Dispensa com motivo | Processo aplicado e tarefa têm `motivo_dispensa`, obrigatório quando dispensados. | A D-037 exige motivo; a coluna faltava e entrou também no conceitual. |
| L-17 | Índices | Toda chave estrangeira tem índice, mais os índices compostos das consultas-chave (§7). | Leituras pagas por linha no D1. |
| L-18 | Segredos | Só o resumo (hash) do token. O token é aleatório, nunca UUIDv7. | BM-06. |
| L-19 | Estados da sugestão | `pendente`, `aprovado`, `parcialmente_aprovado`, `rejeitado`, como na especificação §6. O esquema conceitual e o protótipo usavam o feminino. | Compatibilização. |
| L-20 | Recorrência de compromisso | Regra RRULE (RFC 5545), a mesma do Google Agenda. A das rotinas continua em JSON próprio. | Sincronizar com o Google Agenda sem tradução. |
| L-21 | Momento dos eventos | Em eventos do sistema, aberturas de proposta e resultados de teste, o momento é o `criado_em`. | Não guardar a mesma data duas vezes. |
| L-22 | Valor do item comercial | `valor` é o total da linha; a quantidade é informativa. | É como a proposta mostra os valores. |
| L-23 | Ligação entre processos | Tabela própria (`ligacao_processo`): A, B, tipo (TI, II, TT, IT), folga em dias (padrão 0), origem e quando a condição se cumpriu. A diferente de B (CHECK); uma por par e tipo. Sem ciclo e camada rasa são regras do núcleo. O processo criado por ligação aponta para ela (`ligacao_origem_id`), e a âncora pode vir dela (`origem_ancora = ligacao`). | D-049. É filtrada e apontada (L-13): "o que segura este processo" e "o que está pronto para começar". |
| L-24 | Camada rasa | Coluna `nivel` no processo aplicado (0 = trabalho; +1 quando nasce de efeito ou ligação de outro processo). O máximo fica nas Configurações (`profundidade_max_processos`, padrão 2); o banco só garante que não é negativo. | D-048. O máximo é configuração (D-025), por isso não é CHECK. |
| L-25 | Contexto, modelo e tentativas por tarefa | Na versão do Modelo de Tarefa: `contexto_padrao` (novo ou continua), `modelo_ia` (lista aberta `modelos_ia`) e `tentativas_ia` (padrão 1). Na tarefa em uso, os valores efetivos, mais `tentativas_ia_usadas`. Cada tarefa do Modelo de Processo pode mudar os três (na sequência) e um ajuste também. | D-051 e D-054. |
| L-26 | Ferramenta, modelo e consumo da execução | Na execução: `ferramenta` (`claude_code` ou `codex`, só quando foi o agente), `modelo` (coluna própria, que saiu de dentro de `ferramenta_e_prompt`) e `consumo` (opcional; nenhuma regra depende dele). A sessão virou `sessao_agente`, com a `ferramenta`. Quem escolhe a ferramenta de cada tarefa continua em aberto (Q-090). | D-051 e D-052. Aprovado pelo usuário em 20/12/2026: "eu quero já deixar preparado para usar tanto codex quanto claude code". |
| L-27 | Preparo do ponto | Colunas `preparo` (resumo, opções, recomendação e motivo) e `preparado_em`, sempre juntas (CHECK). "Vencido" é derivado do prazo, sem coluna. O prazo de validação continua opcional. | D-053. |
| L-28 | O núcleo não aponta para as partes específicas | Nenhuma coluna de uma tabela do núcleo aponta para Comercial, Contratos e pagamentos, Social media, Reuniões ou Área do cliente. O lado do pacote do entregável foi para `entregavel_pacote`; o projeto e a rotina do pacote, para `item_comercial` (`projeto_id`, `rotina_id`); a origem da tarefa avulsa, do compromisso, da nota e do link virou tabela e registro (`registro_origem_entidade`, `registro_origem_id`, como na L-14). A ferramenta de IA e os canais de aviso são listas das Configurações (`ferramentas_ia`, `canais_aviso`); os tipos de aviso e os indicadores são catálogo do código, sem regra no banco. | D-058. |

## 4. Listas

**Listas fechadas com nome** (no código):

| Lista | Valores | Para quê |
|---|---|---|
| `Periodicidade` | `semanal`, `quinzenal`, `mensal`, `bimestral`, `trimestral`, `semestral`, `anual` | Período de um pacote ou de uma recorrência |
| `DecisaoAjuste` | `passa`, `perde`, `compensa`, `cobra`, `outra` | O que fazer com uma diferença no fechamento da medição (D-038) |
| `TipoEvento` | `tarefa_pronta`, `ponto_aguardando_validacao`, `ponto_aprovado`, `proposta_aceita`, `pagamento_confirmado`, `entregavel_ganhou_data`, `contrato_perto_do_fim`, `medicao_pronta_para_fechar`, `testes_esgotados`, `processo_iniciado`, `processo_concluido`, `tarefa_falhou`, `registro_criado`, `registro_alterado` | Catálogo de eventos do sistema. Cresce com o código, sem mudar o banco (D-058). Os cinco últimos entraram em 20/12/2026 (D-049, D-054) |
| `TipoLigacao` | `termino_inicio`, `inicio_inicio`, `termino_termino`, `inicio_termino` | Tipo de ligação entre dois processos, como no MS Project: B começa (ou termina) quando A termina (ou começa) (D-049) |
| `OrigemAcao` | `ui`, `mcp`, `cron`, `evento`, `reuniao`, `canal`, `portal` | Por onde a mudança entrou (§11) |
| `Indicador` | `leads_novos`, `propostas_enviadas`, `negociacoes_ganhas`, `negociacoes_perdidas`, `valor_ganho_centavos`, `recebido_centavos`, `em_atraso_centavos`, `entregues`, `entregues_no_prazo`, `extras`, `tarefas_concluidas_voce`, `tarefas_concluidas_agente`, `falhas_agente` | Catálogo do fechamento mensal (D-046). Cada indicador é uma conta registrada no código; um indicador novo não muda o banco (D-058). A definição de cada um está em prototipo_validacao/indicadores.py |
| `RecorteIndicador` | `total`, `funil`, `servico`, `contato` | Por onde um indicador é separado. Cresce com o código, sem mudar o banco (D-058) |

**Listas abertas** (nas Configurações, você edita):

| Lista | Para quê |
|---|---|
| `etiquetas` | Etiquetas de contato (por exemplo, parceiro) — R-77 |
| `motivos_extra` | Motivos de um entregável extra, mais "Outro" com texto livre — D-038 |
| `redes` | Redes sociais das publicações (Instagram no MVP) — D-030 |
| `origens_lead` | De onde veio o lead (indicação, Instagram…) — D-031 |
| `modelos_ia` | Os modelos de IA que uma tarefa pode pedir (mudam com o tempo) — D-051 |
| `ferramentas_ia` | As ferramentas de IA que podem ser o agente (Claude Code, Codex…), cada uma com o seu conector; a escolhida é a ferramenta preferida — D-057, D-058 |
| `canais_aviso` | Os canais que recebem os avisos (Telegram, e-mail, WhatsApp, outro sistema por API), cada um ligado ou desligado — D-058 |

## 5. Esquemas JSON

Aqui fica o que cada um guarda. O formato exato de cada um está nos contratos (fase 2): `CONTRATOS.md` §5 e §5b.

| Esquema | O que guarda |
|---|---|
| `Registro` | O registro inteiro, coluna por coluna (antes e depois no histórico) |
| `Diferenca` | Só as colunas que mudaram: {coluna: [antes, depois]} |
| `CanaisAviso` | Os canais de aviso de uma regra, da lista canais_aviso; vazio = todos os ligados (D-058) |
| `DadosEvento` | O mínimo para quem ouve o evento (ids e datas), sem dados pessoais |
| `EscopoCredencial` | O que a credencial pode fazer (ferramentas, cliente, proposta) |
| `ValorConfiguracao` | O valor de uma configuração, no tipo declarado por ela |
| `OpcoesCampo` | As opções de um campo personalizado do tipo lista |
| `CamposExtra` | Os valores dos campos personalizados: {chave: valor} |
| `OperacaoSugerida` | Uma operação do catálogo da API e do MCP, com os dados: {op, dados}. É a entrada por JSON (P14) |
| `ParametrosLembrete` | Antecedência, horário, dias e a que tipo de registro a regra se aplica |
| `CondicoesComerciais` | Itens e parcelas que o modelo de condições preenche |
| `ConteudoPagina` | Os blocos de uma página da Área do cliente |
| `PerguntasFormulario` | As perguntas: chave, texto, tipo e se é obrigatória |
| `RespostasFormulario` | As respostas: {chave: valor} |
| `ResultadoMedicao` | Previsto × entregue × extras, por tipo de entregável |
| `ArvorePastas` | A árvore de pastas, com marcadores como {cliente} e {projeto} |
| `EntradasTarefa` | As entradas da tarefa: chave, tipo de valor, obrigatória e, se faltar, o que a produz (MODELO_PROCESSOS §1) |
| `SaidasTarefa` | As saídas da tarefa: chave e tipo de valor |
| `PassosTarefa` | Os passos: ferramenta, instruções para pessoa e para IA, o que produz |
| `Criterios` | Os critérios de qualidade, em texto |
| `EfeitosTarefa` | Operações do catálogo que a tarefa faz ao concluir (ou depois do ponto): criar a proposta, aplicar processo… (D-024) |
| `ParametrosProcesso` | Os parâmetros do processo: chave, tipo, obrigatório |
| `SequenciaProcesso` | Tarefas (com ligações, contexto, modelo de IA e tentativas), pontos de ancoragem e testes dos pontos (MODELO_PROCESSOS §2 e §3b) |
| `AgendamentoPadrao` | Âncora, origem da âncora, direção e tipo de prazo padrão (D-033) |
| `CaminhosFonte` | Os caminhos que uma fonte de dados sabe resolver |
| `FiltroGatilho` | Condições sobre os dados do evento |
| `PreenchimentoGatilho` | Como preencher dono, projeto, parâmetros e âncora do processo aplicado |
| `SnapshotProcesso` | A cópia congelada da sequência da versão, no momento da aplicação |
| `ValoresParametros` | Os valores dos parâmetros: {chave: valor} |
| `ValorAjuste` | O novo valor que o ajuste aplica (prazo, modo, testes, contexto, modelo de IA, tentativas, ligação…) |
| `ValoresEntradas` | As entradas já resolvidas: {chave: valor} |
| `ValoresSaidas` | As saídas produzidas: {chave: valor} |
| `EntradaFaltando` | A entrada que falta e o processo ou cadastro que a produz (D-018) |
| `ListaApelidos` | Lista de apelidos de tarefas do processo (t1, t2…) |
| `AcompanhamentoTestes` | Por hook: tentativas usadas, se passou, última falha (D-042) |
| `FerramentaPrompt` | A ferramenta do passo e o prompt usados na execução. A ferramenta de IA e o modelo ficam em colunas próprias (D-051) |
| `ProcessosLigados` | Os processos que nascem ligados a este: o Modelo de Processo, o tipo de ligação, a folga em dias e os parâmetros (D-049) |
| `ContextoTarefa` | O contexto efetivo da tarefa: novo ou continua, e as tarefas anteriores incluídas (D-051) |
| `PreparoPonto` | O preparo do ponto pelo agente: resumo, opções (rótulo e efeito), recomendação e motivo (D-053) |
| `ConsumoExecucao` | O consumo que a ferramenta informou: tokens de entrada e de saída, ou a unidade dela. Opcional; nenhuma regra depende dele (D-051) |
| `RegraRecorrencia` | A regra da rotina: frequência, dias, até quando (D-017) |
| `Lembretes` | Antecedências dos lembretes do compromisso |
| `Participantes` | Nomes e e-mails dos participantes |
| `ParametrosAlternancia` | Os parâmetros da regra de alternância |
| `MetricasPublicacao` | As métricas configuradas (curtidas, comentários, salvos…) |
| `Briefing` | O briefing usado na reunião, como foi mostrado |

## 6. Tabelas, bloco por bloco

Colunas padrão em letra menor. "Obrigatória" vazia = pode ficar vazia.

### 6.1 Fundação

#### `ator` — Ator

Quem faz alguma coisa no sistema: você, o agente, o próprio sistema ou um cliente na Área do cliente.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `tipo` | um de: `pessoa`, `agente`, `sistema`, `cliente_externo` | sim |  | Que tipo de ator é; agente = o agente de IA, Claude Code ou Codex (até a 1.65, claude; Q-091) |
| `nome` | texto | sim |  | Nome exibido |
| `email` | texto |  |  | E-mail (pessoa e cliente externo) |
| `contato_id` | → `contato` |  |  | Só no cliente externo: o cliente que ele representa |
| `ativo` | booleano | sim | true | Desativado, não acessa mais nada |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- cliente externo aponta para o cliente, e só ele: `(tipo = 'cliente_externo') = (contato_id IS NOT NULL)`

**Únicos (entre os não excluídos):**
- (contato_id) quando contato_id IS NOT NULL: um acesso por cliente (D-034)
- (email) quando email IS NOT NULL: o e-mail identifica a pessoa

#### `credencial_acesso` — Credencial de acesso

Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `ator_id` | → `ator` |  |  | Dono da credencial; vazio no link de proposta de um lead (A-3) |
| `tipo` | um de: `token_mcp`, `token_canal`, `login_cliente`, `link_proposta` | sim |  | Para que serve |
| `segredo_hash` | hash | sim |  | Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez |
| `escopo` | json `EscopoCredencial` |  |  | O que a credencial pode fazer |
| `alvo_entidade` | entidade |  |  | No link de proposta: que tipo de registro ele abre |
| `alvo_id` | id |  |  | No link de proposta: qual registro ele abre |
| `validade` | data_hora |  |  | Depois disso, não vale mais |
| `revogada_em` | data_hora |  |  | Revogada à mão |
| `ultimo_uso_em` | data_hora |  |  | Último uso |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- link de proposta aponta para a proposta: `tipo <> 'link_proposta' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)`
- os outros tipos têm dono: `tipo = 'link_proposta' OR ator_id IS NOT NULL`

**Únicos (entre os não excluídos):**
- (segredo_hash): um segredo identifica uma credencial

#### `evento_historico` — Evento de histórico

O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote.

*Tipo:* o próprio histórico.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `momento` | data_hora | sim |  | Quando a mudança aconteceu |
| `ator_id` | → `ator` | sim |  | Quem fez |
| `origem` | lista `OrigemAcao` | sim |  | Por onde entrou |
| `entidade` | entidade | sim |  | Em que tabela |
| `entidade_id` | id | sim |  | Em que registro |
| `acao` | um de: `criar`, `alterar`, `excluir` | sim |  | O que aconteceu |
| `antes` | json `Registro` |  |  | O registro antes (vazio na criação) |
| `depois` | json `Registro` |  |  | O registro depois (vazio na exclusão) |
| `diferenca` | json `Diferenca` |  |  | Só o que mudou |
| `sugestao_id` | → `sugestao` |  |  | A sugestão que originou a mudança (numa reunião, a da ata; até a 1.72 havia também a reunião) |
| `execucao_id` | → `execucao` |  |  | A execução de tarefa que a fez |
| `correlacao` | texto |  |  | Agrupa os eventos de uma mesma operação (um lote) |

**Índices das consultas-chave:**
- (entidade, entidade_id, momento): linha do tempo de um registro (P11, P14)
- (momento): o que mudou desde… (P12, briefing)
- (correlacao): todos os eventos de uma operação

#### `evento_sistema` — Evento do sistema

Um fato de negócio que outras partes precisam ouvir (o agente, gatilhos, lembretes). Numerados em ordem: o canal lê "a partir do nº X".

*Tipo:* só de inclusão.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `ordem` | inteiro | sim |  | Número crescente, sem buracos: o cursor de quem lê |
| `tipo` | catálogo do código `TipoEvento` (sem regra no banco) | sim |  | Que fato aconteceu |
| `entidade` | entidade | sim |  | Em que tabela |
| `entidade_id` | id | sim |  | Em que registro |
| `dados` | json `DadosEvento` |  |  | O mínimo para quem ouve |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |

**Únicos:**
- (ordem): o cursor do canal (P16)

**Índices das consultas-chave:**
- (tipo, ordem): gatilhos e lembretes que ouvem um tipo

#### `configuracao` — Configuração

Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `grupo` | texto | sim |  | Grupo da tela de Configurações |
| `chave` | texto | sim |  | Identificador da opção |
| `valor` | json `ValorConfiguracao` | sim |  | Valor atual |
| `valor_padrao` | json `ValorConfiguracao` | sim |  | Valor de fábrica |
| `descricao` | texto_longo |  |  | Para que serve |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (grupo, chave): uma opção por chave

#### `definicao_campo_personalizado` — Definição de campo personalizado

Um campo extra criado por você, sem mudar o banco (BM-05).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `aplica_a` | um de: `contato`, `proposta`, `contrato` | sim |  | Em que cadastro o campo aparece |
| `chave` | texto | sim |  | Nome interno do campo |
| `rotulo` | texto | sim |  | Nome exibido |
| `tipo_valor` | um de: `texto`, `texto_longo`, `numero`, `dinheiro`, `data`, `booleano`, `lista`, `link` | sim |  | Tipo do valor |
| `opcoes` | json `OpcoesCampo` |  |  | Só no tipo lista |
| `ordem` | inteiro | sim | 0 | Posição no formulário |
| `obrigatorio` | booleano | sim | false | Exige preenchimento |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- lista tem opções: `tipo_valor <> 'lista' OR opcoes IS NOT NULL`

**Únicos (entre os não excluídos):**
- (aplica_a, chave): uma chave por cadastro

#### `sugestao` — Sugestão

Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do agente, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `autor_id` | → `ator` | sim |  | Quem preparou |
| `origem` | um de: `agente`, `reuniao`, `usuario` | sim |  | De onde veio (até a 1.72, claude) |
| `titulo` | texto | sim |  | Resumo |
| `estado` | um de: `pendente`, `aprovado`, `parcialmente_aprovado`, `rejeitado` | sim | pendente | Situação (§6) |
| `decidida_em` | data_hora |  |  | Quando você decidiu |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- decidida tem data: `estado = 'pendente' OR decidida_em IS NOT NULL`

**Índices das consultas-chave:**
- (estado, criado_em): sugestões pendentes (P17, briefing)

#### `item_sugestao` — Item da sugestão

Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.

*Tipo:* registro comum. *Compõe:* `sugestao` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `sugestao_id` | → `sugestao` | sim |  | A sugestão |
| `ordem` | inteiro | sim |  | Posição |
| `operacao` | json `OperacaoSugerida` | sim |  | A operação e os dados |
| `estado` | um de: `pendente`, `aprovado`, `editado`, `rejeitado`, `aplicado` | sim | pendente | Situação do item |
| `registro_resultante_entidade` | entidade |  |  | Depois de aplicado: em que tabela |
| `registro_resultante_id` | id |  |  | Depois de aplicado: qual registro |
| `decidido_em` | data_hora |  |  | Quando você decidiu |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- aplicado diz o registro: `estado <> 'aplicado' OR registro_resultante_id IS NOT NULL`

**Únicos (entre os não excluídos):**
- (sugestao_id, ordem): ordem dentro da sugestão

**Índices das consultas-chave:**
- (estado, sugestao_id): itens que esperam você (P17)

#### `regra_lembrete` — Regra de lembrete

Uma regra fixa de aviso, avaliada pelo Cron (§10).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome exibido |
| `tipo` | um de: `antes_do_prazo`, `antes_do_compromisso`, `horario_fixo`, `atraso`, `prazo_em_risco`, `evento`, `sem_atividade`, `pontos_em_aberto` | sim |  | Como dispara. Lista semanal = horário fixo com dia; ponto aguardando = evento; follow-up = dias sem atividade; pontos em aberto = todos, nos horários da varredura, os vencidos primeiro (D-053) |
| `parametros` | json `ParametrosLembrete` | sim |  | Antecedência, horário, a que se aplica |
| `canais` | json `CanaisAviso` |  |  | Só estes canais; vazio = todos os canais ligados (D-058) |
| `ativa` | booleano | sim | true | Desligada, não avisa |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

#### `notificacao` — Notificação

Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `regra_id` | → `regra_lembrete` | sim |  | A regra que gerou |
| `entidade` | entidade |  |  | Sobre que tabela; vazio em avisos gerais, como a agenda do dia |
| `entidade_id` | id |  |  | Sobre que registro |
| `canal` | lista das Configurações `canais_aviso` | sim |  | Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia (D-058) |
| `chave_unica` | texto | sim |  | Regra + registro + ocasião + canal: não repete |
| `resumo` | texto | sim |  | O texto do aviso |
| `enviada_em` | data_hora |  |  | Quando saiu |
| `situacao_envio` | um de: `pendente`, `enviada`, `falhou` | sim | pendente | Resultado do envio |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- enviada tem data: `situacao_envio <> 'enviada' OR enviada_em IS NOT NULL`

**Únicos (entre os não excluídos):**
- (chave_unica): não repetir aviso

#### `indicador_mensal` — Indicador do mês

Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `periodo` | periodo | sim |  | O mês (AAAA-MM) |
| `indicador` | catálogo do código `Indicador` (sem regra no banco) | sim |  | Qual número. Os de dinheiro terminam em _centavos |
| `recorte` | catálogo do código `RecorteIndicador` (sem regra no banco) | sim | total | O número do mês inteiro, ou de um funil, de um serviço ou de um cliente |
| `recorte_id` | id |  |  | O funil, o serviço ou o cliente; vazio no total |
| `rotulo` | texto |  |  | Nome do recorte no dia do fechamento (ex.: Clínica Y), para a tabela se ler sozinha, inclusive numa ferramenta externa |
| `valor` | inteiro | sim |  | Quantidade, ou centavos nos indicadores de dinheiro |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- total não tem recorte: `(recorte = 'total') = (recorte_id IS NULL)`

**Únicos (entre os não excluídos):**
- (periodo, indicador) quando recorte = 'total': um total por indicador e mês
- (periodo, indicador, recorte, recorte_id) quando recorte <> 'total': um número por recorte, indicador e mês

**Índices das consultas-chave:**
- (indicador, periodo): a série de um indicador nos meses fechados (P04, D-046)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- O fechamento roda na data configurada (padrão: dia 1º), para o mês anterior, num lote só, com o histórico; se o mês já tem números, não faz nada.
- Refazer um mês (ação sua, para um registro feito com atraso): os números antigos são excluídos (exclusão lógica, ficam no histórico) e os novos gravados no mesmo lote.
- Só os indicadores ligados nas Configurações são calculados.

### 6.2 Contatos e marcas

#### `contato` — Contato

O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `tipo` | um de: `interno`, `externo` | sim | externo | Interno é a empresa |
| `situacao` | um de: `lead`, `cliente`, `ex_cliente` |  |  | Vazia no contato interno (A-11) |
| `nome_pessoa` | texto |  |  | Nome da pessoa |
| `empresa` | texto |  |  | Nome da empresa |
| `instagram` | texto |  |  | Perfil |
| `telefone` | texto |  |  | Telefone |
| `email` | texto |  |  | E-mail |
| `origem_lead` | lista das Configurações `origens_lead` |  |  | De onde veio |
| `observacoes` | texto_longo |  |  | Observações |
| `ficha` | texto_longo |  |  | Ficha do cliente em texto (P-5): fonte de dados dos processos |
| `campos_extra` | json `CamposExtra` | sim | {} | Campos personalizados |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- só o externo tem situação: `(tipo = 'interno') = (situacao IS NULL)`
- um identificador qualquer (D-031): `COALESCE(nome_pessoa, empresa, instagram, telefone, email) IS NOT NULL`

**Únicos (entre os não excluídos):**
- (tipo) quando tipo = 'interno': existe uma única empresa (R06)

**Índices das consultas-chave:**
- (situacao): listas de leads e clientes
- (tipo, criado_em): contatos novos no mês (indicadores, D-046)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Vira ex-cliente quando o último contrato ativo é finalizado (D-043).

#### `contato_etiqueta` — tabela de ligação

As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta.

*Tipo:* ligação de muitos para muitos. *Compõe:* `contato` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| `contato_id` | → `contato` | sim |  | O contato |
| `etiqueta` | lista das Configurações `etiquetas` | sim |  | A etiqueta |

**Únicos:**
- (contato_id, etiqueta): chave da ligação

**Índices das consultas-chave:**
- (etiqueta): todos os parceiros, por exemplo

#### `marca` — Marca

A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `contato_id` | → `contato` | sim |  | De quem é |
| `nome` | texto | sim |  | Nome da marca |
| `posicionamento` | texto_longo |  |  | Posicionamento |
| `mensagem` | texto_longo |  |  | Mensagem principal |
| `tom_de_voz` | texto_longo |  |  | Tom de voz: fonte de dados dos processos |
| `identidade_visual_texto` | texto_longo |  |  | Identidade visual descrita em texto |
| `identidade_visual_link` | url |  |  | Pasta da identidade visual |
| `guia_de_marca_link` | url |  |  | Guia de marca |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (contato_id, nome): nomes de marca não se repetem no mesmo contato

### 6.3 Biblioteca: os moldes

#### `servico` — Serviço

O catálogo do que a empresa faz. A página da proposta de cada serviço fica no modelo de página (D-058).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto_longo |  |  | Descrição |
| `modelo_processo_id` | → `modelo_processo` |  |  | Processo padrão do serviço |
| `ativo` | booleano | sim | true | Fora do catálogo quando desativado |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

### 6.4 Comercial

#### `funil` — Funil

Um quadro de negociações (Vendas, Parcerias).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `ordem` | inteiro | sim | 0 | Posição entre os funis |
| `ativo` | booleano | sim | true | Desativado, sai da tela |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `etapa_funil` — Etapa do funil

Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062).

*Tipo:* registro comum. *Compõe:* `funil` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `funil_id` | → `funil` | sim |  | O funil |
| `nome` | texto | sim |  | Nome da coluna |
| `ordem` | inteiro | sim |  | Posição no quadro |
| `probabilidade` | percentual |  |  | Chance de fechar, para previsão |
| `dias_ate_parado` | inteiro |  |  | Sem atividade por tantos dias, o cartão fica destacado |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- probabilidade de 0 a 100: `probabilidade IS NULL OR probabilidade BETWEEN 0 AND 100`

**Únicos (entre os não excluídos):**
- (funil_id, nome): nomes únicos no funil

#### `oportunidade` — Oportunidade

Uma negociação com um contato, num funil.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `contato_id` | → `contato` | sim |  | Com quem |
| `funil_id` | → `funil` | sim |  | Em que funil |
| `etapa_id` | → `etapa_funil` |  |  | Em que coluna; só enquanto aberta |
| `titulo` | texto | sim |  | Resumo |
| `valor_estimado` | dinheiro |  |  | Valor esperado |
| `situacao` | um de: `aberta`, `ganha`, `perdida` | sim | aberta | Ganha e perdida saem do quadro |
| `motivo_perda` | texto_longo |  |  | Por que perdeu |
| `fechada_em` | data_hora |  |  | Quando ganhou ou perdeu |
| `ultima_atividade_em` | data_hora |  |  | Para destacar cartões parados |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- aberta está numa etapa; fechada, não: `(situacao = 'aberta') = (etapa_id IS NOT NULL)`
- fechada tem data: `situacao = 'aberta' OR fechada_em IS NOT NULL`
- perdida tem motivo: `situacao <> 'perdida' OR motivo_perda IS NOT NULL`

**Índices das consultas-chave:**
- (funil_id, situacao, etapa_id): o quadro do funil (P04)
- (situacao, fechada_em): fechadas num período: taxa de fechamento recente (P04, etapa 3)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- A etapa pertence ao mesmo funil da oportunidade.

#### `proposta` — Proposta

O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `oportunidade_id` | → `oportunidade` | sim |  | A negociação |
| `versao` | inteiro | sim | 1 | Número da versão |
| `estado` | um de: `rascunho`, `enviada`, `aceita`, `recusada`, `substituida` | sim | rascunho | Situação |
| `nome_exibido` | texto |  |  | Como o cliente aparece na página |
| `titulo` | texto | sim |  | Título |
| `subtitulo` | texto |  |  | Subtítulo |
| `escopo` | texto_longo |  |  | O que está incluso |
| `prazo_entrega` | texto |  |  | Prazo, em texto livre |
| `mostrar_valores_por_item` | booleano | sim | true | Mostra ou esconde a decomposição |
| `pagina_id` | → `modelo_pagina` |  |  | Modelo da página |
| `condicoes_id` | → `modelo_condicoes_comerciais` |  |  | Condições aplicadas |
| `enviada_em` | data_hora |  |  | Quando foi enviada |
| `aceita_em` | data_hora |  |  | Quando foi aceita |
| `aceita_como` | texto |  |  | Como quem aceitou se identificou |
| `validade` | data |  |  | Até quando vale |
| `campos_extra` | json `CamposExtra` | sim | {} | Campos personalizados |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- aceita tem data: `estado <> 'aceita' OR aceita_em IS NOT NULL`
- enviada tem data: `estado = 'rascunho' OR enviada_em IS NOT NULL`

**Únicos (entre os não excluídos):**
- (oportunidade_id, versao): versões numeradas
- (oportunidade_id) quando estado = 'aceita': só uma proposta aceita por oportunidade (R05)

**Índices das consultas-chave:**
- (enviada_em): propostas enviadas no mês (indicadores, D-046)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Só a última versão enviada pode ser aceita (P-4).

#### `item_comercial` — Item comercial

Uma linha de valor de uma proposta ou de um contrato.

*Tipo:* registro comum. *Compõe:* `proposta`, `contrato` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `proposta_id` | → `proposta` |  |  | Ou da proposta… |
| `contrato_id` | → `contrato` |  |  | …ou do contrato |
| `ordem` | inteiro | sim |  | Posição |
| `servico_id` | → `servico` |  |  | Serviço do catálogo |
| `descricao` | texto | sim |  | O que é |
| `quantidade` | decimal | sim | 1 | Quantidade (informativa) |
| `valor` | dinheiro | sim |  | Valor total da linha |
| `periodicidade` | lista `Periodicidade` |  |  | Só informativa, por exemplo "por mês" (Q-078) |
| `projeto_id` | → `projeto` |  |  | O projeto que este item do contrato originou (A-1; até a 1.72, no projeto) |
| `rotina_id` | → `rotina` |  |  | A rotina que cria os previstos do pacote no período (D-038; até a 1.72, na rotina) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- exatamente um entre proposta e contrato (A-8): `(proposta_id IS NULL) <> (contrato_id IS NULL)`

**Índices das consultas-chave:**
- (proposta_id, ordem): itens da proposta
- (contrato_id, ordem): itens do contrato

#### `parcela` — Parcela

Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043).

*Tipo:* registro comum. *Compõe:* `proposta`, `contrato` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `proposta_id` | → `proposta` |  |  | Ou da proposta… |
| `contrato_id` | → `contrato` |  |  | …ou do contrato |
| `ordem` | inteiro | sim |  | Posição |
| `descricao` | texto | sim |  | Qual parcela (mensalidade de março, entrada…) |
| `valor` | dinheiro | sim |  | Valor |
| `prazo` | data |  |  | Vencimento; vazio enquanto espera a medição |
| `paga` | booleano | sim | false | Foi paga |
| `paga_em` | data |  |  | Quando foi paga |
| `medicao_id` | → `medicao` |  |  | A medição de entrega depois da qual vence |
| `ajuste_origem_id` | → `ajuste_medicao` |  |  | O extra cobrado no fechamento que a originou (Q-079) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- exatamente um entre proposta e contrato (A-8): `(proposta_id IS NULL) <> (contrato_id IS NULL)`
- paga tem a data do pagamento: `NOT paga OR paga_em IS NOT NULL`
- medição e ajuste só em parcela de contrato: `contrato_id IS NOT NULL OR (medicao_id IS NULL AND ajuste_origem_id IS NULL)`

**Únicos (entre os não excluídos):**
- (ajuste_origem_id) quando ajuste_origem_id IS NOT NULL: um extra cobrado vira uma parcela

**Índices das consultas-chave:**
- (contrato_id, ordem): parcelas do contrato
- (paga, prazo) só onde contrato_id IS NOT NULL: a receber e vencidas (P23, P24, P26); só as do contrato: as da proposta nunca são cobradas e se acumulam (etapa 3)
- (paga, paga_em) só onde contrato_id IS NOT NULL: o que foi pago num período (P23, etapa 3)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Ao fechar a medição, o prazo da parcela passa a ser a data do fechamento; você pode mudar (Q-084).

#### `abertura_proposta` — Abertura da proposta

Cada vez que o cliente abre a proposta (registrada pela Área do cliente).

*Tipo:* só de inclusão.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `proposta_id` | → `proposta` | sim |  | A proposta |
| `dispositivo` | texto |  |  | Celular, computador… |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |

**Índices das consultas-chave:**
- (proposta_id, criado_em): aberturas de uma proposta

#### `modelo_condicoes_comerciais` — Modelo de condições comerciais

Atalho que você aplica para preencher itens e parcelas.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome ("Social media contínuo", "50/50") |
| `conteudo` | json `CondicoesComerciais` | sim |  | Itens e parcelas |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `modelo_pagina` — Modelo de página

O padrão das páginas que o cliente vê na Área do cliente.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `tipo` | um de: `envelope`, `proposta`, `onboarding` | sim |  | Que página |
| `servico_id` | → `servico` |  |  | Variação por serviço; vazio = geral |
| `nome` | texto | sim |  | Nome |
| `conteudo` | json `ConteudoPagina` | sim |  | Os blocos |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

#### `formulario` — Formulário

Um formulário de perguntas, como o briefing.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `servico_id` | → `servico` |  |  | Serviço a que se aplica |
| `perguntas` | json `PerguntasFormulario` | sim |  | As perguntas |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `resposta_formulario` — Resposta de formulário

As respostas de um contato a um formulário: fonte de dados dos processos.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `formulario_id` | → `formulario` | sim |  | O formulário |
| `contato_id` | → `contato` | sim |  | Quem respondeu (o cliente) |
| `projeto_id` | → `projeto` |  |  | O projeto, se houver |
| `respostas` | json `RespostasFormulario` | sim |  | As respostas |
| `preenchida_por` | um de: `cliente`, `usuario` | sim |  | Quem digitou |
| `enviada_em` | data_hora |  |  | Quando foi enviada |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Índices das consultas-chave:**
- (contato_id, formulario_id): o briefing de um cliente

### 6.5 Contratos e pagamentos

#### `contrato` — Contrato

O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `contato_id` | → `contato` | sim |  | Com quem |
| `proposta_origem_id` | → `proposta` |  |  | A proposta aceita que o originou |
| `titulo` | texto | sim |  | Título |
| `estado` | um de: `rascunho`, `vigente`, `pausado`, `finalizado`, `cancelado` | sim | rascunho | Situação (D-041, D-043) |
| `inicio` | data |  |  | Início da vigência |
| `fim` | data |  |  | Fim da vigência; o sistema avisa antes |
| `assinatura_exigida` | booleano | sim | false | Vem da configuração |
| `assinado_em` | data_hora |  |  | Quando foi assinado |
| `documento_link` | url |  |  | O documento |
| `visivel_ao_cliente` | booleano | sim | false | Aparece na Área do cliente |
| `campos_extra` | json `CamposExtra` | sim | {} | Campos personalizados |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- fim depois do início: `fim IS NULL OR inicio IS NULL OR fim >= inicio`
- vigente tem início: `estado IN ('rascunho', 'cancelado') OR inicio IS NOT NULL`

**Únicos (entre os não excluídos):**
- (proposta_origem_id) quando proposta_origem_id IS NOT NULL: uma proposta gera um contrato

**Índices das consultas-chave:**
- (contato_id, estado): contratos de um cliente
- (estado, fim): contratos perto do fim (P25)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Pausado: a rotina do pacote não cria os previstos; as parcelas ficam como estão (D-043).
- Para ficar vigente, toda parcela do contrato tem prazo ou aponta para uma medição de entrega (no rascunho, ainda pode faltar).

#### `previsao_entregaveis` — Previsão de entregáveis

O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038).

*Tipo:* registro comum. *Compõe:* `item_comercial` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `item_comercial_id` | → `item_comercial` | sim |  | O item do contrato |
| `tipo_entregavel_id` | → `tipo_entregavel` |  |  | Tipo; opcional |
| `descricao` | texto |  |  | Descrição |
| `quantidade` | inteiro | sim |  | Quantos |
| `por_periodo` | lista `Periodicidade` |  |  | Vazio = entrega única |
| `prazo` | data |  |  | Na entrega única |
| `preferencia_saldo` | lista `DecisaoAjuste` |  |  | Só pré-preenche o fechamento |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- quantidade positiva: `quantidade > 0`

#### `medicao` — Medição

Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `item_comercial_id` | → `item_comercial` | sim |  | O item medido |
| `tipo` | um de: `periodo`, `entrega` | sim |  | Que medição |
| `periodo` | periodo |  |  | No tipo período: qual |
| `quando` | um de: `data`, `apos_entrega` |  |  | No tipo entrega: numa data ou depois das entregas |
| `data_prevista` | data |  |  | Quando acontece (quando = data) |
| `situacao` | um de: `aberta`, `fechada` | sim | aberta | Situação |
| `resultado` | json `ResultadoMedicao` |  |  | Previsto × entregue × extras |
| `fechada_em` | data_hora |  |  | Quando você fechou |
| `fechada_por_id` | → `ator` |  |  | Quem fechou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- período só e sempre no tipo período: `(tipo = 'periodo') = (periodo IS NOT NULL)`
- a medição de entrega diz quando: `(tipo = 'entrega') = (quando IS NOT NULL)`
- medição em data tem a data: `quando IS NULL OR quando <> 'data' OR data_prevista IS NOT NULL`
- fechada diz quando e quem: `situacao = 'aberta' OR (fechada_em IS NOT NULL AND fechada_por_id IS NOT NULL)`

**Únicos (entre os não excluídos):**
- (item_comercial_id, periodo) quando tipo = 'periodo': um fechamento por período (R17)

**Índices das consultas-chave:**
- (situacao, data_prevista): medições a fechar

#### `medicao_entregavel` — tabela de ligação

Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084.

*Tipo:* ligação de muitos para muitos. *Compõe:* `medicao` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| `medicao_id` | → `medicao` | sim |  | A medição |
| `entregavel_id` | → `entregavel` | sim |  | O entregável esperado |

**Únicos:**
- (medicao_id, entregavel_id): chave da ligação

**Índices das consultas-chave:**
- (entregavel_id): ao entregar, achar as medições que esperavam

#### `ajuste_medicao` — Ajuste da medição

Cada decisão sua no fechamento sobre uma diferença.

*Tipo:* registro comum. *Compõe:* `medicao` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `medicao_id` | → `medicao` | sim |  | A medição |
| `tipo_entregavel_id` | → `tipo_entregavel` |  |  | De que tipo é a diferença |
| `quantidade` | inteiro | sim |  | Quanto (+ sobra, − falta) |
| `decisao` | lista `DecisaoAjuste` | sim |  | O que fazer |
| `justificativa` | texto_longo |  |  | Por quê |
| `periodo_destino` | periodo |  |  | Para onde vai, se passa adiante |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- passa adiante diz para onde: `decisao <> 'passa' OR periodo_destino IS NOT NULL`

#### `entregavel_pacote` — Entregável do pacote

O complemento de contrato de um entregável: o pacote, o período e se conta ou é extra. O entregável não sabe que ele existe, como na publicação (D-038, D-058).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `entregavel_id` | → `entregavel` | sim |  | O entregável |
| `item_comercial_id` | → `item_comercial` | sim |  | O pacote ou a entrega única |
| `periodo` | periodo |  |  | O período do pacote |
| `relacao_pacote` | um de: `do_pacote`, `extra` |  |  | Conta no pacote ou é extra |
| `motivo_extra` | lista das Configurações `motivos_extra` |  |  | Por que é extra |
| `ajuste_origem_id` | → `ajuste_medicao` |  |  | Saldo passado adiante que o trouxe |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- extra tem motivo (R15): `relacao_pacote IS NULL OR relacao_pacote <> 'extra' OR motivo_extra IS NOT NULL`

**Únicos (entre os não excluídos):**
- (entregavel_id): um complemento por entregável

**Índices das consultas-chave:**
- (item_comercial_id, periodo): o pacote no período (P08, P22)

#### `modelo_estrutura_pastas` — Modelo de estrutura de pastas

A árvore padrão de pastas que o sistema cria no serviço de arquivos ligado (hoje, o Google Drive, D-058).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `arvore` | json `ArvorePastas` | sim |  | As pastas |
| `quando_criar` | catálogo do código `TipoEvento` (sem regra no banco) |  |  | O evento que cria as pastas (por exemplo, pagamento confirmado) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

### 6.6 Projetos e entregáveis

#### `projeto` — Projeto

Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `contato_id` | → `contato` | sim |  | O dono |
| `servico_id` | → `servico` |  |  | O serviço |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto_longo |  |  | Descrição |
| `estado` | um de: `planejado`, `em_andamento`, `pausado`, `finalizado` | sim | planejado | Situação |
| `inicio_previsto` | data |  |  | Início previsto |
| `fim_previsto` | data |  |  | Fim previsto |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Índices das consultas-chave:**
- (contato_id, estado): projetos de um cliente (P14)

#### `link` — Link

Pasta, arquivo de design, documento e outros links, do contato ou do projeto. O serviço de arquivos (hoje, o Google Drive) fica só no conector (D-058).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `contato_id` | → `contato` |  |  | Ou do contato… |
| `projeto_id` | → `projeto` |  |  | …ou do projeto |
| `tipo` | um de: `pasta`, `design`, `documento`, `outro` | sim |  | Que link (até a 1.72, pasta_drive e figma) |
| `titulo` | texto | sim |  | Título |
| `descricao` | texto |  |  | Descrição |
| `endereco` | url | sim |  | O link |
| `id_externo` | texto |  |  | Id do arquivo ou da pasta no serviço de arquivos (até a 1.72, id_drive) |
| `principal` | booleano | sim | false | O link principal do tipo |
| `registro_origem_entidade` | entidade |  |  | O registro que o criou: tabela (por exemplo, um modelo de pastas) |
| `registro_origem_id` | id |  |  | O registro que o criou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- exatamente um entre contato e projeto (A-8): `(contato_id IS NULL) <> (projeto_id IS NULL)`
- origem com tabela e registro juntos: `(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`

#### `nota` — Nota

Anotação ou aprendizado, com um único dono.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `contato_id` | → `contato` |  |  | Dono: um contato… |
| `projeto_id` | → `projeto` |  |  | …um projeto… |
| `modelo_processo_id` | → `modelo_processo` |  |  | …um Modelo de Processo… |
| `processo_id` | → `processo_aplicado` |  |  | …ou um processo aplicado |
| `tipo` | um de: `anotacao`, `aprendizado` | sim | anotacao | Aprendizado vira base de conhecimento |
| `texto` | texto_longo | sim |  | O conteúdo |
| `registro_origem_entidade` | entidade |  |  | De onde saiu: tabela (por exemplo, uma reunião) |
| `registro_origem_id` | id |  |  | De onde saiu |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- origem com tabela e registro juntos: `(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`
- exatamente um dono (A-8): `(CASE WHEN contato_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN projeto_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN modelo_processo_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN processo_id IS NULL THEN 0 ELSE 1 END) = 1`

#### `entregavel` — Entregável

A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `dono_id` | → `contato` | sim |  | Cliente ou empresa |
| `projeto_id` | → `projeto` |  |  | Projeto, se houver |
| `area_id` | → `area_interna` |  |  | Área, quando o dono é a empresa |
| `marca_id` | → `marca` |  |  | Marca |
| `servico_id` | → `servico` |  |  | Serviço |
| `tipo_entregavel_id` | → `tipo_entregavel` |  |  | Tipo; opcional |
| `titulo` | texto | sim |  | Título |
| `descricao` | texto_longo |  |  | Descrição |
| `situacao` | um de: `previsto`, `em_producao`, `pronto`, `entregue`, `cancelado` | sim | previsto | Situação |
| `data_prevista` | data |  |  | Vazia e pronto = reserva |
| `entregue_em` | data_hora |  |  | Quando foi entregue |
| `valido_ate` | data |  |  | Opcional: depois disso, a reserva vence |
| `ocorrencia_id` | → `ocorrencia` |  |  | Criado por uma rotina |
| `processo_id` | → `processo_aplicado` |  |  | O processo que o produz |
| `tarefa_id` | → `tarefa` |  |  | A tarefa de que é saída |
| `ponto_id` | → `ponto_ancoragem` |  |  | Onde é aprovado |
| `endereco` | url |  |  | Link do arquivo final |
| `visivel_ao_cliente` | booleano | sim | false | Aparece na Área do cliente |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- entregue tem data: `situacao <> 'entregue' OR entregue_em IS NOT NULL`

**Índices das consultas-chave:**
- (dono_id, data_prevista): tela única filtrada por dono e mês (P19)
- (dono_id, entregue_em): o que foi entregue no mês, por dono (P19, etapa 3)
- (entregue_em): o que foi entregue no mês, de todos (indicadores, D-046)
- (situacao, data_prevista): reserva e entregáveis em aberto (P20, P21)
- (situacao) só onde situacao IN ('previsto', 'em_producao', 'pronto'): só os abertos: a visão geral não lê os entregues de todos os tempos (P21, etapa 3)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Quando o dono é a empresa, a área é obrigatória (regra do dono, R04).
- Ao ser entregue, avisa as medições que esperavam por ele (D-043).

#### `tipo_entregavel` — Tipo de entregável

Cadastro livre: imagem, carrossel, vídeo, logo, site…

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto |  |  | Descrição |
| `servico_padrao_id` | → `servico` |  |  | Serviço mais comum |
| `ativo` | booleano | sim | true | Desativado, sai das listas |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `modelo_tarefa` — Modelo de Tarefa

A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `situacao` | um de: `ativo`, `arquivado` | sim | ativo | Arquivado não aparece para novos processos |
| `versao_atual` | inteiro | sim | 1 | A versão atual: a única que vale para os processos novos (Q-088) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `versao_modelo_tarefa` — Versão do Modelo de Tarefa

Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088).

*Tipo:* só de inclusão.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `modelo_id` | → `modelo_tarefa` | sim |  | O modelo |
| `numero` | inteiro | sim |  | Número da versão |
| `objetivo` | texto_longo | sim |  | O que a tarefa entrega |
| `entradas` | json `EntradasTarefa` | sim |  | Entradas |
| `saidas` | json `SaidasTarefa` | sim |  | Saídas |
| `passos` | json `PassosTarefa` | sim |  | Passos |
| `criterios_qualidade` | json `Criterios` |  |  | Critérios |
| `duracao_padrao` | inteiro |  |  | Dias |
| `modo_padrao` | um de: `manual`, `ia` | sim | manual | Modo ao aplicar (D-029) |
| `apta_para_ia` | booleano | sim | false | Pode ir para a fila do agente |
| `usa_skills` | booleano | sim | true | Usa as Skills (D-032) |
| `efeitos` | json `EfeitosTarefa` |  |  | Mudanças ao concluir (D-024) |
| `contexto_padrao` | um de: `novo`, `continua` | sim | novo | Sessão limpa ou continuação da tarefa anterior (D-051) |
| `modelo_ia` | lista das Configurações `modelos_ia` |  |  | O modelo de IA que executa; vazio = o padrão da ferramenta (D-051) |
| `tentativas_ia` | inteiro | sim | 1 | Quantas vezes volta para a fila em modo IA depois de falhar (D-054) |
| `publicada_em` | data_hora | sim |  | Quando foi publicada |
| `nota_mudanca` | texto_longo |  |  | O que mudou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |

**Regras (o banco garante):**
- pelo menos uma tentativa: `tentativas_ia >= 1`

**Únicos:**
- (modelo_id, numero): versões numeradas

#### `modelo_processo` — Modelo de Processo

A identidade de um molde de processo.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto_longo |  |  | Descrição |
| `situacao` | um de: `ativo`, `arquivado` | sim | ativo | Situação |
| `versao_atual` | inteiro | sim | 1 | A versão atual: a única usada ao aplicar (Q-088) |
| `area_id` | → `area_interna` |  |  | O setor a que o processo pertence (D-058) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `versao_modelo_processo` — Versão do Modelo de Processo

Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088).

*Tipo:* só de inclusão.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `modelo_id` | → `modelo_processo` | sim |  | O modelo |
| `numero` | inteiro | sim |  | Número da versão |
| `parametros` | json `ParametrosProcesso` |  |  | Parâmetros |
| `sequencia` | json `SequenciaProcesso` | sim |  | Tarefas, ligações, pontos e testes (D-042) |
| `dono_padrao` | um de: `empresa` |  |  | Empresa; vazio = escolher ao aplicar (D-037) |
| `area_padrao_id` | → `area_interna` |  |  | Área padrão |
| `agendamento_padrao` | json `AgendamentoPadrao` |  |  | Âncora, direção e tipo de prazo padrão (D-033) |
| `processos_ligados` | json `ProcessosLigados` |  |  | Os processos que nascem ligados a este (D-049) |
| `publicada_em` | data_hora | sim |  | Quando foi publicada |
| `nota_mudanca` | texto_longo |  |  | O que mudou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |

**Únicos:**
- (modelo_id, numero): versões numeradas

#### `versao_processo_sequencia` — tabela de ligação

Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para "que processos usam esta tarefa". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088).

*Tipo:* ligação de muitos para muitos. *Compõe:* `versao_modelo_processo` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| `versao_modelo_processo_id` | → `versao_modelo_processo` | sim |  | A versão do processo |
| `ordem` | inteiro | sim |  | Posição |
| `tipo` | um de: `tarefa`, `ponto` | sim |  | Tarefa ou ponto de ancoragem |
| `apelido` | texto | sim |  | t1, pA… |
| `modelo_tarefa_id` | → `modelo_tarefa` |  |  | Na tarefa: o Modelo de Tarefa (na versão atual, Q-088) |

**Regras (o banco garante):**
- tarefa aponta para o molde; ponto, não: `(tipo = 'tarefa') = (modelo_tarefa_id IS NOT NULL)`

**Únicos:**
- (versao_modelo_processo_id, ordem): chave da ligação
- (versao_modelo_processo_id, apelido): apelidos únicos na versão

**Índices das consultas-chave:**
- (modelo_tarefa_id): que modelos de processo usam esta tarefa (conferir ao salvar a tarefa, Q-088)

#### `versao_tarefa_skill` — tabela de ligação

As Skills que cada versão de tarefa usa.

*Tipo:* ligação de muitos para muitos. *Compõe:* `versao_modelo_tarefa` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| `versao_modelo_tarefa_id` | → `versao_modelo_tarefa` | sim |  | A versão da tarefa |
| `skill_id` | → `skill` | sim |  | A Skill |

**Únicos:**
- (versao_modelo_tarefa_id, skill_id): chave da ligação

#### `versao_tarefa_ferramenta` — tabela de ligação

As ferramentas que os passos de cada versão de tarefa usam.

*Tipo:* ligação de muitos para muitos. *Compõe:* `versao_modelo_tarefa` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| `versao_modelo_tarefa_id` | → `versao_modelo_tarefa` | sim |  | A versão da tarefa |
| `ferramenta_id` | → `ferramenta` | sim |  | A ferramenta |

**Únicos:**
- (versao_modelo_tarefa_id, ferramenta_id): chave da ligação

#### `versao_processo_fonte` — tabela de ligação

As fontes de dados que cada versão de processo referencia.

*Tipo:* ligação de muitos para muitos. *Compõe:* `versao_modelo_processo` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| `versao_modelo_processo_id` | → `versao_modelo_processo` | sim |  | A versão do processo |
| `fonte_dados_id` | → `fonte_dados` | sim |  | A fonte |

**Únicos:**
- (versao_modelo_processo_id, fonte_dados_id): chave da ligação

#### `skill` — Skill

Pasta com SKILL.md no repositório, cadastrada no sistema (D-032).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto_longo |  |  | Para que serve |
| `caminho_repositorio` | texto | sim |  | Caminho no repositório |
| `conteudo_publicado` | texto_longo |  |  | Cópia do SKILL.md publicado |
| `versao_commit` | texto |  |  | Commit da cópia |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos
- (caminho_repositorio): um cadastro por pasta

#### `ferramenta` — Ferramenta

O catálogo de ferramentas dos passos (D-019).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `tipo` | texto |  |  | Design, texto, imagem, vídeo… |
| `link` | url |  |  | Endereço |
| `conector` | texto |  |  | Conector MCP, se houver |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `fonte_dados` — Fonte de dados

O catálogo do que os processos referenciam com {{fonte.caminho}}.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `chave` | texto | sim |  | contato, marca, projeto, entregavel… |
| `descricao` | texto_longo |  |  | Descrição |
| `caminhos` | json `CaminhosFonte` | sim |  | Caminhos que sabe resolver |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (chave): chaves únicas

#### `area_interna` — Área interna

Os setores da empresa, que ela mesma cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing). Cada setor carrega o seu conjunto de processos, internos e de clientes (D-058).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `nome` | texto | sim |  | Nome |
| `ativa` | booleano | sim | true | Desativada, sai das listas |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (nome): nomes únicos

#### `gatilho_evento` — Gatilho por evento

A regra "quando acontecer X, aplique o processo Y" (D-024).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `tipo_evento` | catálogo do código `TipoEvento` (sem regra no banco) | sim |  | O evento ouvido |
| `filtro` | json `FiltroGatilho` |  |  | Condições |
| `modelo_processo_id` | → `modelo_processo` | sim |  | O processo aplicado |
| `preenchimento` | json `PreenchimentoGatilho` | sim |  | Dono, projeto, parâmetros e âncora |
| `ativo` | booleano | sim | true | Desligado, não dispara |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Índices das consultas-chave:**
- (tipo_evento, ativo): gatilhos de um tipo de evento

### 6.7 Execução: os processos em uso

#### `processo_aplicado` — Processo aplicado

A cópia de uma versão de um Modelo de Processo, em uso, com um dono.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `versao_modelo_id` | → `versao_modelo_processo` | sim |  | A versão exata |
| `snapshot` | json `SnapshotProcesso` | sim |  | Cópia congelada da sequência |
| `dono_id` | → `contato` | sim |  | Cliente ou empresa (D-037) |
| `projeto_id` | → `projeto` |  |  | Projeto, se houver |
| `area_id` | → `area_interna` |  |  | Obrigatória quando o dono é a empresa |
| `parametros` | json `ValoresParametros` |  |  | Valores dos parâmetros |
| `estado` | um de: `planejado`, `em_andamento`, `concluido`, `dispensado` | sim | planejado | Situação (§6) |
| `motivo_dispensa` | texto_longo |  |  | Por que foi dispensado (só você dispensa, D-037) |
| `ancora` | um de: `inicio`, `entrega`, `nenhuma` | sim |  | Âncora (D-033, A-4) |
| `origem_ancora` | um de: `manual`, `evento`, `recorrencia`, `registro`, `ligacao` |  |  | De onde vem a data; ligacao = de outro processo, mais a folga (D-049) |
| `direcao` | um de: `para_frente`, `para_tras` |  |  | Para a frente ou para trás |
| `tipo_prazo` | um de: `rigido`, `flexivel` | sim |  | Ordena a fila e os atrasos (A-4) |
| `data_ancora` | data |  |  | A data de referência |
| `inicio` | data |  |  | Início |
| `prazo_final` | data |  |  | Prazo final |
| `prioridade` | inteiro |  |  | Prioridade no backlog |
| `data_meta` | data |  |  | Data-meta opcional no backlog |
| `origem` | um de: `manual`, `rotina`, `gatilho`, `efeito_de_tarefa`, `sugestao`, `ligacao` | sim | manual | Como nasceu |
| `gatilho_id` | → `gatilho_evento` |  |  | O gatilho |
| `evento_origem_id` | → `evento_sistema` |  |  | O evento que disparou (A-2) |
| `tarefa_origem_id` | → `tarefa` |  |  | A tarefa cujo efeito o criou |
| `registro_origem_entidade` | entidade |  |  | O registro que o ancora: tabela |
| `registro_origem_id` | id |  |  | O registro que o ancora (ex.: o entregável) |
| `ligacao_origem_id` | → `ligacao_processo` |  |  | A ligação que o criou (D-049) |
| `nivel` | inteiro | sim | 0 | Camada rasa: 0 = trabalho; sobe 1 quando nasce de efeito ou ligação de outro processo (D-048) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- dispensado tem motivo: `estado <> 'dispensado' OR motivo_dispensa IS NOT NULL`
- ligação diz qual ligação, e só ela aponta para uma: `(origem = 'ligacao') = (ligacao_origem_id IS NOT NULL)`
- nível não negativo: `nivel >= 0`
- sem âncora não tem direção; com âncora tem: `(ancora = 'nenhuma') = (direcao IS NULL)`
- gatilho diz qual evento: `origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)`
- efeito de tarefa diz qual tarefa: `origem <> 'efeito_de_tarefa' OR tarefa_origem_id IS NOT NULL`

**Únicos (entre os não excluídos):**
- (gatilho_id, evento_origem_id) quando evento_origem_id IS NOT NULL: o mesmo evento nunca aplica o mesmo gatilho duas vezes (R02)

**Índices das consultas-chave:**
- (dono_id, estado): processos de um cliente ou da empresa (P14, P21)
- (estado, tipo_prazo, prazo_final): atrasados, rígidos primeiro (P10)
- (ancora, estado, prioridade): backlog interno (P13)
- (registro_origem_entidade, registro_origem_id): o processo de um entregável

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Quando o dono é a empresa, a área é obrigatória (R04).
- Dentro de um projeto, o dono é o dono do projeto (R03).
- Sem tipo de prazo informado: cliente = rígido, empresa = flexível (D-033).
- Camada rasa: o nível nunca passa de profundidade_max_processos (Configurações, padrão 2); quem nasce de efeito ou ligação tem o nível de quem o criou + 1 (D-048).

#### `ajuste` — Ajuste

Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.

*Tipo:* só de inclusão.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` | sim |  | O processo |
| `operacao` | um de: `adicionar`, `remover`, `alterar_prazo`, `alterar_tipo_prazo`, `alterar_modo`, `desativar_skills`, `liberar_ponto`, `alterar_testes`, `alterar_contexto`, `alterar_modelo_ia`, `alterar_tentativas_ia`, `ligar_processo` | sim |  | O que muda |
| `alvo` | texto | sim |  | Apelido da tarefa ou do ponto, ou "processo" |
| `valor` | json `ValorAjuste` |  |  | O novo valor |
| `justificativa` | texto_longo | sim |  | Por quê |
| `por_onde` | um de: `editor`, `texto`, `json`, `sugestao` | sim |  | Como entrou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |

**Índices das consultas-chave:**
- (processo_id, criado_em): ajustes de um processo

#### `tarefa` — Tarefa

Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` |  |  | O processo; vazio na avulsa |
| `dono_id` | → `contato` |  |  | Na avulsa: o dono |
| `projeto_id` | → `projeto` |  |  | Projeto |
| `registro_origem_entidade` | entidade |  |  | De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação) |
| `registro_origem_id` | id |  |  | De onde veio a avulsa |
| `area_id` | → `area_interna` |  |  | Setor (avulsa da empresa) |
| `versao_modelo_id` | → `versao_modelo_tarefa` | sim |  | O molde |
| `apelido` | texto |  |  | No processo: t1, t2… |
| `posicao` | inteiro |  |  | No processo: a ordem |
| `estado` | um de: `bloqueada`, `pronta`, `aguardando_entrada`, `em_andamento`, `concluida`, `concluida_por_ia`, `dispensada` | sim | bloqueada | Situação (§6) |
| `modo` | um de: `manual`, `ia` | sim | manual | Quem executa (D-029) |
| `prazo` | data |  |  | Prazo |
| `inicio_previsto` | data |  |  | Quando precisa começar |
| `prioridade` | inteiro |  |  | Prioridade |
| `responsavel_id` | → `ator` |  |  | Responsável |
| `estimativa` | inteiro |  |  | Minutos |
| `entradas_resolvidas` | json `ValoresEntradas` |  |  | Entradas já resolvidas |
| `saidas` | json `ValoresSaidas` |  |  | Saídas |
| `entrada_faltando` | json `EntradaFaltando` |  |  | O que falta (aguardando_entrada) |
| `reservada_por_id` | → `ator` |  |  | Quem reservou (fila do agente) |
| `reservada_ate` | data_hora |  |  | Até quando vale a reserva |
| `usa_skills` | booleano | sim | true | Usa as Skills (D-032) |
| `contexto` | json `ContextoTarefa` |  |  | O contexto efetivo; vazio = novo, sem tarefas incluídas (D-051) |
| `modelo_ia` | lista das Configurações `modelos_ia` |  |  | O modelo de IA efetivo; vazio = o padrão da ferramenta (D-051) |
| `tentativas_ia` | inteiro | sim | 1 | Quantas vezes volta para a fila em modo IA depois de falhar (D-054) |
| `tentativas_ia_usadas` | inteiro | sim | 0 | Quantas falhas da IA já houve |
| `motivo_falha` | texto_longo |  |  | Última falha da IA |
| `motivo_reabertura` | texto_longo |  |  | Quando um teste do ponto a devolveu (D-042) |
| `motivo_dispensa` | texto_longo |  |  | Por que foi dispensada (só você dispensa, D-037) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- dentro de um processo, ou avulsa com dono (A-8, R09): `processo_id IS NOT NULL OR dono_id IS NOT NULL`
- no processo, tem apelido e posição: `processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)`
- reserva tem quem e até quando: `(reservada_por_id IS NULL) = (reservada_ate IS NULL)`
- dispensada tem motivo: `estado <> 'dispensada' OR motivo_dispensa IS NOT NULL`
- aguardando entrada diz o que falta: `estado <> 'aguardando_entrada' OR entrada_faltando IS NOT NULL`
- pelo menos uma tentativa: `tentativas_ia >= 1`
- tentativas usadas não negativas: `tentativas_ia_usadas >= 0`
- origem com tabela e registro juntos: `(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`

**Únicos (entre os não excluídos):**
- (processo_id, apelido) quando processo_id IS NOT NULL: apelidos únicos no processo

**Índices das consultas-chave:**
- (estado, modo, prioridade, prazo): a fila do agente (P02)
- (processo_id, posicao): as tarefas de um processo, em ordem
- (estado, prazo): o que tenho para hoje e o que está atrasado (P01, P10)
- (dono_id, estado): tarefas avulsas de um dono

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Tarefa do agente em andamento está sempre reservada (R14).
- Na avulsa, o tipo de prazo vem do dono: cliente = rígido, empresa = flexível (A-9).
- Falha da IA: soma 1 em tentativas_ia_usadas; enquanto for menor que tentativas_ia, a tarefa volta para a fila em modo IA; depois, segue em modo manual (D-054).

#### `ponto_ancoragem` — Ponto de ancoragem

O ponto de controle em uso, que trava o trecho seguinte.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` | sim |  | O processo |
| `nome` | texto | sim |  | Copiado do molde (A-6) |
| `apelido` | texto | sim |  | pA, pB… |
| `posicao` | inteiro | sim |  | A ordem no processo |
| `estado` | um de: `inativo`, `aguardando_validacao`, `aprovado`, `reprovado`, `liberado_forcado`, `parado` | sim | inativo | Situação (§6, D-042) |
| `foco` | json `ListaApelidos` |  |  | Tarefas críticas do trecho |
| `prazo_validacao` | data |  |  | Prazo para você validar |
| `tentativas` | inteiro | sim | 0 | Só as suas reprovações |
| `motivo_reprovacao` | texto_longo |  |  | Última reprovação |
| `acompanhamento_testes` | json `AcompanhamentoTestes` |  |  | Por hook; vazio se o ponto não tem testes |
| `preparo` | json `PreparoPonto` |  |  | O que o agente juntou para você decidir (D-053) |
| `preparado_em` | data_hora |  |  | Quando o preparo foi gravado |
| `liberado_por_id` | → `ator` |  |  | Você ou, num ponto com testes configurados, o sistema |
| `liberado_em` | data_hora |  |  | Quando foi liberado |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- liberado diz quem e quando: `estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)`
- tentativas não negativas: `tentativas >= 0`
- preparo tem a data: `(preparo IS NULL) = (preparado_em IS NULL)`

**Únicos (entre os não excluídos):**
- (processo_id, apelido): apelidos únicos no processo

**Índices das consultas-chave:**
- (estado, prazo_validacao): pontos que esperam você e pontos em aberto (P03, P30)
- (processo_id, posicao): pontos de um processo

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Só uma pessoa libera, ou o sistema num ponto sem itens manuais com testes configurados e aprovados (Q-016, D-042, R11).

#### `item_validacao` — Item de validação

Cada conferência dentro do ponto.

*Tipo:* registro comum. *Compõe:* `ponto_ancoragem` (excluído junto).

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `ponto_id` | → `ponto_ancoragem` | sim |  | O ponto |
| `texto` | texto_longo | sim |  | O que conferir |
| `origem` | um de: `usuario`, `cliente` | sim | usuario | O cliente entra pela Área do cliente (D-034) |
| `cumprido` | booleano |  |  | Vazio = ainda não decidido |
| `decidido_por_id` | → `ator` |  |  | Quem decidiu |
| `decidido_em` | data_hora |  |  | Quando |
| `comentario` | texto_longo |  |  | Comentário |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- decidido diz quem e quando: `cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL)`

#### `execucao` — Execução

Cada vez que alguém trabalha numa tarefa, você ou o agente.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `tarefa_id` | → `tarefa` | sim |  | A tarefa |
| `ator_id` | → `ator` | sim |  | Quem executou |
| `sessao_id` | → `sessao_agente` |  |  | A sessão do agente |
| `inicio` | data_hora | sim |  | Início |
| `fim` | data_hora |  |  | Fim |
| `resultado` | um de: `entregue`, `falhou`, `interrompida` |  |  | Vazio enquanto em curso |
| `entradas_usadas` | json `ValoresEntradas` |  |  | Entradas usadas |
| `saidas` | json `ValoresSaidas` |  |  | Saídas |
| `ferramenta` | lista das Configurações `ferramentas_ia` |  |  | Só quando foi o agente: a ferramenta de IA (D-051, D-058) |
| `modelo` | texto |  |  | O modelo de IA usado, como a ferramenta informou (D-051) |
| `consumo` | json `ConsumoExecucao` |  |  | O que a ferramenta informou de uso; opcional (D-051) |
| `ferramenta_e_prompt` | json `FerramentaPrompt` |  |  | Ferramenta do passo e prompt usados |
| `motivo_falha` | texto_longo |  |  | Por que falhou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- terminada tem fim: `resultado IS NULL OR fim IS NOT NULL`
- execução numa sessão do agente diz a ferramenta: `sessao_id IS NULL OR ferramenta IS NOT NULL`
- falha tem motivo: `resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL`

**Índices das consultas-chave:**
- (tarefa_id, inicio): quem fez cada etapa (P11)
- (resultado, inicio): onde o agente falhou (P15)

#### `resultado_teste` — Resultado de teste

Cada vez que um hook de um ponto roda (D-042).

*Tipo:* só de inclusão.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `ponto_id` | → `ponto_ancoragem` | sim |  | O ponto |
| `hook` | texto | sim |  | Nome do hook |
| `tentativa` | inteiro | sim |  | Número da tentativa |
| `passou` | booleano | sim |  | Passou |
| `motivo` | texto_longo |  |  | O que falhou |
| `tarefas_devolvidas` | json `ListaApelidos` | sim |  | As tarefas que voltaram |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |

**Regras (o banco garante):**
- falha tem motivo: `passou OR motivo IS NOT NULL`

**Índices das consultas-chave:**
- (ponto_id, criado_em): o loop de um ponto (P27)

#### `sessao_agente` — Sessão do agente

Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `ator_id` | → `ator` | sim |  | O agente |
| `ferramenta` | lista das Configurações `ferramentas_ia` | sim |  | A ferramenta de IA da sessão (D-057, D-058) |
| `acionada_por` | um de: `aviso`, `mensagem`, `botao`, `rotina` | sim |  | O que acordou a sessão: um aviso do sistema, uma mensagem sua pelo celular, um botão da tela ou uma rotina no horário. Sempre o agente da ferramenta preferida (D-057, D-058) |
| `inicio` | data_hora | sim |  | Início |
| `fim` | data_hora |  |  | Fim |
| `tarefas_feitas` | inteiro | sim | 0 | Quantas tarefas |
| `motivo_parada` | texto |  |  | Por que parou |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Índices das consultas-chave:**
- (inicio): sessões recentes

#### `ligacao_processo` — Ligação entre processos

A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `processo_anterior_id` | → `processo_aplicado` | sim |  | O processo A |
| `processo_seguinte_id` | → `processo_aplicado` | sim |  | O processo B |
| `tipo` | lista `TipoLigacao` | sim |  | término→início, início→início, término→término ou início→término |
| `folga_dias` | inteiro | sim | 0 | Folga em dias; pode ser negativa |
| `origem` | um de: `modelo`, `ajuste`, `sugestao` | sim |  | De onde veio a ligação |
| `cumprida_em` | data_hora |  |  | Quando a condição se cumpriu |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- um processo não se liga a ele mesmo: `processo_anterior_id <> processo_seguinte_id`

**Únicos (entre os não excluídos):**
- (processo_anterior_id, processo_seguinte_id, tipo): uma ligação por par e tipo

**Índices das consultas-chave:**
- (processo_seguinte_id): o que segura um processo B
- (tipo, processo_anterior_id) só onde cumprida_em IS NULL: ligações que esperam a condição (P31)

**Regras do núcleo** (dependem de outras tabelas; fase 3):
- Sem ciclo: A não pode depender, direta ou indiretamente, de B quando B depende de A (D-049).
- Camada rasa: um processo criado por ligação tem o nível de A + 1, até profundidade_max_processos (D-048).
- TI e II dizem quando B começa; TT e IT seguram a última tarefa de B (bloqueada) até a condição se cumprir (D-049).

### 6.8 Agenda

#### `rotina` — Rotina

O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `modelo_processo_id` | → `modelo_processo` |  |  | Ou um processo… |
| `modelo_tarefa_id` | → `modelo_tarefa` |  |  | …ou uma tarefa |
| `dono_id` | → `contato` | sim |  | Dono |
| `projeto_id` | → `projeto` |  |  | Projeto |
| `area_id` | → `area_interna` |  |  | Setor (dono empresa) |
| `parametros` | json `ValoresParametros` |  |  | Parâmetros |
| `recorrencia` | json `RegraRecorrencia` | sim |  | A regra |
| `inicio` | data | sim |  | Início |
| `fim` | data |  |  | Fim |
| `ativa` | booleano | sim | true | Desligada, não gera |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- exatamente um entre modelo de processo e de tarefa (A-8): `(modelo_processo_id IS NULL) <> (modelo_tarefa_id IS NULL)`

**Índices das consultas-chave:**
- (ativa): o Cron percorre as rotinas ativas

#### `ocorrencia` — Ocorrência

Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `rotina_id` | → `rotina` | sim |  | A rotina |
| `periodo` | periodo | sim |  | O período |
| `processo_id` | → `processo_aplicado` |  |  | Ou o processo gerado… |
| `tarefa_id` | → `tarefa` |  |  | …ou a tarefa gerada |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- exatamente um entre processo e tarefa (A-8): `(processo_id IS NULL) <> (tarefa_id IS NULL)`

**Únicos (entre os não excluídos):**
- (rotina_id, periodo): nunca duplica (R01)
- (processo_id) quando processo_id IS NOT NULL: um processo nasce de uma ocorrência
- (tarefa_id) quando tarefa_id IS NOT NULL: uma tarefa nasce de uma ocorrência

#### `compromisso` — Compromisso

O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `titulo` | texto | sim |  | Título |
| `descricao` | texto_longo |  |  | Descrição |
| `inicio` | data_hora | sim |  | Início |
| `fim` | data_hora |  |  | Fim |
| `dia_inteiro` | booleano | sim | false | Dia inteiro |
| `fuso` | texto | sim | 'America/Sao_Paulo' | Fuso do compromisso |
| `recorrencia` | texto |  |  | Regra RRULE (RFC 5545), a mesma do Google Agenda |
| `lembretes` | json `Lembretes` |  |  | Lembretes |
| `participantes` | json `Participantes` |  |  | Participantes |
| `local_ou_link` | texto |  |  | Local ou link da chamada |
| `contato_id` | → `contato` |  |  | Com quem |
| `projeto_id` | → `projeto` |  |  | Projeto |
| `processo_id` | → `processo_aplicado` |  |  | Processo |
| `tarefa_id` | → `tarefa` |  |  | Tarefa |
| `registro_origem_entidade` | entidade |  |  | Sobre o quê, quando não é contato, projeto, processo ou tarefa: tabela (por exemplo, uma negociação) |
| `registro_origem_id` | id |  |  | Sobre o quê |
| `id_externo` | texto |  |  | Id no calendário externo (hoje, o Google Agenda) |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- fim depois do início: `fim IS NULL OR fim >= inicio`
- origem com tabela e registro juntos: `(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)`

**Únicos (entre os não excluídos):**
- (id_externo) quando id_externo IS NOT NULL: um evento do calendário externo, um compromisso

**Índices das consultas-chave:**
- (inicio): agenda do dia (P01)

### 6.9 Social media

#### `tipo_conteudo` — Tipo de conteúdo

Os tipos de post de uma marca.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `marca_id` | → `marca` | sim |  | A marca |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto |  |  | Descrição |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (marca_id, nome): nomes únicos na marca

#### `pilar` — Pilar

Os temas de uma marca.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `marca_id` | → `marca` | sim |  | A marca |
| `nome` | texto | sim |  | Nome |
| `descricao` | texto |  |  | Descrição |
| `proporcao_alvo` | percentual |  |  | Parte desejada dos posts |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- proporção de 0 a 100: `proporcao_alvo IS NULL OR proporcao_alvo BETWEEN 0 AND 100`

**Únicos (entre os não excluídos):**
- (marca_id, nome): nomes únicos na marca

#### `regra_alternancia` — Regra de alternância

Uma regra sobre a distribuição dos conteúdos.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `marca_id` | → `marca` | sim |  | A marca |
| `tipo_regra` | um de: `nao_repetir_tipo_seguido` | sim |  | Que regra (o catálogo cresce com o código) |
| `parametros` | json `ParametrosAlternancia` |  |  | Parâmetros |
| `ativa` | booleano | sim | true | Desligada, não avisa |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

#### `publicacao` — Publicação

O complemento de rede social de um entregável (D-038).

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `entregavel_id` | → `entregavel` | sim |  | O entregável |
| `rede` | lista das Configurações `redes` | sim | 'instagram' | A rede |
| `perfil` | texto |  |  | O perfil |
| `tipo_conteudo_id` | → `tipo_conteudo` |  |  | Tipo de conteúdo |
| `pilar_id` | → `pilar` |  |  | Pilar |
| `legenda` | texto_longo |  |  | Legenda |
| `descricao_visual` | texto_longo |  |  | Descrição do visual |
| `link_publicacao` | url |  |  | Link do post publicado |
| `metricas` | json `MetricasPublicacao` |  |  | Métricas opcionais |
| `metricas_em` | data_hora |  |  | Quando as métricas foram lidas |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (entregavel_id): um complemento por entregável (R16)

### 6.10 Reuniões

#### `reuniao` — Reunião

Uma conversa assistida com o agente.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `momento` | data_hora | sim |  | Quando aconteceu |
| `assunto` | texto | sim |  | Assunto |
| `estado` | um de: `aberta`, `encerrada` | sim | aberta | Situação |
| `briefing_usado` | json `Briefing` |  |  | O briefing mostrado |
| `ata` | texto_longo |  |  | A ata |
| `sugestao_id` | → `sugestao` |  |  | A sugestão gerada |
| `compromisso_id` | → `compromisso` |  |  | O compromisso da agenda |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Únicos (entre os não excluídos):**
- (sugestao_id) quando sugestao_id IS NOT NULL: uma sugestão por reunião
- (compromisso_id) quando compromisso_id IS NOT NULL: um compromisso por reunião

**Índices das consultas-chave:**
- (momento): a última reunião (P12)

#### `decisao` — Decisão

Uma decisão de negócio.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `texto` | texto_longo | sim |  | A decisão |
| `estado` | um de: `proposta`, `validada`, `substituida` | sim | proposta | Situação |
| `reuniao_id` | → `reuniao` |  |  | Onde foi tomada |
| `substituida_por_id` | → `decisao` |  |  | A decisão que a substituiu |
| `contato_id` | → `contato` |  |  | Sobre que cliente |
| `projeto_id` | → `projeto` |  |  | Sobre que projeto |
| `modelo_processo_id` | → `modelo_processo` |  |  | Sobre que processo |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- substituída diz por qual: `(estado = 'substituida') = (substituida_por_id IS NOT NULL)`

**Únicos (entre os não excluídos):**
- (substituida_por_id) quando substituida_por_id IS NOT NULL: uma decisão substitui uma

#### `pergunta_aberta` — Pergunta em aberto

Uma dúvida que ficou de uma reunião e volta no briefing seguinte.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `texto` | texto_longo | sim |  | A pergunta |
| `estado` | um de: `aberta`, `respondida`, `descartada` | sim | aberta | Situação |
| `reuniao_id` | → `reuniao` |  |  | Onde surgiu |
| `resposta` | texto_longo |  |  | A resposta |
| `respondida_em` | data_hora |  |  | Quando |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Regras (o banco garante):**
- respondida tem resposta e data: `estado <> 'respondida' OR (resposta IS NOT NULL AND respondida_em IS NOT NULL)`

**Índices das consultas-chave:**
- (estado): perguntas abertas no briefing

### 6.11 Área do cliente: só a preparação

#### `comentario` — Comentário

Uma observação sobre um entregável, sua ou do cliente.

*Tipo:* registro comum.

| Coluna | Tipo | Obrigatória | Padrão | O que é |
|---|---|---|---|---|
| <sub>`id`</sub> | id | sim |  | Identificador (UUIDv7) |
| `entregavel_id` | → `entregavel` | sim |  | O entregável |
| `autor_id` | → `ator` | sim |  | Quem escreveu (inclusive o cliente) |
| `texto` | texto_longo | sim |  | O comentário |
| `pede_revisao` | booleano | sim | false | Pede mudança |
| `resolvido_em` | data_hora |  |  | Quando foi resolvido |
| <sub>`criado_em`</sub> | data_hora | sim |  | Quando foi criado |
| <sub>`criado_por_id`</sub> | → `ator` | sim |  | Quem criou |
| <sub>`alterado_em`</sub> | data_hora |  |  | Última alteração |
| <sub>`alterado_por_id`</sub> | → `ator` |  |  | Quem alterou por último |
| <sub>`excluido_em`</sub> | data_hora |  |  | Exclusão lógica: preenchido, o registro some das telas e das consultas |
| <sub>`versao_registro`</sub> | inteiro | sim | 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06) |

**Índices das consultas-chave:**
- (entregavel_id, criado_em): comentários de um entregável

## 7. Índices e consultas-chave

As consultas que o sistema mais faz, as perguntas do protótipo que as testam e os índices que as atendem:

| Consulta | Perguntas | Índices |
|---|---|---|
| Pendências do dia | P01, P03, P10 | `tarefa(estado, prazo)`, `ponto_ancoragem(estado, prazo_validacao)`, `compromisso(inicio)` |
| Fila do agente | P02 | `tarefa(estado, modo, prioridade, prazo)` |
| Funil | P04 | `oportunidade(funil_id, situacao, etapa_id)`, `oportunidade(situacao, fechada_em)` |
| Pacote no período e fechamento | P08, P22 | `entregavel_pacote(item_comercial_id, periodo)`, `medicao(item_comercial_id, periodo)` |
| Tela única de entregáveis e reserva | P19, P20, P21 | `entregavel(dono_id, data_prevista)`, `entregavel(dono_id, entregue_em)`, `entregavel(situacao, data_prevista)`, `entregavel(situacao) só os abertos` |
| Linha do tempo e "o que mudou desde" | P11, P12, P14 | `evento_historico(entidade, entidade_id, momento)`, `evento_historico(momento)` |
| Aviso ao agente | P16 | `evento_sistema(ordem)` |
| Backlog interno | P13 | `processo_aplicado(ancora, estado, prioridade)` |
| Sugestões pendentes | P17 | `sugestao(estado, criado_em)` |
| A receber e vencidas | P23, P24 | `parcela(paga, prazo) só do contrato`, `parcela(paga, paga_em) só do contrato` |
| Contratos perto do fim | P25 | `contrato(estado, fim)` |
| Parcelas que esperam medição | P26 | `parcela(paga, prazo) só do contrato`, `medicao_entregavel(medicao_id, entregavel_id)` |
| Loop de testes | P27 | `resultado_teste(ponto_id, criado_em)` |
| Pontos em aberto, com o preparo e os vencidos primeiro | P30 | `ponto_ancoragem(estado, prazo_validacao)` |
| Processos ligados prontos para começar | P31 | `ligacao_processo(tipo, processo_anterior_id) só as que esperam` |
| Indicadores: meses fechados e mês em andamento | P04, P28, P29 | `indicador_mensal(periodo, indicador) só o total`, `indicador_mensal(indicador, periodo)`, `contato(tipo, criado_em)`, `proposta(enviada_em)`, `entregavel(entregue_em)`, `oportunidade(situacao, fechada_em)`, `parcela(paga, paga_em) só do contrato`, `evento_historico(momento)`, `execucao(resultado, inicio)` |

**Conferência no banco de teste (17/12/2026):** as 28 perguntas e 21 regras do protótipo rodaram sobre o esquema gerado daqui: **49 de 49** passaram. O plano de cada consulta (EXPLAIN QUERY PLAN) foi conferido: 28 de 28 perguntas usam índice nas tabelas grandes. É indicativo: o banco de teste é pequeno. A medida real, no D1 e com três anos de histórico, está no `MODELO_FISICO.md` §5.


## 8. Do conceitual ao lógico

**Campos que mudaram de nome, viraram várias colunas ou viraram tabela:**

| Coisa | Campo conceitual | No modelo lógico |
|---|---|---|
| Credencial de acesso | `alvo` | `alvo_entidade`, `alvo_id` |
| Credencial de acesso | `ultimo_uso` | `ultimo_uso_em` |
| Evento de histórico | `coisa` | `entidade` |
| Evento de histórico | `coisa_id` | `entidade_id` |
| Evento do sistema | `coisa` | `entidade` |
| Evento do sistema | `coisa_id` | `entidade_id` |
| Evento do sistema | `momento` | `criado_em` |
| Item da sugestão | `registro_resultante` | `registro_resultante_entidade`, `registro_resultante_id` |
| Notificação | `coisa` | `entidade` |
| Notificação | `coisa_id` | `entidade_id` |
| Contato | `etiquetas` | tabela contato_etiqueta |
| Oportunidade | `ultima_atividade` | `ultima_atividade_em` |
| Abertura da proposta | `momento` | `criado_em` |
| Previsão de entregáveis | `tipo` | `tipo_entregavel_id` |
| Ajuste da medição | `tipo` | `tipo_entregavel_id` |
| Link | `registro_origem` | `registro_origem_entidade`, `registro_origem_id` |
| Nota | `registro_origem` | `registro_origem_entidade`, `registro_origem_id` |
| Entregável | `tipo` | `tipo_entregavel_id` |
| Processo aplicado | `agendamento` | `ancora`, `origem_ancora`, `direcao`, `tipo_prazo`, `data_ancora` |
| Processo aplicado | `de_onde_veio` | `origem` |
| Processo aplicado | `registro_origem` | `registro_origem_entidade`, `registro_origem_id` |
| Tarefa | `registro_origem` | `registro_origem_entidade`, `registro_origem_id` |
| Resultado de teste | `rodou_em` | `criado_em` |
| Compromisso | `registro_origem` | `registro_origem_entidade`, `registro_origem_id` |

**Colunas novas:** nenhuma. As que faltavam (motivo da dispensa no processo e na tarefa, nome da regra de lembrete) entraram também no modelo conceitual.

**Tabelas novas:** `contato_etiqueta`, `medicao_entregavel`, `versao_processo_sequencia`, `versao_tarefa_skill`, `versao_tarefa_ferramenta`, `versao_processo_fonte` (ligações, L-13).

**Ligações do conceitual sem tabela própria:**

- Definição de campo personalizado — Contato: coluna campos_extra (JSON) em contato, proposta e contrato, com a chave da definição (BM-05)
- Evento do sistema — Gatilho por evento: gatilho_evento.tipo_evento = evento_sistema.tipo; o processo aplicado guarda o evento que o disparou

## 9. Etapa 3 (modelo físico)

Feita em 17/12/2026 no `MODELO_FISICO.md` (D-045, validada em 17/12): o esquema Drizzle gerado deste modelo, as migrações do D1, a conferência de que o D1 criado pelas migrações é igual a este modelo e a medida das consultas-chave com três anos de histórico.
- **Índices novos que vieram da medida** (marcados "etapa 3" nas tabelas): `oportunidade(situacao, fechada_em)`, `entregavel(dono_id, entregue_em)`, `entregavel(situacao)` só dos abertos, e os de `parcela` passaram a valer só para parcelas de contrato. Validados com a D-045.
- Colunas geradas para campos personalizados muito filtrados (BM-05): nenhuma por enquanto; entram por migração quando um campo for muito filtrado.
- A validação de JSON: `json_valid` no banco (já aqui) e o formato de cada esquema nos contratos (fase 2, `CONTRATOS.md`).
- Os testes de contrato dos repositórios passam para a fase 3: dependem das portas, que se definem na fase 2.

## 10. Validação

Validado em 17/12/2026 na Q-085 ("Concordo com tudo."). As decisões que você sente no uso foram explicadas uma a uma antes:
- **L-06:** se a mesma ficha mudou enquanto você editava, a tela avisa, mostra as duas versões e você escolhe, sem perder o que digitou;
- **L-08:** excluir algo com coisas ligadas ativas é bloqueado com aviso; as partes que o compõem saem juntas;
- **L-15:** estados e tipos fixos no sistema; etiquetas, motivos de extra, redes e origens do lead editáveis nas Configurações;
- **L-16:** dispensar processo ou tarefa pede motivo (já era regra da D-037);
- **L-22:** o valor do item é o total da linha.
As outras 17 (L-01 a L-05, L-07, L-09 a L-14, L-17 a L-21) são técnicas e foram validadas em bloco.
- **L-23 a L-27** (20/12/2026): o usuário revisou e aprovou cada coluna nova, item a item, antes de entrarem (`COMPATIBILIZACAO.md`, "Arquitetura do harness").
