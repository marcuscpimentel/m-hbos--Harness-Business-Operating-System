# Changelog

## 2.3 — 30/12/2026, regra decidida pelo usuário

Uma regra só, decidida pelo usuário em 29/12/2026, às 22h01. O plano de desenvolvimento não muda: a próxima fase continua sendo a 3.

- **Novo: o item que os outros do pedido esperam** (D-149). Um bloco pode dizer, nas regras, que os outros esperam por ele (`os_outros_esperam`). Se um pedido tem um item desse bloco, os outros itens do mesmo pedido que precisam de um fato que ele grava esperam esse item terminar, mesmo com alternativa em `precisa_de` e mesmo com o fato de um pedido anterior. Sem o item no pedido, a alternativa vale como antes. Dispensado, a espera acaba.
- **Exemplo (numa agência):** com identidade nova no contrato, a agenda do mês espera a identidade nova ser aprovada, e não começa com o logo antigo extraído.
- **Conferência ao salvar:** o bloco marcado tem de gravar algum fato; a espera circular conta o caminho por ele; a simulação das combinações de serviços avisa quando ele nunca começa e trava quem o espera.
- **Banco:** não muda (52 tabelas, 758 colunas). **Contratos:** 103 operações, como antes; o bloco ganha o campo, e CT-53.
- **Provas:** 8 testes novos no motor (112 de 112), com o pedido com e sem o item e 12 rodadas com o servidor caindo no meio da gravação.
- **Documentos acertados:** motor (§11.2 e §11.11), formatos, contratos, decisões (Bloco K), glossário, método, onde paramos, leia primeiro e README.

## 2.2 — 29/12/2026, aprovada pelo usuário

O desenho de 29/12: o fluxo virou bloco, e cada assunto ganhou um context e um centralizador. O plano de desenvolvimento não muda: a próxima fase continua sendo a 3.

- **O fluxo passa a se chamar bloco** (D-138), em tabelas, colunas, avisos, operações e formatos. O bloco ganha regras por fora: do que precisa, quando começa, de onde vem o que recebe, o que grava ao terminar e quanto tempo leva. Os blocos não se chamam.
- **"Fluxo" volta só como nome** do caminho inteiro dos blocos de um pedido (D-141). O glossário avisa a mudança de sentido.
- **Novo: o context de cada assunto** (D-137), com partes que a empresa define, um processo dono por parte, a versão atual e um registro que só cresce. As etapas leem com `{{context.parte}}`.
- **Novo: o centralizador de cada assunto** (D-139): os itens de trabalho, os fatos que os blocos gravam e a regra que começa o que ficou liberado, sem IA. Volta sozinho depois de uma queda.
- **Novo: a receita de cada serviço** (D-140, D-142), com blocos feitos uma vez ou por período. A chave do item é pedido + tipo de bloco + período. O que o assunto já tem fica como já atendido no pedido seguinte.
- **Gestão de prazo** (D-143): prazo final, cálculo de trás para a frente em dias úteis, tempo estimado que aprende com o histórico, e fila por quem é de fora e pela folga. O relógio continua de 15 em 15 minutos; as regras de data rodam uma vez por hora.
- **Ligação entre assuntos** (D-144) e **conferência** ao salvar, durante e no fechamento (D-145).
- **Aprovadas às 19h25:** "recomeça a partir de" no lugar de "refazer só as escolhidas" (D-146), e quem faz a etapa vindo do que o processo recebe (D-147).
- **Banco:** 52 tabelas no motor, 758 colunas. As 7 novas começam com `mh_` (M-07 a M-12).
- **Contratos:** 103 operações (eram 87), 6 avisos novos e CT-49 a CT-52.
- **Testes de uso** (D-148): em duas passadas, processos de exemplo de uma empresa real rodaram no motor. Os cenários com esses dados ficam fora do pacote. Entraram o fato de quando todos os itens pedidos terminam, a devolução entre assuntos que espera esses itens, o bloco que troca o processo do meio pelo valor, a alternativa em `precisa_de`, o limite de quantos andam juntos (por grupo e pela prioridade), o começo no fim do fluxo, o prazo do período na receita e em qualquer rotina, o assunto do bloco valendo para todos os processos dele, a prioridade do item e o prazo em dia não útil contado do último dia útil antes dele.
- **Provas:** 43 testes novos no motor, inclusive uma bateria de dias com quedas no meio, que achou um defeito no desenho (itens presos depois de uma queda) e o corrigiu.
- **Documentos acertados:** motor, formatos, contratos, banco, especificação técnica, método (fase 3), decisões (Bloco J), glossário, perguntas abertas, onde paramos, leia primeiro e README.

## 2.1 — 27/12/2026, aprovada pelo usuário

O que a fase 0 decidiu e mostrou na prática. Nada mudou no motor, no banco, nos contratos nem nas peças.

- **Um banco só na nuvem, de teste** (D-135). Antes eram três. O de produção nasce com cada empresa.
- **A chave de publicar** fica no cofre do GitHub (D-135).
- **A proteção é a trava do GitHub** (D-135), porque o Antigravity não pede aprovação na nuvem.
- **Quem roda os testes** é o Claude, antes de enviar, e o GitHub, a cada pedido (D-135). O ambiente do Antigravity não acessa o registro do npm.
- **Novo:** a publicação automática, o endereço de teste e a pasta `ferramentas/` (D-135).
- **A revisão do ChatGPT no nível A continua** e é obrigatória a partir da fase 3 (D-136).
- **Pesquisa da fase 0** com as versões das ferramentas: `benchmarks/BM-F0_FUNDACAO.md`.
- **Documentos acertados:** método (§2, §3, §6, §11 e §12), `BANCO.md`, `ESPECIFICACAO_TECNICA.md`, `ONDE_PARAMOS.md`, `README.md` e o comentário do `motor/d1/wrangler.jsonc`.

## 2.0 — 22/12/2026, aprovada pelo usuário

Refatoração do que a 1.73 tinha feito: as fases 1 (banco) e 2 (contratos). Nenhuma fase nova começou. O planejamento das outras continua no `METODO_IMPLEMENTACAO.md`.

- **Motor geral.** Nenhuma tabela, coluna ou operação fala de um negócio. 45 tabelas (`MOTOR.md`, `BANCO.md`).
- **Fluxos.** A ligação saiu do processo. O resultado escolhe o caminho, sem limite de níveis (D-067 a D-069).
- **Esquemas.** 11 essenciais com botão, 18 livres prontos, e a empresa cria os dela, sem mudar o sistema (`ESSENCIAIS.md`, `LIVRES.md`, `INSTALACAO.md`).
- **Funções, consultas prontas e conexões** liberadas etapa por etapa, com porteiro (`FUNCOES.md`, `CONEXOES.md`).
- **Pacotes** que instalam e atualizam sem perder o que a empresa mudou.
- **Modelos gerais** de processo e de etapa, para copiar (`MODELOS.md`).
- **Contratos refeitos:** 87 operações do motor e 10 ações dos essenciais, no lugar de 185. O contrato de uma tabela da empresa é montado na hora (CT-46 a CT-48).
- **Decisões D-059 a D-134.** As 58 antigas foram revistas uma a uma.
- **Comparação com a 1.73:** os mesmos dados, as mesmas perguntas, as mesmas respostas (`conferencia/`). Ela achou e corrigiu: o pacote do mês sem o que veio de outro mês e sem o que falta; o fechamento sem a entrega e a cobrança que nasceram dele; negociação e recebimento sem nome quando a pessoa só tem Instagram; a entrega única de contrato, que não entrava sem dizer se era do pacote; e consultas que mostravam registros excluídos.
- **Documentos que saíram da raiz** e estão em `historico/v1.73/`: arquitetura do harness, modelos conceitual, lógico e físico, formato de processos e tarefas, módulos, compatibilização, protótipo e páginas.

## 1.73 — 21/12/2026 — Acoplamento fraco: nada sob medida no núcleo

Decisões do usuário sobre a análise de acoplamento da 1.72: tudo são processos na mesma estrutura, agrupados por categorias, e "as categorias também precisam ser mutáveis [...] cada empresa tem os seus setores que carregam seus conjuntos de processos"; o agente numa coluna só e os avisos "tipo a ideia de aws sns"; rotinas e botões ligados ao agente escolhido; o Drive fica, mas aberto a mudar no futuro.
- **D-058 (nova, validada):** o núcleo não aponta para nenhuma parte específica; a ligação fica do lado dela. Os setores são a área interna, que a empresa cria, e o Modelo de Processo pode dizer o seu setor. A ferramenta de IA e os canais de aviso são listas das Configurações. Os avisos saem uma vez, e cada canal ligado recebe. Rotinas e botões seguem a ferramenta escolhida. Nomes de fornecedor saíram do núcleo.
- **Banco (71 tabelas):** tabela nova `entregavel_pacote` (o pacote, o período e o extra do entregável, do lado do contrato); `item_comercial` ganhou `projeto_id` e `rotina_id`; tarefa, compromisso, nota e link guardam a origem como tabela e registro; saíram `projeto.contrato_id` e `item_comercial_id`, `rotina.pacote_id`, `evento_historico.reuniao_id`, `servico.pagina_padrao_id` e `tipo_entregavel.vai_para_rede`; o link tem tipo `pasta` e `design` e `id_externo`; a regra de lembrete tem `canais`; o serviço foi para a Biblioteca; tipo novo `catalogo` para os tipos de aviso e os indicadores (L-28).
- **Contratos:** CT-45; a ferramenta é um valor da lista; `planejar_entregavel` só dá a data e o tema; a tarefa avulsa recebe a origem; as portas conferem que cada ferramenta da lista tem um conector; a prova confere os valores das listas abertas contra as Configurações.
- **Protótipo:** os mesmos dados, só mudados de lugar ou de nome (1414 registros, com as 31 linhas do entregável do pacote e 4 configurações novas: `ferramentas_ia`, `conector_por_ferramenta`, `canais_aviso` e `tipos_que_viram_publicacao`). Os indicadores com "claude" no nome viraram "agente".
- **Bateria:** o teste 4.9 agora confere todas as partes específicas, os nomes de fornecedor no núcleo e as listas do agente e dos avisos.
- **Documentos:** especificação (§2, §5, §8.3, §8.5, §9, §10, §17), modelo conceitual (65 coisas, com o entregável do pacote), D-025, D-036, Q-090, `ARQUITETURA_HARNESS.md` §13, glossário (canal de aviso, setor, núcleo e partes específicas, entregável do pacote), `MODULOS.md` (nota), compatibilização (C-120 a C-127), revisão manual (6.w1 a 6.w7) e `ONDE_PARAMOS.md`.

## 1.72 — 21/12/2026 — Claude Code ou Codex, pelo botão

Decisão do usuário na revisão da fase 2: "então, acho que eu quero que vc deixe um caminho nocódigo para isso, e se ele vai chamar o codex ou o claude code depende de um botão que eu deixei selecionado no sistema". E: "o app deve ser fracamente acoplado, isso é muito importante para dar para gerenciar funcionalidades como se fossem conectores, sem prejuízo ao core do app".
- **D-057 (nova, validada):** o agente é o Claude Code ou o Codex, conforme o botão "ferramenta preferida" das Configurações. O Claude Code é acordado pelo canal; o Codex, por um iniciador no mesmo computador, que abre o Codex pelo Codex App Server com o mesmo aviso. Os dois usam as mesmas ferramentas do MCP e são conectores fora do núcleo.
- **Contratos:** CT-44; `contratos/src/portas.ts` ganhou o iniciador, o pedido ao Codex e o botão; `contratos/portas/canal.json` traz os dois caminhos; a conferência das portas confere o botão no protótipo e que o Codex recebe o mesmo aviso do canal.
- **Acoplamento fraco:** complemento na D-036 e no P12 (funcionalidades como conectores).
- **Q-090:** itens 1 e 2 respondidos; continuam em aberto a máquina na nuvem e o que fazer no limite de uso. A D-052 ganhou a nota de que o item 3 do desenho ficou superado.
- **Método:** `apps/iniciador` na estrutura do repositório (§2); o pedido para o Antigravity vem depois da conversa e da aprovação (§12.10).
- **Compatibilização (C-115 a C-119)**, especificação (§2, §8.1, §8.3), `ARQUITETURA_HARNESS.md` §13, glossário (iniciador), modelo lógico (descrições) e a página de revisão da fase 2.
- Sem mudança no banco, no protótipo nem nos dados de teste.

## 1.71 — 21/12/2026 — Fase 2, etapa 4: as portas e a página de revisão

Pedido do usuário: "Tá, pode começar" (o próximo passo, a etapa 4), no mesmo jeito de trabalhar da etapa 3. Tudo está em `CONTRATOS.md` §8, com as decisões CT-40 a CT-43, em proposta para a porta da fase 2.
- **API (nova):** montada do catálogo, uma rota por operação que você chama: 173 rotas num documento OpenAPI 3.1 (`contratos/portas/openapi.json`), com a chave de repetição em toda chamada que grava e um código HTTP por erro (CT-40).
- **Ferramentas do MCP (novas):** 39 ferramentas, uma por operação com nome que o agente pode chamar, mais `ver_cadastros` e `operar_cadastro` para as 118 de cadastro; as que o agente não faz não viram ferramenta; descrição em português e as dicas do MCP (`contratos/portas/mcp.json`, CT-41).
- **Canal (novo):** servidor local de mão única; só os 4 avisos que pedem trabalho do agente o acordam, com frase fixa e sem texto de cliente (`contratos/portas/canal.json`, CT-42).
- **Duas leituras genéricas** no catálogo, `obter_registro` e `listar_registros`, para as telas de cadastro (C-110). O catálogo tem 185 operações.
- **Página de revisão da fase 2 (nova):** `visualizacao/revisao_fase2.html`, em português simples, com exemplos e a lista das operações com busca e filtros. É a porta da fase 2.
- **Prova:** as portas saem do catálogo e passam nas conferências (`node gerar_portas.ts`); o OpenAPI passa num validador independente; as operações das sugestões do protótipo passam nos esquemas publicados. 36 chamadas erradas barradas e 14 certas aceitas.
- **Compatibilização (C-109 a C-114):** o cursor dos avisos (a ordem), a leitura dos cadastros, os avisos do §8.3, o canal fora do modo sem tela (registrado na Q-090), o JSON Schema mais fraco que o contrato (CT-43) e as referências quebradas no documento da API.
- **Bateria:** teste novo 3.10 (as portas); a página nova entra no teste das páginas. Revisão manual: itens 6.z1 a 6.z8.
- **Outros documentos:** especificação (§8.2, §8.3, §16), D-047, glossário (API, ferramenta, canal), Q-090, método (andamento da fase 2), `ONDE_PARAMOS.md` (próximo: a porta da fase 2), benchmark BM-F2-06.
- Sem mudança no banco, nos modelos conceitual e lógico, no protótipo nem nos dados de teste.

## 1.70 — 21/12/2026 — Limpeza de um dado de teste (C-102)

Pedido do usuário, sobre a anotação sem dono achada na 1.69: "se ela não fazer sentido, você tira [...] Não quero lixo poluindo o caminho, não". Depois: "Pode fechar então essa etapa".
- **Saiu dos dados de teste** o item `is_0119_4` da sugestão da reunião de 19/01 ("Dra. Ana aprova por áudio", uma nota sem dono). Ele não fazia sentido: repetia a nota "Dra. Ana responde melhor por áudio.", criada na mesma reunião e já presa ao contato da Clínica X. A sugestão fica com dois itens aplicados e um rejeitado e continua parcialmente aprovada (C-102 ✅).
- **Pergunta P17** ("que sugestões esperam a minha aprovação?"): agora 1 linha, a sugestão de 20/01.
- **Prova:** o caso não se perdeu. "Nota sem dono" virou uma das chamadas erradas de propósito: 33 barradas pelo motivo certo (eram 32), 0 achados no protótipo. O protótipo tem 1342 registros (eram 1344: o item e o registro dele no histórico).
- Documentos acertados: D-047, `CONTRATOS.md`, `COMPATIBILIZACAO.md` (C-102), revisão manual 6.y8, `ONDE_PARAMOS.md`.
- Sem mudança no banco, nos modelos, nos contratos nem nas regras do sistema.

## 1.69 — 21/12/2026 — Fase 2, etapa 3: o catálogo de operações

Pedido do usuário: "com base na versão v1.68, vamos fazer o próximo passo", sem aprovar ponto por ponto ("faça suas próprias revisões e validações, e me dê revisões mais abrangentes"). O próximo passo era a fase 2, etapa 3. Tudo está em `CONTRATOS.md` §7, com as decisões CT-32 a CT-39, em proposta para a porta da fase 2.
- **Catálogo de operações (novo):** 65 operações com nome e as de cadastro de 41 cadastros (`criar_`, `alterar_`, `excluir_`), 183 no total, num catálogo só para a tela, a API, o MCP, o JSON colado e os efeitos de tarefa. Cada uma diz o que recebe, o que devolve, quem pode chamar, o que o agente faz com ela e os erros. Código: `contratos/src/operacoes.ts`, `operacoes_cadastro.ts` e `catalogo.ts`.
- **O agente propõe, você aprova:** pelo MCP, o agente faz direto só a fila, o preparo dos pontos, a proposta em rascunho, a data dos entregáveis, notas, links e perguntas; o resto que grava vira sugestão; aprovar pontos, decidir sugestões, configurações, acessos, pagamentos, estado de contrato, medição e dispensa são só seus (CT-33).
- **Efeitos de tarefa:** só as operações marcadas; as de dinheiro e as que rodam sozinhas só depois do ponto; a tarefa refeita não repete o efeito do zero (cada operação atualiza, repete ou não faz nada), com a chave guardada no histórico, sem tabela nova (CT-33, CT-34).
- **Chamada repetida** não faz duas vezes (chave de repetição, como o rascunho do IETF; CT-35).
- **Erros** com código e mensagem em português: edição cruzada (L-06), exclusão bloqueada com a lista do que está aberto (L-08) e regra do banco com nome e frase (F-06, as frases geradas do modelo lógico) (CT-36).
- **Gerador dos contratos:** `entidades.ts` ganhou o que as operações precisam de cada tabela (`META`) e as frases de todas as regras com nome do banco (`REGRAS_DO_BANCO`).
- **Prova:** as operações que o protótipo usa têm contrato; 32 chamadas erradas são barradas pelo motivo certo e 12 certas, aceitas; 5 erros de verdade do banco criado pela migração viram a frase da regra; toda entrada e saída vira JSON Schema. **Achado:** uma sugestão pendente do protótipo pede uma nota sem dono; o dado de teste ficou como está (C-102).
- **Compatibilização (C-102 a C-108):** sobras de "Claude" na especificação (§5, §11) e a falha da IA no §7.1 como na D-054; o §8.2 com os nomes do catálogo e a sessão do agente; o agente criando trabalho direto e os efeitos sensíveis, ajustados à D-050 e à D-024; o número de tabelas do `CONTRATOS.md`.
- **Bateria:** teste novo 3.9 (o catálogo de operações). Revisão manual: itens 6.y1 a 6.y8.
- **Outros documentos:** especificação (§7.1, §8.2, §16), D-047, glossário (operação, porta, chave de repetição), formato de processos (efeitos), método (andamento da fase 2), `ONDE_PARAMOS.md` (próximo: etapa 4), benchmark BM-F2-05 (dicas do MCP e chave de repetição).
- Sem mudança no banco, nos modelos conceitual e lógico, no protótipo nem nos dados de teste.

## 1.68 — 21/12/2026 — Fluxo de trabalho nas fases de código

Pedido do usuário: um plano para o trabalho de código com o Claude como arquiteto e desenvolvedor principal, o ChatGPT Pro para desenvolver ou revisar e o Antigravity do Google como executor no GitHub, já que nas férias ele só vai ter o celular. Vale só nas fases em que existe código e não substitui nada do método. Tudo está na nova **D-056**, com as frases dele.
- **`METODO_IMPLEMENTACAO.md` §12 (novo):** papéis, três níveis de tarefa (A crítica, B normal, C simples), ciclo de cada tarefa, painel e fichas em linguagem simples na pasta `controle/` do repositório, formatos do pedido e do relatório, aprovação no Antigravity antes de cada ação sensível, merge só pelo usuário depois de o Claude dizer "pode juntar", e os limites conhecidos das ferramentas (pesquisa de 21/12).
- **Aprovados por último, com um "sim":** as três barreiras de teste, a versão principal travada no GitHub, o `AGENTS.md` como arquivo único de regras (o `CLAUDE.md` aponta para ele) e o uso da cota.
- **Toda versão nova vem com o pedido para subir (§12.10, a pedido do usuário):** quem entregar uma versão nova entrega junto o pedido pronto para o Antigravity, com o modelo do texto. A regra também está no `00_LEIA_PRIMEIRO.md` e no `ONDE_PARAMOS.md`.
- **No resto do método:** a estrutura do repositório (§2) ganhou `AGENTS.md` e `controle/`; o ciclo (§5), os papéis (§7) e a fase 0 apontam para o §12.
- **Glossário:** nível da tarefa de código, ficha da tarefa, painel de controle e merge.
- **`00_LEIA_PRIMEIRO.md` e `ONDE_PARAMOS.md`:** versão, a D-056 e a regra de trabalho nas fases de código.
- **Bateria:** o teste 4.3 passou a aceitar `AGENTS.md` e `controle/` como arquivos do repositório, fora do pacote, como já fazia com o `CLAUDE.md`.
- Sem mudança no banco, nos contratos, no protótipo nem nos dados de teste.

## 1.67 — 21/12/2026 — O sistema sem cara de agência

Pedido do usuário: o mHBOS é um mapeamento de processos com pontos de checagem e revisão, para qualquer serviço que dá para fazer com ajuda de IA (administrativo, marketing e outros). Ele vai usar como agência, por isso os exemplos são da Agência Exemplo e das clínicas fictícias, que continuam como estão. Cinco pontos em que o próprio sistema tinha cara de agência foram corrigidos, um por vez, cada um com a aprovação dele:
1. **Social media opcional, em duas partes independentes:** "social media da empresa" (a marca da própria empresa, começa ligado) e "social media para clientes" (as marcas dos clientes, começa desligado), nas Configurações. Desligar não apaga nada. Nada do núcleo depende dele. Em `MODULOS.md` (módulo 11), D-025 (duas configurações novas), D-030 (nota), especificação (§5, §5.2, §5.3 e §17), modelo conceitual (§3.9) e glossário (Publicação).
2. **Catálogo de serviços livre, que começa vazio:** os 5 serviços de design são só o exemplo da Agência Exemplo. No modelo conceitual (Serviço e R-30), na especificação (§5.1) e no `ONDE_PARAMOS.md`.
3. **Visão do produto (especificação §1):** o sistema é para qualquer empresa; a Agência Exemplo é a empresa fictícia dos exemplos, não um limite.
4. **A regra comercial sem apelido:** o princípio P11 passou a se chamar "Condições comerciais configuráveis", e o `ONDE_PARAMOS.md` diz "As regras do negócio são configuradas por cada empresa. Só fica fixo o que o sistema precisa para funcionar". Também na lista de decisões (D-031) e nos itens 6.3 e 6.14 da revisão manual. A frase do usuário ("Agência é consultoria.") continua na D-031, como registro.
5. **Papelaria digital:** na lista dos serviços respondida em 07/12 (`DECISOES.md`), "a parte digital da papelaria das clínicas" virou "Papelaria digital". A resposta da Q-033 ficou como registro.
- **Duas sobras da busca final, trocadas a pedido do usuário ("Troca as duas"):** o campo `empresa` do contato passou a ser descrito como "Nome da empresa" (antes, "Nome da clínica ou empresa"; modelo lógico, esquema Drizzle e contratos gerados de novo), e o título da especificação §5.1 passou a ser "Condições comerciais configuráveis", igual ao P11.
- **Teste novo 4.9** na bateria: "O núcleo do sistema não depende de nenhum tipo de negócio: agência, clínicas e social media aparecem só como exemplo ou como módulo opcional." Confere que nenhuma tabela fora do social media aponta para ele, que as duas configurações estão escritas e que as frases retiradas não voltaram.
- Fora a descrição do campo `empresa`, sem mudança no banco, nos contratos, no protótipo nem nos dados de teste. Histórico (entradas antigas deste arquivo, `historico/` e `referencia_marco01/`) intacto.

## 1.66 — 21/12/2026 — O ator do agente passa a se chamar "agente"

Resposta do usuário à Q-091: "Sim, troca".
- O tipo de ator `claude` virou `agente` (o agente de IA, Claude Code ou Codex) no modelo conceitual, no lógico, no físico (migração inicial gerada de novo, F-03), nos contratos e no protótipo (dados, perguntas P15 e R23 e o indicador de falhas). A especificação §8.2 diz "o ator do agente".
- Só o nome mudou: nenhuma resposta das perguntas e regras mudou. Ficaram como estavam, porque a pergunta era só sobre o tipo de ator: os nomes dos indicadores `tarefas_concluidas_claude` e `falhas_claude`, a origem `claude` da sugestão e a ferramenta "Claude" do catálogo.
- Registrado em Q-091, D-055 e C-101. Tudo gerado de novo e conferido com a bateria completa.

## 1.65 — 20/12/2026 — Passo 0: a arquitetura do harness no banco e nos contratos

O usuário revisou e aprovou, item a item, as colunas novas da arquitetura do harness (os 14 itens do `COMPATIBILIZACAO.md`), com três mudanças, e pediu: "Sim, pode começar". Tudo está na nova **D-055**, com as frases dele.
- **Modelo conceitual:** coisa nova **Ligação entre processos** (64 coisas, 488 campos, 134 relacionamentos); a **Sessão do Claude** virou **Sessão do agente**, com a ferramenta; dados novos de processo (nível, ligação que o criou, processos ligados no modelo), tarefa (contexto, modelo de IA, tentativas), ponto (preparo) e execução (ferramenta, modelo, consumo).
- **Modelo lógico (70 tabelas, 930 colunas):** tabela `ligacao_processo`; `sessao_claude` → `sessao_agente`; colunas novas em `versao_modelo_tarefa`, `versao_modelo_processo`, `processo_aplicado`, `tarefa`, `ponto_ancoragem` e `execucao`; listas `TipoLigacao` e `FerramentaIA`, lista aberta `modelos_ia`, 5 eventos novos, lembrete `pontos_em_aberto`, 4 operações novas de ajuste. Decisões L-23 a L-27.
- **Três mudanças aprovadas (D-055):** o modelo de IA da execução virou coluna própria e saiu de dentro do `FerramentaPrompt`; a parte do Codex entrou agora (ferramenta `claude_code` ou `codex` na execução e na sessão), sem decidir a Q-090; e as Configurações ganharam o limite de uso por ferramenta e a ferramenta preferida (lista da D-025). O consumo é opcional e simples.
- **Modelo físico:** Drizzle e migração inicial gerados de novo (o banco nunca foi aplicado em produção, F-03).
- **Contratos:** formatos `ProcessosLigados`, `ContextoTarefa`, `PreparoPonto` e `ConsumoExecucao` (45 formatos), sequência com contexto, modelo e tentativas, valores novos de ajuste, filtro de gatilho por tabela nos eventos de registro, 14 tipos de aviso do canal. Decisões CT-27 a CT-31.
- **Protótipo:** perguntas novas P30 (pontos em aberto, com o preparo, os vencidos primeiro) e P31 (processos ligados prontos para começar); regras novas R21 (ligação sem ciclo), R22 (camada rasa) e R23 (tarefa volta à fila até esgotar as tentativas da IA). Os dados de teste ganharam o que elas precisam; por isso P15, P16 e P29 mudaram a resposta esperada (C-100).
- **Documentos:** especificação (§3, §8.2, situação), arquitetura (§13: o que já está preparado para o Codex), formato de processos, contratos, glossário (sessão do agente, ferramenta de IA, processos ligados, nível), compatibilização (C-95 atualizada, C-96 feita, C-97 a C-101), perguntas (Q-090 atualizada, nova Q-091), método e `ONDE_PARAMOS.md` (próximo passo: fase 2, etapa 3).
- **Para decidir:** Q-091 (o tipo de ator `claude` passa a se chamar `agente`?).
- Tudo foi gerado de novo (`rodar_tudo.sh` e as páginas de `visualizacao/`) e conferido com a bateria completa: 23 de 24. O teste das páginas no navegador não rodou nesta conversa, que não tinha navegador.

## 1.64 — 19/12/2026 — O sistema passa a se chamar mHBOS

Pedido do usuário: o projeto deixa de se chamar InovaClínicas. É um app genérico, o **Harness Business Operating System (mHBOS)** (o "m" é de Marcos), para qualquer empresa; depois de pronto, ele é adaptado para cada negócio. O pacote vai para um repositório público no GitHub (`m-hbos`), e por isso não pode ter o nome de uma empresa real.
- **Nome:** InovaClínicas → mHBOS em todos os documentos do estado atual, nos scripts e nas configurações (`mhbos` no código: pacotes, app e banco do D1). O nome completo aparece no `00_LEIA_PRIMEIRO.md`, na especificação, na arquitetura do harness e no glossário.
- **Empresa no geral, agência no exemplo:** o `00_LEIA_PRIMEIRO.md`, a visão do produto (especificação §1), o `ONDE_PARAMOS.md` e o glossário dizem que o sistema serve para qualquer empresa e que a agência é o exemplo.
- **"A agência" virou "a empresa" onde era conceito do sistema** (a empresa que usa o mHBOS): regra do dono (cliente ou a empresa), contato interno (uma única empresa, R06), marca, serviço, entregável, prazo padrão (cliente = rígido, empresa = flexível), fuso e papéis. Vale para o glossário, os modelos conceitual e lógico, a especificação, o formato de processos, a arquitetura, os módulos, os contratos e as decisões (as menções foram reescritas a pedido do usuário). Ficam como estão as frases do usuário entre aspas ("agência é consultoria") e a Agência Exemplo do protótipo.
- **No código:** o valor `agencia` do `dono_padrao` virou `empresa`, e a fonte de dados `{{agencia.ficha}}` virou `{{empresa.ficha}}`. A migração inicial foi gerada de novo (o banco nunca foi aplicado em produção, F-03).
- **Agência fictícia no protótipo:** a empresa dos dados de teste é a **Agência Exemplo**, com e-mails em domínios reservados para exemplos (`.example`, que nunca pertencem a ninguém). Os clientes de exemplo continuam sendo clínicas.
- **Não mudaram:** os registros históricos (este CHANGELOG até a 1.63, `historico/` e `referencia_marco01/`) e o material de referência.
- **Bateria:** o teste 4.6 passou a barrar o nome antigo fora dos registros históricos.
- Tudo foi gerado de novo (`rodar_tudo.sh` e as páginas de `visualizacao/`) e conferido com a bateria completa.

## 1.63 — 18/12/2026 — Releitura final e os ritmos dos pontos

Releitura do pacote inteiro pedida pelo usuário ("se eu posso abrir qualquer chat e ele se cria sozinho"), com os 12 itens aprovados por ele, e a resposta dele sobre o Scrum e a revisão dos pontos.
- **Ritmos dos pontos (complemento da D-053, com a frase do usuário):** os pontos em aberto são vistos na hora, quando você pede, por uma varredura do sistema sem modelo ao longo do dia e no Scrum diário, preparado pela rotina das 7h. Oportunidade e retrospectiva não têm rotina própria: rodam dentro das rotinas das 7h e 19h. Continuam só duas rotinas por dia. Nota na D-050; configuração "horários da varredura" no lugar do "horário da revisão diária" (D-025, especificação §17, compatibilização itens 11 e 12, Q-004). Atualizados especificação (§2.1, §6, §8.3, §10), arquitetura (§8, §10, exemplos E, F e H, a semana), formato de processos §6, glossário (novo termo "Ritmos dos pontos") e método (fase 3).
- **A §18 da especificação acabou:** cada parte foi para a seção do seu assunto, sem mudar o conteúdo (18.1 → §7.1; 18.2 → §5.3; 18.3 → §5.1; 18.4 → §8.6; 18.5 → §7.2; 18.6 → §5.4; 18.7 → §5.2; 18.8 → §5.5; 18.9 → §2.1). A tabela fica no §0 da especificação, para quem achar referência antiga. Referências atualizadas; a página `visualizacao/modelo_conceitual.html` foi gerada de novo.
- **Ordem única de precedência** no `00_LEIA_PRIMEIRO.md` (decisões validadas, especificação, arquitetura, formato de processos, contratos, Marco 01); os outros documentos apontam para ela.
- **Pasta `historico/`:** a ata de 07/12 e o levantamento comercial saíram da raiz e da ordem de leitura. A bateria também lê essa pasta.
- **Limpezas:** `alterar_prazo_ponto` retirado (o prazo do ponto já muda pelo `alterar_prazo`, CT-25); "Base de conhecimento" fora do mapa de módulos e o Console marcado como absorvido (roteiro guiado e reunião assistida); "Custos" fora da matriz e da referência de UX; I-05 da matriz como substituída (Q-012 respondida); modelo conceitual marcado como validado; "três camadas" no §5; as configurações de 18/12 na lista da D-025; glossário sem entrada duplicada de "Modo de execução" e com "o agente, hoje, é o Claude".
- **`ONDE_PARAMOS.md`:** os processos reais dos 5 serviços são conteúdo, cadastrado no sistema na fase 7, e não algo que falta; a conferência completa roda de novo no fim do passo 0.
- Só documentos mudaram; conferidos com os testes dos documentos (grupo 4 da bateria: 8 de 8).

## 1.62 — 18/12/2026 — Arquitetura do harness

- **Novas decisões D-048 a D-054**, validadas pelo usuário item a item em 18/12 (a D-052 fica em estudo): o sistema é o harness; tudo é processo e tudo é estado; decisão só no ponto (decisão no meio vira duas tarefas); camada rasa de processos que organizam processos; quatro tipos de gatilho e ligações entre processos no padrão do MS Project (término → início, início → início, término → término, início → término, com folga); fila em duas origens (regra e itens estratégicos do modelo, aprovados por você); oportunidade, Scrum diário e retrospectiva como processos; mudança de skill sempre passa por você; contexto, modelo e conferência da saída escolhidos por tarefa; execução com ferramenta, modelo e consumo; todos os pontos em aberto revisados pelo agente todo dia, com prazo opcional e preparo (contexto, opções, recomendação); erro é da tarefa e o processo fica aberto.
- **Novo `ARQUITETURA_HARNESS.md`:** como tudo funciona por dentro, com oito exemplos de ponta a ponta. É a versão corrigida do documento de trabalho de 18/12 (C-93).
- **Nova Q-090:** Claude Code e Codex (usar os dois, quem escolhe a ferramenta, como o executor chama cada uma). O usuário quer estudar antes; até lá, valem a D-007 e a D-023.
- **Especificação:** princípios P15 a P17; §1 (o sistema é o harness); §6 (falha da execução, ligação que segura a última tarefa, pontos em aberto, processo sem estado de erro); §7 itens 8 a 11 (ligações, camada rasa, falha, saída conferida); §8.1 (o que está em estudo); §8.2 (ferramentas dos pontos, contexto por tarefa); §10 (aviso diário de todos os pontos em aberto); §11 (execução com modelo e consumo); §16; §17 (configurações novas); nova §18.9.
- **Formato de processos:** contexto, modelo e tentativas por tarefa; prazo do ponto opcional; processos ligados; ajustes novos; preparo do ponto; consumo na execução; nova §6 com o Scrum diário, as oportunidades e a retrospectiva.
- **Glossário:** harness, agente, camada rasa, gatilho, ligação entre processos, folga, fila em duas origens, processo de oportunidade, Scrum diário, retrospectiva, contexto da tarefa, consumo, preparo do ponto, ponto vencido, tentativas da IA.
- **Compatibilização** (C-91 a C-96), com **a lista exata do que muda no banco e nos contratos** (itens 1 a 14). Por decisão do usuário, os modelos conceitual, lógico e físico, os contratos e o protótipo **não foram alterados**: isso é o primeiro passo da próxima etapa (`ONDE_PARAMOS.md`).
- **Também:** nota de skills com a seção "onde isto está nas specs"; nota na D-020; `00_LEIA_PRIMEIRO.md`, `ONDE_PARAMOS.md` (com a regra do usuário de ler o pacote inteiro antes de dizer que algo falta), `CONTRATOS.md` §7 e `METODO_IMPLEMENTACAO.md` (andamento).
- Só documentos mudaram; conferidos com os testes dos documentos (grupo 4 da bateria: 8 de 8). A bateria completa roda no fim da próxima etapa, quando os modelos mudarem.

## 1.61 — 17/12/2026 — Pausa até 18/01/2027

- **Novo `ONDE_PARAMOS.md`:** onde o trabalho parou, o próximo passo (fase 2, etapa 3), as regras de trabalho com o usuário (que antes estavam só no chat) e as regras para gastar menos do limite de uso.
- **Nova Q-089:** onde ficam os anexos fixos de uma tarefa (arquivo-modelo, exemplos).
- `00_LEIA_PRIMEIRO.md` aponta para o `ONDE_PARAMOS.md`. Só documentos mudaram; conferidos com os testes dos documentos (grupo 4 da bateria: 8 de 8).

## 1.60 — 17/12/2026 — Q-088: só existe a versão atual

- **Q-088 respondida:** cada Modelo de Tarefa e de Processo tem uma versão que vale, a atual; as anteriores são histórico. Mudar um modelo nunca mexe no que já está rodando.
- **Modelo conceitual, lógico e físico:** a tabela `versao_processo_sequencia` aponta para o Modelo de Tarefa (`modelo_tarefa_id`), que entra sempre na versão atual (C-89). Migração inicial gerada de novo (F-03).
- **Contratos:** a sequência do Modelo de Processo usa `modelo_tarefa_id`; a cópia congelada guarda a versão usada de cada tarefa; nova conferência ao salvar um Modelo de Tarefa: os processos que a usam são conferidos com a versão nova, e a mudança que quebraria uma ligação é barrada (`conferirMudancaDeTarefa`). Novas conferências: a versão usada era a atual na aplicação.
- **Protótipo:** a Biblioteca passou a ser publicada antes do primeiro processo aplicado (C-90); a cópia congelada de cada processo guarda as versões.
- **Prova:** 37 de 37 ligações erradas barradas; 10 de 10 certas aceitas (inclui: a versão 2 da legenda serve para todos os processos que a usam).
- **Atualizados:** CT-14, CT-15, CT-20, formato de processos, especificação §11, decisões (D-044 e D-047), perguntas, glossário (versão atual), compatibilização e releitura.

## 1.59 — 17/12/2026 — Fase 2, etapa 2: Processos e Tarefas

- **Os 11 formatos de Processo e Tarefa** (`contratos/src/processos.ts`): entradas, saídas, passos, critérios e efeitos do Modelo de Tarefa; parâmetros, sequência e agendamento do Modelo de Processo; cópia congelada, valor do ajuste e acompanhamento dos testes do Processo Aplicado. Catálogo de testes do ponto. Decisões CT-14 a CT-26.
- **Conferência das ligações** (`contratos/src/conferir_processo.ts`), em funções puras, sem banco: a saída existe, a tarefa vem antes, o parâmetro existe, a fonte resolve o caminho, os tipos combinam, as tabelas de consulta batem, as tarefas e os pontos em uso batem com a estrutura efetiva, os testes batem com os resultados. Erro barra; aviso só mostra.
- **Efeitos são operações do catálogo**, com `para_cada` e `quando` (ao concluir ou depois do ponto).
- **Protótipo:** a Biblioteca foi escrita no formato novo (`prototipo_validacao/biblioteca.py`): 24 Modelos de Tarefa com entradas, saídas e passos; 9 Modelos de Processo com ligações, parâmetros e pontos; fontes com caminhos; parâmetros dos processos, das rotinas e do gatilho. A R11 lê o formato novo do ajuste de testes.
- **Prova:** 24 versões de tarefa, 9 de processo e 37 processos aplicados sem erro; 33 ligações erradas barradas, cada uma pelo motivo certo (`--motivos`); 9 ligações certas aceitas.
- **Compatibilização** (C-83 a C-88): `MODELO_PROCESSOS_E_TAREFAS.md` reescrito no formato final; modelo lógico §5 aponta para os contratos.
- **Nova Q-088:** como a versão nova de uma tarefa chega aos processos que a usam.
- **Atualizados:** decisões (D-047), perguntas, glossário (referência, estrutura efetiva, efeito), método, especificação, bateria (teste 3.8) e 00_LEIA_PRIMEIRO.

## 1.58 — 17/12/2026 — Fase 2, etapa 1: contratos das entidades, formatos JSON e avisos

- **Novo `CONTRATOS.md`** (D-047, em proposta) e **nova pasta `contratos/`** (no monorepo, `packages/contracts`): o formato exato de tudo o que entra e sai do sistema, em Zod 4. Decisões CT-01 a CT-13.
- **69 esquemas de tabela e os tipos básicos, gerados do modelo lógico** (`gerar_entidades.py`), sem depender do Drizzle. **30 dos 41 formatos JSON** escritos à mão; os 11 de Processo e Tarefa ficam para a etapa 2. **Os 9 avisos do canal**, só com ids, datas, números e sim/não. **Regras entre colunas** (`regras.ts`): cada tipo de lembrete exige o seu parâmetro. Mensagens de erro em português do Brasil.
- **Prova** (`node validar_prototipo.ts`): os 1287 registros do protótipo passam; 24 exemplos errados barrados; 16 exemplos bons aceitos; os 111 esquemas viram JSON Schema. A tabela dos formatos e o resultado no `CONTRATOS.md` são gerados (`gerar_doc_formatos.ts`).
- **Protótipo corrigido pelo que a prova achou** (C-79 a C-82): datas e horas com `Z`; formatos JSON no desenho novo; id sem acento; dinheiro em centavos dentro da operação. As contas de "há quantos dias" (P04 e P20) passaram a usar o dia do calendário no fuso da agência. Perguntas, regras, D1 e medida conferidos de novo; bateria completa: 24 de 24.
- **Benchmark BM-F2** (`benchmarks/BM-F2_CONTRATOS.md`): Zod 4 e JSON Schema; servidor MCP com `createMcpHandler` e o SDK do MCP v2 (responde a Q-008, item c); API com Hono e `@hono/zod-openapi`; versões conferidas.
- **Bateria:** novos testes 2.4 (os contratos saem do modelo lógico, estão em dia e compilam) e 3.8 (o protótipo passa nos contratos); o Postgres passou a ser o 2.5. `rodar_tudo.sh` roda os contratos.
- **Atualizados:** especificação (§3 e §16), método (andamento da fase 2), decisões (D-047), perguntas (Q-008), glossário (contrato de dados, esquema, JSON Schema, objeto fechado), compatibilização e 00_LEIA_PRIMEIRO.

## 1.57 — 17/12/2026 — Bateria de testes de conformidade

- **Nova `testes/bateria.py`** (pedido do usuário antes da fase 2), com 22 testes automáticos em 5 grupos: refazer tudo do zero numa cópia limpa, os modelos casam (conceitual, lógico, D1 e Postgres), o sistema se comporta (perguntas, regras, mudança com dados, tetos de linhas), os documentos não se contradizem e as páginas abrem. A própria bateria foi testada com 8 defeitos plantados; acusou todos.
- **Releitura das decisões** (grupo 6, `testes/revisao_manual.md`): D-044 a D-046 contra as anteriores e a especificação.
- **Corrigido pelo que a bateria achou** (C-74 a C-78): status da D-018 e da D-022; números velhos no conceitual, no 00_LEIA_PRIMEIRO e no lógico; imagens da página da Referência de UX dentro do pacote; a regra da migração inicial (F-03); o grupo Indicadores na lista de Configurações (D-025); o fechamento mensal no desenho dos componentes.
- **Novo `TESTES_CONFORMIDADE.md`**, gerado pela bateria.

## 1.56 — 17/12/2026 — Q-087 respondida: fechamento mensal de indicadores

- **D-046 validada:** no dia 1º (configurável), o sistema fecha sozinho os indicadores do mês anterior e grava numa tabela pequena. Produção conta pela data da entrega; financeiro, pela data em que o dinheiro chegou. Os 13 indicadores foram definidos pelo Claude, como o usuário pediu.
- **Nova tabela `indicador_mensal`** nos modelos conceitual (63 coisas), lógico e físico (69 tabelas). Definição de cada indicador em `prototipo_validacao/indicadores.py`.
- **Protótipo:** novembro e dezembro de 2026 fechados; novas perguntas P28 (meses fechados) e P29 (mês em andamento); nova regra R20; a P04 lê a taxa dos meses fechados.
- **Índices:** `indicador_mensal(indicador, periodo)`, `proposta(enviada_em)`, `entregavel(entregue_em)`.
- **Especificação §18.8**, **módulo 9d**, glossário e compatibilização (C-70 a C-73).

## 1.55 — 17/12/2026 — Q-086 respondida

- **D-045 validada:** as 13 decisões técnicas (F-01 a F-13) e as listas de histórico por páginas.
- **Nova D-046 (direção do usuário):** fechamento mensal de indicadores para toda a parte de dados. Os números estratégicos de cada mês ficam numa tabela pequena à parte, e as análises de meses passados leem dela. Substitui a taxa do funil pelos últimos 90 dias.
- **Nova Q-087:** quem fecha o mês, se um mês fechado pode ser refeito e quais indicadores entram no começo. A tabela entra no modelo depois das respostas.
- `MODELO_FISICO.md` e página de validação: a P04 aparece como provisória (até o fechamento mensal).

## 1.54 — 17/12/2026 — Etapa 3: modelo físico (proposta)

- **Novo `MODELO_FISICO.md`** (D-045, em proposta), gerado das medidas: decisões F-01 a F-13, como mudar o banco, as conferências, a medida com três anos de histórico, as regras para escrever consultas e o teto de linhas por consulta.
- **Nova pasta `modelo_fisico/`:** o gerador do esquema Drizzle (`schema.ts`, do modelo lógico), o projeto com a migração do D1 e as versões fixas, o ajuste das migrações para o D1, os dados de exemplo, o gerador de volume e os scripts que conferem e medem no D1 local (`rodar_tudo.sh`).
- **Conferido no D1 local:** o banco criado pelas migrações é igual ao modelo lógico; 41 de 41 perguntas e regras, com respostas iguais às do SQLite; uma mudança que recria tabela, com dados, passa com o ajuste.
- **Medido com 151 mil registros (três anos):** as consultas do dia a dia não crescem com o histórico; um dia de uso estimado gasta 1,6% das leituras e 2,7% das escritas do plano gratuito.
- **Achados (C-62 a C-69):** limite de 5 SELECTs por UNION no D1; o `PRAGMA foreign_keys=OFF` do drizzle-kit não vale no D1; 9 perguntas reescritas; as estatísticas do planejador podem piorar consultas; parcelas de proposta se acumulam.
- **Modelo lógico:** 4 índices da medida (em proposta) e suporte a índice parcial; §9 aponta para a etapa 3. **Protótipo:** P04, P09, P11, P12, P14, P19, P21, P23, P24 e P26 reescritas, com notas.
- **Benchmark BM-08:** Drizzle e D1 hoje. **Especificação:** stack (Drizzle e versões), §5 com as três camadas, §16. **Método:** fase 1 e práticas. **Glossário:** modelo físico, migração, linhas lidas, índice parcial, teto de linhas.
- **Nova Q-086:** validar o modelo físico.

## 1.53 — 17/12/2026 — Modelo lógico validado

- **D-044 validada** (Q-085: "Concordo com tudo."). As decisões que mudam o uso foram explicadas com exemplo antes: L-06, L-08, L-15, L-16 e L-22. As 17 técnicas foram validadas em bloco.
- **L-06 mudou:** se a mesma ficha mudou enquanto você editava, a tela avisa, mostra as duas versões e você escolhe qual fica, sem perder o que digitou. Antes era "a segunda gravação é recusada e a tela recarrega". Pelo MCP, o Claude recebe o mesmo aviso e relê. Nas tarefas isso não acontece, porque o processo define quem faz cada uma.
- **L-08 com exemplo:** a exclusão com coisas ativas ligadas é bloqueada e mostra o que falta finalizar; as partes do registro saem juntas.
- **Especificação §13:** novos "comportamentos de todas as telas" (L-06 e L-08). **§16:** o próximo passo é a etapa 3.
- `MODELO_LOGICO.md`, os esquemas e a página foram gerados de novo; o protótipo continua passando 41 de 41.

## 1.52 — 17/12/2026 — Etapa 2: modelo lógico (proposta)

- **Novo `MODELO_LOGICO.md`** (D-044, em proposta): 68 tabelas, cada coluna com tipo lógico, obrigatoriedade, padrão e descrição; regras que o banco garante, únicos, índices e regras do núcleo; decisões L-01 a L-22.
- **Nova pasta `modelo_logico/`:** a fonte única (`modelo_logico.py`), o gerador (que confere o lógico contra o conceitual), os esquemas SQLite e Postgres, o modelo em JSON e a conferência dos índices.
- **Independente de banco:** os dois esquemas carregam sem erro (SQLite e um Postgres 16 de verdade).
- **Protótipo:** o banco de teste agora é gerado do modelo lógico. 41 de 41 perguntas e regras passaram, cada regra barrada pelo motivo certo; 21 de 24 perguntas usam índice.
- **Página nova:** `visualizacao/modelo_logico.html`, para navegar e buscar tabelas e colunas.
- **Modelo conceitual:** motivo da dispensa no processo e na tarefa, nome na regra de lembrete, estados da sugestão no masculino.
- **Nova Q-085:** validar o modelo lógico.

## 1.51 — 17/12/2026 — Q-084 respondida

- **Q-084, sim:** na medição de entrega, você marca as entregas que ela espera (alguns = parcial; todos = total); quando elas acontecem, o sistema avisa; ao fechar, o prazo da parcela vira a data do fechamento, e você pode mudar. Saíram as marcas de proposta da D-043, da especificação, do modelo e dos módulos.
- **Nada mais bloqueia a etapa 2 (modelo lógico).**

## 1.50 — 17/12/2026 — Respostas do usuário aplicadas (D-042 validada e D-043)

- **D-042 validada:** testes automáticos nos pontos, **desligados por padrão**. Saíram as marcas de proposta da especificação, do formato de processos (§3b), do modelo e do glossário. O modelo ganhou o estado `parado` do ponto, o acompanhamento dos testes, o motivo da reabertura da tarefa, o ajuste `alterar_testes` e a coisa nova **Resultado de teste**.
- **D-043 (nova):**
  - Q-079: o extra cobrado vira parcela, ligada ao ajuste que a originou;
  - **entrada por JSON**: um LLM prepara mudanças, o sistema valida e cria uma sugestão, e você aprova. É o novo princípio **P14** da especificação;
  - Q-083: a parcela vence por data, sem gatilho. Num contrato sem recorrência, ela vence depois de uma **medição de entrega**, feita em data do contrato ou depois de entregas, parciais ou totais;
  - Q-080: pausar suspende só a produção; finalizar pode tornar o cliente ex-cliente; o aviso sai 30 dias antes.
- **Nova Q-084:** como a parcela se liga à medição depois de uma entrega (proposta).
- **Modelo e esquema:** a medição ganhou tipo (`periodo` ou `entrega`), "quando" e os entregáveis que espera; a parcela ganhou medição e ajuste de origem. São 62 coisas.
- **Protótipo:** P22 refeita (extra cobrado como parcela, via JSON aprovado); novas P26 (parcelas que esperam medição) e P27 (testes no ponto); R11 aceita o sistema só num ponto com testes configurados. Resultado: **41 de 41**.

## 1.49 — 16/12/2026 — Compatibilização geral do pacote

Conferência de todos os documentos contra as decisões, em rodadas, registrada em **`COMPATIBILIZACAO.md`** (arquivo novo: regras para resolver conflitos, inventário das 42 decisões e 56 achados, cada um com a correção).
- **Decisões (rodada 1):** notas de compatibilização em 16 decisões; cabeçalhos e índice corrigidos (D-014, D-018, D-019, D-021, D-032, D-033, D-034).
- **Especificação (rodada 2):** cabeçalho e §1 com a D-041; "sugestão" no lugar de "proposta" quando é o Claude que propõe; §5 virou um resumo por bloco que aponta para o modelo conceitual; §16 só com as pendências reais; §18.6 limpa (Área do cliente fora do MVP); **nova §18.7, Entregáveis (D-038)**; telas "Rotinas" e "tela única de entregáveis" em §13.
- **Modelo de dados (rodada 3):** o financeiro ficou só com as **parcelas** (descrição, valor, prazo, paga e data), sem lançamento, recorrência financeira, conta, categoria nem forma de pagamento (D-041, Q-077, Q-078). O bloco virou "Contratos e pagamentos"; o contrato ganhou `pausado` e `finalizado`. Esquema e página do modelo gerados de novo.
- **Formato de processos (rodada 4):** "dono" no lugar de "contexto", modo por tarefa, `usa_skills`, `efeitos`, agendamento padrão e o exemplo do post partindo do entregável.
- **Vocabulário (rodada 5):** método de implementação, glossário (verbete novo "Parcela"), matriz e módulos atualizados.
- **Perguntas (rodada 6):** notas em 7 respostas antigas; Q-080 corrigida (a pausa suspende só a produção); **nova Q-083** (gatilho de parcela).
- **Protótipo (rodada 7):** banco de teste refeito; perguntas de fluxo de caixa e margem retiradas; novas P23 a P25 e R19; teste R01 corrigido. Rodada 4 do protótipo: **39 de 39**.
- **Índice e módulos (rodada 8):** `MODULOS.md` com as situações de hoje; `00_LEIA_PRIMEIRO.md` com o modelo conceitual e a compatibilização na ordem de leitura.
- **Depende do usuário:** Q-079, Q-080, Q-083 e a validação da D-042.

## 1.48 — 16/12/2026 — D-042 compatibilizada com o pacote

- **D-042** reescrita com uma tabela de compatibilização com cada decisão que ela toca: Q-016, D-034, D-013 (itens 2, 3, 4 e 7), D-020, D-023, D-025, D-027 e D-041. Também lista as regras de consistência e o que muda em cada arquivo quando for validada.
- Conflitos resolvidos na proposta:
  - a liberação pelo sistema vale só para ponto sem nenhum item manual, nem do cliente;
  - a falha de um hook não é reprovação e tem contador próprio;
  - o hook só abrange tarefas do próprio trecho;
  - aviso para tarefas que usam uma saída reaberta e ficaram fora do hook;
  - o Claude não para num ponto que se resolve sozinho;
  - estado novo `parado`.
- Formato (§3b): `tentativas` virou `tentativas_max`, para não confundir com o contador de reprovações do ponto. Entraram o exemplo do ponto em uso, as validações ao salvar e o ajuste `alterar_testes`.
- `ESPECIFICACAO_TECNICA.md`: máquina de estados proposta (§6), acionamento (§7), regras do Claude (§8.2) e avisos (§10), todos marcados como proposta.
- `GLOSSARIO.md`: verbete "Hook", marcado como proposta.

## 1.47 — 16/12/2026 — Testes nos pontos: respostas do usuário

- **Q-081, sim:** um ponto só com testes pode ser liberado pelo sistema, se configurado. É uma exceção à Q-016.
- **Q-082:** cada hook diz quais tarefas abrange. Tentativas, o que fazer quando acabam e a liberação pelo sistema ficam configurados no ponto.
- **D-042** atualizada. Os testes agora são ativados no próprio ponto, e não nas Configurações. O formato foi reescrito em `MODELO_PROCESSOS_E_TAREFAS.md` §3b.
- **Princípio novo P13** na especificação: o comportamento do processo é configuração do processo, e não do backend.

## 1.46 — 16/12/2026 — Testes automáticos nos pontos (proposta)

- **D-042** (proposta): por padrão, o ponto continua como hoje. Uma opção nas Configurações permite configurar testes automáticos em cada ponto, como um stop hook: se algum teste falha, as tarefas são reabertas; se todos passam, o ponto segue para os itens manuais.
- Formato em `MODELO_PROCESSOS_E_TAREFAS.md` §3b; nota na `ESPECIFICACAO_TECNICA.md` §6.
- Perguntas novas: Q-081 (conflito com a Q-016) e Q-082 (tentativas e o que reabrir).
- Q-077 e Q-078 respondidas em 13/12: só contas a receber, com parcelas cadastradas à mão (valor, prazo, pago, data).

## 1.45 — 13/12/2026 — Fronteira do sistema

- Revisão das linhas de processo para achar o que faltava tratar. O usuário respondeu ponto a ponto.
- **D-041** (validada): o sistema é de gestão, produção de conteúdo e orquestração de agentes.
  - **Financeiro:** só "pago ou não pago" das parcelas. Substitui o "financeiro completo no MVP" da D-031.
  - **Contratos:** aviso antes do fim da vigência; renovação e reajuste manuais; um contrato contínuo pode ser pausado ou finalizado.
  - **Fora do sistema:** nota fiscal e contador, relatórios para o cliente, satisfação e cases, regras de publicidade em saúde e autorização de imagem, operação técnica dos clientes e freelancers.
  - **Planejamento, revisão e capacidade da agência:** são processos.
- `ESPECIFICACAO_TECNICA.md` (§1, §14, §18.3 e anti-requisitos em §15) e `MODULOS.md` ajustados.
- Novas perguntas Q-077 a Q-080, com as consequências no modelo de dados. **O modelo ainda não mudou.**

## 1.44 — 10/12/2026 — A gestão de referências sai do sistema

- **D-040** (validada): tudo o que era da gestão de referências sai do sistema. O usuário sempre escolhe as referências de cada trabalho e as coloca num lugar pré-definido (a definir, Q-076). No futuro, um app separado pode fazer essa gestão.
- **D-039** marcada como substituída; fica só como histórico.
- Removidos `REFERENCIAS.md`, os esboços em `telas/referencias/` e a página `visualizacao/referencias.html`.
- Tiradas as menções da `ESPECIFICACAO_TECNICA.md` (§8.2 e §13), do `GLOSSARIO.md`, do `00_LEIA_PRIMEIRO.md` e do `MODULOS.md`, que agora lista a gestão de referências como **fora**. Novo anti-requisito na especificação (§15).
- `PERGUNTAS_ABERTAS.md`: Q-064 a Q-075 encerradas; nova Q-076 (onde ficam as referências escolhidas; uma pasta do Drive não serve para o Claude ver as imagens).
- O teste do conector do Drive (10/12) ficou registrado na D-040.

## 1.43 — 10/12/2026 — Gestão de referências (proposta)

- O usuário mandou o texto "Nova frente: Gestão inteligente de referências", com o que já decidiu e o que espera do Claude.
- **D-039** registrada: os itens 1 a 6 decididos pelo usuário ficam **validados** (entra no MVP; arquivos no Drive e índice no sistema; a pasta como unidade; tudo possível à mão; nunca repetir; dois cenários e uso interno). O desenho fica em **proposta**.
- Novo **`REFERENCIAS.md`**: regras de organização no Drive (pastas, nomes, modelo do `_GUIA`, tipos de arquivo, regras para não virar bagunça), modelagem (MVP e depois), fontes de dados, Modelos de Tarefa e de Processo em JSON para os dois cenários e o uso interno, ferramentas MCP, telas, pontos de atenção técnicos e escopo. Seis mudanças propostas em relação ao texto original (M-1 a M-6), cada uma com o motivo.
- Novos esboços das 4 telas no canvas de design (biblioteca, nova coleção, direção visual na marca, validar direção), com cópia dos arquivos em `telas/referencias/`.
- `PERGUNTAS_ABERTAS.md`: Q-064 a Q-075.
- `ESPECIFICACAO_TECNICA.md` (§8.2 e §13), `MODULOS.md` (módulo 4b), `GLOSSARIO.md` (coleção, DNA, direção visual, elementos entregues, marcados como proposta) e `00_LEIA_PRIMEIRO.md` atualizados.
- `visualizacao/build_referencia_ux.py` virou `visualizacao/build_pagina_md.py`, que gera a página de leitura de qualquer documento do pacote; nova página `visualizacao/referencias.html`.
- **O modelo conceitual não mudou:** as coisas novas entram nele numa passada só, depois da validação, como foi feito com a D-038.

## 1.42 — 09/12/2026 — Referência de organização das telas (vídeo)

- O usuário enviou o vídeo "Como funciona o comercial de uma startup de IA" e a transcrição, como inspiração de organização das telas.
- `REFERENCIA_UX.md` dividido em duas partes: **parte 1** (visual, validada, D-011, sem mudança) e **parte 2** (organização das telas, proposta). A parte 2 descreve 11 telas (V-01 a V-11) dos sistemas DataCrazy, Leavo e Pulse, os 9 padrões que se repetem, 3 ideias de processo vindas da fala e 5 perguntas para debater (V-A a V-E).
- Novas imagens em `referencias/video_comercial/` (`v01` a `v11`), com nomes, e-mails, telefones, conversas e transcrições borrados.
- Nova página de leitura `visualizacao/referencia_ux.html`, gerada de `REFERENCIA_UX.md` por `visualizacao/build_referencia_ux.py` (as imagens ficam ao lado, com o mesmo caminho do .md; clique para ampliar).
- `ESPECIFICACAO_TECNICA.md` §13 e `00_LEIA_PRIMEIRO.md` apontam para a parte 2. Nenhuma decisão foi registrada e o modelo não mudou.

## 1.41 — 09/12/2026 — D-038 completa, modelo ajustado e rodada 3 de validação

- D-038 item 6 validado: o sistema registra e sugere, e o usuário decide no fechamento do período; extras com motivo em lista aberta, com a opção "Outro".
- Modelo (`visualizacao/modelo_dados.py` e `MODELO_CONCEITUAL.md`): "Entrega" vira **Entregável**; novos **Tipo de entregável** e **Ajuste da medição**; "Configuração de medição" vira **Previsão de entregáveis**; **Medição** vira o fechamento do período; **Publicação** vira complemento do entregável; **Rotina** ganha o pacote; lançamento ligado ao ajuste que cobrou um extra. Bloco 3.5 renomeado para "Projetos e entregáveis"; nova §8; anexos A (R-78 a R-81) e B (S2) atualizados.
- Esquema completo regenerado: 65 tabelas, 479 campos, 140 relacionamentos.
- `GLOSSARIO.md`: Entregável, Reserva, Tipo de entregável, Pacote, Extra, Medição.
- Banco de teste (rodada 3): dezembro de 2026 fechado, pacote da Clínica Y, extras, reserva; 22 perguntas (4 novas, 3 refeitas) e 18 regras (4 novas). Resultado: 40 de 40. Regras de uso registradas: B-1 (reserva sem período) e B-2 (o saldo passado adiante é o mesmo entregável).

## 1.40 — 09/12/2026 — D-038: entregável como unidade comum

- Registrada a D-038 (itens 1 a 5 validados): entregável como unidade comum, reserva (pronto sem data, com "válido até"), tipos de entregável livres, previsão opcional por pacote no contrato, publicação como complemento e tela única de entregáveis com filtros (padrão para todas as telas de lista).
- Em discussão: saldo do pacote e situações fora do pacote (item 6).
- O modelo conceitual ainda **não** foi alterado: a mudança será feita numa passada só, depois do item 6, seguida da rodada 3 de validação.

## 1.39 — 08/12/2026 — Validação do modelo num banco de teste

- Pedido do usuário: validar o modelo antes de seguir para a etapa 2.
- Novo `prototipo_validacao/`: banco de teste (SQLite) gerado de `visualizacao/modelo_dados.py`, preenchido com janeiro de 2027 (1.043 registros fictícios), 18 perguntas do dia a dia e 14 regras testadas tentando quebrá-las.
- Rodada 1: 24 de 32 verificações. Rodada 2, depois das correções: 32 de 32.
- Correções no modelo: o projeto aponta para o item do contrato (A-1); o processo aplicado guarda o evento que o disparou, com chave única (A-2); a credencial pode não ter ator, para o link de proposta de lead (A-3); o ponto em uso guarda o nome (A-6); a parcela tem data e gatilho separados (A-10).
- Registrados: tipo de prazo como coluna na etapa 2 (A-4); recorrência de compromissos calculada no núcleo (A-5); o contrato, e não a proposta, gera os lançamentos (A-7); regra "exatamente um" como CHECK (A-8); tipo de prazo da tarefa avulsa vem do dono (A-9); situação vazia no contato interno (A-11).
- `MODELO_CONCEITUAL.md`: tabelas e diagramas corrigidos, §6 atualizada e nova §7 (validação). Esquema completo regenerado (63 tabelas, 460 campos, 130 relacionamentos).

## 1.38 — 08/12/2026 — Esquema completo do modelo conceitual

- Pedido do usuário: um esquema único com todas as tabelas e todos os relacionamentos, em vez de pedaços.
- Novo `visualizacao/modelo_dados.py` (fonte do esquema: 63 tabelas, 456 campos, 128 relacionamentos) e `visualizacao/build_esquema.py` (gera `esquema_completo.svg` com Graphviz e confere que o esquema bate com o `MODELO_CONCEITUAL.md`).
- Na conferência, a Sugestão ganhou o campo `autor` (o ator que a preparou), que o diagrama do bloco Fundação já previa.
- A página `modelo_conceitual.html` abre agora no "Esquema completo": aproximar, arrastar, buscar tabela e clicar para destacar as ligações.
- `MODELO_CONCEITUAL.md` §2 aponta para o esquema completo.

## 1.37 — 08/12/2026 — Modelo conceitual: as seis decisões validadas

- D-037 completo: parceiro = cliente com a etiqueta `parceiro`; ficha do cliente como texto no cadastro; a tela "Rotinas e Execuções" passa a se chamar "Rotinas".
- `MODELO_CONCEITUAL.md`: seção 5 com os seis pontos validados; R-77 (etiquetas) no Anexo A.
- `MATRIZ_MARCO01.md` (I-03, I-28, I-37), `MODULOS.md` e `GLOSSARIO.md` (Etiqueta) atualizados.

## 1.36 — 08/12/2026 — Respostas ao modelo conceitual (D-037)

- Validados: dono do trabalho (cliente ou a própria agência; projeto opcional; área obrigatória no trabalho interno), status `dispensado`, versões de proposta, "sugestão" no lugar de "pacote de alterações", e "execução" mantida.
- Esclarecimento sobre o Drive: só o app para computador está fora; a API (e o conector do Claude) pode ser usada. Nota de correção no D-032; `ESPECIFICACAO_TECNICA.md` §15 e §18.4 atualizadas.
- `ESPECIFICACAO_TECNICA.md` §5, §6, §8.2 e §9: "sugestão" e o estado `dispensado`.
- `GLOSSARIO.md`: Sugestão, Proposta (só comercial), Execução, Dispensado e Dono; a definição de Skill foi corrigida (repositório, não Drive).
- Em discussão: parceiros como cliente com etiqueta (P-3) e ficha do cliente como texto (P-5).

## 1.35 — 08/12/2026 — Modelo conceitual, versão 2 (três rodadas de revisão)

- O usuário não aprovou a versão 1: faltavam os dados de cada coisa, os blocos estavam em diagramas soltos e itens já decididos tinham ficado de fora.
- `MODELO_CONCEITUAL.md` reescrito a partir de uma releitura completa das especificações:
  - 63 coisas em 11 blocos, cada uma com os dados principais e a origem;
  - mapa completo (espinha dorsal) e um diagrama com atributos por bloco;
  - rodada 1 (montagem a partir de 76 requisitos, Anexo A), rodada 2 (cobertura, achados A-01 a A-12) e rodada 3 (11 cenários de ponta a ponta, achados C-01 a C-11, Anexo B);
  - seis pontos para decisão do usuário (P-1 a P-6). Nada foi registrado em `DECISOES.md` antes da resposta.
  - a pedido do usuário, a seção 5 foi reescrita em linguagem simples: para cada ponto, como está hoje, o que se propõe, um exemplo e a pergunta.
- Novo: `visualizacao/modelo_conceitual.html` (explorador coisa por coisa, decisões e documento com os diagramas), gerado do markdown por `visualizacao/build_viewer.py`.

## 1.34 — 08/12/2026 — Modelo conceitual (fase 1, etapa 1)

- Criado o `MODELO_CONCEITUAL.md`: 9 blocos, frases de negócio para validar, diagramas e 7 suposições a confirmar.

## 1.33 — 08/12/2026 — Drizzle validado e regra de linguagem

- Q-063 validada (Drizzle no adaptador de banco).
- Regra de linguagem adicionada às regras de trabalho do pacote.

## 1.32 — 08/12/2026 — Funil validado

- Q-062 validada: ganho/perdido como ações no cartão (padrão Pipedrive), substituindo o "significado da etapa".

## 1.31 — 08/12/2026 — Acoplamento fraco e independência do banco

- D-036 (exigência do usuário): portas e adaptadores, uma função por operação, injeção de dependências, troca de banco via adaptador com testes de contrato. P12, anti-requisitos e a estrutura do monorepo atualizados.

## 1.30 — 08/12/2026 — Benchmarks da fase 1

- Criado o `benchmarks/BM-F1_MODELAGEM.md` com 7 notas (BM-01 a BM-07).
- D-035 (proposta). Novas perguntas: Q-062 (funil com status separado) e Q-063 (Drizzle).

## 1.29 — 08/12/2026 — Área do cliente como app à parte

- A Área do cliente será trabalhada como app à parte; as páginas da proposta são feitas nela; o sistema principal deixa a interface pronta. Q-061 respondida.

## 1.28 — 08/12/2026 — Área do cliente fora do MVP

- Área do cliente fora do MVP; o sistema fica preparado para a interface. Q-059 respondida, Q-060 adiada. Conflito com as páginas de proposta registrado (Q-061).

## 1.27 — 08/12/2026 — Acesso da Área do cliente

- Cliente com login próprio, um nível de acesso, uma conta por cliente. Q-060 (forma de login) aberta.

## 1.26 — 08/12/2026 — Área do cliente

- D-034 validada: Área do cliente como app separado no MVP, com tudo o que o cliente vê. O sistema principal fica sem páginas públicas. Branding. Q-058 respondida; Q-059 (aprovações no MVP?) aberta.

## 1.25 — 08/12/2026 — Correção

- D-034 voltou a "em discussão". Nota de capacidade removida (fora registrada sem conclusão da conversa). Q-058 reaberta.

## 1.24 — 08/12/2026 — Portal do cliente como frontend separado

- D-034 ajustada e validada como direção: app de frontend separado, mesma API, escopos de API (interna, MCP, portal), ator `cliente_externo`. Novo anti-requisito: nenhum app escreve direto no banco. Q-058 respondida.

## 1.23 — 08/12/2026 — Portal do cliente (futuro)

- D-034 (proposta): portal de aprovação do cliente depois do MVP, dentro do sistema, com o modelo de dados preparado na fase 1. ESPEC §18.6. Q-058.

## 1.22 — 08/12/2026 — Especificação consolidada até o D-033

- ESPECIFICACAO_TECNICA §18: consolidação de D-029 a D-033 no documento de referência para implementação.

## 1.21 — 08/12/2026 — Agendamento validado

- D-033 validada. A marcação externo/interno é visível em todo o sistema e define o tipo de prazo padrão; o trabalho externo rígido tem prioridade.

## 1.20 — 08/12/2026 — Agendamento de processos

- D-033 (proposta): âncora, origem, direção e tipo de prazo; backlog para processos sem data; resolve o agendamento dos processos internos e o encadeamento agenda → posts.
- Nova pergunta: Q-057.

## 1.19 — 08/12/2026 — Skills: pasta local e GitHub

- D-032 fechada: Skills numa pasta do repositório (clone local e GitHub); sem conector do Google Drive. D-031 (resposta 15) e D-019 revistas. Anti-requisito novo. Pasta `skills/` no monorepo.

## 1.18 — 08/12/2026 — Skills: regra final e acesso revisto

- Skills padrão, não obrigatórias, com opção de desativar. Google Drive para computador descartado. Opções A, B e C para o acesso registradas (Q-055).

## 1.17 — 08/12/2026 — Skills: obrigatoriedade e acesso

- Q-056 respondida (salvar com aviso "Skill pendente"). Q-055 em discussão, com proposta registrada no D-032.

## 1.16 — 08/12/2026 — Skills em todas as tarefas

- D-032: toda tarefa tem Skills associadas (entidade reutilizável, muitos-para-muitos, no Drive, para pessoa e IA, formato recomendado `SKILL.md`).
- Novas perguntas: Q-055 e Q-056.

## 1.15 — 07/12/2026 — Comercial flexível

- D-031: "agência é consultoria". Termos comerciais configuráveis; respostas 1 a 17 do levantamento.
- Gestão administrativa, Demandas e Finanças PF retirados. Novo princípio P11. Anti-requisitos ampliados.
- Q-006, Q-012, Q-023, Q-031, Q-034, Q-043, Q-045 e Q-047 respondidas. Q-010 respondida em parte.

## 1.14 — 07/12/2026 — Respostas: serviços, pontos, usuários

- Q-005, Q-009, Q-011, Q-016, Q-029, Q-033 e Q-035 respondidas. Q-032 adiada (áreas a decidir).
- 5 serviços registrados. Só o usuário libera pontos. MVP com um único usuário. Padrão sempre manual.

## 1.13 — 07/12/2026 — Limpeza de pendências

- Q-013, Q-036 e Q-039 marcadas como respondidas por decisões posteriores (D-030, D-023, D-027).

## 1.12 — 07/12/2026 — Respostas sobre social media

- Q-051 a Q-054 respondidas: Instagram; curtidas, comentários e salvos; estratégia de conteúdo consultiva (processo próprio); sem importação por enquanto.

## 1.11 — 07/12/2026 — Social media

- D-030: registro de publicações, histórico inteligente, métricas opcionais, tipos, pilares e regras de alternância configuráveis, agenda de conteúdos, ligação com a medição.
- `MODULOS.md` (módulo 11) e `GLOSSARIO.md` atualizados. Novas perguntas: Q-051 a Q-054.

## 1.10 — 07/12/2026 — D-029 validada

- Modo de execução por tarefa, painel de contexto, visão do pipeline, queda para manual e divisão de tarefas mistas: tudo validado.

## 1.9 — 07/12/2026 — Modo de execução por tarefa

- D-029: modo manual/IA por tarefa no processo aplicado, em lote e alterável depois; fila de IA = pronta + modo IA; painel de contexto com os mesmos dados para pessoa e IA; visão geral do pipeline.
- `MODELO_PROCESSOS_E_TAREFAS.md`, ESPECIFICACAO §6 e §13 e o GLOSSARIO atualizados.

## 1.8 — 07/12/2026 — Panorama das fases

- `METODO_IMPLEMENTACAO.md` §11: o que é feito em cada fase, com as portas de qualidade.

## 1.7 — 07/12/2026 — Método validado

- D-028 validada. Q-001: GitHub. Q-003: conta Cloudflare dedicada. Q-050 respondida.
- `METODO_IMPLEMENTACAO.md` §10: processo de benchmark e benchmarks previstos para a fase 1.

## 1.6 — 07/12/2026 — Método de implementação

- Criado o `METODO_IMPLEMENTACAO.md` e o D-028 (proposta).

## 1.5 — 07/12/2026 — Validações que bloqueavam o código

- D-027: estados, histórico **completo** (substitui a I-18), login com Cloudflare Access, stack React + TS, tipos de valor e armazenamento das saídas.
- ESPECIFICACAO §6 e §11 atualizados; §16 sem bloqueios para a modelagem física. Matriz do Marco 01 atualizada.
- Q-002, Q-026, Q-030, Q-037, Q-040, Q-041 e Q-042 respondidas.

## 1.4 — 07/12/2026 — Escopo do MVP

- D-026: tudo entra no MVP, inclusive o comercial. Ordem: modelagem física → telas → pré-MVP → testes. Substitui o §14 anterior e o escopo do D-022.
- Nova pergunta: Q-050 (método de implementação).

## 1.3 — 07/12/2026 — Configurações do sistema

- D-025: tudo o que é configurável fica nas Configurações do sistema, com lista inicial e valores padrão.
- Q-044 respondida. Q-004, Q-005, Q-025, Q-032 e Q-048 viram configuração (faltam os valores padrão).
- ESPECIFICACAO_TECNICA §17.

## 1.2 — 07/12/2026 — Respostas do levantamento comercial

- Medição configurável, sem modelo fixo; pagamento manual no MVP; funil com etapas personalizáveis (kanban), com o significado de cada etapa para as métricas.
- Q-046 e Q-049 respondidas; Q-044 respondida em parte.

## 1.1 — 07/12/2026 — Início do levantamento comercial

- Criado o `LEVANTAMENTO_COMERCIAL.md`: descrição do sistema de referência (só as ideias, não a UI), requisitos RC-01 a RC-09 e leitura arquitetural.
- D-024: efeitos de tarefa sobre registros; processos disparados por evento; Drive integrado no sistema.
- `MODULOS.md` atualizado. Novas perguntas: Q-043 a Q-049.

## 1.0 — 07/12/2026 — Consolidação para implementação

- **`ESPECIFICACAO_TECNICA.md`:** documento consolidado para quem vai implementar, com princípios, stack, componentes, entidades, máquinas de estado (proposta), motor de execução, ferramentas MCP, acionamento, reunião assistida, lembretes, histórico, segurança, telas, fases, anti-requisitos e pendências que bloqueiam o código.
- **`ATA_2026-12-07.md`:** raciocínio completo da sessão, incluindo as alternativas descartadas.
- **`MATRIZ_MARCO01.md`:** vigência de cada decisão do Marco 01.
- **`referencia_marco01/`:** cópia dos requisitos, do checklist e das telas do Marco 01. O pacote fica autossuficiente.
- `DECISOES.md` ganhou um índice com status. `00_LEIA_PRIMEIRO.md` foi reescrito com a ordem de leitura.
- Novas perguntas: Q-041 (autenticação web) e Q-042 (stack do frontend).

## 0.20 — 07/12/2026 — Fontes de dados por referência

- `MODELO_PROCESSOS_E_TAREFAS.md`: nova seção "Fontes de dados". As ligações referenciam fontes externas por caminho, com um registro de fontes e resolução na aplicação e na liberação. O esquema do cliente não fica fixo.
- Q-038 reformulada.

## 0.19 — 07/12/2026 — Mecanismo oficial e formato genérico

- D-023: mecanismo oficial de acionamento e controle de acesso (consolida D-020 e D-021).
- Criado o `MODELO_PROCESSOS_E_TAREFAS.md` (proposta v0): ordem separada dos dados, tipos de valor, Modelo de Tarefa, Modelo de Processo, Processo Aplicado com ajustes, Tarefa e Ponto em uso.
- Novas perguntas: Q-037 a Q-040.

## 0.18 — 07/12/2026 — Telegram como segunda via

- Complemento ao D-021: o Telegram serve como acionamento humano (avisos e "executa" pelo celular), mas não como acionamento automático pelo sistema. O canal próprio continua como via automática.

## 0.17 — 07/12/2026 — Executor local fechado

- D-021 fechado: das 9h às 17h com canal próprio; riscos e mitigações da flag de canais em desenvolvimento; VM como opção futura.

## 0.16 — 07/12/2026 — Execução ilimitada no dia

- Complemento ao D-021: sessão aberta com canal próprio, que consulta o sistema sem gastar cota e só aciona o Claude quando há trabalho. O `/loop` fica como alternativa sem código, mas gasta cota a cada intervalo.

## 0.15 — 07/12/2026 — Síntese do caminho recomendado

- D-022 (proposta): três motores para o MVP; o que fica para depois; risco da cota; próximo passo.

## 0.14 — 07/12/2026 — Executor local

- D-021: Claude Code local processando a fila com `/loop` ou canal próprio; modelo híbrido com as rotinas na nuvem.

## 0.13 — 07/12/2026 — Pontos de ancoragem não consomem rotinas

- Segundo complemento ao D-020: retomada disparada na validação ("Aprovar e continuar com Claude"); rotinas reservadas ao que começa sem o usuário; o limite real é a cota de uso.

## 0.12 — 07/12/2026 — Encadeamento de tarefas numa execução

- Complemento ao D-020: encadeamento numa mesma execução, revisão só nos pontos de ancoragem, estado no sistema, rotinas combinando gestão e fila, botão "Continuar com Claude".

## 0.11 — 07/12/2026 — Acionamento da execução por IA

- D-020: fila de execução de IA, reserva de tarefas, ferramentas MCP e cinco gatilhos possíveis.
- Nova pergunta: Q-036.

## 0.10 — 07/12/2026 — Conectores no nível da tarefa

- D-019 atualizada: Canva fora por agora; Figma Pro com MCP; conectores configurados por tarefa; catálogo de ferramentas; o passo cai para o roteiro guiado se não houver conector.

## 0.9 — 07/12/2026 — Conectores

- D-019: conectores do Claude como executor de passos; modo de execução por passo; onde fica cada tipo de integração.
- Nova pergunta: Q-035.

## 0.8 — 07/12/2026 — Roteiro guiado

- D-018: modo Assistido como roteiro guiado; entradas obrigatórias no lugar de ramificações; "gerar post" como Modelo de Processo.
- Nova pergunta: Q-034.

## 0.7 — 07/12/2026 — Prazos, contrato da tarefa e "tudo é processo"

- D-015 (prazos padrão editáveis), D-016 (tarefa como contrato automatizável) e D-017 (tudo é processo; interno e externo; recorrência).
- Q-027 respondida. Novas perguntas: Q-029 a Q-033.
- Glossário ampliado.

## 0.6 — 07/12/2026 — Vocabulário

- D-014: Modelo de Processo, Processo Aplicado, Modelo de Tarefa e Tarefa (validados). Separação entre tarefa e item de validação (proposta).
- Criado o `GLOSSARIO.md`.
- Q-022 respondida. Novas perguntas: Q-024 a Q-028.

## 0.5 — 07/12/2026 — Pontos de ancoragem: acionamento, refazer e liberação forçada

- D-013 recebeu as respostas complementares 6 a 9.
- Q-019, Q-020 e Q-021 respondidas. Novas perguntas: Q-022 (nomenclatura) e Q-023 (foco da revisão).

## 0.4 — 07/12/2026 — Pontos de ancoragem detalhados

- D-013 validada no conceito: sem concorrência, ponto de ancoragem único com várias ações, abrangência do trecho, refazer ou sessão de ajuste, personalização na atribuição.
- Q-014, Q-015, Q-017 e Q-018 respondidas. Novas perguntas: Q-019 a Q-021.

## 0.3 — 07/12/2026 — Novo conceito: pontos de ancoragem

- D-013 (em discussão): tarefas concorrentes e pontos de ancoragem nos processos. Conflitos com I-13, I-19 e 3.8 do Marco 01 sinalizados.
- Perguntas Q-014 a Q-018.

## 0.2 — 07/12/2026 — Pacote focado só na InovaClínicas

- A pedido do usuário, saíram todas as menções a outros sistemas. O pacote trata **exclusivamente da InovaClínicas**.
- As decisões foram renumeradas de D-001 a D-012. Saíram dois itens que não diziam respeito ao produto: a ordem de construção entre sistemas e a integração com outro sistema.
- A imagem de referência foi renomeada para `referencias/ux_referencia.png`.
- Começa a fase de **módulos e funcionalidades** (ver `MODULOS.md`).

## 0.1 — 07/12/2026 — Abertura da nova fase

**Contexto.** O pacote do Marco 01 foi lido. Três novidades redirecionaram o projeto: o escopo ampliado, a preparação para agentes e a troca do Firebase pelo Cloudflare.

**Registrado:** decisões, perguntas abertas e a referência de UX.

**Substituído do pacote anterior:**
- Firebase/Firestore, plano Spark e "sem backend próprio" → Cloudflare (D-002).
- Espelho no Supabase e importação por copiar e colar → API, MCP e propostas (D-004, D-006).
- Plano de marcos e ordem de construção → passam a ser históricos (D-001).
- Referência visual principal → nova referência de UX (D-011).

**Conflito sinalizado:** a decisão I-18 do Marco 01 colide com o histórico de eventos (Q-002).

**Lição desta sessão:** uma decisão só conta como registrada quando está escrita no pacote, com o contexto junto.
