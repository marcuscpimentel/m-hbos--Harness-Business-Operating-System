# Benchmarks da Fase 1 — Modelagem física

**Data da pesquisa:** 08/12/2026 · **Autor:** Claude · **Status:** proposta para a porta da fase 1
**Método:** `METODO_IMPLEMENTACAO.md` §10. Os trechos das fontes estão parafraseados. Ver os links para o texto original.

Formato de cada nota: **Pergunta → Fontes → O que o mercado faz → O que adotamos / rejeitamos → Por quê.**

---

## BM-01 — Histórico completo e auditoria em SQL

**Pergunta.** Como guardar o histórico completo de alterações (D-027) num banco SQLite/D1?

**Fontes:**
- Redgate, *Database design for audit logging*: https://www.red-gate.com/blog/database-design-for-audit-logging/
- Supabase, *Postgres auditing in 150 lines of SQL*: https://supabase.com/blog/postgres-audit
- OneUptime, *How to design a schema for audit logging in MySQL* (31/03/2026): https://oneuptime.com/blog/post/2026-03-31-mysql-design-schema-for-audit-logging/view
- Backend Engineering Essentials, *Designing for time series and audit data*: https://alivedise.github.io/backend-engineering-essentials/data-modeling/designing-for-time-series-and-audit-data
- Field Notes, *Audit-first architecture*: https://bysixteen.github.io/field-notes/platform/audit-first

**O que o mercado faz:**
- Não existe um desenho único. As estratégias mais comuns são:
  - versionamento de linhas na própria tabela;
  - uma tabela-sombra por tabela auditada;
  - uma **tabela única e polimórfica** de auditoria;
  - um log de eventos só de inclusão.
- O versionamento na própria tabela impede o uso de chaves estrangeiras. A tabela-sombra multiplica o número de tabelas.
- O padrão recorrente é uma tabela **só de inclusão** com: tipo de entidade, ID, operação, **retratos do antes e do depois em JSON**, momento com precisão de milissegundos e autor da mudança.
- Índice composto em (entidade, id, momento), para a linha do tempo de um registro, e índice no momento, para consultas por período.
- Exclusão lógica (`excluido_em`) em vez de apagar de fato.
- "Arquitetura de auditoria primeiro": o registro principal diz **onde a coisa está agora**, e a tabela de eventos diz **por onde ela já passou**.

**Adotamos:**
- **Uma tabela única, só de inclusão** (`historico_evento`), com os campos do §11 da especificação:
  - autor e origem;
  - entidade e ID;
  - ação;
  - `antes_json`, `depois_json` e `diff_json`;
  - referências a proposta, reunião e execução;
  - ID de correlação (para agrupar as várias linhas de uma mesma operação).
- Índices em `(entidade, entidade_id, momento)` e em `(momento)`.
- **Exclusão lógica** em todas as entidades de negócio.
- **Gravação pela aplicação, no mesmo `batch()` atômico da mudança** (ver BM-07).

**Rejeitamos:**
- *Triggers* de banco para auditar. No SQLite/D1, o *trigger* não sabe **quem** fez a mudança (não há contexto de sessão), e o autor é obrigatório para nós.
- *Event sourcing* (D-027, §11).
- Tabelas-sombra por entidade.

**Por quê:** é o padrão mais simples que atende "quem, o quê, quando, antes e depois" para qualquer entidade, inclusive as que ainda serão criadas. O volume da empresa é pequeno, então não é preciso particionar.

---

## BM-02 — Persistência de máquinas de estado

**Pergunta.** Como guardar os estados (tarefa, ponto, processo, oportunidade, pacote) e as transições?

**Fontes:**
- Field Notes, *Audit-first architecture* (ver BM-01)
- DEV, *Audit log paradigms & state transition tracking*: https://dev.to/akkaraponph/comprehensive-research-audit-log-paradigms-gopostgresqlgorm-design-patterns-1jmm

**O que o mercado faz:** guarda o **estado atual numa coluna** do registro e o **histórico de transições** (de → para, quem, quando, por quê) numa tabela só de inclusão.

**Adotamos:**
- Coluna `estado` com uma restrição `CHECK` que lista os valores válidos (defesa no banco).
- **As regras de transição ficam no núcleo** (TypeScript, pacote `domain`), com a fonte única no pacote `contracts`.
- Cada transição gera uma linha em `historico_evento` com o estado anterior e o novo.

**Rejeitamos:** transições validadas por *trigger*. A regra ficaria escondida no banco, o que fere o P1.

---

## BM-03 — Modelo × instância de processo e versões

**Pergunta.** Como os motores de processo tratam template, versão e execução?

**Fontes:**
- Camunda 7, *Process Versioning*: https://docs.camunda.org/manual/7.9/user-guide/process-engine/process-versioning/
- Camunda 8, *Versioning process definitions* (boas práticas): https://docs.camunda.io/docs/components/best-practices/operations/versioning-process-definitions/

**O que o mercado faz (Camunda, referência em motores de processo):**
- Publicar uma definição alterada **cria uma nova versão**.
- **As instâncias em andamento continuam na versão em que começaram**, e as novas usam a versão mais recente.
- Migrar instâncias para a versão nova é **possível, mas opcional e trabalhoso**.
- Recomenda **quebrar processos muito longos** (mais de 6 meses) em partes menores, para facilitar o versionamento.

**Adotamos:**
- `modelo_processo` (identidade estável) e `modelo_processo_versao` (**imutável**, com a definição em JSON). O mesmo vale para `modelo_tarefa` e `modelo_tarefa_versao`.
- `processo_aplicado` aponta para `modelo_processo_versao_id` **e** guarda o **snapshot** mais os **ajustes** (D-013). O snapshot torna cada processo aplicado autossuficiente e simplifica as consultas.
- **Sem migração automática** de processos em andamento no MVP. Mudanças pontuais são feitas por **ajustes** justificados.
- **Contratos longos** (por exemplo, social media contínuo) viram **recorrência** (um Processo Aplicado por período, D-017/D-033), e não um único processo de meses.

---

## BM-04 — Funis de vendas configuráveis

**Pergunta.** Como os CRMs modelam funis com etapas configuráveis?

**Fontes:**
- Pipedrive, *Pipeline: how to design your sales process* (atualizado em 03/09/2026): https://support.pipedrive.com/en/article/how-can-i-customize-my-pipeline-stages
- Pipedrive, *Pipeline view: manage deals lifecycle*: https://support.pipedrive.com/en/article/pipeline-view

**O que o mercado faz (Pipedrive, referência em funil):**
- **Vários funis** são possíveis, um por processo de vendas. **Cada negócio está em um funil por vez.**
- Cada etapa é um passo antes de o negócio ser **ganho ou perdido**. **Ganho/perdido é o desfecho, separado das etapas.** Negócios fechados **saem da visão ativa** e são consultados por filtro.
- **Probabilidade por etapa** (opcional), para previsão.
- **Destaque de negócios parados** ("rotting"), quando ficam tempo demais sem atualização.
- Recomendação: **poucas etapas, com nomes de ação** ("Reunião marcada", "Proposta enviada").

**Adotamos (proposta de refinamento do RC-11):**
- `funil` (vários), `funil_etapa` (nome, ordem, probabilidade opcional, **dias até ficar parado** opcional), e `oportunidade` com `funil_id`, `etapa_id` e **`status` separado** (`aberta`, `ganha`, `perdida`, mais o motivo de perda).
- Isso **substitui a ideia de "significado da etapa"** (RC-11). As colunas do kanban são só etapas em aberto. Ganhar e perder são ações (podem aparecer como áreas de soltar no quadro). As métricas ficam corretas independentemente dos nomes.
- "Dias até ficar parado" alimenta a **regra de follow-up** (configuração, D-025).

**Por quê:** é o modelo consagrado no mercado e é mais simples que dar "significado" a colunas. **Precisa de validação do usuário** (Q-062).

---

## BM-05 — Campos personalizados

**Pergunta.** Como guardar campos personalizados (D-031) sem mudar o banco a cada campo novo?

**Fontes:**
- DZone, *Custom attributes in relational databases* (26/12/2025): https://dzone.com/articles/custom-attributes-in-relational-databases
- Laravel Daily, *Custom fields: JSON, EAV or same table?*: https://laraveldaily.com/post/laravel-custom-fields-json-eav-model-same-table
- Cloudflare D1, *Query JSON* e *Generated columns*: https://developers.cloudflare.com/d1/sql-api/query-json/ · https://developers.cloudflare.com/d1/reference/generated-columns/

**O que o mercado faz:** há três caminhos principais.
- **EAV** (uma tabela de atributo e valor): muito flexível, mas com junções complexas. Num teste publicado, ficou **3 a 4 vezes mais lento**.
- **Coluna JSON** na própria tabela: simples, e só um pouco mais lenta que colunas normais.
- **Adicionar colunas** conforme surgem.

O D1 consulta JSON com funções nativas e permite **colunas geradas** a partir de campos do JSON, **com índice**.

**Adotamos:**
- Tabela `campo_personalizado_def` (entidade, chave, rótulo, tipo de valor do D-027, opções, ordem).
- Uma coluna **`campos_extra` (JSON)** em cliente, proposta, contrato (e onde mais for preciso), validada pelos contratos.
- Se um campo personalizado passar a ser **filtrado com frequência**, cria-se uma **coluna gerada com índice** por migração.

**Rejeitamos:** EAV.

---

## BM-06 — Identificadores

**Pergunta.** Qual formato de chave primária usar?

**Fontes:**
- iTechGuides, *UUIDv4 vs UUIDv7 vs ULID*: https://www.itechguides.com/uuidv4-vs-uuidv7-vs-ulid-database-index-performance-and-when-to-migrate/
- DEV, *UUID v4 vs v7*: https://dev.to/snappy_tools/uuid-v4-vs-uuid-v7-which-should-you-use-in-your-database-ij8
- arXiv 2509.08969, *Comparative analysis: UUIDv4, UUIDv7, ULID*: https://arxiv.org/pdf/2509.08969

**O que o mercado faz:**
- **UUIDv7 é o padrão mais indicado hoje** para chaves novas. É padronizado e ordenado pelo tempo, o que melhora a localidade nos índices.
- ULID tem propriedades parecidas.
- **Para tokens** (links, sessões), o v7 **não** serve, porque revela o momento de criação. Para isso usa-se valor aleatório (v4 ou gerador seguro).

**Adotamos:**
- **UUIDv7 como TEXT**, gerado **na aplicação**. Isso permite criar registros relacionados num mesmo `batch()` e dar IDs estáveis ao MCP (P9).
- **Tokens** (Área do cliente, convites, canal) com **valor aleatório seguro**, nunca v7.

**Observação:** com o volume da empresa, a diferença de desempenho é irrelevante. A escolha é por padronização e praticidade.

---

## BM-07 — Particularidades do D1 e ferramenta de migração

**Pergunta.** Que restrições do D1 afetam a modelagem e o núcleo?

**Fontes:**
- Cloudflare, *D1 Database API* (batch): https://developers.cloudflare.com/d1/worker-api/d1-database
- Cloudflare blog, *What's new with D1* (por que não há BEGIN TRANSACTION): https://blog.cloudflare.com/whats-new-with-d1/
- HackerNoon, *Exactly-once publishing on D1 without transactions*: https://hackernoon.com/exactly-once-publishing-on-cloudflare-d1-without-transactions
- Cloudflare, *Define foreign keys*: https://developers.cloudflare.com/d1/sql-api/foreign-keys/
- Cloudflare, *D1 limits*: https://developers.cloudflare.com/d1/platform/limits
- Cloudflare, *Migrations* (incluindo `migrations_pattern`, 06/2026): https://developers.cloudflare.com/d1/reference/migrations/
- Drizzle, *Get started with D1* e *Batch API*: https://orm.drizzle.team/docs/get-started/d1-new · https://orm.drizzle.team/docs/sqlite/batch-api

**O que encontramos:**
- **Não existe `BEGIN TRANSACTION`** no D1. Como o SQLite só aceita uma escrita por vez, uma transação aberta poderia travar o banco inteiro.
- **`batch()` é atômico.** Se uma instrução falha, o lote inteiro é desfeito.
- **Não há transação interativa** (ler, decidir no código e depois escrever sob a mesma trava). Um `UPDATE` que não afeta nenhuma linha **não é erro**, e o lote segue.
- **Chaves estrangeiras são aplicadas.** Em migrações, usa-se `PRAGMA defer_foreign_keys` em vez de desligá-las.
- Limites que afetam o desenho:
  - 100 colunas por tabela;
  - 100 parâmetros por consulta;
  - linha de até 2 MB;
  - consulta de até 30 s;
  - **50 consultas por chamada do Worker no plano gratuito** (1.000 no pago);
  - recuperação no tempo (Time Travel) de 7 dias no gratuito e 30 no pago.
- **Drizzle ORM** é amplamente usado com o D1. O fluxo recomendado é **gerar o SQL com o drizzle-kit e aplicar com o Wrangler**. Nunca usar `push` em produção. O D1 aceita a estrutura de pastas de migração do Drizzle.

**Adotamos:**
- **Toda operação de escrita do núcleo é um único `batch()`**, incluindo a linha de histórico, para ser atômica.
- **Operações do tipo "verificar e escrever"** (por exemplo, **reservar uma tarefa da fila de IA**) usam **escrita condicional**: `UPDATE … WHERE estado='pronta' AND (reservada_ate IS NULL OR reservada_ate < agora)`, e depois conferem o número de linhas alteradas. Se for zero, a reserva falhou. O mesmo vale para entregas idempotentes e recorrências (chave única por rotina e período).
- **Desenhar as consultas para caber em poucas chamadas** (limite de 50 no gratuito).
- **Drizzle ORM** para o esquema tipado e para gerar migrações, aplicadas com o Wrangler. A integração com os contratos (Zod) fica para a fase 2. **Proposta a validar** (Q-063).
- Índices para toda consulta frequente, e `EXPLAIN` nas consultas-chave durante os testes da fase 1.

---

## BM-08 — Modelo físico: Drizzle e D1 hoje (etapa 3)

**Data da pesquisa:** 17/12/2026. **Pergunta.** Em que versão do Drizzle fazer o esquema, como levar as migrações ao D1 sem surpresa, e como o D1 conta o que lemos e escrevemos?

**Fontes:**
- npm, versões publicadas do `drizzle-orm` e do `drizzle-kit` (consulta em 17/12/2026): estável 0.45.4 / 0.31.11; candidata 1.0.0-rc.6 (20/11/2026).
- Drizzle, *Changes in v1*: https://orm.drizzle.team/docs/v0-v1-changes · NewReleases, *drizzle-orm 1.0.0-rc.6*: https://newreleases.io/project/npm/drizzle-orm/release/1.0.0-rc.6
- Cloudflare changelog, *D1 migrations support nested layouts via migrations_pattern* (04/06/2026): https://developers.cloudflare.com/changelog/post/2026-06-04-migrations-pattern/
- Cloudflare, *D1 pricing* (definições de linhas lidas e escritas, índices, limite diário): https://developers.cloudflare.com/d1/platform/pricing/
- Cloudflare, *D1 limits*: https://developers.cloudflare.com/d1/platform/limits/
- Cloudflare, *Use indexes* (`PRAGMA optimize`, índices parciais): https://developers.cloudflare.com/d1/best-practices/use-indexes/
- Cloudflare changelog, *D1 query result size limit* (50 MB por resultado, desde 04/11/2026): https://developers.cloudflare.com/changelog/post/2026-10-30-query-result-size-limit/
- Answer Overflow (comunidade da Cloudflare), limite de termos de UNION no D1: https://www.answeroverflow.com/m/1317900200790069349

**O que encontramos:**
- **Drizzle:** a linha estável é a 0.45/0.31. A 1.0 está em versão candidata desde 2026, e as candidatas ainda trazem mudanças que quebram (consultas relacionais, configuração dos drivers). A 1.0 grava cada migração numa pasta própria; o D1 passou a aceitar esse formato em 06/2026 (`migrations_pattern`).
- **Linhas:** o D1 conta como lida toda linha percorrida, e cada consulta devolve a conta (`meta.rows_read`, `meta.rows_written`). **Cada índice também conta como linha escrita** quando a escrita toca a coluna dele; a Cloudflare diz que a economia na leitura quase sempre compensa. No gratuito, passar do limite diário faz as consultas falharem até 00:00 UTC.
- **Planejador:** a Cloudflare recomenda `PRAGMA optimize` depois de mudar o esquema (coleta estatísticas) e índices parciais para o que se acumula (por exemplo, pedidos já concluídos).
- **Limites que não estão na tabela de limites:** o D1 aceita no máximo **5 SELECTs ligados por UNION** (relato da comunidade, **confirmado na nossa medida**); e o resultado de uma consulta vai até 50 MB.
- **Migração que recria tabela:** o drizzle-kit usa `PRAGMA foreign_keys=OFF`; no D1, que roda a migração numa transação, isso não vale. A documentação do D1 indica `PRAGMA defer_foreign_keys` (já citado no BM-07).

**Adotamos (D-045, validada em 17/12/2026):** Drizzle 0.45.4 e drizzle-kit 0.31.11 com versão fixa (F-02); migrações geradas pelo drizzle-kit, ajustadas para o D1 (`defer_foreign_keys`, F-10) e aplicadas pelo Wrangler (F-03); índices parciais para o que está aberto (F-07); até 5 partes por UNION (F-08); `PRAGMA optimize` depois de cada migração, com as consultas-chave medidas com e sem as estatísticas (F-09); teto de linhas lidas por consulta (F-11).

**Rejeitamos:** o Drizzle 1.0 candidato (mudanças que ainda quebram); `drizzle-kit push` (muda o banco sem registro); confiar só nas estatísticas do planejador (na nossa medida, elas pioraram duas consultas).

---

## Decisões que precisam do usuário
- **Q-062:** funil com **status separado das etapas** (padrão Pipedrive) no lugar do "significado da etapa".
- **Q-063:** **Drizzle ORM** para esquema e migrações.

As demais escolhas são técnicas e ficam registradas como proposta para a porta da fase 1.
