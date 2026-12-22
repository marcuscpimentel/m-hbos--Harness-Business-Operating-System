# Modelo conceitual — mHBOS (fase 1, etapa 1 de 3) — versão 2

**Status:** **validado** (fase 1 completa e validada; P-1 a P-6 validados na D-037; o modelo lógico, D-044, e o físico, D-045, foram feitos a partir dele e validados em 17/12/2026) · versão de 08/12/2026 · Claude. **Atualizado em 20/12/2026** com a arquitetura do harness (D-048 a D-054), revisada e aprovada item a item pelo usuário: a coisa nova **Ligação entre processos**, a **Sessão do agente** (antes, Sessão do Claude) e os dados novos de processo, tarefa, ponto e execução (`COMPATIBILIZACAO.md`, "Arquitetura do harness", C-96)
**Compatibilizado em 16/12/2026** com as decisões D-038 a D-042 (`COMPATIBILIZACAO.md`, rodada 3). A maior mudança: o financeiro ficou só com as parcelas e a marcação de paga (D-041).
**Atualizado em 17/12/2026** com a D-042 validada (testes nos pontos, desligados por padrão) e a D-043 (medição de entrega, extra cobrado como parcela, entrada por JSON).
**Substitui:** a versão 1 deste arquivo (mesma data), que o usuário não aprovou: ela listava as "coisas" sem os dados de cada uma, mostrava os blocos em 9 diagramas soltos e deixava de fora cerca de 25 itens já decididos nas especificações. A seção 4 conta o que mudou e por quê.

**O que é:** todas as "coisas" que o sistema guarda, **os dados principais de cada uma** e como elas se ligam, em linguagem de negócio. Ainda **não** define tipos de coluna, tamanhos, índices nem nomes de tabela: isso é a etapa 2 (modelo lógico e dicionário de dados) e a etapa 3 (modelo físico).

**Como foi montado:** em três rodadas, registradas na seção 4:
1. **Montagem:** cada dado exigido pelas especificações virou uma lista de requisitos (Anexo A, R-01 a R-76), e o modelo foi montado a partir dela.
2. **Cobertura:** cada requisito foi conferido contra o modelo: onde ele fica guardado? O que faltou foi corrigido.
3. **Cenários:** o uso real foi simulado de ponta a ponta (Anexo B, 11 cenários), passo a passo, conferindo se cada passo tem onde ser registrado. O que não fechou foi corrigido.

**Como validar:**
- Seção 2: o mapa completo, com tudo ligado.
- Seção 3: bloco por bloco, cada coisa com os seus dados. As frases em **negrito** no fim de cada bloco resumem as regras.
- Seção 5: os seis pontos que dependiam da sua decisão, todos já validados.

**Fontes lidas para esta versão:** `ESPECIFICACAO_TECNICA.md` (inteira), `DECISOES.md` (D-001 a D-036, inteiro), `MODELO_PROCESSOS_E_TAREFAS.md`, `historico/LEVANTAMENTO_COMERCIAL.md`, `MATRIZ_MARCO01.md`, `referencia_marco01/` (requisitos, checklist e telas), `GLOSSARIO.md`, `MODULOS.md`, `PERGUNTAS_ABERTAS.md`, `METODO_IMPLEMENTACAO.md` e `benchmarks/BM-F1_MODELAGEM.md`.

---

## 1. Regras que valem para todas as coisas

| Regra | O que significa | Origem |
|---|---|---|
| Identificador estável | Todo registro tem um identificador próprio (UUIDv7, gerado pela aplicação). Links e tokens usam valor aleatório seguro, nunca o identificador | BM-06 |
| Quem e quando | Todo registro guarda quando foi criado e alterado, e por qual ator | D-005, §11 |
| Nada se apaga | Exclusão é lógica (o registro ganha uma data de exclusão e some das telas) | §11, BM-01 |
| Histórico completo | Toda criação, alteração e exclusão gera um **evento de histórico** com o antes e o depois, gravado junto com a mudança | D-027, §11 |
| Estados explícitos | Quem tem estado tem uma lista fechada de estados. As regras de troca ficam no núcleo | P5, BM-02 |
| Textos no banco, arquivos no Drive | Textos e dados ficam no sistema. Arquivos (imagens, vídeos, PDFs) ficam no Google Drive, e o sistema guarda o link | D-027 |
| Campos personalizados | Contato, proposta e contrato (e outras coisas, se você quiser) aceitam campos extras criados por você, sem mudar o banco | D-031, BM-05 |
| Configurável não é fixo | Listas e valores que variam com a operação (etapas, áreas, formatos, métricas, regras) ficam nas Configurações ou em cadastros, nunca no código | D-025 |
| **Regra do dono** *(validada, P-1)* | Todo trabalho pertence a um **contato**: a um cliente (trabalho **externo**) ou à **própria empresa** (trabalho **interno**). O projeto é opcional. Quando o dono é a empresa, a **área** (Marketing, Comercial, Administrativo…) é obrigatória | D-017, D-030, D-033; ver seção 5 |

---

## 2. Esquema completo e mapa

**Esquema completo (todas as tabelas, todos os campos e todos os relacionamentos):** `visualizacao/esquema_completo.svg`, também na aba "Esquema completo" da página `visualizacao/modelo_conceitual.html`, onde dá para aproximar, arrastar e clicar numa tabela para destacar só as ligações dela. São 65 tabelas, 486 campos e 129 relacionamentos. Cada relacionamento sai do campo que faz a ligação (em azul) e usa a notação pé de galinha: um, zero ou um, zero ou vários; tracejado é muitos para muitos.

A fonte do esquema é `visualizacao/modelo_dados.py`. O script `visualizacao/build_esquema.py` gera o desenho e **confere** que o esquema bate com este documento: as mesmas 65 coisas, e nenhum relacionamento dos diagramas de bloco sem um campo correspondente.

![Esquema completo](visualizacao/esquema_completo.svg)

### Mapa resumido

Cada caixa é uma coisa guardada pelo sistema. Os grupos são os blocos da seção 3. Para o mapa caber numa tela, ele mostra **só a espinha dorsal** (as ligações principais); as setas grossas são o caminho do trabalho: contato → contrato → projeto → processo aplicado. **Todas as ligações**, com quantidades (um, zero ou um, vários), estão nos diagramas de cada bloco e na página de visualização.

```mermaid
flowchart TB
  subgraph FUND["Fundação (vale para tudo)"]
    ATOR["Ator"]
    CRED["Credencial de acesso"]
    HIST["Evento de histórico"]
    EVS["Evento do sistema"]
    CONF["Configuração"]
    DEFC["Definição de campo personalizado"]
    PAC["Sugestão"]
    ITP["Item da sugestão"]
    REGL["Regra de lembrete"]
    NOTIF["Notificação"]
  end

  subgraph CONT["Contatos e marcas"]
    CTT["Contato<br/>(lead, cliente, ex-cliente<br/>ou a própria empresa)"]
    MARCA["Marca"]
  end

  subgraph COM["Comercial"]
    SERV["Serviço"]
    FUNIL["Funil"]
    ETAPA["Etapa do funil"]
    OPO["Oportunidade"]
    PROP["Proposta"]
    ITC["Item comercial"]
    PARC["Parcela"]
    ABER["Abertura da proposta"]
    MCOND["Modelo de condições"]
    MPAG["Modelo de página"]
    FORM["Formulário"]
    RESP["Resposta de formulário"]
  end

  subgraph FIN["Contratos e pagamentos"]
    CTR["Contrato"]
    PREV["Previsão de entregáveis"]
    MED["Medição"]
    AJM["Ajuste da medição"]
    MPAST["Modelo de estrutura de pastas"]
  end

  subgraph PRJ["Projetos e entregáveis"]
    PROJ["Projeto"]
    LINK["Link"]
    NOTA["Nota"]
    ENT["Entregável"]
    TIPOE["Tipo de entregável"]
  end

  subgraph BIB["Biblioteca (os moldes)"]
    MP["Modelo de Processo"]
    MPV["Versão do Modelo de Processo"]
    MT["Modelo de Tarefa"]
    MTV["Versão do Modelo de Tarefa"]
    SKILL["Skill"]
    FERR["Ferramenta"]
    FONTE["Fonte de dados"]
    AREA["Área interna"]
    GAT["Gatilho por evento"]
  end

  subgraph EXE["Execução (os processos em uso)"]
    PA["Processo aplicado"]
    AJ["Ajuste"]
    TAR["Tarefa"]
    PONTO["Ponto de ancoragem"]
    IVAL["Item de validação"]
    TENT["Execução"]
    RTEST["Resultado de teste"]
    SESS["Sessão do agente"]
    LIG["Ligação entre processos"]
  end

  subgraph AGE["Agenda"]
    ROT["Rotina"]
    OCO["Ocorrência"]
    COMP["Compromisso"]
  end

  subgraph SOC["Social media"]
    TIPO["Tipo de conteúdo"]
    PILAR["Pilar"]
    RALT["Regra de alternância"]
    PUB["Publicação"]
  end

  subgraph REU["Reuniões"]
    REUN["Reunião"]
    DEC["Decisão"]
    PERG["Pergunta em aberto"]
  end

  subgraph AC["Área do cliente (preparação)"]
    COMENT["Comentário"]
  end

  %% espinha dorsal: só as ligações principais (o detalhe está em cada bloco)
  ATOR --> HIST
  PAC --> ITP
  REGL --> NOTIF
  CTT --> MARCA
  CTT --> OPO
  CTT --> CTR
  CTT --> PROJ
  CTT == "dono" ==> PA
  CTT == "dono" ==> ROT
  FUNIL --> ETAPA
  OPO --> PROP
  PROP --> ITC
  PROP --> PARC
  PROP == "aceita gera" ==> CTR
  FORM --> RESP
  CTR == "origina" ==> PROJ
  ITC --> PREV
  ITC --> MED
  MED --> AJM
  PREV -.-> TIPOE
  PROJ --> PA
  PROJ --> ENT
  ENT -.-> TIPOE
  ENT --> PUB
  PROJ --> LINK
  PROJ --> NOTA
  MP --> MPV
  MT --> MTV
  MPV -. "sequência de" .-> MT
  MTV -.-> SKILL
  MTV -.-> FERR
  SERV -.-> MP
  GAT -.-> MP
  MPV == "aplicado como" ==> PA
  PA --> AJ
  PA --> TAR
  PA --> PONTO
  PONTO --> IVAL
  PONTO --> RTEST
  MED --> PARC
  TAR --> TENT
  SESS --> TENT
  PA -. "ligado a" .-> LIG
  ROT --> OCO
  OCO -.-> PA
  MARCA --> ENT
  MARCA --> TIPO
  MARCA --> PILAR
  MARCA --> RALT
  ENT -. "âncora do" .-> PA
  REUN --> PAC
  REUN --> DEC
  REUN --> PERG
  ENT --> COMENT
```

**Como ler o mapa em uma frase:** o **contato** (cliente ou a empresa) é o dono de tudo; o **comercial** transforma um lead em contrato; o **contrato** gera projetos e as parcelas a receber; os **moldes** da biblioteca viram **processos aplicados**, com tarefas e pontos de ancoragem; a **agenda** gera trabalho recorrente; e a **fundação** registra quem fez o quê.

---

## 3. Os blocos, coisa por coisa

Convenção das tabelas: **Dados principais** lista o que a coisa guarda (os nomes finais das colunas saem na etapa 2). **Origem** aponta a decisão ou o requisito que exige aquilo.

### 3.1 Fundação

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Ator** | Quem faz alguma coisa no sistema | tipo (`pessoa`, `agente` — o agente de IA, Claude Code ou Codex; até a versão 1.65, `claude` —, `sistema`, `cliente_externo`); nome; e-mail (pessoa e cliente); contato ligado (só `cliente_externo`: a conta do cliente); ativo | D-005, D-034 |
| **Credencial de acesso** | Cada chave que dá acesso à API | ator (vazio no link de proposta de um lead, que ainda não tem conta; achado A-3); tipo (`token_mcp`, `token_canal`, `login_cliente`, `link_proposta`); segredo guardado só como resumo criptográfico (*hash*); escopo; alvo (por exemplo, a proposta de um link); validade; revogada em; último uso | §12, D-023, D-034, BM-06 |
| **Evento de histórico** | O registro de cada mudança | momento; ator; origem (`ui`, `mcp`, `cron`, `evento`, `reuniao`, `canal`, `portal`); coisa e identificador; ação; antes; depois; diferença; sugestão de origem; execução de origem; correlação (agrupa as mudanças de uma mesma operação) | §11, BM-01 |
| **Evento do sistema** | Um fato de negócio que outras partes precisam ouvir: "tarefa ficou pronta", "ponto aprovado", "proposta aceita", "pagamento confirmado", "entregável ganhou data", "contrato perto do fim" | número de ordem; tipo (catálogo no código: um tipo novo não muda o banco, D-058); coisa e identificador; momento; dados mínimos | D-023, D-024, D-036 |
| **Configuração** | Cada opção configurável | grupo; chave; valor; valor padrão; descrição. Cada mudança vai para o histórico | D-025 |
| **Definição de campo personalizado** | Um campo extra criado por você | coisa a que se aplica (contato, proposta, contrato…); chave; rótulo; tipo de valor (os de D-027); opções; ordem; obrigatório | D-031, BM-05 |
| **Sugestão** | Um conjunto de mudanças preparado pelo agente (sozinho ou numa reunião) ou por você, que espera a sua aprovação. É também a porta da **entrada por JSON**: um JSON preparado por um LLM vira uma sugestão (D-043, P14). Antes se chamava "pacote de alterações" | autor (ator); origem (`agente`, `reuniao`, `usuario`; até a 1.72, `claude`); reunião (se houver); título; estado (`pendente`, `aprovado`, `parcialmente_aprovado`, `rejeitado`); decidido em | D-005, D-010, §6 |
| **Item da sugestão** | Uma mudança dentro da sugestão | sugestão; ordem; operação (qual ação do sistema e com quais dados: criar tarefa, criar decisão, aplicar processo…); estado (`pendente`, `aprovado`, `editado`, `rejeitado`, `aplicado`); registro criado ou alterado ao aplicar; decidido em | §6, §9 |
| **Regra de lembrete** | Uma regra fixa de aviso | nome; tipo (antes do prazo, horário fixo, atraso diário, antes do compromisso, lista semanal, ponto aguardando, prazo em risco, follow-up); parâmetros (antecedência, horário, dias); canais (da lista de canais de aviso, que você edita, por exemplo Telegram e e-mail; vazio = todos os ligados, D-058); ativa | D-009, §10, D-025, D-058 |
| **Notificação** | Cada aviso enviado, uma linha por canal (o sistema solta o aviso uma vez e cada canal ligado recebe, D-058) | regra; coisa a que se refere; canal; chave que impede repetição; resumo; enviada em; situação do envio | §10 |
| **Indicador do mês** | Um número estratégico de um mês fechado. Na data de fechamento (padrão: dia 1º), o sistema calcula os indicadores do mês anterior e guarda aqui; as análises de meses passados leem daqui, sem refazer contas sobre o histórico. Produção conta pela data da entrega; financeiro, pela data em que o dinheiro foi recebido | mês; indicador (catálogo no código); recorte (`total`, funil, serviço ou cliente) e qual; rótulo do recorte no dia do fechamento; valor (quantidade ou centavos) | D-046 |

**Por que existem dois tipos de "evento":** o **evento de histórico** responde "o que mudou, quem mudou, como era antes" (auditoria). O **evento do sistema** responde "aconteceu algo que alguém precisa saber agora" e é lido pelo canal do Claude (a cada ~30 s), pelos gatilhos de processo e pelos lembretes. Misturar os dois deixaria o canal lendo milhares de mudanças irrelevantes.

```mermaid
erDiagram
  ATOR ||--o{ CREDENCIAL_ACESSO : "tem"
  ATOR ||--o{ EVENTO_HISTORICO : "faz"
  ATOR ||--o{ SUGESTAO : "sugere"
  SUGESTAO ||--|{ ITEM_SUGESTAO : "contém"
  REGRA_LEMBRETE ||--o{ NOTIFICACAO : "gera"
  CONTATO |o--o| ATOR : "conta do cliente"
  EVENTO_SISTEMA }o--o{ GATILHO_EVENTO : "é ouvido por"
  DEF_CAMPO_PERSONALIZADO }o--o{ CONTATO : "estende (e proposta, contrato…)"
  ATOR {
    texto tipo "pessoa, agente, sistema, cliente_externo"
    texto nome
    texto email
    ref contato "só cliente_externo"
  }
  CREDENCIAL_ACESSO {
    texto tipo "token_mcp, token_canal, login_cliente, link_proposta"
    texto segredo_hash
    texto escopo
    ref alvo
    data validade
    data revogada_em
  }
  EVENTO_HISTORICO {
    data momento
    texto origem "ui, mcp, cron, evento, reuniao, canal, portal"
    texto coisa
    id coisa_id
    texto acao
    json antes
    json depois
    json diferenca
    ref sugestao
    ref execucao
    id correlacao
  }
  EVENTO_SISTEMA {
    numero ordem
    texto tipo "catálogo no código"
    texto coisa
    id coisa_id
    data momento
  }
  CONFIGURACAO {
    texto grupo
    texto chave
    json valor
    json valor_padrao
  }
  SUGESTAO {
    texto origem "agente, reuniao, usuario"
    texto estado
    ref reuniao
  }
  ITEM_SUGESTAO {
    numero ordem
    json operacao
    texto estado
    ref registro_resultante
  }
  REGRA_LEMBRETE {
    texto tipo
    json parametros
    json canais "da lista de canais de aviso"
  }
  NOTIFICACAO {
    texto chave_unica
    texto canal
    data enviada_em
  }
  INDICADOR_MENSAL {
    texto periodo "AAAA-MM"
    texto indicador
    texto recorte "total, funil, servico, contato"
    id recorte_id
    numero valor
  }
```

- **Toda mudança em qualquer coisa gera um evento de histórico, feito por um ator.**
- **O agente nunca altera dado sensível direto: ele cria uma sugestão; só os itens que você aprovar são aplicados.**
- **O aviso ao agente lê só os eventos do sistema, e cada evento traz só o tipo e o identificador.**
- **O sistema solta cada aviso uma vez; cada canal ligado (e-mail, Telegram, WhatsApp, chamada a outro sistema) recebe a sua cópia (D-058).**

### 3.2 Contatos e marcas

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Contato** | O cadastro único de quem se relaciona com a empresa, do primeiro contato ao fim do relacionamento. **A própria empresa também é um contato**, marcado como interno (há um só) | tipo (`interno` = a empresa, `externo`); situação (`lead`, `cliente`, `ex_cliente`; vira ex-cliente quando o último contrato ativo é finalizado, D-043); etiquetas livres (por exemplo, `parceiro`, validado em P-3); nome da pessoa; empresa; @ do Instagram; telefone; e-mail (basta **um** desses para criar um lead); origem do lead; observações; **ficha do cliente** (texto, validado em P-5); campos personalizados | D-031, Marco 01 §3.5, D-030 |
| **Marca** | A identidade de um contato: o que quer passar e como aparece. Um cliente pode ter várias; a empresa tem a sua | contato; nome; posicionamento; mensagem; tom de voz; **descrição da identidade visual** (paleta, fontes, estilo, em texto, para a IA ler); link da identidade visual no Drive (para a pessoa abrir); link do guia de marca | D-030, D-031, D-029 |

Os links, as notas, as respostas de briefing, as rotinas e os compromissos de um contato ficam nos blocos próprios, apontando para ele.

```mermaid
erDiagram
  CONTATO ||--o{ MARCA : "tem"
  CONTATO ||--o{ OPORTUNIDADE : "tem"
  CONTATO ||--o{ CONTRATO : "assina"
  CONTATO ||--o{ PROJETO : "tem"
  CONTATO ||--o{ PROCESSO_APLICADO : "é dono de"
  CONTATO ||--o{ LINK : "tem"
  CONTATO {
    texto tipo "interno (a empresa) ou externo"
    texto situacao "lead, cliente, ex_cliente"
    texto nome_pessoa
    texto empresa
    texto instagram
    texto telefone
    texto email
    texto origem_lead
    texto_longo observacoes
    texto_longo ficha
    json campos_extra
  }
  MARCA {
    ref contato
    texto nome
    texto_longo posicionamento
    texto_longo mensagem
    texto_longo tom_de_voz
    texto_longo identidade_visual_descricao
    link identidade_visual_link
    link guia_de_marca
  }
```

- **Um contato começa como lead e vira cliente sem trocar de cadastro; um lead precisa de um único dado que o identifique.**
- **A empresa é um contato interno, com marca própria; é ela a "cliente" de todo trabalho interno.**
- **Um contato pode ter várias marcas; cada marca pertence a um único contato.**

### 3.3 Comercial

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Funil** | Um quadro de negociações (por exemplo, "Vendas" e "Parcerias") | nome; ordem; ativo | BM-04, Q-062 |
| **Etapa do funil** | Uma coluna do quadro. Só etapas em andamento: fechar e perder são ações no cartão | funil; nome; ordem; probabilidade (opcional); dias até ficar parado (opcional, alimenta o follow-up) | Q-062, BM-04 |
| **Oportunidade** | Uma negociação com um contato | contato; funil; etapa; título; valor estimado; situação (`aberta`, `ganha`, `perdida`); motivo da perda; fechada em; última atividade | D-031, Q-062 |
| **Proposta** | O que se oferece numa oportunidade. Pode ter versões (P-4, validado) | oportunidade; número da versão; estado (`rascunho`, `enviada`, `aceita`, `recusada`, `substituida`); nome do cliente exibido; título; subtítulo; escopo ("o que está incluso", uma linha por item); prazo de entrega (texto livre, "15 a 20 dias"); **mostrar valores item a item** (sim ou não); variação de página; modelo de condições usado; enviada em; aceita em e como (portal ou registro manual); validade (opcional); campos personalizados | RC-03, D-031, LEVANTAMENTO §1 |
| **Item comercial** | Uma linha de valor de uma proposta ou de um contrato | proposta **ou** contrato; ordem; serviço (opcional); descrição; quantidade; valor; periodicidade (opcional e só informativa, por exemplo "por mês"; não gera nada, Q-078); **projeto que nasceu dele** (achado A-1; até a 1.72 era o projeto que apontava para o item); **rotina do pacote** (até a 1.72 era a rotina que apontava para o pacote) | D-031, D-041, D-058 |
| **Parcela** | Uma parcela a receber, cadastrada à mão ou por JSON (uma mensalidade, a entrada, o saldo final). A proposta mostra as parcelas oferecidas; as do **contrato** são as que valem | proposta **ou** contrato; ordem; descrição (qual parcela, por exemplo "mensalidade de março"); valor; prazo (vazio enquanto espera uma medição); **paga** (sim ou não); paga em; **medição** (opcional: a parcela vence depois dela, D-043); **ajuste de origem** (opcional: o extra cobrado no fechamento, Q-079) | D-031, D-041, D-043 |
| **Abertura da proposta** | Cada vez que o cliente abre a proposta (registrada pela Área do cliente) | proposta; momento; dispositivo | RC-03, D-034 |
| **Modelo de condições comerciais** | Atalho que você aplica para preencher itens e parcelas ("Social media contínuo", "50/50") | nome; conteúdo (itens e parcelas) | D-031 |
| **Modelo de página** | O padrão das páginas que o cliente vê: envelope, proposta, onboarding. Um geral e variações por serviço. Quem desenha a página é a Área do cliente; o sistema guarda o padrão | tipo (`envelope`, `proposta`, `onboarding`); serviço (variação, opcional); nome; conteúdo | Q-043, D-025, D-034 |
| **Formulário** | Um formulário de perguntas (por exemplo, o briefing de identidade visual) | nome; serviço (opcional); perguntas | LEVANTAMENTO §3.3 e §4 |
| **Resposta de formulário** | As respostas de um contato a um formulário. Viram fonte de dados (`{{briefing.…}}`) dos processos | formulário; contato; projeto (opcional); respostas; preenchida por (cliente ou você); enviada em | LEVANTAMENTO §3.3 |

**Follow-up** não é uma coisa nova: é uma **tarefa** ligada à oportunidade, com prazo e lembrete. Os "follow-ups para hoje" são as tarefas de follow-up com prazo hoje. As regras automáticas (dias sem resposta, número de aberturas) são **regras de lembrete** (LEVANTAMENTO §3.4).

```mermaid
erDiagram
  FUNIL ||--|{ ETAPA_FUNIL : "tem"
  OPORTUNIDADE }o--|| FUNIL : "está em"
  OPORTUNIDADE }o--o| ETAPA_FUNIL : "na coluna (se aberta)"
  OPORTUNIDADE ||--o{ PROPOSTA : "tem versões"
  PROPOSTA ||--|{ ITEM_COMERCIAL : "tem"
  PROPOSTA ||--o{ PARCELA : "tem"
  PROPOSTA ||--o{ ABERTURA_PROPOSTA : "registra"
  PROPOSTA }o--o| MODELO_CONDICOES : "partiu de"
  PROPOSTA }o--o| MODELO_PAGINA : "usa variação"
  ITEM_COMERCIAL }o--o| SERVICO : "refere"
  PROPOSTA ||--o| CONTRATO : "aceita, gera"
  FORMULARIO ||--o{ RESPOSTA_FORMULARIO : "recebe"
  RESPOSTA_FORMULARIO }o--|| CONTATO : "de"
  OPORTUNIDADE {
    ref contato
    ref funil
    ref etapa
    texto titulo
    numero valor_estimado
    texto situacao "aberta, ganha, perdida"
    texto motivo_perda
    data fechada_em
  }
  PROPOSTA {
    ref oportunidade
    numero versao
    texto estado "rascunho, enviada, aceita, recusada, substituida"
    texto nome_exibido
    texto_longo escopo
    texto prazo_entrega
    bool mostrar_valores_por_item
    data aceita_em
    json campos_extra
  }
  ITEM_COMERCIAL {
    ref proposta_ou_contrato
    ref servico
    ref projeto "o que nasceu dele"
    ref rotina "a do pacote"
    texto descricao
    numero quantidade
    numero valor
    texto periodicidade "opcional, informativa"
  }
  PARCELA {
    ref proposta_ou_contrato
    texto descricao
    numero valor
    data prazo
    bool paga
    data paga_em
    ref medicao "opcional"
    ref ajuste_origem "opcional"
  }
  ETAPA_FUNIL {
    texto nome
    numero ordem
    numero probabilidade
    numero dias_ate_parado
  }
```

- **Um contato pode ter várias oportunidades ao mesmo tempo, em funis diferentes.**
- **A oportunidade fica em uma etapa por vez enquanto está aberta; fechar ou perder tira o cartão do quadro e guarda o motivo.**
- **Uma proposta tem vários itens e parcelas livres; nenhuma condição comercial é fixa no código.**
- **Quando uma proposta é aceita, as outras versões da mesma oportunidade ficam "substituídas" e nasce um contrato em rascunho.**

### 3.4 Contratos e pagamentos

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Contrato** | O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa | contato; proposta de origem; título; estado (`rascunho`, `vigente`, `pausado`, `finalizado`, `cancelado`); início; fim (opcional); assinatura exigida (vem da configuração); assinado em; link do documento; visível ao cliente; campos personalizados. Itens e parcelas como na proposta | D-031, D-025, D-034, D-041 |
| **Previsão de entregáveis** | O que um item do contrato promete entregar. É opcional: consultoria pode não prever nada. Pode ser um **pacote por período** ("por mês, 6 imagens, 4 carrosséis e 2 vídeos": uma linha por tipo) ou uma **entrega única** ("1 site até 30/03") | item do contrato; tipo de entregável (opcional); descrição; quantidade; por período (mensal, semanal… ou vazio = entrega única); prazo (entrega única); preferência para o saldo (só pré-preenche o fechamento) | RC-05, D-038 |
| **Medição** | Uma medição do que foi entregue, para fechar e cobrar. **De período:** o fechamento de um pacote (previsto × entregue × extras, por tipo). **De entrega:** num contrato sem recorrência, numa data definida no contrato ou depois de entregas, parciais ou totais (D-043) | item do contrato; tipo (`periodo` ou `entrega`); período (tipo período); quando (tipo entrega: `data` ou `apos_entrega`); data prevista; entregáveis que ela espera (tipo entrega; alguns = parcial, todos = total, Q-084); situação (`aberta`, `fechada`); resultado do fechamento; fechada em e por quem | RC-05, D-038, D-043 |
| **Ajuste da medição** | Cada decisão sua no fechamento sobre uma diferença | medição; tipo de entregável; quantidade (+ ou −); decisão (passa para o próximo período, perde, compensa com um extra, cobra, ou outra); justificativa; período de destino (se passa adiante). Quando a decisão é "cobra", você adiciona a parcela no contrato (à mão ou por JSON), e ela aponta para este ajuste (Q-079) | D-038, D-043 |
| **Entregável do pacote** | **O complemento de contrato de um entregável**, como a publicação é o de rede social: diz de que pacote ou entrega única ele é, em que período, e se conta no pacote ou é extra. O entregável não sabe que ele existe (D-058) | entregável; item do contrato; período; relação com o pacote (`do_pacote` ou `extra`); motivo do extra (lista aberta ou "Outro"); ajuste que o trouxe (saldo passado adiante) | D-038, D-058 |
| **Modelo de estrutura de pastas** | A árvore padrão de pastas que o sistema cria no serviço de arquivos ligado (hoje, o Google Drive) | nome; árvore de pastas; quando criar (configuração, por exemplo no pagamento) | RC-08, Q-048 |

**Aviso de fim de vigência** não é uma coisa nova: é uma **regra de lembrete** sobre o fim do contrato (D-041). A antecedência é configurável: 30 dias por padrão (D-043).

**Fora do sistema (D-041):** contas a pagar, fluxo de caixa, contas, categorias, custos e margem, nota fiscal, impostos, renovação e reajuste automáticos. Por isso não há lançamentos, recorrência financeira, conta nem categoria financeira.

**Pagamento confirmado** não é uma coisa nova: é você marcar a **parcela** do contrato como **paga** (RC-10, D-041). Isso gera o evento do sistema "pagamento confirmado", que pode iniciar processos (onboarding, pasta no serviço de arquivos).

```mermaid
erDiagram
  CONTRATO ||--|{ ITEM_COMERCIAL : "tem"
  CONTRATO ||--o{ PARCELA : "tem"
  ITEM_COMERCIAL }o--o| PROJETO : "originou"
  ITEM_COMERCIAL }o--o| ROTINA : "rotina do pacote"
  ITEM_COMERCIAL ||--o{ PREVISAO_ENTREGAVEIS : "prevê"
  PREVISAO_ENTREGAVEIS }o--o| TIPO_ENTREGAVEL : "de que tipo"
  ITEM_COMERCIAL ||--o{ MEDICAO : "é medido em"
  MEDICAO ||--o{ AJUSTE_MEDICAO : "decisões"
  MEDICAO |o--o{ PARCELA : "libera"
  AJUSTE_MEDICAO |o--o| PARCELA : "cobrado em"
  MEDICAO }o--o{ ENTREGAVEL : "espera a entrega de"
  ENTREGAVEL_PACOTE }o--|| ENTREGAVEL : "complemento de contrato"
  ENTREGAVEL_PACOTE }o--|| ITEM_COMERCIAL : "previsto no pacote"
  ENTREGAVEL_PACOTE }o--o| AJUSTE_MEDICAO : "saldo passado adiante"
  CONTRATO {
    ref contato
    ref proposta_origem
    texto estado "rascunho, vigente, pausado, finalizado, cancelado"
    data inicio
    data fim
    bool assinatura_exigida
    data assinado_em
    link documento
    bool visivel_ao_cliente
    json campos_extra
  }
  PREVISAO_ENTREGAVEIS {
    ref item_comercial
    ref tipo "opcional"
    numero quantidade
    texto por_periodo "vazio = entrega única"
    data prazo
  }
  MEDICAO {
    ref item_comercial
    texto tipo "periodo ou entrega"
    texto periodo "tipo período"
    texto quando "data ou apos_entrega"
    data data_prevista
    texto situacao "aberta, fechada"
    json resultado
  }
  AJUSTE_MEDICAO {
    ref tipo
    numero quantidade "+ ou -"
    texto decisao "passa, perde, compensa, cobra, outra"
    texto_longo justificativa
  }
  ENTREGAVEL_PACOTE {
    ref entregavel
    ref item_comercial
    texto periodo "do pacote"
    texto relacao_pacote "do_pacote ou extra"
    texto motivo_extra "lista aberta ou Outro"
  }
```

- **Cada parcela do contrato tem prazo e a marcação de paga; confirmar o pagamento é marcar a parcela como paga.**
- **Nada é gerado sozinho: as mensalidades são parcelas que você cadastra no contrato (Q-078).**
- **Um contrato contínuo pode ser pausado ou finalizado (D-041). Pausado, a rotina do pacote não cria os previstos, e as parcelas ficam como estão; finalizado, o cliente vira ex-cliente se não tiver outro contrato ativo (D-043). Renovação e reajuste são manuais.**
- **O pacote é só previsão: qualquer combinação de tipos e quantidades, ou nenhuma.**
- **No fechamento do período, o sistema mostra a conta e você decide cada diferença; o que passa adiante entra no período seguinte; o extra cobrado vira uma parcela que você adiciona.**
- **Num contrato sem recorrência, a parcela vence depois de uma medição de entrega: numa data do contrato ou depois de entregas, parciais ou totais (D-043). Quando as entregas acontecem, o sistema avisa; quem fecha é você, e o prazo da parcela passa a ser a data do fechamento (você pode mudar, Q-084).**

### 3.5 Projetos e entregáveis

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Projeto** | Um trabalho para um cliente (Identidade visual e Site da mesma clínica são projetos diferentes) | contato; serviço (opcional); nome; descrição; estado (`planejado`, `em_andamento`, `pausado`, `finalizado`); início e fim previstos | Marco 01 §3.6, I-07, I-12 |
| **Link** | Pasta, arquivo de design, documento e outros links, do contato ou do projeto. O serviço de arquivos (hoje, o Google Drive) fica só no conector: dá para trocar sem mudar o núcleo (D-058) | dono (contato ou projeto); tipo (`pasta`, `design`, `documento`, `outro`; até a 1.72, `pasta_drive` e `figma`); título; descrição; endereço; identificador no serviço de arquivos (se criado pelo sistema); principal (sim ou não); registro de origem (o molde que criou a pasta, como tabela e registro) | I-11, RC-08, D-058 |
| **Nota** | Anotação geral ou aprendizado | dono (contato, projeto, Modelo de Processo ou processo aplicado); tipo (`anotacao`, `aprendizado`); texto; registro de origem (opcional, como tabela e registro: por exemplo, a reunião em que surgiu) | Marco 01 §3.6, D-010, D-058 |
| **Entregável** | **A unidade comum de tudo o que a empresa produz**, para clientes e para ela mesma: um post, um carrossel, um vídeo, um logo, um site, uma peça de papelaria. Pronto e sem data é **reserva** | dono (cliente ou empresa); projeto (opcional); área (se interno); marca (opcional); serviço; tipo (opcional); título; descrição; situação (`previsto`, `em_producao`, `pronto`, `entregue`, `cancelado`); data prevista (vazia + pronto = reserva); entregue em; válido até (opcional); ocorrência da rotina que o criou; processo que o produz; tarefa de que é saída; ponto de ancoragem que o aprova; link; visível ao cliente | D-038, D-034, §5.4. O pacote, o período e o extra ficam no **entregável do pacote**, do lado do contrato (D-058) |
| **Tipo de entregável** | Cadastro livre seu: imagem, carrossel, vídeo, logo, manual da marca, site, landing page, peça de papelaria… | nome; descrição; serviço padrão; ativo. Quais tipos viram publicação é uma configuração do social media (D-058) | D-038, D-058 |

```mermaid
erDiagram
  CONTATO ||--o{ PROJETO : "tem"
  PROJETO ||--o{ PROCESSO_APLICADO : "pode ter"
  PROJETO ||--o{ TAREFA : "tarefas avulsas"
  PROJETO ||--o{ LINK : "tem"
  PROJETO ||--o{ NOTA : "tem"
  CONTATO ||--o{ ENTREGAVEL : "é dono de"
  PROJETO ||--o{ ENTREGAVEL : "tem"
  ENTREGAVEL }o--o| TIPO_ENTREGAVEL : "é do tipo"
  ENTREGAVEL }o--o| OCORRENCIA : "criado pela rotina"
  ENTREGAVEL }o--o| PROCESSO_APLICADO : "produzido por"
  ENTREGAVEL }o--o| TAREFA : "saída de"
  ENTREGAVEL }o--o| PONTO_ANCORAGEM : "aprovado em"
  ENTREGAVEL ||--o| PUBLICACAO : "complemento de rede social"
  ENTREGAVEL ||--o{ COMENTARIO : "recebe"
  PROJETO {
    ref contato
    ref servico
    texto nome
    texto estado "planejado, em_andamento, pausado, finalizado"
    data inicio_previsto
    data fim_previsto
  }
  LINK {
    ref dono "contato ou projeto"
    texto tipo
    texto titulo
    link endereco
    texto id_externo "no serviço de arquivos"
    bool principal
  }
  NOTA {
    ref dono
    texto tipo "anotacao ou aprendizado"
    texto_longo texto
    ref registro_origem
  }
  ENTREGAVEL {
    ref dono "cliente ou empresa"
    ref tipo "opcional"
    texto situacao "previsto, em_producao, pronto, entregue, cancelado"
    data data_prevista "vazia + pronto = reserva"
    data entregue_em
    data valido_ate "opcional"
    bool visivel_ao_cliente
  }
  TIPO_ENTREGAVEL {
    texto nome
    ref servico_padrao
  }
```

- **Um cliente pode ter vários projetos; cada projeto pertence a um único cliente.**
- **Um projeto pode ter vários processos aplicados, tarefas avulsas, links, notas e entregáveis.**
- **Tudo o que a empresa produz é um entregável, no mesmo nível, para qualquer serviço; pronto e sem data é reserva.**
- **Um entregável é do pacote (conta no período) ou é extra, com um motivo; os motivos são uma lista aberta. Isso fica no entregável do pacote, do lado do contrato (D-058).**
- **O sistema guarda links e textos, não arquivos.**

### 3.6 Biblioteca: os moldes

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Serviço** | O catálogo do que a empresa faz. **Cadastro livre, que começa vazio.** No exemplo da Agência Exemplo: Identidade visual; Social media; Sites e landing pages; Vídeos; Papelaria digital. Desde a 1.73 fica na Biblioteca, com os moldes: o núcleo usa o serviço para escolher o processo, e a página da proposta escolhe a variação dela pelo serviço (D-058) | nome; descrição; Modelo de Processo que executa o serviço; ativo | Q-033, D-031, D-058 |
| **Modelo de Tarefa** | A identidade de um molde de tarefa ("Gerar legenda", "Ajuste pontual", "Follow-up") | nome; situação (ativo ou arquivado); versão atual | D-014, I-09 |
| **Versão do Modelo de Tarefa** | Uma versão **imutável** do contrato da tarefa. A atual vale para o que é novo; as anteriores são histórico (Q-088) | modelo; número; objetivo; entradas (chave, tipo, obrigatória, processo que a produz); saídas; passos (ferramenta, instruções para pessoa, instruções para IA, o que produz); critérios de qualidade; duração padrão; modo padrão (`manual`); apta para IA; usa Skills (padrão sim); efeitos sobre registros (criar proposta, criar entregáveis, aplicar processo…); **contexto padrão** (`novo` ou `continua`, padrão `novo`); **modelo de IA** (da lista das Configurações, opcional); **tentativas da IA** (padrão 1); publicada em; nota da mudança | D-016, D-018, D-019, D-024, D-029, D-032, D-051, D-054, §11 |
| **Modelo de Processo** | A identidade de um molde de processo ("Gerar post", "Onboarding de cliente", "Identidade visual") | nome; descrição; **setor** (a área interna a que o processo pertence, opcional; os processos de cada setor seguem a mesma estrutura, D-058); situação; versão atual | D-014, D-058 |
| **Versão do Modelo de Processo** | Uma versão **imutável** do processo. A atual é a que se aplica; as anteriores são histórico (Q-088) | modelo; número; parâmetros; sequência (tarefas, com as ligações de dados, e pontos de ancoragem, com itens de validação, foco e prazo de validação); dono padrão (a empresa, com a área, ou vazio para escolher ao aplicar, D-037); agendamento padrão (âncora, origem da âncora, direção, tipo de prazo); **processos ligados** (o modelo de cada processo que nasce ligado a este, com o tipo de ligação, a folga e os parâmetros, D-049); publicada em; nota da mudança | D-013, D-015, D-033, D-037, D-049, §11 |
| **Skill** | Pasta com `SKILL.md` no repositório, cadastrada no sistema | nome; descrição; caminho no repositório; conteúdo publicado (atualizado a cada envio ao GitHub); versão (o *commit*) | D-032 |
| **Ferramenta** | O catálogo de ferramentas dos passos | nome; tipo (design, texto, imagem, vídeo…); link; conector (opcional) | D-019 |
| **Fonte de dados** | O catálogo do que os processos podem referenciar com `{{fonte.caminho}}` (contato, marca, projeto, entregável, proposta, contrato, briefing, empresa…). Quem resolve cada caminho é o código; o catálogo serve ao editor e à validação | chave; descrição; caminhos disponíveis | Fontes de dados, P7 |
| **Área interna** | Os **setores** da empresa, que ela mesma cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing). Cada setor carrega o seu conjunto de processos, internos e de clientes (D-058) | nome; ativa | D-017, Q-032, D-058 |
| **Gatilho por evento** | A regra "quando acontecer X, aplique o processo Y" | tipo de evento (pagamento confirmado, proposta aceita, etapa mudou…); filtro (por exemplo, um serviço); Modelo de Processo; como preencher dono, projeto, parâmetros e âncora; ativo | D-024 |

```mermaid
erDiagram
  MODELO_TAREFA ||--|{ VERSAO_MODELO_TAREFA : "tem"
  MODELO_PROCESSO ||--|{ VERSAO_MODELO_PROCESSO : "tem"
  VERSAO_MODELO_PROCESSO }o--o{ MODELO_TAREFA : "sequência de"
  VERSAO_MODELO_TAREFA }o--o{ SKILL : "usa"
  VERSAO_MODELO_TAREFA }o--o{ FERRAMENTA : "passos usam"
  VERSAO_MODELO_PROCESSO }o--o| AREA_INTERNA : "área padrão"
  VERSAO_MODELO_PROCESSO }o--o{ FONTE_DADOS : "referencia"
  GATILHO_EVENTO }o--|| MODELO_PROCESSO : "aplica"
  SERVICO }o--o| MODELO_PROCESSO : "executado por"
  MODELO_PROCESSO }o--o| AREA_INTERNA : "setor"
  VERSAO_MODELO_TAREFA {
    numero numero
    texto_longo objetivo
    json entradas
    json saidas
    json passos
    json criterios_qualidade
    numero duracao_padrao
    texto modo_padrao "manual"
    bool apta_para_ia
    bool usa_skills "padrão sim"
    json efeitos
    texto contexto_padrao "novo ou continua"
    texto modelo_ia "opcional"
    numero tentativas_ia "padrão 1"
  }
  VERSAO_MODELO_PROCESSO {
    numero numero
    json parametros
    json sequencia "tarefas, ligações e pontos"
    texto dono_padrao "empresa ou vazio"
    json agendamento_padrao "âncora, origem, direção, tipo de prazo"
    json processos_ligados "modelo, tipo, folga, parâmetros"
  }
  SKILL {
    texto nome
    texto caminho_repositorio
    texto_longo conteudo_publicado
    texto versao_commit
  }
  GATILHO_EVENTO {
    texto tipo_evento
    json filtro
    json preenchimento
  }
```

- **Molde e uso são coisas separadas: mudar um molde cria uma versão nova e nunca altera o que já está rodando.** *(17/12/2026, Q-088: cada molde tem uma versão só que vale, a atual; as anteriores são histórico. Um Modelo de Processo usa sempre a versão atual de cada Modelo de Tarefa; o processo aplicado guarda a versão que usou.)*
- **Um Modelo de Processo é uma sequência de Modelos de Tarefa e pontos de ancoragem; um Modelo de Tarefa pode estar em vários processos e também ser usado sozinho.**
- **A ferramenta e as Skills ficam na tarefa, não no processo.**

### 3.7 Execução: os processos em uso

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Processo aplicado** | A cópia de uma versão de um Modelo de Processo, em uso | versão do modelo; cópia congelada (snapshot); **dono** (contato: cliente ou empresa); projeto (opcional); área (obrigatória quando o dono é a empresa); parâmetros; estado (`planejado`, `em_andamento`, `concluido`, `dispensado`: este último validado em P-2); motivo da dispensa; agendamento efetivo (âncora, origem, direção, tipo de prazo, data da âncora); início; prazo final; prioridade; data-meta (backlog); **de onde veio** (manual, ocorrência de rotina, gatilho por evento, efeito de outra tarefa, item de sugestão, **ligação com outro processo**); **evento que o disparou** (quando veio de um gatilho: o mesmo evento nunca aplica o mesmo gatilho duas vezes, achado A-2); **ligação que o criou** (quando veio de uma ligação, D-049); registro de origem (por exemplo, o entregável que ancora o "Gerar post", D-038); **nível** (camada rasa: 0 = trabalho; sobe 1 quando nasce de efeito ou de ligação de outro processo, até o máximo das Configurações, D-048). A origem da âncora também pode ser `ligacao`: a data vem do outro processo, mais a folga (D-049) | D-013, D-017, D-024, D-027, D-033, D-048, D-049 |
| **Ajuste** | Cada desvio em relação ao molde | processo aplicado; operação (adicionar ou remover tarefa ou ponto, alterar prazo (inclusive tirar o prazo de um ponto), alterar modo, desativar Skills, liberar ponto à força, alterar os testes de um ponto, alterar o contexto, o modelo de IA ou as tentativas da IA de uma tarefa, ligar a outro processo); alvo; valor; justificativa; por onde veio (editor, texto, JSON, sugestão) | D-013, D-029, D-032, D-042, D-049, D-051, D-053, D-054 |
| **Tarefa** | Uma unidade de trabalho em uso, dentro de um processo aplicado **ou avulsa** | processo aplicado (ou, se avulsa: dono, projeto, área e o registro de origem, como tabela e registro: por exemplo, a negociação de um follow-up, D-058); versão do Modelo de Tarefa; apelido e posição; estado (`bloqueada`, `pronta`, `aguardando_entrada`, `em_andamento`, `concluida`, `concluida_por_ia`, `dispensada`: este último validado em P-2); motivo da dispensa; modo (`manual` ou `ia`); prazo; início previsto; prioridade; responsável; estimativa; entradas resolvidas; saídas; entrada que falta e processo que a produz; reservada por; reservada até; usa Skills; **contexto** efetivo (`novo` ou `continua`, e as tarefas anteriores incluídas, D-051); **modelo de IA**; **tentativas da IA** e quantas já foram usadas (D-054); motivo da última falha; motivo da reabertura (quando um teste do ponto a devolve, D-042) | D-014, D-018, D-027, D-029, D-042, D-051, D-054, D-005 item 6 |
| **Ponto de ancoragem** | O ponto de controle em uso, que trava o trecho seguinte | processo aplicado; **nome** (copiado do molde, achado A-6); apelido e posição; estado (`inativo`, `aguardando_validacao`, `aprovado`, `reprovado`, `liberado_forcado`, `parado`); foco (tarefas críticas do trecho); prazo de validação (**opcional**, D-053); tentativas (só as reprovações suas); motivo da última reprovação; **acompanhamento dos testes** (por hook: tentativas usadas, se passou, última falha; vazio se o ponto não tem testes); **preparo** (o que o agente juntou para você decidir: resumo, opções, recomendação e motivo, D-053) e quando foi preparado; liberado por (você ou, num ponto com testes configurados, o sistema) e quando. "Vencido" não é coluna: é o prazo que passou | D-013, D-027, D-042, D-053 |
| **Item de validação** | Cada conferência dentro do ponto | ponto; texto; origem (`usuario` ou `cliente`); cumprido (sim ou não); decidido por e quando; comentário | D-014, D-034 |
| **Execução** | O registro de cada vez que alguém trabalha numa tarefa (você ou o agente). Uma tarefa pode ter várias: por exemplo, o agente falha e depois você faz à mão | tarefa; ator; sessão do agente (se houver); início; fim; resultado (`entregue`, `falhou`, `interrompida`); entradas usadas; saídas; **ferramenta de IA** (da lista de ferramentas de IA, que você edita, por exemplo `claude_code` ou `codex`; só quando foi o agente, D-058); **modelo** de IA usado; **consumo** (o que a ferramenta informar, opcional: nenhuma regra depende dele); ferramenta do passo e prompt usados; motivo da falha | D-018, D-020, D-051, D-052, §11 |
| **Resultado de teste** | Cada vez que um hook de um ponto roda: é o histórico do loop de correção e a prova do que foi checado | ponto; hook (nome); tentativa; passou (sim ou não); motivo (o que falhou); tarefas devolvidas; quando | D-042 |
| **Sessão do agente** | Um período de trabalho do agente na fila (até a versão 1.64, "Sessão do Claude") | ator; **ferramenta** (da lista de ferramentas de IA, D-058); como foi acionada (`aviso` do sistema, `mensagem` sua pelo celular, `botao` "Aprovar e continuar", `rotina`; sempre o agente da ferramenta escolhida, D-058); início; fim; quantas tarefas fez; por que parou (ponto de ancoragem, passo humano, entrada faltando, limite por sessão, fila vazia) | D-020, D-023, D-052, D-058 |
| **Ligação entre processos** | A dependência entre dois processos aplicados, no padrão do MS Project: B começa ou termina conforme A começa ou termina, com folga em dias | processo anterior (A); processo seguinte (B); tipo (`termino_inicio`, `inicio_inicio`, `termino_termino`, `inicio_termino`); folga em dias (pode ser negativa; padrão 0); origem (`modelo`, `ajuste` ou `sugestao`); quando a condição se cumpriu | D-049 |

```mermaid
erDiagram
  VERSAO_MODELO_PROCESSO ||--o{ PROCESSO_APLICADO : "aplicado como"
  CONTATO ||--o{ PROCESSO_APLICADO : "é dono de"
  PROCESSO_APLICADO }o--o| PROJETO : "dentro de"
  PROCESSO_APLICADO }o--o| AREA_INTERNA : "área (se interno)"
  PROCESSO_APLICADO ||--o{ AJUSTE : "tem"
  EVENTO_SISTEMA |o--o{ PROCESSO_APLICADO : "disparou"
  PROCESSO_APLICADO ||--|{ TAREFA : "tem"
  PROCESSO_APLICADO ||--o{ PONTO_ANCORAGEM : "tem"
  PONTO_ANCORAGEM ||--o{ ITEM_VALIDACAO : "tem"
  PONTO_ANCORAGEM ||--o{ RESULTADO_TESTE : "registra"
  VERSAO_MODELO_TAREFA ||--o{ TAREFA : "molde de"
  TAREFA ||--o{ EXECUCAO : "tem"
  SESSAO_AGENTE ||--o{ EXECUCAO : "fez"
  PROCESSO_APLICADO ||--o{ LIGACAO_PROCESSO : "anterior em"
  PROCESSO_APLICADO ||--o{ LIGACAO_PROCESSO : "seguinte em"
  LIGACAO_PROCESSO |o--o{ PROCESSO_APLICADO : "criou"
  TAREFA |o--o{ PROCESSO_APLICADO : "efeito: aplica"
  PROCESSO_APLICADO {
    ref versao_modelo
    json snapshot
    ref dono "contato: cliente ou empresa"
    ref projeto "opcional"
    ref area "obrigatória se interno"
    json parametros
    texto estado "planejado, em_andamento, concluido, dispensado"
    json agendamento "âncora, origem, direção, tipo de prazo"
    data prazo_final
    numero prioridade
    data data_meta "backlog"
    json de_onde_veio
    numero nivel "camada rasa"
  }
  TAREFA {
    ref processo_aplicado "ou avulsa"
    texto estado
    texto modo "manual ou ia"
    data prazo
    data inicio_previsto
    json entradas_resolvidas
    json saidas
    ref reservada_por
    data reservada_ate
    json contexto "novo ou continua, incluir"
    texto modelo_ia
    numero tentativas_ia
    numero tentativas_ia_usadas
  }
  PONTO_ANCORAGEM {
    texto estado
    json foco
    numero tentativas
    data prazo_validacao "opcional"
    json acompanhamento_testes
    json preparo "resumo, opções, recomendação"
  }
  RESULTADO_TESTE {
    texto hook
    numero tentativa
    bool passou
    texto motivo
  }
  ITEM_VALIDACAO {
    texto texto
    texto origem "usuario ou cliente"
    bool cumprido
  }
  EXECUCAO {
    ref ator
    data inicio
    data fim
    texto resultado
    json entradas_usadas
    json saidas
    texto ferramenta "claude_code ou codex"
    texto modelo
    json consumo
    texto_longo prompt_usado
  }
  SESSAO_AGENTE {
    texto ferramenta "claude_code ou codex"
    texto acionada_por
    numero tarefas_feitas
    texto motivo_parada
  }
  LIGACAO_PROCESSO {
    texto tipo "TI, II, TT, IT"
    numero folga_dias
    texto origem "modelo, ajuste, sugestao"
    data cumprida_em
  }
```

- **Cada processo aplicado nasce de uma versão de um molde e não muda se o molde mudar; todo desvio é um ajuste com justificativa.**
- **Todo processo aplicado tem um dono (um cliente ou a empresa); o projeto é opcional; o trabalho da empresa sempre tem uma área.**
- **A fila do agente é: tarefas prontas em modo IA, sem reserva válida.**
- **Só você libera pontos de ancoragem; a resposta do cliente entra como um item de validação, nunca libera sozinha.** *(Exceção da D-042, validada: o sistema libera um ponto sem itens manuais quando todos os testes passam, só se você configurou o ponto assim. Os testes vêm desligados.)*
- **Dois processos podem ser ligados como no MS Project (término→início, início→início, término→término, início→término), com folga em dias. A ligação nunca liga um processo a ele mesmo, nunca forma um ciclo, e um processo criado por ligação ou efeito sobe um nível, até o máximo das Configurações (camada rasa, D-048 e D-049).**
- **O erro é da tarefa: a tarefa que falha volta para a fila até esgotar as tentativas da IA e depois segue em modo manual; o processo continua aberto (D-054).**

> **Testes nos pontos (D-042, validada em 17/12/2026):** vêm **desligados**. Só existem num ponto se você configurar, na versão do Modelo de Processo ou por um ajuste (`alterar_testes`). Sem testes, o ponto funciona como antes. A configuração é dado do processo (P13); o formato está em `MODELO_PROCESSOS_E_TAREFAS.md` §3b.

### 3.8 Agenda

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Rotina** | O trabalho que se repete | o que aplica (um Modelo de Processo **ou** um Modelo de Tarefa); dono; projeto (opcional); área (se interno); parâmetros; recorrência (diária; semanal "até quarta"; mensal "até o dia X"); início; fim; ativa | I-38, D-017, D-033. A rotina de um pacote é indicada pelo item do contrato (D-058) |
| **Ocorrência** | Cada vez que a rotina gerou trabalho. A chave "rotina + período" é única: nunca duplica | rotina; período; o processo aplicado ou a tarefa gerada. Atrasada é calculada pelo prazo; uma atrasada não impede a próxima | I-39, I-40, §7 item 7 |
| **Compromisso** | O que tem hora marcada: reunião, ligação, gravação, evento independente | título; descrição; início; fim; dia inteiro; fuso; recorrência (opcional); lembretes; participantes; local ou link; vínculo opcional (contato, projeto, processo aplicado, tarefa ou outro registro, como tabela e registro: por exemplo, uma negociação, D-058); identificador externo (para a futura ligação com a agenda de fora, hoje o Google Agenda) | I-30 a I-34 |

O **calendário não é uma coisa guardada**: é uma tela que junta compromissos, prazos de tarefas e de processos, ocorrências, entregáveis com data (inclusive os posts) e reuniões. A **reserva** (entregáveis prontos sem data) aparece numa gaveta ao lado, de onde se arrasta um item para um dia (D-038). Cada prazo é guardado em um só lugar. As regras por estado do projeto (pausado esconde prazos; finalizado não gera pendências) são regras de exibição (I-35). O **backlog** também é uma tela: os processos sem âncora, com prioridade e data-meta.

```mermaid
erDiagram
  ROTINA }o--o| MODELO_PROCESSO : "aplica"
  ROTINA }o--o| MODELO_TAREFA : "ou aplica"
  CONTATO ||--o{ ROTINA : "é dono de"
  ROTINA ||--o{ OCORRENCIA : "gera por período"
  OCORRENCIA ||--o| PROCESSO_APLICADO : "é um"
  OCORRENCIA ||--o| TAREFA : "ou uma"
  COMPROMISSO }o--o| CONTATO : "com"
  COMPROMISSO }o--o| PROJETO : "sobre"
  COMPROMISSO }o--o| TAREFA : "ligado a"
  ROTINA {
    ref modelo "processo ou tarefa"
    ref dono
    ref area
    json recorrencia
    bool ativa
  }
  OCORRENCIA {
    ref rotina
    texto periodo "chave única com a rotina"
  }
  COMPROMISSO {
    texto titulo
    data inicio
    data fim
    bool dia_inteiro
    texto fuso
    json recorrencia
    json participantes
    texto id_externo
  }
```

- **Uma rotina gera um único processo aplicado (ou tarefa) por período, nunca dois.**
- **O prazo de uma tarefa é guardado só na tarefa; o calendário apenas o mostra.**
- **Uma ocorrência atrasada continua pendente e não impede a seguinte.**

### 3.9 Social media

**Opcional, em duas partes independentes** (21/12/2026), cada uma ligada ou desligada nas Configurações: social media da empresa (a marca da própria empresa, começa ligado) e social media para clientes (as marcas dos clientes, começa desligado). Nenhuma outra coisa do sistema depende destas quatro; desligar não apaga nada, os dados só deixam de aparecer.

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Tipo de conteúdo** | Os tipos de post de uma marca | marca; nome; descrição | D-030 |
| **Pilar** | Os temas de uma marca | marca; nome; descrição; proporção-alvo (opcional) | D-030 |
| **Regra de alternância** | Uma regra sobre a distribuição dos conteúdos ("não repetir o tipo em dias seguidos") | marca; tipo de regra; parâmetros; ativa | D-030 |
| **Publicação** | **O complemento de rede social de um entregável** (D-038). Datas, situação, marca, formato (o tipo de entregável) e o processo que produz ficam no entregável; aqui fica só o que é de rede social | entregável (um para um); rede (Instagram no MVP); perfil; tipo de conteúdo; pilar; legenda; descrição do visual; link da publicação; métricas (curtidas, comentários, salvos, todas opcionais e configuráveis); métricas atualizadas em | D-030, D-038 |

```mermaid
erDiagram
  MARCA ||--o{ TIPO_CONTEUDO : "define"
  MARCA ||--o{ PILAR : "define"
  MARCA ||--o{ REGRA_ALTERNANCIA : "define"
  MARCA ||--o{ ENTREGAVEL : "tem"
  ENTREGAVEL ||--o| PUBLICACAO : "complemento"
  PUBLICACAO }o--o| TIPO_CONTEUDO : "é do"
  PUBLICACAO }o--o| PILAR : "é do"
  PUBLICACAO {
    ref entregavel "um para um"
    texto rede
    texto_longo legenda
    texto_longo descricao_visual
    link link_publicacao
    json metricas "opcionais"
  }
  REGRA_ALTERNANCIA {
    texto tipo_regra
    json parametros
  }
```

- **Cada marca tem os seus tipos, pilares e regras de alternância; o sistema avisa quando a agenda de publicações quebra uma regra.**
- **A rotina do pacote cria os entregáveis previstos do mês; a agenda mensal dá a cada um a data, o tipo de conteúdo e o pilar; cada post com data aplica o seu "Gerar post", contando para trás a partir dela.**
- **Um post pronto sem data fica na reserva; a regra de alternância é conferida quando ele ganha uma data.**
- **Métricas são opcionais; o histórico de publicações é a base para o agente sugerir pautas sem repetir.**

### 3.10 Reuniões

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Reunião** | Uma conversa assistida com o agente | data e hora; assunto; estado (`aberta`, `encerrada`); briefing usado (o retrato do que o sistema mandou); ata; sugestão gerada; compromisso no calendário (opcional) | D-010 |
| **Decisão** | Uma decisão de negócio | texto; estado (`proposta`, `validada`, `substituida`); reunião de origem; substituída por; ligação opcional (contato, projeto, Modelo de Processo) | D-010 |
| **Pergunta em aberto** | Uma dúvida que ficou de uma reunião e volta no briefing seguinte | texto; estado (`aberta`, `respondida`, `descartada`); reunião de origem; resposta; respondida em | D-010 §4, §9 |

As notas de aprendizado são **Notas** do tipo `aprendizado` (bloco 3.5). As tarefas e os compromissos decididos numa reunião chegam como itens da sugestão e, aprovados, viram tarefas e compromissos normais; o histórico guarda a sugestão da reunião, e a nota guarda a reunião como registro de origem (D-058).

```mermaid
erDiagram
  REUNIAO ||--o{ DECISAO : "gera"
  REUNIAO ||--o{ PERGUNTA_ABERTA : "deixa"
  REUNIAO ||--o| SUGESTAO : "gera"
  REUNIAO |o--o| COMPROMISSO : "aparece como"
  DECISAO |o--o| DECISAO : "substitui"
  REUNIAO {
    data momento
    texto assunto
    texto estado "aberta, encerrada"
    json briefing_usado
    texto_longo ata
  }
  DECISAO {
    texto_longo texto
    texto estado "proposta, validada, substituida"
  }
  PERGUNTA_ABERTA {
    texto_longo texto
    texto estado "aberta, respondida, descartada"
    texto_longo resposta
  }
```

- **Uma reunião gera, no máximo, uma sugestão; nada muda no sistema até você aprovar.**
- **As perguntas que ficam em aberto voltam no briefing da reunião seguinte.**
- **Uma decisão nunca é apagada: quando muda, é substituída por outra.**

### 3.11 Área do cliente: só a preparação

A Área do cliente é um app separado, fora do MVP (D-034). O banco já nasce pronto para ela:

| O que a Área vai precisar | Onde já está |
|---|---|
| Conta do cliente (uma por cliente, um nível só) | **Ator** `cliente_externo` ligado ao **contato** + **Credencial** `login_cliente` |
| Link de proposta para lead | **Credencial** `link_proposta`, com alvo na proposta |
| Propostas e aberturas | **Proposta** e **Abertura da proposta** |
| Cópias de contratos | **Contrato**, com link do documento e "visível ao cliente" |
| Links de resultados | **Entregável**, com "visível ao cliente" |
| Aprovações | **Item de validação** com origem `cliente`, no ponto ligado ao entregável |
| Comentários e pedidos de revisão | **Comentário** (abaixo) |
| Briefing preenchido pelo cliente | **Resposta de formulário** |

| Coisa | O que é | Dados principais | Origem |
|---|---|---|---|
| **Comentário** | Uma observação sobre um entregável | entregável; autor (ator, inclusive o cliente); texto; pede revisão (sim ou não); resolvido em | §5.4, D-034 |

- **O cliente só enxerga o que é dele, e tudo passa pela API.**
- **O pedido de revisão do cliente alimenta o "refazer as tarefas escolhidas", mas quem decide é você.**

---

## 4. As três rodadas de revisão

> **Registro histórico (08/12/2026).** Os achados abaixo valem como história da montagem. Os financeiros (A-01 e C-03, sobre lançamentos e recorrência financeira) foram superados pela D-041: hoje só existem parcelas com a marcação de paga (§3.4). O C-02 (gatilho da parcela num ponto) foi superado pela D-043: a parcela vence por data ou depois de uma medição de entrega.

### 4.1 Rodada 1 — montagem a partir dos requisitos

**O que estava errado na versão 1:**
- Ela só **nomeava** as coisas. Não dizia **que dados** cada uma guarda, então não dava para conferir se a modelagem atendia ao que foi decidido.
- Os blocos apareciam em **9 diagramas soltos**, e um mapa geral só com os nomes dos blocos. As ligações entre os blocos (por exemplo, contato → processo aplicado, contrato → lançamento) não apareciam em lugar nenhum.
- Ela foi escrita a partir da memória da conversa, e não de uma releitura das especificações. Por isso **faltavam cerca de 25 itens já decididos**.

**O que foi feito:** reli todas as especificações e listei **76 requisitos de dados**, cada um com a sua origem (Anexo A). O modelo foi montado a partir dessa lista.

**Entraram nesta rodada** (faltavam na versão 1):

| Coisa ou dado | Por que é exigido |
|---|---|
| Credencial de acesso | Tokens distintos para interface, MCP, canal e cliente (§12, D-023, D-034) |
| Evento do sistema | O canal lê `/api/eventos?desde=…` (D-023); os gatilhos por evento precisam de uma fila (D-024) |
| Gatilho por evento | "Pagamento confirmado → Onboarding" é regra do sistema (D-024) |
| Fonte de dados (catálogo) | Está na lista de entidades da especificação (§5) |
| Sessão do Claude | Limite de tarefas por execução e "registrar onde cada execução parou" (D-020) |
| Modelo de página, Formulário, Resposta de formulário | Assets da proposta e briefing do onboarding (RC-03, LEVANTAMENTO §3.3 e §4) |
| Modelo de estrutura de pastas | Pastas padrão no Drive (RC-08, Q-048) |
| Pergunta em aberto | A ata registra perguntas, e o briefing as traz de volta (D-010) |
| Link e Nota também no **contato** | A página do cliente tem link da pasta e observações (Marco 01 §3.5) |
| Dados do compromisso compatíveis com o Google Agenda | Dia inteiro, fuso, recorrência, participantes, identificador externo (Marco 01 §3.3, I-34) |
| Prioridade, responsável, estimativa e bloqueio na tarefa | "Dados para priorizar" (D-005, item 6) |
| Início previsto da tarefa | Agendamento para trás: o sistema calcula quando cada tarefa precisa começar (D-033) |
| Entrega ligada à publicação e ao ponto | Comentários em "saída de tarefa ou Publicação" (§5.4); aprovação do cliente vira item de validação (D-034) |
| De onde veio o processo aplicado | Manual, rotina, evento, efeito de outra tarefa ou sugestão (D-017, D-024, D-033) |

### 4.2 Rodada 2 — cobertura, requisito por requisito

Cada requisito do Anexo A foi conferido: "em que coisa e em que dado isso fica guardado?". Achados e correções:

| # | Achado | Correção |
|---|---|---|
| A-01 | **Contratos recorrentes não geravam cobrança.** O social media contínuo (R$ X por mês) não tinha como virar um lançamento a receber todo mês, e as despesas fixas também não | Nova coisa: **Recorrência financeira**, que gera um lançamento por período com chave única (nunca duplica) |
| A-02 | **Conflito entre decisões validadas:** a ocorrência de rotina pode ser **dispensada** (Marco 01, I-39 e I-40, vigentes), mas os estados validados de processo e tarefa (D-027) não têm "dispensado" | Proposta de um estado `dispensado`, só por ação sua e com justificativa. **Precisa da sua decisão (P-2)** |
| A-03 | **Conflito: onde fica a ficha do cliente.** O Marco 01 (I-28) guarda a ficha como arquivo no Drive. Mas o Claude **não tem** conector do Drive (D-032) e lê tudo pelo MCP; e "textos ficam no banco" (D-027). Com a ficha no Drive, o Claude não conseguiria lê-la | A ficha vira **texto no contato** (e a descrição da identidade visual, texto na marca). Arquivos visuais continuam no Drive, com link. **Precisa da sua decisão (P-5)** |
| A-04 | **Nome repetido: "Proposta".** O glossário usa "Proposta" para mudanças preparadas pelo agente, e o comercial usa "Proposta" para a proposta ao cliente | "Proposta" fica **só** para o comercial. As mudanças preparadas pelo Claude passam a se chamar **sugestão** (nome escolhido pelo usuário, P-6 validado) |
| A-05 | **Nome repetido: "Execução".** No Marco 01, "Execuções" é a tela das ocorrências de rotina; na especificação (§5), "Execução" é cada tentativa de fazer uma tarefa | Proposta inicial: renomear o registro para "tentativa". **O usuário não viu ganho na troca:** o registro continua se chamando **Execução**, e a tela mantém o nome aprovado. Se atrapalhar, revê-se na fase de telas (P-6) |
| A-06 | Duas formas de dizer "interno": a empresa como contato interno (D-030) e a área (D-017), sem ligação entre elas | **Regra do dono:** todo trabalho tem um contato dono; interno = a empresa como dona, mais a área obrigatória (P-1) |
| A-07 | A tarefa avulsa não tinha dono quando era interna (sem projeto e sem área) | A tarefa avulsa segue a mesma regra do dono do processo aplicado |
| A-08 | O cliente ativo precisa aparecer destacado na lista (Marco 01 §3.5) | Resolvido pela **situação** do contato (`cliente` = ativo) |
| A-09 | O canal precisa de uma sequência confiável para "o que há de novo desde o cursor" | O **evento do sistema** tem um número de ordem crescente |
| A-10 | A configuração de medição precisa contar "publicações da marca X" ou "processos concluídos do modelo Y" | O "o que contar" é uma regra configurável, com filtros por marca, modelo e dono |
| A-11 | As métricas e os formatos de publicação são listas configuráveis (D-030) | Ficam nas **Configurações** (não viram cadastros próprios) |
| A-12 | Campos personalizados podem ser úteis em mais lugares do que contato, proposta e contrato | A definição diz a que coisa se aplica; qualquer coisa pode recebê-los, sem mudar o banco |

### 4.3 Rodada 3 — cenários de ponta a ponta

Simulei o uso real em 11 cenários (passo a passo no Anexo B). Achados e correções:

| # | Cenário | Achado | Correção |
|---|---|---|---|
| C-01 | Venda até onboarding | O processo de **onboarding** roda antes de existir projeto. Com "processo aplicado sempre dentro de um projeto", ele não teria onde ficar | Confirma a regra do dono: o processo pertence ao **cliente**, e o projeto é **opcional** |
| C-02 | Venda até onboarding | A parcela "na aprovação do layout" aponta para um ponto de ancoragem **que ainda não existe** quando o contrato é feito | O gatilho da parcela é guardado como **regra** (tipo de evento e filtro), e não como ligação direta. Quando o ponto é aprovado, o sistema encontra a parcela e define o vencimento |
| C-03 | Venda até onboarding | O cliente pode pagar a primeira parcela antes de você revisar o contrato | Os lançamentos a receber nascem no **aceite**, a partir das parcelas, e acompanham as mudanças da parcela enquanto não forem pagos. O pagamento não depende do contrato estar vigente |
| C-04 | Social media contínuo | Quando o contrato acaba ou o projeto é pausado, a rotina mensal continuaria gerando trabalho | A rotina tem **fim** e **projeto**. Regra: projeto pausado ou finalizado não gera ocorrências |
| C-05 | Social media contínuo | A publicação tem duas ligações com processos: o que a **planejou** (agenda) e o que a **produz** (gerar post) | As duas ficam registradas na publicação |
| C-06 | Fila do Claude | A entrega do Claude precisa ser idempotente: a mesma entrega duas vezes não pode duplicar | A entrega só é aceita se a tarefa estiver `em_andamento` e reservada pelo mesmo ator (escrita condicional, BM-07). A segunda chamada não altera nada |
| C-07 | Fila do Claude | O limite de 10 tarefas por sessão precisa de uma contagem | A **Sessão do Claude** conta as tarefas e registra por que parou |
| C-08 | Área do cliente | A aprovação do cliente numa entrega precisa saber em que ponto de ancoragem entrar | A **entrega** aponta (opcionalmente) para o ponto que a aprova |
| C-09 | Parcerias (2027) | Uma parceria fechada não torna o contato "cliente" | Primeira proposta: situação `parceiro`. **Decisão do usuário (P-3):** o parceiro é cliente (recebe um projeto sem dinheiro envolvido), com a etiqueta `parceiro` |
| C-10 | Reunião | As perguntas da última reunião precisam voltar no briefing | Coberto pela **Pergunta em aberto** (rodada 1) |
| C-11 | Trocar de banco | Conferi se algo do modelo prende ao D1 | Nada: JSON, identificadores em texto e colunas geradas existem também no Postgres. Sem *triggers* e sem regra no banco (D-036) |

---

## 5. Pontos que precisam da sua decisão

Situação em 08/12/2026, 22h54: **os seis estão validados.** As respostas estão registradas no D-037.

### P-1 — Onde fica o trabalho interno da empresa · ✅ validado
Todo processo e toda tarefa ficam ligados a alguém: ao **cliente**, ou à **própria empresa** quando o trabalho é interno. O **projeto é opcional**. Quando o trabalho é da empresa, ele tem uma **área** (Marketing, Comercial, Administrativo).

**Exemplos:**
- "Gerar post" da própria empresa → Agência Exemplo, área Marketing, sem projeto.
- "Onboarding" → Clínica X, sem projeto (ele roda antes de existir projeto e é ele que cria os projetos).
- "Criar logo" → Clínica X, projeto Identidade visual.

### P-2 — Pular uma rotina numa semana · ✅ validado
Processo aplicado e tarefa ganham o status **"dispensado"**, que só você usa, informando o motivo. Concilia o Marco 01 (I-39, I-40) com os estados validados no D-027.

**Exemplo:** numa semana de feriado, você dispensa a prospecção daquela segunda. Na segunda seguinte, ela aparece normalmente.

### P-3 — Parceiros · ✅ validado
A estratégia é fazer um projeto **sem dinheiro envolvido** para um parceiro, como vitrine dos serviços. Por isso:
- o contato é **cliente** (recebe projeto, processos, entregas e aprovações como qualquer cliente);
- o contato ganha a **etiqueta** `parceiro`. As etiquetas são livres e a lista fica nas Configurações;
- a negociação corre num funil próprio, **"Parcerias"**, para não misturar com os números de vendas;
- não é preciso ter parcelas nem valor. *(Atualizado em 16/12: o texto original dizia que os custos do projeto mostrariam o investimento em cada parceria; custos saíram do sistema na D-041.)*

### P-4 — Proposta reenviada · ✅ validado
Quando você muda o valor e reenvia, o sistema **guarda a proposta anterior** em vez de sobrescrever. Só a última enviada pode ser aceita.

**Exemplo:** a Clínica X recebe R$ 5.000 e pede desconto. Você manda R$ 4.500. As duas ficam guardadas (versão 1 e versão 2).

### P-5 — Ficha do cliente · ✅ validado
A ficha do cliente é um **texto dentro do cadastro do cliente**, e a identidade visual ganha uma **descrição em texto** (cores, fontes, estilo). Pastas, imagens e arquivos ficam no Drive, com link. Motivos: textos ficam no sistema e arquivos no Drive (D-027); o Claude recebe a ficha junto com o contexto da tarefa, numa única leitura; as mudanças ficam no histórico.

**Esclarecimento do usuário sobre o Drive:** o Drive **pode** ser usado, inclusive com conector. A restrição é só **não usar o app do Google Drive para Windows**; no máximo, a API. As automações do sistema no Drive (por exemplo, criar a pasta do cliente) continuam (D-037).

### P-6 — Duas palavras com dois sentidos · ✅ validado
- **"Proposta"** fica só para a proposta comercial. O conjunto de mudanças preparado pelo Claude passa a se chamar **"sugestão"** (nome escolhido pelo usuário). Substitui "pacote de alterações".
- **"Execução"** continua sendo o registro de cada vez que alguém trabalha numa tarefa (a troca para "tentativa" foi descartada). Para acabar com o nome repetido, a tela "Rotinas e Execuções" do Marco 01 passa a se chamar **"Rotinas"** (decisão do usuário). O nome da visão de acompanhamento dentro dela sai na fase de telas, sem usar "execuções".

**As outras suposições da versão 1 foram conferidas nas especificações e não precisam de decisão:**
- **Empresa como contato interno:** está no D-030 ("a própria empresa como cliente interno").
- **Um contrato pode gerar vários projetos:** o Marco 01 já define Identidade visual e Site como projetos distintos (I-07), e o D-031 permite vários itens por proposta.
- **Follow-up como tarefa:** o levantamento comercial define follow-up como lembrete por regra ou tarefa (§3.4).
- ~~**Contas financeiras no MVP:** o fluxo de caixa está no MVP (D-031)~~ → saiu com a D-041: sem fluxo de caixa, sem contas.
- **Serviço ligado a um Modelo de Processo:** Q-033 ("cada serviço tende a virar um Modelo de Processo externo").
- **Entrega como coisa própria:** §5.4 e D-034 (links de resultados e comentários sobre entregas). Desde a D-038, é o **Entregável**.

---

## 6. O que fica para a etapa 2 (modelo lógico)

> **Feito em 17/12/2026** no `MODELO_LOGICO.md` (D-044, validado em 17/12): "um ou outro" como regra da tabela (L-09), agendamento em colunas (L-10), ocorrência como tabela (L-12), JSON ou tabela (L-13) e índices das consultas-chave (L-17, §7).

- Tipos de cada dado, obrigatoriedade, tamanhos e valores padrão (dicionário de dados).
- **"Um ou outro"** (item e parcela de proposta **ou** contrato; link de contato **ou** projeto; tarefa de processo **ou** avulsa com dono; ocorrência de processo **ou** tarefa; rotina de modelo de processo **ou** de tarefa; nota com um único dono): o protótipo testou uma restrição CHECK por tabela, e ela funcionou. **Recomendação: CHECK** (achado A-8).
- **Âncora e tipo de prazo** saem do JSON de agendamento e viram colunas próprias, porque ordenam a fila do Claude, os atrasos e o backlog (achado A-4).
- Se a **Ocorrência** vira tabela própria ou duas colunas (rotina e período) no processo aplicado e na tarefa. O protótipo usou tabela própria, e funcionou.
- Quais listas em JSON precisam de tabela própria para consulta. O protótipo usou tabelas de ligação para a sequência dos processos, Skills e ferramentas.
- Índices das consultas-chave: as perguntas do protótipo são a lista inicial (eram 18 em 08/12; hoje são 26).

## 7. Validação com um banco de teste (08/12/2026)

Antes de seguir para a etapa 2, o modelo foi posto à prova num **banco de teste** (SQLite, o mesmo motor do D1), gerado direto do esquema e preenchido com **janeiro de 2027 da empresa**, com dados fictícios: a empresa com três rotinas, leads, dois parceiros, a Clínica X (identidade e site) e a Clínica Y (social media), além de fila do Claude, reunião, financeiro, medição e publicações. Ao todo, mais de mil registros.

Em 08/12, o banco respondeu às **18 perguntas do dia a dia** da época e foi testado em **14 regras**, tentando quebrar cada uma de verdade. Tudo está em `prototipo_validacao/`, e o relatório completo está em `prototipo_validacao/RELATORIO.md`.

**Resultado:** na primeira rodada, **24 de 32** verificações passaram. Os achados abaixo foram corrigidos no modelo e, na segunda rodada, **32 de 32** passaram.

| # | Achado | Onde apareceu | O que foi feito |
|---|---|---|---|
| A-1 | Um contrato com dois projetos não dizia quanto da receita era de cada um; a margem por projeto saía errada | P06 (margem) | O projeto aponta para o **item do contrato** que o originou |
| A-2 | Nada impedia o mesmo pagamento de aplicar o onboarding duas vezes | R02 | O processo aplicado guarda o **evento que o disparou**, com chave única por gatilho e evento |
| A-3 | O link da proposta para um lead era impossível, porque a credencial exigia uma conta | R10 | A credencial pode não ter ator (link de proposta) |
| A-4 | O tipo de prazo (rígido ou flexível) está dentro de um JSON, mas ordena a fila e os atrasos | P02, P10, P13 | Vira coluna própria na etapa 2 |
| A-5 | Compromissos recorrentes não aparecem no "hoje" pelo SQL | P01 | O banco guarda a regra; o núcleo calcula as datas (fase 3) |
| A-6 | O ponto em uso não tinha nome; aparecia só "pB" | P01, P03, P10 | O ponto guarda o **nome** copiado do molde |
| A-7 | Parcelas existem na proposta e no contrato: qual gera os lançamentos? | Ao preencher | A proposta guarda o que foi oferecido; o **contrato**, criado no aceite, tem o cronograma que vale e gera os lançamentos |
| A-8 | Faltava a regra "exatamente um" (item de proposta **ou** contrato; tarefa de processo **ou** avulsa com dono…) | R08, R09 | Restrição CHECK, testada no protótipo; recomendada para a etapa 2 |
| A-9 | Tarefa avulsa (follow-up) não tem regra de agendamento | P10 | O tipo de prazo vem do dono: externo = rígido, interno = flexível |
| A-10 | "Data ou gatilho" da parcela era um campo só | Ao gerar o banco | Dois campos: data e gatilho |
| A-11 | A situação (lead, cliente…) não se aplica à empresa | Ao preencher | Fica vazia no contato interno |

> **Nota de compatibilização (16/12/2026, D-041):** não existem mais lançamentos. A-1 continua (o projeto aponta para o item que o originou), mas não há mais margem por projeto. A-7: as parcelas que valem são as do contrato; elas não geram nada, só são marcadas como pagas. A-10: o gatilho da parcela saiu (D-043): a parcela vence por data ou depois de uma medição de entrega.

## 8. Entregáveis (D-038, 09/12/2026)

Depois da validação, a conversa sobre posts prontos ainda sem data levou a uma mudança de fundo: **tudo o que a empresa produz passou a ser um entregável**, no mesmo nível, para qualquer serviço e para a própria empresa.

| Antes | Depois |
|---|---|
| "Entrega": só resultados prontos visíveis ao cliente | **Entregável**: tudo o que se produz, do previsto ao entregue; pronto e sem data é **reserva** |
| Formato do post como lista nas Configurações | **Tipo de entregável**: cadastro livre e opcional (imagem, carrossel, vídeo, logo, site…) |
| "Configuração de medição", com uma regra de contagem escrita em JSON | **Previsão de entregáveis** no item do contrato: pacote por período ou entrega única |
| Medição com contratado, entregue e saldo calculados por regra | **Medição** como fechamento do período, com **Ajustes da medição** decididos por você |
| Publicação com datas, situação, marca e formato próprios | **Publicação** como complemento de rede social do entregável (um para um) |
| Rotina aplicava um processo ou uma tarefa | A rotina também pode ter um **pacote**, e cria os entregáveis previstos de cada período |

A validação foi repetida no banco de teste com essas mudanças (rodada 3, `prototipo_validacao/RELATORIO.md`). O banco ganhou dezembro de 2026 já fechado, o pacote da Clínica Y em imagens, carrosséis e vídeos, um extra de cortesia, um extra cobrado e a reserva (com os dois posts atemporais da empresa). Resultado: **40 de 40** verificações (22 perguntas e 18 regras). Ao montar os dados, duas regras de uso ficaram claras:

- **B-1.** Um post de reserva pode pertencer ao pacote, mas fica **sem período** e sem relação com o pacote até ganhar uma data. Nesse momento, entra no período como "do pacote" ou como extra.
- **B-2.** O que passa adiante no fechamento é **o mesmo entregável**: ele muda de período e guarda o ajuste que o trouxe. O histórico mostra a mudança.

**Rodada 4 (16/12/2026, compatibilização):** o banco de teste foi gerado de novo com o financeiro só de parcelas (D-041). As perguntas de fluxo de caixa, margem e investimento (P05 a P07) e as regras de lançamento (R07 e R18) saíram; entraram "o que tenho a receber" (P23), "parcelas vencidas" (P24), "contratos perto do fim" (P25) e "parcela paga tem data" (R19). Resultado: **39 de 39**. O teste R01 também foi corrigido: antes ele era barrado por outra regra e não testava a chave única. **Em 17/12**, com as respostas do usuário (D-042 validada e D-043), entraram "parcelas que esperam medição" (P26) e "pontos com testes" (P27); a P22 voltou a mostrar o extra cobrado, agora como parcela; e a regra R11 passou a aceitar o sistema só num ponto com testes configurados. Resultado: **41 de 41**.

## Anexo A — Requisitos de dados e onde cada um fica

| R | Requisito | Origem | Onde fica |
|---|---|---|---|
| R-01 | Atores: pessoa, Claude, sistema, cliente externo | D-005, D-034 | Ator |
| R-02 | Tokens distintos para interface, MCP e canal; credenciais de cliente | §12, D-023, D-034 | Credencial de acesso |
| R-03 | Histórico completo, com antes, depois, origem, autor e referências | §11, D-027 | Evento de histórico |
| R-04 | Exclusão lógica em tudo | BM-01 | Regra geral (seção 1) |
| R-05 | Configurações com valor padrão, versionadas | D-025 | Configuração + histórico |
| R-06 | Autonomia do agente por tipo de ação | D-025, Q-005 | Configuração |
| R-07 | Mudanças do agente com aprovação item a item | §6, D-005 | Sugestão, Item da sugestão |
| R-08 | Regras de lembrete e registro de cada aviso enviado, sem repetir | §10 | Regra de lembrete, Notificação |
| R-09 | Fila de eventos para o canal (`{tipo, id}`, cursor) | D-023 | Evento do sistema |
| R-10 | "O que mudou desde" para o agente e para o briefing | §8.2, D-010 | Evento de histórico (por momento) |
| R-11 | Campos personalizados sem mudar o banco | D-031, BM-05 | Definição de campo personalizado + campos extras |
| R-12 | Catálogo de fontes de dados `{{fonte.caminho}}` | §5, P7 | Fonte de dados |
| R-13 | Cadastro único lead → cliente; um identificador basta | D-031 | Contato |
| R-14 | Dados cadastrais, contato, observações, ficha, pasta do Drive | Marco 01 §3.5 | Contato, Link |
| R-15 | Empresa como cliente interno | D-030 | Contato `interno` |
| R-16 | Várias marcas por cliente, com posicionamento, tom e identidade | D-030, D-031 | Marca |
| R-17 | Vários funis; etapas configuráveis; ganho e perdido fora das colunas | BM-04, Q-062 | Funil, Etapa, Oportunidade |
| R-18 | Várias oportunidades por contato ao mesmo tempo | D-031 | Oportunidade |
| R-19 | Indicadores: valor em andamento, valor fechado, taxa de fechamento | LEVANTAMENTO §1, D-046 | Mês em andamento: consulta sobre Oportunidade e Proposta. Meses passados: Indicador do mês (fechamento mensal) |
| R-20 | Proposta com itens livres e opção de mostrar a decomposição | D-031 | Proposta, Item comercial |
| R-21 | Escopo, subtítulo, prazo de entrega, nome exibido | LEVANTAMENTO §1 | Proposta |
| R-22 | Parcelas livres, cadastradas à mão ou por JSON; vencem por data ou depois de uma medição de entrega | D-031, D-041, D-043 | Parcela + Medição |
| R-23 | Periodicidade opcional por item, só informativa (nada é gerado sozinho, Q-078) | D-031, D-041 | Item comercial |
| R-24 | Rastreio de aberturas da proposta | RC-03 | Abertura da proposta |
| R-25 | Aceite registrado | RC-03 | Proposta (aceita em, como) |
| R-26 | Modelos de condições comerciais | D-031 | Modelo de condições comerciais |
| R-27 | Modelos de página (envelope, proposta, onboarding) com variações por serviço | Q-043, D-025 | Modelo de página |
| R-28 | Formulário de briefing e respostas como fonte de dados | LEVANTAMENTO §3.3 | Formulário, Resposta de formulário |
| R-29 | Follow-up (tarefa ou regra) e "follow-ups para hoje" | LEVANTAMENTO §3.4 | Tarefa ligada à oportunidade; Regra de lembrete |
| R-30 | Catálogo livre de serviços, que começa vazio, ligados aos processos. Os 5 serviços de design são o exemplo da Agência Exemplo | Q-033 | Serviço |
| R-31 | Contrato nasce da proposta aceita como rascunho | D-031 | Contrato |
| R-32 | Assinatura no aceite como configuração | D-025, Q-044 | Configuração + Contrato |
| R-33 | ~~Termos recorrentes configuráveis (vigência, dia, reajuste, renovação)~~ → vigência no contrato; renovação e reajuste manuais (D-041) | D-031, D-041 | Contrato (início, fim) |
| R-34 | Cópia do contrato visível ao cliente | D-034 | Contrato (link, visível) |
| R-35 | Contas a receber: parcelas com prazo e marcação de paga. Contas a pagar ficam fora | D-031, D-041 | Parcela |
| R-36 | ~~Fluxo de caixa~~ → fora (D-041) | D-041 | — |
| R-37 | ~~Categorias~~ → fora (D-041) | D-041 | — |
| R-38 | ~~Custo e margem por projeto e por cliente~~ → fora (D-041) | D-041 | — |
| R-39 | Pagamento confirmado manualmente, disparando automações | RC-10, D-024 | Parcela `paga` + Evento do sistema |
| R-40 | ~~Lançamentos recorrentes~~ → nada é gerado sozinho; as mensalidades são parcelas cadastradas à mão (Q-078) | D-041 | Parcela |
| R-41 | Medição como fechamento do período, pontual ou recorrente, decidida por você | RC-05, D-038 | Previsão de entregáveis, Medição, Ajuste da medição |
| R-42 | Estruturas de pastas padrão no Drive, links guardados | RC-08, Q-048 | Modelo de estrutura de pastas, Link |
| R-43 | Projeto do cliente, com estados do Marco 01 | I-07, I-12 | Projeto |
| R-44 | Links com título e descrição, centralizados | I-11 | Link |
| R-45 | Anotações gerais | Marco 01 §3.6 | Nota `anotacao` |
| R-46 | Entregas visíveis ao cliente e comentários | §5.4, D-034 | Entregável, Comentário |
| R-47 | Modelos de Tarefa e de Processo com versões imutáveis | D-014, §11, BM-03 | Modelo + Versão (tarefa e processo) |
| R-48 | Contrato da tarefa (objetivo, entradas, saídas, passos, critérios, duração) | D-016, D-018 | Versão do Modelo de Tarefa |
| R-49 | Modo padrão e aptidão para IA | D-029 | Versão do Modelo de Tarefa |
| R-50 | Skills (padrão, desativáveis), no repositório | D-032 | Skill + "usa Skills" |
| R-51 | Catálogo de ferramentas | D-019 | Ferramenta |
| R-52 | Efeitos de tarefa sobre registros | D-024 | Versão do Modelo de Tarefa (efeitos) |
| R-53 | Pontos de ancoragem com itens, foco e prazo; testes automáticos opcionais, desligados por padrão | D-013, D-031, D-042 | Versão do Modelo de Processo; Ponto; Item de validação; Resultado de teste |
| R-54 | Áreas internas | D-017 | Área interna |
| R-55 | Gatilho por evento, sem duplicar | D-024 | Gatilho por evento + Processo aplicado (de onde veio) |
| R-56 | Processo aplicado: versão, snapshot, ajustes, dono, parâmetros, estado | D-013, D-027, D-037 | Processo aplicado, Ajuste |
| R-57 | Agendamento: âncora, origem, direção, tipo de prazo | D-033 | Processo aplicado (e padrão na versão) |
| R-58 | Backlog: prioridade e data-meta | D-033 | Processo aplicado |
| R-59 | Estados da tarefa, modo, reserva, entradas e saídas | D-027, D-029, §6 | Tarefa |
| R-60 | Prioridade, responsável, estimativa, bloqueios | D-005 item 6 | Tarefa (e prioridade no processo) |
| R-61 | Entrada faltando indica o processo que a produz | D-018 | Tarefa + entradas da versão |
| R-62 | Cada tentativa registrada (ator, ferramenta, prompt, resultado) | D-018, §11 | Execução |
| R-63 | Limite por sessão e onde a execução parou | D-020 | Sessão do agente (até a 1.64, Sessão do Claude) **(rodada 1)** |
| R-64 | Queda para manual com motivo | D-029 | Tarefa (modo, motivo da falha) + Execução |
| R-65 | Item de validação com origem usuário ou cliente | D-034 | Item de validação |
| R-66 | Rotinas de processo ou de tarefa, diárias, semanais e mensais | I-38, D-017 | Rotina |
| R-67 | Ocorrência única por período; atrasada não bloqueia; pode ser dispensada | I-39, I-40, §7 | Ocorrência + estado `dispensado` (P-2) |
| R-68 | Compromisso compatível com o Google Agenda, com vínculo opcional | I-31, I-34 | Compromisso |
| R-69 | Calendário único, com prazos numa só fonte | I-32, I-41 | Tela (sem cadastro próprio) |
| R-70 | Publicação com todos os dados e métricas opcionais | D-030, D-038 | Entregável + Publicação (complemento) |
| R-71 | Tipos, pilares e regras de alternância por marca | D-030 | Tipo de conteúdo, Pilar, Regra de alternância |
| R-72 | Formatos e métricas configuráveis | D-030, D-038 | Tipo de entregável (cadastro livre) e Configuração (métricas) |
| R-73 | Reunião com briefing, ata e sugestão | D-010 | Reunião |
| R-74 | Decisões com estado, que se substituem | D-010 | Decisão |
| R-75 | Perguntas em aberto que voltam no briefing | D-010 | Pergunta em aberto **(rodada 1)** |
| R-76 | Notas de aprendizado ligadas a cliente, projeto ou processo | D-010 | Nota `aprendizado` |
| R-77 | Parceiros como clientes marcados; etiquetas livres | D-037 | Contato (etiquetas) + Configuração (lista de etiquetas) |
| R-78 | Tudo o que se produz no mesmo nível, para qualquer serviço, com reserva (pronto sem data) e "válido até" | D-038 | Entregável, Tipo de entregável |
| R-79 | Previsão opcional no contrato: pacote por período ou entrega única | D-038 | Previsão de entregáveis + Rotina (pacote) |
| R-80 | Extras com motivo em lista aberta; fechamento do período decidido pelo usuário | D-038 | Entregável (relação com o pacote) + Medição + Ajuste da medição |
| R-81 | Tela única de entregáveis com filtros em vários níveis e atalhos já filtrados | D-038 | Tela (fase 4), sobre o Entregável |
| R-82 | Medição de entrega para contrato sem recorrência: em data do contrato ou depois de entregas, parciais ou totais | D-043 | Medição (tipo `entrega`) + Parcela |
| R-83 | Extra cobrado no fechamento vira parcela, ligada ao ajuste | D-043 (Q-079) | Parcela (ajuste de origem) |
| R-84 | Entrada por JSON preparada por LLMs, validada como o formulário, aprovada por você | D-043 | Sugestão + Item da sugestão |

---

## Anexo B — Cenários percorridos (rodada 3)

Cada passo diz **onde** o fato fica registrado. ✔ = já coberto; ⚠ = achado corrigido (ver 4.3). Os passos financeiros foram atualizados em 16/12/2026 pela D-041.

**S1. Venda: de um @ do Instagram ao projeto rodando (Clínica X, identidade visual + site)**
1. Você cria o lead só com o @ → **Contato** (`lead`, externo). ✔
2. Abre uma negociação no funil Vendas → **Oportunidade** na **Etapa** "Primeiro contato". ✔
3. Marca um follow-up para quinta → **Tarefa** (modelo "Follow-up") ligada à oportunidade, com prazo; **Regra de lembrete** avisa. ✔
4. Aplica o processo "Montar proposta" → **Processo aplicado** com dono = o lead, sem projeto ⚠ (C-01). A tarefa tem o **efeito** de criar a **Proposta** v1 a partir de um **Modelo de condições**. ✔
5. Ajusta o valor e reenvia → **Proposta** v2; a v1 fica `substituida`. ✔ (P-4)
6. O cliente aceita → Proposta `aceita`; nasce o **Contrato** em rascunho com **Itens** e **Parcelas** (copiadas da proposta; você revisa); a oportunidade é marcada como ganha; o contato vira `cliente`. Tudo em **Eventos de histórico**; "proposta aceita" vira **Evento do sistema**. ✔
7. Você confirma o pagamento da 1ª parcela → **Parcela** `paga` → **Evento do sistema** "pagamento confirmado" → **Gatilho** aplica "Onboarding de cliente" (uma única vez). ✔
8. O onboarding cria a pasta no Drive pelo **Modelo de estrutura de pastas** (→ **Links** no contato), cria os dois **Projetos** a partir do contrato, envia o **Formulário** de briefing (→ **Resposta**) e aplica os processos de cada **Serviço** em cada projeto (âncora = início, origem = evento, prazo rígido). ✔
9. Durante o trabalho: **Tarefas**, **Execuções**, **Pontos** e **Itens de validação**; a 2ª parcela aponta para a **Medição** de entrega "depois do logo"; quando o logo é entregue, o sistema avisa, você fecha a medição, e a parcela ganha o prazo (D-043; o gatilho por ponto do achado C-02 saiu).
10. O logo final vira **Entregável** visível ao cliente. ✔ (Custos e freelancers ficam fora do sistema, D-041.)

**S2. Social media contínuo (Clínica Y, 12 posts por mês)**
1. Contrato contínuo → você cadastra as mensalidades como **Parcelas** do contrato e marca cada uma como paga (D-041, Q-077).
2. **Previsão de entregáveis** no item do contrato: "por mês, 6 imagens, 4 carrosséis e 2 vídeos" → **Medição** de cada mês, fechada por você com **Ajustes** (D-038). ✔
3. **Rotina** mensal do pacote, dono = Clínica Y, projeto "Social media 2027", entrega até o dia 25, para trás → **Ocorrência** por mês, que cria os 12 **entregáveis** previstos do mês (D-038). ✔ Projeto pausado não gera ⚠ (C-04).
4. A agenda do mês dá a cada entregável a data, o tipo de conteúdo e o pilar (o complemento **Publicação**). Cada um com data aplica "Gerar post", ancorado nela, para trás. ✔ O entregável guarda a ocorrência que o criou e o processo que o produz ⚠ (C-05).
5. Ponto "Revisão do post" aprovado → entregável `pronto`; depois `entregue` (publicado), com métricas preenchidas à mão. ✔
6. Um vídeo de bastidores a mais vira entregável **extra**, motivo "cortesia". No fechamento do mês, você decide cada diferença (por exemplo, a imagem que faltou passa para o mês seguinte) → **Ajustes da medição** (D-038). ✔
7. Um post pronto e atemporal, sem data, fica na **reserva** até você arrastá-lo para um dia. ✔

**S3. Processo interno recorrente: prospecção semanal**
1. **Rotina** semanal, dono = a empresa, área = Comercial, toda segunda, para frente, prazo flexível. ✔
2. Numa semana de feriado, você dispensa a ocorrência → estado `dispensado` com justificativa ⚠ (A-02, P-2).
3. Na semana seguinte, a nova ocorrência nasce normalmente, mesmo com a anterior atrasada. ✔

**S4. Post para o Instagram da própria empresa**
1. **Marca** da empresa (contato interno), com tipos, pilares e regras. ✔
2. Mesmo fluxo do S2, com dono = a empresa e área = Marketing. ✔

**S5. Trabalho de fundo sem data: estruturar um processo novo**
1. **Processo aplicado** com âncora `nenhuma`, dono = a empresa, área = Administrativo, prioridade e data-meta → aparece no backlog, fora do calendário. ✔

**S6. A fila do Claude ao longo do dia**
1. A tarefa t1 (modo IA) fica `pronta` → **Evento do sistema** "tarefa pronta". ✔
2. O canal lê o evento e acorda a sessão → **Sessão do agente** (acionada pelo canal). ✔
3. O Claude reserva t1 (reservada por, reservada até) e lê o contexto (entradas resolvidas, Skills da versão). ✔
4. Entrega → **Execução** `entregue`, t1 `concluida_por_ia`; repetir a entrega não duplica ⚠ (C-06).
5. t2 fica pronta e o Claude segue na mesma sessão; t3 é manual → a sessão para, com motivo "passo humano" ⚠ (C-07).
6. Você faz t3 → **Execução** com o prompt usado. O ponto vai para `aguardando_validacao` → **Notificação**. ✔
7. Você reprova e escolhe refazer só t2 → t2 volta a `pronta`; tentativas do ponto +1. ✔
8. Numa tarefa sem conector, o Claude reporta falha → a tarefa volta `pronta` em modo `manual`, com o motivo. ✔
9. *(17/12, D-042)* Num ponto com testes configurados, o hook reprova a legenda (passou do limite) → **Resultado de teste**; t2 volta a `pronta` com o motivo da reabertura, e o Claude corrige na mesma sessão. O hook passa; sem itens manuais e com `liberar_sozinho`, o sistema libera o ponto. ✔

**S7. Reunião assistida**
1. Botão "Iniciar reunião" → **Reunião** `aberta`, com o **briefing usado**: hoje, semana, sugestões pendentes, **perguntas em aberto** da última reunião, mudanças desde a última (histórico). ✔
2. No fim, a ata gera uma **Sugestão** com itens: decisões, tarefas, compromissos, notas de aprendizado, novas perguntas. ✔
3. Você aprova alguns itens e rejeita outros → sugestão `parcialmente_aprovada`; o histórico aponta a reunião de origem. ✔

**S8. Lembretes com o computador desligado**
1. Às 7h, a **Regra de lembrete** "agenda do dia" gera a **Notificação** pelo Telegram, uma única vez. ✔
2. Uma rotina atrasada gera aviso diário até ser resolvida ou dispensada. ✔

**S9. A Área do cliente, quando existir**
1. O cliente entra → **Ator** `cliente_externo` + **Credencial**. Vê propostas, contratos visíveis e entregas visíveis do próprio contato. ✔
2. Aprova um post com um comentário → **Comentário** na entrega + **Item de validação** com origem `cliente` no ponto ligado à entrega ⚠ (C-08). Você libera o ponto. ✔
3. Um lead abre o link da proposta → **Credencial** `link_proposta` + **Abertura**. ✔

**S10. Parceria comercial (2027)**
1. Funil "Parcerias", **Oportunidade** com uma clínica parceira, **Proposta** de parceria. ✔
2. Parceria fechada → o contato vira **cliente** com a etiqueta `parceiro`; o projeto é feito sem parcelas ⚠ (C-09, P-3).

**S11. Trocar de banco no futuro**
1. Nada no modelo depende do D1: JSON, identificadores em texto e colunas geradas existem também no Postgres; sem *triggers*; regras só no núcleo. ✔ (C-11)
