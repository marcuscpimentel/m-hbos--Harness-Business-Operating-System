# Relatório de validação do modelo conceitual — banco de teste

**Data:** 08/12/2026, atualizado em 17/12/2026 e em 20/12/2026 (rodada 4) · **Hoje no teste:** quarta-feira, 20/01/2027, 10h30 · **Dados:** fictícios

## Resultado

| | Verificações que passaram |
|---|---|
| Rodada 1 (modelo como estava) | **24 de 32** |
| Rodada 2 (depois das correções) | **32 de 32** |
| Rodada 3 (com a D-038: entregáveis, pacote, fechamento, reserva) | **40 de 40** |
| Rodada 4 (compatibilização e respostas de 17/12: só parcelas, medição de entrega, testes nos pontos; em 20/12, a arquitetura do harness) | **49 de 49** |

O banco de teste é gerado do **modelo lógico** (`modelo_logico/esquema_sqlite.sql`, etapa 2; até a rodada 3, do esquema conceitual), com 1414 registros de dezembro de 2026 e janeiro de 2027. Na rodada 4 foram feitas 28 perguntas do dia a dia e testadas 21 regras, tentando quebrar cada uma de verdade. As respostas abaixo são as da rodada 4.

## Achados e o que foi feito

| # | Achado | Onde apareceu | O que foi feito | Situação |
|---|---|---|---|---|
| A-1 | Um contrato com dois projetos não dizia quanto da receita era de cada um; a margem por projeto saía errada | P06 | O projeto aponta para o item do contrato que o originou (a margem saiu do sistema na D-041; a ligação continua) | corrigido |
| A-2 | Nada impedia o mesmo pagamento de aplicar o onboarding duas vezes | R02 | O processo aplicado guarda o evento que o disparou, com chave única por gatilho e evento | corrigido |
| A-3 | O link da proposta para um lead era impossível, porque a credencial exigia uma conta | R10 | A credencial pode não ter ator (link de proposta) | corrigido |
| A-4 | O tipo de prazo (rígido ou flexível) está dentro de um JSON, mas ordena a fila e os atrasos | P02, P10, P13 | Virou coluna própria no modelo lógico (L-10) | corrigido |
| A-5 | Compromissos recorrentes não aparecem no "hoje" pelo SQL | P01 | O banco guarda a regra; o núcleo calcula as datas (fase 3) | para a fase 3 |
| A-6 | O ponto em uso não tinha nome; aparecia só "pB" | P01, P03, P10 | O ponto guarda o nome copiado do molde | corrigido |
| A-7 | Parcelas existem na proposta e no contrato: qual gera os lançamentos? | ao preencher | A proposta guarda o que foi oferecido; o contrato, criado no aceite, tem as parcelas que valem (desde a D-041, não há lançamentos) | regra registrada |
| A-8 | Faltava a regra "exatamente um" (item de proposta ou contrato; tarefa de processo ou avulsa com dono…) | R08, R09 | Restrição CHECK, adotada no modelo lógico (L-09) | corrigido |
| A-9 | Tarefa avulsa (follow-up) não tem regra de agendamento | P10 | O tipo de prazo vem do dono: externo = rígido, interno = flexível | regra registrada |
| A-10 | "Data ou gatilho" da parcela era um campo só | ao gerar o banco | Dois campos: data e gatilho. Desde a D-041, a parcela tem só prazo; o gatilho está em aberto (Q-083) | superado |
| A-11 | A situação (lead, cliente…) não se aplica à empresa | ao preencher | Fica vazia no contato interno | regra registrada |
| B-1 | Rodada 3: um post de reserva pode ser do pacote, mas ainda não tem período | ao preencher | Fica sem período e sem relação com o pacote até ganhar uma data; aí entra no período (do pacote ou extra) | regra registrada |
| B-2 | Rodada 3: o que passa adiante no fechamento é um entregável novo ou o mesmo? | ao preencher | O mesmo entregável muda de período e guarda o ajuste que o trouxe; o histórico mostra a mudança | regra registrada |
| C-1 | Rodada 4: o teste R01 era barrado pela regra "exatamente um" e não chegava a testar a chave única | R01 | O teste agora preenche o processo e esbarra na chave única, como deveria | corrigido |
| C-2 | Rodada 4: o financeiro saiu do modelo (D-041); só ficam as parcelas, com prazo e a marcação de paga | P05 a P07, R07, R18 | Perguntas e regras do financeiro retiradas; novas P23 a P25 e R19 | corrigido |
| C-4 | Rodada 4, etapa 2: o banco passou a ser gerado do modelo lógico, com tipos, obrigatoriedades e regras de verdade | todas | Os dados de teste foram completados (títulos, datas de liberação, motivos de dispensa); cada regra só conta se for barrada pelo motivo certo | testado |
| C-3 | Rodada 4, 17/12: respostas do usuário (D-042 validada, D-043) | P22, P26, P27, R11 | O extra cobrado virou parcela ligada ao ajuste; medição de entrega para a Clínica X; um ponto com testes configurados, liberado pelo sistema | testado |
| C-5 | Rodada 4, 20/12: arquitetura do harness (D-048 a D-054), aprovada item a item | P15, P16, P29, P30, P31, R21 a R23 | Ligações entre processos (uma do Modelo, uma por ajuste, uma por sugestão), o nível de cada processo, o preparo dos pontos, ferramenta, modelo e consumo das execuções, uma tarefa que falhou e voltou para a fila em modo IA, e os avisos novos do canal. P15, P16 e P29 mudaram porque os dados de teste ganharam essas coisas | testado |

## As perguntas

### P01 — O que eu tenho para hoje?

**Corrigida na rodada 2.** Na rodada 1: A tarefa do projeto pausado (wireframe da Bem Viver, vencida em 18/01) não aparece, como manda o Marco 01 (I-35); a conversa com a Bem Viver aparece, porque compromissos não somem com o status do projeto. **Limite encontrado:** a "Reunião diária com o Claude" é recorrente e não aparece: o SQL não expande recorrências. Isso fica no núcleo (achado A-5).

| tipo | o_que | de_quem | quando | situacao | quem_faz |
|---|---|---|---|---|---|
| Compromisso | Conversa com a Bem Viver | Clínica Bem Viver | 11:00 | hoje | você |
| Compromisso | Apresentação do layout — Clínica X | Clínica X Odontologia | 14:00 | hoje | você |
| Compromisso | Gravação de vídeos para o Instagram | — | 16:00 | hoje | você |
| Tarefa | Publicar e registrar — Gerar post | Clínica Y | 2027-01-20 | hoje | você |
| Tarefa | Gerar legenda — Gerar post | Agência Exemplo | 2027-01-20 | hoje | agente |
| Tarefa | Responder mensagens do Instagram | Agência Exemplo | 2027-01-20 | hoje | você |
| Tarefa | Follow-up | Derma Sul | 2027-01-20 | hoje | você |
| Ponto de ancoragem | Gerar post — Revisão do post | Clínica Y | 2027-01-21 | esperando você | você |
| Ponto de ancoragem | Identidade visual — Layout do logo | Clínica X Odontologia | 2027-01-19 | atrasado | você |
| Tarefa | Pesquisar referências — Identidade visual | Laboratório Vita | 2027-01-13 | atrasada | você |
| Tarefa | Follow-up | Odonto Prime | 2027-01-15 | atrasada | você |
| Tarefa | Contatar prospects — Prospecção semanal | Agência Exemplo | 2027-01-19 | atrasada | você |

A tarefa do projeto pausado (wireframe da Bem Viver, vencida em 18/01) não aparece, como manda o Marco 01 (I-35); a conversa com a Bem Viver aparece, porque compromissos não somem com o status do projeto. **Limite encontrado:** a "Reunião diária com o Claude" é recorrente e não aparece: o SQL não expande recorrências. Isso fica no núcleo (achado A-5).

Tabelas usadas: compromisso, contato, modelo_processo, modelo_tarefa, ponto_ancoragem, processo_aplicado, projeto, tarefa, versao_modelo_processo, versao_modelo_tarefa.

### P02 — O que está na fila do agente agora?

| tarefa | processo | dono | prazo | contexto | tipo_prazo | reserva |
|---|---|---|---|---|---|---|
| Gerar legenda | Gerar post | Agência Exemplo | 2027-01-20 | interno | rigido | livre |
| Planejar agenda do mês | Agenda mensal de conteúdos | Clínica Y | 2027-01-22 | externo | flexivel | reserva venceu às 09:50 |

A agenda de fevereiro da Clínica Y voltou para a fila porque a reserva do Claude venceu às 09:50. A legenda do post de 25/01, que o Claude está fazendo agora (reserva até 10:40), não aparece. A ordem segue a regra do D-033 (externo e rígido primeiro). O tipo de prazo, que estava dentro do JSON de agendamento (achado A-4), virou coluna no modelo lógico (L-10).

Tabelas usadas: contato, modelo_processo, modelo_tarefa, processo_aplicado, tarefa, versao_modelo_processo, versao_modelo_tarefa.

### P03 — Que pontos de ancoragem esperam a minha validação?

**Corrigida na rodada 2.** Na rodada 1: O item "Aprovação do cliente" tem origem `cliente`: é o lugar onde a Área do cliente vai responder no futuro, sem liberar o ponto sozinha.

| ponto | de_quem | prazo | itens_ok | falta | situacao |
|---|---|---|---|---|---|
| Identidade visual — Layout do logo | Clínica X Odontologia | 2027-01-19 | 1 de 3 | Versões colorida e monocromática; Aprovação do cliente (cliente) | atrasado |
| Gerar post — Revisão do post | Clínica Y | 2027-01-21 | 0 de 2 | Legenda no tom da marca; Arte aprovada | no prazo |

O item "Aprovação do cliente" tem origem `cliente`: é o lugar onde a Área do cliente vai responder no futuro, sem liberar o ponto sozinha.

Tabelas usadas: contato, item_validacao, modelo_processo, ponto_ancoragem, processo_aplicado, versao_modelo_processo.

### P04 — Como estão os funis de vendas e de parcerias? (abertas agora, fechadas neste mês e a taxa dos 3 últimos meses fechados)

| funil | abertas | valor_em_aberto | ganhas_no_mes | perdidas_no_mes | taxa_3_meses_fechados | paradas |
|---|---|---|---|---|---|---|
| Vendas | 3 | 5800 | 0 | 0 | 67% | Derma Sul (6 dias em Proposta enviada); Odonto Prime (23 dias em Diagnóstico) |
| Parcerias | 1 | 0 | 2 | 0 | — | — |

As colunas do quadro são só as etapas em andamento; ganhas e perdidas ficam fora delas (Q-062). "Paradas" usa os dias configurados em cada etapa, contados em dias do calendário no fuso da empresa (o instante gravado em UTC vira o dia de Brasília, L-04). Os meses passados vêm do fechamento mensal (D-046): a taxa dos 3 últimos meses fechados é lida da tabela de indicadores, sem refazer contas sobre as negociações de todos os tempos; o mês em andamento é calculado na hora, só com o mês.

Tabelas usadas: contato, etapa_funil, funil, indicador_mensal, meses, o, oportunidade.

### P08 — Como está o pacote da Clínica Y em janeiro?

**Refeita na rodada 3** para o entregável.

| tipo | previsto_no_pacote | veio_de_dezembro | entregue | extras | ainda_faltam |
|---|---|---|---|---|---|
| Carrossel | 4 | 0 | 2 | 0 | 2 |
| Imagem | 6 | 1 | 4 | 0 | 3 |
| Vídeo | 2 | 0 | 1 | 1 | 1 |

Refeita para a D-038. O pacote prevê 6 imagens, 4 carrosséis e 2 vídeos por mês. Janeiro tem uma imagem a mais, que veio do fechamento de dezembro, e um vídeo extra de cortesia, que aparece à parte e não conta no pacote.

Tabelas usadas: entregavel, entregavel_pacote, previsao_entregaveis, tipo_entregavel.

### P09 — Que posts de janeiro quebram a regra de alternância de tipos?

**Refeita na rodada 3** para o entregável.

| marca | posts | tipo_repetido | regra |
|---|---|---|---|
| Agência Exemplo | 2027-01-12 e 2027-01-14 | Educativo | nao_repetir_tipo_seguido |

O sistema avisa; quem decide trocar o tipo é você (ou o Claude sugere). Os posts da reserva, que não têm data, só entram nessa conferência quando ganham uma. A conferência é por mês (o mês que se está planejando), não sobre todos os posts de todos os tempos (etapa 3).

Tabelas usadas: entregavel, marca, publicacao, regra_alternancia, tipo_conteudo.

### P10 — O que está atrasado? (externo com prazo rígido primeiro)

**Corrigida na rodada 2.** Na rodada 1: As referências da Vita estão atrasadas há 7 dias, mas vêm depois do layout porque a parceria tem prazo flexível (ajuste registrado). Os follow-ups não têm processo; o tipo de prazo deles vem do dono (externo = rígido), regra do D-033 aplicada à tarefa avulsa (achado A-9).

| tipo | o_que | de_quem | prazo | contexto | tipo_prazo | dias_de_atraso |
|---|---|---|---|---|---|---|
| Tarefa | Follow-up | Odonto Prime | 2027-01-15 | externo | rigido | 5 |
| Ponto | Identidade visual — Layout do logo | Clínica X Odontologia | 2027-01-19 | externo | rigido | 1 |
| Tarefa | Pesquisar referências | Laboratório Vita | 2027-01-13 | externo | flexivel | 7 |
| Tarefa | Contatar prospects | Agência Exemplo | 2027-01-19 | interno | flexivel | 1 |

As referências da Vita estão atrasadas há 7 dias, mas vêm depois do layout porque a parceria tem prazo flexível (ajuste registrado). Os follow-ups não têm processo; o tipo de prazo deles vem do dono (externo = rígido), regra do D-033 aplicada à tarefa avulsa (achado A-9).

Tabelas usadas: contato, modelo_processo, modelo_tarefa, ponto_ancoragem, processo_aplicado, projeto, tarefa, versao_modelo_processo, versao_modelo_tarefa.

### P11 — Quem fez cada etapa da identidade visual da Clínica X, e quando?

| momento | quem | por_onde | etapa | mudanca |
|---|---|---|---|---|
| 2027-01-06T09:15:00Z | Sistema | evento | Pesquisar referências | bloqueada → pronta |
| 2027-01-07T09:03:00Z | Claude | mcp | Pesquisar referências | pronta → em_andamento |
| 2027-01-07T09:28:00Z | Claude | mcp | Pesquisar referências | em_andamento → concluida_por_ia |
| 2027-01-07T09:28:01Z | Sistema | evento | Ponto pA | inativo → aguardando_validacao |
| 2027-01-08T17:00:00Z | Marcos | ui | Ponto pA | aguardando_validacao → aprovado |
| 2027-01-08T17:00:01Z | Sistema | evento | Criar o logo | bloqueada → pronta |
| 2027-01-12T14:00:00Z | Marcos | ui | Criar o logo | pronta → em_andamento |
| 2027-01-18T16:50:00Z | Marcos | ui | Criar o logo | em_andamento → concluida |
| 2027-01-18T16:50:01Z | Sistema | evento | Ponto pB | inativo → aguardando_validacao |

É o objetivo central do D-001: em qualquer ponto de um processo, saber qual etapa foi feita, por quem e quando. A consulta parte das tarefas e dos pontos do processo e busca o histórico de cada um pelo índice, em vez de percorrer o histórico inteiro; o CROSS JOIN fixa essa ordem, para o planejador do SQLite não escolher outra (etapa 3, F-09).

Tabelas usadas: alvo, ator, evento_historico, modelo_tarefa, ponto_ancoragem, tarefa, versao_modelo_tarefa.

### P12 — O que mudou desde a última reunião?

| entidade | acao | quem | vezes | primeira | ultima |
|---|---|---|---|---|---|
| execucao | criar | Claude | 4 | 2027-01-20T09:05:10Z | 2027-01-20T10:25:00Z |
| sessao_agente | criar | Claude | 2 | 2027-01-20T09:05:00Z | 2027-01-20T10:20:00Z |
| item_sugestao | criar | Claude | 4 | 2027-01-19T18:45:00Z | 2027-01-20T09:41:00Z |
| sugestao | criar | Claude | 2 | 2027-01-19T18:45:00Z | 2027-01-20T09:41:00Z |
| item_validacao | criar | Sistema | 2 | 2027-01-20T09:40:00Z | 2027-01-20T09:40:00Z |
| notificacao | criar | Sistema | 1 | 2027-01-20T07:00:00Z | 2027-01-20T07:00:00Z |
| ocorrencia | criar | Sistema | 1 | 2027-01-20T03:00:00Z | 2027-01-20T03:00:00Z |
| tarefa | criar | Sistema | 1 | 2027-01-20T03:00:00Z | 2027-01-20T03:00:00Z |
| abertura_proposta | criar | Sistema | 1 | 2027-01-19T21:40:00Z | 2027-01-19T21:40:00Z |
| decisao | alterar | Marcos | 1 | 2027-01-19T19:00:01Z | 2027-01-19T19:00:01Z |
| decisao | criar | Marcos | 2 | 2027-01-19T19:00:00Z | 2027-01-19T19:00:00Z |
| nota | criar | Marcos | 1 | 2027-01-19T19:00:00Z | 2027-01-19T19:00:00Z |
| pergunta_aberta | criar | Marcos | 1 | 2027-01-19T19:00:00Z | 2027-01-19T19:00:00Z |

A última reunião encerrada foi em 19/01, às 18h. A lista mostra o que aconteceu depois: a sessão do Claude, as legendas, a sugestão dele e as tarefas do dia. O CROSS JOIN fixa a ordem: primeiro o histórico desde a reunião (pelo índice do momento), depois quem fez. Sem isso, com as estatísticas do PRAGMA optimize, o planejador lia o histórico inteiro de cada ator (etapa 3, F-09).

Tabelas usadas: ator, evento_historico, reuniao.

### P13 — O que está no backlog interno?

| processo | area | prioridade | data_meta |
|---|---|---|---|
| Estruturar processo novo | Administrativo | 1 | 2027-02-15 |
| Estruturar processo novo | Marketing | 2 | sem data-meta |

Processos sem âncora ficam fora do calendário, com prioridade e data-meta opcional (D-033).

Tabelas usadas: area_interna, contato, modelo_processo, processo_aplicado, versao_modelo_processo.

### P14 — Tudo sobre a Clínica X, numa tela

**Refeita na rodada 4** para as parcelas (D-041).

| o_que | nome | situacao |
|---|---|---|
| Oportunidade | Identidade + site | ganha |
| Proposta v1 | Clínica X | substituida |
| Proposta v2 | Clínica X | aceita |
| Contrato | Clínica X — identidade e site | vigente |
| Projeto | Identidade visual | em_andamento |
| Projeto | Site institucional | planejado |
| Processo | Onboarding de cliente (sem projeto) | concluido |
| Processo | Preparar pastas e acessos internos (sem projeto) | concluido |
| Processo | Identidade visual (projeto Identidade visual) | em_andamento |
| Processo | Site institucional (projeto Site institucional) | planejado |
| Parcela | Entrada (R$ 4400) | 2027-01-05 · paga |
| Parcela | Depois da entrega do logo (medição) (R$ 3300) | sem data · a receber |
| Parcela | Saldo final (R$ 3300) | 2027-03-15 · a receber |
| Compromisso | Apresentação do layout — Clínica X | 2027-01-20T14:00 |
| Entregável | Logo (Logo) | em_producao · previsto para 2027-02-19 |

*(mais 3 linhas)*

O onboarding aparece ligado direto à Clínica X, sem projeto, e os outros processos dentro dos projetos: é a regra do dono (P-1) funcionando. A consulta vem em dois grupos porque o D1 aceita no máximo 5 SELECTs ligados por UNION (achado da etapa 3, F-08); no sistema, a tela do cliente faz uma consulta por seção, num só lote.

Tabelas usadas: compromisso, contrato, entregavel, modelo_processo, nota, oportunidade, parcela, processo_aplicado, projeto, proposta, tipo_entregavel, versao_modelo_processo.

### P15 — Onde o agente falhou, e para onde a tarefa voltou?

| inicio | de_quem | tarefa | motivo_falha | modo_agora | estado_agora |
|---|---|---|---|---|---|
| 2027-01-11T09:10:00Z | Laboratório Vita | Pesquisar referências | Sem acesso ao conector de imagens de referência | manual | pronta |
| 2027-01-20T09:05:10Z | Clínica Y | Selecionar pauta | A saída veio fora do formato declarado: a pauta voltou vazia | ia | concluida_por_ia |

É a evidência para decidir o que automatizar (D-018): cada falha fica registrada com o motivo. Desde a D-054 (20/12/2026), a tarefa volta para a fila em modo IA até esgotar as tentativas e depois segue em modo manual: a Vita tinha 1 tentativa e foi para você; a pauta do post de 22/01 tinha 2, falhou na 1ª e o Claude a fez na 2ª.

Tabelas usadas: ator, contato, execucao, modelo_tarefa, processo_aplicado, tarefa, versao_modelo_tarefa.

### P16 — O que o agente recebe a partir do aviso nº 2?

| ordem | tipo | id | momento |
|---|---|---|---|
| 3 | tarefa_pronta | pa_agenda_y_fev_t1 | 2027-01-15T03:00:00Z |
| 4 | ponto_aprovado | pa_x_iv_pA | 2027-01-08T17:00:00Z |
| 5 | tarefa_pronta | pa_post_agencia_0121_t2 | 2027-01-19T18:00:00Z |
| 6 | tarefa_pronta | pa_post_y_estetica_0125_t2 | 2027-01-20T10:19:00Z |
| 7 | processo_iniciado | pa_onb_x | 2027-01-05T11:20:00Z |
| 8 | processo_iniciado | pa_acessos_x | 2027-01-05T11:20:00Z |
| 9 | processo_concluido | pa_onb_x | 2027-01-08T17:00:00Z |
| 10 | tarefa_falhou | pa_vita_iv_t1 | 2027-01-11T09:12:00Z |
| 11 | tarefa_falhou | pa_post_y_estetica_0122_t1 | 2027-01-20T09:05:40Z |

Cada aviso traz só o tipo e o identificador (D-023). O Claude busca o conteúdo pelo MCP. Desde 20/12/2026, o canal também recebe o começo e o fim dos processos e as falhas de tarefa (D-049, D-054).

Tabelas usadas: evento_sistema.

### P17 — Que sugestões esperam a minha aprovação?

| titulo | origem | estado_da_sugestao | itens_pendentes | o_que_mudaria |
|---|---|---|---|---|
| Remanejar a semana: layout da Clínica X atrasado | agente | pendente | 1 | alterar_prazo |

Só a sugestão de 20/01 espera você. A da reunião de 19/01 já foi decidida: dois itens aplicados e um rejeitado, por isso está parcialmente aprovada.

Tabelas usadas: item_sugestao, sugestao.

### P18 — Que processos usam a tarefa "Gerar legenda", e em que versão?

| modelo | versao_usada | versao_atual | estado | processos |
|---|---|---|---|---|
| Gerar legenda | 1 | 2 | concluido | 12 |
| Gerar legenda | 1 | 2 | em_andamento | 4 |
| Gerar legenda | 1 | 2 | planejado | 4 |

A tarefa ganhou a versão 2 em 15/01, que passou a ser a atual: vale para os processos aplicados daí em diante. Os que já existiam continuam na versão 1, guardada na cópia congelada de cada um (BM-03, Q-088).

Tabelas usadas: modelo_tarefa, processo_aplicado, tarefa, versao_modelo_tarefa.

### P19 — Tela de entregáveis filtrada: Clínica Y, janeiro

**Nova na rodada 3 (D-038).**

| data | titulo | tipo | servico | situacao | relacao | validade |
|---|---|---|---|---|---|---|
| 2027-01-04 | Post de 04/01 | Imagem | Social media | entregue | do pacote | — |
| 2027-01-06 | Post de 06/01 | Carrossel | Social media | entregue | do pacote | — |
| 2027-01-08 | Post de 08/01 | Imagem | Social media | entregue | do pacote | — |
| 2027-01-11 | Post de 11/01 | Vídeo | Social media | entregue | do pacote | — |
| 2027-01-13 | Post de 13/01 | Imagem | Social media | entregue | do pacote | — |
| 2027-01-14 | Vídeo de bastidores (cortesia) | Vídeo | Social media | entregue | extra: cortesia | — |
| 2027-01-15 | Post de 15/01 | Carrossel | Social media | entregue | do pacote | — |
| 2027-01-18 | Post de 18/01 | Imagem | Social media | entregue | do pacote | — |
| 2027-01-20 | Post de 20/01 | Imagem | Social media | pronto | do pacote | — |
| 2027-01-22 | Post de 22/01 | Carrossel | Social media | em_producao | do pacote | — |
| 2027-01-25 | Post de 25/01 | Vídeo | Social media | em_producao | do pacote | — |
| 2027-01-27 | Post de 27/01 | Imagem | Social media | previsto | do pacote | — |
| 2027-01-29 | Post de 29/01 | Carrossel | Social media | previsto | do pacote | — |
| 2027-01-30 | Post de 30/01 (veio de dezembro) | Imagem | Social media | previsto | do pacote | — |
| sem data | Dica de cuidados no verão | Imagem | Social media | pronto | reserva | válido até 2027-03-31 |

É a tela única de entregáveis (D-038) aberta a partir da página do cliente, com o filtro de cliente e mês. Aparecem os 13 do pacote (incluindo a imagem que veio de dezembro), o extra de cortesia e, no fim, a reserva. O filtro do mês é um intervalo de datas (entregue no mês, ou previsto no mês e ainda não entregue), para usar os índices (etapa 3).

Tabelas usadas: e, entregavel, entregavel_pacote, servico, tipo_entregavel.

### P20 — O que está na reserva (pronto, sem data)?

**Nova na rodada 3 (D-038).**

| de_quem | contexto | titulo | tipo | dias_parado | validade |
|---|---|---|---|---|---|
| Clínica Y | cliente | Dica de cuidados no verão | Imagem | 4 | 2027-03-31 |
| Agência Exemplo | interno | 5 sinais de que a clínica precisa de nova identidade | Carrossel | 3 | atemporal |
| Agência Exemplo | interno | Bastidores: como nasce um post | Vídeo | 3 | atemporal |

Os dois posts atemporais da empresa (o seu caso real) e um post de reserva da Clínica Y, que só vale até março.

Tabelas usadas: contato, entregavel, tipo_entregavel.

### P21 — Visão geral: o que está em aberto, por serviço, interno × externo

**Nova na rodada 3 (D-038).**

| contexto | servico | previstos | em_producao | prontos_com_data | na_reserva |
|---|---|---|---|---|---|
| externo | Identidade visual | 1 | 2 | 0 | 0 |
| externo | Sites e landing pages | 1 | 1 | 0 | 0 |
| externo | Social media | 3 | 2 | 1 | 1 |
| interno | Social media | 2 | 1 | 0 | 2 |

Todos os serviços no mesmo nível: identidade, sites e social media lado a lado, para clientes e para a empresa. Pede os estados em aberto pelo nome (IN), e não "tudo menos entregue e cancelado" (NOT IN), para usar o índice parcial dos abertos e não ler os entregues de todos os tempos (etapa 3).

Tabelas usadas: contato, entregavel, servico.

### P22 — Como foi fechado dezembro no pacote da Clínica Y?

**Refeita na rodada 4** para as parcelas (D-041).

| periodo | situacao | tipo | quantidade | decisao | justificativa | consequencia |
|---|---|---|---|---|---|---|
| 2026-12 | fechada | Imagem | -1 | passa | A clínica atrasou as fotos da equipe; a imagem sai em janeiro | virou "Post de 30/01 (veio de dezembro)", previsto para 2027-01-30 |
| 2026-12 | fechada | Vídeo | 1 | cobra | Vídeo extra de Natal pedido pela clínica | parcela "Vídeo extra de dezembro (cobrado no fechamento)" de R$ 250, prazo 2027-02-10 |

As decisões foram suas, no fechamento: a imagem que faltou foi para janeiro, e o vídeo extra cobrado virou uma parcela que você adicionou por JSON, ligada ao ajuste (Q-079, D-043).

Tabelas usadas: ajuste_medicao, entregavel, entregavel_pacote, medicao, parcela, tipo_entregavel.

### P23 — O que tenho a receber, e o que já foi pago em janeiro?

**Nova na rodada 4 (D-041 a D-043).**

| cliente | parcela | valor | prazo | situacao |
|---|---|---|---|---|
| Clínica X Odontologia | Entrada | 4400 | 2027-01-05 | paga em 2027-01-05 |
| Clínica Y | Mensalidade jan/27 | 2200 | 2027-01-10 | paga em 2027-01-11 |
| Clínica X Odontologia | Depois da entrega do logo (medição) | 3300 | sem data | a receber |
| Clínica Y | Campanha de verão (parcela única) | 1500 | 2027-01-15 | a receber |
| Clínica Y | Mensalidade fev/27 | 2200 | 2027-02-10 | a receber |
| Clínica Y | Vídeo extra de dezembro (cobrado no fechamento) | 250 | 2027-02-10 | a receber |

Todo o financeiro da D-041: cada parcela do contrato, com prazo e a marcação de paga. A parcela "depois da entrega do logo" aparece sem data: ela espera a medição (D-043). Só as parcelas de contrato: as da proposta nunca são cobradas e se acumulam a cada versão (etapa 3).

Tabelas usadas: contato, contrato, pa, parcela.

### P24 — Que parcelas venceram e não foram pagas?

**Nova na rodada 4 (D-041 a D-043).**

| cliente | contrato | parcela | valor | prazo | dias_de_atraso |
|---|---|---|---|---|---|
| Clínica Y | Clínica Y — campanha de verão (vigência acabando) | Campanha de verão (parcela única) | 1500 | 2027-01-15 | 5 |

Só a parcela da campanha de verão, que venceu em 15/01. As mensalidades pagas e as que ainda não venceram não aparecem.

Tabelas usadas: contato, contrato, parcela.

### P25 — Que contratos terminam nos próximos 30 dias?

**Nova na rodada 4 (D-041 a D-043).**

| cliente | contrato | estado | fim | dias_ate_o_fim |
|---|---|---|---|---|
| Clínica Y | Clínica Y — campanha de verão (vigência acabando) | vigente | 2027-01-31 | 11 |

É o que alimenta o aviso de fim de vigência (D-041): uma regra de lembrete sobre o fim do contrato. A antecedência de 30 dias está na Q-080 (configurável). Renovação e reajuste são manuais.

Tabelas usadas: contato, contrato.

### P26 — Que parcelas esperam uma medição, e o que falta entregar?

**Nova na rodada 4 (D-041 a D-043).**

| cliente | parcela | valor | quando | medicao | espera_a_entrega_de |
|---|---|---|---|---|---|
| Clínica X Odontologia | Depois da entrega do logo (medição) | 3300 | apos_entrega | aberta | Logo (em_producao) |

Contrato sem recorrência (D-043): a parcela vence depois da medição, e a medição espera a entrega do logo. Quando o logo for entregue, o sistema avisa; quem fecha a medição é você, e o prazo da parcela vira a data do fechamento (Q-084).

Tabelas usadas: contato, contrato, entregavel, medicao, medicao_entregavel, parcela.

### P27 — Em que pontos os testes automáticos rodaram, e o que aconteceu?

**Nova na rodada 4 (D-041 a D-043).**

| ponto | hook | tentativa | resultado | motivo | estado | liberado_por |
|---|---|---|---|---|---|---|
| pa_post_agencia_0119_pA | Legenda dentro das regras | 1 | falhou | Legenda com 2.431 caracteres (máximo 2.200) | aprovado | sistema |
| pa_post_agencia_0119_pA | Legenda dentro das regras | 2 | passou |  | aprovado | sistema |

Os testes vêm desligados; só este ponto tem, porque foi configurado (D-042). O hook devolveu a legenda, o Claude corrigiu, o hook passou, e o sistema liberou o ponto, que não tem itens manuais.

Tabelas usadas: ator, ponto_ancoragem, resultado_teste.

### P28 — Como foram os meses fechados? (do fechamento mensal)

**Nova na rodada 3 (D-038).**

| periodo | indicador | valor |
|---|---|---|
| 2026-11 | em_atraso_centavos | 0 |
| 2026-11 | entregues | 0 |
| 2026-11 | entregues_no_prazo | 0 |
| 2026-11 | extras | 0 |
| 2026-11 | falhas_agente | 0 |
| 2026-11 | leads_novos | 1 |
| 2026-11 | negociacoes_ganhas | 1 |
| 2026-11 | negociacoes_perdidas | 0 |
| 2026-11 | propostas_enviadas | 1 |
| 2026-11 | recebido_centavos | 0 |
| 2026-11 | tarefas_concluidas_agente | 1 |
| 2026-11 | tarefas_concluidas_voce | 0 |
| 2026-11 | valor_ganho_centavos | 2640000 |
| 2026-12 | em_atraso_centavos | 0 |
| 2026-12 | entregues | 12 |

*(mais 11 linhas)*

O sistema fechou novembro em 01/12 e dezembro em 01/01 (D-046). A tela de indicadores lê só desta tabela: são 13 números por mês, mais os recortes. Produção conta pela data da entrega; financeiro, pela data em que o dinheiro chegou.

Tabelas usadas: indicador_mensal.

### P29 — Como está o mês em andamento? (calculado na hora)

**Nova na rodada 3 (D-038).**

| leads_novos | propostas_enviadas | negociacoes_ganhas | negociacoes_perdidas | valor_ganho_centavos | recebido_centavos | em_atraso_centavos | entregues | entregues_no_prazo | extras | tarefas_concluidas_voce | tarefas_concluidas_agente | falhas_agente |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 2 | 2 | 0 | 0 | 660000 | 150000 | 13 | 13 | 1 | 10 | 5 | 2 |

As mesmas contas do fechamento, só com o mês de janeiro até hoje. O atraso conta o que venceu até hoje e não foi pago: a parcela da campanha de verão (R$ 1.500). No dia 1º de fevereiro, o sistema grava estes números na tabela de indicadores.

Tabelas usadas: ator, contato, contrato, entregavel, entregavel_pacote, evento_historico, execucao, oportunidade, parcela, proposta.

### P30 — Todos os pontos em aberto, com o preparo, os vencidos primeiro

**Nova na rodada 4 (D-048 a D-054, 20/12).**

| ponto | de_quem | estado | prazo | situacao | recomendacao | preparado_em |
|---|---|---|---|---|---|---|
| Identidade visual — Layout do logo | Clínica X Odontologia | aguardando_validacao | 2027-01-19 | vencido | Aprovar: Os dois itens do ponto estão atendidos; a apresentação de hoje confirma com a cliente | 2027-01-20T07:04:00Z |
| Gerar post — Revisão do post | Clínica Y | aguardando_validacao | 2027-01-21 | no prazo | Aprovar: Segue o tom de voz e a arte usa a identidade da marca | 2027-01-20T09:40:00Z |

D-053: todo ponto em aberto é uma pendência, com ou sem prazo, até você decidir; nada se decide sozinho. O preparo do Layout do logo foi gravado pela rotina das 7h; o da Revisão do post, pelo agente na mesma sessão em que fechou o trecho, antes de parar no ponto. A varredura (sem modelo) usa esta mesma consulta.

Tabelas usadas: contato, modelo_processo, ponto_ancoragem, processo_aplicado, versao_modelo_processo.

### P31 — Que processos ligados estão prontos para começar?

**Nova na rodada 4 (D-048 a D-054, 20/12).**

| processo | de_quem | depende_de | tipo | folga_dias | pode_comecar_em |
|---|---|---|---|---|---|
| Estruturar processo novo | Agência Exemplo | Onboarding de cliente | termino_inicio | 3 | 2027-01-11 |

D-049: o onboarding da Clínica X terminou em 08/01; com a folga de 3 dias, "Estruturar processo novo" pode começar desde 11/01. O site da Clínica X não aparece: ele espera a identidade visual terminar (término → início, +2 dias). A ligação do onboarding com "Preparar pastas e acessos internos" (início → início) já se cumpriu no dia 05/01. No sistema, quem começa o processo é a regra do núcleo, que grava quando a ligação se cumpriu.

Tabelas usadas: comeco, contato, evento_sistema, fim, ligacao_processo, modelo_processo, processo_aplicado, versao_modelo_processo.

## Retiradas na rodada 4 (D-041)

| # | Pergunta ou regra | Por quê |
|---|---|---|
| P05 | Quanto entra e quanto sai em janeiro? | Fluxo de caixa e contas saíram do sistema (D-041). O que sobra está na P23. |
| P06 | Qual a margem do projeto Identidade visual da Clínica X? | Custos e margem saíram do sistema (D-041). |
| P07 | Quanto investi em parcerias? | Custos saíram do sistema (D-041). |
| R07 | A mensalidade de um mês nunca é lançada duas vezes | Não há mais lançamentos nem geração automática: as mensalidades são parcelas cadastradas à mão (Q-078). |
| R18 | Todo extra cobrado no fechamento virou um lançamento | Não há mais lançamentos. Desde a D-043, o extra cobrado vira uma parcela que você adiciona (ver P22). |

## As regras

| # | Regra | Como testei | Rodada 1 | Rodada 2 | Rodada 3 | Rodada 4 | Quem garante |
|---|---|---|---|---|---|---|---|
| R01 | Uma rotina nunca gera duas ocorrências no mesmo período | Tentei criar uma 2ª ocorrência da prospecção na semana 3 | ✅ | ✅ | ✅ | ✅ | banco (chave única) |
| R02 | O mesmo evento nunca aplica o mesmo gatilho duas vezes | Tentei aplicar o onboarding de novo para o mesmo pagamento | ❌ | ✅ | ✅ | ✅ | banco (chave única) |
| R03 | Processo dentro de um projeto tem o mesmo dono do projeto | Procurei processos com dono diferente do dono do projeto | ✅ | ✅ | ✅ | ✅ | núcleo (caso de uso) |
| R04 | Trabalho da empresa sempre tem área | Procurei processos, tarefas e rotinas da empresa sem área | ✅ | ✅ | ✅ | ✅ | núcleo (caso de uso) |
| R05 | Só uma proposta aceita por oportunidade | Tentei marcar a versão 1 da Clínica X como aceita também | ✅ | ✅ | ✅ | ✅ | banco (chave única parcial) |
| R06 | Existe uma única empresa (contato interno) | Tentei criar um segundo contato interno | ✅ | ✅ | ✅ | ✅ | banco (chave única parcial) |
| R08 | Item comercial pertence a uma proposta ou a um contrato (exatamente um) | Tentei criar um item sem proposta e sem contrato | ❌ | ✅ | ✅ | ✅ | banco (CHECK) |
| R09 | Tarefa avulsa sempre tem dono | Tentei criar uma tarefa sem processo e sem dono | ❌ | ✅ | ✅ | ✅ | banco (CHECK) |
| R10 | Um lead sem conta pode receber o link da proposta | Tentei criar o link da proposta da Derma Sul, que ainda não tem conta | ❌ | ✅ | ✅ | ✅ | banco |
| R11 | Só uma pessoa libera ponto, ou o sistema num ponto com testes configurados | Procurei pontos liberados por quem não é pessoa sem testes ligados, com itens manuais ou com algum hook falhando | ✅ | ✅ | ✅ | ✅ | núcleo (caso de uso) |
| R12 | Nada se apaga de verdade | Conferi se toda tabela de registro tem 'excluído em' (as outras são só de inclusão: nunca mudam) | ✅ | ✅ | ✅ | ✅ | banco (estrutura) |
| R13 | Toda criação fica no histórico | Procurei tarefas sem o evento de criação | ✅ | ✅ | ✅ | ✅ | núcleo (mesma transação) |
| R14 | Tarefa do agente em andamento está sempre reservada | Procurei tarefas de IA em andamento sem reserva | ✅ | ✅ | ✅ | ✅ | núcleo (escrita condicional, BM-07) |
| R15 | Todo extra tem um motivo | Tentei registrar um extra sem motivo | — | — | ✅ | ✅ | banco (CHECK) |
| R16 | Um entregável tem no máximo um complemento de publicação | Tentei criar uma 2ª publicação para o post de 18/01 | — | — | ✅ | ✅ | banco (chave única) |
| R17 | Um período de um pacote tem um só fechamento | Tentei abrir uma 2ª medição de janeiro para o pacote da Clínica Y | — | — | ✅ | ✅ | banco (chave única) |
| R20 | Um mês fechado tem um número só por indicador | Tentei gravar de novo o total de entregues de dezembro | — | — | — | ✅ | banco (chave única parcial) |
| R19 | Parcela paga sempre tem a data do pagamento | Tentei marcar a mensalidade de fevereiro como paga sem data | — | — | — | ✅ | banco (CHECK) |
| R21 | Uma ligação entre processos nunca liga um processo a ele mesmo nem forma um ciclo | Tentei ligar a identidade visual a ela mesma e procurei ciclos nas ligações | — | — | — | ✅ | banco (CHECK) e núcleo (sem ciclo) |
| R22 | Camada rasa: quem nasce de efeito ou ligação sobe um nível, até o máximo das Configurações | Tentei gravar um nível negativo e procurei processos fora da regra do nível | — | — | — | ✅ | banco (CHECK) e núcleo |
| R23 | Tarefa que falha volta para a fila em modo IA até esgotar as tentativas, e depois segue em modo manual | Comparei as falhas da IA de cada tarefa com as tentativas usadas e o modo | — | — | — | ✅ | núcleo (caso de uso) |

## Etapa 3: no D1, com três anos de histórico

As mesmas perguntas e regras rodaram no D1 local (o mesmo motor da Cloudflare), num banco criado pelas migrações do modelo físico: 49 de 49, com as mesmas respostas.
Com 154.082 registros fictícios (três anos), as consultas do dia a dia leem o mesmo número de linhas que com um mês, e um dia de uso estimado gasta
2,4% das linhas lidas e 2,46% das escritas do plano gratuito. Detalhes em `MODELO_FISICO.md`.

## Como repetir

```bash
cd prototipo_validacao
python3 gerar_banco.py                 # schema.sql a partir do modelo lógico
python3 dados_janeiro_2027.py          # teste.db com o mês de teste
python3 perguntas.py teste.db rodada4.json
python3 build_relatorio.py             # este relatório e validacao.html
```

O banco de teste é descartável: não é o modelo físico (etapa 3).
