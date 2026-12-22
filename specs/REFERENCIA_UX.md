# Referência de UX

> **Na versão 2.0:** serve à fase 4, que não começou. A parte 1 continua valendo. Na parte 2, o funil é do essencial Negociações, e a agenda, do essencial Compromissos. As telas a desenhar estão na `ESPECIFICACAO_TECNICA.md` §13.


Este documento tem duas partes:

| Parte | O que define | Status |
|---|---|---|
| **1. Visual** | A aparência do sistema: cores, cards, barra lateral, selos, respiro | **Validada** · 07/12/2026 · D-011 |
| **2. Organização das telas** | Onde ficam filtros, abas, botões e painéis, e como as listas se agrupam | **Proposta** · 09/12/2026 · nada validado ainda |

**Regra de convivência:** a aparência segue sempre a parte 1. A parte 2 só traz ideias de organização. O tema escuro e o vermelho de destaque que aparecem nas imagens da parte 2 **não** entram no sistema.

---

## Parte 1 — Visual (validada, D-011)

**Fonte:** interface de referência fornecida pelo usuário (`referencias/ux_referencia.png`).

![Referência de UX](referencias/ux_referencia.png)

### Padrões identificados no print

**Barra lateral fixa (à esquerda)**
- Topo com a marca: avatar redondo, nome e um ponto verde de status.
- Grupos que abrem e fecham, com seta.
- Cada item tem ícone de contorno, nome e um contador alinhado à direita.
- O item ativo aparece em formato de pílula, com borda e a seta ">".

**Barra superior**
- Busca global com o atalho **Ctrl K**.
- Links rápidos à direita e alternância de modo claro/escuro (ícone de lua).

**Cabeçalho da página**
- Ícone num círculo, título e subtítulo em cinza.
- Ação principal à direita: botão azul em pílula, "+ Criar".

**Filtros e busca**
- Chips em pílula, com o selecionado em azul-claro.
- Campo de busca arredondado na largura toda.

**Listas agrupadas**
- Título da seção com um resumo (por exemplo, "WS1 · 1 ativo").
- Cards brancos, cantos bem arredondados, borda suave.
- Cada linha tem título, subtítulo em cinza, selo de status (verde para "Ativo", cinza para "Inativo"), setas para reordenar e menu "⋯".
- No rodapé do card: **"Ver finalizados N >"**.

**Grade de cards de "Registros"**
- Três colunas, cada card com ícone num círculo, título e contador.

**Visual geral**
- Fundo cinza muito claro, cards brancos, paleta neutra com azul de destaque, fonte sem serifa e bastante respiro.

### Correspondência com regras já aprovadas do mHBOS

- "Ver finalizados" atende à regra de que **Projetos finalizados ficam em histórico, fora da visão operacional**.
- Os selos de status servem para os status do Projeto: Planejado, Em andamento, Pausado e Finalizado.
- Os grupos da barra lateral servem para **Geral / Gestão Interna / Serviços** e para os grupos futuros (Comercial, CRM, Reuniões). O controle de custos saiu (D-041).
- Busca e contadores servem às listas compactas aprovadas no Marco 01.

### Pendente

A extração detalhada de cores exatas, tipografia, espaçamentos e componentes, navegando pela interface de referência (Q-011).

---

## Parte 2 — Organização das telas (proposta, 09/12/2026)

### De onde veio

- **Vídeo:** "Como funciona o comercial de uma startup de IA" (YouTube, `jlxgJj-nqQM`, cerca de 10 minutos), baixado e enviado pelo usuário junto com a transcrição.
- **Sistemas que aparecem:** **DataCrazy** (CRM com funil de vendas), **Leavo** (agente de IA que prospecta, conversa no WhatsApp e agenda reuniões) e **Pulse** (reuniões gravadas, transcritas e analisadas pela IA).
- **Trechos com tela:** 1:11–1:47 (DataCrazy e Leavo), 5:39–6:15 (grupo de WhatsApp antes da reunião) e 7:17–8:45 (Pulse). O discador automático (3:21) e o painel de metas na TV (3:35) aparecem de longe e não dá para ler.
- **Como as imagens foram tiradas:** 490 quadros extraídos (um a cada 2 segundos e um a cada mudança de cena), escolhido o mais nítido de cada trecho e recortado o monitor. O vídeo foi gravado com celular apontado para a tela, em 720p, então as imagens saem tortas e um pouco borradas.
- **Dados pessoais borrados:** nomes de leads e clientes, e-mails, telefones, conversas e transcrições. A estrutura da tela continua visível.
- **Imagens:** `referencias/video_comercial/` (11 arquivos, de `v01` a `v11`).

### As telas, uma a uma

Cada item diz o que a tela mostra, o que vale aproveitar e onde isso cabe no nosso sistema.

#### V-01 · Funil em colunas (DataCrazy)

![Funil em colunas](referencias/video_comercial/v01_funil_kanban.jpg)

- **Coluna "Pipelines" à esquerda**, com vários funis agrupados (Marketing/pré-qualificação, Comercial, Pós-venda) e o botão "+ Nova pipeline".
- **Barra no topo:** alternar a visão (colunas ou lista), busca, "Filtros" e "Ordenação".
- **Os filtros ligados aparecem como chips** logo abaixo do título: "Ordenação: mais recentes", "Atendente contém: Fulano", "Intervalo: último ano". Dá para ver de relance o que está filtrado.
- Cada coluna mostra a etapa, **quantos negócios** tem e **a soma dos valores**.
- O cartão mostra nome, produto, responsável, valor, data e etiquetas. No pé de cada coluna há "+ Novo negócio".

**Onde cabe:** tela de Oportunidades do Comercial. O modelo já tem vários funis (Funil, Etapa do funil, Oportunidade). A soma por coluna vem de `valor_estimado`. Os chips são o padrão de filtros da D-038, só que visível.

#### V-02 · Painel lateral do negócio (DataCrazy)

![Painel lateral do negócio](referencias/video_comercial/v02_negocio_painel_lateral.jpg)

- Clicar no cartão **abre um painel por cima do funil**, sem sair da tela.
- **Lado esquerdo do painel:** a pessoa, as etiquetas com "+ Adicionar tags", métricas rápidas (ticket médio, total, último contato), notas e as abas Perfil, Endereço e Campos adicionais.
- **Lado direito:** abas Histórico, Atividades, Negócios, Arquivos, Atendimentos e Informações do negócio; três números no topo (número, valor total, data de criação); **uma linha com as etapas e o tempo que o negócio ficou em cada uma**; atividades agrupadas por dia, com marcação de feito.

**Onde cabe:** ficha da oportunidade e do contato. O tempo em cada etapa **sai do histórico** (`historico_evento`) e não precisa de campo novo. "Campos adicionais" é o nosso `campos_extra`.

#### V-03 · Painel de indicadores (Leavo)

![Painel de indicadores](referencias/video_comercial/v03_painel_indicadores.jpg)

- No topo: período ("Este mês"), "Filtros avançados" e a frase "Comparação com período anterior".
- Cartões com número grande e, embaixo, **a variação em relação ao período anterior** (para cima ou para baixo, em %).
- Gráficos logo abaixo dos cartões.

**Onde cabe:** tela inicial e o resumo da tela de Entregáveis, que já segue os filtros (D-038). A comparação com o período anterior é uma ideia nova (pergunta V-C).

#### V-04 · Lista em tabela (Leavo)

![Lista em tabela](referencias/video_comercial/v04_lista_tabela.jpg)

- **Barra:** busca, filtro de situação ("Todos os status"), "Filtrar por…", troca de visão ("Lista"), "Gerenciar" (colunas) e, à direita, o botão principal **"+ Novo lead"**.
- **Colunas:** caixa de seleção, nome, e-mail, telefone, etapa (selo colorido), etiquetas, situação do robô (ativa, pausada ou inativa, **com o botão de pausar na própria linha**), data de criação (ordenável) e o menu de ações "⋯".

**Onde cabe:** listas de Contatos, Entregáveis e Tarefas. Seleção de vários itens para agir de uma vez, situação como selo e ação rápida na linha.

#### V-05 · Conversas em três colunas (Leavo)

![Conversas em três colunas](referencias/video_comercial/v05_conversas_tres_colunas.jpg)

- **Filtros à esquerda** (canal, departamento, status, etiquetas, cadência, contatos), **lista no meio** com busca e "+ Nova conversa", **conversa à direita**.
- No topo da conversa, o **interruptor "Pausar sessão"**: a pessoa assume e o robô para de responder naquela conversa. Ao lado, "Limpar sessão".

**Onde cabe:** o MVP não tem conversas. Mas a ideia do interruptor serve para a fila do Claude: na própria tarefa, um botão para passar de "IA" para "manual" (o campo `modo` da Tarefa já existe; é só deixá-lo à mão).

#### V-06 · Agenda com abas de situação e grupos por dia (Leavo)

![Agenda com abas](referencias/video_comercial/v06_agenda_abas_por_dia.jpg)

- **Abas de situação:** Próximos · Não confirmado · Anteriores · Cancelado · Todos.
- **Itens agrupados por dia** ("HOJE"). Cada item mostra horário, título, o link "Entrar na reunião", a pessoa, um **selo de origem "Criado por IA"** e o selo de situação ("Próximo").
- Paginação simples no fim: "Anterior · 1/1 · Próximo".

**Onde cabe:** Agenda (Compromisso). O selo de origem pode mostrar "criado pelo Claude", porque o histórico guarda quem criou. A situação do compromisso não existe hoje no modelo (pergunta V-A).

#### V-07 · Lista de reuniões com filtros no endereço (Pulse)

![Lista com filtros no endereço](referencias/video_comercial/v07_lista_filtros_url.jpg)

- **Barra numa linha só:** busca → período rápido (Todas, Hoje, Semana, Mês) → "Intervalo" (datas) → "Pessoa" → situação (Todas, Agendadas, Realizadas, Não compareceu).
- **Contador:** "85 reuniões · página 1 de 9".
- **Grupos por dia:** Hoje, Ontem, 15 de maio de 2026.
- Cada reunião mostra **um resumo de duas linhas feito pela IA**, data, hora e duração, e os participantes.
- **O filtro fica no endereço da página** (`/reunioes?status=ready`). Dá para guardar e reabrir a visão filtrada.

**Onde cabe:** é exatamente o padrão já validado na D-038 (filtros na URL, atalhos que abrem a tela já filtrada). Serve de modelo para a tela de Entregáveis e para todas as listas.

#### V-08 · Detalhe com abas e painel fixo (Pulse)

![Detalhe com abas e painel fixo](referencias/video_comercial/v08_detalhe_abas_painel.jpg)

- **No topo:** o caminho ("← Reuniões / nome da reunião"), título, data e duração, e os botões Copiar, Compartilhar e Exportar.
- **Abas no meio:** Resumo geral · Análise · Tarefas · Mapa mental.
- **Painel fixo à direita:** Transcrição (com busca e o tempo de cada fala) e "IA Insights".
- A aba **Resumo geral** (vista no vídeo, sem imagem guardada porque cita nomes) tem três blocos: **Resumo**, **Principais pontos** e **Decisões e próximos passos**.
- A aba **Análise** dá nota para a reunião em cada critério de um roteiro de vendas, com um comentário por critério.

**Onde cabe:** tela da Reunião. Nossa reunião já tem ata, decisões e a sugestão do Claude (cujos itens viram tarefas). A mesma organização funciona: abas no meio (Ata, Decisões, Sugestão) e transcrição ao lado (pergunta V-B).

#### V-09 · Início (Pulse)

![Início](referencias/video_comercial/v09_inicio_resumo.jpg)

- Saudação, atalhos de período (Sempre, Hoje, Semana, Mês) e filtro por pessoa.
- Quatro cartões: reuniões agendadas, realizadas, duração média e taxa de não comparecimento.
- Gráfico por semana, com uma cor para cada situação.
- Botão principal ("+ Nova reunião") fixo no canto superior direito, em todas as telas.

**Onde cabe:** tela inicial. Os mesmos atalhos de período em todas as telas.

#### V-10 · Lista e detalhe lado a lado (Pulse)

![Lista e detalhe lado a lado](referencias/video_comercial/v10_mestre_detalhe.jpg)

- **Lista à esquerda, detalhe à direita**, na mesma tela.
- **Selos** "padrão" (aplicado automaticamente) e "built-in" (veio com o sistema). Botão "Editar" no detalhe.
- No topo, uma faixa de destaque que pode ser fechada (×).

**Onde cabe:** cadastros de modelos: Modelos de processo, Modelos de tarefa, Skills, Ferramentas e Tipos de entregável. O selo "padrão" corresponde à versão padrão do modelo.

#### V-11 · Análise com dicas (Pulse)

![Análise com dicas](referencias/video_comercial/v11_analise_com_dicas.jpg)

- Gráficos e barras por pessoa (tempo falando, perguntas abertas, nota no roteiro).
- **No pé, dicas com uma ação concreta:** "o time fala em média 67% do tempo; antes de apresentar a solução, faça pelo menos 3 perguntas".

**Onde cabe:** avisos do Claude e a medição: mostrar o número e, junto, o que fazer com ele.

### Padrões que se repetem

1. **Uma barra de filtros só, sempre na mesma ordem:** busca → período rápido → intervalo de datas → pessoa → situação.
2. **Filtros ligados visíveis em chips** e guardados no endereço da página (já é a D-038).
3. **Situação em abas** ou em botões lado a lado, com contador.
4. **Listas agrupadas por dia** (Hoje, Ontem, data).
5. **Botão principal "+ Novo …" sempre no canto superior direito.**
6. **Dois jeitos de abrir um item:** painel por cima da lista, para consultas e ajustes rápidos (V-02), e página própria com abas e painel fixo, para itens grandes (V-08).
7. **Selos de situação** (com cor) e **selos de origem** ("criado por IA").
8. **Indicadores com a comparação ao período anterior.**
9. **Ações na linha** ("⋯") e seleção de vários itens.

### Ideias de processo (vêm da fala, não das telas)

- **Grupo antes da reunião** (4:28–6:15): depois de agendar, o time cria um grupo de WhatsApp com o lead e manda uma sequência de mensagens (imagem, áudio de quem vai conduzir, link para testar o produto) para diminuir o não comparecimento.
- **Aviso quando a reunião acontece** (9:02): a reunião realizada dispara um aviso com a transcrição, que inicia a sequência de follow-up.
- **Resumo da reunião vira proposta** (8:12): o resumo organizado ajuda a montar uma proposta mais clara.

No nosso modelo, isso seria: um Modelo de processo comercial de pré-reunião; o evento "reunião realizada" como gatilho de um processo de follow-up; e o caminho Reunião → Sugestão → Proposta, que já existe.

### Perguntas para debater (nada registrado)

| Id | Pergunta |
|---|---|
| V-A | **Situação do compromisso.** Hoje o Compromisso não tem situação. Incluir agendado, confirmado, realizado, não compareceu e cancelado? Isso permite medir o não comparecimento. |
| V-B | **Transcrição da reunião.** A Reunião guarda a ata, mas não a transcrição. Guardar o texto, ou só o link do arquivo no Drive? |
| V-C | **Comparação com o período anterior** nos resumos e no painel. Usar como padrão? |
| V-D | **Painel por cima ou página própria.** Painel para itens rápidos (entregável, tarefa, oportunidade) e página com abas para itens grandes (cliente, projeto, contrato, reunião)? |
| V-E | **Visão em colunas para Entregáveis** (previsto → em produção → pronto → entregue), além da lista e do calendário? |
