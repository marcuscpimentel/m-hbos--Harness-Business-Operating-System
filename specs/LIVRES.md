# Esquemas livres do mHBOS, versão 2

**Situação:** passo 8, feito em 22/12/2026. A fonte é `livres/livres.py`; os testes, `livres/prova_livres.py`. Este documento é gerado por `livres/gera_doc.py`.

Ficam **fora da primeira entrega**. São 18 prontos para instalar e 33 só com a ficha. Cada um é um pacote separado (`INSTALACAO.md`), e nenhum essencial depende deles.

## Prontos

| Esquema | Para que serve | Precisa de |
|---|---|---|
| **Marcas** | A identidade de cada cliente, ou da própria empresa: público, posicionamento e tom de voz. | Clientes |
| **Projetos** | Um trabalho com começo e fim, para um cliente ou para a própria empresa. | Clientes |
| **Entregas** | Tudo o que a empresa produz, com situação e data. Pronto e sem data é reserva. | Clientes |
| **Contratos** | O acordo firmado, com vigência e itens. As parcelas continuam em Recebimentos. | Clientes, Propostas, Recebimentos |
| **Medicao** | Confere o que foi prometido e o que foi entregue, e libera a parcela. | Contratos, Entregas, Recebimentos |
| **Combinados** | O que foi acertado de cada serviço: escopo, prazo e número de revisões. | Clientes |
| **Prospeccao** | Quem a empresa vai procurar, quem já foi contatado e quem respondeu. | Contatos |
| **Formatos e limites** | Medida, margem, peso e máximo de letras de cada formato. | nada |
| **Sistemas visuais** | Cores, fontes, logo, grid e o arquivo-modelo de cada formato, por marca. | Marcas |
| **Acervo visual** | Imagens da empresa e dos clientes, de onde vieram e onde já foram usadas. Guarda também as filas de referências. | Marcas |
| **Midia e gravacoes** | Gravações, a transcrição com os tempos e os cortes. | Clientes |
| **Redes sociais** | Pilares, tipos, regras de alternância e o que já foi publicado, por marca. | Marcas, Entregas |
| **Formularios e briefings** | Perguntas prontas por serviço e as respostas de cada pessoa. | Contatos |
| **Area do cliente** | O que o cliente vê e comenta. O endereço para ele entrar é outro projeto. | Entregas |
| **Problemas encontrados** | Cada problema achado numa revisão: grave ou sugestão, e se foi resolvido. | nada |
| **Capacidade** | Quantas horas cada pessoa tem em cada semana. | nada |
| **Reunioes e decisoes** | O que foi conversado, o que foi decidido e o que ficou em aberto. | nada |
| **Metas e indicadores** | Os números de cada mês fechado e as metas. | Leads, Propostas, Negociacoes, Recebimentos |

### Marcas

**Marca** (`marca`)

| Campo | Tipo | O que é |
|---|---|---|
| `cliente` | referencia de cliente | De quem é. Vazio é a própria empresa |
| `nome` * | texto | Nome da marca |
| `publico` | texto_longo | Com quem a marca fala |
| `posicionamento` | texto_longo | O lugar que ela quer ocupar |
| `mensagem` | texto_longo | A mensagem principal |
| `objetivos` | texto_longo | O que ela quer conseguir |
| `tom_de_voz` | texto_longo | Como ela fala |
| `nao_dizer` | texto_longo | Palavras e promessas proibidas |
| `identidade_visual_texto` | texto_longo | A identidade visual, descrita |
| `identidade_visual_link` | link | Onde está a identidade visual |
| `guia_de_marca_link` | link | O guia de marca |

Vem com: `ficha_da_marca` (Traz a ficha de uma marca); `marcas_do_cliente` (As marcas de um cliente).

### Projetos

**Projeto** (`projeto`)

| Campo | Tipo | O que é |
|---|---|---|
| `cliente` | referencia de cliente | Para quem é. Vazio é a própria empresa |
| `setor` | referencia de setor | Que setor cuida |
| `produto_servico` | referencia de produto_servico | O serviço |
| `nome` * | texto | Nome |
| `descricao` | texto_longo | Descrição |
| `estado` * | opcao: planejado, em_andamento, pausado, finalizado | Situação |
| `inicio_previsto` | data | Quando deve começar |
| `fim_previsto` | data | Quando deve terminar |

Regras: `um_destes` em cliente, setor; `nao_antes` em fim_previsto, inicio_previsto.

Vem com: `projetos_do_cliente` (Os projetos de um cliente); `projetos_no_calendario` (Os projetos que ocupam um período. Pausado não ocupa).

### Entregas

**Tipo de entrega** (`tipo_entrega`)

| Campo | Tipo | O que é |
|---|---|---|
| `nome` * | texto | Imagem, carrossel, logo, site, bolo |
| `descricao` | texto | Descrição |
| `produto_servico` | referencia de produto_servico | O serviço mais comum |
| `ativo` * | sim_nao | Desativado, sai das listas |

**Entregável** (`entregavel`)

| Campo | Tipo | O que é |
|---|---|---|
| `cliente` | referencia de cliente | Para quem é. Vazio é a própria empresa |
| `setor` | referencia de setor | O setor, quando é da própria empresa |
| `marca` | referencia de marca | A marca |
| `projeto` | referencia de projeto | O projeto |
| `produto_servico` | referencia de produto_servico | O serviço |
| `tipo` | referencia de tipo_entrega | O tipo |
| `titulo` * | texto | Título |
| `descricao` | texto_longo | Descrição |
| `situacao` * | opcao: previsto, em_producao, pronto, entregue, cancelado | Situação |
| `data_prevista` | data | Vazia, num item pronto, quer dizer reserva |
| `entregue_em` | data_hora | Quando foi entregue |
| `valido_ate` | data | Depois disso, a reserva vence |
| `endereco` | link | Onde está o arquivo final |
| `visivel_ao_cliente` | sim_nao | Aparece para o cliente |

Regras: `exige` em entregue_em, situacao; `um_destes` em cliente, setor.

Vem com: `entregas_do_cliente` (O que está previsto ou foi entregue a um cliente num período); `entregas_abertas` (O que falta entregar até uma data); `reserva` (O que está pronto e sem data); `numeros_da_producao` (O que foi entregue no período, e o que saiu no prazo).

### Contratos

**Contrato** (`contrato`)

| Campo | Tipo | O que é |
|---|---|---|
| `cliente` * | referencia de cliente | Com quem |
| `proposta_origem` | referencia de proposta | A proposta aceita que o originou |
| `titulo` * | texto | Título |
| `estado` * | opcao: rascunho, vigente, pausado, finalizado, cancelado | Situação |
| `inicio` | data | Início da vigência |
| `fim` | data | Fim da vigência |
| `assinatura_exigida` * | sim_nao | Precisa de assinatura para valer |
| `assinado_em` | data_hora | Quando foi assinado |
| `documento` | referencia de documento | O contrato assinado |
| `visivel_ao_cliente` | sim_nao | Aparece para o cliente |
| `motivo_fim` | texto | Por que terminou ou foi cancelado |

Regras: `nao_antes` em fim, inicio (travada); `exige` em inicio, estado (travada).

**Item do contrato** (`item_contrato`)

| Campo | Tipo | O que é |
|---|---|---|
| `contrato` * | referencia de contrato | O contrato |
| `item_proposta` | referencia de item_proposta | De que item da proposta veio |
| `ordem` * | inteiro | Posição |
| `produto_servico` | referencia de produto_servico | O serviço |
| `descricao` * | texto | O que é |
| `valor` | dinheiro | Valor, em centavos |
| `periodicidade` | opcao: semanal, quinzenal, mensal, bimestral, trimestral, semestral, anual | Vazio é uma vez só |

Regras: `minimo` em valor (travada).

Vem com: `contratos_perto_do_fim` (Os contratos que terminam até uma data); `resumo_do_contrato` (O contrato com os itens); `o_que_falta_no_contrato` (O que impede o contrato de valer. Vazio quer dizer pronto).

### Medicao

**O que o item promete** (`previsao_entrega`)

| Campo | Tipo | O que é |
|---|---|---|
| `item_contrato` * | referencia de item_contrato | O item do contrato |
| `tipo` | referencia de tipo_entrega | O tipo |
| `descricao` | texto | Descrição |
| `quantidade` * | inteiro | Quantos |
| `por_periodo` | opcao: semanal, quinzenal, mensal, bimestral, trimestral, semestral, anual | Vazio é uma entrega só |
| `prazo` | data | Na entrega única |
| `preferencia_saldo` | opcao: passa, perde, compensa, cobra, outra | Só pré-preenche a decisão |

Regras: `maior_que` em quantidade.

**Medição** (`medicao`)

| Campo | Tipo | O que é |
|---|---|---|
| `item_contrato` * | referencia de item_contrato | O item medido |
| `tipo` * | opcao: periodo, entrega | De um período, ou de entregas |
| `periodo` | texto | O mês, como 2027-01 |
| `quando` | opcao: data, apos_entrega | Na medição de entrega: numa data, ou depois das entregas |
| `data_prevista` | data | Quando acontece |
| `situacao` * | opcao: aberta, fechada | Situação |
| `resultado` | json | Previsto, entregue e extras |
| `recebimento` | referencia de recebimento | A parcela que ela libera |
| `fechada_em` | data_hora | Quando foi fechada |
| `fechada_por` | referencia de ator | Quem fechou |

Regras: `so_quando` em periodo, tipo (travada); `mes` em periodo; `so_quando` em quando, tipo (travada); `exige` em data_prevista, quando (travada); `exige` em fechada_em, situacao (travada); `exige` em fechada_por, situacao (travada).

**O que a medição espera** (`medicao_espera`)

| Campo | Tipo | O que é |
|---|---|---|
| `medicao` * | referencia de medicao | A medição |
| `entregavel` * | referencia de entregavel | O que precisa ser entregue |

**Decisão sobre uma diferença** (`ajuste_medicao`)

| Campo | Tipo | O que é |
|---|---|---|
| `medicao` * | referencia de medicao | A medição |
| `tipo` | referencia de tipo_entrega | De que tipo é a diferença |
| `quantidade` * | inteiro | Quanto: mais é sobra, menos é falta |
| `decisao` * | opcao: passa, perde, compensa, cobra, outra | O que fazer |
| `justificativa` | texto_longo | Por quê |
| `periodo_destino` | texto | Para que mês passa |
| `recebimento` | referencia de recebimento | A cobrança que nasceu daqui |

Regras: `exige` em periodo_destino, decisao (travada); `mes` em periodo_destino; `exige` em recebimento, decisao (travada); `exige` em justificativa, decisao (travada).

**A que pacote a entrega pertence** (`entrega_do_pacote`)

| Campo | Tipo | O que é |
|---|---|---|
| `entregavel` * | referencia de entregavel | O entregável |
| `item_contrato` * | referencia de item_contrato | O item do contrato |
| `periodo` | texto | O mês do pacote |
| `relacao` | opcao: do_pacote, extra | Conta no pacote do mês ou é extra. Vazio: entrega única do contrato, ou reserva ainda sem mês |
| `motivo_extra` | lista | Por que é extra |
| `ajuste_origem` | referencia de ajuste_medicao | A decisão que o trouxe de outro mês |

Regras: `exige` em motivo_extra, relacao (travada); `mes` em periodo.

Vem com: `pacote_no_periodo` (Previsto, entregue, extra, o que veio de outro mês e o que falta, por tipo); `como_foi_a_medicao` (Como um item foi fechado num mês, com cada decisão); `parcelas_esperando_medicao` (As parcelas presas a uma medição, e quantas entregas faltam); `medicoes_prontas` (As medições que já podem ser fechadas); `extras_do_periodo` (Quantas entregas extras houve num mês).

### Combinados

**Combinado** (`combinado`)

| Campo | Tipo | O que é |
|---|---|---|
| `cliente` * | referencia de cliente | Com quem |
| `projeto` | referencia de projeto | O projeto |
| `produto_servico` | referencia de produto_servico | O serviço |
| `escopo` * | texto_longo | O que está incluído |
| `fora_do_escopo` | texto_longo | O que não está |
| `prazo` | data | Até quando |
| `revisoes` | inteiro | Quantas revisões estão incluídas |
| `combinado_em` * | data | Quando foi acertado |

Regras: `minimo` em revisoes.

Vem com: `combinado_do_cliente` (O último combinado de cada serviço de um cliente).

### Prospeccao

**Lista de prospecção** (`lista_prospeccao`)

| Campo | Tipo | O que é |
|---|---|---|
| `segmento` * | texto | Que tipo de cliente |
| `semana` * | data | A semana |
| `meta` | inteiro | Quantos contatos |

**Quem procurar** (`prospect`)

| Campo | Tipo | O que é |
|---|---|---|
| `lista` * | referencia de lista_prospeccao | A lista |
| `nome` * | texto | Nome |
| `instagram` | texto | Perfil |
| `telefone` | texto | Telefone |
| `motivo` | texto_longo | Por que faz sentido |
| `situacao` * | opcao: sugerido, aprovado, contatado, respondeu, sem_resposta, recusado | Situação |
| `motivo_recusa` | texto | Por que ficou de fora |
| `contatado_em` | data | Quando |
| `contato` | referencia de contato | O cadastro, depois que respondeu |

Regras: `exige` em contato, situacao; `exige` em contatado_em, situacao.

Vem com: `prospects_da_lista` (Quem está numa lista); `ja_procurados` (Quem já foi procurado antes, para não repetir).

### Formatos e limites

**Formato** (`formato`)

| Campo | Tipo | O que é |
|---|---|---|
| `nome` * | texto | Feed retrato, story, cartão de visita |
| `canal` | texto | Onde é usado |
| `largura` | decimal | Largura |
| `altura` | decimal | Altura |
| `unidade` | opcao: px, mm | Pixels ou milímetros |
| `margem` | decimal | Margem de segurança |
| `peso_maximo_kb` | inteiro | Peso máximo do arquivo |
| `maximo_letras` | inteiro | Máximo de letras do texto |
| `observacao` | texto_longo | Outras regras |
| `conferido_em` | data | Quando a medida foi conferida |

Regras: `maior_que` em largura; `maior_que` em altura; `juntos` em largura, altura.

Vem com: `medidas_do_formato` (As medidas e os limites de um formato).

### Sistemas visuais

**Sistema visual** (`sistema_visual`)

| Campo | Tipo | O que é |
|---|---|---|
| `marca` * | referencia de marca | A marca |
| `uso` * | opcao: base, digital, impresso | Para que serve |
| `situacao` * | opcao: rascunho, aprovado, antigo | Situação |
| `fontes` | json | Fontes e tamanhos |
| `cores` | json | Cores, com o código |
| `logo` | link | O logo |
| `grid` | texto_longo | Grid e margens |
| `efeitos` | texto_longo | Efeitos e estilo de imagem |
| `componentes` | texto_longo | Botões, cartões e ícones |
| `arquivo_mestre` | link | O arquivo de design |
| `aprovado_em` | data | Quando foi aprovado |

Regras: `exige` em aprovado_em, situacao.

**Arquivo-modelo** (`arquivo_modelo`)

| Campo | Tipo | O que é |
|---|---|---|
| `sistema_visual` * | referencia de sistema_visual | O sistema visual |
| `formato` | referencia de formato | O formato |
| `nome` * | texto | Nome |
| `endereco` * | link | O arquivo para copiar |

Vem com: `sistema_visual_da_marca` (O sistema visual aprovado de uma marca); `modelos_da_marca` (Os arquivos-modelo de uma marca).

### Acervo visual

**Imagem** (`imagem_acervo`)

| Campo | Tipo | O que é |
|---|---|---|
| `marca` | referencia de marca | De que marca. Vazio serve para todas |
| `titulo` * | texto | O que mostra |
| `endereco` * | link | Onde está |
| `origem` * | opcao: gerada, banco, cliente, propria | De onde veio |
| `pedido_usado` | texto_longo | O texto usado para gerar |
| `licenca` | texto | O que pode e o que não pode |
| `pessoas_autorizaram` | sim_nao | Se aparece gente, há autorização |

Regras: `exige` em pedido_usado, origem.

**Onde a imagem foi usada** (`uso_imagem`)

| Campo | Tipo | O que é |
|---|---|---|
| `imagem` * | referencia de imagem_acervo | A imagem |
| `peca` * | registro | Em que peça |
| `usada_em` * | data | Quando |

**Referência** (`referencia`)

| Campo | Tipo | O que é |
|---|---|---|
| `fila` * | texto | O nome da fila. Cada fila é de um processo, e elas não se misturam |
| `endereco` * | link | A referência |
| `por_que` | texto_longo | O que tem de bom nela |
| `situacao` * | opcao: na_fila, usada, descartada | Situação |

Vem com: `imagens_da_marca` (As imagens de uma marca, com a última vez que cada uma apareceu); `proximas_referencias` (As próximas de uma fila).

### Midia e gravacoes

**Gravação** (`gravacao`)

| Campo | Tipo | O que é |
|---|---|---|
| `cliente` | referencia de cliente | De quem é. Vazio é a própria empresa |
| `titulo` * | texto | O que é |
| `endereco` * | link | Onde está |
| `gravada_em` | data | Quando |
| `duracao_segundos` | inteiro | Duração |
| `autorizacao` | sim_nao | Quem aparece autorizou |
| `transcricao` | json | O texto, com os tempos |

Regras: `minimo` em duracao_segundos.

**Corte** (`corte`)

| Campo | Tipo | O que é |
|---|---|---|
| `gravacao` * | referencia de gravacao | A gravação |
| `de_segundo` * | decimal | Começo |
| `ate_segundo` * | decimal | Fim |
| `motivo` * | opcao: silencio, vicio_de_fala, repeticao, fora_do_tema, outro | Por que sai |
| `aceito` | sim_nao | Você confirmou |

Regras: `minimo` em de_segundo; `nao_antes` em ate_segundo, de_segundo.

Vem com: `cortes_da_gravacao` (Os cortes de uma gravação, na ordem).

### Redes sociais

**Perfil** (`perfil_social`)

| Campo | Tipo | O que é |
|---|---|---|
| `marca` * | referencia de marca | A marca |
| `rede` * | lista | A rede |
| `perfil` * | texto | O endereço do perfil |
| `ativo` * | sim_nao | A empresa cuida deste perfil |

**Tipo de conteúdo** (`tipo_conteudo`)

| Campo | Tipo | O que é |
|---|---|---|
| `marca` * | referencia de marca | A marca |
| `nome` * | texto | Nome |
| `descricao` | texto | Descrição, com um exemplo |

**Pilar** (`pilar`)

| Campo | Tipo | O que é |
|---|---|---|
| `marca` * | referencia de marca | A marca |
| `nome` * | texto | O tema |
| `descricao` | texto | Descrição |
| `proporcao_alvo` | decimal | Que parte dos posts, de 0 a 100 |

Regras: `entre` em proporcao_alvo.

**Regra de alternância** (`regra_alternancia`)

| Campo | Tipo | O que é |
|---|---|---|
| `marca` * | referencia de marca | A marca |
| `regra` * | opcao: nao_repetir_tipo_seguido, nao_repetir_pilar_seguido | Que regra |
| `parametros` | json | Parâmetros |
| `ativa` * | sim_nao | Desligada, não avisa |

**Tipos de entrega que viram publicação** (`tipo_que_publica`)

| Campo | Tipo | O que é |
|---|---|---|
| `tipo` * | referencia de tipo_entrega | O tipo de entrega |

**Publicação** (`publicacao`)

| Campo | Tipo | O que é |
|---|---|---|
| `entregavel` * | referencia de entregavel | O entregável |
| `marca` * | referencia de marca | A marca |
| `rede` * | lista | A rede |
| `perfil` | referencia de perfil_social | O perfil |
| `tipo_conteudo` | referencia de tipo_conteudo | O tipo |
| `pilar` | referencia de pilar | O pilar |
| `gancho` | texto | O gancho escolhido |
| `legenda` | texto_longo | A legenda |
| `descricao_visual` | texto_longo | O que a imagem mostra |
| `link_publicacao` | link | O endereço do post |
| `metricas` | json | Curtidas, comentários, salvos e o que mais a empresa quiser |
| `metricas_em` | data_hora | Quando foram lidas |

Regras: `juntos` em metricas, metricas_em.

Vem com: `estrategia_da_marca` (Os tipos, os pilares e as regras de uma marca); `ultimas_publicacoes` (O que a marca publicou por último, para não repetir); `quebra_de_alternancia` (Os posts seguidos que repetem o tipo ou o pilar, contra a regra da marca).

### Formularios e briefings

**Formulário** (`formulario`)

| Campo | Tipo | O que é |
|---|---|---|
| `nome` * | texto | Nome |
| `produto_servico` | referencia de produto_servico | O serviço |
| `perguntas` * | json | Chave, texto, tipo, se é obrigatória e que campo do cadastro preenche |
| `ativo` * | sim_nao | Em uso |

**Resposta** (`resposta_formulario`)

| Campo | Tipo | O que é |
|---|---|---|
| `formulario` * | referencia de formulario | O formulário |
| `contato` * | referencia de contato | Quem respondeu |
| `projeto` | referencia de projeto | O projeto |
| `respostas` * | json | As respostas |
| `preenchida_por` * | opcao: cliente, empresa | Quem digitou |
| `enviada_em` | data_hora | Quando |

Vem com: `respostas_do_contato` (As últimas respostas de uma pessoa a cada formulário).

### Area do cliente

**Modelo de página** (`modelo_pagina`)

| Campo | Tipo | O que é |
|---|---|---|
| `nome` * | texto | Nome |
| `tipo` * | opcao: envelope, proposta, boas_vindas | Que página |
| `produto_servico` | referencia de produto_servico | Vazio vale para todos |
| `conteudo` * | json | Os blocos |

**Comentário** (`comentario`)

| Campo | Tipo | O que é |
|---|---|---|
| `entregavel` * | referencia de entregavel | Sobre o quê |
| `autor` * | referencia de ator | Quem escreveu |
| `texto` * | texto_longo | O comentário |
| `pede_revisao` * | sim_nao | Pede mudança |
| `resolvido_em` | data_hora | Quando foi resolvido |

Vem com: `comentarios_abertos` (Os comentários de um entregável que ainda não foram resolvidos).

### Problemas encontrados

**Problema** (`problema`)

| Campo | Tipo | O que é |
|---|---|---|
| `peca` | registro | Onde foi achado |
| `tipo` * | texto | Que tipo de problema, em poucas palavras |
| `gravidade` * | opcao: grave, sugestao | Grave impede de seguir |
| `onde` | texto | O lugar exato |
| `motivo` * | texto_longo | Por que é um problema |
| `situacao` * | opcao: aberto, resolvido, aceito_assim | Situação |
| `resolvido_em` | data_hora | Quando |

Regras: `exige` em resolvido_em, situacao.

Vem com: `problemas_que_se_repetem` (Os tipos de problema mais frequentes num período).

### Capacidade

**Capacidade da semana** (`semana_capacidade`)

| Campo | Tipo | O que é |
|---|---|---|
| `semana` * | data | O primeiro dia da semana |
| `pessoa` * | referencia de ator | Quem |
| `horas` * | decimal | Horas disponíveis |
| `observacao` | texto | Folgas e compromissos de fora |

Regras: `entre` em horas.

Vem com: `horas_da_semana` (As horas disponíveis num período).

### Reunioes e decisoes

**Reunião** (`reuniao`)

| Campo | Tipo | O que é |
|---|---|---|
| `momento` * | data_hora | Quando |
| `assunto` * | texto | Assunto |
| `estado` * | opcao: aberta, encerrada | Situação |
| `briefing_usado` | json | O que o sistema mostrou no começo |
| `ata` | texto_longo | A ata |
| `sugestao` | referencia de sugestao | O que ela propôs mudar |
| `compromisso` | referencia de compromisso | O compromisso na agenda |

Regras: `exige` em ata, estado.

**Decisão** (`decisao`)

| Campo | Tipo | O que é |
|---|---|---|
| `texto` * | texto_longo | A decisão |
| `motivo` | texto_longo | Por quê |
| `estado` * | opcao: proposta, validada, substituida | Situação |
| `reuniao` | referencia de reuniao | Onde foi tomada |
| `substituida_por` | referencia de decisao | A que entrou no lugar |
| `sobre` | registro | Sobre que cliente, projeto ou processo |

Regras: `so_quando` em substituida_por, estado; `nao_aponta_para_si` em substituida_por.

**Pergunta em aberto** (`pergunta_aberta`)

| Campo | Tipo | O que é |
|---|---|---|
| `texto` * | texto_longo | A pergunta |
| `estado` * | opcao: aberta, respondida, descartada | Situação |
| `reuniao` | referencia de reuniao | Onde surgiu |
| `resposta` | texto_longo | A resposta |
| `respondida_em` | data_hora | Quando |

Regras: `exige` em resposta, estado; `exige` em respondida_em, estado.

Vem com: `perguntas_abertas` (O que ficou sem resposta); `decisoes_que_valem` (As decisões que estão valendo, as mais novas primeiro); `ultima_reuniao` (A última reunião e a ata).

### Metas e indicadores

**Indicador** (`indicador`)

| Campo | Tipo | O que é |
|---|---|---|
| `nome` * | texto | O nome curto |
| `rotulo` * | texto | Como aparece na tela |
| `unidade` * | opcao: quantidade, centavos, percentual | O que o número mede |
| `ligado` * | sim_nao | Entra no fechamento |

**Número do mês** (`indicador_mensal`)

| Campo | Tipo | O que é |
|---|---|---|
| `periodo` * | texto | O mês, como 2027-01 |
| `indicador` * | referencia de indicador | Qual número |
| `recorte` * | opcao: total, funil, servico, cliente | Do mês inteiro ou de uma parte |
| `recorte_registro` | texto | De qual funil, serviço ou cliente |
| `rotulo` | texto | O nome dessa parte no dia do fechamento |
| `valor` * | inteiro | O número |

Regras: `mes` em periodo (travada); `so_quando` em recorte_registro, recorte (travada).

**Meta** (`meta`)

| Campo | Tipo | O que é |
|---|---|---|
| `periodo` * | texto | O mês |
| `indicador` * | referencia de indicador | Qual número |
| `alvo` * | inteiro | Onde quer chegar |

Regras: `mes` em periodo.

Vem com: `meses_fechados` (Os últimos meses fechados de um indicador); `numeros_do_comercial` (Leads, propostas e negociações de um período); `numeros_do_financeiro` (O que entrou no período e o que está atrasado no fim dele); `numeros_do_trabalho` (Etapas concluídas por você e pelo agente, e falhas); `fechar_mes` (Calcula os números do mês, você confere e eles ficam guardados).

`*` obrigatório.

## Só com a ficha

| Esquema | Guarda | Quando usar |
|---|---|---|
| **Objeções** | O que as pessoas alegam para não comprar e a resposta que funciona | Quando o mesmo motivo de perda aparece várias vezes |
| **Pedidos** | Venda de balcão ou de loja, com itens e entrega | Quando a venda não passa por proposta |
| **Público** | Grupos de clientes, com dores e desejos | Quando a marca fala com públicos bem diferentes |
| **Ofertas e mensagens** | O que se vende para cada público e com que frase | Quando há mais de uma campanha ao mesmo tempo |
| **Campanhas e anúncios** | Verba, criativos, público e resultado de cada anúncio | Quando houver anúncio pago toda semana |
| **Site e blog** | Páginas, textos, palavras de busca e datas | Quando o site recebe conteúdo novo com frequência |
| **Listas e envios** | Quem recebe e-mails ou mensagens, e o que já recebeu | Quando houver envio para muitas pessoas. Precisa guardar o consentimento |
| **Experimentos** | O que se testou, o que se esperava e o que aconteceu | Quando se compara versões de anúncio, página ou processo |
| **Atendimento** | Pedidos e reclamações, com prazo de resposta | Quando chegam muitos pedidos por semana |
| **Satisfação** | Nota e comentário depois de cada entrega | Quando houver entregas suficientes para comparar |
| **Agendamentos** | Horários marcados por clientes, com vagas | Quando o cliente escolhe o horário |
| **Estoque** | Quantidade de cada item, entradas e saídas | Quando há material físico |
| **Compras** | O que pedir, a quem e quando chega | Junto com Estoque ou Fornecedores |
| **Equipamentos** | Máquinas, manutenção e quem está usando | Quando parar uma máquina para o trabalho |
| **Vistorias e campo** | Visita, fotos, medidas e o que foi achado | Quando o trabalho acontece fora |
| **Linguagem** | Termos, jeito de escrever e exemplos aprovados | Quando há muitos textos do mesmo tipo |
| **Casos e provas** | Resultados, depoimentos e autorização de uso | Quando a venda precisa mostrar trabalhos feitos |
| **Normas** | Leis e normas que valem, com versão e trechos usados | Quando um documento precisa citar a regra certa |
| **Guias e consulta** | Passo a passo e respostas internas | Quando a mesma dúvida volta |
| **Sistemas e versões** | Cada sistema, a versão e o que mudou | Quando a empresa mantém software |
| **Requisitos e testes** | O que o sistema precisa fazer e como se confere | Junto com Sistemas e versões |
| **Biblioteca de código** | Trechos prontos, com linguagem e exemplo | Quando o mesmo código é refeito |
| **Erros resolvidos** | O erro, a causa e a solução | Quando o mesmo erro volta |
| **Arquitetura** | As partes de um sistema e as escolhas feitas | Quando várias pessoas ou agentes mexem no mesmo sistema |
| **Integrações** | Que sistema conversa com qual, e o que passa | Quando há mais de dois sistemas ligados |
| **Apostas de crescimento** | Ideias grandes, com custo, retorno esperado e decisão | Quando há mais ideias do que tempo |
| **Mercado e concorrentes** | Quem disputa o mesmo cliente, preço e novidades | Quando preço ou oferta dependem disso |
| **Riscos** | O que pode dar errado, a chance e o plano | Quando um projeto tem prazo ou dinheiro alto |
| **Financeiro** | Contas a pagar, bancos e fluxo de caixa | Quando Recebimentos não bastar. Decidido por você: só como livre, desligado |
| **Obrigações e vencimentos** | Impostos, licenças e taxas, com data | Quando perder um prazo gera multa |
| **Contas e acessos** | Que contas a empresa tem e quem usa. Nunca a senha | Quando mais de uma pessoa usa as mesmas contas |
| **Recrutamento** | Vagas, candidatos e fases | Quando há vaga aberta |
| **Treinamento** | O que cada pessoa precisa aprender e já aprendeu | Quando entra gente nova |

## Para onde foi cada operação da 1.73

| Operação | Agora |
|---|---|
| Criar o contrato da proposta, ativar | Etapas que gravam em `contrato`; `o_que_falta_no_contrato` confere antes de ativar |
| Pausar, retomar, finalizar, cancelar contrato | Mudança do campo `estado`, com as regras travadas; a decisão é um processo de renovação ou saída |
| Criar os projetos do contrato | Etapa que grava em `projeto`, um por item |
| Fechar medição | Processo com um ponto que decide diferença por diferença |
| Planejar, mudar a situação e registrar entrega | Cadastro de `entregavel`, com as regras dele |
| Aplicar os processos dos serviços | Bloco que abre um caminho por serviço |
| Abrir reunião, registrar ata | Processo com `perguntas_abertas`, `ultima_reuniao` e uma etapa de ata |
| Fechar mês, refazer fechamento | Processo `fechar_mes`, que vem com Metas e indicadores |

## Para onde foi cada configuração

| Configuração | Agora |
|---|---|
| Métricas do Instagram | Livre em `publicacao.metricas`: a empresa escolhe quais |
| Motivos de extra | Lista editável `motivos_extra` |
| Confirmar aprovação depois de tantos dias | Instrução ou parâmetro do processo de publicar |
| Dia do fechamento | A rotina que começa `fechar_mes` |
| Indicadores ligados | `indicador.ligado` |
| Tipos que viram publicação | Tabela `tipo_que_publica` |
| Redes sociais da empresa e dos clientes, ligadas ou não | `perfil_social.ativo`, por marca |
| Aviso de contrato perto do fim e de medição pronta | Consultas `contratos_perto_do_fim` e `medicoes_prontas`, usadas por um lembrete |

## O que ainda não foi provado

- Avisos e lembretes disparados por data ou por evento, usados por Contratos, Entregas e Medição. A regra está escrita, sem teste no motor.
- A área em que o cliente entra. Aqui estão só os dados; a forma de entrar continua em aberto (Q-060).
