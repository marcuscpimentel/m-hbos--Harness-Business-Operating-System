# Compatibilização geral do pacote

**Início:** 16/12/2026 · **Situação:** ✅ concluída em 16/12/2026 (rodadas 0 a 8, mais a segunda passada). Pacote 1.49.

**Objetivo:** o pacote inteiro dizendo a mesma coisa. Nada contradiz uma decisão validada; toda proposta está marcada como proposta; nada pendente fica escondido.

## Regras para resolver um conflito

1. **A decisão validada mais recente vence.** O texto vigente fica na `ESPECIFICACAO_TECNICA.md`; o `DECISOES.md` guarda o histórico e as razões.
2. **Uma proposta não muda o que já foi validado:** ela só fica marcada como proposta.
3. **Quando não dá para saber qual vale, o conflito vai para o usuário.** O Claude não decide.
4. **Nos textos históricos do `DECISOES.md`, os nomes antigos ficam** (regra da D-037). Quando uma decisão foi mudada depois, ganha uma nota curta apontando quem mudou.

## Rodadas

| # | O que cruza | Situação |
|---|---|---|
| 0 | Inventário das decisões | ✅ concluída |
| 1 | Decisões entre si | ✅ concluída: notas em 16 decisões, 4 cabeçalhos e 4 linhas do índice corrigidos |
| 2 | Decisões × especificação | ✅ concluída: `ESPECIFICACAO_TECNICA.md` revista seção por seção; §5 virou resumo que aponta para o modelo; nova §18.7 (entregáveis) |
| 3 | Decisões × modelo de dados | ✅ concluída: financeiro do modelo reduzido às parcelas (D-041, Q-077, Q-078); o bloco virou "Contratos e pagamentos"; esquema e página do modelo gerados de novo (61 coisas). Ficam em aberto só os pontos da Q-079, da Q-080 e da C-31, marcados no modelo |
| 4 | Formato de processos | ✅ concluída: `MODELO_PROCESSOS_E_TAREFAS.md` revisto; exemplos refeitos com dono, agendamento e entregável; os JSON foram conferidos (todos válidos) |
| 5 | Vocabulário | ✅ concluída: método, glossário, matriz e módulos sem "pacote de alterações", "contexto", "modo assistido", "pronta para IA" e "financeiro"; os textos históricos (decisões e atas) ficam como estão |
| 6 | Perguntas × decisões | ✅ concluída: 7 respostas antigas ganharam nota do que mudou depois; Q-080 corrigida; nova Q-083 (gatilho de parcela); resumo do topo atualizado. Nenhum documento atual trata como aberta uma pergunta já respondida |
| 7 | Protótipo de validação | ✅ concluída: banco de teste gerado de novo do esquema atual; dados, perguntas e regras ajustados à D-041; rodada 4 do protótipo: **39 de 39** |
| 8 | Índice, módulos, matriz e páginas | ✅ concluída: `MODULOS.md` com as situações de hoje; índice com a `COMPATIBILIZACAO.md` e o modelo conceitual na ordem de leitura; versão 1.49; páginas do modelo e da validação atualizadas |

**Quando parar:** quando uma passada completa, da rodada 1 à 8, não encontrar nenhum conflito novo.

**Segunda passada (varredura geral):** procurou de novo, em todos os documentos atuais, os termos velhos, as perguntas respondidas tratadas como abertas, as referências a seções e os rótulos [VALIDADO]/[PROPOSTA] contra o índice de decisões. Achou mais dois pontos (C-55 e C-56), corrigidos. **A terceira conferência não achou nada novo:** a compatibilização parou aí. O que sobra são as decisões do usuário, abaixo.

## Rodada 0 — Inventário das 42 decisões

Cada decisão foi lida inteira. "Mudada depois por" aponta as decisões posteriores que alteram alguma parte dela. "Na especificação" diz se a especificação cita a decisão.

| Decisão | Situação consolidada | Mudada depois por | Na especificação | Achado |
|---|---|---|---|---|
| **D-001** Escopo: o sistema completo da empresa | Validada (direção) | D-031 (administrativo = processos), D-041 (custos fora) | sim | C-01 ✅ |
| **D-002** Cloudflare como infraestrutura | Validada | — | sim | — |
| **D-003** Plano: começar no gratuito e subir para o Workers Paid (US$  | Validada | — | sim | — |
| **D-004** Sem espelho no Supabase | Validada | — | sim (§15, rodada 2) | — |
| **D-005** O sistema é desenhado para ser operado também por agentes | Validada (diretriz) | D-027 resolveu o conflito com a I-18 | sim | C-02 ✅ |
| **D-006** Comunicação do agente com o sistema: um MCP próprio, como ca | Proposta aceita | — | sim | — |
| **D-007** Cenário 1: o Claude Code (conta Pro) como "cérebro", conecta | Proposta aceita | D-021 e D-023 (mecanismo oficial) | sim | — |
| **D-008** Sempre organizado, sem depender do computador: três camadas | Validada | D-023 (acionamento) | sim | — |
| **D-009** Princípio: "regra é do sistema, julgamento é do Claude" | Validada | — | sim | — |
| **D-010** A reunião assistida entra no MVP | Validada (MVP) / desenho em proposta | D-037 ("pacote de alterações" → "sugestão"; o texto histórico fica, por regra da D-037) | sim | — |
| **D-011** Referência oficial de UX | Validada | — | sim | — |
| **D-012** Método de organização das especificações | Validada | — | **não** | — |
| **D-013** Processos com pontos de ancoragem (sem concorrência) | Validada (conceito) | D-042 (proposta: testes nos pontos) | sim | — |
| **D-014** Vocabulário de processos e tarefas | Nomes validados; separação tarefa × item de validação adotada na ata de 07/12 | — | sim | C-03 ✅ |
| **D-015** Prazos padrão no Modelo, editáveis na aplicação | Validada (direção) | D-033 (agendamento) | sim | — |
| **D-016** A tarefa como "contrato" automatizável: manual, assistida ou | Validada (direção) | D-029 (modo por tarefa) | sim | — |
| **D-017** "Tudo é processo": interno e externo, contínuo e recorrente | Validada | D-037 (dono do trabalho), D-033 | sim | — |
| **D-018** Modo assistido como "roteiro guiado" e entradas obrigatórias | Direção do usuário; itens validados na D-031 (resposta 16) | — | sim | C-04 ✅ |
| **D-019** Conectores do Claude como forma de execução dos passos | Validada (conectores no nível da tarefa) | D-029 (modo por tarefa, não por passo), D-032 e D-037 (Drive) | sim | C-05 ✅ |
| **D-020** Como o sistema aciona o Claude para executar tarefas (sem AP | Proposta, superada em parte | D-023 (mecanismo), D-027 e D-029 (estados e fila) | sim | C-06 ✅ |
| **D-021** Executor local: Claude Code no computador do usuário process | Validada (fechamento de 07/12: canal das 9h às 17h) | D-023 (texto de referência) | sim (§18.4, rodada 2) | C-07 ✅ |
| **D-022** Caminho recomendado para o contexto real do usuário (síntese | Proposta, superada | D-023 (acionamento), D-026 (escopo do MVP) | **não** | C-08 ✅ |
| **D-023** Mecanismo oficial de acionamento e controle de acesso do Cla | Validada | — | sim | C-09 ✅ |
| **D-024** Registros alterados por processos e processos disparados por | Direção do usuário / proposta | D-041 (não há mais Lançamento) | sim | C-10 ✅ |
| **D-025** Tudo o que é configurável fica nas Configurações do sistema | Validada | D-038 (medição), D-041, D-042/P13 (configuração no processo) | sim | C-11 ✅ |
| **D-026** Escopo do MVP e ordem de implementação | Validada | D-034 (páginas da proposta na Área do cliente), D-040, D-041 | sim | C-12 ✅ |
| **D-027** Validação dos itens que bloqueavam o código | Validada | D-037 (estado dispensada), D-042 (proposta: estado parado) | sim | C-13 ✅ |
| **D-028** Método de implementação | Validada | — | sim (§14, rodada 2) | — |
| **D-029** Modo de execução por tarefa e contexto acessível a pessoa e  | Validada | — | sim | — |
| **D-030** Social media: registro de publicações e histórico inteligent | Direção do usuário / desenho em proposta | D-038 (publicação vira complemento do entregável) | sim | C-14 ✅ |
| **D-031** Comercial flexível e respostas do levantamento comercial e f | Validada | D-032 (Skills), D-041 (financeiro, reajuste e renovação manuais) | sim | C-15 ✅ |
| **D-032** Toda tarefa tem Skills associadas | Validada (direção) | D-037 (o Drive pode ser usado; só o app para computador fica fora) | sim | C-16 ✅ |
| **D-033** Agendamento de processos: âncora, direção e tipo de prazo | Validada em 08/12 (nota "Validação e complemento") | D-037 (dono), D-038 (agenda cria entregáveis) | sim | C-17 ✅ |
| **D-034** Portal de aprovação do cliente: futuro, com o terreno prepar | Validada (Área do cliente: app à parte, fora do MVP do sistema principal) | — | sim | C-18 ✅ |
| **D-035** Resultados dos benchmarks da fase 1 | Proposta; Q-062 e Q-063 validadas | — | **não** | — |
| **D-036** Acoplamento fraco, funções separadas, injeção de dependência | Validada | — | sim | — |
| **D-037** Respostas do usuário ao modelo conceitual (versão 2) | Validada | item 8 substitui a frase do item 5 sobre o nome da tela | sim | C-19 ✅ |
| **D-038** Entregável como unidade comum, reserva, previsão por pacote  | Validada | D-041 e Q-077 (não há mais lançamento para o extra cobrado) | sim (§18.7, rodada 2) | C-20 ✅, C-22 ✅ |
| **D-039** Gestão de referências visuais e criativas | Substituída | D-040 | **não** | — |
| **D-040** A gestão de referências fica fora do sistema | Validada | — | sim | — |
| **D-041** Fronteira do sistema: o que fica fora | Validada; Q-077 e Q-078 respondidas; Q-079 e Q-080 abertas | — | sim | — |
| **D-042** Testes automáticos nos pontos de ancoragem | Proposta; o princípio P13 é diretriz do usuário | — | sim | C-21 ✅ |

## Achados

✅ corrigido · ◐ corrigido em parte (o resto fica para a rodada indicada)

| # | Achado | Rodada |
|---|---|---|
| C-01 ✅ | D-001 põe "controle de custos e gestão administrativa" no escopo; a D-031 tirou o módulo administrativo e a D-041 tirou os custos. Sem nota. | 1 |
| C-02 ✅ | D-005 mostra um conflito com a I-18 que a D-027 já resolveu. Sem nota. | 1 |
| C-03 ✅ | D-014: o cabeçalho diz "proposta" para a separação tarefa × item de validação, mas a ata de 07/12 registra a adoção e o pacote inteiro usa assim. | 1 |
| C-04 ✅ | D-018: o índice diz "proposta", mas a D-031 (resposta 16) validou o roteiro guiado e as entradas obrigatórias. | 1 |
| C-05 ✅ | D-019 diz que o modo vale "por passo"; a D-029 mudou para "por tarefa". O conector do Drive também foi mudado pela D-032 e pela D-037. Sem nota. | 1 |
| C-06 ✅ | D-020 usa estados ("pronta para IA", "aguardando revisão") que a D-027 e a D-029 substituíram. Sem nota. | 1 |
| C-07 ✅ | D-021: o índice diz "validada" e o cabeçalho diz "proposta"; o fechamento de 07/12 validou o canal das 9h às 17h. | 1 |
| C-08 ✅ | D-022 deixa o Telegram e o canal "para depois"; a D-023 os pôs no mecanismo oficial. Sem nota. | 1 |
| C-09 ✅ | D-023 libera "apenas as ferramentas MCP do mHBOS"; a D-019 prevê conectores por tarefa. Conferir como a especificação (§8) concilia as duas. | 1 e 2 |
| C-10 ✅ | D-024: os efeitos de tarefa citam "Lançamento", que sai do modelo pela D-041. | 1 e 3 |
| C-11 ✅ | D-025 lista "regra de faturamento" na medição (mudada pela D-038 e pela D-041). Também falta a nota de que o comportamento do processo fica no próprio processo (P13). | 1 |
| C-12 ✅ | D-026 põe no MVP "todo o comercial (… financeiro …)" e as páginas da proposta. A D-041 reduziu o financeiro, a D-040 tirou as referências e a D-034 levou as páginas para a Área do cliente. Sem nota. | 1 |
| C-13 ✅ | D-027 lista os estados da tarefa sem o `dispensada` da D-037. | 1 |
| C-14 ✅ | D-030 descreve a Publicação com estados próprios e a medição contando publicações; a D-038 fez da publicação um complemento do entregável. Sem nota. | 1 |
| C-15 ✅ | D-031: a resposta 15 (Skills no Drive) foi substituída pela D-032, e a resposta 6 (reajuste e renovação configuráveis) pela D-041 (manuais). As parcelas "com gatilho" e a "recorrência por item" mudam com a Q-077 e a Q-078. Sem notas. | 1 |
| C-16 ✅ | D-032: o título no índice ainda diz "sem conector do Google Drive", corrigido pela D-037. | 1 |
| C-17 ✅ | D-033: o cabeçalho diz "proposta", mas a decisão foi validada no mesmo dia. A agenda "cria Publicações" virou "cria entregáveis" (D-038). | 1 |
| C-18 ✅ | D-034: o cabeçalho diz "proposta"; as conclusões foram validadas. | 1 |
| C-19 ✅ | D-037: o item 5 diz que a tela mantém o nome "Rotinas e Execuções"; o item 8 a renomeou para "Rotinas". | 1 |
| C-20 ✅ | D-038: "um extra cobrado gera um lançamento a receber"; não há mais lançamento (D-041, Q-077). Depende da Q-079. | 1 e 3 |
| C-21 ✅ | D-042 é proposta, mas o princípio P13 que veio dela é diretriz do usuário e já está na especificação. Separar as duas coisas. | 1 |
| C-22 ✅ | A especificação não tem nada da D-038 (entregável, reserva, previsão por pacote, fechamento do período, tela única com filtros). | 2 |
| C-23 ✅ | Especificação §14: "propostas com 3 assets públicos" no MVP do sistema principal; pela D-034, as páginas são da Área do cliente, e o sistema só entrega os dados pela API. | 2 |
| C-24 ✅ | A especificação ainda lista a Q-016 como aberta ("proposta: só pessoas"). | 2 |
| C-25 ✅ | `MODULOS.md`: situações velhas (Clientes com o aviso da Q-012 já respondida; Comercial, Contratos e Medição "em levantamento"; Área do cliente "Novo · MVP"; Fundação com "pacotes de alterações"). | 8 |
| C-26 ✅ | `METODO_IMPLEMENTACAO.md` lista a máquina de estados do "Pacote de alterações" (hoje "Sugestão"). | 5 |
| C-27 ✅ | O modelo de dados ainda tem Lançamento, Recorrência financeira, Categoria financeira e Conta financeira (D-041, Q-077, Q-078). | 3 |
| C-28 ✅ | O protótipo de validação usa lançamentos e a regra "só uma pessoa libera ponto". Refazer depois da rodada 3. | 7 |
| C-29 ✅ | D-016 fala em três modos (manual, assistida, automatizada); a D-029 fixou dois (manual ou IA). D-017 fala em "contexto"; a D-037 mudou para "dono". Sem notas. *(achado na rodada 1)* | 1 |
| C-30 ✅ | Especificação §8.5: "o **passo** cai para o roteiro guiado"; pela D-029, é a **tarefa** que volta como manual. *(achado na rodada 1)* | 2 |
| C-31 → Q-083 | O gatilho de parcela ("na aprovação do ponto X", D-031 e achado C-02 do modelo) não aparece na resposta da Q-077 (parcela = valor, prazo, pago, data). Precisa ser confirmado junto com a Q-079 e a Q-080. *(achado na rodada 1)* | 3 |
| C-32 ✅ | Especificação: cabeçalho "versão 1.0", §1 com "gestão completo" e P11 com reajuste configurável; a D-041 mudou os três. | 2 |
| C-33 ✅ | Especificação usava "proposta" para o que o Claude sugere (P3, §4, §7, §9, §12, §17, ferramentas `propor_*`, campo `ref_proposta`); pela D-037 é "sugestão". | 2 |
| C-34 ✅ | Especificação §5: tabela de entidades velha ("Cliente: esquema a definir", "contexto", sem entregável, contrato, sugestão etc.). Virou um resumo por bloco que aponta para o `MODELO_CONCEITUAL.md`. | 2 |
| C-35 ✅ | Especificação §7: dizia que a Q-025 estava aberta; a D-025 fez dela configuração. Só os valores padrão seguem abertos. | 2 |
| C-36 ✅ | Especificação §16: pendências já respondidas (Q-050, Q-016, Q-003) e "módulos Custos e Administrativo". | 2 |
| C-37 ✅ | Especificação §18: Publicação com estado próprio, "contexto" interno/externo, "a agenda cria Publicações" e §18.6 dizendo "no MVP" e "fora do MVP" ao mesmo tempo. | 2 |
| C-38 ✅ | Especificação §11: o histórico não tinha o ator `cliente_externo` nem a origem `portal`, que o modelo tem (D-034). | 2 |
| C-39 ✅ | Especificação §13: faltavam a tela "Rotinas" (D-037) e a tela única de entregáveis (D-038). | 2 |
| C-40 ✅ | Modelo: o projeto "dava a receita" (margem), o contrato não tinha `pausado`, o diagrama do processo aplicado não tinha `dispensado`, e o evento "publicação planejada" e o "registro de origem" ainda falavam de publicação (D-038, D-041). | 3 |
| C-41 ✅ | Modelo: item comercial com recorrência (dia, renovação, reajuste) e parcela com forma de pagamento. Pela Q-077 e Q-078, a parcela tem só descrição, valor, prazo, paga e data, e nada é gerado sozinho; a recorrência do item virou periodicidade informativa. | 3 |
| C-42 ✅ | `LEVANTAMENTO_COMERCIAL.md` sem nota sobre o que mudou depois (lançamentos, páginas públicas, medição). | 3 |
| C-43 ✅ | A página publicada do modelo conceitual está com a versão antiga. Publicar de novo na rodada 8. | 8 |
| C-44 ✅ | Formato de processos: "contexto" no lugar de dono (D-037); executor por passo (D-029); faltavam `usa_skills` (D-032), `efeitos` (D-024) e o agendamento padrão (D-033); o exemplo do post usava um parâmetro "cliente" e uma data solta, e não o entregável (D-038); "tarefa bloqueada" no lugar de `aguardando_entrada` (D-027); as Q-037 a Q-040 apareciam como abertas. | 4 |
| C-45 ✅ | Modelo: a versão do Modelo de Processo tinha "contexto padrão", e os efeitos de tarefa citavam "criar publicações" (D-037, D-038). | 4 |
| C-46 ✅ | `METODO_IMPLEMENTACAO.md`: portal "no MVP", páginas públicas na API, Q-001 como pré-requisito (já respondida), fatias com "pacote de alterações", "Financeiro e medição configurável" e Área do cliente no MVP. | 5 |
| C-47 ✅ | Glossário: os três modos da D-016, "contexto do processo", fila "pronta para IA", tarefa "bloqueada", publicação com datas próprias, Área do cliente sem o "fora do MVP" e status "(proposta)" de itens já validados. | 5 |
| C-48 ✅ | Matriz do Marco 01: I-25 falava em "modo Assistido" e I-36 em "contexto interno". | 5 |
| C-49 ✅ | Perguntas respondidas com texto superado: Q-006 (financeiro), Q-010 e Q-024 (Skills no Drive), Q-027 e Q-057 (contexto), Q-046 (medição por parâmetros), Q-055 (sem conector do Drive). Ganharam nota. | 6 |
| C-50 ✅ | A Q-080 dizia que pausar suspende "as parcelas mensais"; pela Q-078 nada é gerado sozinho, então a pausa suspende só a produção. | 6 |
| C-51 ✅ | O gatilho de parcela (C-31) não tinha pergunta registrada. Virou a Q-083. | 6 |
| C-52 ✅ | O resumo no topo de `PERGUNTAS_ABERTAS.md` era de 07/12 e não citava as perguntas que hoje bloqueiam a etapa 2. | 6 |
| C-53 ✅ | Protótipo: o teste da regra R01 era barrado pela regra "exatamente um" e não chegava a testar a chave única da ocorrência. Corrigido; agora testa o que diz. | 7 |
| C-54 ✅ | Protótipo: os dados usavam o campo antigo "contexto padrão" na versão do Modelo de Processo (D-037). | 7 |
| C-55 ✅ | Segunda passada (varredura geral): o Anexo A do modelo ainda tinha R-22 (data ou gatilho), R-23 (recorrência por item), R-41 (medição configurável) e R-56 (contexto). | 2ª passada |
| C-56 ✅ | Segunda passada: a especificação marcava as notificações e o motor de lembretes como proposta, mas o Telegram foi validado na D-023 e o motor está no MVP validado (D-008, D-026); só a lista e os valores padrão seguem na Q-004. Faltava o aviso de fim de vigência na lista (D-041). | 2ª passada |

## Depende do usuário

**Respondido em 17/12/2026** (D-042 validada e D-043; aplicado no pacote 1.50):
- **Q-079:** sim. O extra cobrado vira parcela, à mão ou por JSON, ligada ao ajuste.
- **Q-080:** sim, como proposto.
- **Q-083:** a parcela vence por data. Contrato sem recorrência: medições em data do contrato ou depois de entregas, parciais ou totais. O gatilho saiu.
- **D-042:** validada, com os testes **desligados por padrão**.

- **Q-084:** sim. Na medição você marca as entregas que ela espera; quando acontecem, o sistema avisa; ao fechar, o prazo da parcela vira a data do fechamento.

**Nada mais depende do usuário** para a etapa 2.

## Depois da compatibilização (17/12/2026)

Ao aplicar as respostas, a mesma conferência rodou de novo nos documentos afetados: decisões, especificação, modelo e esquema, formato de processos, glossário, módulos, perguntas e protótipo. A rodada 4 do protótipo deu **41 de 41**. Não apareceu conflito novo.

## Etapa 2 (17/12/2026)

O gerador do modelo lógico confere sozinho, a cada execução, que o lógico e o conceitual batem (cada coisa, campo e ligação). Ao montar o lógico e gerar o banco de teste dele, apareceram e foram corrigidos:

| # | Achado | Onde |
|---|---|---|
| C-57 ✅ | Os estados da sugestão estavam no feminino no esquema conceitual e no protótipo, e no masculino na especificação §6. Ficou o masculino. | modelo, protótipo |
| C-58 ✅ | A D-037 exige motivo para dispensar processo e tarefa, mas não havia onde guardar o motivo. Entrou `motivo_dispensa` nos dois. | modelo |
| C-59 ✅ | O protótipo usava tipos de lembrete ("ponto aguardando", "follow-up") fora de uma lista fechada. A lista ficou fechada no modelo lógico. | modelo, protótipo |
| C-60 ✅ | Com o esquema rígido, vários testes de regra do protótipo seriam barrados por outra regra (campo obrigatório faltando). Agora cada teste só conta se for barrado pela regra certa. | protótipo |
| C-61 ✅ | O nome gerado `pergunta_aberto` virou `pergunta_aberta`; `tipo_id` virou `tipo_entregavel_id`. | modelo, protótipo |

**Validação (17/12/2026, Q-085):** o modelo lógico foi validado (D-044). A L-06 mudou na validação: em vez de recusar a segunda gravação e recarregar a tela, o sistema avisa e mostra as duas versões. Foi atualizada em `MODELO_LOGICO.md`, `DECISOES.md` (D-044), `ESPECIFICACAO_TECNICA.md` §13 e `GLOSSARIO.md`. Nenhum outro documento descrevia esse comportamento.

## Etapa 3 (17/12/2026)

O modelo físico foi conferido contra o modelo lógico (igual, coluna por coluna) e medido no D1 local com três anos de histórico (`MODELO_FISICO.md`). Apareceram e foram corrigidos:

| # | Achado | Onde |
|---|---|---|
| C-62 ✅ | O D1 aceita no máximo 5 SELECTs ligados por UNION; a P14 (página do cliente) tinha 9 e falhou. A pergunta foi dividida em dois grupos, e a regra virou a F-08. | protótipo, modelo físico |
| C-63 ✅ | A migração que recria tabela, como o drizzle-kit a escreve (`PRAGMA foreign_keys=OFF`), falha no D1 com dados ligados. O `ajustar_migracoes.mjs` troca por `defer_foreign_keys` (F-10), testado com dados. | modelo físico |
| C-64 ✅ | 9 perguntas liam o histórico inteiro quando só precisavam do que está aberto ou do período atual (15,8% do gratuito por dia). Reescritas com as regras da F-09 e com 4 índices novos no modelo lógico; caiu para 1,6%. | protótipo, modelo lógico |
| C-65 ✅ | As estatísticas do `PRAGMA optimize` pioraram a P12 (83 → 68 mil linhas) e a P21 (73 → 9 mil). Resolvido com ordem fixa (CROSS JOIN) e índice parcial dos abertos; toda consulta-chave passou a ser medida com e sem estatísticas. | protótipo, modelo lógico |
| C-66 ✅ | As parcelas da proposta ficam na mesma tabela das do contrato (L-09) e se acumulam a cada versão, nunca pagas; entravam nas buscas de "a receber". Os índices de `parcela` passaram a valer só para parcelas de contrato, e as consultas filtram `contrato_id`. O modelo continua o mesmo. | modelo lógico, protótipo |
| C-67 ✅ | O `MODELO_LOGICO.md` §9 punha os testes de contrato dos repositórios na etapa 3, mas eles dependem das portas (fase 2). Foram para a fase 3. | modelo lógico |
| C-68 ✅ | A D-044 citava 3 perguntas que liam a tabela inteira (P04, P09, P21), aceitas na época. Agora usam índice; a D-044 ganhou uma nota e o `verificar_indices.py` não tem mais exceções. | decisões, modelo lógico |
| C-69 ✅ | O formato do modelo lógico não tinha índice parcial. Passou a ter, e o gerador confere as colunas da condição. | modelo lógico |

**Validação (17/12/2026, Q-086):** o modelo físico foi validado (D-045), exceto a taxa do funil pelos últimos 90 dias. O usuário a trocou por um fechamento mensal de indicadores para toda a parte de dados (D-046). A pergunta P04 continua com a janela de 90 dias só até a tabela do fechamento entrar no modelo; a nota dela diz isso.

**Fechamento mensal (17/12/2026, Q-087, D-046):** a tabela `indicador_mensal` entrou nos três modelos (conceitual, lógico e físico) e no protótipo. Conferido:

| # | Achado | Onde |
|---|---|---|
| C-70 ✅ | A P04 usava uma janela de 90 dias provisória. Agora lê a taxa dos 3 últimos meses fechados da tabela de indicadores e calcula só o mês em andamento. | protótipo |
| C-71 ✅ | A Q-078 ("as mensalidades não são geradas sozinhas") não conflita com o fechamento automático: o fechamento grava números calculados, não registros de negócio. | decisões |
| C-72 ✅ | A D-043 (medição de entrega: a parcela vence no fechamento da medição) e a D-046 (financeiro pela data do recebimento) se completam: a medição diz quando a parcela vence; o indicador conta quando ela foi paga. | decisões |
| C-73 ✅ | A primeira medida do mês em andamento leu 72 mil linhas com três anos de histórico. Três contas liam o histórico inteiro; foram corrigidas (índices `proposta(enviada_em)` e `entregavel(entregue_em)`, e ordem fixa no histórico de tarefas). | modelo lógico, protótipo |

**Depende do usuário:** nada. A fase 1 está completa; antes da fase 2, a bateria de testes de conformidade (`TESTES_CONFORMIDADE.md`).

## Bateria de testes de conformidade (17/12/2026)

Pedida pelo usuário antes da fase 2 (`TESTES_CONFORMIDADE.md`, `testes/bateria.py`). Na primeira rodada, a bateria e a releitura acharam e foram corrigidos:

| # | Achado | Onde |
|---|---|---|
| C-74 ✅ | D-018: o índice dizia "validada" (D-031, resposta 16) e a seção dizia "detalhes em proposta". D-022: a seção não dizia que o escopo do MVP foi substituído pela D-026. | decisões |
| C-75 ✅ | Números velhos: o conceitual dizia 65 coisas e 65 tabelas, 479 campos e 140 relacionamentos (hoje 63, 466 e 131); o 00_LEIA_PRIMEIRO e o lógico diziam 24 perguntas e 17 regras (hoje 26 e 18). O lógico passou a ler os números das conferências. | conceitual, lógico, leia-primeiro |
| C-76 ✅ | A página da Referência de UX, aberta de dentro do pacote, não mostrava as imagens. O gerador passou a calcular o caminho a partir da pasta da página. | páginas |
| C-77 ✅ | F-03 dizia que a migração inicial pode ser gerada de novo "até o primeiro banco de verdade", o que ficava ambíguo com os bancos da fase 0. Agora: "até a primeira aplicação em produção". | modelo físico |
| C-78 ✅ | A lista de Configurações da D-025 não tinha o grupo Indicadores (D-046), e o desenho dos componentes (§4) não citava o fechamento mensal no Cron. | decisões, especificação |

## Fase 2, etapa 1: contratos (17/12/2026)

A prova dos contratos (`CONTRATOS.md` §6) passou todos os registros do protótipo pelos esquemas novos. Achou e foram corrigidos no protótipo (`prototipo_validacao/dados_janeiro_2027.py`):

| # | Achado | Onde |
|---|---|---|
| C-79 ✅ | Dinheiro em reais dentro do JSON: a operação sugerida "criar parcela" levava `valor: 250.00`. O modelo lógico diz centavos (L-03), e a regra agora vale também dentro do JSON (CT-11): `25000`. | protótipo, contratos |
| C-80 ✅ | Datas e horas sem o `Z` (53 registros) e datas sem hora em colunas de data e hora. L-04 já pedia UTC com `Z`; o banco de teste não conferia. Agora o protótipo grava com `Z`, e a data sem hora vira meio-dia UTC (`T12:00:00Z`), que cai no mesmo dia no fuso da empresa. Com isso, "há quantos dias" passou a dar um dia a menos (a Derma Sul aparecia 5 dias parada, e não 6): a conta subtraía instantes. As contas de dias (P04 e P20) passaram a usar o **dia do calendário no fuso da empresa** (L-04: prazos e contagens são dias). | protótipo |
| C-81 ✅ | Formatos JSON informais, escritos antes de existirem formatos: escopo da credencial como texto, operação como `{acao, ref}`, perguntas de formulário como lista de textos, respostas sem a chave da pergunta, blocos de página e condições comerciais soltos, recorrência e briefing sem estrutura. Todos convertidos para os formatos do `CONTRATOS.md` §5; a pergunta P17 passou a ler `$.op`. | protótipo |
| C-82 ✅ | Um id com acento (`tc_promoção`), que o formato de id não aceita (CT-03). O protótipo passou a tirar os acentos ao montar ids. | protótipo |

**Conferido de novo depois das correções:** 44 de 44 perguntas e regras no SQLite e no D1, com as mesmas respostas; medida com três anos de histórico; bateria completa (`TESTES_CONFORMIDADE.md`).

**Depende do usuário:** nada nesta etapa. A revisão dos contratos é na porta da fase 2.

## Fase 2, etapa 2: processos e tarefas (17/12/2026)

| # | Achado | Onde |
|---|---|---|
| C-83 ✅ | O `MODELO_PROCESSOS_E_TAREFAS.md` dizia que os nomes dos campos eram provisórios e mostrava formas antigas: `"tipo": "ponto_de_ancoragem"` (a tabela usa `ponto`), `"modelo"` (a sequência aponta para a versão: `versao_modelo_tarefa_id`), `origem` (a coluna é `origem_ancora`), `schema_version` dentro do JSON, campos de coluna (nome, versão, duração) dentro do JSON, ajustes com `alvos` em lista e `valor_dias`. Os exemplos foram reescritos no formato dos contratos (CT-14, CT-22, CT-25). | formato de processos |
| C-84 ✅ | A Biblioteca do protótipo estava vazia por dentro: as 24 versões de tarefa sem entradas, saídas e passos; os 9 processos sem ligações, sem parâmetros e com os pontos só pelo nome; as fontes sem caminhos; a tabela `versao_processo_fonte` vazia; os efeitos em texto solto (`{"cria": "proposta"}`). Escrita no formato novo (`prototipo_validacao/biblioteca.py`), com os parâmetros de cada processo aplicado, das rotinas e do gatilho. | protótipo |
| C-85 ✅ | Formatos de processo aplicado no protótipo: o valor do ajuste de tipo de prazo era um texto solto (`"flexivel"`), o de testes era o objeto dos testes sem envelope, e o acompanhamento dos testes era um objeto pelo nome do hook. Agora seguem o contrato (CT-25, CT-26); a regra R11 passou a ler `$.testes.liberar_sozinho`. | protótipo, regras |
| C-86 ✅ | A saída gravada de uma tarefa (`referencias`, do tipo link) era um texto ("link do quadro de referências"). A prova passou a conferir o tipo das saídas gravadas; o protótipo usa um link. | protótipo |
| C-87 ✅ | *(Resolvido pela Q-088: só existe a versão atual; ver C-89.)* **Duas leituras possíveis de como a versão nova de uma tarefa chega aos processos:** a tabela `versao_processo_sequencia` (D-044) prende a versão da tarefa na versão do processo, e a nota da pergunta P18 fala só dos processos que já existiam. O contrato segue a tabela (CT-15). A decisão é sua: **Q-088**. | decisões, protótipo |
| C-88 ✅ | Efeito de tarefa num trecho com ponto: o desenho dizia só "ao concluir". A agenda do mês criaria os posts antes de você aprovar a agenda. Cada efeito passou a dizer quando roda (CT-21). | formato de processos |

**Conferido de novo depois das correções:** 44 de 44 perguntas e regras no SQLite e no D1; medida com três anos de histórico; bateria completa.

## Q-088: só existe a versão atual (17/12/2026)

| # | Achado | Onde |
|---|---|---|
| C-89 ✅ | Com a resposta da Q-088, a tabela `versao_processo_sequencia` do modelo lógico (validado na D-044) prendia cada tarefa a uma versão. Passou a apontar para o Modelo de Tarefa (`modelo_tarefa_id`), que entra sempre na versão atual. A cópia congelada do processo aplicado passou a guardar a versão usada de cada tarefa. Ajustados: modelo conceitual (a ligação "sequência de" vai para o Modelo de Tarefa), lógico, físico (a migração inicial gerada de novo, F-03), contratos, formato de processos, especificação §11 e glossário. | modelos, contratos, documentos |
| C-90 ✅ | No protótipo, a Biblioteca era publicada em 05 e 06/12, mas processos foram aplicados em 28/11 e 01/12, antes de existir versão. A conferência nova ("a versão usada era a atual na aplicação") pegou isso. A Biblioteca passou a ser publicada em 20 e 21/11. | protótipo |

## Arquitetura do harness (18/12/2026)

As decisões D-048 a D-054 (validadas em 18/12, menos a D-052, em estudo na Q-090) foram conferidas contra o pacote inteiro. A regra 1 vale: a decisão validada mais recente vence.

| # | Achado | Onde |
|---|---|---|
| C-91 ✅ | A D-020 e o §8.2 diziam que o Claude encadeia as tarefas na mesma sessão. Com a D-051, isso virou uma opção por tarefa (`continua`); o padrão é sessão nova. Nota na D-020; §8.2 atualizado. | decisões, especificação |
| C-92 ✅ | A D-015 e o formato do ponto tratavam o prazo de validação como parte de todo ponto. Com a D-053, ele é opcional, e todo ponto em aberto é revisado pelo agente todo dia. §6, §10, formato de processos e glossário atualizados. | especificação, formato |
| C-93 ✅ | O documento de trabalho de 18/12 (Claude Doc) trazia ideias que o usuário corrigiu ou que conflitam com decisões validadas: "decisão padrão" quando o ponto vence (conflita com a Q-016), "fila só por regra" (corrigida: duas origens), "contexto mínimo" (corrigido: escolhido por tarefa), "erro" como estado do passo e "processo falhou" como gatilho (corrigido: o erro é da tarefa), "Sistema" como responsável de passos (a tarefa é sua ou do agente; o que é regra é do sistema) e "pedir depoimento" como exemplo (fora do sistema, D-041). O `ARQUITETURA_HARNESS.md` foi escrito já corrigido. | arquitetura |
| C-94 ✅ | O §1 (objetivo 4) dizia "agentes *harness* no futuro". O usuário esclareceu que o sistema **é** o harness e o agente trabalha ao lado dele (D-048). | especificação |
| C-95 ⏸️ | A D-007 (§8.1 e §15) proíbe programa externo controlando o Claude Code com a conta Pro e deixa a VM 24h como fase futura; a ideia de usar o Codex e de o sistema escolher a ferramenta por cota pede outra regra. **Fica para o usuário (Q-090).** Até lá, vale a D-007 e a D-023, sem mudança. *(20/12/2026, D-055: os dados já estão preparados para as duas ferramentas, a pedido do usuário; a escolha da ferramenta e o modo de chamar continuam na Q-090.)* | decisões, especificação |
| C-96 ✅ | O modelo de dados (conceitual, lógico e físico), os contratos e o protótipo ainda não tinham as colunas, tabelas e listas que as decisões de 18/12 pedem. Decisão do usuário em 18/12: ficaram para o primeiro passo da próxima etapa, com revisão dele. **Revisadas e aprovadas item a item em 20/12/2026 e aplicadas na versão 1.65 (D-055).** A lista está abaixo; o que foi feito, em "Passo 0 aplicado". | modelos, contratos, protótipo |

### O que muda no banco e nos contratos (primeiro passo da próxima etapa)

**Pedido do usuário (18/12):** "Deixa muito explícito isso." **Aplicado em 20/12/2026 (versão 1.65), depois da revisão do usuário item a item (D-055).** As três mudanças aprovadas por ele estão na D-055: o modelo da execução em coluna própria, a parte do Codex já agora e os limites de uso por ferramenta nas Configurações. Ordem de trabalho: modelo conceitual → `modelo_logico/modelo_logico.py` (e gerar de novo) → modelo físico (gerar o Drizzle e a migração inicial de novo, F-03) → contratos (`gerar_entidades.py` e os formatos escritos à mão) → protótipo → conferência completa (`modelo_fisico/rodar_tudo.sh` e `python3 testes/bateria.py`). Cada item que muda o uso vai para a validação do usuário antes de entrar.

**1. Tabela nova `ligacao_processo` — Ligação entre processos (D-049).** Tipo registro.
| Coluna | Tipo lógico | Obrigatória | O que é |
|---|---|---|---|
| `processo_anterior_id` | ref → `processo_aplicado` | sim | O processo A |
| `processo_seguinte_id` | ref → `processo_aplicado` | sim | O processo B |
| `tipo` | enum `TipoLigacao`: `termino_inicio`, `inicio_inicio`, `termino_termino`, `inicio_termino` | sim | O tipo, como no MS Project |
| `folga_dias` | inteiro (pode ser negativo) | sim, padrão 0 | A folga |
| `origem` | enum: `modelo`, `ajuste`, `sugestao` | sim | De onde veio a ligação |
| `cumprida_em` | data_hora | não | Quando a condição se cumpriu |
Regras: A diferente de B (CHECK); um único por par e tipo; sem ciclo e camada rasa (regras do núcleo). Índices nas duas chaves.

**2. `versao_modelo_processo`:** coluna nova `processos_ligados` (json, esquema novo `ProcessosLigados`: lista de modelo, tipo, folga e parâmetros, D-049).

**3. `processo_aplicado`:**
- `origem` ganha o valor `ligacao`; coluna nova `ligacao_origem_id` (ref → `ligacao_processo`), com a regra "um ou outro" ao lado de `gatilho_id`, `tarefa_origem_id` e do registro de origem (L-09, L-11);
- `origem_ancora` ganha o valor `ligacao` (D-033);
- coluna nova `nivel` (inteiro de 0 a 2, padrão 0): 0 = trabalho; sobe 1 quando nasce de efeito ou ligação de outro processo (camada rasa, D-048).

**4. `versao_modelo_tarefa`:** colunas novas `contexto_padrao` (enum `novo`, `continua`; padrão `novo`), `modelo_ia` (lista aberta `modelos_ia`, opcional) e `tentativas_ia` (inteiro ≥ 1, padrão 1) (D-051, D-054).

**5. Sequência do Modelo de Processo** (esquema `SequenciaProcesso`): cada tarefa aceita `contexto` (`{tipo, incluir}`), `modelo_ia` e `tentativas_ia`; no ponto, `prazo_validacao_dias` passa a ser opcional (D-051, D-053, D-054).

**6. `tarefa`:** colunas novas `contexto` (json, esquema novo `ContextoTarefa`: tipo e tarefas incluídas, já efetivo), `modelo_ia` (lista aberta, opcional), `tentativas_ia` (inteiro, padrão 1) e `tentativas_ia_usadas` (inteiro, padrão 0) (D-051, D-054).

**7. `ponto_ancoragem`:** `prazo_validacao` confirmado como opcional; colunas novas `preparo` (json, esquema novo `PreparoPonto`: resumo, opções com rótulo e efeito, recomendação, motivo) e `preparado_em` (data_hora) (D-053). "Vencido" é condição derivada, sem coluna.

**8. `execucao`:** colunas novas `modelo` (texto, opcional) e `consumo` (json, esquema novo `ConsumoExecucao`: tokens de entrada e de saída, ou a unidade que a ferramenta informar); a ferramenta já cabe em `ferramenta_e_prompt` (D-051). Se a Q-090 adotar o Codex: coluna `ferramenta` (enum `claude_code`, `codex`) aqui e em `sessao_claude`, e o nome `sessao_claude` vira `sessao_agente`.

**9. `ajuste.operacao`:** valores novos `alterar_contexto`, `alterar_modelo_ia`, `alterar_tentativas_ia` e `ligar_processo`, com o formato de cada um em `ValorAjuste` (CT-25). O prazo do ponto continua mudando pelo `alterar_prazo` (`prazo_validacao_dias`, CT-25), que passa a aceitar `null` para tirar o prazo.

**10. Lista `TipoEvento`** (e `gatilho_evento.tipo_evento`): valores novos `processo_iniciado`, `processo_concluido`, `tarefa_falhou`, `registro_criado` e `registro_alterado`. Os avisos do canal passam de 9 para 14 tipos, cada um só com ids, datas, números e sim/não (CT-07). O `FiltroGatilho` aceita a coisa (`entidade`) nos dois últimos.

**11. `regra_lembrete.tipo`:** valor novo `pontos_em_aberto` (todos, nos horários da varredura, com os vencidos em destaque, D-053), ao lado do "ponto aguardando", que continua sendo o aviso na hora. A varredura é do Cron, sem modelo.

**12. Configurações (D-025):** `profundidade_max_processos` (2), lista aberta `modelos_ia` e os horários da varredura dos pontos em aberto (valores padrão na Q-004). Nenhuma rotina na nuvem nova: Scrum e processos estratégicos usam as das 7h e 19h (D-053). Se a Q-090 adotar o Codex: limites de uso por ferramenta e ferramenta preferida.

**13. Catálogo de operações (fase 2, etapa 3):** `listar_pontos_pendentes`, `preparar_ponto`, `ligar_processos`; `entregar_resultado` recebe modelo e consumo e confere as saídas antes de gravar (D-051).

**14. Protótipo e testes:** novas perguntas do dia a dia: "todos os pontos em aberto, com o preparo e os vencidos primeiro" e "processos ligados prontos para começar"; novas regras: ligação sem ciclo, camada rasa, tarefa volta à fila depois de falha até `tentativas_ia`. Cada pergunta nova ganha teto de linhas e uso por dia (F-11).

**Depende do usuário:** a Q-090 (Claude Code e Codex, D-052). A revisão das colunas acima foi feita em 20/12/2026 (D-055).

## Passo 0 aplicado (20/12/2026)

Os 14 itens acima entraram, na ordem do pacote: modelo conceitual (64 coisas, com a nova **Ligação entre processos** e a **Sessão do agente**), lógico (70 tabelas, L-23 a L-27), físico (a migração inicial gerada de novo, F-03), contratos (CT-27 a CT-31) e protótipo (P30, P31, R21 a R23). No caminho:

| # | Achado | Onde |
|---|---|---|
| C-97 ✅ | O modelo de IA ficaria em dois lugares: dentro do JSON `FerramentaPrompt` e na coluna nova da execução. Saiu do JSON (mudança aprovada pelo usuário, D-055, item 8); o `FerramentaPrompt` ficou com a ferramenta do passo e o prompt. | lógico, contratos |
| C-98 ✅ | A lista dizia que o nível do processo é um "inteiro de 0 a 2", mas o máximo é uma configuração (`profundidade_max_processos`, padrão 2, D-025). Uma regra fixa no banco impediria mudar a configuração. O banco garante só que o nível não é negativo; o núcleo confere o máximo (L-24). | lógico |
| C-99 ✅ | Detalhes de forma escolhidos ao escrever os contratos: o ajuste `ligar_processo` leva também o papel deste processo (anterior ou seguinte); a tarefa sem contexto gravado é `novo`; a ferramenta da execução só existe quando foi o agente, e é obrigatória numa sessão do agente; `modelo_ia` da versão e da tarefa vem da lista `modelos_ia`, e o `modelo` da execução é texto, como a ferramenta informar; a origem da âncora do agendamento padrão aceita `ligacao`; o filtro por tabela só vale nos eventos de registro. | lógico, contratos |
| C-100 ✅ | O protótipo ganhou o que as perguntas e regras novas precisam: o Modelo de Processo "Preparar pastas e acessos internos" (o exemplo de início → início da D-049), ligado ao onboarding; uma ligação feita à mão (site depois da identidade visual) e uma vinda de sugestão; o preparo de dois pontos; uma tarefa com 2 tentativas da IA que falhou e voltou para a fila em modo IA; ferramenta, modelo e consumo nas execuções (uma pelo Codex); e os avisos novos. Com isso, três respostas esperadas mudaram: P15 (duas falhas; a pergunta passou a ser "e para onde a tarefa voltou?"), P16 (9 avisos) e P29 (10 tarefas suas e 2 falhas no mês). | protótipo |
| C-101 ✅ | A sessão virou "do agente", mas o ator do agente no histórico continuava do tipo `claude`, e dois indicadores têm `claude` no nome. Não estava na lista aprovada; ficou para o usuário (Q-091). **Respondida em 21/12/2026: "Sim, troca".** Na versão 1.66, o tipo de ator `claude` virou `agente` no conceitual, no lógico, no físico (migração inicial gerada de novo, F-03), nos contratos e no protótipo. Só o nome mudou. Os nomes dos indicadores (`tarefas_concluidas_claude`, `falhas_claude`), a origem `claude` da sugestão e a ferramenta "Claude" do catálogo ficaram como estavam, porque a pergunta era só sobre o tipo de ator. | conceitual, lógico, físico, contratos, protótipo |

**Conferido de novo:** modelo físico do zero (`modelo_fisico/rodar_tudo.sh`) e a bateria completa (`TESTES_CONFORMIDADE.md`).

## Fase 2, etapa 3: catálogo de operações (21/12/2026)

O catálogo (`CONTRATOS.md` §7, CT-32 a CT-39) foi conferido contra a especificação (§7, §8, §11, §12), as decisões que ele toca (D-005, D-024, D-025, D-036, D-037, D-043, D-050, D-053, D-054, Q-005, Q-016) e o protótipo.

| # | Achado | Onde |
|---|---|---|
| C-102 ✅ | **No protótipo, uma sugestão pendente pedia uma nota sem dono** (`is_0119_4`, "Dra. Ana aprova por áudio"). A nota precisa de exatamente um dono (contato, projeto, Modelo de Processo ou processo, A-8), e o contrato barrava o item pelo motivo certo. Na 1.69 o dado ficou como estava, porque os dados de teste não mudam sem o usuário pedir. **Na 1.70 o item saiu**, com o aval do usuário ("se ela não fazer sentido, você tira"): ele repetia a nota `nt_x_aprend` ("Dra. Ana responde melhor por áudio."), criada na mesma reunião e já presa ao contato `ct_x`. A sugestão da reunião de 19/01 fica com dois itens aplicados e um rejeitado (continua parcialmente aprovada); a pergunta P17 passa a ter 1 linha. A prova não perdeu o caso: "nota sem dono" virou uma das chamadas erradas de propósito. | protótipo (`dados_janeiro_2027.py`, P17), prova |
| C-103 ✅ | **Sobras da troca de `claude` por `agente` (Q-091):** a especificação ainda dizia "Atores (pessoa, Claude, …)" na tabela do §5 e `ator (pessoa|claude|…)` no §11. Trocados por "agente". O §7.1 dizia que a falha da IA volta sempre em modo manual; agora diz o que a D-054 decidiu (em IA até `tentativas_ia`, padrão 1, depois manual). | especificação §5, §7.1 e §11 |
| C-104 ✅ | **O §8.2 tinha "nomes indicativos"** das ferramentas do MCP; agora usa os nomes do catálogo e aponta para ele. Entraram `iniciar_sessao` e `encerrar_sessao`, que gravam a sessão do agente (a tabela já existia desde a D-055; faltava quem a escrevesse). Nenhuma funcionalidade nova. | especificação §8.2 |
| C-105 ✅ | **O agente criando trabalho direto:** no primeiro rascunho do catálogo, criar tarefa avulsa e os cadastros simples eram "faz direto" para o agente. Isso contrariava a D-050 e o P17 (itens que o agente propõe só entram depois da sua aprovação) e o P3 (propor e aprovar). Agora, pelo agente, tudo o que grava vira sugestão, menos a fila, o preparo dos pontos, a proposta em rascunho (que o ponto revisa), a data dos entregáveis, notas, links e perguntas. A autonomia por tipo de ação continua nas Configurações (Q-005). | catálogo (CT-33) |
| C-106 ✅ | **Efeitos sensíveis (D-024):** a D-024 diz que efeitos sensíveis passam por aprovação, mas não dizia como, para um efeito que você mesmo pôs no Modelo. Agora: o efeito roda porque você aprovou o Modelo; os de dinheiro e os que rodam sozinhos (contrato, parcelas, itens, rotinas, gatilhos) só podem ser efeito depois do ponto, com a sua aprovação na hora (CT-33). Os efeitos do protótipo já seguem isso. | catálogo (CT-33), `MODELO_PROCESSOS_E_TAREFAS.md` |
| C-107 ✅ | **Erro de único no SQLite não traz o nome:** o D1 diz o nome das regras CHECK (`ck_…`), mas, num único, diz a tabela e as colunas. A tradução (F-06) acha o único pelas colunas. Conferido com erros de verdade do banco criado pela migração. | `catalogo.ts`, prova |
| C-108 ✅ | **`entidades.ts` dizia "69" tabelas** no `CONTRATOS.md` §1; são 70 desde a D-055. | `CONTRATOS.md` §1 |

**Conferido de novo:** a prova dos contratos, o modelo físico do zero (`modelo_fisico/rodar_tudo.sh`) e a bateria completa (`TESTES_CONFORMIDADE.md`), com o teste novo 3.9.

## Fase 2, etapa 4: as portas (21/12/2026)

As portas (`CONTRATOS.md` §8, CT-40 a CT-43) foram conferidas contra a especificação (§3, §8.2, §8.3, §12), as decisões que elas tocam (D-003, D-007, D-023, D-036, D-053, D-054, F-11, Q-016, Q-090), o catálogo (§7) e o protótipo.

| # | Achado | Onde |
|---|---|---|
| C-109 ✅ | **Dois formatos para a leitura dos avisos:** `listar_eventos` pedia um id como cursor e devolvia o evento cru, enquanto o formato do canal (`RespostaCanal`) usava a ordem do aviso. A especificação diz "a partir do nº X". Agora `listar_eventos` recebe a ordem do último aviso visto e devolve `RespostaCanal`, com os avisos conferidos pelo formato de cada tipo. | `contratos/src/operacoes.ts`, `eventos.ts` |
| C-110 ✅ | **A tela não tinha como ler os cadastros:** o catálogo só tinha leituras com nome (o dia, as pendências, um processo, um contato). As telas de cadastro precisam abrir e listar qualquer registro. Entraram duas leituras genéricas, `obter_registro` e `listar_registros` (de 50 em 50, em ordem de id, que é o índice da tabela), sem as credenciais de acesso (§12). As listas filtradas de cada tela ficam para a fase 4, com a medida de linhas lidas (F-11). | `CONTRATOS.md` CT-40 |
| C-111 ✅ | **O §8.3 dizia que o canal avisa só `tarefa_pronta` e `ponto_aprovado`.** A D-053 (o agente prepara os pontos quando aparecem) e a D-054 (a tarefa que falha volta à fila da IA) pedem mais dois: ponto esperando você e tarefa da IA que falhou. Os outros 10 tipos não acordam o agente, porque cada aviso gasta cota (D-007). O §8.3 foi atualizado. | `ESPECIFICACAO_TECNICA.md` §8.3, CT-42 |
| C-112 ✅ | **O canal não funciona no modo sem tela do Claude Code** (`claude -p`): pela documentação oficial, os canais só carregam numa sessão interativa. Hoje isso não muda nada (a D-023 usa o Claude Code aberto no computador), mas importa para a Q-090, item (3). Registrado na Q-090. | `PERGUNTAS_ABERTAS.md` Q-090, BM-F2-06 |
| C-113 ✅ | **O JSON Schema publicado é mais fraco que o contrato:** as regras de dois campos (exatamente um dono, A-8) e as conferências de processo não cabem nele. Uma chamada que passa no JSON Schema ainda pode voltar com `formato_invalido`. Registrado como CT-43: o servidor confere sempre com o Zod. | `CONTRATOS.md` CT-43 |
| C-114 ✅ | **Esquemas que se repetem dentro deles mesmos** (o valor livre, que pode ter listas de valores livres) saíam do Zod com uma referência local que quebrava quando o esquema entrava no documento da API (116 referências quebradas). Agora as definições sobem para o lugar certo; a conferência procura referências quebradas. | `contratos/src/portas.ts` |

**Conferido de novo:** a prova dos contratos, as portas (`node gerar_portas.ts`), o modelo físico do zero (`modelo_fisico/rodar_tudo.sh`) e a bateria completa (`TESTES_CONFORMIDADE.md`), com o teste novo 3.10.

## Claude Code ou Codex, pelo botão (21/12/2026, D-057)

A decisão do usuário foi levada à especificação (§2 P12, §8.1, §8.3), à arquitetura do harness (§13), à D-036, à D-052, à Q-090, aos contratos (CT-44, §8.3) e ao método (§2 e §12.10).

| # | Achado | Onde |
|---|---|---|
| C-115 ✅ | **A D-052 propunha que o sistema escolhesse a ferramenta pela cota.** O usuário decidiu que quem escolhe é ele, pelo botão "ferramenta preferida". O item 3 do desenho da D-052 ficou superado, com uma nota; a Q-090 ficou com o que ainda está em aberto (a máquina na nuvem e o limite de uso). | `DECISOES.md` D-052, `PERGUNTAS_ABERTAS.md` Q-090 |
| C-116 ✅ | **A sessão do agente guarda o que a acordou** (`acionada_por`: canal, telegram, botão, rotina). O iniciador do Codex não pediu valor novo: "canal" passou a dizer "um aviso do sistema, pelo canal no Claude Code ou pelo iniciador no Codex", e a ferramenta da sessão diz qual dos dois. Sem mudança no banco. | modelo lógico (descrição), `contratos/src/operacoes.ts` |
| C-117 ✅ | **O acoplamento fraco (P12, D-036) falava de banco e de serviços,** e não de funcionalidades. O usuário pediu: "gerenciar funcionalidades como se fossem conectores, sem prejuízo ao core do app". Entrou como complemento da D-036 e do P12, ligado ao social media para clientes e aos dois caminhos que acordam o agente. | `DECISOES.md` D-036, especificação §2 |
| C-118 ✅ | **O §12.10 dizia que o pedido para o Antigravity vem na mesma resposta da versão.** O usuário pediu que venha só depois da conversa e da aprovação. Ajustado no §12.10 e no `00_LEIA_PRIMEIRO.md`. | `METODO_IMPLEMENTACAO.md` §12.10 |
| C-119 ✅ | **O Telegram continua do Claude Code** (plugin oficial, D-023): com o Codex no botão, os avisos ao agente vão pelo iniciador, e o Telegram segue para falar com você. Nada muda nele. | especificação §8.3 |

**Conferido de novo:** a prova dos contratos, as portas, o modelo físico do zero e a bateria completa.


## Acoplamento fraco (21/12/2026, D-058)

As decisões do usuário sobre a análise de acoplamento foram levadas ao modelo lógico (L-28) e ao conceitual, aos contratos (CT-45), ao protótipo, à especificação (§2 P12, §5, §8.3, §8.5, §9, §10, §17), à D-025, à D-036, à Q-090, ao glossário e à bateria (teste 4.9). Os dados de teste são os mesmos: só mudaram de lugar ou de nome.

| # | Achado | Onde |
|---|---|---|
| C-120 ✅ | **A operação `planejar_entregavel`, do núcleo, recebia o tipo de conteúdo e o pilar, que são do social media.** Saíram dela. O Modelo de Tarefa da agenda do mês ganhou um segundo efeito, `criar_publicacao`, que guarda o tipo e o pilar na publicação, do lado do social media. | `contratos/src/operacoes.ts`, `prototipo_validacao/biblioteca.py` |
| C-121 ✅ | **Nada conferia se um valor de lista aberta estava na lista das Configurações** (o núcleo confere, mas a prova não). Com a ferramenta de IA virando lista, a prova dos contratos passou a conferir todas as listas que estão nas Configurações do protótipo. | `contratos/validar_prototipo.ts`, `CONTRATOS.md` §6 |
| C-122 ✅ | **A sessão do agente tinha `claude_code` como valor padrão da ferramenta**, um nome de fornecedor no núcleo. O padrão saiu; nos dados de teste, as três sessões dizem a ferramenta (`claude_code`, o mesmo valor de antes). O que a acordou passou de `canal`/`telegram` para `aviso`/`mensagem`. | modelo lógico, `dados_janeiro_2027.py` |
| C-123 ✅ | **Dois indicadores tinham "claude" no nome** (`tarefas_concluidas_claude`, `falhas_claude`). Viraram `tarefas_concluidas_agente` e `falhas_agente`; os meses fechados do protótipo foram refeitos com os nomes novos, com os mesmos números (pergunta P28). | `prototipo_validacao/indicadores.py`, P28 |
| C-124 ✅ | **O serviço apontava para uma página padrão da proposta** (Comercial). O modelo de página já tem a variação por serviço, então a coluna saiu e o serviço foi para a Biblioteca, com os moldes. No protótipo, todos os serviços apontavam para a página geral da proposta, que continua sendo a geral: nada se perdeu. | modelo lógico, `MODELO_CONCEITUAL.md` §3.3 e §3.6 |
| C-125 ✅ | **O histórico guardava a reunião de origem.** Saiu: a reunião se acha pela sugestão, que o histórico já guarda (a reunião aponta para a sugestão dela). No protótipo, a única linha do histórico com reunião também tinha a sugestão. | modelo lógico, `MODELO_CONCEITUAL.md` §3.1 |
| C-126 ✅ | **O `ONDE_PARAMOS.md` ainda dizia que o pedido para o Antigravity vem na mesma resposta da versão** (a C-118 acertou o método e o `00_LEIA_PRIMEIRO.md`). Agora diz: depois da conversa e da aprovação, com a frase do usuário. | `ONDE_PARAMOS.md` §3 |
| C-127 ✅ | **O `MODULOS.md` fala em "módulos".** Ganhou uma nota: é só um jeito de agrupar as telas para a conversa; no sistema, tudo são processos na mesma estrutura, agrupados por setor (D-058). | `MODULOS.md` |

**Conferido de novo:** a prova dos contratos, as portas, o modelo físico do zero e a bateria completa.
