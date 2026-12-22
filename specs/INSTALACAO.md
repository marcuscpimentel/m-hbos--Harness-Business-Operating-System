# Instalação, esquemas e pacotes do mHBOS, versão 2

**Situação:** feito em 22/12/2026. O código de referência está em `instalacao/`, com os testes em `instalacao/prova_instalacao.py`. `instalacao/prova_d1.py` refaz tudo no D1 local e compara.

## 1. Como nasce uma empresa

1. Um banco só dela, com as tabelas do motor.
2. O nome da empresa e a versão do core.
3. Os 11 essenciais, que chegam como um pacote. A empresa escolhe quais ficam ligados. As tabelas existem mesmo quando o esquema está desligado, por isso ligar depois é imediato.
4. As funções básicas e as 21 consultas prontas (3 do motor e 18 dos essenciais), já testadas.

Nasce sem nenhum dado, processo, fluxo, conexão ou setor.

## 2. A fábrica de tabelas

Uma empresa cria ou muda um esquema sem ninguém escrever SQL: **descrever → conferir → ver o efeito → confirmar → criar.** Antes de confirmar, nada muda. A confirmação é um lote só: ou entra tudo, ou nada.

| O que muda | O que acontece |
|---|---|
| Campo ou tabela nova | Nasce. Diz quantos registros antigos ficam sem o campo |
| Obrigatório, opções, regras, o que não repete | Troca na hora. O registro antigo que não segue a regra nova continua, e pode ser corrigido aos poucos |
| Não repetir um campo que já tem repetição | Recusa e diz quantas existem |
| Tipo de um campo | Recusa. Cria-se outro campo |
| Tirar um campo ou uma tabela | Não apaga. O campo fica escondido, ou o esquema desligado, e o dado continua |
| Regra travada de um essencial | Não sai. Acrescentar pode |

**Regras com nome:** um_destes, minimo, maior_que, entre, exige, so_quando, nao_antes, nao_aponta_para_si, juntos, nunca_juntos, conta, mes. Não existe regra escrita em SQL. O que não couber aqui é processo ou função.

**Campo que espera.** Um campo pode apontar para um esquema que a empresa ainda não tem. Ele fica guardado no desenho e nasce no dia em que o outro esquema for instalado.

## 3. O pacote

Um arquivo com peças prontas: esquemas livres, conexões, funções, processos e fluxos, cada uma inteira, com a versão do pacote e a versão mínima do core.

- **Exportar** um fluxo leva junto tudo de que ele precisa. Não leva dados, senhas nem execuções. Avisa quando há e-mail, telefone, endereço ou senha escrito dentro de uma instrução.
- **Conferir** mostra tudo o que vai mudar, antes de instalar.
- **Instalar** entra inteiro ou não entra. A conexão chega desligada, sem senha e com as ações fechadas. A função chega para conferir, e a etapa que a usa espera até lá.
- **Um pacote pode precisar de outro.** Ele diz quais, com a versão mínima, e o sistema recusa se faltar.
- **Um pacote não traz programa.** Só pode citar funções em código que o core já tem.
- **Nome que já existe:** a empresa mantém o seu ou troca pelo do pacote. Num esquema ou conexão, só pode manter o seu ou mudar o nome.

## 4. Atualizar sem perder a adaptação

O sistema guarda como cada peça veio. Na atualização compara três desenhos: como veio, como está na empresa e como vem agora.

| Quem mexeu no lugar | Resultado |
|---|---|
| Só a empresa | Fica o da empresa |
| Só o pacote | Entra o do pacote |
| Os dois, igual | Fica |
| Os dois, diferente | Fica o da empresa, e a pergunta aparece até ela escolher |
| O pacote mudou algo que quebraria um fluxo da empresa | Não entra, e o motivo aparece |

O que já está rodando segue na versão em que começou. Uma ação de conexão que mudou por dentro volta a ficar fechada.

## 5. Atualizar o core

Mexe só nas tabelas do motor, e nunca nas da empresa. Só cria e acrescenta. Os essenciais novos chegam pela mesma regra do item 4. Aplicar duas vezes não muda nada.

## 6. Decisões de desenho

| Nº | Decisão | Motivo |
|---|---|---|
| I-01 | Essenciais e esquemas livres passam pela mesma fábrica | Um caminho só para conferir e testar |
| I-02 | Obrigatório, opções e regras ficam em gatilhos, e não na criação da tabela | O SQLite não troca essas travas sem refazer a tabela |
| I-03 | `mh_` é reservado para tabelas futuras do motor | O core novo nunca esbarra num nome que a empresa escolheu |
| I-04 | `peca_instalada` guarda a peça original | Sem ela não dá para saber quem mudou o quê |
| I-05 | A pergunta não trava a atualização | O resto da melhoria entra logo |

## 7. O que ainda não foi provado

- A mesma fábrica em Postgres. As tabelas do motor já carregam nele; os gatilhos da fábrica são do SQLite e do D1.
- D1 de verdade, na nuvem. Aqui rodou o mesmo banco, local.
- O plano grátis da Cloudflare permite 10 bancos por conta, ou seja, 10 empresas, e 500 MB por banco. Um lote conta como um pedido, então instalar um pacote cabe nele (documentação da Cloudflare, 22/12/2026).
- As telas de conferir, instalar e escolher são da fase 4.
