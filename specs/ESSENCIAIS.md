# Os 11 esquemas essenciais do mHBOS, versão 2

**Situação:** fechados com o usuário em 22/12/2026. A fonte é `instalacao/essenciais_v2.py`.

Vêm com o sistema, e a empresa escolhe quais ficam ligados. São 20 tabelas e 142 campos, além das colunas comuns a todas (id, quem criou, quando, versão e exclusão). A empresa pode acrescentar campos. As regras de dinheiro são travadas.

Quem pode mudar cada coisa, e as ações como `aceitar_proposta`, estão no `CONTRATOS.md` §4.

## 1. Contatos

A base comum de pessoas e empresas. Não depende de nenhum outro.


### `contato`

Uma pessoa ou empresa, uma vez só.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `tipo` | opção: pessoa, empresa | sim | Pessoa ou empresa |
| `nome` | texto |  | Nome |
| `empresa` | texto |  | Nome da empresa, quando ela não tem cadastro próprio |
| `trabalha_em` | → `contato` |  | A empresa onde a pessoa trabalha, quando ela tem cadastro. Uma clínica pode ter a dona e a recepcionista |
| `documento` | texto |  | CPF ou CNPJ. Sigiloso: não vai para o agente |
| `endereco` | texto longo |  | Endereço, para entrega, visita ou contrato |
| `telefone` | texto |  | Telefone |
| `email` | texto |  | E-mail |
| `instagram` | texto |  | Perfil |
| `observacoes` | texto longo |  | Observações |

**Regras:** Precisa de ao menos um identificador: nome, empresa, telefone, e-mail ou Instagram; Ninguém trabalha em si mesmo; Telefone, e-mail ou documento repetido gera aviso, e não bloqueio: uma família pode dividir o telefone.

### `contato_etiqueta`

Etiquetas livres.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | O contato |
| `etiqueta` | texto | sim | A etiqueta |

**Não repete:** contato+etiqueta.

### `conversa`

Toda conversa com a pessoa, num lugar só.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Com quem |
| `quando` | data hora | sim | Quando |
| `meio` | opção: ligacao, mensagem, reuniao, email, outro | sim | Por onde |
| `resumo` | texto longo | sim | O que foi dito |
| `origem` | qualquer registro |  | Sobre o quê: uma negociação, uma proposta… |

## 2. Clientes

Quem compra. Depende de Contatos.


### `cliente`

O papel de cliente de um contato.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `situacao` | opção: ativo, ex_cliente | sim | Situação |
| `desde` | data |  | Cliente desde |
| `ficha` | texto longo |  | O que os processos precisam saber dele |

**Não repete:** contato.

## 3. Leads

Quem pode vir a comprar. Depende de Contatos.


### `lead`

O papel de lead de um contato.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `origem` | uma opção da lista origens lead |  | De onde veio, de uma lista que a empresa edita |
| `indicado_por` | → `contato` |  | Quem indicou |
| `interesse` | texto longo |  | O que procura |
| `situacao` | opção: novo, em_conversa, convertido, descartado | sim | Situação |
| `motivo_descarte` | texto longo |  | Por que saiu |
| `convertido_em` | data |  | Quando virou cliente |

**Regras:** Descartado exige o motivo; Convertido exige a data.

**Não repete:** contato, entre os não encerrados.

## 4. Fornecedores

De quem a empresa compra. Depende de Contatos.


### `fornecedor`

O papel de fornecedor de um contato.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `fornece` | texto longo |  | O que fornece |
| `condicoes` | texto longo |  | Prazo, forma de pagamento |
| `situacao` | opção: ativo, inativo | sim | Situação |

**Não repete:** contato.

## 5. Equipe

Quem trabalha na empresa. Depende de Contatos.


### `pessoa_equipe`

Uma pessoa da equipe.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `funcao` | texto |  | O que faz |
| `setor` | → motor `setor` |  | Em que setor |
| `ator` | → motor `ator` |  | O usuário dela no sistema, se tiver |
| `inicio` | data |  | Desde quando |
| `fim` | data |  | Até quando. Vazio: trabalha hoje |

**Regras:** Fim não pode ser antes do início.

**Não repete:** contato, entre quem trabalha hoje.

## 6. Produtos e serviços

O que a empresa vende. Não depende de nenhum outro.


### `produto_servico`

Um item do catálogo.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome |
| `tipo` | opção: produto, servico | sim | Produto ou serviço |
| `descricao` | texto longo |  | Descrição |
| `preco` | dinheiro |  | Preço de referência |
| `unidade` | texto |  | Unidade: peça, kg, hora, mês |
| `categoria` | uma opção da lista categorias produto |  | Para agrupar o catálogo |
| `receita` | texto |  | A receita do centralizador que se aplica quando é vendido |
| `ativo` | sim ou não | sim | Está no catálogo |

**Regras:** Preço não pode ser negativo; Desativar não mexe no que já foi vendido.

**Não repete:** nome, entre os ativos.

## 7. Negociações

O funil de vendas. Depende de Contatos.


### `funil`

Um funil.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome |
| `ordem` | inteiro | sim | Posição |
| `ativo` | sim ou não | sim | Aparece na tela |

### `etapa_funil`

Uma coluna do funil.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `funil` | → `funil` | sim | O funil |
| `nome` | texto | sim | Nome da coluna |
| `ordem` | inteiro | sim | Posição |
| `probabilidade` | inteiro |  | Chance de fechar, de 0 a 100 |
| `dias_ate_parado` | inteiro |  | Dias sem atividade até destacar |

**Regras:** Probabilidade de 0 a 100.

**Não repete:** funil+nome.

### `negociacao`

Uma venda em andamento.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Com quem |
| `funil` | → `funil` | sim | Em que funil |
| `etapa` | → `etapa_funil` |  | Em que coluna, só enquanto aberta |
| `titulo` | texto | sim | Resumo |
| `produto_servico` | → `produto_servico` |  | O que a pessoa quer, se for do catálogo |
| `responsavel` | → motor `ator` |  | Quem cuida |
| `valor_estimado` | dinheiro |  | Valor esperado |
| `situacao` | opção: aberta, ganha, perdida | sim | Situação |
| `motivo_perda` | uma opção da lista motivos perda |  | Por que perdeu, de uma lista que a empresa edita |
| `perda_detalhe` | texto longo |  | Explicação da perda |
| `fechada_em` | data hora |  | Quando ganhou ou perdeu |
| `ultima_atividade_em` | data hora |  | Para destacar as paradas |
| `proximo_passo` | texto |  | O que falta fazer |
| `proximo_passo_em` | data |  | Para quando |

**Regras:** Aberta está numa etapa; fechada, não; A etapa é do mesmo funil; Fechada exige a data; Perdida exige o motivo.

## 8. Propostas

O que foi oferecido. Depende de Contatos.


### `modelo_condicoes`

Condições prontas para reusar.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome, como 50/50 |
| `conteudo` | json | sim | Itens e parcelas |

### `proposta`

Uma versão de proposta.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Para quem |
| `negociacao` | → `negociacao` |  | De que negociação, se houver |
| `grupo` | texto | sim | Junta as versões da mesma proposta |
| `versao` | inteiro | sim | Número da versão |
| `estado` | opção: rascunho, enviada, aceita, recusada, substituida | sim | Situação |
| `titulo` | texto | sim | Título |
| `escopo` | texto longo |  | O que está incluso |
| `prazo_entrega` | texto |  | Prazo, em texto |
| `desconto` | dinheiro |  | Desconto no total |
| `mostrar_valores_por_item` | sim ou não | sim | Mostra o valor de cada item |
| `condicoes` | → `modelo_condicoes` |  | Condições usadas |
| `validade` | data |  | Até quando vale |
| `enviada_em` | data hora |  | Quando foi enviada |
| `aceita_em` | data hora |  | Quando foi aceita |
| `aceita_como` | texto |  | Quem aceitou e como |

**Regras:** Aceita exige a data; Enviada exige a data; Só a última versão enviada pode ser aceita; Proposta enviada não muda; mudança é versão nova; Vencida pode ser aceita, mas o sistema avisa antes; Se a soma das parcelas não bate com a dos itens, o sistema avisa antes de enviar.

**Não repete:** grupo+versao; grupo, entre as aceitas.

### `item_proposta`

Um item da proposta.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `proposta` | → `proposta` | sim | A proposta |
| `ordem` | inteiro | sim | Posição |
| `produto_servico` | → `produto_servico` |  | Do catálogo, se houver |
| `descricao` | texto | sim | O que é |
| `quantidade` | decimal | sim | Quantidade |
| `valor_unitario` | dinheiro |  | Valor de cada um |
| `valor` | dinheiro | sim | Valor da linha |
| `periodicidade` | texto |  | Por mês, por exemplo; só informa |

**Regras:** Quantidade maior que zero; Com valor unitário, a linha é a quantidade vezes o valor (travada).

### `parcela_proposta`

Uma parcela oferecida.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `proposta` | → `proposta` | sim | A proposta |
| `ordem` | inteiro | sim | Posição |
| `descricao` | texto | sim | Entrada, saldo… |
| `valor` | dinheiro | sim | Valor |
| `prazo` | data |  | Vencimento |

### `abertura_proposta`

Cada vez que o cliente abriu.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `proposta` | → `proposta` | sim | A proposta |
| `quando` | data hora | sim | Quando |
| `dispositivo` | texto |  | Celular, computador… |

## 9. Recebimentos

O que tem a receber e o que entrou. Não depende de nenhum outro.


### `recebimento`

Um valor a receber.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` |  | De quem |
| `origem` | qualquer registro |  | De onde veio: proposta, contrato, pedido |
| `ordem` | inteiro |  | Posição entre as parcelas |
| `descricao` | texto | sim | Entrada, mensalidade, encomenda |
| `valor` | dinheiro | sim | Valor |
| `vence_em` | data |  | Vencimento; vazio enquanto espera algo |
| `situacao` | opção: aberto, recebido, cancelado | sim | Situação. Vencido é calculado pela data |
| `recebido_em` | data |  | Quando entrou |
| `forma` | uma opção da lista formas recebimento |  | Pix, cartão, dinheiro |
| `motivo_cancelamento` | texto longo |  | Por que não será cobrado |

**Regras:** Recebido exige a data (travada); Só você marca como recebido (travada); Valor não pode ser negativo (travada); Cancelado exige o motivo (travada); Pagou só uma parte: o recebimento se divide em dois, e a soma não muda (travada).

## 10. Compromissos

Reuniões, visitas e prazos. Não depende de nenhum outro.


### `compromisso`

Um compromisso.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `titulo` | texto | sim | Título |
| `situacao` | opção: marcado, realizado, cancelado, faltou | sim | Situação. Faltou = a pessoa não veio |
| `descricao` | texto longo |  | Descrição |
| `inicio` | data hora | sim | Início |
| `fim` | data hora |  | Fim |
| `dia_inteiro` | sim ou não | sim | Dia inteiro |
| `fuso` | texto | sim | Fuso |
| `recorrencia` | texto |  | Regra de repetição, a mesma do Google Agenda |
| `lembretes` | json |  | Lembretes |
| `participantes` | json |  | Participantes |
| `local_ou_link` | texto |  | Local ou link |
| `contato` | → `contato` |  | Com quem |
| `responsavel` | → motor `ator` |  | Quem da empresa vai |
| `origem` | qualquer registro |  | Sobre o quê: um processo, uma negociação… |
| `excecao_de` | → `compromisso` |  | Quando só um dia de uma série mudou: a série |
| `dia_original` | data |  | O dia da série que este substitui |
| `id_externo` | texto |  | Id na agenda externa |

**Regras:** Fim não pode ser antes do início; A exceção diz a série e o dia, e não se repete; Dois compromissos no mesmo horário só geram aviso; Prazo de etapa não é compromisso: o calendário mostra os dois, cada um no seu lugar.

**Não repete:** id_externo; série+dia.

## 11. Documentos

Papéis, pastas e links da empresa. Não depende de nenhum outro.


### `documento`

Um documento, pasta ou link.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `titulo` | texto | sim | Título |
| `tipo` | opção: documento, pasta, design, outro | sim | Que tipo |
| `categoria` | uma opção da lista categorias documento |  | Alvará, contrato, nota…, de uma lista que a empresa edita |
| `descricao` | texto |  | Descrição |
| `arquivo` | → motor `arquivo` |  | O arquivo no Drive |
| `endereco` | link |  | Ou um link |
| `contato` | → `contato` |  | De quem |
| `origem` | qualquer registro |  | De que registro |
| `vence_em` | data |  | Vencimento, como o de um alvará |
| `substitui` | → `documento` |  | O documento antigo que este renova |
| `sigiloso` | sim ou não | sim | Não vai para o agente |
| `principal` | sim ou não | sim | O principal do tipo |

**Regras:** Precisa do arquivo ou do link; Renovado não vence mais: vale o novo.

**Não repete:** substitui.

### `modelo_pastas`

Uma estrutura de pastas pronta.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome |
| `arvore` | json | sim | As pastas, com marcadores como {contato}, {ano} e {mes}. Quem cria é uma etapa de um processo |

**Ligações que atravessam esquemas.** Propostas usa Negociações e Produtos e serviços só se estiverem ligados. Recebimentos, Compromissos e Documentos usam Contatos só se estiver ligado. O campo fica vazio quando o outro está desligado.


## O que um essencial faz com o outro

Cada reação aparece na tela do esquema e pode ser desligada.

- **Quando a proposta é aceita, o contato vira cliente e o lead aberto fica como convertido.** Precisa de: Propostas, Clientes.
- **Quando a proposta é aceita, a negociação dela fica como ganha.** Precisa de: Propostas, Negociações.

## Consultas prontas dos essenciais (18)

Todas rodaram na prova. A SQL fica no adaptador do banco, e não no motor.

| Consulta | O que traz | Parâmetros | Se vier vazia |
|---|---|---|---|
| `ficha_do_cliente` | A ficha de um cliente | cliente | esperar |
| `ficha_do_contato` | Os dados de um contato | contato | esperar |
| `conversas_com` | As últimas conversas com uma pessoa | contato, quantidade | seguir |
| `leads_abertos` | Leads que ainda não viraram cliente | quantidade | seguir |
| `pessoas_da_empresa` | Quem trabalha numa empresa cadastrada | contato, quantidade | seguir |
| `ja_e_conhecido` | Se o contato já é cliente, lead ou fornecedor | contato | seguir |
| `quadro_do_funil` | As negociações abertas de um funil, por etapa | funil, quantidade | seguir |
| `negociacoes_paradas` | Negociações sem atividade além do prazo da etapa | hoje, quantidade, fuso | seguir |
| `por_que_perdemos` | Quantas negociações se perderam por cada motivo, num período | de, ate, fuso, quantidade | seguir |
| `proposta_atual` | A última versão de uma proposta | grupo | esperar |
| `itens_da_proposta` | Os itens de uma versão | proposta, quantidade | esperar |
| `a_receber` | O que está em aberto, do mais antigo ao mais novo | quantidade | seguir |
| `vencidos` | O que venceu e não entrou | hoje, quantidade | seguir |
| `recebido_no_periodo` | Quanto entrou num período | de, ate | seguir |
| `agenda_do_periodo` | Os compromissos de um período, com as séries que podem cair nele. A função `agenda` calcula os dias de cada série | de, ate, quantidade | seguir |
| `documentos_vencendo` | Documentos que vencem até uma data | ate, quantidade | seguir |
| `catalogo_ativo` | O que a empresa vende hoje | quantidade | avisar |
| `equipe_do_setor` | Quem trabalha num setor | setor, quantidade | seguir |

<details><summary>SQL de cada consulta</summary>

- `ficha_do_cliente`: `select c.id, k.nome, k.empresa, c.situacao, c.ficha from cliente c join contato k on k.id=c.contato_id where c.id=:cliente and c.excluido_em is null limit 1`
- `ficha_do_contato`: `select id, tipo, nome, empresa, telefone, email, instagram, observacoes from contato where id=:contato and excluido_em is null limit 1`
- `conversas_com`: `select quando, meio, resumo from conversa where contato_id=:contato and excluido_em is null order by quando desc limit :quantidade`
- `leads_abertos`: `select l.id, coalesce(k.nome,k.instagram,k.telefone,k.email) nome, k.empresa, l.origem, l.interesse, l.situacao from lead l join contato k on k.id=l.contato_id where l.situacao in ('novo','em_conversa') and l.excluido_em is null order by l.rowid limit :quantidade`
- `pessoas_da_empresa`: `select id, nome, telefone, email from contato where trabalha_em_id=:contato and excluido_em is null order by nome limit :quantidade`
- `ja_e_conhecido`: `select 'cliente' papel, id from cliente where contato_id=:contato and excluido_em is null union all select 'lead', id from lead where contato_id=:contato and excluido_em is null union all select 'fornecedor', id from fornecedor where contato_id=:contato and excluido_em is null limit 10`
- `quadro_do_funil`: `select e.nome etapa, n.titulo, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, n.valor_estimado, n.proximo_passo, n.proximo_passo_em from negociacao n join etapa_funil e on e.id=n.etapa_id join contato k on k.id=n.contato_id where n.funil_id=:funil and n.situacao='aberta' and n.excluido_em is null order by e.ordem, n.proximo_passo_em limit :quantidade`
- `negociacoes_paradas`: `select n.titulo, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, e.nome etapa, n.ultima_atividade_em from negociacao n join etapa_funil e on e.id=n.etapa_id join contato k on k.id=n.contato_id where n.situacao='aberta' and n.excluido_em is null and e.dias_ate_parado is not null and julianday(:hoje)-julianday(date(n.ultima_atividade_em,:fuso))>e.dias_ate_parado limit :quantidade`
- `por_que_perdemos`: `select motivo_perda, count(*) quantas, coalesce(sum(valor_estimado),0) valor from negociacao where situacao='perdida' and date(fechada_em,case when length(fechada_em)>10 then :fuso else '+0 hours' end) between :de and :ate and excluido_em is null group by motivo_perda order by quantas desc limit :quantidade`
- `proposta_atual`: `select id, versao, estado, titulo, escopo, validade from proposta where grupo=:grupo and excluido_em is null order by versao desc limit 1`
- `itens_da_proposta`: `select i.ordem, i.descricao, i.quantidade, i.valor, p.nome catalogo from item_proposta i left join produto_servico p on p.id=i.produto_servico_id where i.proposta_id=:proposta and i.excluido_em is null order by i.ordem limit :quantidade`
- `a_receber`: `select r.descricao, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, r.valor, r.vence_em from recebimento r left join contato k on k.id=r.contato_id where r.situacao='aberto' and r.excluido_em is null order by r.vence_em is null, r.vence_em limit :quantidade`
- `vencidos`: `select r.id, r.descricao, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, r.valor, r.vence_em from recebimento r left join contato k on k.id=r.contato_id where r.situacao='aberto' and r.vence_em<:hoje and r.excluido_em is null order by r.vence_em limit :quantidade`
- `recebido_no_periodo`: `select count(*) quantos, coalesce(sum(valor),0) total from recebimento where situacao='recebido' and excluido_em is null and recebido_em between :de and :ate limit 1`
- `agenda_do_periodo`: `select c.id, c.inicio, c.titulo, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, c.local_ou_link, c.recorrencia, c.excecao_de_id, c.dia_original, c.situacao from compromisso c left join contato k on k.id=c.contato_id where c.excluido_em is null and c.inicio<:ate and (c.inicio>=:de or c.recorrencia is not null or c.dia_original>=substr(:de,1,10)) order by c.inicio limit :quantidade`
- `documentos_vencendo`: `select titulo, tipo, vence_em from documento where vence_em is not null and vence_em<=:ate and excluido_em is null and id not in (select substitui_id from documento where substitui_id is not null) order by vence_em limit :quantidade`
- `catalogo_ativo`: `select id, nome, tipo, preco, unidade from produto_servico where ativo=1 and excluido_em is null order by nome limit :quantidade`
- `equipe_do_setor`: `select k.nome, p.funcao from pessoa_equipe p join contato k on k.id=p.contato_id where p.setor_id=:setor and p.fim is null and p.excluido_em is null limit :quantidade`

</details>
