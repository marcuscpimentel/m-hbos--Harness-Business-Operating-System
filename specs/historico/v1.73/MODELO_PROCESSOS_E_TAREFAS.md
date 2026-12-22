# Formato genérico de Processos e Tarefas

**Status:** proposta v0 para discussão · 07/12/2026 · Claude · **compatibilizado em 16/12/2026** com as decisões até a D-042 (`COMPATIBILIZACAO.md`, rodada 4); D-042 validada em 17/12/2026. **Formato final em 17/12/2026 (fase 2, etapa 2):** os exemplos abaixo usam os nomes e as formas dos contratos (`CONTRATOS.md` §5b, decisões CT-14 a CT-26; o código está em `contratos/src/processos.ts`). Onde este texto e o contrato diferirem, é um erro a corrigir: vale a ordem única do `00_LEIA_PRIMEIRO.md`, em que este documento vem antes dos contratos.
**Atualizado em 18/12/2026 com a arquitetura do harness (D-048 a D-054):** campos novos marcados **(novo, 18/12)**. Eles valem como desenho; entram nos contratos e no modelo de dados na próxima etapa (lista em `COMPATIBILIZACAO.md`, "Arquitetura do harness"). Como tudo funciona junto, com exemplos: `ARQUITETURA_HARNESS.md`.
**Base:** D-013 a D-021, D-023, D-024 (efeitos), D-027 (estados e tipos de valor), D-029 (modo por tarefa), D-032 (Skills), D-033 (agendamento), D-037 (dono), D-038 (entregáveis), D-042 (testes nos pontos, validada) e os princípios P13 e P14 (entrada por JSON): o comportamento do processo é configuração do processo.

## Objetivo

Definir **um único formato** capaz de representar qualquer processo da empresa: post para o Instagram, proposta de parceria, serviço para cliente, rotina administrativa. O formato precisa cobrir:
- tarefas encadeadas, com ou sem dependência de dados das anteriores;
- pontos de ancoragem;
- execução manual (com roteiro guiado) ou pelo Claude, decidida por tarefa (D-029);
- personalização na aplicação;
- prazos padrão.

O formato é **declarativo (JSON)** e **versionado**. O mesmo esquema serve para o editor visual, o MCP, a importação, a validação e o agente.

## Princípios

1. **A ordem e os dados são coisas separadas.**
   - **Ordem (fluxo):** a sequência linear de tarefas e pontos de ancoragem (D-013). Define *quando* uma tarefa é liberada.
   - **Dados (ligações):** cada entrada de uma tarefa declara *de onde vem*. Pode vir de um parâmetro do processo, da saída de **qualquer** tarefa anterior, de um dado do cliente ou de preenchimento manual.
   - Assim, uma tarefa pode depender da imediatamente anterior, de uma tarefa três posições atrás ou de nenhuma. Isso não muda a ordem.
2. **Tudo tem tipo.** Entradas e saídas usam um conjunto pequeno de tipos de valor. Isso permite validar e encadear qualquer domínio.
3. **O sistema resolve as variáveis** (é regra, D-009). Quando o Claude, ou a pessoa, recebe a tarefa, as instruções já chegam preenchidas.
4. **Modelo e aplicado usam o mesmo formato.** O Processo Aplicado é a **cópia (snapshot)** do Modelo, mais uma lista de **ajustes**, mais o **estado**.
5. **O formato é versionado** pelo pacote de contratos: mudar um formato vem com uma migração dos dados, como o banco. Os JSON não levam `schema_version` (CT-22, 17/12/2026).

## Tipos de valor [VALIDADO, D-027]

| Tipo | Exemplo |
|---|---|
| `texto` | título, legenda curta |
| `texto_longo` | roteiro, proposta |
| `link` | arquivo no Drive, frame no Figma |
| `arquivo` | upload, guardado como link |
| `data` | data de publicação |
| `numero` | valor, quantidade |
| `lista` | lista de pautas |
| `json` | dados estruturados livres |
| `referencia` | registro do sistema: contato, marca, projeto, entregável… |

## 1. Modelo de Tarefa

Nome, versão, objetivo, duração padrão, modo padrão, se é apta para IA e se usa Skills são **colunas** da versão do Modelo de Tarefa (modelo lógico). Os JSON da versão são estes:

```json
{
  "entradas": [
    { "chave": "pauta",      "tipo": "texto_longo", "obrigatoria": true },
    { "chave": "tom_de_voz", "tipo": "texto_longo", "obrigatoria": true,
      "resolver_com": { "tipo": "cadastro", "entidade": "marca", "campo": "tom_de_voz" } },
    { "chave": "exemplos",   "tipo": "lista",       "obrigatoria": false }
  ],
  "saidas": [
    { "chave": "legenda", "tipo": "texto_longo" }
  ],
  "passos": [
    {
      "nome": "Escrever a legenda",
      "ferramenta_id": "fe_claude",
      "instrucoes_ia": "Escreva uma legenda sobre {{pauta}} no tom: {{tom_de_voz}}. Siga os exemplos: {{exemplos}}.",
      "instrucoes_pessoa": "Abra o Claude, cole o prompt pronto e traga a legenda final.",
      "produz": ["legenda"]
    }
  ],
  "criterios_qualidade": ["Tom de voz da marca", "Sem promessas de resultado médico", "CTA claro", "Até 2.200 caracteres"],
  "efeitos": null
}
```

- **Passos:** cada passo tem ferramenta, instruções para pessoa e para IA, o que copiar e o que produz. A ordem é a da lista. **Quem executa é a tarefa inteira**, pelo modo (D-029); uma tarefa com parte manual e parte IA é dividida em duas. Toda saída sai de algum passo; as instruções só citam as entradas e saídas da própria tarefa (`{{chave}}`).
- **`usa_skills`:** padrão `true`, desativável no Modelo ou na tarefa (D-032).
- **(novo, 18/12) Contexto, modelo e tentativas (D-051, D-054)** — colunas da versão, com padrão, que cada tarefa do Modelo de Processo pode mudar:
  - `contexto_padrao`: `novo` (padrão: sessão limpa, só as entradas resolvidas, as skills e as instruções) ou `continua` (segue a sessão da tarefa anterior do mesmo processo, quando a mesma ferramenta faz as duas). Revisão usa sempre `novo`;
  - `modelo_ia`: o modelo que executa a tarefa em modo IA, de uma lista aberta nas Configurações (vazio = o padrão da ferramenta);
  - `tentativas_ia`: quantas vezes a tarefa volta à fila em modo IA depois de uma falha, antes de seguir como manual (padrão **1**, que é a regra da D-029).
- **(novo, 18/12) Uma tarefa não tem decisão sua no meio (D-048).** Se o roteiro precisa que você decida algo no meio, a tarefa vira duas, com um ponto de ancoragem entre elas. É a mesma lógica de dividir a tarefa mista (D-029) e do PARA QUANDO das skills.
- **`efeitos`:** operações do catálogo que o sistema faz quando a tarefa termina (ou depois do ponto do trecho dela), pelas regras do domínio: por exemplo, criar a proposta, planejar os entregáveis do mês ou aplicar outro processo (D-024, D-038). O catálogo (`CONTRATOS.md` §7) diz quais operações podem ser efeito, quais só rodam depois do ponto (as de dinheiro e as que rodam sozinhas, CT-33) e o que cada uma faz quando a tarefa é refeita: o efeito nunca se repete do zero (CT-34). Exemplo:
  ```json
  [ { "op": "aplicar_processo", "para_cada": "{{agenda}}", "quando": "depois_do_ponto",
      "dados": { "modelo_processo_id": "mp_post", "dono_id": "{{processo.dono_id}}",
                 "parametros": { "entregavel": "{{item.entregavel_id}}" } } } ]
  ```
- **Entrada obrigatória:** pode indicar o processo ou o cadastro que a produz (`resolver_com`), para o sistema mostrar quando ela faltar (D-018).

## 2. Modelo de Processo

Nome, versão, dono padrão e área padrão são colunas. Os JSON da versão são os parâmetros, a sequência e o agendamento padrão:

```json
{
  "parametros": [
    { "chave": "entregavel", "tipo": "referencia", "ref": "entregavel", "obrigatoria": true }
  ],
  "agendamento_padrao": { "ancora": "entrega", "origem_ancora": "registro", "direcao": "para_tras", "tipo_prazo": "rigido" },
  "sequencia": [
    { "tipo": "tarefa", "apelido": "t1", "modelo_tarefa_id": "mt_pauta",
      "ligacoes": { "data": "{{entregavel.data_prevista}}", "tema": "{{entregavel.descricao}}" } },
    { "tipo": "tarefa", "apelido": "t2", "modelo_tarefa_id": "mt_legenda",
      "ligacoes": { "pauta": "{{t1.saidas.pauta}}", "tom_de_voz": "{{entregavel.marca.tom_de_voz}}" } },
    { "tipo": "tarefa", "apelido": "t3", "modelo_tarefa_id": "mt_arte",
      "ligacoes": { "texto": "{{t2.saidas.legenda}}", "identidade": "{{entregavel.marca.identidade_visual_link}}" } },
    { "tipo": "ponto", "apelido": "pA", "nome": "Revisão do post",
      "itens_validacao": ["Revisar legenda", "Revisar arte"], "foco": ["t2", "t3"], "prazo_validacao_dias": 1 }
  ]
}
```

**Como ler as ligações** (CT-16, CT-17):
- `{{t1.saidas.pauta}}`: vem da saída de uma tarefa **anterior** (dependência de dados).
- `{{parametros.x}}`: informado ao aplicar o processo. Aqui, o parâmetro é o **entregável** que o post produz (D-038).
- `{{entregavel.marca.tom_de_voz}}`: **referência a uma fonte de dados externa ao processo**. Ver a seção "Fontes de dados" abaixo: o formato do processo **não define** como esses dados são guardados.
- Um valor sem `{{ }}` é **fixo**. Um texto com referências dentro (`"Post de {{entregavel.data_prevista}}"`) vira texto. **Entrada sem ligação** é preenchida à mão.
- Os tipos têm de combinar: a saída de uma tarefa alimenta uma entrada do mesmo tipo (texto alimenta texto longo; arquivo e link se trocam; tudo alimenta `json`).
- **Entrada obrigatória ausente** (por exemplo, a marca não tem identidade visual): a tarefa fica `aguardando_entrada`, e o sistema indica o processo que produz essa entrada (D-018, D-027).
- **`dono_padrao`** é só o padrão: ao aplicar (à mão, por rotina ou por gatilho), o dono pode ser outro, por exemplo o cliente dono do entregável (D-037).
- **(novo, 18/12) Por tarefa na sequência:** `contexto` muda o padrão da tarefa e pode `incluir` o resultado e o resumo da execução de tarefas anteriores; `modelo_ia` e `tentativas_ia` mudam os da tarefa (D-051, D-054). Exemplo: `{ "tipo": "tarefa", "apelido": "t3", "modelo_tarefa_id": "mt_arte", "contexto": { "tipo": "continua", "incluir": ["t1"] }, "modelo_ia": "forte", "tentativas_ia": 2, "ligacoes": { "...": "..." } }`.
- **(novo, 18/12) Prazo do ponto opcional (D-053):** `prazo_validacao_dias` pode ficar vazio. Com ou sem prazo, todo ponto em aberto é revisado pelo agente todo dia e aparece como pendência até você decidir.
- **(novo, 18/12) Processos ligados (D-049),** no padrão do MS Project, numa lista própria do Modelo de Processo:
  ```json
  "processos_ligados": [
    { "modelo_processo_id": "mp_papelaria", "tipo": "termino_inicio", "folga_dias": 2,
      "parametros": { "marca": "{{parametros.marca}}" } },
    { "modelo_processo_id": "mp_pastas_internas", "tipo": "inicio_inicio", "folga_dias": 0 }
  ]
  ```
  Tipos: `termino_inicio` (B começa quando A termina), `inicio_inicio` (B começa quando A começa), `termino_termino` (B só termina quando A termina) e `inicio_termino` (B só termina depois que A começa). A folga é em dias e pode ser negativa. Ao aplicar A, o sistema cria B como `planejado`, com a ligação; os dois primeiros tipos dizem quando B começa, e os dois últimos seguram a última tarefa de B. Uma ligação também pode ser feita entre dois processos aplicados que já existem (ajuste `ligar_processo`). Conta na camada rasa (dois níveis, D-048).
- **`agendamento_padrao`** (D-033): aqui, a âncora é a data do entregável, e as tarefas são calculadas para trás. O tipo de prazo vem do dono, se não for informado: cliente = rígido, empresa = flexível.
- **Cada modelo tem uma versão que vale: a atual** (Q-088, 17/12/2026). A sequência aponta para o Modelo de Tarefa, que entra sempre na versão atual; as versões anteriores são histórico. Salvar um Modelo de Tarefa confere os Modelos de Processo que o usam e barra a mudança que quebraria uma ligação (CT-15).

## 3. Processo Aplicado

Dono, projeto, área, estado, agendamento e datas são colunas. Os JSON são a cópia congelada (`snapshot`: a `sequencia` da versão atual do processo, com a versão atual de cada tarefa naquele momento em `versao_modelo_tarefa_id`) e os valores dos parâmetros. **Mudar um modelo depois nunca mexe no que já está rodando** (Q-088). Os ajustes ficam numa tabela, um por alvo:

```json
{
  "snapshot": [ { "tipo": "tarefa", "apelido": "t2", "modelo_tarefa_id": "mt_legenda", "versao_modelo_tarefa_id": "mtv_legenda_1", "ligacoes": { "...": "..." } } ],
  "parametros": { "entregavel": "ent_5521" }
}
```

```json
[
  { "operacao": "remover",       "alvo": "t1", "valor": null,                     "justificativa": "Pauta já definida pelo cliente" },
  { "operacao": "alterar_prazo", "alvo": "t3", "valor": { "duracao_dias": 2 },    "justificativa": "Arte mais complexa" },
  { "operacao": "alterar_modo",  "alvo": "t2", "valor": { "modo": "ia" },         "justificativa": "Legenda pela IA" },
  { "operacao": "alterar_tipo_prazo", "alvo": "processo", "valor": { "tipo_prazo": "flexivel" }, "justificativa": "Parceria sem custo" }
]
```
- **Estados:** `planejado`, `em_andamento`, `concluido` e `dispensado` (só o usuário, com motivo, D-037).
- **Mudar várias tarefas de uma vez** ("estas pela IA") grava um ajuste por tarefa (CT-25).
- **(novo, 18/12) Ajustes novos:** `alterar_contexto`, `alterar_modelo_ia` e `alterar_tentativas_ia` (alvo: uma tarefa) e `ligar_processo` (alvo: o processo; valor: o outro processo, o papel deste, anterior ou seguinte, o tipo e a folga; a ligação fica na tabela `ligacao_processo`, com origem `ajuste`, CT-28). O prazo do ponto continua mudando pelo `alterar_prazo` (`prazo_validacao_dias`, CT-25); `null` tira o prazo (D-053).

Quem gera o resultado é o sistema: **snapshot + ajustes = estrutura efetiva**, conferida de novo depois de cada ajuste (CT-20). Cada ajuste tem justificativa e fica no histórico. A **liberação forçada** de um ponto também é um ajuste (`"operacao": "liberar_ponto"`).

## 3b. Testes automáticos no ponto [VALIDADO, D-042]

**Os testes vêm desligados.** Sem `testes`, o ponto é como sempre foi: só você libera. Eles só existem num ponto se você configurar, no Modelo de Processo ou por um ajuste `alterar_testes` no processo aplicado. Tudo é configurado no ponto, como dado (P13). `liberar_sozinho` também começa em `false`.

```json
{
  "tipo": "ponto", "apelido": "pA", "nome": "Revisão do post",
  "itens_validacao": ["Revisar arte"],
  "foco": ["t2", "t3"],
  "prazo_validacao_dias": 1,
  "testes": {
    "hooks": [
      {
        "nome": "Legenda dentro das regras",
        "abrange": ["t2"],
        "checagens": [
          { "teste": "tamanho_maximo", "alvo": "{{t2.saidas.legenda}}", "valores": { "caracteres": 2200 } },
          { "teste": "nao_contem", "alvo": "{{t2.saidas.legenda}}", "valores": { "palavras": ["milagre", "garantido"] } }
        ]
      }
    ],
    "tentativas_max": 3,
    "ao_esgotar": "passar_para_mim",
    "liberar_sozinho": false
  }
}
```

| Campo | O que faz |
|---|---|
| `hooks[].abrange` | As tarefas que o hook confere, só do trecho deste ponto. Se o hook falha, só elas voltam a `pronta`, com o motivo |
| `hooks[].checagens` | Os testes: o tipo (`teste`), a saída testada (`alvo`, de uma tarefa abrangida) e os `valores`. Os valores podem vir de uma fonte de dados |
| `tentativas_max` | Quantas vezes o loop de correção roda, por hook |
| `ao_esgotar` | `passar_para_mim`: o ponto vai para validação do usuário, com as falhas à vista. `parar`: o ponto fica `parado`, com aviso, até o usuário decidir |
| `liberar_sozinho` | Só vale se o ponto não tiver itens manuais. Com todos os hooks aprovados, o sistema libera o ponto (Q-081) |

**Validado ao salvar o Modelo:** `liberar_sozinho` sem itens manuais; `abrange` dentro do trecho; `alvo` de uma tarefa abrangida; `teste` existente no catálogo, com os valores que ele pede. **Aviso:** tarefa do trecho que usa a saída de uma tarefa abrangida e ficou fora do hook.

**No ponto em uso**, cada hook guarda o que aconteceu. O contador `tentativas` do ponto continua sendo só das reprovações do usuário:

```json
"acompanhamento_testes": [
  { "hook": "Legenda dentro das regras", "tentativas_usadas": 2, "passou": true,
    "ultima_falha": "legenda com 2.480 caracteres (máximo 2.200)" }
]
```

**Ajuste no processo em uso:** os testes de um ponto podem ser mudados só naquele processo com o ajuste `alterar_testes` (`"valor": { "testes": {…} }`, ou `null` para desligar), com justificativa, como os outros ajustes.

O código só sabe executar os **tipos** de teste: `preenchido`, `tamanho_maximo`, `tamanho_minimo`, `contem`, `nao_contem`, `quantidade_itens` e `formato` (CT-23). Um tipo novo é código novo; uma regra nova é configuração.

## 4. Tarefa (em uso) e Ponto (em uso)

A tarefa e o ponto em uso são registros com colunas (modelo lógico): apelido, posição, estado, modo, prazo… Os JSON da tarefa são as entradas resolvidas, as saídas e, quando falta algo, a entrada que falta:

```json
{
  "entradas_resolvidas": { "pauta": "Antes e depois do clareamento", "tom_de_voz": "Acolhedor e direto" },
  "saidas": { "legenda": "..." },
  "entrada_faltando": null
}
```

As execuções ficam numa tabela à parte, uma por tentativa. **(novo, 18/12)** Cada execução de IA grava também a ferramenta, o modelo e o consumo informado pela ferramenta, e o resultado `falhou` quando a saída não passa na conferência (D-051, D-054):

```json
{ "resultado": "falhou", "motivo_falha": "saída legenda ausente",
  "ferramenta": "claude_code", "modelo": "medio", "consumo": { "tokens_entrada": 5200, "tokens_saida": 640 } }
```

**(novo, 18/12) O ponto em uso guarda o preparo do agente (D-053):**

```json
"preparo": {
  "resumo": "Duas versões da arte; o cliente pediu na última reunião para mostrar a equipe.",
  "opcoes": [ { "rotulo": "Aprovar a versão A", "efeito": "segue o briefing à risca" },
              { "rotulo": "Aprovar a versão B", "efeito": "usa a foto nova da equipe" },
              { "rotulo": "Pedir ajuste", "efeito": "a postagem passa para amanhã" } ],
  "recomendacao": "Aprovar a versão B", "motivo": "atende ao pedido do cliente" }
```

A recomendação é o rótulo de uma das opções (CT-29); quando o preparo foi gravado fica na coluna `preparado_em`, ao lado.

Montar o preparo não libera nada: só você decide (Q-016). O ponto em uso guarda o nome e o foco copiados da estrutura efetiva; os itens de validação ficam numa tabela, um por item (os do Modelo, os que você acrescenta e os do cliente).

**Conferido na prova** (CT-18): cada tarefa e cada ponto em uso batem com a estrutura efetiva (apelido, versão, posição, nome, foco), e as saídas gravadas são do tipo declarado na versão da tarefa.

## Fontes de dados: referenciar, não fixar esquema

**Decisão do usuário (07/12/2026).** Os dados do cliente virão de **outra tabela ou outro módulo**, com uma estrutura que pode ser simples ou complexa e longa. Por isso, **o formato de processos não deve fixar o esquema desses dados**. Ele apenas **referencia dados vindos de outros lugares**.

**Hoje (D-037, D-030):** a ficha do cliente é um texto no contato, e a marca guarda tom de voz e identidade visual em texto. O catálogo de fontes está no `MODELO_CONCEITUAL.md` (Fonte de dados).

**Como funciona (proposta; formato fechado em 17/12/2026, CT-24):**
- Uma ligação aponta para uma **fonte** e um **caminho**: `{{fonte.caminho}}`. Exemplos: `{{marca.tom_de_voz}}`, `{{contato.ficha}}` (o texto inteiro), `{{marca.identidade_visual_link}}`, `{{entregavel.data_prevista}}`, `{{empresa.ficha}}`.
- **Cada fonte declara os caminhos que sabe resolver** (`fonte_dados.caminhos`). O caminho é conferido ao salvar o Modelo; o valor, quando a tarefa é liberada.
- **Como a fonte acha o registro:** pelo contexto do processo: o dono (contato, empresa), o projeto, o registro de origem (por exemplo, o entregável), a ocorrência da rotina, ou um parâmetro do tipo referência da mesma tabela (por exemplo, o parâmetro `marca` da agenda).
- O sistema tem um **registro de fontes** (contato, marca, projeto, entregável, proposta, contrato, briefing, a própria empresa…). Cada fonte sabe **resolver os próprios caminhos**. O processo não precisa saber como os dados estão guardados.
- **A resolução acontece na aplicação e na liberação da tarefa.** Se o caminho não existir ou estiver vazio e a entrada for obrigatória, a tarefa fica `aguardando_entrada`, com a indicação do que falta (D-018).
- **Pode-se referenciar um campo** (`marca.tom_de_voz`) **ou um texto inteiro** (`contato.ficha`). Isso permite começar simples (uma ficha em texto) e detalhar depois, sem mudar o formato dos processos.
- **Uma fonte nova** (por exemplo, "contrato" ou "oportunidade do CRM") é registrada sem alterar nenhum Modelo existente.

## Modo de execução (D-029)
- `modo_padrao` (manual ou ia) e `apta_para_ia` ficam no Modelo de Tarefa. `modo` fica na Tarefa em uso.
- Na aplicação e depois dela, o modo muda por tarefa ou em lote, com o ajuste `alterar_modo`, registrado no histórico.
- A fila de IA contém as tarefas com `estado = pronta` **e** `modo = ia`.
- Os passos não têm executor próprio: quem executa é a tarefa, pelo modo. Tarefa mista é dividida em duas (D-029).
- Se a IA não consegue fazer a tarefa (`reportar_falha`), ela volta a `pronta` em modo `manual`, com o motivo.
- As entradas resolvidas aparecem para a pessoa como **painel de contexto** (links, cópia, prompt) e para a IA de forma estruturada (MCP). É o mesmo dado, em duas apresentações.

## O que este formato já cobre

- Tarefas encadeadas, com ou sem dependência de dados, sem quebrar a sequência linear.
- Pontos de ancoragem com itens de validação, foco e prazo, e testes automáticos opcionais, desligados por padrão (D-042, §3b).
- Execução por tarefa (manual, com roteiro guiado, ou IA), com instruções duplas; se a IA falha, a tarefa volta como manual (D-029).
- Personalização e liberação forçada como **ajustes** justificados.
- Prazos padrão e agendamento (âncora, direção, tipo de prazo), recalculáveis (D-033).
- Dono do trabalho: um cliente ou a empresa, com área; projeto opcional (D-037).
- Efeitos sobre registros, como criar entregáveis ou aplicar outro processo (D-024, D-038).
- Dados de outros módulos **por referência**, sem acoplar o esquema deles.
- Uma estrutura que o MCP entrega pronta ao Claude, com as entradas já resolvidas.
- **O comportamento fica no processo, como dado** (P13): o que um processo faz de diferente se configura no Modelo, e não no código.


## 6. Processos que organizam o trabalho e processos estratégicos (D-048, D-050) (novo, 18/12)

São Modelos de Processo como os outros, guardados na biblioteca. O sistema não tem uma funcionalidade própria para eles (D-041).

**Scrum diário** (rotina diária, dono: a empresa, área: Administrativo). É a revisão do dia; ao longo do dia os pontos também aparecem na hora, quando você pede a lista e na varredura do sistema (D-053):
1. **Preparar os pontos** (agente, IA, dentro da rotina na nuvem das 7h): revisa **todos os pontos em aberto** e grava o preparo de cada um (contexto, opções, recomendação, D-053).
2. **Scrum** (você, com o agente, pelo chat): o sistema já entrega as listas prontas, por regra: as suas tarefas prontas, todos os pontos em aberto (os vencidos primeiro), as falhas e o que mudou desde ontem. É o briefing da reunião assistida (`abrir_reuniao`, D-010). O que você decide volta ao banco pelo caminho normal: a liberação do ponto, ou a sugestão da ata (`registrar_ata`), que você aprova.

**Oportunidades** (por horário, por exemplo toda segunda, ou por gatilho, por exemplo um lead novo; dono: a empresa). Por horário, não tem rotina própria: o Cron cria o processo, e as tarefas de IA rodam dentro da rotina das 7h (D-053):
```json
[ { "tipo": "tarefa", "apelido": "t1", "modelo_tarefa_id": "mt_quadro_do_negocio" },
  { "tipo": "tarefa", "apelido": "t2", "modelo_tarefa_id": "mt_buscar_oportunidades",
    "contexto": { "tipo": "novo" }, "modelo_ia": "forte",
    "ligacoes": { "quadro": "{{t1.saidas.quadro}}" } },
  { "tipo": "ponto", "apelido": "pA", "nome": "Avaliar oportunidades", "itens_validacao": ["Aprovar, editar ou recusar cada proposta"], "foco": ["t2"] } ]
```
- `t1` (IA, modelo leve) junta um resumo do quadro a partir das consultas do sistema (indicadores, atrasos, funil, falhas). `t2` (IA, modelo forte) olha o negócio como um todo e, se acha uma oportunidade, a transforma em algo concreto: um processo a aplicar, uma tarefa, uma prioridade. Nem sempre sai algo.
- O efeito de `t2` é uma **sugestão** (`quando: depois_do_ponto`): só o que você aprovar no ponto entra na fila (D-050).

**Retrospectiva** (por horário, por exemplo uma vez por mês; as tarefas de IA rodam dentro da rotina das 19h, sem rotina própria, D-053):
- `t1` (IA) lê as execuções do período: falhas, reprovações, tentativas, consumo por tarefa. `t2` (IA) propõe ajustes nas skills e nos Modelos, cada um com o motivo e o texto novo.
- Ponto **"Aprovar melhorias"**: **mudança de skill sempre passa por você** (D-050). O que você aprova vira um *commit* na pasta `skills/` ou uma versão nova do Modelo (Q-088); o que já está rodando não muda.

**Tarefa avulsa:** continua existindo para o que é pequeno (D-037). Ela também tem estado, prazo e entra nas listas.

## Em aberto (ver PERGUNTAS_ABERTAS)

As Q-037 a Q-040 foram respondidas em 07/12 (D-027). A D-042 foi validada em 17/12. Os campos novos de 18/12 (D-048 a D-054) entram nos contratos na próxima etapa. Em aberto: a Q-090 (Claude Code e Codex, D-052), que não muda o formato: o contrato da tarefa é o mesmo para qualquer ferramenta.
