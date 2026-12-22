# Contratos do mHBOS, versão 2

**Situação:** refeitos em 22/12/2026 (passo 9 da refatoração). Validados pelo usuário no mesmo dia, com a versão 2.0 (D-134).
**Código:** pasta `contratos/`. No repositório, vira `packages/contracts`.
**Antes:** os contratos da 1.73 estão em `historico/v1.73/`.

## 1. O que é um contrato

Um contrato diz o formato exato de tudo o que entra e sai do sistema. A tela, a API, o agente e o JSON colado usam o mesmo. O que não bate é barrado com o motivo, antes de chegar ao banco.

**Exemplo.** O agente pede para criar um recebimento com `valor: 250.5`. Dinheiro é inteiro, em centavos. A resposta diz o campo e o motivo, em português. Nada é gravado. Ele corrige para `25050` e manda de novo.

## 2. O que mudou da 1.73

| Na 1.73 | Na 2.0 |
|---|---|
| Um contrato escrito para cada tabela, inclusive as de negócio | Contrato escrito só para o motor. O das tabelas da empresa é montado na hora, da definição do esquema |
| 185 operações, 118 delas de cadastro | 87 operações, todas do motor, e 10 ações que vêm dos esquemas essenciais |
| Uma tabela nova pedia operações novas | Uma tabela nova já funciona, sem mudar o sistema |
| O que o agente podia fazer estava no código, tabela por tabela | Está na definição da tabela, e a empresa pode ler |

**Exemplo.** Uma padaria cria o esquema "Fornadas", com a tabela `fornada`. Na mesma hora, `criar_registro` aceita `fornada`, confere os campos dela e explica o erro com os nomes dela. Nenhuma linha de código mudou.

## 3. Onde está cada parte

| Arquivo | O que tem |
|---|---|
| `src/tipos.ts`, `src/entidades.ts` | Os tipos e as 45 tabelas do motor. Gerados de `motor/modelo_motor.py`; não se editam |
| `src/pecas.ts` | O formato de processo, etapa, fluxo, função, conexão, esquema e pacote |
| `src/json.ts` | O formato do que o motor guarda em JSON |
| `src/conferir.ts` | As ligações: o que uma etapa pede existe? o fluxo fecha? |
| `src/dados.ts` | Monta o contrato de uma tabela da empresa, da definição dela |
| `src/acoes.ts` | As ações dos essenciais |
| `src/operacoes.ts`, `src/operacoes_cadastro.ts`, `src/catalogo.ts` | O catálogo e quem pode o quê |
| `src/eventos.ts`, `src/regras.ts` | Os avisos e as regras que olham duas colunas |
| `src/portas.ts`, `portas/` | A API, as ferramentas do agente, o canal e as ações publicadas |
| `de_para.ts` | Para onde foi cada operação com nome da 1.73 |
| `exportar_casos.py`, `validar.ts` | A prova |

## 4. Os dados da empresa

Oito operações servem para qualquer tabela: `listar_esquemas`, `criar_registro`, `alterar_registro`, `excluir_registro`, `obter_registro`, `listar_registros`, `consultar` e `executar_acao`.

`listar_esquemas` diz que tabelas existem, o que cada uma aceita e o que o agente pode fazer nela. Um esquema desligado não aparece, e qualquer pedido para ele é barrado com `esquema_desligado`.

### 4.1 Quem muda o quê

A própria tabela diz isso, em `quem_muda`:

| Chave | O que quer dizer | Exemplo |
|---|---|---|
| `agente_direto` | O agente grava na hora, na tabela toda ou só nestes campos | Anotar uma conversa; dar a data de um entregável |
| `so_pessoa` | Só você muda. O agente não muda nem como sugestão | O estado de um contrato |
| `so_acao` | Ninguém muda direto. Só pela ação certa, que confere tudo | O estado da proposta; o recebimento marcado como recebido |
| `sensivel` | Um efeito só grava aqui depois da sua aprovação no ponto | Recebimentos |

Sem nada escrito, o que o agente grava vira sugestão. Excluir é sempre sugestão.

Mais duas chaves da tabela: `aberto_quando` diz que registros contam como abertos, e é o que aparece quando você tenta excluir algo em uso; `parte_de` diz que um registro é pedaço de outro e sai junto com ele, como o item da proposta.

### 4.2 As ações dos essenciais

Uma ação mexe em mais de um registro de uma vez, ou guarda uma regra que não pode ser contornada. São chamadas por `executar_acao`. Valem só com o esquema ligado.

<!-- acoes:inicio -->
| Ação | Esquema | O que faz | O agente | Efeito de etapa |
|---|---|---|---|---|
| `tornar_cliente` | clientes | O contato vira cliente, e o lead aberto fica como convertido. Repetir não duplica; ex-cliente volta a ativo | vira sugestão | sim |
| `criar_proposta` | propostas | Cria a primeira versão de uma proposta, em rascunho; com um modelo de condições, já vem com itens e parcelas | faz na hora | sim |
| `nova_versao_proposta` | propostas | Abre a versão seguinte; a anterior fica como substituída | vira sugestão | não |
| `enviar_proposta` | propostas | Marca a proposta como enviada. Mandar para a pessoa continua com você | vira sugestão | não |
| `aceitar_proposta` | propostas | A última versão enviada foi aceita. Se estiver ligado: o contato vira cliente e a negociação fica ganha. Devolve as parcelas para você conferir | não faz | não |
| `recusar_proposta` | propostas | A proposta foi recusada | não faz | não |
| `confirmar_parcelas` | propostas (com recebimentos) | Você conferiu as parcelas da proposta aceita; elas entram em a receber, uma vez só | não faz | não |
| `fechar_negociacao` | negociacoes | Ganhou ou perdeu; a perdida guarda o motivo | vira sugestão | não |
| `marcar_recebido` | recebimentos | Marca que o dinheiro entrou, tudo ou uma parte; a parte que falta vira outra cobrança. Também desfaz | não faz | não |
| `cancelar_recebimento` | recebimentos | Cancela uma cobrança, com o motivo | não faz | não |
<!-- acoes:fim -->

## 5. Quem pode chamar

| Porta | Quem | O que acontece |
|---|---|---|
| Você | A tela e a API | Faz na hora |
| Agente | O agente, pelas ferramentas dele | Faz na hora, vira sugestão ou não faz |
| JSON | Um texto que você cola | Sempre vira sugestão |
| Efeito | Uma etapa que terminou | Só as operações marcadas para isso |
| Sistema | O relógio e o motor | Só as do sistema |
| Programa | O programa do seu computador | Só baixar, enviar arquivo e perguntar ao porteiro |
| De fora | Quem preenche um formulário, por um link | Só responder o que foi pedido |

**O agente nunca** aprova, reprova ou libera um ponto, decide sugestão, dispensa, muda configuração, dá acesso, libera uma ação de conexão, aprova função, muda um esquema, instala pacote, aceita proposta ou marca dinheiro como recebido. Essas são suas, e nenhuma configuração muda isso.

O resto pode passar de "vira sugestão" para "faz na hora" nas configurações, por operação e por tabela.

**Ordem da conferência:** a porta, a tabela, o que a etapa liberou, e por fim os dados.

## 6. Resposta, repetição e erro

- **Três respostas:** feito, virou sugestão ou erro.
- **Repetir não duplica.** Quem grava manda uma chave. A mesma chave com os mesmos dados devolve a mesma resposta.
- **Efeito de etapa refeita** atualiza o que criou, grava de novo com o valor novo ou não faz nada. Cada operação diz qual.
- **Editado por outro:** quem altera diz a versão que leu. Se mudou, nada é gravado por cima.
- **Exclusão:** mostra o que ainda está aberto e pede para você resolver antes.
- **Precisa confirmar:** mudar um esquema ou instalar um pacote mostra primeiro o que vai acontecer.
- **Regra do banco** vira uma frase em português.

## 7. O catálogo

<!-- operacoes:inicio -->
| Grupo | Operação | O que faz | Quem chama | O agente |
|---|---|---|---|---|
| Contexto e leitura | `resumo_do_dia` | O dia: o que ficou feito, o que está aberto, as decisões que esperam e o que vem amanhã | você, agente | só lê |
| Contexto e leitura | `listar_pendencias` | Tudo o que espera alguém: etapas, pontos, sugestões, autorizações e fluxos parados, os prazos rígidos primeiro | você, agente | só lê |
| Contexto e leitura | `o_que_mudou_desde` | As mudanças do histórico depois de um ponto, para o agente se atualizar | você, agente | só lê |
| Contexto e leitura | `listar_eventos` | Os avisos depois do último que quem lê já viu, só com ids, datas, números e palavras do sistema (CT-07) | você, agente, sistema, programa | só lê |
| Contexto e leitura | `obter_registro` | Um registro pelo id. Para o agente, sem os campos sigilosos | você, agente | só lê |
| Contexto e leitura | `listar_registros` | Os registros de uma tabela, em páginas, sem os excluídos | você, agente | só lê |
| Contexto e leitura | `obter_processo` | Um processo em uso, com as etapas, os pontos, os ajustes e as versões da peça | você, agente | só lê |
| Contexto e leitura | `obter_fluxo` | Um fluxo em uso, com os processos, as ligações, as versões e a informação compartilhada | você, agente | só lê |
| Fila do agente | `iniciar_sessao` | Abre a sessão: qual agente e o que o acionou | agente | faz na hora |
| Fila do agente | `encerrar_sessao` | Fecha a sessão, com o motivo da parada | agente, sistema | faz na hora |
| Fila do agente | `listar_etapas_prontas` | As etapas prontas para o agente, na ordem da fila: prazo rígido, prioridade, prazo, antiguidade | você, agente | só lê |
| Fila do agente | `assumir_etapa` | Reserva uma etapa por um tempo. O sistema diz que modelo usar, pela lista da etapa e pelo que ainda tem limite | agente | faz na hora |
| Fila do agente | `obter_contexto_da_etapa` | Tudo o que a etapa precisa: o que recebeu, as instruções, o resultado das funções de antes, as conexões liberadas, o que entregar e o motivo, se voltou | você, agente | só lê |
| Fila do agente | `chamar_funcao` | Roda uma função que a etapa liberou, com os parâmetros que ficaram para o agente | agente, sistema | faz na hora |
| Fila do agente | `entregar_resultado` | Entrega o resultado da etapa. Tudo o que ela promete precisa vir; se faltar algo, nada é gravado | agente | faz na hora |
| Fila do agente | `reportar_falha` | O agente não conseguiu: a etapa volta para a fila até esgotar as tentativas, e depois passa para uma pessoa | agente, sistema | faz na hora |
| Etapas | `criar_etapa_avulsa` | Uma etapa sem processo, a partir de um modelo da biblioteca | você, agente, JSON, efeito | vira sugestão |
| Etapas | `iniciar_etapa` | Você começa uma etapa pronta | você | não faz |
| Etapas | `concluir_etapa` | Você conclui a etapa com o que ela entrega; a conferência é a mesma do agente | você | não faz |
| Etapas | `dispensar_etapa` | Você dispensa uma etapa aberta, com o motivo. O sistema nunca pula uma etapa sozinho | você | não faz |
| Pontos | `listar_pontos_pendentes` | Todos os pontos em aberto, os vencidos primeiro, com o preparo quando já existe | você, agente, sistema | só lê |
| Pontos | `obter_ponto` | O ponto com o que ele recebeu, os itens para conferir, o foco, o que o trecho entregou e o preparo | você, agente | só lê |
| Pontos | `preparar_ponto` | O agente grava o preparo: resumo, opções, recomendação e motivo. Não decide nada | agente, você | faz na hora |
| Pontos | `aprovar_ponto` | Você aprova. Num ponto item por item, diz a resposta de cada um. O agente nunca aprova | você | não faz |
| Pontos | `reprovar_ponto` | Você manda refazer etapas do trecho, com o motivo. O motivo pode virar aprendizado, se você quiser | você | não faz |
| Pontos | `liberar_ponto` | Você libera o ponto à força, com justificativa | você | não faz |
| Processos e fluxos | `aplicar_processo` | Começa um processo: uma cópia da versão de agora, com o que ele recebe | você, agente, JSON, efeito, sistema | vira sugestão |
| Processos e fluxos | `aplicar_fluxo` | Começa um fluxo: o mapa e a versão de cada processo ficam guardados como estão agora | você, agente, JSON, efeito, sistema | vira sugestão |
| Processos e fluxos | `ajustar_processo` | Ajusta um processo em uso: prazo, quem faz, modelo, testes, contexto, parâmetro de função, etapa a mais ou a menos | você, JSON | não faz |
| Processos e fluxos | `ajustar_fluxo` | Segue ou descarta uma ligação de um fluxo que está esperando | você | não faz |
| Processos e fluxos | `alterar_prazo` | Desloca o prazo de uma etapa ou do processo inteiro, em dias, e refaz as datas seguintes | você, agente, JSON | vira sugestão |
| Processos e fluxos | `dispensar_processo` | Você dispensa um processo, com o motivo | você | não faz |
| Processos e fluxos | `dispensar_fluxo` | Você encerra um fluxo, com o motivo. O que já terminou continua guardado | você | não faz |
| Biblioteca | `publicar_etapa` | Grava a versão nova de uma etapa da biblioteca; antes, confere os processos que a usam | você, agente, JSON | vira sugestão |
| Biblioteca | `publicar_processo` | Grava a versão nova de um processo, com a conferência das ligações e dos fluxos que o usam | você, agente, JSON | vira sugestão |
| Biblioteca | `publicar_fluxo` | Grava a versão nova de um fluxo, com todos os encaixes conferidos | você, agente, JSON | vira sugestão |
| Biblioteca | `copiar_modelo` | Cria um processo da empresa a partir de um modelo geral. A cópia é dela, e mudar o modelo depois não mexe na cópia | você | não faz |
| Biblioteca | `arquivar_peca` | Tira de uso uma etapa, um processo, um fluxo ou uma função. Mostra antes quem usa | você, agente, JSON | vira sugestão |
| Funções | `publicar_funcao` | Grava a versão nova de uma função, como rascunho, e já roda os testes automáticos | você, agente, JSON | vira sugestão |
| Funções | `testar_funcao` | Roda uma função com valores de exemplo e mostra o resultado, sem gravar nada | você, agente | só lê |
| Funções | `aprovar_funcao` | Você aprova a função depois de ver o teste. Só função aprovada roda numa etapa | você | não faz |
| Conexões | `cadastrar_conexao` | Cadastra ou muda um serviço de fora. A senha não passa por aqui: só o nome do segredo | você | não faz |
| Conexões | `testar_conexao` | Confere se o serviço responde e que ações ele oferece agora | você, sistema | não faz |
| Conexões | `ligar_conexao` | Liga ou desliga uma conexão. Mostra antes que etapas param | você | não faz |
| Conexões | `liberar_acao` | Libera ou fecha uma ação de uma conexão, para as etapas poderem pedir | você | não faz |
| Conexões | `autorizar_chamada` | Você autoriza ou recusa uma ação sensível que está esperando | você | não faz |
| Conexões | `conferir_acao` | O porteiro pergunta se a etapa pode usar esta ação agora. Na dúvida, não | programa | não vê |
| Conexões | `registrar_chamada` | Guarda um pedido feito a um serviço de fora e como terminou, para nunca repetir | programa, sistema | não faz |
| Conexões | `registrar_arquivo` | Guarda o endereço e a conferência de um arquivo enviado ou baixado. O arquivo fica no serviço de arquivos | programa, sistema, você | não faz |
| Esquemas e dados | `listar_esquemas` | Os esquemas desta empresa, se estão ligados, e as tabelas e ações de cada um. Com a tabela, traz os campos e o que o agente pode gravar | você, agente | só lê |
| Esquemas e dados | `alterar_esquema` | Cria ou muda um esquema. Sem confirmar, mostra o que vai mudar e não faz nada | você | não faz |
| Esquemas e dados | `ligar_esquema` | Liga ou desliga um esquema. Desligar não apaga; mostra antes que processos param | você | não faz |
| Esquemas e dados | `consultar` | Roda uma consulta aprovada, com os parâmetros dela. Nunca traz tudo: toda consulta tem limite | você, agente | só lê |
| Esquemas e dados | `criar_registro` | Cria um registro numa tabela de esquema. O que o agente pode gravar na hora está escrito na própria tabela | você, agente, JSON, efeito | vira sugestão |
| Esquemas e dados | `alterar_registro` | Muda campos de um registro de esquema; leva a versão que foi lida | você, agente, JSON, efeito | vira sugestão |
| Esquemas e dados | `excluir_registro` | Exclui um registro de esquema. Se algo aberto depende dele, mostra o quê e não exclui | você, agente, JSON | vira sugestão |
| Esquemas e dados | `executar_acao` | Faz uma ação de um esquema ligado, como aceitar uma proposta. listar_esquemas diz quais existem | você, agente, JSON, efeito, de fora | vira sugestão |
| Pacotes | `conferir_pacote` | Mostra tudo o que um pacote vai mudar, sem mexer em nada | você | não vê |
| Pacotes | `instalar_pacote` | Instala ou atualiza um pacote. Entra inteiro ou não entra; o que a empresa mudou fica | você | não faz |
| Pacotes | `exportar_pacote` | Fecha um pacote com as peças escolhidas e tudo de que elas precisam. Sem dados e sem senhas | você | não vê |
| Sugestões e aprendizado | `sugerir_alteracoes` | Cria uma sugestão com operações do catálogo; cada item é conferido antes | você, agente, JSON | faz na hora |
| Sugestões e aprendizado | `decidir_sugestao` | Você decide item a item: aprovar, aprovar editado ou rejeitar. Não existe aprovar tudo | você | não faz |
| Sugestões e aprendizado | `propor_aprendizado` | Propõe uma regra a partir de uma correção sua. Só vale depois que você aprova | você, agente | faz na hora |
| Sugestões e aprendizado | `decidir_aprendizado` | Você aprova, recusa ou desliga um aprendizado | você | não faz |
| Configurações e acesso | `alterar_configuracao` | Muda uma configuração; fica no histórico. O agente só lê | você, JSON | não faz |
| Configurações e acesso | `criar_credencial` | Cria uma chave de acesso; o segredo aparece uma vez só | você | não faz |
| Configurações e acesso | `revogar_credencial` | Revoga uma chave na hora | você | não faz |
| Rotinas do sistema | `passar_o_tempo` | O relógio: solta reservas vencidas, começa o que esperava uma data e retoma o que esperava o limite de uso | sistema | não faz |
| Rotinas do sistema | `gerar_ocorrencias` | Cria o trabalho das rotinas, uma vez por período, sem duplicar | sistema | não faz |
| Rotinas do sistema | `disparar_gatilhos` | Um aviso começa os processos e fluxos dos gatilhos que combinam com ele, uma vez só | sistema | não faz |
| Rotinas do sistema | `varrer_pontos_em_aberto` | Avisa de todos os pontos em aberto, os vencidos primeiro | sistema | não faz |
| Rotinas do sistema | `enviar_notificacoes` | Solta cada aviso das regras de lembrete uma vez; cada canal ligado recebe a sua cópia | sistema | não faz |
| Cadastros do sistema | `criar_setor` | Cria: Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `alterar_setor` | Altera: Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `excluir_setor` | Exclui (exclusão lógica): Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum. | você, agente, JSON | vira sugestão |
| Cadastros do sistema | `criar_skill` | Cria: Pasta com SKILL.md no repositório, cadastrada no sistema. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `alterar_skill` | Altera: Pasta com SKILL.md no repositório, cadastrada no sistema. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `excluir_skill` | Exclui (exclusão lógica): Pasta com SKILL.md no repositório, cadastrada no sistema. | você, agente, JSON | vira sugestão |
| Cadastros do sistema | `criar_regra_lembrete` | Cria: Uma regra fixa de aviso, avaliada pelo Cron. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `alterar_regra_lembrete` | Altera: Uma regra fixa de aviso, avaliada pelo Cron. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `excluir_regra_lembrete` | Exclui (exclusão lógica): Uma regra fixa de aviso, avaliada pelo Cron. | você, agente, JSON | vira sugestão |
| Cadastros do sistema | `criar_rotina` | Cria: O trabalho que se repete. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `alterar_rotina` | Altera: O trabalho que se repete. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `excluir_rotina` | Exclui (exclusão lógica): O trabalho que se repete. | você, agente, JSON | vira sugestão |
| Cadastros do sistema | `criar_gatilho_evento` | Cria: A regra: quando acontecer tal coisa, comece tal processo ou fluxo. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `alterar_gatilho_evento` | Altera: A regra: quando acontecer tal coisa, comece tal processo ou fluxo. | você, agente, JSON, efeito | vira sugestão |
| Cadastros do sistema | `excluir_gatilho_evento` | Exclui (exclusão lógica): A regra: quando acontecer tal coisa, comece tal processo ou fluxo. | você, agente, JSON | vira sugestão |
<!-- operacoes:fim -->

## 8. As portas

A API, as ferramentas do agente e o canal saem do catálogo. Uma operação nova aparece nas três sozinha, e uma que o agente não faz nunca vira ferramenta dele. A API segue o OpenAPI 3.1 e passa num validador que não é nosso.

**O canal** só avisa: diz ao agente que há trabalho, com uma frase fixa e identificações, sem texto de cliente. O iniciador faz o mesmo para o Codex.

<!-- portas:inicio -->
**Conferência das portas: PASSOU.** 87 operações, 10 ações, 76 endereços na API, 39 ferramentas do agente (109 mil letras; na 1.73 eram 39 e 214 mil).

| Aviso | Vai para o agente? | Texto que ele lê |
|---|---|---|
| `etapa_pronta` | só se o trabalho é dele | Uma etapa da sua fila ficou pronta. Chame assumir_etapa com o id e siga obter_contexto_da_etapa. |
| `ponto_aguardando_validacao` | sim | Um ponto de ancoragem espera o usuário. Prepare-o com obter_ponto e preparar_ponto; não aprove. |
| `ponto_aprovado` | sim | Um ponto foi aprovado. Veja em listar_etapas_prontas se a próxima etapa é sua. |
| `etapa_falhou` | só se o trabalho é dele | Uma etapa sua falhou e voltou para a fila. Veja o motivo em obter_contexto_da_etapa e tente de novo. |
| `testes_esgotados` | não | — |
| `processo_iniciado` | não | — |
| `processo_concluido` | não | — |
| `fluxo_iniciado` | não | — |
| `fluxo_concluido` | não | — |
| `fluxo_parado` | não | — |
| `conexao_com_problema` | não | — |
| `chamada_espera_voce` | não | — |
| `registro_criado` | não | — |
| `registro_alterado` | não | — |

| Erro | Código HTTP |
|---|---|
| `formato_invalido` | 400 |
| `nao_encontrado` | 404 |
| `sem_permissao` | 403 |
| `estado_nao_permite` | 409 |
| `editado_por_outro` | 409 |
| `exclusao_bloqueada` | 409 |
| `regra_violada` | 422 |
| `ligacao_quebrada` | 422 |
| `repeticao_diferente` | 422 |
| `em_andamento` | 409 |
| `limite_atingido` | 429 |
| `servico_externo` | 502 |
| `esquema_desligado` | 409 |
| `precisa_confirmar` | 409 |
<!-- portas:fim -->

## 9. As decisões

As 45 da 1.73 foram revistas uma a uma: 36 continuam, 8 mudam e 1 é histórico. O texto completo de cada uma está em `historico/v1.73/CONTRATOS.md`, §4.

| Nº | Decisão | Na 2.0 | O que muda |
|---|---|---|---|
| CT-01 | Os esquemas das tabelas e os tipos básicos são gerados do modelo lógico | **Muda** | Só as 45 tabelas do motor são geradas. As tabelas da empresa saem da definição do esquema, na hora (CT-47) |
| CT-02 | Biblioteca: Zod 4.6.7, versão fixa | **Continua** | Zod 4.6.7 |
| CT-03 | Id: qualquer id bem formado | **Continua** | — |
| CT-04 | O contrato descreve o registro como o núcleo o lê | **Continua** | — |
| CT-05 | Objeto fechado sempre que as chaves são conhecidas | **Continua** | Vale também para os campos de esquema: um campo que não existe é barrado |
| CT-06 | O esquema da tabela descreve o registro lido | **Continua** | — |
| CT-07 | Aviso do canal só leva ids, datas, números e sim/não | **Continua** | São 14 tipos de aviso, todos do motor. Os cinco de negócio saíram; quem precisa deles usa `registro_criado` e `registro_alterado` |
| CT-08 | Os 11 formatos de Processo e Tarefa ficam para a etapa 2 | **Histórico** | Já tinha sido feita na 1.73 |
| CT-09 | Data e hora sempre em UTC, com `Z` | **Continua** | — |
| CT-10 | Todo campo e todo formato têm uma frase em português | **Continua** | O que a empresa escreve sobre um campo vira a explicação que o agente lê |
| CT-11 | Dinheiro em centavos também dentro do JSON | **Continua** | — |
| CT-12 | Todo esquema tem de virar JSON Schema | **Continua** | Inclui o contrato montado de cada tabela |
| CT-13 | As mensagens de erro saem em português do Brasil | **Continua** | — |
| CT-14 | Dentro dos JSON, os nomes são os do modelo lógico | **Continua** | Os nomes são os do `formatos.schema.json` |
| CT-15 | Cada modelo tem uma versão que vale: a atual | **Continua** | Vale também para fluxo, função e esquema |
| CT-16 | Referência: `{{origem.caminho}}` | **Muda** | `{{recebe.x}}`, `{{etapa.x}}` e `{{empresa.x}}`. Só o fluxo usa `{{de.x}}`, `{{fluxo.x}}`, `{{entrega.lugar.x}}` e `{{aprovada.lugar.x}}`. Saiu o dono do processo |
| CT-17 | Os tipos têm de combinar | **Continua** | Vale também entre processos |
| CT-18 | Duas camadas de conferência | **Continua** | Ganha a conferência do fluxo: o resultado existe, quem recebe tem tudo, todo lugar tem como começar |
| CT-19 | Um efeito é uma operação do catálogo | **Continua** | Os efeitos gravam em qualquer tabela de esquema |
| CT-20 | A cópia congelada é a sequência da versão aplicada, mais a versão de cada tarefa que estava atual na aplicação | **Continua** | O fluxo também é congelado |
| CT-21 | Cada efeito diz quando roda | **Continua** | O que mexe em dinheiro ou em dado sensível só roda depois do ponto |
| CT-22 | Os JSON não levam `schema_version` | **Muda** | O pacote diz a versão do core que ele pede |
| CT-23 | Catálogo de testes do ponto | **Continua** | — |
| CT-24 | Cada fonte declara os caminhos que resolve | **Muda** | A fonte virou função, com os parâmetros guardados na etapa |
| CT-25 | Um ajuste tem um alvo só | **Continua** | — |
| CT-26 | O acompanhamento dos testes é uma lista por hook | **Continua** | — |
| CT-27 | Contexto, modelo e tentativas por tarefa | **Continua** | — |
| CT-28 | Processos ligados | **Muda** | Os processos ligados saíram do processo e viraram as ligações do fluxo |
| CT-29 | Preparo do ponto | **Continua** | — |
| CT-30 | Ferramenta, modelo e consumo da execução | **Continua** | — |
| CT-31 | Cinco avisos novos do canal | **Continua** | Entraram os avisos de fluxo, de conexão com problema e de pedido que espera você |
| CT-32 | Uma operação é uma função do núcleo, e o catálogo é um só | **Continua** | O catálogo só tem operações do motor |
| CT-33 | Quem chama e o que o agente pode | **Continua** | São sete portas: entraram o programa do computador e quem é de fora; saiu o portal. A etapa também limita o agente |
| CT-34 | Um efeito não se repete quando a tarefa é refeita | **Continua** | A chave usa o ramo, para um item não se confundir com outro |
| CT-35 | Chave de repetição nas chamadas que gravam | **Continua** | — |
| CT-36 | Erros com código, mensagem em português e o que ajuda a resolver | **Continua** | São 14 códigos. Novos: `esquema_desligado` e `precisa_confirmar` |
| CT-37 | Operações de cadastro montadas do esquema da tabela | **Muda** | No lugar das 118 operações, uma para cada tabela, ficaram três que servem para qualquer tabela (CT-47) |
| CT-38 | Toda operação devolve uma de três respostas | **Continua** | — |
| CT-39 | As dicas do MCP saem do catálogo | **Continua** | — |
| CT-40 | A API sai do catálogo | **Continua** | A API não muda quando a empresa instala um esquema |
| CT-41 | As ferramentas do MCP saem do catálogo | **Continua** | O agente vê a mesma lista de ferramentas em qualquer empresa. O que muda é o que a etapa libera |
| CT-42 | O canal é um servidor MCP local de mão única | **Muda** | O canal continua de mão única. Baixar e enviar arquivos é do programa do computador, que tem as rotas dele |
| CT-43 | O JSON Schema publicado é mais fraco que o contrato | **Continua** | — |
| CT-44 | Dois caminhos para acordar o agente, como conectores | **Muda** | Os dois caminhos continuam. Entrou a lista de substitutos para quando acaba o limite de uso |
| CT-45 | Nada sob medida no núcleo, nos contratos | **Continua** | Levada até o fim: nenhuma operação do motor cita um negócio |

**Novas:**

| Nº | Decisão | Por quê |
|---|---|---|
| CT-46 | Quem muda o quê fica escrito na tabela, em `quem_muda` | O motor não sabe o que é dinheiro ou contrato. A tabela sabe |
| CT-47 | O contrato de uma tabela da empresa é montado na hora, da definição instalada. O mesmo código serve à tela, à API, ao agente e aos efeitos | Um esquema novo não pode pedir código novo |
| CT-48 | As regras que envolvem mais de um registro são ações do esquema, chamadas por `executar_acao`. Um esquema da empresa não traz ação em código: usa processo e função | Mantém as regras de negócio fora do motor sem abrir caminho para contorná-las |

## 10. A prova

```bash
cd contratos && npm ci
python3 exportar_casos.py     # roda o motor de prova e guarda o que ele gravou
npx tsc --noEmit              # confere os tipos
node validar.ts               # a prova
node gerar_portas.ts          # refaz a pasta portas/ e as tabelas deste documento
```

Precisa de Node 22.18 ou mais novo, e de Python com `jsonschema`.

**As 30 conferências passaram.** As principais:

- 1.907 registros gravados pelo motor passam nos contratos;
- 5.186 processos e fluxos, certos e estragados de propósito: o contrato nunca aceita o que o motor recusa, e nos que os dois leem a resposta é a mesma, com a mesma frase;
- os 29 esquemas, as 60 funções e os 18 pacotes passam no formato;
- o agente é barrado em tudo o que é só seu, mesmo com a autonomia configurada ao contrário;
- com mais 18 esquemas instalados, a lista de ferramentas do agente é a mesma;
- as 67 operações com nome da 1.73 têm um lugar que existe.

**Ainda não provado:** o contrato rodando dentro da API, com login e banco de verdade. Isso é da fase 3 em diante.
