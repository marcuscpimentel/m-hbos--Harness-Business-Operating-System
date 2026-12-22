# Modelos gerais do mHBOS, versão 2

**Situação:** 22/12/2026. A fonte é `modelos/modelos.py`; os testes, `modelos/prova_modelos.py`. Este documento é gerado por `modelos/gera_doc.py`.

Um modelo é um ponto de partida. A empresa copia, muda o que quiser e a cópia passa a ser dela. Dois processos podem sair do mesmo modelo e ficar bem diferentes. Melhorar o modelo depois não mexe nas cópias. Uma empresa nova não nasce com nenhum instalado.

Quem avalia, quantos contatos, quantos dias, que ferramenta e se algo é um processo só ou vários: **tudo isso é da empresa, e nunca do mHBOS** (D-133).

## Modelos de processo (26)

### Produzir

**Produzir com revisão** (`produzir_com_revisao`). Qualquer trabalho com pedido, produção, revisão e aprovação.

Reunir informações → Fazer o trabalho → Procurar problemas → Aprovar (decisão)

A empresa ajusta: o que é produzido, por quem e com que ferramenta.

**Produzir escolhendo uma opção** (`produzir_com_opcoes`). Quando há mais de um caminho e a pessoa escolhe antes de produzir.

Reunir informações → Preparar opções → Escolher uma opção (decisão) → Fazer o trabalho → Melhorar o texto → Aprovar (decisão)

A empresa ajusta: quantas opções e quem escolhe.

**Avaliação de quem recebe** (`avaliar`). Mandar o resultado para alguém decidir: cliente, chefe ou outro setor.

Enviar → Registrar a resposta (decisão)

A empresa ajusta: quem avalia, por onde e as respostas possíveis. Termina em: aprovado, mudanca.

**Fazer uma alteração** (`ajustar`). Uma versão nova a partir de um pedido de mudança. A anterior continua guardada.

Fazer a alteração pedida → Conferir a alteração (decisão)

A empresa ajusta: quem ajusta e se há conferência.

**Finalizar e entregar** (`finalizar`). Preparar o arquivo final, guardar e entregar.

Conferir medidas e limites → Guardar o arquivo final → Entregar

A empresa ajusta: formatos, pasta e a quem.

**Publicar e registrar** (`publicar`). Pôr no ar e guardar o endereço.

Publicar → Registrar no sistema

A empresa ajusta: onde publica e o que registra.

**Planejar vários itens** (`planejar_lote`). Montar a lista de um período. Cada item aprovado começa o seu próprio processo.

Reunir informações → Propor a lista → Decidir item por item (decisão)

A empresa ajusta: o período, as regras e a quantidade.

### Vender

**Procurar novos contatos** (`procurar_contatos`). Montar uma lista, aprovar nome por nome e procurar.

Pesquisar → Decidir item por item (decisão) → Procurar cada um → Registrar quem respondeu

A empresa ajusta: que tipo de contato, quantos e por onde.

**Acompanhar um interessado** (`acompanhar_contato`). Da primeira mensagem até saber se há interesse.

Pesquisar → Escrever a primeira mensagem → Aprovar a mensagem (decisão) → Enviar → Retomar o contato → Registrar a resposta → Decidir o próximo passo (decisão)

A empresa ajusta: quantos contatos, quantos dias entre eles e as mensagens. Termina em: com interesse, sem interesse.

**Fazer uma proposta** (`fazer_proposta`). Escopo, valores, revisão, envio e resposta.

Escrever o escopo → Definir condições e valores → Aprovar (decisão) → Enviar → Registrar a resposta

A empresa ajusta: condições, modelo de texto e respostas possíveis. Termina em: aceita, recusada, ajuste.

**Fechar um contrato** (`fechar_contrato`). Do rascunho até valer.

Montar o rascunho → Aprovar (decisão) → Enviar para assinar → Ativar o contrato

A empresa ajusta: se exige assinatura e o que se confere.

**Renovar ou encerrar** (`renovar_ou_encerrar`). Decidir o que fazer com um contrato que está acabando.

Resumir → Conversar com o cliente → Decidir (decisão) → Registrar no sistema

A empresa ajusta: as saídas possíveis e com quanta antecedência. Termina em: renovar, pausar, encerrar.

### Atender

**Receber um cliente novo** (`receber_cliente`). Pastas, perguntas iniciais e o cadastro completo.

Preparar a pasta → Perguntar o que falta → Preencher a ficha → Conferir a ficha (decisão) → Dizer o que ele contratou

A empresa ajusta: as perguntas, a ficha e o que começa depois.

**Combinar um serviço** (`combinar_servico`). Escopo, prazo e limite de revisões antes de começar.

Perguntar o que falta → Escrever o combinado → Aprovar (decisão)

A empresa ajusta: as perguntas de cada serviço.

**Responder mensagens** (`responder_mensagens`). Separar por assunto, responder e registrar.

Separar por assunto → Responder → Registrar no sistema

A empresa ajusta: o canal e os assuntos.

### Administrar

**Medir o que foi entregue** (`medir_entregas`). Comparar o combinado com o entregue e decidir cada diferença.

Comparar combinado e entregue → Decidir item por item (decisão) → Registrar no sistema

A empresa ajusta: o período e o que fazer com cada diferença.

**Conferir recebimentos** (`conferir_recebimentos`). O que entrou, o que atrasou e a cobrança.

Conferir o que foi pago → Escrever as cobranças → Aprovar (decisão) → Enviar

A empresa ajusta: a frequência e o texto da cobrança.

### Gerir

**Revisão do dia** (`revisar_o_dia`). Preparar as decisões em aberto e decidir com o agente.

Preparar as decisões em aberto → Conversar com o agente → Escrever a ata → Aprovar a ata (decisão)

A empresa ajusta: o horário e o que entra na revisão.

**Reunião com ata** (`reuniao`). Conversa livre que termina em decisões e próximos passos.

Conversar → Escrever a ata → Aprovar a ata (decisão) → Registrar decisões e perguntas

A empresa ajusta: quem participa e o que vira registro.

**Planejar a carga de trabalho** (`planejar_capacidade`). Comparar o que foi assumido com o tempo que existe.

Levantar a carga → Dizer o tempo disponível → Propor mudanças → Decidir item por item (decisão)

A empresa ajusta: o período e o que pode mudar de prazo.

**Procurar oportunidades** (`procurar_oportunidades`). Olhar os números e propor algo concreto, ou nada.

Montar o quadro da empresa → Propor → Decidir item por item (decisão)

A empresa ajusta: que números olhar e com que frequência.

**Resumo de resultados** (`resumir_resultados`). Juntar os números de um período e dizer o que mudar.

Registrar os números → Resumir → Aprovar os próximos passos (decisão)

A empresa ajusta: os números e o período.

### Melhorar

**Melhorar os processos** (`melhorar_processos`). Ler as falhas e as reprovações e propor ajustes, um por um.

Ler o que aconteceu → Propor ajustes → Decidir item por item (decisão) → Aplicar o que foi aceito

A empresa ajusta: o período e o que pode ser mudado.

**Corrigir uma falha** (`corrigir_falha`). Achar a causa, com evidência, e corrigir.

Investigar a causa → Aprovar a correção (decisão) → Aplicar a correção

A empresa ajusta: que falhas começam este processo.

**Criar um processo novo** (`criar_processo`). Do objetivo ao processo testado.

Rascunhar o processo → Aprovar o rascunho (decisão) → Testar → Aprovar para uso (decisão)

A empresa ajusta: como testar e quem aprova.

**Incluir uma skill ou ferramenta** (`incluir_ferramenta`). Instalar, testar e só então liberar.

Instalar → Testar → Aprovar (decisão)

A empresa ajusta: o teste e quem libera.

## Modelos de etapa (19)

| Etapa | Quem, no começo | Para que serve | A empresa ajusta |
|---|---|---|---|
| Reunir informações | agente | Juntar o que já se sabe antes de começar | de que tabelas, arquivos ou conexões |
| Perguntar o que falta | pessoa | Fazer só as perguntas que o cadastro não responde | que perguntas, e a quem |
| Pesquisar | agente | Buscar fora da empresa, com a fonte de cada informação | onde procurar e quanto |
| Resumir | agente | Transformar muito material em uma página | tamanho e foco |
| Planejar | agente | Propor o que fazer, em que ordem e para quando | prazos e limites |
| Preparar opções | agente | Trazer mais de um caminho, e não escolher sozinho | quantas opções |
| Escolher uma opção | pessoa, decidindo | A decisão é da pessoa | quem escolhe |
| Fazer o trabalho | agente | A etapa que produz | quem faz, com que ferramenta, conexões e modelo de IA |
| Melhorar o texto | agente | Deixar natural e no tom certo, sem mudar o sentido | tom e palavras proibidas |
| Procurar problemas | agente | Comparar com o pedido; cada problema vem como grave ou sugestão | a lista do que conferir |
| Conferir medidas e limites | agente | Tamanho, peso, margem e máximo de letras | os formatos |
| Testar | pessoa | Usar de verdade e anotar o que aconteceu | o que testar |
| Aprovar | pessoa, decidindo | Seguir, ou mandar refazer com o motivo | quem aprova e o que confere |
| Decidir item por item | pessoa, decidindo | Uma lista em que cada item tem a sua resposta | as respostas possíveis e quais pedem motivo |
| Enviar | pessoa | Mandar para alguém de fora | por onde |
| Retomar o contato | agente | Escrever de novo para quem não respondeu | quantas vezes e quantos dias depois |
| Registrar a resposta | pessoa | Guardar o que a pessoa disse | onde fica guardado |
| Registrar no sistema | pessoa | Deixar o dado no lugar certo | em que tabela |
| Guardar o arquivo final | pessoa | Pôr na pasta certa e anotar o endereço | em que pasta |
