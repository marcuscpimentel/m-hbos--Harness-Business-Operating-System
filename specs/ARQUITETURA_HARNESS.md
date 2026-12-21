# Arquitetura do harness — como o Harness Business Operating System (mHBOS) funciona por dentro

**Versão:** 18/12/2026, com o banco e os contratos atualizados em 20/12/2026 (D-055) · **Status:** validada pelo usuário em 18/12/2026, item a item (D-048 a D-051, D-053 e D-054). A parte de Claude Code e Codex (D-052) está **em estudo** (Q-090), com os itens 1 e 2 respondidos em 21/12/2026 (D-057: o botão escolhe a ferramenta); desde 20/12/2026 o banco já guarda qual das duas ferramentas fez cada execução.
**Para que serve:** explicar, com exemplos, como o sistema e o agente trabalham juntos: tudo é processo, tudo é estado, a fila, a memória no banco, o contexto de cada tarefa, os pontos de ancoragem e a parte estratégica. É a versão revisada do documento de trabalho de 18/12, já com as correções do usuário (`COMPATIBILIZACAO.md`, C-93).
**Precedência:** em caso de conflito, vale a ordem única do `00_LEIA_PRIMEIRO.md`: as decisões validadas e a `ESPECIFICACAO_TECNICA.md` vêm antes deste documento. O formato exato de Modelos e Processos está no `MODELO_PROCESSOS_E_TAREFAS.md`.

Frase do usuário que resume tudo: "Se eu conseguir chegar no ponto que eu quero que tudo seja processo e que todas as decisões sejam baseadas no ponto de ancoragem."

---

## 1. A ideia em uma página

Três papéis:

| Quem | O que é | O que faz |
|---|---|---|
| **Harness** | O sistema: banco de dados, regras, agendador (Cron), notificações | Guarda a memória, controla os estados, monta as listas, aplica processos, lembra. Não gasta modelo. |
| **Agente** | O modelo de IA ao lado do harness (hoje o Claude Code) | Executa as tarefas em modo IA e cuida dos pontos de ancoragem em aberto, preparando cada um. Gasta modelo, então só entra onde há julgamento. |
| **Você** | O dono da empresa | Faz as tarefas em modo manual e decide nos pontos de ancoragem. |

O usuário: "o meu problema hoje não é executar, é orquestrar. São muitas tarefas, muitas coisas diferentes, nada conversa com nada." O sistema "é o harness... ele é para gerenciar a memória, para gerenciar tarefas, para gerenciar dados". O agente trabalha "do lado dele". Não é autonomia total: "eu sempre estarei tomando decisões e guiando o trabalho, mas o trabalho vai ser sempre realizado por modelos."

As regras que sustentam tudo:
1. **Tudo é processo** (D-048). Trabalho de cliente, rotina, planejamento, estratégia e tarefa avulsa.
2. **Tudo é estado** (D-048). Cada coisa está sempre num estado de uma lista fechada, e as listas de trabalho saem de consultas por estado.
3. **Decisão só no ponto de ancoragem** (D-048). Decisão no meio de uma tarefa vira duas tarefas com um ponto entre elas.
4. **A memória mora no banco, não na conversa** (D-048, D-051). Cada tarefa lê do banco o que precisa e grava lá o que produz.
5. **O agente executa e prepara; você decide** (D-050, D-053).

O ciclo:

```text
GATILHO (horário, manual, ligação com outro processo, mudança nos dados)
   │
   ▼
PROCESSO APLICADO ──► tarefas em sequência, cada uma sua ou do agente
   │
   ▼
FILA por regra (e itens estratégicos que você já aprovou)
   │                         │
   ▼                         ▼
tarefa do agente        tarefa sua
(executa e entrega)     (aparece nas suas listas e no Scrum)
   │                         │
   └────────────┬────────────┘
                ▼
PONTO DE ANCORAGEM (o agente prepara: contexto, opções, recomendação)
                │
                ▼
VOCÊ DECIDE ──► a decisão vira registro no banco ──► o trecho seguinte fica pronto
```

---

## 2. Vocabulário

| Termo | Significado | Exemplo |
|---|---|---|
| Modelo de Processo | A receita: tarefas, pontos, ligações, prazos padrão | "Post semanal formato carrossel" |
| Processo Aplicado | Uma execução concreta do Modelo, com dono | "Carrossel da semana 52 da Clínica Sorriso" |
| Tarefa | Uma etapa do processo, sua (modo manual) ou do agente (modo IA) | "Redigir legenda" (agente) |
| Ponto de ancoragem | O lugar onde você valida ou decide | "Aprovar post" |
| Gatilho | O que começa um processo | Toda segunda às 8h |
| Estado | A situação atual de uma coisa | `pronta`, `em_andamento`, `aguardando_validacao` |
| Fila | As tarefas prontas, em ordem, para quem vai fazer | A fila do agente agora |
| Contrato da tarefa | O que a tarefa lê, o que grava e como | Lê a pauta e o tom; grava a legenda |
| Registro | Uma linha no banco: dado, decisão, resultado | "Ponto aprovado: versão B" |

"Etapa", na conversa de 18/12, é a **tarefa** das specs (D-014).

---

## 3. Tudo é processo

Se algo precisa acontecer, ele vira um processo aplicado:
- **Trabalho de cliente:** identidade visual, pacote de social media, site.
- **Rotina:** conferir parcelas do mês, Scrum diário, post semanal da empresa.
- **Planejamento e estratégia:** processos de oportunidade, retrospectiva (§10).
- **Tarefa avulsa:** "mandar orçamento para a Clínica Vida" é uma tarefa só, com dono, estado e prazo, e entra nas listas como qualquer outra (D-037).

**Toda tarefa é sua ou do agente** (D-048): é o modo da tarefa (`manual` ou `ia`, D-029). O que dá para escrever como regra (liberar, lembrar, montar listas, criar entregáveis, aplicar outro processo) não é tarefa de ninguém: é o sistema (D-009).

**Processos que organizam processos**, numa **camada rasa** (D-048). Alguns processos existem para criar, ordenar ou acompanhar outros: a agenda do mês cria os posts; um processo de oportunidade propõe processos novos. No máximo dois níveis: o trabalho (nível 0) e quem organiza o trabalho (nível 1). Um processo que organiza não organiza outro que organiza. Isso mantém o sistema fácil de entender quando algo der errado. O limite fica nas Configurações (`profundidade_max_processos`, padrão 2).

---

## 4. Gatilhos: como um processo começa (D-049)

| Tipo | Como funciona | Exemplo |
|---|---|---|
| **Horário** | Rotina, pelos Cron Triggers | Post semanal da empresa toda segunda às 8h |
| **Manual** | Você aplica, ou aprova uma sugestão que aplica | Orçamento pedido por telefone |
| **Ligação com outro processo** | No padrão do MS Project, com folga em dias | Identidade visual concluída, +2 dias, começa a papelaria digital |
| **Mudança nos dados** | Gatilho por evento (D-024) | Proposta aceita aplica o "Onboarding de cliente" |

**Ligações entre processos** (o usuário: "segue aquele padrão igual do Microsoft Project"):

| Ligação | Lê-se | Exemplo |
|---|---|---|
| Término → início (TI) | B começa quando A termina | Identidade visual termina, +2 dias, começa a papelaria digital |
| Início → início (II) | B começa quando A começa | Onboarding começa e, no mesmo dia, começa "Preparar pastas e acessos internos" |
| Término → término (TT) | B só termina quando A termina | O fechamento da medição do mês só termina quando a produção do mês termina |
| Início → término (IT) | B só termina depois que A começa | "Encerrar pacote antigo" só termina depois que "Pacote novo" começa |

Como funciona: a ligação fica no Modelo de Processo (ou é feita à mão entre dois processos que já existem). Ao aplicar A, o sistema cria B como `planejado`, com a ligação. TI e II dizem quando B começa; TT e IT seguram a última tarefa de B (`bloqueada`) até a condição se cumprir. "Terminar" é o processo ficar `concluido`: um processo não termina com erro (§9).

Eventos que os gatilhos ouvem, além dos que já existiam: `processo_iniciado`, `processo_concluido`, `tarefa_falhou`, `registro_criado` e `registro_alterado` (por exemplo, um contato novo).

---

## 5. Estados

Os estados são os validados nas specs (D-027, D-037, D-042), sem nenhum novo:

| Coisa | Estados | Condições derivadas (calculadas, não guardadas) |
|---|---|---|
| Tarefa | `bloqueada`, `pronta`, `aguardando_entrada`, `em_andamento`, `concluida`, `concluida_por_ia`, `dispensada` | atrasada; com falha |
| Ponto de ancoragem | `inativo`, `aguardando_validacao`, `aprovado`, `reprovado`, `liberado_forcado`, `parado` | vencido (só se tiver prazo) |
| Processo Aplicado | `planejado`, `em_andamento`, `concluido`, `dispensado` | aguardando validação; bloqueado; atrasado |

Quem muda cada estado:

| De → para | Quem | Gasta modelo? |
|---|---|---|
| Tarefa `bloqueada` → `pronta` | O sistema, por regra (a anterior terminou e não há ponto pendente) | Não |
| `pronta` → `em_andamento` | O agente (reserva) ou você | Só o trabalho em si |
| `em_andamento` → `concluida` ou `concluida_por_ia` | O sistema, depois de conferir a saída | Não |
| Ponto `inativo` → `aguardando_validacao` | O sistema, quando o trecho termina | Não |
| Ponto `aguardando_validacao` → `aprovado` ou `reprovado` | Você | Não |
| Execução falha → tarefa volta a `pronta` | O sistema (§9) | Não |

As listas saem de consultas por estado: "suas tarefas" = `pronta` em modo manual; "fila do agente" = `pronta` em modo IA, sem reserva válida; "pontos em aberto" = `aguardando_validacao` ou `parado`.

---

## 6. A fila tem duas origens (D-050)

**Por regra.** O que fica pronto pelas regras do banco (liberação, rotina, gatilho, ligação), em ordem: o trabalho externo com prazo rígido primeiro (D-033), depois o prazo mais próximo, a prioridade e quem está esperando há mais tempo. Não gasta modelo.

**Pelo modelo.** Itens estratégicos que o agente propõe (um processo novo, uma tarefa, uma prioridade). O usuário: "itens de fila que são mais estratégicos, eles devem vir do modelo... eu não quero que o modelo seja apenas executor, eu quero que ele seja um planejador também." **Eles só entram na fila depois que você aprova no ponto de ancoragem** do processo que os propôs. O caminho é a sugestão: cada item aprovado é aplicado; o resto fica no histórico.

Exemplo da fila do agente numa terça às 9h:

| # | Tarefa | Processo | Por quê nesta posição |
|---|---|---|---|
| 1 | Redigir legenda | Carrossel semana 52, Clínica Sorriso | Externo, prazo rígido: publicação marcada para quarta |
| 2 | Rascunhar follow-up | Lead Odonto Prime (aprovado na oportunidade de segunda) | Externo, prazo hoje |
| 3 | Resumo da reunião | Onboarding Clínica Bem-Estar | Prazo sexta |
| 4 | Pauta do post da empresa | Post semanal da empresa | Interno, flexível |

---

## 7. Memória no banco e contexto por tarefa (D-051)

**O princípio.** A conversa é descartável; o registro é permanente. O que uma tarefa precisa já está em algum registro, e o que ela produz de útil vira registro. O usuário: "não passar informações através de contextos, passar informações através de registros e somente o registro que precisa no momento que precisa."

**Mas o contexto se escolhe caso a caso.** O usuário: "para cada caso eu vou escolher se o modelo recebe apenas o contexto daquela etapa ou se ele recebe um contexto de mais de uma etapa." Por isso cada tarefa diz:

| Campo | Valores | Quando usar |
|---|---|---|
| `contexto` | `novo` (padrão): sessão limpa, só as entradas resolvidas, as skills e as instruções | Quase sempre; revisão sempre |
| | `continua`: segue a sessão da tarefa anterior do mesmo processo | Criação em sequência, quando ajuda e sai mais barato |
| | `incluir`: acrescenta o resultado e o resumo da execução de tarefas anteriores escolhidas | Quando a tarefa precisa saber como as anteriores chegaram lá |
| `modelo_ia` | Um modelo da lista das Configurações | O mais forte só onde vale |
| `tentativas_ia` | Inteiro, padrão 1 | Quantas vezes a tarefa volta em IA depois de falhar (§9) |

**O caminho de uma tarefa do agente:**
1. O sistema lê o contrato da tarefa e resolve as entradas a partir do banco (ligações, parâmetros, fontes de dados).
2. Monta a entrada: instruções curtas, os registros e o formato de saída esperado, mais o que o `contexto` pedir.
3. O agente executa e devolve as saídas.
4. O sistema **confere a saída** contra o formato antes de gravar. Passou: grava e muda o estado. Não passou: nada é gravado, e a execução conta como falha, com o motivo (§9).
5. A execução fica registrada com a ferramenta, o modelo e o consumo. É daí que sai qualquer controle de cota.

**Escolha de modelo e de contexto, por tipo de tarefa (sugestão para os Modelos):**

| Tipo de tarefa | Modelo | Contexto | Exemplo |
|---|---|---|---|
| Classificar, extrair, conferir | Leve | `novo` | Separar respostas de leads por assunto |
| Redigir com padrão conhecido | Médio | `novo`, com exemplos aprovados como entrada | Legenda, follow-up, resumo |
| Criar em sequência | Médio | `continua` | Roteiro e depois a legenda do mesmo vídeo |
| Preparar decisão | Médio | `novo`, com `incluir` das tarefas do trecho | Opções para aprovar uma arte |
| Estratégia | Forte | `novo`, com um resumo do quadro montado por consultas | Processo de oportunidade |

---

## 8. Os dois papéis do agente (D-048, D-053)

O usuário: "O agente tem a função de realizar as tarefas, etapas que são atribuídas a ele... E ele tem a função de organizar os pontos de ancoragem. Ou seja, os pontos de ancoragem não podem ser esquecidos."

1. **Executor.** Faz as tarefas em modo IA, seguindo o contrato de cada uma.
2. **Guardião dos pontos.** Todo dia ele revisa **todos** os pontos em aberto e avisa você de todos, até cada um ser decidido. Para cada ponto, grava um **preparo**: o contexto resumido, as opções e a recomendação. Você só escolhe.

Os pontos são vistos em **quatro ritmos** (D-053). O usuário: "essa visualização das pendências... não vão ser tomadas uma vez por dia... vai ter o dia inteiro pontos de ancoragem".

| Ritmo | Quando | Quem faz | Gasta rotina? |
|---|---|---|---|
| Na hora | O trecho fecha e o ponto fica `aguardando_validacao` | O sistema avisa; o agente prepara se foi ele que fechou o trecho (na mesma sessão) | Não |
| Manual | Você pede "me lista tudo", a qualquer hora | O sistema lista; o agente prepara, na conversa, o que falta | Não (você está presente) |
| Varredura | Nos horários configurados, ao longo do dia | O Cron do sistema lista e avisa, sem modelo | Não |
| Scrum diário | A revisão do dia | A rotina das 7h prepara todos; você conversa quando abrir | Usa a das 7h, que já existe |

Exemplo de preparo:

> **Aprovar post — carrossel semana 52, Clínica Sorriso.** Publicação marcada para quarta às 14h.
> 1. Aprovar a versão A: segue o briefing à risca.
> 2. Aprovar a versão B: usa a foto nova da equipe que o cliente mandou ontem.
> 3. Pedir ajuste: a publicação passa para quinta.
> **Recomendo a B**, porque o cliente pediu na última reunião para mostrar mais a equipe.

O preparo não libera nada: só você decide (Q-016).

---

## 9. Pontos de ancoragem, prazos e erros

**Decisão só no ponto** (D-048). O usuário: "caso deva existir uma decisão no meio de uma etapa, então essa etapa deve ser 2 etapas e no meio, entre as duas, ter o ponto de ancoragem."

**Prazo opcional** (D-053). O usuário: "pode ter dentro do ponto um campo opcional de prazo... a gente pode trabalhar com ou sem prazo, e aí depende do processo." Com prazo, o ponto que passa dele fica "vencido" e aparece primeiro. **Com ou sem prazo, todo ponto em aberto é uma pendência:** "o modelo sempre vai ver todos os pontos que estão em aberto e o modelo sempre vai me avisar sobre eles." **Nada é decidido sozinho**: não existe decisão padrão. A única liberação que não é sua é a do sistema num ponto só com testes automáticos, se você configurou assim (D-042).

Cada ponto tem: itens de validação, foco, testes opcionais (desligados por padrão), prazo opcional e o preparo do agente.

**Erro é da tarefa** (D-054). O usuário: "os erros, eles não são saídas de processos, acho que eles são saídas de etapas. Então, se todas as etapas não foram concluídas com sucesso, o processo não foi concluído."
- A execução que falha fica registrada como falha, com o motivo.
- A tarefa volta a `pronta`. Em modo IA, ela volta até `tentativas_ia` vezes (padrão 1, que é a regra da D-029); depois segue em modo manual, para você.
- O processo continua `em_andamento` até todas as tarefas terminarem bem.
- Se você quiser, o evento `tarefa_falhou` dispara um processo, por exemplo de correção.

---

## 10. A parte estratégica também é processo (D-050)

**Processos de oportunidade.** O usuário: "podem existir processos para fazer isso... ativados por gatilhos específicos ou por cron. E nem sempre o processo precisa retornar em um super plano mirabolante, mas ele precisa olhar para o negócio como um todo e se achar uma oportunidade, converter aquela oportunidade em algo interessante."
- **Sem rotina própria** (D-053; o usuário: "acho que eles podem entrar dentro da rotina"). Por horário, o Cron do sistema cria o processo e as tarefas de IA rodam dentro da rotina na nuvem das 7h ou das 19h. Por gatilho, seguem a fila normal. O uso continua em duas rotinas por dia, dentro do limite de 5.
- Uma tarefa (modelo leve) junta o resumo do quadro a partir de consultas: indicadores do mês, atrasos, funil, falhas, carga da semana.
- Outra tarefa (modelo forte) olha o negócio como um todo e propõe, como sugestão, o que achar: um processo a aplicar, leads a prospectar, uma prioridade, um ajuste. Às vezes não propõe nada.
- O ponto "Avaliar oportunidades": você aprova, edita ou recusa cada item. Só o aprovado entra na fila.

**Scrum diário.** O usuário: "diariamente o Claude, no momento Scrum, ele vai me passar listas de tarefas, listas de decisões, listas de pontos de ancoragem que estão pendentes, e eu vou resolver com ele, principalmente por chat."
- É a revisão do dia, e não a única: ao longo do dia os pontos aparecem na hora, quando você pede e na varredura (§8).
- O agente prepara todos os pontos em aberto, dentro da rotina das 7h.
- O sistema monta as listas por regra: suas tarefas prontas, todos os pontos em aberto (os vencidos primeiro, com o preparo), falhas e o que mudou desde ontem.
- Você conversa com o agente e decide. Cada decisão volta ao banco: a liberação do ponto, ou a sugestão da ata, que você aprova (D-010).

**Retrospectiva e aprendizado.** Um processo, por exemplo mensal, lê as execuções do período (falhas, reprovações, tentativas, consumo) e propõe ajustes nas skills e nos Modelos, cada um com o motivo e o texto novo. O usuário: "as melhorias nas skills devem passar por mim, por aprovação." O ponto "Aprovar melhorias" decide; o aprovado vira um *commit* na pasta de skills ou uma versão nova do Modelo, e o que já está rodando não muda (Q-088).

---

## 11. Exemplos completos

### Exemplo A — um post semanal, do gatilho ao registro

Modelo "Post semanal formato carrossel", dono Clínica Sorriso, rotina toda segunda às 8h. Publicação marcada para quarta às 14h (prazo rígido, para trás).

| Quando | Tarefa ou ponto | De quem | Estado | O que acontece |
|---|---|---|---|---|
| Seg 08:00 | (processo aplicado) | Sistema | `em_andamento` | A rotina cria a ocorrência da semana; t1 fica `pronta` |
| Seg 09:10 | t1 Definir tema | Agente | `pronta` → `concluida_por_ia` | Lê o calendário editorial e as últimas publicações, grava o tema |
| Seg 09:11 | t2 Produzir arte | Você | `pronta` | Aparece nas suas tarefas e no Scrum de terça |
| Ter 11:00 | t2 Produzir arte | Você | `concluida` | Você sobe as versões A e B |
| Ter 11:05 | t3 Redigir legenda | Agente | `pronta` → `concluida_por_ia` | Contexto `novo`; a saída passa na conferência (até 2.200 caracteres) |
| Ter 11:06 | pA Aprovar post | Você | `aguardando_validacao` | O agente grava o preparo (§8) |
| Qua 08:00 | pA Aprovar post | Você | `aprovado` | No Scrum, você escolhe a versão B |
| Qua 08:01 | t4 Publicar e registrar o link | Você | `pronta` → `concluida` | Você publica às 14h e cola o link; o entregável vira entregue |

No banco ficam: o tema, os arquivos da arte, a legenda, a decisão (versão B, quem, quando), o link e cada execução com modelo e consumo. A conversa do agente não fica.

### Exemplo B — lead novo e follow-ups

Na oportunidade de segunda, você aprova prospectar a Odonto Prime. O contato é criado, e o evento `registro_criado` aplica "Acompanhamento de lead".

| Quando | Tarefa | De quem | O que fica gravado |
|---|---|---|---|
| Seg | t1 Pesquisar o lead | Agente | Perfil: serviços, redes, porte |
| Seg | t2 Rascunhar a primeira mensagem | Agente | O rascunho |
| Seg | pA Aprovar a mensagem | Você | Aprovada com uma edição |
| Ter | t3 Enviar | Você | Enviada; o follow-up 1 fica com prazo para sexta |
| Sex | t4 Rascunhar follow-up 1 | Agente | Pronta na sexta pela âncora; o rascunho vai para as suas tarefas |
| Sex | t5 Registrar resposta | Você | "Me liga semana que vem"; a próxima ação vira uma tarefa avulsa para quarta |

Sem resposta depois do último follow-up, o processo termina com o resultado "sem resposta", e o lead volta para a lista que o processo de oportunidade consulta.

### Exemplo C — um ponto sem prazo que não fica esquecido

Ponto "Aprovar proposta comercial da Clínica Vida", sem prazo.
- Quarta: o ponto entra em `aguardando_validacao`. O agente grava o preparo e ele aparece no Scrum.
- Quinta e sexta: você não decide. O ponto continua em todas as revisões diárias e em todos os avisos.
- Segunda: você decide no Scrum. Nada aconteceu sozinho no meio do caminho.

Se o ponto tivesse prazo (por exemplo, a proposta vale até quinta), na sexta ele apareceria como **vencido**, no topo da lista. Mesmo assim, nada é decidido por você.

### Exemplo D — uma tarefa falha

Tarefa "Resumo mensal de métricas" (IA, `tentativas_ia` = 2), dono Clínica Bem-Estar.
1. O agente entrega o resumo sem a saída "alcance". A conferência recusa: nada é gravado, a execução fica como falha ("saída alcance ausente").
2. A tarefa volta a `pronta`, em IA, com o motivo à vista. O agente tenta de novo e falha pelo mesmo motivo: a métrica não foi registrada.
3. Esgotadas as tentativas, a tarefa segue em modo manual e aparece nas suas tarefas e no Scrum, como falha.
4. O processo continua `em_andamento`. Você registra a métrica, refaz a tarefa e o processo segue.

### Exemplo E — o Scrum diário

Todo dia, o Cron cria o processo antes das 7h:
- t1 (agente, dentro da rotina na nuvem das 7h): revisa todos os pontos em aberto e grava o preparo de cada um.
- t2 (você, com o agente, quando você abrir o Scrum): o sistema entrega as listas prontas:

| Lista | Consulta | Exemplo |
|---|---|---|
| Suas tarefas de hoje | `pronta` em modo manual | Produzir arte reels da Clínica Vida; ligar para a Odonto Prime |
| Pontos em aberto | `aguardando_validacao` ou `parado` | Aprovar post da Clínica Sorriso (preparo: recomendo B); proposta da Clínica Vida (sem prazo, aberta há 5 dias) |
| Falhas | execuções falhas de tarefas não terminadas | Resumo de métricas da Bem-Estar |
| O que mudou | desde o último Scrum | Lead Odonto Prime respondeu |

Você: "aprova a B do carrossel; a proposta da Vida eu vejo amanhã; o resumo sai sem alcance, com nota." O ponto do carrossel é liberado; o resto entra na ata como sugestão, que você aprova. O que não foi decidido continua nas listas amanhã.

### Exemplo F — um processo de oportunidade

Toda segunda, o Cron cria o processo antes das 7h, e as tarefas de IA rodam dentro da rotina das 7h (sem rotina própria):
1. t1 (agente, modelo leve): resumo do quadro, cerca de uma página, montado por consultas.
2. t2 (agente, modelo forte, contexto `novo`): "Os reels da Clínica Vida atrasaram três semanas seguidas. Sugiro mover a produção para segunda." "Três leads do funil de parcerias estão parados há 20 dias: sugiro um follow-up para cada um."
3. pA Avaliar oportunidades (você): aprova o primeiro, recusa o segundo. Só o aprovado vira ajuste ou processo na fila.

### Exemplo G — o que vai para o modelo numa tarefa

Tarefa "Redigir legenda", carrossel semana 52, Clínica Sorriso, contexto `novo`, modelo médio. O sistema monta, a partir do banco:

```json
{ "tarefa": "Redigir legenda",
  "instrucoes": "Escreva a legenda do carrossel sobre o tema, no tom da marca. Até 2.200 caracteres.",
  "entradas": { "tema": "Clareamento: mitos e verdades",
                "tom_de_voz": "Acolhedor e direto",
                "descricao_da_arte": "Versões A e B: 5 cards com mitos e verdades",
                "proibicoes": ["milagre", "garantido"] },
  "saidas_esperadas": [ { "chave": "legenda", "tipo": "texto_longo" } ] }
```

O que **não** vai: a conversa de quem definiu o tema, o histórico inteiro do cliente, outros clientes, ferramentas que a tarefa não usa. O que volta: `{ "legenda": "..." }`, conferido antes de gravar, mais o modelo e o consumo da execução.

### Exemplo H — retrospectiva

Todo dia 1º, depois do fechamento mensal (D-046); as tarefas de IA rodam dentro da rotina das 19h:
1. t1 (agente): lê as execuções do mês: a tarefa "Redigir legenda" foi reprovada 4 vezes por "tom formal demais".
2. t2 (agente): propõe mudar a skill de legendas, com o trecho novo e o motivo.
3. pA Aprovar melhorias (você): aprova. A skill muda por *commit*; os processos que já estão rodando não mudam.

---

## 12. Uma semana

| Dia | Sistema (sem modelo) | Agente | Você |
|---|---|---|---|
| Segunda | Cria o Scrum e as oportunidades antes das 7h e o post às 8h; listas do Scrum; varredura dos pontos | Na rotina das 7h: oportunidades e preparo dos pontos; depois, fila | Scrum; avalia as oportunidades |
| Terça | Liberação e avisos | Legendas e rascunhos; prepara os pontos | Scrum; produz artes |
| Quarta | Aviso na hora e varredura dos pontos em aberto | Prepara os pontos; fila | Scrum; aprova posts; publica |
| Quinta | Rotinas da semana | Fila | Scrum; ligações |
| Sexta | Âncoras de follow-up chegam | Fila | Scrum; fecha a semana |
| Dia 1º | Fechamento de indicadores | Retrospectiva, na rotina das 19h | Aprova as melhorias |

---

## 13. Em estudo: Claude Code e Codex (D-052, Q-090)

O usuário quer que o sistema possa rodar tanto no Claude Code quanto no Codex, com "uma forma inteligente de direcionar isso... para tentar fazer esse controle de cota". Em 18/12 ele disse que ainda precisa estudar: "se eles chamam o Claude Code e o Codex, eles tinham que chamar um dos dois, eles tinham que decidir qual chamar." **Até a resposta, vale a regra atual:** o Claude Code com a conta Pro, numa sessão aberta, acionada pelo canal próprio e pelo Telegram (`ESPECIFICACAO_TECNICA.md` §8).

O desenho proposto, para o estudo:
- **Adaptador por ferramenta:** os dois recebem a mesma entrada (Exemplo G) e devolvem a mesma saída. O contrato da tarefa não muda.
- **Contador de uso:** soma o consumo de cada ferramenta no dia e na semana, a partir do registro de execuções (que já grava ferramenta, modelo e consumo, D-055).

**Já preparado em 20/12/2026 (D-055).** O usuário pediu: "eu quero já deixar preparado para usar tanto codex quanto claude code". O banco e os contratos já têm: a ferramenta (`claude_code` ou `codex`) em cada execução e em cada sessão (a sessão passou a se chamar `sessao_agente`), o modelo e o consumo em colunas próprias da execução, e nas Configurações o limite de uso por ferramenta e a ferramenta preferida. Isso não decide nada da Q-090: usar o Codex de fato, quem escolhe a ferramenta de cada tarefa e como chamar cada uma continuam em aberto.
- **Quem escolhe:** o sistema, por regra, antes de cada tarefa de IA: a ferramenta que a tarefa pede ou, se ela aceita qualquer uma, a que ainda tem cota. Se as duas estão no limite, a tarefa espera. Não gasta modelo para decidir.
- **Como chamar:** pela página oficial da Anthropic conferida em 18/12/2026, o Claude Code original sem tela (`claude -p`), logado na própria assinatura, é aceito e gasta o limite dela; o login da assinatura continua proibido no Agent SDK e em programas de terceiros. As regras do Codex precisam ser conferidas.


**Decidido em 21/12/2026 (D-057).** O usuário: "então, acho que eu quero que vc deixe um caminho nocódigo para isso, e se ele vai chamar o codex ou o claude code depende de um botão que eu deixei selecionado no sistema". O agente é o Claude Code ou o Codex, conforme o botão "ferramenta preferida" das Configurações, e não pela cota. O Claude Code é acordado pelo canal (Exemplo do canal na especificação, §8.3); o Codex, por um iniciador no mesmo computador, que abre o Codex pelo Codex App Server com o mesmo aviso. Os dois usam as mesmas ferramentas do MCP. Continuam em estudo: o executor na VPS e o que fazer quando a ferramenta escolhida chega no limite.

**Complemento de 21/12/2026 (D-058).** A ferramenta deixou de ser uma lista fechada no banco: é a lista `ferramentas_ia` das Configurações, que você edita, e a configuração `conector_por_ferramenta` diz qual conector acorda cada uma. Uma ferramenta nova é um valor novo e um conector novo, sem mexer no banco. As rotinas das 7h e das 19h, o botão "Aprovar e continuar", o "Iniciar reunião" e a resposta por mensagem também vão para a ferramenta escolhida; como o Codex faz cada um continua na Q-090.
---

## 14. Onde cada ideia de 18/12 está nas specs

| Item da conversa | Decisão | Onde está |
|---|---|---|
| 1. Tudo é processo | D-048 | Especificação §2 (P15) e §2.1 |
| 2. Quem faz cada etapa | D-048, D-029 | §7.1 |
| 3. Processos que organizam processos (camada rasa) | D-048 | §7 item 9 |
| 4. Decisão só no ponto | D-048 | §2 (P15); formato de processos §1 |
| 5. Pontos pendentes, prazo opcional | D-053 | §6 (ponto) e §10 |
| 6. Gatilhos e ligações no padrão do MS Project | D-049 | §7 item 8; formato de processos §2 |
| 7. Banco como memória | D-048, D-051 | §2 (P16) |
| 8. Tabela de estados | D-048, D-027 | §6 |
| 9. Fila em duas origens | D-050 | §2.1 |
| 10. Contexto escolhido por etapa | D-051 | Formato de processos §1 e §2 |
| 11 a 14. Modelo como planejador; estratégia como processo; você decide no ponto | D-050 | Formato de processos §6 |
| 15 e 16. Dois papéis do agente; ponto bem preparado | D-048, D-053 | §8.2 |
| 17 e 18. Scrum diário; decisão vira registro | D-050, D-010 | Formato de processos §6; §9 |
| 19. Modelo escolhido por etapa | D-051 | Formato de processos §1 |
| 20. Erro é da etapa | D-054 | §6 (tarefa) e §7 item 10 |
| 21. Saída conferida | D-051 | §7 item 11 |
| Registro de execuções com consumo | D-051 | §11 item 4 |
| Claude Code e Codex, controle de cota | D-052 (em estudo), D-057 (o botão escolhe a ferramenta), D-058 (a ferramenta é uma lista que você edita, e as rotinas e os botões seguem o botão) | Q-090; §8.1 e §8.3 |
| Aprendizado com aprovação das skills | D-050 | Formato de processos §6 |

O que isso mudou no banco e nos contratos está em `COMPATIBILIZACAO.md` ("Arquitetura do harness", itens 1 a 14): aplicado em 20/12/2026, depois da revisão do usuário item a item (D-055, versão 1.65).
