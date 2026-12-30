# O formato das peças do mHBOS, versão 2

Processo, etapa e informação compartilhada fechados com o usuário em 22/12/2026. As outras peças foram escritas a partir das decisões dele e validadas por ele no mesmo dia. O arquivo `formatos/formatos.schema.json` confere cada peça por código.

**Versão 2.2 (29/12/2026):** o fluxo passou a se chamar **bloco** e ganhou as `regras`, que o centralizador lê; a etapa ganhou `{{context.parte}}`, `quem_vem_de` e, no ponto, `recomeca_de` (`MOTOR.md` §11).

## A forma única

Toda peça tem a mesma cara: **nome**, **o que recebe**, **o que entrega**, **parâmetros** e **conexões**. Muda só o que há dentro.

| Peça | Recebe | Entrega | Dentro dela |
|---|---|---|---|
| Etapa | Valores de etapas anteriores, do processo ou do bloco | Itens com nome e tipo | Quem faz, instruções, funções, conexões |
| Processo | O que precisa para começar | A entrega e um resultado | Etapas e pontos, em ordem |
| Bloco | O que precisa para começar | O que o último processo entregou | Processos e ligações |
| Função | Parâmetros | Uma resposta | Consulta, código, serviço ou IA |

**De onde vem um valor:** `{{recebe.x}}` (o que o processo recebeu), `{{etapa.x}}` (o que uma etapa anterior entregou), `{{empresa.x}}` (dados da empresa), `{{context.parte}}` (uma parte do context do assunto, `MOTOR.md` §11.3) ou um valor fixo. Só o **bloco** usa mais quatro, ao passar algo de um processo para outro: `{{de.x}}` (o que o processo anterior entregou), `{{bloco.x}}` (informação compartilhada), `{{entrega.lugar.x}}` (a última versão da peça que nasceu naquele lugar) e `{{aprovada.lugar.x}}` (a última versão aprovada). O processo não enxerga o bloco.

**Dentro do processo,** toda etapa lê o que qualquer etapa anterior entregou. Para reaproveitar uma busca, a etapa que buscou entrega o resultado.

**Tipos de valor:** os nove da 1.73 (`texto`, `texto_longo`, `link`, `arquivo`, `data`, `numero`, `lista`, `json`, `referencia`) e mais dois: `opcao` e `sim_nao`. `arquivo` pode ser um conjunto.

## Processo

| Campo | O que é |
|---|---|
| `nome`, `setor`, `versao` | Identificação. A versão sobe a cada mudança; o que roda não muda |
| `recebe` | Cada item tem chave, tipo e se é obrigatório. `assunto` marca o item que diz sobre quem é o trabalho |
| `etapas` | Em ordem. Um ponto de ancoragem é uma etapa com `ponto: true` |
| `agendamento` | Âncora, direção e tipo de prazo padrão |
| `entrega` | Vazia, vale a da última etapa. Pode apontar outra |
| `resultados` | Como ele pode terminar. Padrão: `pronto` |
| `resultado_de` | A etapa e o item que dizem qual foi o resultado |
| `avalia` | Só para quem avalia uma peça: que resultados aprovam a versão |

## Etapa

| Campo | O que é |
|---|---|
| `apelido`, `nome` | Identificação dentro do processo |
| `quem` | `pessoa`, `agente` ou `funcao` |
| `quem_vem_de` | `{{recebe.x}}`: se o processo recebe `agente`, o agente faz; se recebe `pessoa`, uma pessoa. Sem valor, vale `quem`. O mesmo bloco serve quando quem responde muda pelo assunto |
| `responsavel` | Que pessoa, quando a etapa é de pessoa |
| `depois_de_dias` | Começa tantos dias depois da etapa anterior, como um segundo contato |
| `decide_por_item` | Só no ponto: uma decisão para cada item de uma lista, com as opções e quais exigem motivo |
| `ponto` | É um ponto de ancoragem; mantém itens de validação, foco, prazo e testes da 1.73 |
| `recomeca_de` | Só no ponto: se você reprovar, o trecho recomeça desta etapa, e ela e as seguintes voltam. Dá para trocar na hora. Vazio = a primeira do trecho |
| `recebe` | De onde vem cada valor |
| `funcoes` | O trabalho pronto que a etapa pode chamar. Uma função pode usar uma conexão, mas só se a etapa a liberou. De cada uma: momento (`antes`, `durante`, `conferencia`), parâmetros com origem, obrigatória ou não, máximo de chamadas, o que fazer se vier vazio, e que processo produz o que falta (`quem_produz`) |
| `conexoes` | O que a etapa pode acessar, em cinco grupos: `tabelas` (banco tabular), `arquivos` (banco de objetos), `rag`, `mcp` e `api`. Em cada uma, as ações liberadas e se é opcional |
| `modelo` | Lista de agentes e modelos, na ordem, e o que fazer quando acabam: `esperar`, `trocar` ou `trocar_depois_esperar` |
| `objetivo`, `instrucoes`, `passos`, `criterios`, `skill` | Como fazer. O passo a passo e os critérios de qualidade são os da 1.73 |
| `duracao_dias`, `contexto`, `tentativas` | Quanto dura, conversa nova ou continuação, e quantas vezes o agente pode tentar |
| `entrega` | Itens com chave e tipo |
| `compartilha` | Que itens entregues o bloco pode guardar. Sem bloco, não faz nada |
| `efeitos` | O que o sistema grava ou começa quando a etapa termina |

**Origem de cada parâmetro de função:** `fixo`, `do_processo` ou `do_agente` (só entre as opções dadas). Cliente, campos e limite nunca são do agente.

## Bloco

| Campo | O que é |
|---|---|
| `recebe` | O que precisa para começar |
| `comeca_com` | Manual, horário ou evento; pode ter mais de um |
| `nos` | Cada processo usado, com um nome próprio. O mesmo processo pode aparecer duas vezes. `espera`: `todos` aguarda um de cada lado; `todos_os_itens` aguarda todos os itens de uma lista. `versao_de` diz de que peça ele faz a versão nova. `avalia` diz que peça ele avalia. No lugar de `processo`, `processo_por` (2.2): o processo vem do valor que o bloco recebe, como `{"valor": "{{recebe.formato}}", "opcoes": {"estatico": "post_estatico", "carrossel": "post_carrossel"}}`; cada opção é conferida ao salvar |
| `comeca_em` | O primeiro |
| `ligacoes` | De quem, em que resultado, para quem, tipo, folga em dias, o que passa e `para_cada` item de uma lista |
| `compartilhado` | Cada item: chave, tipo, quem grava e quem lê. Vale até o fim do bloco. Quando o bloco cuida de vários itens ao mesmo tempo, cada um tem o seu valor e as suas versões |
| `regras` | O lado de fora do bloco, que o centralizador lê. Opcional: um bloco sem regras também roda à mão, por rotina ou por gatilho |

**As regras do bloco** (`MOTOR.md` §11.2):

| Campo | O que é |
|---|---|
| `precisa_de` | Os fatos (as marcas) que precisam existir: do item, do período dele ou do assunto. Uma lista dentro da lista quer dizer qualquer um deles: `[["identidade_aprovada", "sistema_visual_extraido"]]` |
| `chega_de_outro_assunto` | Fatos que chegam de um pedido a outro assunto |
| `comeca_quando` | `dias_antes_do_prazo`: só começa tantos dias úteis antes do prazo. `fim_do_fluxo`: só depois de todos os outros itens do mesmo pedido. `no_maximo_em_andamento`: quantos itens deste bloco andam juntos no assunto; com `por`, o limite vale por grupo (um valor que o bloco recebe), e a vez segue a prioridade. Vazio = assim que tiver o que precisa |
| `recebe` | De onde vem cada coisa que o bloco recebe: `{{assunto}}`, `{{item.x}}` (o que o item recebeu) ou `{{fato.x}}` (o que veio com o fato). Se existe, cobre tudo o que é obrigatório |
| `ao_terminar_grava` | `fatos`: os que ele grava. `itens`: os itens novos, cada um com o bloco, `para_cada` (uma lista que o bloco entrega), `passa` (`{{cada}}`, `{{cada.x}}` ou `{{de.x}}`), `prazo_final`, `prioridade` e `quando_todos_terminarem` (o fato gravado quando o último desses itens termina; lista vazia grava na hora) |
| `os_outros_esperam` | Sim ou não (2.3). Se o pedido tem um item deste bloco, os outros itens do mesmo pedido que precisam de um fato que ele grava esperam este item terminar, mesmo com alternativa e mesmo com o fato de um pedido anterior. Exige que o bloco grave algum fato |
| `tempo_estimado_dias` | Obrigatório. O palpite do desenho, em dias úteis |

**Conferido ao salvar as regras:** o bloco recebe o que as regras passam; tudo o que é obrigatório tem de onde vir; um fato lido está entre os esperados; o bloco não espera um fato que ele mesmo grava; o bloco que os outros esperam grava algum fato; a lista de `para_cada` e o `{{de.x}}` saem do bloco. Junto com os outros blocos e as receitas, o motor avisa o fato que ninguém grava, a espera circular (contando o caminho por um bloco que os outros esperam) e o bloco que nunca começa numa combinação de serviços, inclusive porque espera um bloco que nunca começa.

**Conferido ao salvar:** o resultado existe; quem recebe tem tudo o que é obrigatório; os tipos combinam; quem lê ou grava informação compartilhada está autorizado. Uma volta sem decisão de pessoa só gera aviso.

**Tipos de ligação:** `termino_inicio`, `inicio_inicio`, `termino_termino` e `inicio_termino`. O resultado só se aplica quando a ligação parte do término.

## Entrega

| Campo | O que é |
|---|---|
| `peca`, `versao` | O lugar onde a peça nasceu, e 1, 2, 3… |
| `processo` | O processo que a produziu |
| `itens` | Os valores entregues |
| `arquivos` | Todos os arquivos da peça, com o id no Drive e a marca de conferência |
| `situacao` | `pronta`, `aprovada`, `mudanca_pedida` ou `substituida` |
| `veio_de` | Modelo, foto, tema e versão anterior |

## Função

| Campo | O que é |
|---|---|
| `nome`, `faz`, `versao` | Identificação |
| `recebe`, `entrega` | Com tipos |
| `precisa` | As conexões e ações que usa. Vazio quando não usa nenhuma |
| `por_dentro` | `consulta`, `codigo`, `servico` ou `ia` |
| `age_fora` | Se muda algo em outro serviço. Se muda, leva chave de repetição |
| `onde_roda` | `servidor`, `servico` ou `computador` |
| `custo` | Gratuita, ou com limite de gasto |
| `se_vazio` | `seguir`, `avisar` ou `esperar` |

**Teste de uma consulta antes de aprovar:** só lê; só as tabelas declaradas; tem limite; não lê campo sigiloso; o resultado não muda quando os dados de outros clientes mudam; não passa do teto de linhas lidas. O usuário vê o resultado com dados reais e o tamanho em tokens.

## Conexão

| Campo | O que é |
|---|---|
| `nome`, `servico` | Por exemplo, `figma` |
| `tipo` | Na etapa: `tabelas`, `arquivos`, `rag`, `mcp` ou `api`. No sistema: `modelo` e `aviso` |
| `segredo` | O nome do segredo guardado; nunca o valor |
| `acoes` | Cada uma: `le`, `altera` ou `sensivel`. Ação nova começa bloqueada |
| `estado` | Funcionando ou não, e quando foi testada |
| `se_cair` | Tentar outra, esperar ou passar para uma pessoa |

| Tipo | O que o conector precisa saber fazer |
|---|---|
| `tabelas` | Ler e gravar nas tabelas dos esquemas ligados, com os filtros guardados na etapa |
| `arquivos` | Listar, baixar, enviar, conferir a versão |
| `rag` | Enviar ou atualizar documento, remover, buscar trechos com a origem |
| `mcp` | Listar ações; cada chamada passa pelo porteiro |
| `api` | Chamar um serviço de fora. Cada chamada é cadastrada antes: endereço, o que envia, o que volta e se lê, altera ou é sensível. Quem chama é o sistema; a senha não chega ao agente. Se altera algo, leva chave de repetição; se o serviço não aceita (`aceita_repeticao: false`), o sistema não repete sozinho e avisa |
| `modelo` | Começar uma etapa, receber o resultado, avisar que o limite acabou |
| `aviso` | Enviar uma mensagem, uma vez só |

## Esquema

| Campo | O que é |
|---|---|
| `nome`, `categoria`, `versao` | `essencial` ou `livre` |
| `depende` | Esquemas obrigatórios. Um essencial nunca depende de um livre |
| `tabelas` | Campos, regras e o que não repete. Regra `travada` não pode ser tirada |
| `consultas` | As que já vêm prontas |
| `visoes` | Lista, ficha, quadro, calendário, galeria |
| `ligado` | O botão |

**Mais três chaves de cada tabela:**

| Chave | O que diz | Exemplo |
|---|---|---|
| `quem_muda` | O que o agente grava na hora, o que só você muda e o que só muda por uma ação | O estado da proposta só muda por `aceitar_proposta` |
| `aberto_quando` | Que registros contam como abertos, para avisar antes de excluir | Uma negociação com situação `aberta` |
| `parte_de` | De que registro esta linha é um pedaço, para sair junto com ele | O item da proposta |

Sem `quem_muda`, tudo o que o agente grava vira sugestão.

**Mudança num esquema em uso:** acrescentar é livre; tirar um campo só esconde; trocar o tipo cria um campo novo. Antes de desligar, o sistema mostra que processos e blocos param.

## Pacote

O que se instala por cima do core: esquemas livres, funções, conexões, processos e blocos, cada um com a sua versão. Não leva dados, segredos nem mudança no core. Cada peça vai inteira dentro dele. Diz a versão mínima do core (`core_minimo`) e tem uma marca que mostra se foi alterado depois de fechado. Como instalar e atualizar: `INSTALACAO.md`.

## Do formato da 1.73 para o novo

| Na 1.73 | Na versão 2 |
|---|---|
| Modelo de Tarefa, dentro da sequência | Etapa |
| `entradas` | `recebe` da etapa |
| `saidas` | `entrega` da etapa |
| `parametros` do processo | `recebe` do processo |
| `{{t1.saidas.x}}` | `{{apelido.x}}` |
| `{{parametros.x}}` | `{{recebe.x}}` |
| `{{fonte.caminho}}` | Uma função, com os parâmetros guardados na etapa |
| `modo_padrao` (`manual`, `ia`) | `quem` (`pessoa`, `agente`, `funcao`) |
| `modelo_ia` | `modelo`, com a lista e o que fazer quando acaba |
| `ferramentas` | `conexoes` |
| Item da sequência com `"tipo": "ponto"` | Etapa com `ponto: true` |
| `processos_ligados` | Ligações do bloco |
| `dono`, `projeto` | Saem; se precisar, o processo recebe um cliente |

Exemplos completos: `formatos/EXEMPLOS.md`.
