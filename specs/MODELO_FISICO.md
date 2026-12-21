# Modelo físico de dados — mHBOS

**Status:** [VALIDADO, D-045] fase 1, etapa 3 · proposta de 17/12/2026 (Claude) · validada pelo usuário em 17/12/2026 (Q-086), exceto a taxa do funil pelos últimos 90 dias, trocada pelo fechamento mensal de indicadores (D-046, Q-087)
**Gerado** por `modelo_fisico/gerar_modelo_fisico.py` a partir das saídas das conferências. Não editar à mão: refaça com `modelo_fisico/rodar_tudo.sh`.

**O que é:** o banco do D1 de verdade. O esquema do Drizzle, gerado do `MODELO_LOGICO.md`; as migrações SQL que criam o banco; e a prova, no D1 local (o mesmo motor da Cloudflare), de que o banco é o modelo lógico e de que as consultas do dia a dia continuam baratas com anos de dados.

**Resultado:**
- O D1 criado pelas migrações é **igual ao modelo lógico**: 70 tabelas, 930 colunas, 258 chaves estrangeiras, 164 índices, 48 únicos e 205 regras CHECK, conferidos um a um (§4.1).
- No D1, as 28 perguntas do dia a dia e as 21 regras do protótipo passaram: **49 de 49**, com respostas iguais às do SQLite (§4.2).
- Uma mudança que recria a tabela mais ligada do banco (`contato`), com dados, **passou** com o ajuste da F-10 e falhou sem ele (§4.3).
- Com **154.046 registros** (três anos de histórico fictício), as 25 consultas do dia a dia leem praticamente o mesmo número de linhas que com um mês; as 3 que crescem mostram o histórico por natureza (§5).
- Um dia de uso estimado gasta **116.524 linhas lidas (2,3% do plano gratuito)** e **2.652 escritas (2,65%)**. O plano gratuito (D-003) sobra.

**Arquivos:** `modelo_fisico/projeto/src/schema.ts` (esquema) · `modelo_fisico/projeto/migrations/` (migrações) · `modelo_fisico/dados/exemplo.sql` (seed) · `modelo_fisico/orcamento_linhas.json` (tetos) · os scripts das conferências em `modelo_fisico/`.

---

## 1. Onde cada coisa fica no sistema

| Aqui (especificação) | No repositório do sistema (`METODO_IMPLEMENTACAO.md` §2) |
|---|---|
| `modelo_fisico/projeto/src/schema.ts` (gerado) | `packages/adapters/d1/src/schema.ts`: o Drizzle só existe no adaptador do D1 (D-036) |
| `modelo_fisico/projeto/migrations/` | `db/migrations/` |
| `modelo_fisico/projeto/drizzle.config.ts`, `scripts/ajustar_migracoes.mjs`, `package.json` (scripts e versões) | raiz do monorepo e `scripts/` |
| `modelo_fisico/projeto/wrangler.jsonc` (mínimo, só para o D1 local) | `apps/api/wrangler.jsonc`, com os bancos de desenvolvimento, staging e produção (fase 0) |
| `modelo_fisico/dados/exemplo.sql` | `db/seeds/exemplo.sql` |
| `conferir_fisico.py`, `rodar_no_d1.py`, `testar_mudanca.py`, `medir.py` | ficam em `specs/`; na fase 3 viram testes no runtime dos Workers (`@cloudflare/vitest-pool-workers`) |

## 2. Decisões da etapa 3 [VALIDADO, D-045]

Nenhuma muda o que você vê nas telas. As consequências para as telas estão na §7.

| # | Assunto | Decisão | Por quê |
|---|---|---|---|
| F-01 | Fonte única | O esquema do Drizzle (`schema.ts`) é gerado do modelo lógico por `gerar_drizzle.py`. Ninguém edita à mão: para mudar o banco, muda-se `modelo_logico/modelo_logico.py`, gera-se o esquema e depois a migração. No CI (fase 0), o gerador roda e o `schema.ts` não pode mudar. | Um lugar só para a verdade: o documento e o código não divergem, nem quando um agente implementa. |
| F-02 | Versões fixas | drizzle-orm 0.45.4 e drizzle-kit 0.31.11 (as estáveis em 17/12/2026), Wrangler 4.175.0 e TypeScript 5.9, fixos no `package.json` (sem `^`). O Drizzle 1.0 ainda é versão candidata (rc.6, 20/11/2026) e tem mudanças que quebram entre uma candidata e outra; a troca vira tarefa quando sair a 1.0 estável. | Previsibilidade: a mesma versão gera o mesmo SQL. |
| F-03 | Fluxo das migrações | Gerar (`npm run migracao:gerar`: drizzle-kit + o ajuste da F-10) → ler o SQL → aplicar no D1 local → staging → produção (`wrangler d1 migrations apply`). Nunca `drizzle-kit push`. Migração aplicada em produção nunca muda; até a primeira aplicação em produção, a `0000_inicial.sql` pode ser gerada de novo (os bancos de desenvolvimento e staging são recriados). Plano de volta: o Time Travel do D1 (7 dias no gratuito, 30 no pago). | É o fluxo recomendado pela Cloudflare e pelo Drizzle; cada mudança fica registrada e é repetível. |
| F-04 | Nomes iguais no código | As propriedades do esquema têm o nome da coluna (`snake_case`), sem tradução para `camelCase`. | O mesmo nome no documento, no banco, no código, na API e no MCP. |
| F-05 | Tipos no código | Lista fechada vira tipo do TypeScript e regra CHECK no banco. JSON é lido e gravado como objeto, com o tipo do esquema nomeado (`EsquemasJson`, `unknown` até a fase 2 pôr os tipos do Zod). Booleano 0/1 vira `true`/`false`. Datas e instantes ficam como texto ISO, sem conversão automática (o núcleo converte, sem fuso escondido). Dinheiro é inteiro em centavos. A coluna `entidade` aceita só nomes de tabela. | O compilador pega o erro antes do banco; o banco pega o que escapar. |
| F-06 | Regras e índices com nome | Toda regra CHECK, único e índice tem nome (`ck_tabela__…`, `uq_…`, `ix_…`). O erro do D1 traz o nome (ex.: `CHECK constraint failed: ck_parcela__paga_tem_a_data_do_pagamento`), e o núcleo o traduz numa mensagem clara. | Saber qual regra barrou, sem adivinhar. |
| F-07 | Índices parciais | Os únicos valem só entre os não excluídos (L-07). Índice parcial também onde a medida mostrou que o encerrado se acumula: parcelas a receber (só as de contrato) e entregáveis abertos. Os demais índices são completos. | O índice do que está aberto fica pequeno para sempre, e as estatísticas do planejador não o enganam (§5). |
| F-08 | Até 5 SELECTs por UNION | O D1 aceita no máximo 5 SELECTs ligados por UNION numa consulta (o SQLite comum aceita 500). Telas com muitas partes, como a página do cliente, fazem uma consulta por seção, todas num só lote (`batch()`). | Medido: a pergunta P14, com 9 partes, falhou no D1. |
| F-09 | Como escrever as consultas | As regras da §6, tiradas da medida: período como intervalo na coluna; estados pelo nome (IN); linha do tempo a partir do registro; janela de tempo ou páginas para o que se acumula; ordem fixa (CROSS JOIN, `+coluna`) quando o planejador pode errar; medir com e sem as estatísticas do `PRAGMA optimize`. Depois de cada migração, rodar `PRAGMA optimize` (recomendação da Cloudflare): as consultas-chave valem com e sem as estatísticas. | Com elas, as consultas do dia a dia leem o mesmo número de linhas com um mês ou com três anos de histórico. |
| F-10 | Mudança que recria tabela | Quando a mudança exige recriar a tabela (no SQLite, mudar uma regra CHECK ou uma chave estrangeira), o drizzle-kit escreve `PRAGMA foreign_keys=OFF`, que no D1 não vale: a migração falha se houver dados ligados. O `scripts/ajustar_migracoes.mjs` troca por `PRAGMA defer_foreign_keys = on/off`, e o `npm run migracao:gerar` já o chama. | Testado com dados (§4.3): sem o ajuste falha; com ele passa; e uma migração que quebrasse ligações continua barrada. |
| F-11 | Orçamento de linhas | Cada consulta-chave tem um teto de linhas lidas com três anos de histórico (`orcamento_linhas.json`: o dobro do medido, no mínimo 50). Na fase 3, o teto vira teste: passar dele quebra o CI. | O D1 cobra (e no gratuito, bloqueia) por linha lida; o teste pega a consulta que começa a crescer antes de ela ir para produção. |
| F-12 | Dados de exemplo e volume | `dados/exemplo.sql` (os registros fictícios do protótipo) é o seed de desenvolvimento (`db/seeds/`). `volume.py` gera três anos de histórico fictício para os testes de carga. | Testar com o volume de anos antes de ter anos de dados. |
| F-13 | Banco trocável | O modelo físico é só do D1. A troca de banco (D-036) continua provada no nível lógico (o esquema Postgres carregado num Postgres 16). Um adaptador Postgres teria o seu esquema Drizzle gerado do mesmo modelo lógico. | Não manter dois bancos sem necessidade. |

## 3. Como mudar o banco (passo a passo)

1. Mude `modelo_logico/modelo_logico.py` e rode `python3 modelo_logico/gerar_modelo_logico.py` (confere o lógico contra o conceitual).
2. Gere o esquema: `npm run esquema:gerar` (ou `python3 modelo_fisico/gerar_drizzle.py`) e confira com `npm run tipos`.
3. Gere a migração: `npm run migracao:gerar` (drizzle-kit + `ajustar_migracoes.mjs`). Leia o SQL: se aparecer `__new_<tabela>`, a tabela será recriada (F-10).
4. Aplique no D1 local: `npm run migracao:aplicar:local`, rode os testes (as consultas-chave e o orçamento) e só então staging e produção.
5. Depois de aplicar, `PRAGMA optimize` (F-09).

## 4. Conferências

### 4.1 O D1 criado pelas migrações é o modelo lógico

`conferir_fisico.py` cria um D1 local vazio só com as migrações e o compara com o esquema de referência do modelo lógico: colunas (tipo, obrigatória, padrão, chave primária), chaves estrangeiras, únicos e índices (com a condição dos parciais) e regras CHECK. Resultado: **iguais**. A conferência foi testada contra erros de propósito (um padrão, uma regra, uma condição de índice e uma chave estrangeira trocados) e acusou cada um.
A única diferença de forma é a favor do físico: a chave primária de texto ganhou `NOT NULL` (no SQLite, sem isso, ela aceitaria vazio).

### 4.2 Perguntas e regras no D1

`rodar_no_d1.py` carrega os 1.344 registros do protótipo num D1 local criado pelas migrações e roda as mesmas perguntas e regras. Resultado: **49 de 49**, respostas iguais às do SQLite. As regras são testadas tentando quebrá-las de verdade: cada escrita vai num lote com um comando que sempre falha, e o lote atômico do D1 desfaz tudo.

### 4.3 Mudança que recria uma tabela, com dados

`testar_mudanca.py` muda a lista de tipos de `contato` (só para o teste), gera a migração e a aplica num D1 com os 1.344 registros:
- o drizzle-kit recriou a tabela e desligou as chaves: sim;
- sem o ajuste, a migração falhou ("FOREIGN KEY constraint failed"): sim;
- com o ajuste, passou, sem perder registro e sem ligação quebrada: sim;
- uma migração que apagaria um contato ligado foi barrada inteira: sim.

## 5. Medida com três anos de histórico

**Volume:** `volume.py` copia o que já está encerrado no protótipo (processos concluídos com as tarefas, pontos, execuções e histórico; entregas; negociações fechadas; parcelas pagas; compromissos passados) para os 36 meses anteriores, 10 vezes por mês, com datas recuadas e ids novos. O que está aberto hoje continua o mesmo, então as perguntas do dia a dia têm a mesma resposta, e só as tabelas crescem.

| Tabela | Linhas |
|---|---|
| `evento_historico` | 69.058 |
| `tarefa` | 22.077 |
| `evento_sistema` | 21.971 |
| `entregavel` | 9.042 |
| `publicacao` | 9.037 |
| `processo_aplicado` | 7.238 |
| `ponto_ancoragem` | 5.795 |
| `parcela` | 2.182 |
| `item_comercial` | 2.171 |
| `oportunidade` | 1.809 |
| **total** | **154.046** |

Para comparar: 15 clientes com 12 posts por mês dão uns 6.500 posts em três anos. O volume aqui é maior que isso, de propósito.

**Linhas lidas por pergunta** (no D1 local, `meta.rows_read`, a mesma conta que a Cloudflare cobra). Com três anos, medido sem e com as estatísticas do `PRAGMA optimize`; vale a pior. "Por dia" usa o perfil de uso abaixo.

| Pergunta | 1 mês | 3 anos (sem / com estatísticas) | Linhas devolvidas (1 mês → 3 anos) | Vezes por dia | Linhas por dia | Teto (F-11) |
|---|---|---|---|---|---|---|
| P01 · O que eu tenho para hoje? | 85 | 85 / 85 | 12 → 12 | 40 (tela Hoje aberta) | 3.400 | 170 |
| P02 · O que está na fila do Claude agora? | 19 | 19 / 19 | 2 → 2 | 100 (o Claude consulta a fila) | 1.900 | 50 |
| P03 · Que pontos de ancoragem esperam a minha validação? | 24 | 24 / 28 | 2 → 2 | 20 (pontos esperando você) | 560 | 60 |
| P04 · Como estão os funis de vendas e de parcerias? (abertas agora, fechadas neste mês e a taxa dos 3 últimos meses fechados) | 53 | 68 / 65 | 2 → 2 | 5 (funil) | 340 | 140 |
| P08 · Como está o pacote da Clínica Y em janeiro? | 219 | 219 / 219 | 3 → 3 | 5 (pacote do cliente no mês) | 1.095 | 440 |
| P09 · Que posts de janeiro quebram a regra de alternância de tipos? | 232 | 232 / 462 | 1 → 1 | 3 (regra de alternância) | 1.386 | 930 |
| P10 · O que está atrasado? (externo com prazo rígido primeiro) | 39 | 39 / 39 | 4 → 4 | 106 (atrasados: 10 na tela + o motor de lembretes a cada 15 min) | 4.134 | 80 |
| P11 · Quem fez cada etapa da identidade visual da Clínica X, e quando? | 68 | 68 / 68 | 9 → 9 | 3 (quem fez cada etapa) | 204 | 140 |
| P12 · O que mudou desde a última reunião? | 86 | 86 / 86 | 13 → 13 | 3 (o que mudou desde a reunião) | 258 | 180 |
| P13 · O que está no backlog interno? | 10 | 10 / 20 | 2 → 2 | 5 (backlog interno) | 100 | 50 |
| P14 · Tudo sobre a Clínica X, numa tela *página do cliente: mostra todo o histórico do cliente; na tela, o histórico vem por páginas* | 42 | 3.282 / 3.286 | 18 → 1.818 | 15 (página do cliente) | 49.290 | 6.580 |
| P15 · Onde o Claude falhou, e para onde a tarefa voltou? | 14 | 14 / 15 | 2 → 2 | 2 (falhas do Claude) | 30 | 50 |
| P16 · O que o canal do Claude recebe a partir do aviso nº 2? | 9 | 9 / 9 | 9 → 9 | 2.880 (canal do Claude: consulta a cada 30 s (D-021)) | 25.920 | 50 |
| P17 · Que sugestões esperam a minha aprovação? | 9 | 9 / 9 | 2 → 2 | 20 (sugestões pendentes) | 180 | 50 |
| P18 · Que processos usam a tarefa "Gerar legenda", e em que versão? *análise rara (onde um modelo é usado): lê as tarefas daquele modelo em todos os tempos* | 68 | 13.028 / 13.029 | 3 → 3 | 1 (onde um modelo é usado) | 13.029 | 26.060 |
| P19 · Tela de entregáveis filtrada: Clínica Y, janeiro | 71 | 71 / 69 | 15 → 15 | 20 (tela de entregáveis filtrada) | 1.420 | 150 |
| P20 · O que está na reserva (pronto, sem data)? | 13 | 13 / 13 | 3 → 3 | 5 (reserva) | 65 | 50 |
| P21 · Visão geral: o que está em aberto, por serviço, interno × externo | 73 | 73 / 73 | 4 → 4 | 5 (visão geral) | 365 | 150 |
| P22 · Como foi fechado dezembro no pacote da Clínica Y? | 9 | 9 / 10 | 2 → 2 | 2 (fechamento do mês) | 20 | 50 |
| P23 · O que tenho a receber, e o que já foi pago em janeiro? | 26 | 26 / 30 | 6 → 6 | 3 (a receber) | 90 | 60 |
| P24 · Que parcelas venceram e não foram pagas? | 4 | 4 / 4 | 1 → 1 | 4 (vencidas: 3 na tela + 1 do motor) | 16 | 50 |
| P25 · Que contratos terminam nos próximos 30 dias? | 7 | 7 / 6 | 1 → 1 | 1 (contratos perto do fim: motor, 1 vez por dia) | 7 | 50 |
| P26 · Que parcelas esperam uma medição, e o que falta entregar? | 21 | 21 / 21 | 1 → 1 | 2 (parcelas esperando medição) | 42 | 50 |
| P27 · Em que pontos os testes automáticos rodaram, e o que aconteceu? *lista de todos os testes já rodados: na tela, por ponto ou por páginas* | 8 | 2.888 / 2.888 | 2 → 722 | 2 (testes dos pontos) | 5.776 | 5.780 |
| P28 · Como foram os meses fechados? (do fechamento mensal) | 26 | 26 / 26 | 26 → 26 | 5 (indicadores dos meses fechados) | 130 | 60 |
| P29 · Como está o mês em andamento? (calculado na hora) | 492 | 492 / 500 | 1 → 1 | 10 (indicadores do mês em andamento) | 5.000 | 1.000 |
| P30 · Todos os pontos em aberto, com o preparo, os vencidos primeiro | 15 | 15 / 15 | 2 → 2 | 20 (pontos em aberto: a tela, a lista manual e a varredura sem modelo (D-053)) | 300 | 50 |
| P31 · Que processos ligados estão prontos para começar? | 26 | 26 / 26 | 1 → 1 | 24 (processos ligados prontos: o motor, de hora em hora) | 624 | 60 |

**Leitura:** 25 das 25 consultas do dia a dia leem com três anos no máximo o dobro do que leem com um mês. As que crescem (em itálico) mostram o histórico por natureza e, nas telas, vêm por páginas (§7).

**Escritas** (um lote atômico por operação, com o histórico junto, como o núcleo vai gravar):

| Operação | Linhas escritas | Linhas lidas | Vezes por dia |
|---|---|---|---|
| Concluir uma tarefa e liberar a próxima (com histórico e aviso ao canal) | 30 | 11 | 60 |
| O Claude reserva a próxima tarefa da fila (escrita condicional) | 14 | 4 | 30 |
| Criar uma tarefa avulsa | 21 | 3 | 20 |
| Marcar uma parcela como paga | 12 | 3 | 1 |

Cada índice da tabela também conta como linha escrita: uma linha de histórico custa 9 escritas (a linha e os índices dela). Mesmo assim, o dia fica longe do limite.

**Um dia de uso** (perfil acima; o canal do Claude consulta a cada 30 s, D-021):

| | Linhas | Limite do gratuito por dia | Uso |
|---|---|---|---|
| Lidas | 116.524 | 5.000.000 | 2,3% |
| Escritas | 2.652 | 100.000 | 2,65% |

**O que mudou para chegar aqui.** A primeira medida, com as consultas do protótipo como estavam, deu **789.182 linhas lidas por dia (15,8% do gratuito)**. As consultas que liam o histórico inteiro quando só precisavam do que está aberto ou do período atual foram reescritas (§6) e ganharam índices (`MODELO_LOGICO.md` §9):

| Pergunta | Antes (3 anos) | Depois (3 anos) |
|---|---|---|
| P04 · Como estão os funis de vendas e de parcerias? (abertas agora, fechadas neste mês e a taxa dos 3 últimos meses fechados) | 7.242 | 68 |
| P09 · Que posts de janeiro quebram a regra de alternância de tipos? | 89.563 | 462 |
| P11 · Quem fez cada etapa da identidade visual da Clínica X, e quando? | 68.673 | 68 |
| P12 · O que mudou desde a última reunião? | 68.323 | 86 |
| P19 · Tela de entregáveis filtrada: Clínica Y, janeiro | 7.272 | 71 |
| P21 · Visão geral: o que está em aberto, por serviço, interno × externo | 9.093 | 73 |
| P23 · O que tenho a receber, e o que já foi pago em janeiro? | 2.201 | 30 |
| P24 · Que parcelas venceram e não foram pagas? | 715 | 4 |
| P26 · Que parcelas esperam uma medição, e o que falta entregar? | 1.106 | 21 |

## 6. Regras para escrever consultas (F-09)

Para quem implementa o núcleo e os repositórios. Cada regra veio de uma medida.

| Regra | Como | Medida (linhas lidas, 3 anos) |
|---|---|---|
| Período é intervalo na coluna | `data >= '2027-01-01' AND data < '2027-02-01'`, nunca `substr(data, 1, 7) = '2027-01'` nem `strftime`. Função sobre a coluna impede o índice. | P19: 7.272 → 71 |
| Estados pelo nome | `situacao IN ('previsto', 'em_producao', 'pronto')`, e não `NOT IN ('entregue', 'cancelado')`. O NOT IN lê os encerrados de todos os tempos. | P21: 9.093 → 73 |
| Só o que é do contrato | Parcelas a receber filtram `contrato_id IS NOT NULL`: as da proposta nunca são cobradas e se acumulam a cada versão (índice parcial, F-07). | P23: 2.201 → 30; P24: 715 → 4; P26: 1.106 → 21 |
| Linha do tempo parte do registro | Para o histórico de um processo, buscar as tarefas e os pontos dele e, para cada um, o histórico pelo índice (`entidade`, `entidade_id`, `momento`). Nunca filtrar o histórico inteiro por uma coluna calculada. | P11: 68.673 → 68 |
| O que se acumula tem janela | Negociações fechadas, histórico e resultados de teste: janela de tempo ou páginas ("ver mais"). Números de meses passados vêm do fechamento mensal (D-046), nunca de contas sobre todo o histórico. | P04: 7.242 → 68; P09: 89.563 → 462 |
| Ordem fixa quando o planejador pode errar | `CROSS JOIN` fixa quem vem primeiro, e `+coluna` desliga um índice que ele escolheria errado (recursos do SQLite). Ex.: o histórico desde a reunião antes de quem fez; nos indicadores, o histórico de tarefas pelo momento, não por entidade. Sem isso, o D1 lia o histórico inteiro. | P12: 68.323 → 86 |
| Até 5 partes por UNION | Mais que isso, várias consultas num só lote (F-08). | P14 falhava no D1 |
| Medir com e sem estatísticas | As estatísticas do `PRAGMA optimize` são médias: com estados muito desiguais (poucos abertos, muitos encerrados), podem levar o planejador a ler a tabela inteira. Toda consulta-chave é medida nos dois estados; vale a pior. | P12 e P21 |

## 7. Consequências para as telas (fase 4)

- **Página do cliente e listas de histórico** (linha do tempo, testes, onde um modelo é usado): mostram o que está aberto e o mais recente; o resto vem por páginas ("ver mais"). O histórico continua inteiro e acessível (validado, Q-086).
- **Funil e toda a parte de dados e indicadores:** os números de meses passados vêm do **fechamento mensal** (`indicador_mensal`, D-046): o sistema calcula uma vez na data de fechamento (padrão: dia 1º) e guarda; o mês em andamento é calculado na hora, só com o mês (P04, P28, P29).

## 8. O que fica para depois

- **Fase 0:** os bancos de verdade (desenvolvimento, staging e produção), o `wrangler.jsonc` do sistema e o CI (o gerador do esquema e o ajuste das migrações rodam no CI).
- **Fase 2:** os tipos de cada JSON (`EsquemasJson`) saem dos esquemas Zod.
- **Fase 3:** os testes de contrato dos repositórios, contra qualquer banco (D-036), e o orçamento de linhas como teste (F-11).
- **Quando sair o Drizzle 1.0 estável:** trocar de versão (F-02). O D1 já aceita o formato de pastas de migração do 1.0 (`migrations_pattern`, desde 06/2026).

## 9. Como repetir

```bash
cd modelo_fisico/projeto && npm ci && cd ..
./rodar_tudo.sh      # uns 6 minutos: modelo lógico → esquema → migração → conferências → volume → medida → este documento
```

O D1 local é o do Wrangler (workerd + Miniflare): o mesmo código de banco da Cloudflare, sem conta e sem internet. Cada cenário fica em `projeto/.wrangler/cenarios/`.

## 10. Validação

Validado na Q-086 (17/12/2026): as 13 decisões técnicas e as listas de histórico por páginas. O fechamento mensal de indicadores (D-046) foi respondido na Q-087 e entrou no modelo (tabela `indicador_mensal`). Com isso, a fase 1 está completa.
