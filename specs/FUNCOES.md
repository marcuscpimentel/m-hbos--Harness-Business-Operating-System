# Funções e consultas do mHBOS, versão 2

**Situação:** feito em 22/12/2026. O código de prova está em `formatos/funcoes_basicas.py`, e os testes em `formatos/prova_funcoes.py`.

Uma função é um trabalho pronto que a etapa chama com parâmetros. A função diz que parâmetros tem; cada etapa preenche os seus.

## As básicas, que vêm com o sistema

| Função | O que faz | Parâmetros | De onde vem |
|---|---|---|---|
| `consultar` | Lê uma tabela com filtro, ordem e limite | tabela, campos, filtros, ordem, limite | Construir |
| `gravar` | Cria ou altera um registro, como efeito da etapa | tabela, campos | Construir |
| `agenda` | Os compromissos de um período, com as séries abertas | de, até | Biblioteca de datas |
| `calcular_datas` | Soma dias corridos ou úteis | data, dias, úteis, feriados | Construída e testada |
| `calcular_valores` | Soma, maior, menor e quantos; divide sem perder centavo | itens, conta, campo | Construída e testada |
| `comparar_listas` | O que faltou e o que sobrou entre o previsto e o realizado | duas listas, por qual campo | Construída e testada |
| `agrupar_e_somar` | Totais por grupo | itens, por, campo | Construída e testada |
| `achar_repetidos` | Separa quem é novo de quem já existe | novos, conhecidos, por quais campos | Construída e testada |
| `o_que_falta` | Que campos de um registro estão vazios | registro, campos | Construída e testada |
| `preencher_modelo` | Preenche um texto pronto e recusa se faltar um dado | modelo, dados | Construída e testada |
| `conferir_texto` | Tamanho, palavras proibidas e obrigatórias | texto, máximo, mínimo, palavras | Construída e testada |
| `importar_planilha` | Linhas soltas viram registros; as com erro ficam separadas | arquivo, colunas, obrigatórias | Construída e testada |
| `baixar_arquivos` | Traz os arquivos da etapa para o computador | quais | API do serviço de arquivos |
| `enviar_arquivos` | Leva a versão nova e registra a marca de cada arquivo | arquivos, pasta | API do serviço de arquivos |
| `conferir_arquivo` | Se o arquivo mudou desde a aprovação | arquivo | API do serviço de arquivos |
| `criar_pastas` | Cria uma estrutura de pastas | modelo, destino | API do serviço de arquivos |

**Extras já construídas,** para instalar quando fizer sentido: `distribuir_no_calendario`, `conferir_imagem` e `contraste`.

**Extras que usam algo pronto:** `transcrever` e `achar_silencios` (programa no computador), `testar_pagina` (serviço do Google), e as de publicar, ler métricas e ler mensagens de redes sociais. Entram como conexão ou como peça adicional, quando a empresa quiser.

## Consultas prontas

**Do motor, para qualquer empresa (3):** `resumo_do_dia` (feito, aberto e amanhã), `historico_da_etapa` (quantas vezes rodou, foi refeita ou falhou, e o tempo) e `falhas_e_tentativas` (o que mais falhou num período, com o último motivo). Nascem com o sistema e não dependem de nenhum esquema. Testes em `instalacao/prova_consultas_motor.py`.

**O dia é o da empresa.** Data e hora ficam gravadas em UTC. A consulta recebe o fuso da configuração da empresa, para o que é feito à noite contar no dia certo.

**As outras** são as dos esquemas essenciais, listadas no fim do `ESSENCIAIS.md`. Todas passam no testador.

## O testador de consultas

Nenhuma consulta entra em uso sem passar por ele. Ele roda sozinho ao salvar e de novo quando a tabela muda.

| Recusa quando | Como descobre |
|---|---|
| Muda, cria ou apaga dados | O banco barra a operação durante o teste |
| Lê uma tabela que não foi declarada | O banco informa cada tabela lida |
| Mostra um campo sigiloso | O banco barra a leitura do campo |
| Não tem limite, ou traz linhas demais | Pelo texto e pelo resultado |
| Mistura os dados de um com os de outro | Muda os dados dos outros numa cópia; a resposta tem que continuar igual |
| Os parâmetros não batem com os declarados | Compara os dois |

Depois disso, a IA que ajudou a escrever não decide nada: o usuário vê o resultado com dados reais e aprova.

O teto de linhas lidas é conferido no D1, com a cópia dos dados da empresa. Essa parte está escrita e entra nos testes da fase 3.

## O que ainda não foi testado

As quatro funções de arquivo dependem do Google Drive de verdade. `consultar` e `gravar` foram testadas pelas consultas prontas e pelo motor, mas ainda não como função montada na tela.
