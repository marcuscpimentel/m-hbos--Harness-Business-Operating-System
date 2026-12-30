# O motor do mHBOS, versão 2

**Situação:** escrito e testado em 22/12/2026. Na versão 2.2 (29/12/2026), o fluxo passou a se chamar **bloco** e o motor ganhou o **context** e o **centralizador** de cada assunto (§11). Este documento vale no lugar do que a especificação da 1.73 diz sobre execução e no lugar do documento de arquitetura do harness (os dois estão em `historico/v1.73/`).

O motor executa o que você configurou. Ele conhece processos, etapas, pontos, blocos, funções, conexões, esquemas, o context e o centralizador de cada assunto. Não conhece cliente, venda, post ou qualquer outra palavra de um negócio.

| Onde está | O quê |
|---|---|
| `motor/MODELO_MOTOR.md` | Cada tabela e cada coluna |
| `motor/modelo_motor.py` | A fonte das tabelas; `motor/gerar_motor.py` gera o banco em SQLite e em Postgres |
| `motor/nucleo.py` | As regras em código, como prova. Serve de referência para o núcleo final, em TypeScript |
| `motor/consultas.py` | As consultas do dia a dia, com a operação que usa cada uma |
| `motor/gerar_drizzle.py` e `motor/d1/` | O esquema Drizzle e a migração do D1 |
| `motor/prova_motor.py` | Os testes. `motor/medir_d1.py` roda o mesmo motor no D1 e mede o gasto |
| `formatos/formatos.schema.json` | O formato de cada peça |

## 1. As partes

- **Biblioteca:** processos, etapas reaproveitadas, blocos, funções, Skills e setores, cada um com as suas versões. `uso_peca` guarda que peça usa que peça.
- **Conexões e esquemas:** os acessos da empresa, as ações de cada um e as tabelas que ela instalou.
- **Execução:** o que está rodando. Bloco, processo, etapa, ponto, ligação acionada, versão da peça, arquivo e informação compartilhada.
- **Assuntos:** o context e o centralizador de cada assunto: as partes do context, os itens de trabalho, os fatos gravados e as receitas (§11).
- **Automação:** rotinas e gatilhos.
- **Fundação:** quem faz, histórico, avisos, configurações, sugestões e lembretes.

**Como o motor aponta para um negócio.** Ele guarda o nome da tabela e o registro, como `assunto_entidade` e `assunto_id`. É assim que se acha todo o trabalho de um cliente sem o motor saber o que é um cliente. Vazio quer dizer que o trabalho é da própria empresa. Na 2.2, o assunto passa a ser também o dono do context e do centralizador (§11).

## 2. Estados

**Etapa**

```text
bloqueada ──(chegou a vez)──► pronta ──► em_andamento ──► concluida
pronta ──(falta algo)──► esperando ──(chegou)──► pronta
em_andamento ──(falhou, ou a reserva venceu)──► pronta
concluida ──(você mandou recomeçar o trecho, antes de o processo terminar)──► bloqueada
qualquer uma aberta ──(você dispensou, com motivo)──► dispensada
```

`esperando` sempre diz o que falta: `entrada`, `conexao`, `esquema_desligado`, `limite_de_uso`, `computador`, `autorizacao`, `bloco`, `data` ou `context` (falta uma parte do context do assunto). Atrasada e com falha são condições calculadas, e não estados. Quem fez a etapa está na execução; por isso `concluida_por_ia` deixou de existir.

**Ponto de ancoragem:** `inativo → aguardando_validacao → aprovado`, ou `reprovado`, `liberado_forcado` e `parado`, como na 1.73. Cada ponto é decidido por si.

**Processo:** `planejado → em_andamento → concluido`, ou `dispensado`. Ao terminar, guarda o resultado.

**Bloco:** `em_andamento → concluido`, ou `dispensado`. `parado_desde` marca o bloco em que nada anda e que precisa de você.

**Item do centralizador:** `aguardando → liberado → em_andamento → concluido`, ou `dispensado`, com motivo. Aguardando quer dizer que falta um fato ou a data. Atrasado e em risco são calculados, e não estados (§11.6).

**Versão da peça:** `pronta → aprovada`, `mudanca_pedida` ou `substituida`.

**Pedido a serviço de fora:** `enviada → feita`, `falhou` ou `incerta`. Antes disso, `esperando_voce`, quando é sensível. `barrada`, quando o porteiro não deixou.

## 3. Como um processo anda

1. **Começar.** O processo é copiado com a versão do momento. Mudar o processo depois não mexe no que já roda.
2. **Uma etapa de cada vez, na ordem.** Quando chega a vez dela, os valores são resolvidos e gravados.
3. **Antes de liberar,** o motor confere as conexões obrigatórias, os esquemas ligados e os dados da empresa. Se algo falta, a etapa espera e continua sozinha quando voltar. O que está marcado como opcional não segura.
4. **Ao entregar,** tudo o que a etapa promete precisa vir. Se não vier, nada é gravado.
5. **Esperar dias.** Uma etapa pode começar tantos dias depois da anterior.
6. **Decidir item por item.** Um ponto pode receber uma lista. Cada item tem a sua decisão, com motivo quando a opção exige, e só os itens de cada opção seguem adiante.
7. **Recomeça a partir de.** Ao reprovar um ponto, você diz de que etapa do trecho o trabalho recomeça. Ela e todas as seguintes do trecho voltam, porque cada uma lê o que a anterior entregou; as de antes ficam. O ponto já diz a etapa padrão (`recomeca_de`), e você pode trocar na hora. Sem nada dito, recomeça da primeira do trecho. Vale enquanto o processo não terminou. Depois, mudança é outro processo.
8. **Quem faz pode vir do que o processo recebe.** Uma etapa pode dizer `quem_vem_de: {{recebe.x}}`: se chega `agente`, o agente faz; se chega `pessoa`, uma pessoa. Assim o mesmo bloco serve quando quem responde muda pelo assunto, sem um bloco diferente.
9. **Terminar.** O processo guarda o resultado. Se entregou arquivo, nasce uma versão da peça.

**Falha do agente.** A etapa volta para a fila até o número de tentativas da etapa. Depois passa para uma pessoa. O processo continua aberto.

## 4. Como um bloco anda

- **O bloco é congelado ao começar:** o mapa e a versão de cada processo.
- **O resultado escolhe a ligação.** Resultado sem ligação não começa nada.
- **Quatro tipos de ligação, com folga em dias.** Término com início e início com início começam um processo. Término com término e início com término seguram a última etapa. Folga negativa começa antes do fim previsto, e por isso não pode esperar a entrega do outro.
- **Um processo para cada item.** Cada item da lista ganha um ramo só seu, com as suas versões e a sua informação compartilhada. Vale também quando um processo entrega duas listas, ou quando a mesma lista é refeita: os números nunca se repetem no mesmo bloco. Lista vazia não trava.
- **Encontro de todos os lados** (`espera: todos`). Começa quando chegou um de cada lado. Se os lados chegam mais de uma vez, formam pares, na ordem de chegada. Dois lados não podem passar o mesmo item, porque não haveria como saber qual vale.
- **Encontro de todos os itens** (`espera: todos_os_itens`). Começa uma vez, quando nenhum item está mais em andamento, e recebe a lista na ordem original.
- **Sem limite** de processos, de corrente ou de voltas.
- **Bloco parado.** Se nada anda e nada espera uma pessoa ou uma data, o motor avisa. Você manda seguir com o que chegou ou descarta a ligação.

**Versões da peça.** Cada lugar do bloco que entrega arquivo cria a sua peça. Um processo de alteração diz de qual peça ele faz a versão nova (`versao_de`), e o que não mudou vem da anterior. Um processo de avaliação diz qual peça ele avalia (`avalia`). Assim, `{{aprovada.criar.arquivos}}` é sempre a última versão aprovada da peça que nasceu em "criar".

## 5. Quem trabalha

**Fila do agente.** Primeiro o que é para alguém de fora da empresa (o centralizador do assunto diz, §11.4), depois o prazo rígido, depois quem tem menos folga (§11.6), depois a prioridade e a data. Ao pegar uma etapa, ela fica reservada. Reserva vencida volta para a fila.

**Quando acaba o limite de uso,** vale o que a etapa diz:

| Regra | O que acontece |
|---|---|
| `esperar` | Não troca. Volta sozinha quando o limite renova |
| `trocar` | Usa o próximo da lista. Se nenhum pode, fica com você, com aviso |
| `trocar_depois_esperar` | Usa o próximo. Se nenhum pode, espera o primeiro que renovar |

Toda troca fica registrada na execução, com o motivo.

**Etapa do sistema.** Uma função roda sem agente e sem gastar tokens.

**Porteiro.** Um pedido a um serviço de fora só passa se a ação está no cadastro, está liberada na empresa e está liberada naquela etapa. Ação sensível espera a sua autorização. O pedido que muda algo leva uma identificação, e o mesmo pedido nunca é feito duas vezes. Se o serviço não respondeu e não aceita repetição, o motor não tenta de novo: vira pendência para você conferir.

## 6. Como grava, sem perder e sem duplicar

1. **Arquivo primeiro.** O programa do computador envia o arquivo. Só depois a etapa é concluída.
2. **Um lote por passo.** Etapa, execução, arquivos, histórico e aviso entram juntos, ou nada entra.
3. **Guarda.** Todo lote confere se o registro ainda é o que foi lido. Se alguém mudou antes, o lote inteiro cai.
4. **Avançar é repetível.** O próximo passo é sempre calculado do que está gravado. Se o servidor cair entre dois lotes, o relógio continua de onde parou.
5. **Travas contra repetição no banco:** uma ligação aciona uma vez por ramo; uma rotina, uma vez por período; um evento, uma vez por gatilho; um processo produz uma versão.

O D1 não deixa ler no meio de uma transação. Por isso a guarda é um comando dentro do próprio lote, que falha de propósito quando o registro mudou.

## 7. Tempo, avisos e histórico

- **Prazos, âncora, direção e tipo de prazo** continuam como na D-033. O padrão vem do processo, e não de haver um cliente.
- **Relógio.** A cada 15 minutos: reservas vencidas, folgas que terminaram, limites renovados, rotinas, gatilhos e lembretes. Na primeira passada de cada hora, também as regras de data e a conferência de cada centralizador aberto (§11). Só código, sem IA.
- **Avisos.** Numerados em ordem, só com números e identificações, sem texto de cliente. Novos: bloco iniciado, concluído e parado, conexão com problema e pedido que espera você. Na 2.2: item liberado, item concluído, item com prazo em risco, item com problema, assunto fechado e context alterado.
- **Lembretes** podem olhar qualquer campo de data de qualquer tabela.
- **Histórico.** Toda mudança fica registrada, com quem, quando e o que mudou.

## 8. O que foi testado

**112 testes passaram**, com o estado inteiro no banco e nada na memória. Entre eles:

- o post para cliente com três versões, a padaria e um mês com vários posts respondidos fora de ordem;
- os quatro tipos de ligação, com folga e com folga negativa;
- falha do agente, limite de uso, reserva vencida, pedido repetido e serviço que não responde;
- 12 blocos montados errado, cada um recusado com o seu motivo;
- o centralizador (44 testes da 2.2): receita, fluxo de um pedido, marca que vale entre pedidos, serviço que se repete por período, prazos de trás para a frente em dias úteis, tempo estimado pelo histórico, fila, conferência, ligação entre assuntos, context, recomeça a partir de, quem faz vindo do assunto e as regras que os testes de uso pediram (§11.9). Inclui 24 rodadas com o servidor caindo no meio da gravação, metade delas com as regras de §11.9: o resultado foi o mesmo de quando nada cai;
- o item que os outros do pedido esperam (8 testes da 2.3, §11.11): o pedido com e sem o item, o fato que já existe de um pedido anterior, outro pedido do mesmo assunto, o item dispensado, o item que entra depois, a conferência ao salvar e 12 rodadas com o servidor caindo no meio da gravação;
- 300 meses sorteados e 1.200 blocos de desenho sorteado, com cerca de 8.400 quedas do servidor no meio da gravação. O resultado foi igual ao de quando nada cai.

**No D1 local, com três anos de histórico (cerca de 324 mil registros):** o bloco inteiro rodou, e a guarda derrubou o lote como devia. Um dia cheio lê 0,4% e grava 12% do plano gratuito. Essa medida foi feita com um bloco aberto. O relógio lê mais quando há muitos abertos; medir de novo na fase 3.

**Erros que os testes acharam no desenho, já corrigidos:** posts do mesmo mês se misturavam; o primeiro processo não guardava sobre quem era o trabalho; um bloco com um lugar que ninguém alcança era aceito; um encontro que só esperava uma data era avisado como parado; dois lados podiam passar o mesmo item; e o encontro dependia do horário de chegada.

**Erro que os testes da 2.2 acharam, já corrigido:** se o servidor caísse logo depois de um bloco terminar, o item dele ficava em andamento para sempre. Agora a função que reage confere isso primeiro e continua de onde parou.

**Regra escrita, ainda sem teste neste motor:** testes automáticos do ponto, agendamento de trás para a frente dentro do processo, gatilhos por evento, lembretes, sugestões, efeitos da etapa e a página de aprendizados. São regras da 1.73 que continuam. Entram nos cenários da fase 3.

**Só no ambiente real:** o programa do computador, os agentes de verdade, os serviços de fora e o D1 na Cloudflare.

## 9. As decisões técnicas antigas

As 28 do modelo lógico e as 13 do modelo físico foram revistas uma a uma. O resultado está no `BANCO.md`, §5 e §6. As que mudaram:

| Decisão | Como ficou |
|---|---|
| L-09 | A etapa avulsa vem da biblioteca; não precisa de dono |
| L-23 | A ligação saiu do processo. O que foi acionado fica em `ligacao_aplicada` |
| L-24 | Saiu. Não há nível |
| L-25 | O modelo virou uma lista, com o que fazer quando acaba |
| L-28 | Levada até o fim: nenhuma coluna do motor aponta para tabela de negócio |
| F-01 e F-03 | Valem para o motor. A tabela de um esquema é criada pela fábrica (`INSTALACAO.md`) |

## 10. Decisões técnicas novas

| Nº | Decisão | Por quê |
|---|---|---|
| M-01 | O conteúdo da peça fica inteiro numa coluna só, por versão. `uso_peca` guarda o que é preciso procurar | A peça é sempre lida e copiada inteira |
| M-02 | Duas tabelas a mais que no plano: `uso_peca` e `chamada` | Saber o que para ao desligar algo, e nunca repetir um pedido a serviço de fora |
| M-03 | O ramo é um caminho escrito: 0 é o tronco, 0.3 é um item | Um item enxerga o que é do tronco sem copiar nada |
| M-04 | Um passo por lote, com guarda, e avanço repetível | Funciona no D1 e aguenta queda em qualquer ponto |
| M-05 | Encontro forma pares na ordem de chegada | Sem isso, o resultado dependia do horário |
| M-06 | O bloco só é salvo se todo lugar tem como começar | Um lugar que ninguém alcança ficaria esperando para sempre |
| M-07 | As 7 tabelas novas da 2.2 começam com `mh_` | O começo `mh_` estava guardado para as tabelas que o motor ganhasse (`definicao_tabela`). Assim nunca batem com uma tabela de empresa |
| M-08 | No banco, a marca do assunto se chama **fato** (`mh_fato`, `{{fato.x}}`, `fatos` nas regras do bloco) | A conferência do motor barra a palavra "marca", porque ela também quer dizer marca de cliente. Nas conversas, continua marca |
| M-09 | As chaves únicas do context, do centralizador, do item e do fato são um texto montado pelo núcleo | Um assunto vazio (a própria empresa) não funciona numa chave única de colunas, porque o banco trata dois vazios como diferentes |
| M-10 | As regras do bloco ficam na própria definição do bloco, que é versionada; não numa tabela à parte | Mudam junto com o bloco, e o bloco em uso fica com as regras com que começou |
| M-11 | O tempo estimado e a folga são calculados na hora, e não guardados | O tempo sai da mediana das últimas execuções do bloco (tabela de itens, com índice). A folga muda todo dia; guardada, ficaria velha |
| M-12 | O pedido (o contrato, numa agência) é um registro de qualquer tabela, como o assunto: `pedido_entidade` e `pedido_id` | O motor não sabe o que é contrato. Os itens de um mesmo pedido formam o fluxo dele, sem tabela própria |

## 11. O context e o centralizador de cada assunto (versão 2.2)

Decidido com o usuário em 29/12/2026 (D-137 a D-147) e acertado pelos testes de uso (D-148). A 2.3 acrescenta o item que os outros do pedido esperam (D-149, §11.11). Tudo é genérico, como o resto do motor: o motor oferece o mecanismo, e as partes do context, os blocos, os fatos e as receitas são da empresa (D-059, D-133).

### 11.1 As camadas

Etapas e pontos formam o **processo**. Processos formam o **bloco**: um conjunto de processos que faz sentido junto, com a avaliação e a alteração dentro dele. O **assunto** diz de quem é o trabalho (um registro da empresa, ou a própria empresa). Cada assunto tem um **context** (o que se sabe dele) e um **centralizador** (o andamento do trabalho dele).

**Exemplo.** Numa agência, "Identidade visual" é um bloco: pesquisa, desenvolvimento, avaliação e alteração. O assunto é a cliente Dra. Ana. O context dela guarda o tom de voz e a identidade aprovada. O centralizador dela sabe que a identidade está pronta e que o site pode começar.

**Fluxo** voltou como um nome, sem tabela e sem configuração: é o caminho inteiro dos blocos de um pedido, do primeiro ao último. Cada pedido (numa agência, cada contrato) tem o seu fluxo. Nas versões até a 2.1, "fluxo" era o que hoje é o bloco.

### 11.2 O bloco

O bloco é o fluxo da 2.1 com outro nome. Por dentro, faz tudo o que o fluxo fazia: ligações pelo resultado, um processo para cada item, encontros, congelar ao começar (§4). O que muda é o **lado de fora**, as `regras`, que o centralizador lê:

| Regra | O que diz | Exemplo (numa agência) |
|---|---|---|
| `precisa_de` | Os fatos que precisam existir para começar. Uma lista dentro da lista quer dizer qualquer um deles | Papelaria precisa de `[identidade_aprovada, sistema_visual_extraido]` |
| `chega_de_outro_assunto` | Fatos que chegam de um pedido a outro assunto (§11.7) | A grade de marketing precisa dos posts aprovados de um caso |
| `comeca_quando` | Condições além dos fatos: `dias_antes_do_prazo`; `fim_do_fluxo` (só depois de todos os outros itens do mesmo pedido); `no_maximo_em_andamento` (quantos itens deste bloco andam juntos no assunto), com `por` para valer por grupo. Vazio = começa assim que pode | `dias_antes_do_prazo: 3`; reprodução: `no_maximo_em_andamento: 1, por: categoria` |
| `recebe` | De onde vem o que o bloco recebe: `{{assunto}}`, `{{item.x}}` ou `{{fato.x}}` | O lego de post recebe a identidade do fato |
| `ao_terminar_grava` | Os fatos que ele grava e os itens novos que ele põe na lista. Cada linha de itens pode dar a `prioridade` e o fato `quando_todos_terminarem`, gravado quando o último daqueles itens termina (lista vazia grava na hora) | A agenda grava um item de post para cada item dela e, quando todos terminam, `posts_do_periodo_prontos` |
| `os_outros_esperam` | Se o pedido tem um item deste bloco, os outros itens do pedido que precisam de um fato que ele grava esperam este item terminar, mesmo com alternativa (§11.11) | A identidade nova: com ela no contrato, a agenda não começa com o logo antigo extraído |
| `tempo_estimado_dias` | O palpite do desenho, em dias úteis | 5 |

- **O bloco termina quando a peça dele está aprovada.** A avaliação fica dentro dele.
- **Os blocos não se chamam.** Tudo começa pelo centralizador.
- **O mesmo bloco pode trocar o processo do meio** pelo valor que recebe (`processo_por`). Exemplo (numa agência): o lego de post com o post estático, o carrossel ou o story, conforme o formato do item. Ao salvar, cada opção é conferida como se fosse o único processo do lugar.
- **O assunto do bloco vale para todos os processos dele.** O que um processo recebe como assunto, quando a ligação não passa, é o assunto do bloco.
- As regras ficam na definição do bloco, que é versionada (M-10). Ao salvar, o motor confere que elas fecham (§11.8).

### 11.3 O context do assunto

O que se sabe de um assunto, em **partes** com nome, que a empresa define (`mh_parte_context`). Exemplos: tom de voz, identidade, público.

- **Versão atual:** uma linha por parte, em `mh_context`. A leitura é uma consulta simples, direto na linha, pelo índice. Sem cache; só se a medição da fase 3 pedir.
- **Registro de alterações:** `mh_context_registro`, que só cresce. Cada linha guarda o texto novo inteiro da parte, o porquê, o processo que gravou, o ponto que aprovou e quem aprovou. A versão de qualquer data sai daqui. Arquivar fora do banco o que tiver alguns anos fica para quando o tamanho pedir, sem perder a reconstrução.
- **Quem grava:** cada parte tem um processo dono. Só uma etapa dele grava a parte, como efeito (`gravar_context`), e só depois de um ponto aprovado no mesmo processo.
- **Quem lê:** qualquer etapa, com `{{context.parte}}`. O valor é do assunto do processo e entra no que a etapa recebe. Se a parte ainda não existe, a etapa espera (`context`) e segue sozinha quando ela for gravada.
- Vale também para a própria empresa (assunto vazio). O context de um assunto nunca aparece em outro.

O context é o lugar permanente do assunto. A informação compartilhada (D-122) continua valendo só dentro de um bloco.

### 11.4 O centralizador do assunto

Um por assunto (`mh_centralizador`). Junta três coisas:

1. **A tabela de itens** (`mh_item`): uma linha por item de trabalho, com o tipo de bloco, a situação, o que recebeu, o que entregou, o pedido, o período, o prazo final, o prazo calculado e o item que o pediu. É também o painel: num lugar só, onde está cada assunto.
2. **Os fatos** (`mh_fato`): o que os blocos gravaram ao terminar, como `identidade_aprovada`. Valem para todos os pedidos do assunto. Um fato pode valer só para um item, ou só para um período (§11.5).
3. **`de_fora`:** o trabalho é para alguém de fora da empresa. Os itens dele vêm antes dos internos na fila.

**A função que reage.** Depois de cada gravação que mexe nos itens ou nos fatos de um assunto, o motor roda uma função: lê os itens e as regras, libera o que tem os fatos de que precisa e começa o bloco liberado, pelo motor de blocos que já existe. Quando o bloco termina, o item fica concluído com o que o bloco entregou, os fatos são gravados, os itens novos entram, e a função roda de novo. É só código, repetível como o resto (M-04): o próximo passo sai sempre do que está gravado. As regras de data são conferidas pelo relógio, uma vez por hora; o que muda por gravação começa na hora.

**A inteligência fica nos processos.** O centralizador só obedece às regras. Quem decide quantos posts pedir é um processo, não o centralizador.

**Quem põe itens na lista:** a receita (§11.5), um bloco que termina, uma pessoa a qualquer hora, um item de outro assunto (§11.7) e a rotina de uma data que se repete.

**Gatilho e rotina sem `pelo_centralizador`** continuam como antes: começam um processo ou um bloco direto, sem item. O centralizador não os vê, e eles não gravam fatos. Para o trabalho de um assunto, use a rotina pelo centralizador ou um processo que aplica a receita como efeito (por exemplo, o que ativa um contrato).

### 11.5 A receita, o pedido e o serviço que se repete

**A receita** de um serviço é uma tabela configurável (`mh_receita`), com uma linha por bloco. Serviço novo é receita nova.

**Ao aplicar a receita num pedido** (`aplicar_receita`), o motor grava os itens que faltam e o centralizador começa o que já pode.

- **Chave única do item:** pedido + tipo de bloco + período (+ uma chave, para os itens de uma lista). O mesmo item nunca entra duas vezes no mesmo pedido.
- **Os fatos valem entre pedidos.** No pedido novo, o bloco feito uma vez cujo fato o assunto já tem fica como **já atendido** e não é refeito. Só é refeito se o pedido pedir aquele bloco (`refazer`).

**Exemplo (numa agência).** Em janeiro, a cliente contrata identidade e social media: fluxo 1. Em junho, contrata um site: fluxo 2. A identidade não é refeita, porque o fato `identidade_aprovada` já existe; o site começa na hora. Se em junho ela quisesse uma identidade nova, o pedido diria `refazer: identidade`.

**O serviço que se repete** é um pedido e um fluxo, que se repete por dentro, por período. Cada linha da receita diz se o bloco é feito **uma vez** (por exemplo, a estratégia, no começo) ou **por período** (por exemplo, a agenda do mês, os posts, o resumo de métricas).

- Ao aplicar, nascem os blocos de uma vez e os do primeiro período, e uma **rotina do pedido** (a rotina que já existe, com `receita` e `pedido`).
- Antes de cada período começar, a rotina faz nascer os blocos dele, uma vez só. Quantos dias antes é configuração (`antecedencia_dias`; padrão nas Configurações). Exemplo: mensal, com 11 dias de antecedência, nasce por volta do dia 20.
- Enquanto a rotina estiver ligada, os períodos continuam. Quando o pedido termina, quem o encerra desliga a rotina ou põe o fim.
- Períodos: semanal, quinzenal, mensal, bimestral, trimestral, semestral e anual, contados do início do pedido (os mesmos dos esquemas livres).
- **Prazo de cada período:** a linha da receita pode dar o prazo do bloco por período, contado do período: um dia do mês (o último, se o mês for curto) ou dias depois do começo ou do fim. Exemplo: as métricas vencem no último dia do mês e, com `dias_antes_do_prazo: 0`, só começam nele; a agenda vence 3 dias antes do mês.
- **O fato de um período vale só para aquele período.** A agenda aprovada de janeiro não libera os posts de fevereiro. Os itens que um bloco põe na lista ficam no período dele.

### 11.6 A gestão de prazo

- **Prazo final no item.** Exemplo (numa agência): a grade da Dra. Ana vai ao ar dia 12.
- **De trás para a frente.** Quem grava um fato de que um item precisa tem de terminar antes do prazo dele menos o tempo dele: grade no ar dia 12 → posts aprovados até dia 11 → identidade aprovada até dia 9. O prazo calculado fica gravado em cada item.
- **Só dias úteis**, pelo calendário da empresa (D-025). Trabalhar num dia não útil conta como adiantamento. Um prazo que cai num dia não útil conta, para começar o bloco, do último dia útil antes dele: as métricas que vencem no domingo, 31, começam na sexta, 29.
- **Tempo estimado de cada bloco:** o palpite do desenho, até haver histórico; depois, a mediana das últimas execuções reais. Quantas usar e o mínimo para trocar o palpite são configuração (padrão 10 e 3).
- **Folga** = dias úteis até o prazo, menos o que falta do bloco. Negativa quer dizer que, pelo ritmo atual, vai estourar: o motor avisa (`item_prazo_em_risco`).
- **Fila:** o que é para alguém de fora primeiro, depois o prazo rígido, depois a menor folga, depois a prioridade.
- **Datas que se repetem** (fim do mês, a cada 3 meses) viram itens com prazo, por uma rotina do centralizador, em qualquer frequência. O prazo segue a mesma regra da receita.
- **O item que ainda vai pedir itens** (a agenda, antes de pedir os posts) termina antes o bastante para eles: o prazo dele desconta o tempo do bloco que ele vai pedir.
- Começa o que tem o que precisa, mesmo antes da hora: isso é adiantar. `comeca_quando` segura um bloco quando é preciso esperar.

### 11.7 A ligação entre assuntos

Um item pode pedir um item em outro assunto (`acrescentar_item` com `item_pai_id` e `devolve`). O item pedido herda o prazo calculado. Quando termina, o motor grava o fato `devolve` no item que pediu, e só para ele. Se o item pedido põe itens na lista (a agenda que pede os posts), a devolução espera também esses itens, e eles herdam o prazo inteiro. Pedir um item que já existe no pedido liga o pedido a ele, sem duplicar. Um assunto nunca lê a tabela do outro: a ligação é o pedido e a resposta.

**Exemplo (numa agência).** O calendário de marketing da própria empresa pede "posts aprovados" a um caso. A grade dele só começa quando os posts daquele caso chegam.

### 11.8 A conferência e o fechamento

Só avisam, com o problema, o assunto e o que fazer. Nada é barrado nem corrigido.

- **Ao salvar um bloco ou uma receita:** o fato que nenhum bloco grava; a espera circular (A espera B, e B espera A); e a simulação: o motor gera as combinações de receitas e roda cada uma até o fim, para achar o bloco que nunca começa.
- **Durante, a cada mudança e pelo relógio,** com um aviso por problema por dia: o item que espera um fato que não vem mais (por exemplo, uma identidade cancelada), o bloco parado, o prazo em risco, o bloco que não consegue começar e a entrega incompleta.
- **Fechamento:** quando todos os itens de um assunto terminam, o motor confere que cada um ficou pronto ou foi dispensado com motivo, e que as entregas e os fatos prometidos existem. Então fecha o centralizador e avisa. Um item novo reabre.

### 11.9 Regras de bloco que os testes de uso pediram (29/12)

Depois da aprovação da 2.2, processos de exemplo de uma empresa real rodaram no motor. O que o motor ainda não fazia entrou (D-148). Cada mecanismo é geral; o exemplo é só um exemplo, numa agência.

| O que | Para que serve | Exemplo (numa agência) |
|---|---|---|
| `quando_todos_terminarem`, numa linha de itens novos | Um bloco espera todos os itens que outro bloco pediu, e não só o primeiro que fica pronto. Lista vazia grava na hora | A grade só começa com todos os posts do mês aprovados |
| A devolução entre assuntos espera os itens que o pedido gerou | O pedido a outro assunto só responde quando o trabalho inteiro dele terminou | A grade da própria empresa espera todos os posts de um caso |
| `processo_por` | O mesmo bloco serve para vários casos parecidos, trocando só o processo do meio pelo valor que recebe | O mesmo lego de post, com post estático, carrossel ou story |
| `precisa_de` com alternativa | Um bloco pode começar com um fato ou com outro | Papelaria com a identidade aprovada ou com o sistema visual extraído |
| `no_maximo_em_andamento`, com `por`, e a `prioridade` do item novo | Limita quantos itens do mesmo bloco andam juntos, por grupo; a vez segue a prioridade | Uma reprodução de cada categoria do acervo por vez |
| `fim_do_fluxo` | O bloco que fecha um pedido começa depois de todos os outros itens dele | Guardar as peças de um trabalho quando ele termina |
| Prazo do período na receita e na rotina, em qualquer frequência | O trabalho que se repete tem prazo contado do período: um dia do mês ou dias depois do começo ou do fim | Fechamento no último dia do mês; revisão a cada 3 meses |
| O assunto do bloco vale para todos os processos dele | Os processos que recebem o assunto não precisam dele em cada ligação | Todos os processos de um cliente sabem de que cliente são |
| Quem faz vindo do assunto aceita o modelo da IA escrito | A mesma etapa serve para uma pessoa ou para o agente, conforme o assunto | Num caso de teste, a IA responde no lugar do cliente |
| `alterar_prioridade_item` | Muda a vez de quem já espera | Repriorizar uma fila |
| Prazo num dia não útil | Conta do último dia útil antes dele, porque dias não úteis não entram na contagem | O que vence no domingo começa na sexta |

### 11.10 Configurações novas

| Grupo | Chave | Padrão | O que é |
|---|---|---|---|
| prazos | `dias_uteis` | sim | Conta só dias úteis |
| prazos | `feriados` | nenhum | As datas que não contam |
| centralizador | `execucoes_para_estimar` | 10 | Quantas execuções reais entram na mediana do tempo |
| centralizador | `minimo_para_estimar` | 3 | A partir de quantas o histórico vale no lugar do palpite |
| centralizador | `antecedencia_dias` | 10 | Quantos dias antes de cada período os itens dele nascem |

### 11.11 O item que os outros do pedido esperam (2.3)

Decidido pelo usuário em 29/12/2026, às 22h01 (D-149). Um bloco pode dizer que os outros esperam por ele (`os_outros_esperam: true`). Se um pedido tem um item desse bloco, os outros itens do mesmo pedido que precisam de um fato que ele grava esperam esse item terminar, com tudo o que ele pediu.

| Situação | O que acontece | Exemplo (numa agência) |
|---|---|---|
| O pedido tem o item marcado | Quem precisa do fato dele espera, mesmo que tenha uma alternativa em `precisa_de` e mesmo que o fato já exista de um pedido anterior | Contrato com identidade nova e social media: a agenda espera a identidade nova ser aprovada |
| O pedido não tem o item marcado | A alternativa vale como antes | Contrato só de social media: a agenda começa com o sistema visual extraído |
| Outro pedido do mesmo assunto | Não espera: a regra é de cada pedido | Um contrato antigo do mesmo cliente segue com o que já tinha |
| O item marcado é dispensado | A espera acaba, e a alternativa volta a valer | A cliente desiste da identidade nova |
| O item marcado entra depois | Quem já foi liberado e ainda não começou espera. O que já começou não para | A identidade nova é acrescentada ao contrato depois |

- **Sem pedido,** valem os itens do assunto, como no fim do fluxo.
- **Conferido ao salvar:** o bloco marcado tem de gravar algum fato; a espera circular conta o caminho por um bloco marcado, mesmo numa alternativa; e a simulação das combinações de serviços avisa quando o bloco marcado nunca começa e trava quem espera por ele.
- **Os prazos** já contavam o item marcado: quem grava um fato de que outro precisa termina antes dele (§11.6).
- **O banco não muda:** as regras do bloco ficam na definição dele.

