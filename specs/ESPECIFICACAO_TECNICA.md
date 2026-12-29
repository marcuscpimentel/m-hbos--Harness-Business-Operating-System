# Especificação técnica do mHBOS

**Versão:** 2.0, reescrita em 22/12/2026, e atualizada na 2.2, em 29/12/2026 (context, bloco e centralizador). A anterior está em `historico/v1.73/ESPECIFICACAO_TECNICA.md`.
**Para quem:** quem vai implementar, pessoa ou agente, sem ter participado das conversas.

## 0. Como usar este documento

- Descreve o estado atual da arquitetura. O porquê de cada decisão está no `DECISOES.md`.
- As regras do motor estão no `MOTOR.md`. O formato de cada peça, no `FORMATOS.md`. Este documento não repete os dois.
- Se algo contradiz uma decisão validada, vale a decisão mais recente. A ordem completa está no `00_LEIA_PRIMEIRO.md`.
- **O que existe em código hoje é prova do desenho, em Python, e os contratos, em TypeScript.** O sistema começa na fase 3 (`METODO_IMPLEMENTACAO.md`).

## 1. Visão do produto

O mHBOS é um **molde**: um sistema de processos que qualquer empresa instala e adapta. Cada empresa tem a sua cópia, com o banco só dela (D-133). A empresa cria os processos, liga uns aos outros, conecta os serviços que usa e escolhe que dados guarda. O sistema executa, com uma pessoa, um agente de IA ou uma função em cada etapa.

**O que ele resolve:**

1. **Trabalho rastreável.** Em qualquer ponto, saber que etapa foi feita, por quem e quando.
2. **Organização constante.** Prazos, lembretes e rotinas andam sem depender do computador ligado (D-008).
3. **Automação aos poucos.** Uma etapa começa na mão e passa para o agente quando se prova estável (D-018).
4. **Agentes no lugar certo.** O sistema guarda a memória e a fila. O agente executa e prepara. Quem decide é você, nos pontos (D-005, D-048).

**Três camadas:**

| Camada | O que é | Quem mexe |
|---|---|---|
| **Motor** | Processos, etapas, blocos, funções, conexões, histórico, fila. Não conhece nenhum negócio | O mHBOS |
| **Essenciais** | 11 esquemas que quase toda empresa usa, com botão de ligar e desligar (`ESSENCIAIS.md`) | Vêm prontos; a empresa pode acrescentar campos |
| **Da empresa** | Esquemas livres, processos, blocos, funções e conexões dela | A empresa |

Para começar mais rápido, há 18 esquemas livres prontos (`LIVRES.md`) e modelos gerais de processo e de etapa (`MODELOS.md`). Um modelo é copiado, e a cópia é da empresa.

## 2. Princípios de arquitetura (obrigatórios)

| # | Princípio | Origem |
|---|---|---|
| P1 | **A API é o núcleo.** Toda regra fica no servidor. A tela e o MCP são clientes finos da mesma camada | D-005 |
| P2 | **Regra é do sistema, julgamento é do agente.** Prazo, liberação, conta e conferência são código. A IA fica para o que exige julgamento | D-009 |
| P3 | **Propor e aprovar.** O agente não altera dado sensível: cria uma sugestão, e você aprova item a item | D-005, D-037 |
| P4 | **Histórico de tudo.** Quem, o quê, quando, antes e depois | D-005, D-027 |
| P5 | **Estados explícitos,** de listas fechadas, conferidos no servidor | D-005 |
| P6 | **Dentro do processo, uma etapa de cada vez.** Toda etapa lê o que as anteriores entregaram. Nenhuma é pulada por condição | D-013, D-132 |
| P7 | **Se o caminho muda, são processos encadeados.** Quem liga é o bloco, pelo resultado. O processo não sabe de que bloco faz parte | D-067, D-068 |
| P8 | **A fila fica no sistema.** Canal, mensagens e rotinas só avisam. O conteúdo vem sempre pelas ferramentas | D-023 |
| P9 | **Independente de modelo de IA e de fornecedor** | D-006, D-058 |
| P10 | **Infraestrutura gratuita ou barata** | D-003 |
| P11 | **O motor não conhece o negócio.** Cliente, venda, post e parcela são esquemas. Nenhuma coluna ou regra do motor cita um deles | D-058, D-059 |
| P12 | **Acoplamento fraco.** O núcleo não importa banco nem serviço. Tudo o que é de fora entra por um adaptador, com testes de contrato | D-036 |
| P13 | **O comportamento é configuração da peça,** e não código: testes, tentativas, prazos, quem faz | D-042 |
| P14 | **Tudo o que se cadastra à mão também entra por JSON,** e vira sugestão | D-043 |
| P15 | **Decisão só no ponto.** Decisão no meio vira duas etapas com um ponto entre elas | D-048 |
| P16 | **O banco é a memória.** Cada etapa diz que contexto recebe e que modelo usa, e a saída é conferida antes de gravar | D-051 |
| P17 | **A etapa só acessa o que ela declara:** as tabelas, os arquivos, as buscas, as ações e as funções | D-077, D-109 |
| P18 | **Nunca trazer tudo.** Toda leitura do agente é uma consulta aprovada, com limite | D-077, D-078 |
| P19 | **Nada se perde ao atualizar.** O que a empresa mudou fica; o que já está rodando não muda | D-103, D-123 |

## 3. Stack e infraestrutura

| Camada | Tecnologia | Situação |
|---|---|---|
| API | **Cloudflare Workers**, em TypeScript, com Hono | Validado, D-002 |
| Banco | **Cloudflare D1** (SQLite), um banco por empresa | Validado, D-002 |
| Tabelas do motor | **Drizzle ORM** 0.45.4 e drizzle-kit 0.31.11, só no adaptador do D1. Migrações aplicadas pelo Wrangler | Validado, D-045 |
| Tabelas da empresa | A **fábrica de tabelas**, que cria e altera pela definição do esquema (`INSTALACAO.md`). Fora do Drizzle, porque cada empresa tem as suas | Decidido na 2.0 |
| Tarefas agendadas | **Cron Triggers**, a cada 15 minutos | Validado, D-002 |
| Servidor MCP | Um Worker fino sobre o núcleo, com `createMcpHandler`. As versões se fixam na fase 3 | Proposta aceita, D-006 |
| Contratos | **Zod** 4.6.7. O JSON Schema sai dele (`CONTRATOS.md`) | Refeito na 2.0 |
| Tela | React, TypeScript e Tailwind, responsiva | Validado, D-027 |
| Login | **Cloudflare Access** com Google. O MCP tem acesso próprio | Validado, D-027 |
| Avisos | Lista de canais que você edita. Hoje, Telegram e e-mail | Validado, D-058 |

**Limites do plano gratuito** (conferidos em dezembro de 2026, por conta): 100 mil pedidos por dia; 10 ms de processamento por pedido; 10 bancos de 500 MB; 5 milhões de linhas lidas e 100 mil gravadas por dia. Passar do limite faz as consultas falharem até as 21h de Brasília. O plano pago custa 5 dólares por mês.

O D1 cobra pelas linhas **percorridas**. Por isso toda consulta frequente usa índice, e a prova confere.

**Medido no D1 local, com três anos de histórico:** um dia cheio lê 0,4% e grava 12% do plano gratuito, com um bloco aberto.

**O que isso limita:** 10 bancos por conta quer dizer até 9 ou 10 empresas no plano gratuito. Fora isso, cada empresa teria a própria conta, ou o plano pago.

## 4. Componentes

```text
┌──────────────────────── CLOUDFLARE (24h) ────────────────────────┐
│  Tela (React)  ──►  API  ──►  NÚCLEO (motor)  ──►  D1 da empresa │
│                       ▲        etapas, blocos, fila, sugestões,  │
│  Servidor MCP ────────┘        histórico, fábrica de tabelas     │
│  Cron: prazos, folgas, rotinas, gatilhos, lembretes              │
│  Conexões de API: chamadas cadastradas, com a senha guardada     │
└──────────▲──────────────────────────▲────────────────────────────┘
           │ pergunta se há avisos     │ ferramentas do MCP
┌──────────┴──── SEU COMPUTADOR ───────┴───────────────────────────┐
│  Programa do mHBOS: acorda o agente, baixa e envia os arquivos   │
│  da etapa, e o porteiro confere cada ação                        │
│  Agente: Claude Code ou Codex                                    │
└──────────────────────────────────────────────────────────────────┘
┌──────────────── NUVEM DO AGENTE ────────────────┐
│  Rotinas das 7h e das 19h                        │
└──────────────────────────────────────────────────┘
```

## 5. Os dados

- **O motor** tem 52 tabelas (`motor/MODELO_MOTOR.md`, `BANCO.md`). As 7 da versão 2.2 começam com `mh_` e guardam o context e o centralizador de cada assunto (`MOTOR.md` §11).
- **Os esquemas** ficam no mesmo banco, criados pela fábrica. São 11 essenciais (20 tabelas) e 18 livres prontos (40 tabelas), mais os que a empresa criar.
- **Como o motor aponta para um negócio:** guarda o nome da tabela e o registro (`assunto_entidade`, `assunto_id`). Vazio quer dizer que o trabalho é da própria empresa.
- **Setor** é da empresa, que cria, renomeia e desativa. A instalação nova começa sem nenhum.
- **Um essencial nunca depende de um livre.** O livre pode apontar para um essencial.
- **Desligar um esquema não apaga.** Mostra antes que processos param.

**Regras de negócio que a 1.73 tinha validado e onde ficaram:**

| Assunto | Onde está | Regra principal |
|---|---|---|
| Quando um lead vira cliente (D-130) | Clientes e Leads | À mão ou quando a proposta é aceita |
| Parcelas de uma proposta aceita (D-131) | Propostas e Recebimentos | O sistema mostra, você confere, e só então entram em a receber |
| Dinheiro (D-041) | Recebimentos | Só recebido ou não. Nota fiscal, impostos e fluxo de caixa ficam fora |
| Entregáveis (D-038) | Livre Entregas | Previsto, em produção, pronto, entregue. Pronto e sem data é reserva |
| Pacote do mês e fechamento (D-038, D-043) | Livre Medição | Previsto, entregue, extra. Você decide cada diferença |
| Contrato (D-041) | Livre Contratos | Só você muda o estado. Renovação e reajuste são manuais |
| Redes sociais (D-030) | Livre Redes sociais | A publicação completa um entregável. Alternância por marca |
| Área do cliente (D-034) | Livre Área do cliente | Aplicativo à parte, fora da primeira entrega. A resposta do cliente nunca libera um ponto |
| Fechamento do mês (D-046) | Livre Metas e indicadores | Um processo calcula, você confere, os números ficam guardados |

## 6. Estados

Estão no `MOTOR.md` §2: etapa, ponto, processo, bloco, versão da peça, pedido a serviço de fora e, desde a 2.2, o item do centralizador (aguardando, liberado, em andamento, concluído ou dispensado).

**Sugestão:** `pendente → aprovado`, `parcialmente_aprovado` ou `rejeitado`. Cada item tem a sua decisão. Só o aprovado é aplicado, num lote só. Não existe "aprovar tudo" (D-072).

**Ponto em aberto (D-053).** O prazo é opcional. Com ou sem prazo, todo ponto em aberto é uma pendência. O agente prepara cada um, com opções, recomendação e motivo. Nada se decide sozinho. São quatro ritmos: na hora, quando você pede, na varredura ao longo do dia (só código) e na preparação das 7h.

**Ponto com testes (D-042).** Vêm desligados. Quando o trecho termina, os testes rodam. Se um falha, as etapas voltam com o motivo, até o limite de tentativas. Um ponto sem itens manuais pode ser liberado pelo sistema, só se você configurou assim.

## 7. Execução

Está no `MOTOR.md` §3 a §7. Continuam da 1.73, e valem para o motor:

- **Agendamento (D-033).** Cada processo tem âncora (`inicio`, `entrega` ou `nenhuma`), direção (para a frente ou para trás) e tipo de prazo (`rigido` ou `flexivel`). Para trás, o sistema calcula quando cada etapa começa e avisa se já passou. Rígido gera alerta de risco; flexível reagenda com aviso leve. Sem âncora, fica no trabalho sem data.
- **Prazos (D-015).** Atrasou, as datas seguintes são refeitas. Dias úteis ou corridos é configuração.
- **Quem faz (D-029).** Pessoa, agente ou função. Dá para mudar num processo em uso, menos com a etapa em andamento.
- **Ajustes.** Mudar um processo em uso não mexe no modelo e fica no histórico, com o motivo.
- **Rotinas.** Criam o trabalho de cada período uma vez só. No serviço que se repete, a rotina do pedido faz nascer os itens de cada período antes de ele começar (D-142).
- **Gatilhos.** Manual, por horário, por evento e pela ligação do bloco.
- **Centralizador (D-139).** Cada assunto tem um. Depois de cada gravação, e uma vez por hora pelo relógio, ele lê as regras dos blocos e começa o que ficou liberado. Os blocos não se chamam (`MOTOR.md` §11).
- **Prazos no centralizador (D-143).** O prazo final é do item; os anteriores são calculados de trás para a frente, pelo tempo estimado de cada bloco, em dias úteis. A fila põe o que é para alguém de fora primeiro e depois a menor folga.

## 8. Integração com os agentes

### 8.1 Regras de uso das assinaturas (D-007)

- O login das contas Free, Pro e Max vale só no Claude Code e no Claude.ai. Usar em outro produto, inclusive no Agent SDK, viola os termos (conferido em 07/12/2026).
- **Proibido:** Agent SDK com a conta de assinatura; programa de fora controlando o Claude Code.
- **Permitido:** Claude Code e Claude.ai usando o MCP do sistema, canais e rotinas.
- Agente ligado 24 horas numa máquina na nuvem continua em estudo (Q-090).
- Antes de construir o iniciador do Codex, conferir as regras da OpenAI para o uso com a assinatura.

### 8.2 As ferramentas do agente

São as operações do catálogo que o agente pode chamar (`CONTRATOS.md` §7 e §8). A lista é a mesma em qualquer empresa. O que muda é o que a etapa libera.

- `entregar_resultado` repetido não duplica.
- Cada etapa começa numa conversa nova, a não ser que diga `continua`.
- O agente para num ponto, numa etapa de pessoa, quando falta algo ou quando chega no limite por sessão (D-020).

### 8.3 Acionamento (D-023, D-057)

1. **Automático,** com o computador ligado. O programa do mHBOS pergunta à API, a cada 30 segundos, se há avisos. Isso não gasta o limite de uso. Quando há trabalho, avisa o Claude Code pelo canal, ou abre o Codex pelo iniciador, conforme a ferramenta preferida. O aviso só leva uma frase fixa e identificações.
2. **Por mensagem.** O sistema avisa você, e a sua resposta chega à conversa do agente.
3. **Rotinas** das 7h e das 19h, na nuvem do agente. A das 7h também prepara os pontos em aberto. Os processos de estratégia marcados por horário rodam dentro delas.
4. **Depois de uma aprovação,** a etapa seguinte entra na fila e o agente é avisado.

**Quando acaba o limite de uso,** vale a lista da etapa: trocar, esperar ou trocar e depois esperar (D-089).

### 8.4 Permissões

- Só as ferramentas do mHBOS e as das conexões cadastradas. Sem comando no computador e sem apagar arquivo.
- `--dangerously-skip-permissions` é proibido.
- O porteiro confere cada ação na hora (`CONEXOES.md`). Na dúvida, a resposta é não.

### 8.5 Serviços de fora

Uma conexão é cadastrada uma vez na empresa, com a lista de ações. Ação nova começa bloqueada. A etapa pede só as de que precisa. Se um serviço cai, a etapa espera, ou segue, se estava marcado como opcional.

### 8.6 Skills (D-032)

- Ligadas por padrão em toda etapa de agente. Dá para desligar.
- Ficam na pasta `skills/` do repositório, com `SKILL.md` e arquivos leves. O sistema guarda nome, descrição e caminho.
- Mudança de skill sempre passa por você.
- Formato: `Especificação para criação de skills.txt`.

### 8.7 Arquivos (D-080, D-111)

O Drive é usado só pela API, sem o aplicativo de computador. O programa baixa os arquivos da etapa, confere, chama o agente, envia a versão nova, confere de novo e apaga a cópia. Só então a etapa termina.

## 9. Reunião

Deixou de ser um módulo e virou processo, com o livre Reuniões e decisões: uma função junta o que importa (agenda, prazos, atrasos, perguntas em aberto, o que mudou), a conversa acontece, e a etapa de ata gera uma sugestão que você decide item a item. O botão que abre o agente com a mensagem pronta depende da Q-007.

## 10. Lembretes e avisos

- Regras fixas, avaliadas pelo relógio, sem IA. Podem olhar qualquer campo de data de qualquer tabela.
- Exemplos: um dia antes do prazo; a agenda do dia às 7h; rotina atrasada; ponto esperando; etapa que esgotou as tentativas; conexão com problema; prazo final em risco. Os valores padrão são a Q-004.
- O sistema solta cada aviso uma vez. Cada canal ligado recebe a sua cópia, e tudo fica registrado.

## 11. Histórico completo

1. Toda criação, alteração e exclusão, em toda tabela, vira um registro que nunca muda: quem, por onde, quando, antes, depois e a diferença.
2. Nada é apagado de verdade.
3. Cada versão de etapa, processo, bloco e função fica guardada. Vale sempre a atual (Q-088).
4. Cada tentativa de uma etapa fica registrada, com o agente, o modelo, o consumo e o motivo da falha.
5. O histórico entra no mesmo lote da mudança.

## 12. Segurança

- API e MCP sempre com acesso próprio. A tela, o agente e o programa do computador usam chaves diferentes.
- O aviso só avisa. O conteúdo é buscado pelas ferramentas. Texto de cliente, de arquivo ou de página nunca vale como ordem.
- **Senhas e chaves** do sistema ficam nos segredos do Cloudflare. O banco guarda só o nome do segredo. A chave de publicar fica no cofre do GitHub (D-135).
- Campo sigiloso não chega ao agente e não pode ser lido por uma consulta.
- Uma consulta só roda numa etapa depois de passar no teste automático e da sua aprovação.
- Um pacote não traz programa, não traz senha e chega com tudo fechado.

## 13. Interface

Ainda não foi desenhada. É a **fase 4**. O que já está decidido:

- referência visual: `REFERENCIA_UX.md`, parte 1 (D-011). A parte 2 é proposta;
- comportamentos do Marco 01: `MATRIZ_MARCO01.md`;
- edição que se cruza: a tela mostra as duas versões, e você escolhe (L-06);
- exclusão com coisas abertas: a tela diz o que falta resolver (L-08);
- toda lista tem filtros, e a página de um registro abre a lista já filtrada;
- a ficha de um cliente é montada dos esquemas ligados;
- na revisão de sugestão, cada item é decidido por si.

**Telas a desenhar na fase 4:** editor de processo e de etapa; montar bloco e as suas regras; bloco em andamento; painel do centralizador de um assunto (os itens, a situação e os prazos); context de um assunto, com o registro de alterações; receitas; biblioteca; validação do ponto; roteiro guiado; processo em uso, com a diferença dos ajustes; revisão de sugestão; entrada por JSON; esquemas; funções e consultas; conexões; instalar pacote; rotinas; visão geral e calendário; ficha montada; negociações em colunas; configurações.

## 14. Escopo da primeira entrega

- **Entra:** o motor e os 11 essenciais (D-090). Fila do agente, canal, rotinas, lembretes, configurações, conexões, a fábrica de tabelas e, desde a 2.2, o context e o centralizador de cada assunto fazem parte do motor.
- **Entra depois, como peça:** os esquemas livres e os modelos. Já estão desenhados.
- **Fora:** cobrança por cartão, máquina na nuvem 24 horas, API de IA paga, Área do cliente.

A ordem das fases está no `METODO_IMPLEMENTACAO.md`.

## 15. Anti-requisitos (o que NÃO fazer)
- ❌ Usar o Agent SDK ou qualquer programa externo controlando o Claude Code com a conta Pro.
- ❌ Usar `--dangerously-skip-permissions`.
- ❌ Expor o banco ao agente por um MCP genérico (por exemplo, SQL direto).
- ❌ Qualquer app (portal, integrações) escrevendo direto no banco. Tudo passa pela API (D-034).
- ❌ Núcleo ou caso de uso importando biblioteca de banco (D1, Drizzle) ou de serviço externo; rota ou ferramenta MCP escrevendo SQL; estado global compartilhado (D-036).
- ❌ Colocar regra de negócio só no frontend.
- ❌ Condições ou tarefas ao mesmo tempo **dentro** de um processo. Entre processos, o bloco escolhe o caminho pelo resultado (D-068).
- ❌ Fixar o esquema de dados do cliente dentro do formato de processos.
- ❌ Usar o Telegram ou o texto dos avisos como fonte de conteúdo da tarefa.
- ❌ Inventar requisitos antes do levantamento com o usuário.
- ❌ Regra ou palavra de negócio no motor: cliente, contrato, proposta, post, parcela. Isso é esquema, processo ou função (D-059, D-073, D-031).
- ❌ Gravar a ligação dentro do processo, em quem entrega ou em quem recebe. Ela fica no bloco (D-067).
- ❌ Um bloco chamar outro bloco. Tudo começa pelo centralizador (D-138).
- ❌ IA ou decisão de negócio dentro do centralizador. Ele só obedece às regras; a inteligência fica nos processos (D-139).
- ❌ Um assunto ler os itens de outro. A ligação entre assuntos é um pedido e a sua resposta (D-144).
- ❌ Cache do context antes de a medição da fase 3 pedir (D-137).
- ❌ Pular etapa por condição. Se o caminho muda, são processos encadeados (D-132).
- ❌ Limitar níveis, correntes ou quantidade de processos (D-069).
- ❌ Aprovar vários pontos ou itens de uma vez (D-072).
- ❌ Reabrir um processo depois da entrega (D-064, D-096).
- ❌ O agente escrever consulta na hora ou trocar o cliente e o limite de uma consulta pronta (D-078, D-109).
- ❌ Depender de RAG para funcionar (D-076).
- ❌ Guardar os arquivos dentro do sistema (D-080).
- ❌ Adaptar uma empresa mexendo no core (D-123).
- ❌ Colocar no motor "Gestão administrativa", "Demandas" ou "Finanças PF" (D-031, D-059).
- ❌ Gestão de referências no motor. Uma empresa pode ter isso como esquema livre, desligado até ela querer (D-085).
- ❌ Nota fiscal, impostos, contas a pagar, fluxo de caixa ou custo por projeto no motor. Uma empresa pode ter isso como esquema livre, desligado até ela querer (D-085).
- ❌ Renovar ou reajustar contrato sozinho. Vale para o esquema livre Contratos (D-041, D-120).
- ❌ Relatórios para o cliente, satisfação, depoimentos ou casos no motor. Uma empresa pode ter isso como esquema livre, desligado até ela querer (D-085).
- ❌ Regras de publicidade em saúde ou autorizações de imagem no motor. Uma empresa pode ter isso como esquema livre, desligado até ela querer (D-085).
- ❌ Operação técnica dos clientes e gestão de freelancers no motor. Uma empresa pode ter isso como esquema livre, desligado até ela querer (D-085). Senhas nunca ficam no banco.
- ❌ Planejamento, revisão ou capacidade da empresa como funcionalidade: são processos (D-041).
- ❌ Reintroduzir Firebase, Supabase ou um espelho de dados (D-004).
- ❌ Usar o **app do Google Drive para computador** (D-032, D-037). Os arquivos vêm **só pela API**, baixados na hora pelo programa que acorda o agente (D-111).

## 16. O que falta para começar o código

- **A porta das fases 1 e 2:** aprovada em 22/12/2026 (D-134).
- **A fase 0:** feita em 27/12/2026 (D-135).
- **A próxima fase é a 3**, quando você mandar. A 2.2 muda o que a fase 3 constrói, e não a ordem das fases.
- Nenhuma pergunta aberta impede. As que esperam a hora certa estão no `PERGUNTAS_ABERTAS.md`.

## 17. Configurações (D-025)

- Toda opção fica numa área central, com valor padrão e histórico. **Nada configurável fica fixo no código.**
- O agente lê, mas não muda.
- **Do motor:** fuso; dados da própria empresa; dias úteis ou corridos e feriados; o tempo estimado e a antecedência dos períodos no centralizador (`MOTOR.md` §11.10); limite por sessão e tempo da reserva; modelos e ferramentas de IA, a preferida e quem acorda cada uma; limites de uso; horários da varredura de pontos; canais de aviso; autonomia do agente por operação e por tabela.
- **De um esquema:** listas que a empresa edita (motivos, etiquetas, formas de receber) e opções próprias, como exigir assinatura.
- Surgiu a dúvida "como deve funcionar X" e a resposta muda de empresa para empresa? Vira configuração com valor padrão.
