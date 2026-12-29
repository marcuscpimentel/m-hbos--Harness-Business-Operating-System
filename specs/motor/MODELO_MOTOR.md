# Tabelas do motor

São 52 tabelas e 758 colunas. Gerado por `gerar_motor.py` a partir de `modelo_motor.py`; não editar à mão.

O motor não tem nenhuma tabela de negócio. Clientes, vendas e o resto são esquemas, instalados no mesmo banco (`definicao_tabela`). Quando o motor precisa apontar para um deles, guarda o nome da tabela e o registro.

## Fundação

### `ator`

Quem faz alguma coisa no sistema: uma pessoa, o agente, o próprio sistema ou alguém de fora.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `tipo` | um de: `pessoa`, `agente`, `sistema`, `externo` | Quem é: você ou alguém da equipe, o agente de IA, o próprio sistema ou alguém de fora |
| `nome` | texto | Nome exibido |
| `email` | texto · opcional | E-mail (pessoa e externo) |
| `ativo` | booleano | Desativado, não acessa mais nada |
| `representa_entidade` | entidade · opcional | Só no externo: a tabela de quem ele representa |
| `representa_id` | id · opcional | Só no externo: o registro |

- **Regra:** externo diz quem representa, e só ele.
- **Regra:** representa tem tabela e registro juntos.

- **Não repete:** representa_entidade, representa_id: um acesso por registro representado.
- **Não repete:** email: o e-mail identifica a pessoa.

### `credencial_acesso`

Cada chave que dá acesso à API: a do agente, a do programa do computador, o login de alguém de fora e o link de um registro.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `ator_id` | → `ator` · opcional | Dono da credencial; vazio no link de registro |
| `tipo` | um de: `token_mcp`, `token_programa`, `login_externo`, `link_registro` | Para que serve; programa = o que roda no seu computador |
| `segredo_hash` | hash | Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez |
| `escopo` | json `EscopoCredencial` · opcional | O que a credencial pode fazer |
| `alvo_entidade` | entidade · opcional | No link de registro: a tabela |
| `alvo_id` | id · opcional | No link de registro: qual |
| `validade` | data_hora · opcional | Depois disso, não vale mais |
| `revogada_em` | data_hora · opcional | Revogada à mão |
| `ultimo_uso_em` | data_hora · opcional | Último uso |

- **Regra:** link de registro aponta para um registro.
- **Regra:** os outros tipos têm dono.

- **Não repete:** segredo_hash: um segredo identifica uma credencial.

### `evento_historico`

O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois. Gravado junto com a mudança, no mesmo lote.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `momento` | data_hora | Quando a mudança aconteceu |
| `ator_id` | → `ator` | Quem fez |
| `origem` | lista `OrigemAcao` | Por onde entrou |
| `entidade` | entidade | Em que tabela |
| `entidade_id` | id | Em que registro |
| `acao` | um de: `criar`, `alterar`, `excluir` | O que aconteceu |
| `antes` | json `Registro` · opcional | O registro antes (vazio na criação) |
| `depois` | json `Registro` · opcional | O registro depois (vazio na exclusão) |
| `diferenca` | json `Diferenca` · opcional | Só o que mudou |
| `sugestao_id` | → `sugestao` · opcional | A sugestão que originou a mudança |
| `execucao_id` | → `execucao` · opcional | A execução de etapa que a fez |
| `correlacao` | texto · opcional | Agrupa os eventos de uma mesma operação (um lote) |

### `evento_sistema`

Um fato que outras partes precisam ouvir: o agente, gatilhos, lembretes. Numerados em ordem: quem ouve lê a partir do número que já viu.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `ordem` | inteiro | Número crescente, sem buracos: o cursor de quem lê |
| `tipo` | catálogo do código `TipoEvento` (sem regra no banco) | Que fato aconteceu |
| `entidade` | entidade | Em que tabela |
| `entidade_id` | id | Em que registro |
| `dados` | json `DadosEvento` · opcional | O mínimo para quem ouve |
- **Não repete:** ordem: o cursor do canal.

### `configuracao`

Cada opção configurável, com valor padrão. As mudanças ficam no histórico.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `grupo` | texto | Grupo da tela de Configurações |
| `chave` | texto | Identificador da opção |
| `valor` | json `ValorConfiguracao` | Valor atual |
| `valor_padrao` | json `ValorConfiguracao` | Valor de fábrica |
| `descricao` | texto_longo · opcional | Para que serve |
- **Não repete:** grupo, chave: uma opção por chave.

### `sugestao`

Um conjunto de mudanças que espera a sua decisão, item a item. Vem do agente, de um processo ou de você, inclusive como JSON preparado por uma IA.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `autor_id` | → `ator` | Quem preparou |
| `origem` | um de: `agente`, `processo`, `usuario` | De onde veio |
| `titulo` | texto | Resumo |
| `estado` | um de: `pendente`, `aprovado`, `parcialmente_aprovado`, `rejeitado` | Situação. Cada item é decidido por si; não existe aprovar tudo |
| `decidida_em` | data_hora · opcional | Quando você decidiu |

- **Regra:** decidida tem data.


### `item_sugestao`

Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `sugestao_id` | → `sugestao` | A sugestão |
| `ordem` | inteiro | Posição |
| `operacao` | json `OperacaoSugerida` | A operação e os dados |
| `estado` | um de: `pendente`, `aprovado`, `editado`, `rejeitado`, `aplicado` | Situação do item |
| `registro_resultante_entidade` | entidade · opcional | Depois de aplicado: em que tabela |
| `registro_resultante_id` | id · opcional | Depois de aplicado: qual registro |
| `decidido_em` | data_hora · opcional | Quando você decidiu |

- **Regra:** aplicado diz o registro.

- **Não repete:** sugestao_id, ordem: ordem dentro da sugestão.

### `regra_lembrete`

Uma regra fixa de aviso, avaliada pelo Cron.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome exibido |
| `tipo` | um de: `antes_do_prazo`, `antes_do_campo_data`, `horario_fixo`, `atraso`, `prazo_em_risco`, `evento`, `sem_atividade`, `pontos_em_aberto` | Como dispara. O campo de data pode ser de qualquer tabela de esquema |
| `parametros` | json `ParametrosLembrete` | Antecedência, horário, a que se aplica |
| `canais` | json `CanaisAviso` · opcional | Só estes canais; vazio = todos os canais ligados |
| `ativa` | booleano | Desligada, não avisa |

### `notificacao`

Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `regra_id` | → `regra_lembrete` | A regra que gerou |
| `entidade` | entidade · opcional | Sobre que tabela; vazio em avisos gerais, como a agenda do dia |
| `entidade_id` | id · opcional | Sobre que registro |
| `canal` | lista das Configurações `canais_aviso` | Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia |
| `chave_unica` | texto | Regra + registro + ocasião + canal: não repete |
| `resumo` | texto | O texto do aviso |
| `enviada_em` | data_hora · opcional | Quando saiu |
| `situacao_envio` | um de: `pendente`, `enviada`, `falhou` | Resultado do envio |

- **Regra:** enviada tem data.

- **Não repete:** chave_unica: não repetir aviso.

## Biblioteca

### `setor`

Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum. *Vem de `area_interna`.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `ativo` | booleano | Desativado, sai das listas |
- **Não repete:** nome: nomes únicos.

### `skill`

Pasta com SKILL.md no repositório, cadastrada no sistema.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `descricao` | texto_longo · opcional | Para que serve |
| `caminho_repositorio` | texto | Caminho no repositório |
| `conteudo_publicado` | texto_longo · opcional | Cópia do SKILL.md publicado |
| `versao_commit` | texto · opcional | Commit da cópia |
- **Não repete:** nome: nomes únicos.
- **Não repete:** caminho_repositorio: um cadastro por pasta.

### `modelo_etapa`

Uma etapa guardada na biblioteca, para usar em mais de um processo. Opcional: a etapa também pode existir só dentro do processo. *Vem de `modelo_tarefa`.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `situacao` | um de: `ativo`, `arquivado` | Arquivado não aparece para novos processos |
| `versao_atual` | inteiro | A versão que vale para o que é novo |
- **Não repete:** nome: nomes únicos.

### `versao_modelo_etapa`

Uma versão da etapa da biblioteca, guardada sem mudar. *Vem de `versao_modelo_tarefa`.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `numero` | inteiro | Número da versão |
| `publicada_em` | data_hora | Quando foi publicada |
| `nota_mudanca` | texto_longo · opcional | O que mudou |
| `modelo_id` | → `modelo_etapa` | A etapa |
| `definicao` | json `Etapa` | A peça inteira: quem faz, o que recebe, como fazer, modelo de IA, conexões, funções e o que entrega |
- **Não repete:** modelo_id, numero: versões numeradas.

### `modelo_processo`

A identidade de um molde de processo.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `descricao` | texto_longo · opcional | Descrição |
| `situacao` | um de: `ativo`, `arquivado` | Situação |
| `versao_atual` | inteiro | A versão que vale para o que é novo |
| `setor_id` | → `setor` · opcional | O setor a que o processo pertence |
- **Não repete:** nome: nomes únicos.

### `versao_modelo_processo`

Uma versão do processo, guardada sem mudar. O processo em uso fica na versão com que nasceu.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `modelo_id` | → `modelo_processo` | O modelo |
| `numero` | inteiro | Número da versão |
| `publicada_em` | data_hora | Quando foi publicada |
| `nota_mudanca` | texto_longo · opcional | O que mudou |
| `definicao` | json `Processo` | A peça inteira: o que recebe, etapas, entrega, resultados e agendamento padrão |
- **Não repete:** modelo_id, numero: versões numeradas.

### `versao_processo_sequencia`

Cópia de consulta das etapas de cada versão, uma linha por etapa ou ponto. Serve para saber que processos usam uma etapa da biblioteca.

| Coluna | Tipo | O que é |
|---|---|---|
| `versao_modelo_processo_id` | → `versao_modelo_processo` | A versão do processo |
| `ordem` | inteiro | Posição |
| `tipo` | um de: `etapa`, `ponto` | Etapa ou ponto de ancoragem |
| `apelido` | texto | O nome curto dentro do processo |
| `modelo_etapa_id` | → `modelo_etapa` · opcional | Quando a etapa vem da biblioteca |

- **Regra:** ponto não vem da biblioteca de etapas.

- **Não repete:** versao_modelo_processo_id, ordem: chave da ligação.
- **Não repete:** versao_modelo_processo_id, apelido: apelidos únicos na versão.

### `bloco`

O mapa que liga processos. O conteúdo fica nas versões. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `descricao` | texto_longo · opcional | Para que serve |
| `setor_id` | → `setor` · opcional | Setor |
| `situacao` | um de: `ativo`, `arquivado` | Arquivado não começa mais |
| `versao_atual` | inteiro | A versão que vale para o que é novo |
- **Não repete:** nome: nomes únicos.

### `versao_bloco`

Uma versão do bloco, guardada sem mudar. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `bloco_id` | → `bloco` | O bloco |
| `numero` | inteiro | Número da versão |
| `definicao` | json `Bloco` | A peça inteira: o que recebe, como começa, processos, ligações e informação compartilhada |
| `publicada_em` | data_hora | Quando foi publicada |
| `nota_mudanca` | texto_longo · opcional | O que mudou |
- **Não repete:** bloco_id, numero: versões numeradas.

### `funcao`

Um trabalho pronto que a etapa chama com parâmetros. Pode ser consulta, código, serviço ou IA. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `faz` | texto_longo | O que faz |
| `situacao` | um de: `ativo`, `arquivado` | Situação |
| `versao_atual` | inteiro · opcional | A versão aprovada que vale; vazio enquanto nenhuma foi aprovada |
- **Não repete:** nome: nomes únicos.

### `versao_funcao`

Uma versão da função, com o resultado dos testes. Só a aprovada pode ser usada. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `funcao_id` | → `funcao` | A função |
| `numero` | inteiro | Número da versão |
| `definicao` | json `Funcao` | A peça inteira: o que recebe, o que entrega, o que precisa e o que há por dentro |
| `estado` | um de: `rascunho`, `testada`, `aprovada`, `a_conferir` | A conferir = uma tabela que ela usa mudou |
| `teste` | json `TesteFuncao` · opcional | O resultado do último teste e quantos tokens a resposta ocupa |
| `testada_em` | data_hora · opcional | Quando foi testada |
| `aprovada_em` | data_hora · opcional | Quando você aprovou |

- **Regra:** aprovada foi testada antes.

- **Não repete:** funcao_id, numero: versões numeradas.

### `uso_peca`

Que peça usa que peça. É o que responde: se eu desligar este esquema ou esta conexão, o que para? *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `dona_entidade` | um de: `versao_modelo_etapa`, `versao_modelo_processo`, `versao_bloco`, `versao_funcao` | A peça que usa |
| `dona_id` | id | A versão dela |
| `onde` | texto | Em que etapa ou lugar do bloco |
| `peca` | um de: `etapa`, `processo`, `funcao`, `tabela`, `conexao`, `skill` | O que é usado |
| `peca_nome` | texto | O nome do que é usado |
| `acao` | texto | A ação liberada, na tabela e na conexão |
| `opcional` | booleano | Segue sem ela se não estiver disponível |
- **Não repete:** dona_entidade, dona_id, onde, peca, peca_nome, acao: não repete.
- **O núcleo confere:** Gravada pelo núcleo ao publicar uma versão; nunca à mão.

## Conexões e esquemas

### `conexao`

Um acesso da empresa a um serviço de fora, ou a um agente de IA. A senha fica no cofre; aqui, só o nome dela. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `tipo` | um de: `arquivos`, `rag`, `mcp`, `api`, `modelo`, `aviso` | O que é. As tabelas da empresa não precisam de cadastro aqui |
| `servico` | texto | O serviço |
| `nome_segredo` | texto · opcional | O nome da senha no cofre; nunca a senha |
| `ligada` | booleano | Desligada, ninguém usa |
| `estado` | um de: `nao_testada`, `funcionando`, `com_problema` | O resultado do último teste |
| `testada_em` | data_hora · opcional | Quando foi testada |
| `problema` | texto_longo · opcional | O que deu errado |
| `se_cair` | um de: `esperar`, `trocar`, `passar_para_pessoa` | O que fazer quando não responde |
| `reserva_id` | → `conexao` · opcional | A conexão que entra no lugar |
| `sem_limite_ate` | data_hora · opcional | Só no agente: acabou o limite de uso, e volta nesta hora |

- **Regra:** trocar diz por qual.
- **Regra:** problema tem motivo.
- **Regra:** a reserva é outra.

- **Não repete:** nome: nomes únicos.

### `acao_conexao`

O que cada conexão sabe fazer. Uma ação nova começa bloqueada. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `conexao_id` | → `conexao` | A conexão |
| `nome` | texto | A ação |
| `efeito` | um de: `le`, `altera`, `sensivel` | Só lê, muda algo ou é sensível |
| `liberada` | booleano | Só depois de você liberar |
| `aceita_repeticao` | booleano | O serviço reconhece um pedido repetido; se não, o sistema não repete sozinho |
| `definicao` | json `AcaoConexao` · opcional | Na API: endereço, o que envia e o que volta |
- **Não repete:** conexao_id, nome: uma linha por ação.

### `chamada`

Cada pedido a um serviço de fora que muda algo, é sensível ou foi barrado. As leituras ficam só contadas na execução. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `execucao_id` | → `execucao` · opcional | A execução que pediu |
| `etapa_id` | → `etapa` | A etapa |
| `acao_id` | → `acao_conexao` · opcional | A ação; vazia quando ela nem existe no cadastro |
| `pedido` | texto | A conexão e a ação, como foram pedidas |
| `chave_repeticao` | texto | Identifica o pedido: o mesmo nunca é feito duas vezes |
| `estado` | um de: `barrada`, `esperando_voce`, `enviada`, `feita`, `falhou`, `incerta` | Incerta = saiu, mas a resposta não voltou |
| `motivo` | texto_longo · opcional | Por que foi barrada ou falhou |
| `resposta` | json `Registro` · opcional | O que o serviço respondeu |
| `autorizada_por_id` | → `ator` · opcional | Quem autorizou, na sensível |

- **Regra:** barrada, falha e incerta têm motivo.

- **Não repete:** chave_repeticao: nunca faz o mesmo pedido duas vezes.
- **O núcleo confere:** Incerta com ação que não aceita repetição nunca é refeita sozinha: vira pendência para você.

### `esquema_instalado`

Os esquemas que existem nesta empresa e se estão ligados. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | Nome |
| `categoria` | um de: `essencial`, `livre` | Vem com o sistema, ou a empresa escolheu |
| `versao` | inteiro | Versão instalada |
| `ligado` | booleano | O botão. Desligar não apaga |
| `depende` | json `ListaApelidos` · opcional | Esquemas que ele precisa |
| `visoes` | json `ListaApelidos` · opcional | Lista, ficha, quadro, calendário, galeria |
- **Não repete:** nome: nomes únicos.
- **O núcleo confere:** Essencial nunca depende de livre.
- **O núcleo confere:** Antes de desligar, mostra os processos e blocos que param, pela tabela uso_peca.

### `definicao_tabela`

Cada tabela criada por um esquema. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `esquema_id` | → `esquema_instalado` | O esquema |
| `nome` | texto | O nome no banco |
| `rotulo` | texto | O nome na tela |
| `regras` | json `RegrasTabela` · opcional | Regras e o que não pode repetir; a travada não pode ser tirada |
- **Não repete:** nome: nomes únicos.
- **O núcleo confere:** O nome nunca é igual ao de uma tabela do motor, e nunca começa com mh_: esse começo fica para as tabelas que o motor ganhar no futuro.

### `definicao_campo`

Cada campo de cada tabela de esquema. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `tabela_id` | → `definicao_tabela` | A tabela |
| `nome` | texto | O nome no banco |
| `rotulo` | texto | O nome na tela |
| `tipo` | um de: `texto`, `texto_longo`, `inteiro`, `decimal`, `dinheiro`, `sim_nao`, `data`, `data_hora`, `opcao`, `lista`, `link`, `arquivo`, `referencia`, `registro`, `json` | Tipo |
| `opcoes` | json `OpcoesCampo` · opcional | As opções |
| `lista` | texto · opcional | Na lista: de onde vêm os valores |
| `ajuda` | texto · opcional | A explicação que aparece na tela |
| `aponta_para` | texto · opcional | Na referência: a tabela |
| `obrigatorio` | booleano | Obrigatório |
| `sigiloso` | booleano | Não vai para o agente nem para consulta |
| `escondido` | booleano | Tirado da tela; o dado continua guardado |
| `so_se_existir` | booleano | O campo só nasce quando a tabela que ele aponta existir |
| `criado` | booleano | Falso enquanto espera essa tabela |
| `ordem` | inteiro | Posição |

- **Regra:** opção tem as opções.
- **Regra:** referência diz a tabela.

- **Não repete:** tabela_id, nome: um campo por nome.

### `peca_instalada`

De que pacote veio cada peça e em que versão. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `pacote` | texto | O pacote |
| `pacote_versao` | texto | A versão dele |
| `peca` | um de: `etapa`, `processo`, `bloco`, `funcao`, `conexao`, `esquema` | Tipo da peça |
| `peca_nome` | texto | Nome |
| `versao` | inteiro | Versão instalada |
| `original` | json `PecaPacote` | Como a peça veio. Comparar com a de hoje mostra o que a empresa mudou |
| `pendente` | json `EscolhasPacote` · opcional | O que uma atualização mudou no mesmo lugar que a empresa; espera a escolha |
- **Não repete:** peca, peca_nome: uma origem por peça.

## Execução

### `bloco_aplicado`

Um bloco em uso, com tudo o que recebeu. O mapa e a versão de cada processo ficam congelados. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `versao_bloco_id` | → `versao_bloco` | A versão exata |
| `congelado` | json `BlocoCongelado` | O mapa e a versão de cada processo na hora em que começou |
| `recebe` | json `ValoresParametros` · opcional | O que recebeu |
| `assunto_entidade` | entidade · opcional | Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa |
| `assunto_id` | id · opcional | Sobre que registro é o trabalho |
| `estado` | um de: `em_andamento`, `concluido`, `dispensado` | Situação |
| `motivo_dispensa` | texto_longo · opcional | Por que foi dispensado |
| `parado_desde` | data_hora · opcional | Nada anda e nada espera uma pessoa: precisa de você |
| `origem` | um de: `manual`, `rotina`, `gatilho`, `efeito_de_etapa`, `sugestao`, `bloco`, `centralizador` | Como nasceu; centralizador = o centralizador do assunto começou, por um item |
| `gatilho_id` | → `gatilho_evento` · opcional | O gatilho |
| `evento_origem_id` | → `evento_sistema` · opcional | O evento que disparou |
| `concluido_em` | data_hora · opcional | Quando terminou |
| `item_id` | → `mh_item` · opcional | O item do centralizador que o começou |

- **Regra:** dispensado tem motivo.
- **Regra:** concluído tem data.
- **Regra:** assunto com tabela e registro juntos.
- **Regra:** gatilho diz qual evento.
- **Regra:** o centralizador diz o item.

- **Não repete:** gatilho_id, evento_origem_id: o mesmo evento nunca começa o mesmo bloco duas vezes.
- **Não repete:** item_id: um item começa um bloco só.

### `processo_aplicado`

A cópia de uma versão de um processo, em uso. Pode rodar sozinha ou dentro de um bloco, e nem sempre é sobre um registro da empresa.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `versao_modelo_id` | → `versao_modelo_processo` | A versão exata |
| `congelado` | json `Processo` | Cópia congelada do processo |
| `setor_id` | → `setor` · opcional | Setor |
| `recebe` | json `ValoresParametros` · opcional | O que recebeu |
| `estado` | um de: `planejado`, `em_andamento`, `concluido`, `dispensado` | Situação |
| `motivo_dispensa` | texto_longo · opcional | Por que foi dispensado |
| `ancora` | um de: `inicio`, `entrega`, `nenhuma` | Âncora |
| `origem_ancora` | um de: `manual`, `evento`, `recorrencia`, `registro`, `bloco` · opcional | De onde vem a data; bloco = de outro processo, mais a folga |
| `direcao` | um de: `para_frente`, `para_tras` · opcional | Para a frente ou para trás |
| `tipo_prazo` | um de: `rigido`, `flexivel` | Ordena a fila e os atrasos |
| `data_ancora` | data · opcional | A data de referência |
| `inicio` | data · opcional | Início |
| `prazo_final` | data · opcional | Prazo final |
| `prioridade` | inteiro · opcional | Prioridade no backlog |
| `data_meta` | data · opcional | Data-meta opcional no backlog |
| `origem` | um de: `manual`, `rotina`, `gatilho`, `efeito_de_etapa`, `sugestao`, `bloco` | Como nasceu |
| `gatilho_id` | → `gatilho_evento` · opcional | O gatilho |
| `evento_origem_id` | → `evento_sistema` · opcional | O evento que disparou |
| `etapa_origem_id` | → `etapa` · opcional | A etapa cujo efeito o criou |
| `registro_origem_entidade` | entidade · opcional | O registro que o ancora: tabela |
| `registro_origem_id` | id · opcional | O registro que o ancora |
| `assunto_entidade` | entidade · opcional | Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa |
| `assunto_id` | id · opcional | Sobre que registro é o trabalho |
| `bloco_aplicado_id` | → `bloco_aplicado` · opcional | O bloco, quando faz parte de um |
| `lugar` | texto · opcional | O lugar dele no bloco |
| `ramo` | texto · opcional | Que item da lista ele cuida: 0 é o tronco; 0.3 é o terceiro item |
| `resultado` | texto · opcional | Como terminou, entre os resultados do processo |
| `iniciado_em` | data_hora · opcional | Quando começou de verdade |
| `concluido_em` | data_hora · opcional | Quando terminou de verdade |

- **Regra:** dispensado tem motivo.
- **Regra:** bloco, lugar e ramo vêm juntos.
- **Regra:** origem bloco é de quem está num bloco.
- **Regra:** concluído tem resultado e data.
- **Regra:** sem âncora não tem direção; com âncora tem.
- **Regra:** gatilho diz qual evento.
- **Regra:** efeito de etapa diz qual etapa.
- **Regra:** assunto com tabela e registro juntos.

- **Não repete:** gatilho_id, evento_origem_id: o mesmo evento nunca aplica o mesmo gatilho duas vezes.
- **O núcleo confere:** Tipo de prazo sem informação: o do processo; sem nada lá, flexível.

### `ligacao_aplicada`

Cada ligação do bloco que já foi acionada. É o que garante que um processo nunca começa duas vezes pela mesma ligação. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `bloco_aplicado_id` | → `bloco_aplicado` | O bloco |
| `ligacao` | texto | Qual ligação do mapa |
| `de_processo_id` | → `processo_aplicado` | O processo que acionou |
| `para_lugar` | texto | Para onde vai |
| `ramo` | texto | O ramo de quem vai receber |
| `item` | inteiro | A posição na lista; 0 quando não é lista |
| `estado` | um de: `esperando_data`, `esperando_outros`, `cumprida`, `descartada` | Situação |
| `comeca_em` | data · opcional | Quando a folga termina |
| `passa` | json `ValoresParametros` · opcional | O que vai para o próximo |
| `processo_criado_id` | → `processo_aplicado` · opcional | O processo que ela começou |
| `motivo` | texto_longo · opcional | Por que foi descartada |

- **Regra:** cumprida ou descartada com motivo.

- **Não repete:** de_processo_id, ligacao, item: a mesma ligação nunca aciona duas vezes.
- **Não repete:** bloco_aplicado_id, ramo: cada item de cada lista tem um ramo só seu.

### `etapa`

Uma etapa em uso, dentro de um processo ou avulsa. *Vem de `tarefa`.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` · opcional | O processo; vazio na avulsa |
| `registro_origem_entidade` | entidade · opcional | De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação) |
| `registro_origem_id` | id · opcional | De onde veio a avulsa |
| `setor_id` | → `setor` · opcional | Setor, na avulsa |
| `versao_modelo_id` | → `versao_modelo_etapa` · opcional | Na avulsa: a etapa da biblioteca |
| `apelido` | texto · opcional | O nome curto no processo |
| `posicao` | inteiro · opcional | No processo: a ordem |
| `estado` | um de: `bloqueada`, `pronta`, `esperando`, `em_andamento`, `concluida`, `dispensada` | Situação |
| `prazo` | data · opcional | Prazo |
| `inicio_previsto` | data · opcional | Quando precisa começar |
| `prioridade` | inteiro · opcional | Prioridade |
| `responsavel_id` | → `ator` · opcional | A pessoa responsável |
| `estimativa` | inteiro · opcional | Minutos |
| `recebido` | json `ValoresEntradas` · opcional | O que recebeu, já com os valores |
| `entregue` | json `ValoresSaidas` · opcional | O que entregou |
| `reservada_por_id` | → `ator` · opcional | Quem reservou (fila do agente) |
| `reservada_ate` | data_hora · opcional | Até quando vale a reserva |
| `usa_skills` | booleano | Usa as Skills |
| `contexto` | json `ContextoTarefa` · opcional | Conversa nova ou continuação, e o que incluir |
| `motivo_falha` | texto_longo · opcional | A última falha |
| `motivo_reabertura` | texto_longo · opcional | Quando um teste do ponto a devolveu |
| `motivo_dispensa` | texto_longo · opcional | Por que foi dispensada |
| `nome` | texto | O nome na tela |
| `quem` | um de: `pessoa`, `agente`, `funcao` | Quem faz |
| `assunto_entidade` | entidade · opcional | Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa |
| `assunto_id` | id · opcional | Sobre que registro é o trabalho |
| `modelos` | json `ModelosEtapa` · opcional | Só no agente: a lista de agentes e modelos, e o que fazer quando acaba o limite |
| `espera_por` | um de: `entrada`, `conexao`, `esquema_desligado`, `limite_de_uso`, `computador`, `autorizacao`, `bloco`, `data`, `context` · opcional | O que falta para andar; data = a etapa começa dias depois da anterior; context = falta uma parte do context do assunto |
| `espera_detalhe` | texto_longo · opcional | Explicação para você |
| `espera_ate` | data_hora · opcional | Quando tentar de novo sozinho |
| `tentativas` | inteiro | Quantas vezes o agente pode tentar |
| `tentativas_usadas` | inteiro | Quantas falhas já houve |
| `rodada` | inteiro | Sobe quando você manda refazer |
| `concluida_em` | data_hora · opcional | Quando terminou |

- **Regra:** dentro de um processo tem apelido e posição.
- **Regra:** avulsa vem da biblioteca.
- **Regra:** reserva tem quem e até quando.
- **Regra:** dispensada tem motivo.
- **Regra:** esperando diz o que falta, e só ela.
- **Regra:** só o agente tem modelos.
- **Regra:** tentativas não negativas.
- **Regra:** concluída entregou e tem data.
- **Regra:** assunto com tabela e registro juntos.
- **Regra:** origem com tabela e registro juntos.

- **Não repete:** processo_id, apelido: apelidos únicos no processo.
- **O núcleo confere:** Etapa do agente em andamento está sempre reservada.
- **O núcleo confere:** Falha do agente: soma 1 em tentativas_usadas; enquanto for menor que tentativas, volta para a fila; depois, passa para a pessoa.
- **O núcleo confere:** Refazer só enquanto o processo não terminou.

### `ponto_ancoragem`

O ponto de controle em uso, que trava o trecho seguinte.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` | O processo |
| `nome` | texto | Copiado do processo |
| `apelido` | texto | O nome curto no processo |
| `posicao` | inteiro | A ordem no processo |
| `estado` | um de: `inativo`, `aguardando_validacao`, `aprovado`, `reprovado`, `liberado_forcado`, `parado` | Situação |
| `foco` | json `ListaApelidos` · opcional | Etapas críticas do trecho |
| `prazo_validacao` | data · opcional | Prazo para você validar |
| `tentativas` | inteiro | Só as suas reprovações |
| `motivo_reprovacao` | texto_longo · opcional | Última reprovação |
| `acompanhamento_testes` | json `AcompanhamentoTestes` · opcional | Por hook; vazio se o ponto não tem testes |
| `preparo` | json `PreparoPonto` · opcional | O que o agente juntou para você decidir |
| `preparado_em` | data_hora · opcional | Quando o preparo foi gravado |
| `liberado_por_id` | → `ator` · opcional | Você ou, num ponto com testes configurados, o sistema |
| `liberado_em` | data_hora · opcional | Quando foi liberado |
| `recebido` | json `ValoresEntradas` · opcional | O que mostra para você decidir |
| `entregue` | json `ValoresSaidas` · opcional | O que você decidiu e registrou |

- **Regra:** liberado diz quem e quando.
- **Regra:** tentativas não negativas.
- **Regra:** preparo tem a data.

- **Não repete:** processo_id, apelido: apelidos únicos no processo.
- **O núcleo confere:** Só uma pessoa libera, ou o sistema num ponto sem itens manuais com testes configurados e aprovados.
- **O núcleo confere:** Cada ponto é decidido por si: não existe aprovar vários de uma vez.

### `item_validacao`

Cada conferência dentro do ponto.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `ponto_id` | → `ponto_ancoragem` | O ponto |
| `texto` | texto_longo | O que conferir |
| `origem` | um de: `usuario`, `externo` | Quem confere |
| `cumprido` | booleano · opcional | Vazio = ainda não decidido |
| `decidido_por_id` | → `ator` · opcional | Quem decidiu |
| `decidido_em` | data_hora · opcional | Quando |
| `comentario` | texto_longo · opcional | Comentário |

- **Regra:** decidido diz quem e quando.


### `resultado_teste`

Cada vez que um hook de um ponto roda.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `ponto_id` | → `ponto_ancoragem` | O ponto |
| `hook` | texto | Nome do hook |
| `tentativa` | inteiro | Número da tentativa |
| `passou` | booleano | Passou |
| `motivo` | texto_longo · opcional | O que falhou |
| `etapas_devolvidas` | json `ListaApelidos` | As etapas que voltaram |

- **Regra:** falha tem motivo.


### `sessao_agente`

Um período de trabalho do agente na fila.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `ator_id` | → `ator` | O agente |
| `ferramenta` | lista das Configurações `ferramentas_ia` | A ferramenta de IA da sessão |
| `acionada_por` | um de: `aviso`, `mensagem`, `botao`, `rotina` | O que acordou a sessão |
| `inicio` | data_hora | Início |
| `fim` | data_hora · opcional | Fim |
| `etapas_feitas` | inteiro | Quantas etapas |
| `motivo_parada` | texto · opcional | Por que parou |

### `execucao`

Cada vez que alguém trabalha numa etapa: você, o agente ou uma função.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `etapa_id` | → `etapa` | A etapa |
| `ator_id` | → `ator` | Quem executou |
| `sessao_id` | → `sessao_agente` · opcional | A sessão do agente |
| `inicio` | data_hora | Início |
| `fim` | data_hora · opcional | Fim |
| `resultado` | um de: `entregue`, `falhou`, `interrompida` · opcional | Vazio enquanto em curso |
| `recebido` | json `ValoresEntradas` · opcional | O que recebeu |
| `entregue` | json `ValoresSaidas` · opcional | O que entregou |
| `ferramenta` | lista das Configurações `ferramentas_ia` · opcional | Só quando foi o agente: a ferramenta de IA |
| `modelo` | texto · opcional | O modelo usado |
| `consumo` | json `ConsumoExecucao` · opcional | O que a ferramenta informou de uso |
| `ferramenta_e_prompt` | json `FerramentaPrompt` · opcional | Ferramenta do passo e prompt usados |
| `motivo_falha` | texto_longo · opcional | Por que falhou |
| `rodada` | inteiro | A rodada da etapa |
| `no_lugar_de` | texto · opcional | O agente ou modelo que devia ter feito, quando houve troca |
| `motivo_troca` | texto · opcional | Por que trocou |
| `chamadas` | json `ResumoChamadas` · opcional | Funções chamadas e arquivos lidos, contados |

- **Regra:** terminada tem fim.
- **Regra:** execução numa sessão do agente diz a ferramenta.
- **Regra:** falha tem motivo.
- **Regra:** troca tem motivo.


### `ajuste`

Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` · opcional | O processo… |
| `operacao` | um de: `adicionar`, `remover`, `alterar_prazo`, `alterar_tipo_prazo`, `alterar_quem`, `alterar_modelo`, `desativar_skills`, `liberar_ponto`, `alterar_testes`, `alterar_contexto`, `alterar_tentativas`, `alterar_parametro`, `seguir_ligacao`, `descartar_ligacao` | O que muda |
| `alvo` | texto | O apelido da etapa ou do ponto, a ligação, ou o próprio processo |
| `valor` | json `ValorAjuste` · opcional | O novo valor |
| `justificativa` | texto_longo | Por quê |
| `por_onde` | um de: `editor`, `texto`, `json`, `sugestao` | Como entrou |
| `bloco_aplicado_id` | → `bloco_aplicado` · opcional | …ou o bloco |

- **Regra:** um processo ou um bloco.


### `entrega`

Cada versão de uma peça. Uma peça com 8 imagens é uma versão só. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `processo_id` | → `processo_aplicado` | O processo que a produziu |
| `bloco_aplicado_id` | → `bloco_aplicado` · opcional | O bloco |
| `ramo` | texto · opcional | O item do bloco |
| `peca` | texto | A peça dentro do bloco: o lugar onde ela nasceu |
| `versao` | inteiro | 1, 2, 3… |
| `itens` | json `ValoresSaidas` | Tudo o que a peça tem. O que não mudou vem da versão anterior |
| `situacao` | um de: `pronta`, `aprovada`, `mudanca_pedida`, `substituida` | Situação |
| `anterior_id` | → `entrega` · opcional | A versão anterior |
| `veio_de` | json `OrigemEntrega` · opcional | Modelo, foto, tema |
| `decidida_por_processo_id` | → `processo_aplicado` · opcional | O processo que aprovou ou pediu mudança |

- **Regra:** a primeira não tem anterior; as outras têm.
- **Regra:** decidida diz por qual processo.
- **Regra:** versão começa em 1.

- **Não repete:** processo_id: um processo produz uma versão.
- **Não repete:** bloco_aplicado_id, ramo, peca, versao: versões em ordem, sem repetir.
- **O núcleo confere:** Publicar uma peça aprovada confere a marca de cada arquivo antes.

### `arquivo`

Um arquivo que mora no serviço de arquivos. O sistema guarda só o endereço e a marca de conferência. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `conexao_id` | → `conexao` | O serviço |
| `id_externo` | texto | O id lá |
| `nome` | texto | Nome |
| `tipo_conteudo` | texto · opcional | Imagem, PDF, vídeo |
| `tamanho` | inteiro · opcional | Bytes |
| `marca` | texto · opcional | A impressão digital do arquivo: se mudar, o sistema percebe |
| `conferido_em` | data_hora · opcional | Última conferência |
| `etapa_id` | → `etapa` · opcional | A etapa que o enviou |
- **Não repete:** conexao_id, id_externo, marca: um registro por versão do arquivo.

### `informacao_compartilhada`

O que passa de um processo para outro que não é vizinho. Vale só enquanto o bloco anda. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `bloco_aplicado_id` | → `bloco_aplicado` | O bloco |
| `ramo` | texto | O item do bloco: cada um tem o seu valor |
| `chave` | texto | O nome |
| `valor` | json `ValorQualquer` | O valor, ou o endereço dele |
| `gravada_por_id` | → `processo_aplicado` | O processo que gravou |
- **Não repete:** bloco_aplicado_id, ramo, chave: um valor por nome em cada ramo.

### `aprendizado`

Uma correção sua que virou regra, depois que você aprovou. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `texto` | texto_longo | A regra, em uma frase |
| `vale_em` | um de: `etapa`, `processo`, `setor`, `tudo` | Até onde vale |
| `vale_nome` | texto · opcional | Qual etapa, processo ou setor |
| `assunto_entidade` | entidade · opcional | Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa |
| `assunto_id` | id · opcional | Sobre que registro é o trabalho |
| `estado` | um de: `proposto`, `ativo`, `desligado`, `recusado` | Só o ativo vai para o agente |
| `ponto_id` | → `ponto_ancoragem` · opcional | A decisão de onde veio |
| `decidido_em` | data_hora · opcional | Quando você decidiu |

- **Regra:** fora do geral, diz onde vale.
- **Regra:** decidido tem data.
- **Regra:** assunto com tabela e registro juntos.


## Assuntos: context e centralizador

### `mh_parte_context`

Cada parte do context que a empresa define, com o processo dono: só ele grava essa parte, sempre depois de um ponto aprovado. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `nome` | texto | O nome da parte, como os processos leem: {{context.nome}} |
| `descricao` | texto_longo · opcional | O que essa parte guarda |
| `modelo_processo_id` | → `modelo_processo` | O processo dono: o único que grava esta parte |
| `ativa` | booleano | Desligada, ninguém grava nem lê |
- **Não repete:** nome: uma parte por nome.
- **O núcleo confere:** Uma parte só é gravada por uma etapa do processo dono, depois de um ponto aprovado no mesmo processo.

### `mh_context`

O context do assunto, só a versão atual: uma linha por parte. É o que os processos leem. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `chave` | texto | Assunto e parte juntos: a consulta vai direto à linha, pelo índice |
| `assunto_entidade` | entidade · opcional | Sobre que registro: a tabela. Vazio = a própria empresa |
| `assunto_id` | id · opcional | Sobre que registro |
| `parte_id` | → `mh_parte_context` | A parte |
| `conteudo` | json `ValorQualquer` | O que se sabe hoje, inteiro |
| `versao` | inteiro | Sobe a cada gravação; a mesma versão está no registro de alterações |
| `gravado_por_processo_id` | → `processo_aplicado` | O processo dono que gravou por último |

- **Regra:** assunto com tabela e registro juntos.
- **Regra:** versão começa em 1.

- **Não repete:** chave: uma linha por parte de cada assunto.

### `mh_context_registro`

O registro de alterações do context: só cresce. Cada linha traz o texto novo completo da parte, o porquê, de onde veio e quem aprovou. A versão de uma data sai daqui. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `chave` | texto | Assunto e parte, como em mh_context |
| `assunto_entidade` | entidade · opcional | Sobre que registro: a tabela. Vazio = a própria empresa |
| `assunto_id` | id · opcional | Sobre que registro |
| `parte_id` | → `mh_parte_context` | A parte |
| `versao` | inteiro | A versão que nasceu aqui |
| `conteudo` | json `ValorQualquer` | O texto novo completo, e não só a diferença |
| `motivo` | texto_longo | Por que mudou |
| `processo_id` | → `processo_aplicado` | O processo dono que gravou |
| `ponto_id` | → `ponto_ancoragem` | O ponto aprovado que liberou a gravação |
| `aprovado_por_id` | → `ator` | Quem aprovou o ponto |

- **Regra:** assunto com tabela e registro juntos.
- **Regra:** versão começa em 1.

- **Não repete:** chave, versao: cada versão de cada parte uma vez só.
- **O núcleo confere:** Nunca muda e nunca sai. Arquivar fora do banco o que tiver alguns anos fica para quando o tamanho pedir, sem perder a reconstrução.

### `mh_centralizador`

O centralizador de um assunto: um por assunto. Junta os itens de trabalho, os fatos gravados e o fechamento. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `chave` | texto | O assunto: tabela e registro; para a própria empresa, a palavra empresa |
| `assunto_entidade` | entidade · opcional | Sobre que registro: a tabela. Vazio = a própria empresa |
| `assunto_id` | id · opcional | Sobre que registro |
| `nome` | texto | Como aparece no painel |
| `de_fora` | booleano | O trabalho é para alguém de fora da empresa: os itens dele vêm antes dos internos na fila |
| `fechado_em` | data_hora · opcional | Todos os itens terminaram e a conferência de fechamento passou. Um item novo reabre |

- **Regra:** assunto com tabela e registro juntos.

- **Não repete:** chave: um centralizador por assunto.

### `mh_item`

Cada item de trabalho de um assunto: que bloco, em que situação, o que recebeu, o que entregou e os prazos. É a tabela de estado do centralizador e o painel. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `centralizador_id` | → `mh_centralizador` | O centralizador |
| `bloco_id` | → `bloco` | O tipo de bloco que faz o trabalho |
| `chave` | texto | Separa itens do mesmo bloco no mesmo assunto, um por item de lista; vazio no item único |
| `pedido_entidade` | entidade · opcional | O registro que pediu o trabalho, por exemplo um acordo fechado num esquema da empresa: a tabela. Os itens de um mesmo pedido formam o fluxo dele. Vazio = trabalho do assunto, sem pedido |
| `pedido_id` | id · opcional | O registro que pediu o trabalho |
| `periodo` | periodo · opcional | Num serviço que se repete, o período deste item (2027-02). Vazio = o item é feito uma vez só |
| `chave_unica` | texto | Pedido, bloco, período e chave juntos: o mesmo item nunca entra duas vezes no mesmo pedido e no mesmo período |
| `situacao` | um de: `aguardando`, `liberado`, `em_andamento`, `concluido`, `dispensado` | aguardando = falta um fato ou a data; liberado = pode começar; atrasado e em risco são calculados |
| `motivo_dispensa` | texto_longo · opcional | Por que foi dispensado |
| `origem` | um de: `receita`, `bloco`, `pessoa`, `outro_assunto`, `rotina` | Quem pôs o item na lista |
| `receita` | texto · opcional | A receita, quando veio dela |
| `recebe` | json `ValoresParametros` · opcional | O que o item recebeu ao entrar |
| `entregue` | json `ValoresSaidas` · opcional | O que o bloco entregou |
| `prazo_final` | data · opcional | O prazo dado a este item |
| `prazo_calculado` | data · opcional | O prazo que sai de trás para a frente, pela corrente de fatos e pelo tempo estimado de cada bloco |
| `prioridade` | inteiro · opcional | Desempata a fila, depois da folga |
| `item_pai_id` | → `mh_item` · opcional | O item que pediu este, no mesmo assunto ou em outro |
| `devolve` | texto · opcional | O fato que este item grava no item pai quando termina |
| `bloco_aplicado_id` | → `bloco_aplicado` · opcional | O bloco em uso que faz o trabalho |
| `iniciado_em` | data_hora · opcional | Quando o bloco começou |
| `concluido_em` | data_hora · opcional | Quando o bloco terminou |

- **Regra:** dispensado tem motivo.
- **Regra:** em andamento ou concluído tem o bloco.
- **Regra:** concluído tem data.
- **Regra:** receita diz qual.
- **Regra:** devolve só quem tem pai.
- **Regra:** pedido com tabela e registro juntos.

- **Não repete:** chave_unica: o mesmo item nunca entra duas vezes no mesmo pedido e período: a preparação que serve a dois serviços é feita uma vez.
- **O núcleo confere:** A situação só muda pelo centralizador, por você (acrescentar ou dispensar) ou pelo bloco que termina.
- **O núcleo confere:** Começa primeiro o que tem menos folga; o que é de fora vem antes do interno.

### `mh_fato`

Cada fato do assunto (a marca, nas conversas): o que um bloco gravou ao terminar, como identidade aprovada. As regras precisa de e começa quando leem os fatos. Valem para todos os pedidos do assunto; com item, o fato vale só para aquele item. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `chave` | texto | Assunto, item, período e nome: o mesmo fato uma vez só |
| `centralizador_id` | → `mh_centralizador` | O centralizador |
| `item_id` | → `mh_item` · opcional | Só para este item; vazio = vale para o assunto inteiro |
| `periodo` | periodo · opcional | Gravada por um item de um período: vale só para aquele período. Vazio = vale sempre |
| `nome` | texto | O nome do fato, como os blocos declaram |
| `valor` | json `ValorQualquer` · opcional | O que veio junto, como o que o bloco entregou |
| `gravado_por_item_id` | → `mh_item` · opcional | O item que gravou |
- **Não repete:** chave: o mesmo fato uma vez só.

### `mh_receita`

A receita de cada serviço: uma linha por bloco. Ao aplicar a receita num pedido, o motor grava os itens que ainda faltam; o bloco cujo fato o assunto já tem fica como já atendido, a não ser que o pedido peça para refazer. Num serviço que se repete, os blocos por período nascem de novo a cada período. Serviço novo é receita nova. *Nova.*

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `receita` | texto | O nome da receita |
| `bloco_id` | → `bloco` | Um bloco que a receita pede |
| `por_periodo` | booleano | Falso: o bloco é feito uma vez no pedido. Verdadeiro: um a cada período, enquanto a rotina do pedido estiver ligada |
| `prazo` | json `PrazoDoPeriodo` · opcional | Só no bloco por período: o prazo de cada item, contado do período, como o último dia do mês para as métricas |
| `ativa` | booleano | Desligada, a linha não grava item |
- **Não repete:** receita, bloco_id: cada bloco uma vez em cada receita.

## Automação

### `gatilho_evento`

A regra: quando acontecer tal coisa, comece tal processo ou bloco.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `tipo_evento` | catálogo do código `TipoEvento` (sem regra no banco) | O evento ouvido |
| `filtro` | json `FiltroGatilho` · opcional | Condições |
| `modelo_processo_id` | → `modelo_processo` · opcional | Começa um processo… |
| `preenchimento` | json `PreenchimentoGatilho` | De onde vem cada coisa que ele recebe |
| `ativo` | booleano | Desligado, não dispara |
| `bloco_id` | → `bloco` · opcional | …ou um bloco |

- **Regra:** um processo ou um bloco.


### `rotina`

O trabalho que se repete.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `modelo_processo_id` | → `modelo_processo` · opcional | Um processo… |
| `modelo_etapa_id` | → `modelo_etapa` · opcional | …uma etapa avulsa… |
| `setor_id` | → `setor` · opcional | Setor |
| `recebe` | json `ValoresParametros` · opcional | O que cada vez recebe |
| `recorrencia` | json `RegraRecorrencia` | A regra |
| `inicio` | data | Início |
| `fim` | data · opcional | Fim |
| `ativa` | booleano | Desligada, não gera |
| `bloco_id` | → `bloco` · opcional | …ou um bloco |
| `assunto_entidade` | entidade · opcional | Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa |
| `assunto_id` | id · opcional | Sobre que registro é o trabalho |
| `pelo_centralizador` | booleano | Em vez de começar o bloco, põe um item no centralizador do assunto, com o prazo do período. Com receita, é sempre assim |
| `receita` | texto · opcional | …ou os blocos por período de uma receita, no pedido abaixo: a cada período, antes de ele começar, nascem os itens dele |
| `pedido_entidade` | entidade · opcional | O pedido da receita: a tabela |
| `pedido_id` | id · opcional | O pedido da receita |

- **Regra:** pelo centralizador só com bloco ou receita.
- **Regra:** receita vai pelo centralizador.
- **Regra:** pedido com tabela e registro juntos.
- **Regra:** exatamente um: processo, etapa, bloco ou receita.
- **Regra:** assunto com tabela e registro juntos.


### `ocorrencia`

Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.

| Coluna | Tipo | O que é |
|---|---|---|
| `id` | id | Identificador (UUIDv7) |
| `rotina_id` | → `rotina` | A rotina |
| `periodo` | periodo | O período |
| `processo_id` | → `processo_aplicado` · opcional | O processo gerado… |
| `etapa_id` | → `etapa` · opcional | …a etapa avulsa… |
| `bloco_aplicado_id` | → `bloco_aplicado` · opcional | …o bloco gerado… |
| `item_id` | → `mh_item` · opcional | …ou o item posto no centralizador (com receita, o primeiro item do período) |

- **Regra:** exatamente um: processo, etapa, bloco ou item.

- **Não repete:** rotina_id, periodo: nunca duplica.
- **Não repete:** processo_id: um processo nasce de uma ocorrência.
- **Não repete:** etapa_id: uma etapa nasce de uma ocorrência.
- **Não repete:** bloco_aplicado_id: um bloco nasce de uma ocorrência.
- **Não repete:** item_id: um item nasce de uma ocorrência.
