# Perguntas abertas — mHBOS

> **Situação em 20/12/2026:** a arquitetura do harness entrou no banco e nos contratos, com as colunas que o usuário aprovou item a item (D-055, versão 1.65). O banco já está preparado para Claude Code e Codex; a **Q-090** continua em aberto (quem escolhe a ferramenta). Nova: **Q-091** (o nome do ator do agente), respondida em 21/12: "Sim, troca".

> **Situação em 18/12/2026:** a arquitetura do harness foi validada (D-048 a D-054). Nova: **Q-090** (Claude Code e Codex), que o usuário quer estudar antes de decidir. O prazo dos pontos foi respondido na conversa: prazo opcional por ponto, sem prazo padrão geral (D-053).
>
> **Situação em 17/12/2026:** Q-079, Q-080, Q-083 e a D-042 foram respondidas (D-042 e D-043). A Q-084 também foi respondida. A **etapa 2 (modelo lógico)** foi validada na Q-085 (D-044). A **etapa 3 (modelo físico)** foi validada na Q-086 (D-045), e o fechamento mensal de indicadores, na Q-087 (D-046). **A fase 1 está completa**, e a bateria de testes de conformidade passou (`TESTES_CONFORMIDADE.md`). A **fase 2 (contratos)** está nas etapas 1 e 2 de 4 (`CONTRATOS.md`, D-047); a revisão é na porta da fase. A **Q-088** (versão dos modelos) foi respondida: só existe a versão atual; as anteriores são histórico. Nova: **Q-089** (anexos fixos de uma tarefa). A **Q-076** (lugar das referências) fica para a estrutura de pastas. As outras ficam para fases posteriores:
> - **Q-004, Q-025, Q-032 e Q-048:** valores padrão das configurações, antes da fase 6.
> - **Q-028:** telas, na fase 4.
> - **Q-007 e Q-008:** verificações técnicas durante a implementação.
> - **Q-010:** atalho do Console na fase 4; casos de calendário na fase 3.

| ID | Pergunta | Ligada a | Prioridade |
|---|---|---|---|
| Q-001 | ✅ Respondida em 07/12: **repositório no GitHub**, com as especificações em `specs/` (D-028). | D-028 | — |
| Q-002 | ✅ Respondida em 07/12: histórico **completo** (auditoria total, versionamento de Modelos e configurações); a I-18 fica substituída (D-027). | D-027 | — |
| Q-003 | ✅ Respondida em 07/12: **conta Cloudflare dedicada**; o usuário configura. | D-028 | — |
| Q-004 | 🛠️ *Vira configuração (D-025); falta definir os valores padrão.* **Lista de lembretes e automações do sistema** (camada 1 do D-010): quais avisos, com que antecedência, por qual canal (Telegram, e-mail ou outro) e em quais horários. Inclui os horários da varredura dos pontos em aberto (18/12, D-053). | D-008, D-009, D-053 | Alta |
| Q-005 | ✅ Respondida em 07/12: a autonomia é **configurada no Modelo** (modo por tarefa, D-029), com **padrão sempre manual**. Escritas sensíveis continuam passando por proposta (D-005). | — | — |
| Q-006 | ✅ Respondida em 07/12: levantamento em nível de entidades feito (D-031). Comercial e financeiro com estruturas configuráveis; o **administrativo é feito por processos**, sem módulo próprio. *(16/12: o financeiro foi reduzido ao "pago ou não pago" das parcelas, D-041.)* | D-031 | — |
| Q-007 | **O botão de reunião consegue abrir o Claude com a mensagem já preenchida pelo link?** Se não, a alternativa é copiar e colar. Verificar na implementação. | D-010 | Baixa |
| Q-008 | **Verificações técnicas:** (a) conector MCP personalizado no Claude.ai disponível no app do celular; (b) se execuções de Rotina disparadas por API contam no limite de 5 por dia do Pro; (c) caminho atual recomendado pela Cloudflare para MCP remoto. *(17/12/2026: o item (c) foi respondido pela pesquisa BM-F2-02: `createMcpHandler`, sem sessão, com o SDK do MCP v2. Os itens (a) e (b) continuam para a implementação.)* | D-006, D-007, D-008 | Média |
| Q-009 | ✅ Respondida em 07/12: **MVP com um único usuário** (o fundador). A estrutura de atores e permissões continua preparada (D-005). | — | — |
| Q-010 | **Pendências do Marco 01 (parcial):** ✅ Skills ficam no Drive, com link no sistema (D-031); *(mudou: Skills no repositório, D-032)* ✅ edições em processos aplicados são feitas por **ajustes** (D-013); recorrências pelos Cron Triggers (D-002). **Em aberto:** posição do atalho do Console (fase 4) e casos de calendário, como fuso e exceções (fase 3). | Marco 01 | Baixa |
| Q-011 | ✅ Respondida em 07/12: a referência já foi fornecida pelo usuário. A extração detalhada (cores, fontes, espaçamentos) é trabalho da fase 4, sem nova entrada do usuário. | — | — |
| Q-012 | ✅ Respondida em 07/12: **cadastro único** contato → oportunidade → cliente. Leads podem ser incompletos: basta um identificador (D-031). | D-031 | — |
| Q-013 | ✅ Respondida em 07/12: coberto pelo módulo **Social media e conteúdo** (D-030), que vale para a empresa e para os clientes. | — | — |
| Q-014 | ✅ Respondida em 07/12: **sem concorrência por enquanto** (D-013). | D-013 | — |
| Q-015 | ✅ Respondida em 07/12: **conceito único de ponto de ancoragem**, que pode reunir várias ações (D-013). | D-013 | — |
| Q-016 | ✅ Respondida em 07/12: **só o usuário** libera pontos de ancoragem. Nem o cliente nem o agente liberam. **Exceção (D-042, validada em 17/12):** um ponto só com testes automáticos pode ser liberado pelo sistema, se você configurar. Os testes vêm desligados por padrão. | — | — |
| Q-017 | ✅ Respondida em 07/12: **refazer o trecho** ou abrir uma **sessão de ajuste** com contexto (D-013). | D-013 | — |
| Q-018 | ✅ Respondida em 07/12: **personalização na atribuição**, por texto, prompt ou JSON (D-013). A liberação forçada passou para a Q-021. | D-013 | — |
| Q-019 | ✅ Respondida em 07/12: o ponto é acionado quando **todas as tarefas do trecho** estão concluídas; depois, o usuário valida. | D-013 | — |
| Q-020 | ✅ Respondida em 07/12: **refazer só as tarefas escolhidas**. (Limite de tentativas e registro de cada tentativa: proposta de registrar todas no histórico.) | D-013 | — |
| Q-021 | ✅ Respondida em 07/12: a liberação forçada **existe** e entra pelo mesmo mecanismo de ajustes (texto, prompt ou JSON), com justificativa. | D-013 | — |
| Q-022 | ✅ Respondida em 07/12: Modelo de Processo / Processo Aplicado / Modelo de Tarefa / Tarefa (D-014). | D-014 | — |
| Q-023 | ✅ Respondida em 07/12: **sim, opcional** (D-031). | D-031 | — |
| Q-024 | ✅ Respondida: os campos do Modelo de Tarefa são os do **contrato da tarefa** (D-016), mais o modo padrão e a aptidão para IA (D-029). Ver `MODELO_PROCESSOS_E_TAREFAS.md`. Skills no Drive (D-031). *(Mudou: Skills no repositório, D-032.)* | D-016, D-029 | — |
| Q-025 | 🛠️ *Vira configuração (D-025); falta definir os valores padrão.* **Prazos nos processos:** cada tarefa tem uma data fixa ou um prazo relativo ao início (D+3)? Como os pontos de ancoragem e o tempo de espera pela validação afetam os prazos seguintes? | D-013 | Alta |
| Q-026 | ✅ Respondida em 07/12: estados validados (D-027). | D-027 | — |
| Q-027 | ✅ Respondida em 07/12: tudo é processo; contexto interno (área) ou externo; recorrência diária, semanal ou mensal (D-017). *(Hoje o "contexto" é o **dono** do trabalho, D-037.)* | D-017 | — |
| Q-028 | **Telas novas:** editor do Modelo com pontos de ancoragem, tela de validação do ponto, tela de diferença da personalização. | D-013, D-011 | Média |
| Q-029 | ✅ Respondida em 07/12: **inicialmente manual**. No futuro, possibilidade de conectar ferramentas de geração de imagem e vídeo (por exemplo, Higgsfield). | — | — |
| Q-030 | ✅ Respondida em 07/12: textos e dados no D1; arquivos no Drive, como link (D-027). | D-027 | — |
| Q-031 | ✅ Respondida em 07/12: **sim**, como efeito de tarefa (D-024, D-031). | D-031 | — |
| Q-032 | 🛠️ Configuração (D-025). **Áreas internas a decidir pelo usuário** (sem urgência; antes da fase 6). | D-017 | Baixa |
| Q-033 | ✅ Respondida em 07/12: os 5 serviços são: **Identidade visual**; **Social media** (contínuo e pacote); **Desenvolvimento de sites e landing pages**; **Vídeos** (edição e criação de vídeo institucional); **Papelaria** (a parte digital da papelaria das clínicas). | — | — |
| Q-034 | ✅ Respondida em 07/12: **validado** (D-031). | D-031 | — |
| Q-035 | ✅ Respondida em 07/12: **não faz sentido agora**. A lista do catálogo e o teste do MCP do Figma ficam para a fase de uso real (fase 7). | — | — |
| Q-036 | ✅ Respondida em 07/12: superada pelo **D-023** (mecanismo oficial: canal das 9h às 17h, Telegram como via humana, rotinas às 7h e 19h). | — | — |
| Q-037 | ✅ Respondida em 07/12: tipos de valor validados (D-027). | D-027 | — |
| Q-038 | ✅ Reformulada em 07/12: o formato de processos **referencia** fontes de dados externas (`{{fonte.caminho}}`) e não fixa o esquema do cliente. A estrutura dos dados do cliente será definida no módulo Clientes, mais tarde. | MODELO_PROCESSOS | — |
| Q-039 | ✅ Respondida em 07/12: **sim**: cada edição gera uma versão imutável, e os Processos Aplicados guardam a versão usada (D-027, histórico completo). | — | — |
| Q-040 | ✅ Respondida em 07/12: textos e dados no D1; arquivos no Drive, como link (D-027). | D-027 | — |
| Q-041 | ✅ Respondida em 07/12: Cloudflare Access com login Google (D-027). | D-027 | — |
| Q-042 | ✅ Respondida em 07/12: React + TypeScript, Tailwind e biblioteca de componentes, no Cloudflare (D-027). | D-027 | — |
| Q-043 | ✅ Respondida em 07/12: **um modelo geral com variações por serviço** (D-031). | D-031 | — |
| Q-044 | ✅ Respondida em 07/12: pagamento manual no MVP; **exigência de assinatura no aceite vira configuração** (D-025). | D-025 | — |
| Q-045 | ✅ Respondida em 07/12: **fora do sistema** (D-031). | D-031 | — |
| Q-046 | ✅ Respondida em 07/12: a medição será **configurável por parâmetros**; nenhum modelo é fixado agora. O detalhamento fica para depois. *(Substituída pela D-038: a medição é o fechamento do período, com cada diferença decidida pelo usuário.)* | historico/LEVANTAMENTO_COMERCIAL | — |
| Q-047 | ✅ Respondida em 07/12: **sem módulo próprio**: fila de tarefas e "Ajuste pontual" bastam (D-031). | D-031 | — |
| Q-048 | 🛠️ *Vira configuração (D-025); falta definir os valores padrão.* **Estrutura de pastas no Drive:** quais modelos de árvore (por cliente, por projeto, por serviço)? Quando são criadas (aceite, pagamento, início do projeto)? | historico/LEVANTAMENTO_COMERCIAL | Média |
| Q-049 | ✅ Respondida em 07/12: as etapas do funil são **personalizáveis** num quadro kanban. Ainda ligada à Q-012 (onde ficam os contatos antes de virarem clientes). | historico/LEVANTAMENTO_COMERCIAL | — |
| Q-050 | ✅ Respondida em 07/12: método validado (D-028, `METODO_IMPLEMENTACAO.md`). | D-028 | — |
| Q-051 | ✅ Respondida em 07/12: **Instagram** no MVP (outras redes ficam configuráveis para o futuro). | D-030 | — |
| Q-052 | ✅ Respondida em 07/12: métricas **padrão: curtidas, comentários e salvos** (todas opcionais; a lista continua configurável). | D-030 | — |
| Q-053 | ✅ Respondida em 07/12: **não são definidos agora**: tipos, pilares e regras da empresa serão definidos de forma **consultiva**, como trabalho do próprio processo de estratégia de conteúdo. | D-030 | — |
| Q-054 | ✅ Respondida em 07/12: **sem importação por enquanto**. O que está publicado hoje se baseia só na identidade visual e ainda será bem expandido. | D-030 | — |
| Q-055 | ✅ Respondida em 08/12: Skills numa **pasta do repositório** (clone local = pasta no disco; GitHub = versões), usadas nativamente pelo executor local. **Sem conector do Google Drive** (D-032). *(Corrigido pela D-037: o Drive pode ser usado pela API e pelo conector; só não se usa o app para computador.)* | D-032 | — |
| Q-056 | ✅ Respondida em 08/12: Skills são **padrão**, mas **não obrigatórias**; o usuário pode **desativar** por Modelo ou por tarefa (D-032). | D-032 | — |
| Q-057 | ✅ Respondida em 08/12: D-033 **validada**. A marcação externo/interno (contexto) define o padrão do tipo de prazo *(hoje, o dono: cliente ou empresa, D-037)* (externo = rígido; interno = flexível), alterável caso a caso. | D-033 | — |
| Q-058 | ✅ Respondida em 08/12: **Área do cliente** como app separado sobre a mesma API, com propostas, cópias de contratos, links de resultados e aprovações (D-034). | D-034 | — |
| Q-059 | ✅ Respondida em 08/12: aprovações ficam **fora do MVP**, junto com toda a Área do cliente (D-034). | D-034 | — |
| Q-060 | ⏸️ **Adiada:** forma de login da Área do cliente, a decidir quando ela for construída (pós-MVP). | D-034 | Baixa |
| Q-061 | ✅ Respondida em 08/12: a Área do cliente **será trabalhada** como app à parte, e as páginas da proposta são feitas nela. No MVP do sistema principal, só a **interface pronta** (API e dados). | D-034 | — |
| Q-062 | ✅ Respondida em 08/12: **sim**. As colunas do funil são só as etapas em andamento; "fechou" e "não fechou" (ganho/perdido) são **ações no cartão**; o negócio fechado sai do quadro e fica no histórico (padrão Pipedrive). Substitui o "significado da etapa" do RC-11. | D-035 | — |
| Q-063 | ✅ Respondida em 08/12: **sim**, Drizzle ORM, isolado no adaptador de banco (D-035, D-036). | D-035 | — |
| Q-064 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-065 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-066 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-067 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-068 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-069 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-070 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-071 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-072 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-073 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-074 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-075 | ✅ Encerrada em 10/12: a gestão de referências saiu do sistema (D-040). | D-040 | — |
| Q-076 | **Lugar das referências escolhidas:** em que pasta o usuário coloca as referências de cada trabalho (por exemplo, uma pasta de referências dentro da pasta de assets do cliente)? Definir junto com a estrutura de pastas do cliente (D-024). **Atenção:** para o Claude ver as imagens, elas precisam estar numa pasta que o Claude Code lê no computador, ou anexadas na conversa. Uma pasta do Drive não serve (teste de 10/12, D-040). | D-040, D-024 | Baixa |
| Q-077 | ✅ Respondida em 13/12 (11h11): as compras da empresa (contas a pagar) ficam fora. Só as contas a receber entram, de forma muito simples: cada parcela tem valor, vencimento (prazo), a marcação de pago e a data do pagamento. Saem do modelo Lançamento, Recorrência financeira, Categoria financeira e Conta financeira. | D-041 | Alta |
| Q-078 | ✅ Respondida em 13/12 (11h11): as mensalidades **não** são geradas sozinhas. Ao registrar o contrato, o usuário diz quantas mensalidades, quais e o valor de cada uma (lista simples). | D-041 | Alta |
| Q-079 | ✅ **Respondida em 17/12 (D-043):** sim. O extra cobrado vira uma parcela que você adiciona no contrato, à mão ou por JSON preparado por um LLM (vira sugestão, que você aprova). A parcela guarda o ajuste que a originou. | D-041, D-038, D-043 | — |
| Q-080 | ✅ **Respondida em 17/12 (D-043):** sim. Pausar suspende só a produção; as parcelas ficam como estão. Finalizar encerra e, sem outro contrato ativo, o cliente vira ex-cliente. Aviso de fim de vigência 30 dias antes, configurável. | D-041, D-043 | — |
| Q-081 | ✅ Respondida em 16/12: **sim**. Um ponto só com testes, sem itens manuais, pode ser liberado pelo sistema quando todos passam, se o ponto estiver configurado assim. O Claude e o cliente continuam sem liberar. | D-042, Q-016 | — |
| Q-082 | ✅ Respondida em 16/12: cada hook diz qual tarefa ou conjunto de tarefas abrange (o loop fica ali). Quantas vezes rodar, quando passar a checagem para o usuário e se ela passa ou não: tudo configurado no ponto. | D-042 | — |
| Q-083 | ✅ **Respondida em 17/12 (D-043):** a parcela vence por **data**. Contrato com recorrência: datas (mensalidades). Contrato sem recorrência: **medições**, em datas definidas no registro do contrato ou depois de entregas, parciais ou totais. O gatilho saiu do modelo. | D-031, D-041, D-043 | — |
| Q-084 | ✅ **Respondida em 17/12 (D-043): sim.** Medição depois de entrega: (1) na medição, você marca quais entregáveis ela espera (alguns = parcial; todos = total); (2) quando eles são entregues, o sistema avisa que a medição pode ser fechada; (3) ao fechar, o prazo da parcela ligada a ela passa a ser a data do fechamento, e você pode mudar. | D-043, D-038 | — |
| Q-085 | ✅ Respondida em 17/12: **modelo lógico validado** (D-044), "Concordo com tudo." L-06 ficou com o aviso das duas versões (sem perder o que foi digitado); L-08 bloqueia e avisa, com as partes saindo juntas; L-15 e L-22 confirmadas; as 17 técnicas validadas em bloco. | D-044 | — |
| Q-086 | ✅ Respondida em 17/12: **modelo físico validado** (D-045). As 13 decisões técnicas ("Faz sentido, eu aceito") e a página do cliente e as listas de histórico com o resto por páginas ("pode ser o item 2 assim"). A taxa do funil pelos últimos 90 dias **não** foi aceita: o usuário pediu um fechamento mensal de indicadores, para toda a parte de dados (D-046, Q-087). | D-045 | — |
| Q-087 | ✅ Respondida em 17/12: (1) há uma **data de fechamento**, o dia 1º (configurável), e o sistema fecha sozinho; (2) **medição e financeiro são separados**: produção conta pela data da entrega, financeiro pela data em que o dinheiro chegou (o atraso fica num indicador próprio); (3) os indicadores, **o Claude define** (13, na D-046); (4) personalização futura por ferramenta externa, lendo a tabela do fechamento ou uma cópia do banco. | D-046 | — |
| Q-088 | ✅ Respondida em 17/12: **cada modelo tem uma versão só, a atual**: "Não existe versão 2 de um processo de template. Existe a versão atual. Pode salvar histórico, se quiser, mas só existe uma versão atual." E "alterações nos processos de template não influenciam no que já está rodando". Aplicado: os Modelos de Processo usam sempre a versão atual de cada Modelo de Tarefa; as versões anteriores são histórico; a cópia congelada do processo aplicado guarda a versão usada; salvar um Modelo de Tarefa confere os processos que o usam (CT-15, CT-20). | D-047 | — |
| Q-089 | **Onde ficam os anexos fixos de uma tarefa?** Exemplo: a tarefa "Montar arte" usa sempre o mesmo arquivo-modelo do Figma e uma pasta de exemplos. Hoje isso só entra como uma entrada do tipo link, com valor fixo, ligada em cada processo que usa a tarefa. **(a) Recomendado:** um campo próprio no Modelo de Tarefa, "materiais de apoio": links e arquivos que aparecem no painel da tarefa para você e vão junto para o Claude, sem precisar ligar em cada processo. **(b)** Deixar como está. Levantada pelo usuário em 17/12/2026 ("ver onde precisa colocar anexos e skills"). | D-018, D-029, CT-16 | Média |
| Q-090 | **Claude Code e Codex** (D-052, em estudo): (1) usar também o Codex, além do Claude Code? (2) Quem escolhe a ferramenta de cada tarefa? Proposta: o sistema, por regra, pela ferramenta que a tarefa pede e pela cota que sobra; se as duas estão no limite, a tarefa espera. (3) O executor chama as ferramentas direto, uma chamada por tarefa (`claude -p` e `codex exec`), numa VPS 24h? Pela página oficial da Anthropic conferida em 18/12/2026, o `claude -p` logado na própria assinatura é aceito e gasta o limite dela; o login da assinatura continua proibido no Agent SDK e em programas de terceiros. As regras do Codex precisam ser conferidas. Até a resposta, valem a D-007 e a D-023. Usuário (18/12): "eu ainda preciso estudar um pouco mais... por enquanto eu deixo isso como uma pendência." **Em 20/12 (D-055):** o banco e os contratos já estão preparados para as duas ferramentas ("eu quero já deixar preparado para usar tanto codex quanto claude code"): a ferramenta em cada execução e sessão, e nas Configurações o limite de uso por ferramenta (vazio por enquanto) e a ferramenta preferida. Continuam em aberto os itens (1) a (3) e os valores dos limites. | D-052, D-055, D-007, D-023 | Média |
| Q-091 | ✅ Respondida em 21/12: **sim, o tipo de ator `claude` passou a se chamar `agente`** ("Sim, troca"; versão 1.66, D-055). Era: **O tipo de ator `claude` passa a se chamar `agente`?** Desde 20/12 (D-055), a sessão se chama "sessão do agente" e uma execução pode ser do Claude Code ou do Codex, mas o ator que aparece no histórico ainda é do tipo `claude` (e dois indicadores se chamam `tarefas_concluidas_claude` e `falhas_claude`). **(a) Recomendado:** renomear para `agente` agora, enquanto o banco ainda não foi para produção (a migração inicial pode ser gerada de novo, F-03); quem fez cada execução continua na coluna `ferramenta`. **(b)** Deixar `claude` até a Q-090. Levantada pelo Claude ao aplicar a D-055 (C-101). | D-052, D-055 | Baixa |
