# O motor do mHBOS, versão 2

**Situação:** escrito e testado em 22/12/2026. Este documento vale no lugar do que a especificação da 1.73 diz sobre execução e no lugar do documento de arquitetura do harness (os dois estão em `historico/v1.73/`).

O motor executa o que você configurou. Ele conhece processos, etapas, pontos, fluxos, funções, conexões e esquemas. Não conhece cliente, venda, post ou qualquer outra palavra de um negócio.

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

- **Biblioteca:** processos, etapas reaproveitadas, fluxos, funções, Skills e setores, cada um com as suas versões. `uso_peca` guarda que peça usa que peça.
- **Conexões e esquemas:** os acessos da empresa, as ações de cada um e as tabelas que ela instalou.
- **Execução:** o que está rodando. Fluxo, processo, etapa, ponto, ligação acionada, versão da peça, arquivo e informação compartilhada.
- **Automação:** rotinas e gatilhos.
- **Fundação:** quem faz, histórico, avisos, configurações, sugestões e lembretes.

**Como o motor aponta para um negócio.** Ele guarda o nome da tabela e o registro, como `assunto_entidade` e `assunto_id`. É assim que se acha todo o trabalho de um cliente sem o motor saber o que é um cliente. Vazio quer dizer que o trabalho é da própria empresa.

## 2. Estados

**Etapa**

```text
bloqueada ──(chegou a vez)──► pronta ──► em_andamento ──► concluida
pronta ──(falta algo)──► esperando ──(chegou)──► pronta
em_andamento ──(falhou, ou a reserva venceu)──► pronta
concluida ──(você mandou refazer, antes de o processo terminar)──► bloqueada
qualquer uma aberta ──(você dispensou, com motivo)──► dispensada
```

`esperando` sempre diz o que falta: `entrada`, `conexao`, `esquema_desligado`, `limite_de_uso`, `computador`, `autorizacao`, `fluxo` ou `data`. Atrasada e com falha são condições calculadas, e não estados. Quem fez a etapa está na execução; por isso `concluida_por_ia` deixou de existir.

**Ponto de ancoragem:** `inativo → aguardando_validacao → aprovado`, ou `reprovado`, `liberado_forcado` e `parado`, como na 1.73. Cada ponto é decidido por si.

**Processo:** `planejado → em_andamento → concluido`, ou `dispensado`. Ao terminar, guarda o resultado.

**Fluxo:** `em_andamento → concluido`, ou `dispensado`. `parado_desde` marca o fluxo em que nada anda e que precisa de você.

**Versão da peça:** `pronta → aprovada`, `mudanca_pedida` ou `substituida`.

**Pedido a serviço de fora:** `enviada → feita`, `falhou` ou `incerta`. Antes disso, `esperando_voce`, quando é sensível. `barrada`, quando o porteiro não deixou.

## 3. Como um processo anda

1. **Começar.** O processo é copiado com a versão do momento. Mudar o processo depois não mexe no que já roda.
2. **Uma etapa de cada vez, na ordem.** Quando chega a vez dela, os valores são resolvidos e gravados.
3. **Antes de liberar,** o motor confere as conexões obrigatórias, os esquemas ligados e os dados da empresa. Se algo falta, a etapa espera e continua sozinha quando voltar. O que está marcado como opcional não segura.
4. **Ao entregar,** tudo o que a etapa promete precisa vir. Se não vier, nada é gravado.
5. **Esperar dias.** Uma etapa pode começar tantos dias depois da anterior.
6. **Decidir item por item.** Um ponto pode receber uma lista. Cada item tem a sua decisão, com motivo quando a opção exige, e só os itens de cada opção seguem adiante.
7. **Refazer** vale para as etapas do trecho, enquanto o processo não terminou. Depois, mudança é outro processo.
8. **Terminar.** O processo guarda o resultado. Se entregou arquivo, nasce uma versão da peça.

**Falha do agente.** A etapa volta para a fila até o número de tentativas da etapa. Depois passa para uma pessoa. O processo continua aberto.

## 4. Como um fluxo anda

- **O fluxo é congelado ao começar:** o mapa e a versão de cada processo.
- **O resultado escolhe a ligação.** Resultado sem ligação não começa nada.
- **Quatro tipos de ligação, com folga em dias.** Término com início e início com início começam um processo. Término com término e início com término seguram a última etapa. Folga negativa começa antes do fim previsto, e por isso não pode esperar a entrega do outro.
- **Um processo para cada item.** Cada item da lista ganha um ramo só seu, com as suas versões e a sua informação compartilhada. Vale também quando um processo entrega duas listas, ou quando a mesma lista é refeita: os números nunca se repetem no mesmo fluxo. Lista vazia não trava.
- **Encontro de todos os lados** (`espera: todos`). Começa quando chegou um de cada lado. Se os lados chegam mais de uma vez, formam pares, na ordem de chegada. Dois lados não podem passar o mesmo item, porque não haveria como saber qual vale.
- **Encontro de todos os itens** (`espera: todos_os_itens`). Começa uma vez, quando nenhum item está mais em andamento, e recebe a lista na ordem original.
- **Sem limite** de processos, de corrente ou de voltas.
- **Fluxo parado.** Se nada anda e nada espera uma pessoa ou uma data, o motor avisa. Você manda seguir com o que chegou ou descarta a ligação.

**Versões da peça.** Cada lugar do fluxo que entrega arquivo cria a sua peça. Um processo de alteração diz de qual peça ele faz a versão nova (`versao_de`), e o que não mudou vem da anterior. Um processo de avaliação diz qual peça ele avalia (`avalia`). Assim, `{{aprovada.criar.arquivos}}` é sempre a última versão aprovada da peça que nasceu em "criar".

## 5. Quem trabalha

**Fila do agente.** Prazo rígido primeiro, depois prioridade, depois data. Ao pegar uma etapa, ela fica reservada. Reserva vencida volta para a fila.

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
- **Relógio.** A cada 15 minutos: reservas vencidas, folgas que terminaram, limites renovados, rotinas, gatilhos e lembretes. Só código, sem IA.
- **Avisos.** Numerados em ordem, só com números e identificações, sem texto de cliente. Novos: fluxo iniciado, concluído e parado, conexão com problema e pedido que espera você.
- **Lembretes** podem olhar qualquer campo de data de qualquer tabela.
- **Histórico.** Toda mudança fica registrada, com quem, quando e o que mudou.

## 8. O que foi testado

**60 testes passaram**, com o estado inteiro no banco e nada na memória. Entre eles:

- o post para cliente com três versões, a padaria e um mês com vários posts respondidos fora de ordem;
- os quatro tipos de ligação, com folga e com folga negativa;
- falha do agente, limite de uso, reserva vencida, pedido repetido e serviço que não responde;
- 12 fluxos montados errado, cada um recusado com o seu motivo;
- 300 meses sorteados e 1.200 fluxos de desenho sorteado, com cerca de 8.400 quedas do servidor no meio da gravação. O resultado foi igual ao de quando nada cai.

**No D1 local, com três anos de histórico (cerca de 324 mil registros):** o fluxo inteiro rodou, e a guarda derrubou o lote como devia. Um dia cheio lê 0,4% e grava 12% do plano gratuito. Essa medida foi feita com um fluxo aberto. O relógio lê mais quando há muitos abertos; medir de novo na fase 3.

**Erros que os testes acharam no desenho, já corrigidos:** posts do mesmo mês se misturavam; o primeiro processo não guardava sobre quem era o trabalho; um fluxo com um lugar que ninguém alcança era aceito; um encontro que só esperava uma data era avisado como parado; dois lados podiam passar o mesmo item; e o encontro dependia do horário de chegada.

**Regra escrita, ainda sem teste neste motor:** testes automáticos do ponto, agendamento de trás para a frente, dias úteis, gatilhos por evento, lembretes, sugestões, efeitos da etapa e a página de aprendizados. São regras da 1.73 que continuam. Entram nos cenários da fase 3.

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
| M-06 | O fluxo só é salvo se todo lugar tem como começar | Um lugar que ninguém alcança ficaria esperando para sempre |
