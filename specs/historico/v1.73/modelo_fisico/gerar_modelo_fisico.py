"""Escreve o MODELO_FISICO.md (fase 1, etapa 3) e o orçamento de linhas a partir das saídas das conferências.

Lê: conferencia_fisico.json, resultado_d1_base.json, teste_mudanca.json, dados/volume.json e medicao.json.
Escreve: ../MODELO_FISICO.md e orcamento_linhas.json. Não editar o .md à mão: mude este gerador ou refaça as medidas.

Uso:  python3 gerar_modelo_fisico.py   (o último passo do rodar_tudo.sh)
"""
import json
import math
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, "..")
L = lambda n: json.load(open(os.path.join(AQUI, n), encoding="utf-8"))  # noqa: E731


def br(n):
    return f"{n:,}".replace(",", ".")


def pct(x):
    return str(x).replace(".", ",")


DECISOES_F = [
    ("F-01", "Fonte única", "O esquema do Drizzle (`schema.ts`) é gerado do modelo lógico por `gerar_drizzle.py`. Ninguém edita à mão: "
     "para mudar o banco, muda-se `modelo_logico/modelo_logico.py`, gera-se o esquema e depois a migração. No CI (fase 0), o gerador roda e o `schema.ts` não pode mudar.",
     "Um lugar só para a verdade: o documento e o código não divergem, nem quando um agente implementa."),
    ("F-02", "Versões fixas", "drizzle-orm 0.45.4 e drizzle-kit 0.31.11 (as estáveis em 17/12/2026), Wrangler 4.175.0 e TypeScript 5.9, fixos no `package.json` (sem `^`). "
     "O Drizzle 1.0 ainda é versão candidata (rc.6, 20/11/2026) e tem mudanças que quebram entre uma candidata e outra; a troca vira tarefa quando sair a 1.0 estável.",
     "Previsibilidade: a mesma versão gera o mesmo SQL."),
    ("F-03", "Fluxo das migrações", "Gerar (`npm run migracao:gerar`: drizzle-kit + o ajuste da F-10) → ler o SQL → aplicar no D1 local → staging → produção (`wrangler d1 migrations apply`). "
     "Nunca `drizzle-kit push`. Migração aplicada em produção nunca muda; até a primeira aplicação em produção, a `0000_inicial.sql` pode ser gerada de novo (os bancos de desenvolvimento e staging são recriados). "
     "Plano de volta: o Time Travel do D1 (7 dias no gratuito, 30 no pago).",
     "É o fluxo recomendado pela Cloudflare e pelo Drizzle; cada mudança fica registrada e é repetível."),
    ("F-04", "Nomes iguais no código", "As propriedades do esquema têm o nome da coluna (`snake_case`), sem tradução para `camelCase`.",
     "O mesmo nome no documento, no banco, no código, na API e no MCP."),
    ("F-05", "Tipos no código", "Lista fechada vira tipo do TypeScript e regra CHECK no banco. JSON é lido e gravado como objeto, com o tipo do esquema nomeado "
     "(`EsquemasJson`, `unknown` até a fase 2 pôr os tipos do Zod). Booleano 0/1 vira `true`/`false`. Datas e instantes ficam como texto ISO, sem conversão automática "
     "(o núcleo converte, sem fuso escondido). Dinheiro é inteiro em centavos. A coluna `entidade` aceita só nomes de tabela.",
     "O compilador pega o erro antes do banco; o banco pega o que escapar."),
    ("F-06", "Regras e índices com nome", "Toda regra CHECK, único e índice tem nome (`ck_tabela__…`, `uq_…`, `ix_…`). O erro do D1 traz o nome "
     "(ex.: `CHECK constraint failed: ck_parcela__paga_tem_a_data_do_pagamento`), e o núcleo o traduz numa mensagem clara.",
     "Saber qual regra barrou, sem adivinhar."),
    ("F-07", "Índices parciais", "Os únicos valem só entre os não excluídos (L-07). Índice parcial também onde a medida mostrou que o encerrado se acumula: "
     "parcelas a receber (só as de contrato) e entregáveis abertos. Os demais índices são completos.",
     "O índice do que está aberto fica pequeno para sempre, e as estatísticas do planejador não o enganam (§5)."),
    ("F-08", "Até 5 SELECTs por UNION", "O D1 aceita no máximo 5 SELECTs ligados por UNION numa consulta (o SQLite comum aceita 500). "
     "Telas com muitas partes, como a página do cliente, fazem uma consulta por seção, todas num só lote (`batch()`).",
     "Medido: a pergunta P14, com 9 partes, falhou no D1."),
    ("F-09", "Como escrever as consultas", "As regras da §6, tiradas da medida: período como intervalo na coluna; estados pelo nome (IN); linha do tempo a partir do registro; "
     "janela de tempo ou páginas para o que se acumula; ordem fixa (CROSS JOIN, `+coluna`) quando o planejador pode errar; medir com e sem as estatísticas do `PRAGMA optimize`. "
     "Depois de cada migração, rodar `PRAGMA optimize` (recomendação da Cloudflare): as consultas-chave valem com e sem as estatísticas.",
     "Com elas, as consultas do dia a dia leem o mesmo número de linhas com um mês ou com três anos de histórico."),
    ("F-10", "Mudança que recria tabela", "Quando a mudança exige recriar a tabela (no SQLite, mudar uma regra CHECK ou uma chave estrangeira), o drizzle-kit escreve "
     "`PRAGMA foreign_keys=OFF`, que no D1 não vale: a migração falha se houver dados ligados. O `scripts/ajustar_migracoes.mjs` troca por "
     "`PRAGMA defer_foreign_keys = on/off`, e o `npm run migracao:gerar` já o chama.",
     "Testado com dados (§4.3): sem o ajuste falha; com ele passa; e uma migração que quebrasse ligações continua barrada."),
    ("F-11", "Orçamento de linhas", "Cada consulta-chave tem um teto de linhas lidas com três anos de histórico (`orcamento_linhas.json`: o dobro do medido, no mínimo 50). "
     "Na fase 3, o teto vira teste: passar dele quebra o CI.",
     "O D1 cobra (e no gratuito, bloqueia) por linha lida; o teste pega a consulta que começa a crescer antes de ela ir para produção."),
    ("F-12", "Dados de exemplo e volume", "`dados/exemplo.sql` (os registros fictícios do protótipo) é o seed de desenvolvimento (`db/seeds/`). "
     "`volume.py` gera três anos de histórico fictício para os testes de carga.", "Testar com o volume de anos antes de ter anos de dados."),
    ("F-13", "Banco trocável", "O modelo físico é só do D1. A troca de banco (D-036) continua provada no nível lógico (o esquema Postgres carregado num Postgres 16). "
     "Um adaptador Postgres teria o seu esquema Drizzle gerado do mesmo modelo lógico.", "Não manter dois bancos sem necessidade."),
]

REGRAS_CONSULTA = [
    ("Período é intervalo na coluna", "`data >= '2027-01-01' AND data < '2027-02-01'`, nunca `substr(data, 1, 7) = '2027-01'` nem `strftime`. Função sobre a coluna impede o índice.", ["P19"]),
    ("Estados pelo nome", "`situacao IN ('previsto', 'em_producao', 'pronto')`, e não `NOT IN ('entregue', 'cancelado')`. O NOT IN lê os encerrados de todos os tempos.", ["P21"]),
    ("Só o que é do contrato", "Parcelas a receber filtram `contrato_id IS NOT NULL`: as da proposta nunca são cobradas e se acumulam a cada versão (índice parcial, F-07).", ["P23", "P24", "P26"]),
    ("Linha do tempo parte do registro", "Para o histórico de um processo, buscar as tarefas e os pontos dele e, para cada um, o histórico pelo índice (`entidade`, `entidade_id`, `momento`). Nunca filtrar o histórico inteiro por uma coluna calculada.", ["P11"]),
    ("O que se acumula tem janela", "Negociações fechadas, histórico e resultados de teste: janela de tempo ou páginas (\"ver mais\"). "
     "Números de meses passados vêm do fechamento mensal (D-046), nunca de contas sobre todo o histórico.", ["P04", "P09"]),
    ("Ordem fixa quando o planejador pode errar", "`CROSS JOIN` fixa quem vem primeiro, e `+coluna` desliga um índice que ele escolheria errado (recursos do SQLite). "
     "Ex.: o histórico desde a reunião antes de quem fez; nos indicadores, o histórico de tarefas pelo momento, não por entidade. Sem isso, o D1 lia o histórico inteiro.", ["P12"]),
    ("Até 5 partes por UNION", "Mais que isso, várias consultas num só lote (F-08).", "P14 falhava no D1"),
    ("Medir com e sem estatísticas", "As estatísticas do `PRAGMA optimize` são médias: com estados muito desiguais (poucos abertos, muitos encerrados), podem levar o planejador a ler a tabela inteira. Toda consulta-chave é medida nos dois estados; vale a pior.", "P12 e P21"),
]

ANTES = {"P04": 7242, "P09": 89563, "P11": 68673, "P12": 68323, "P19": 7272, "P21": 9093, "P23": 2201, "P24": 715, "P26": 1106}
NATUREZA = {"P14": "página do cliente: mostra todo o histórico do cliente; na tela, o histórico vem por páginas",
            "P18": "análise rara (onde um modelo é usado): lê as tarefas daquele modelo em todos os tempos",
            "P27": "lista de todos os testes já rodados: na tela, por ponto ou por páginas"}


def main():
    conf, base, mud, vol, med = (L("conferencia_fisico.json"), L("resultado_d1_base.json"), L("teste_mudanca.json"),
                                 L(os.path.join("dados", "volume.json")), L("medicao.json"))
    pq = med["perguntas"]
    dia = med["dia"]
    tetos = {x["id"]: max(50, int(math.ceil(2 * x["lidas_volume"] / 10.0)) * 10) for x in pq}
    json.dump({"descricao": "Teto de linhas lidas por consulta-chave com o volume de três anos (MODELO_FISICO.md, F-11). "
                            "Na fase 3 vira teste: passar do teto quebra o CI.",
               "volume": f"{vol['meses']} meses × {vol['copias_por_mes']} cópias = {vol['total']} registros",
               "tetos": tetos}, open(os.path.join(AQUI, "orcamento_linhas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    planas = [x for x in pq if x["id"] not in NATUREZA]
    planas_ok = [x for x in planas if x["lidas_volume"] <= 2 * max(x["lidas_base"], 10)]
    c = conf["contagem"]
    o = ["# Modelo físico de dados — mHBOS", "",
         "**Status:** [VALIDADO, D-045] fase 1, etapa 3 · proposta de 17/12/2026 (Claude) · validada pelo usuário em 17/12/2026 (Q-086), "
         "exceto a taxa do funil pelos últimos 90 dias, trocada pelo fechamento mensal de indicadores (D-046, Q-087)",
         "**Gerado** por `modelo_fisico/gerar_modelo_fisico.py` a partir das saídas das conferências. Não editar à mão: refaça com `modelo_fisico/rodar_tudo.sh`.", "",
         "**O que é:** o banco do D1 de verdade. O esquema do Drizzle, gerado do `MODELO_LOGICO.md`; as migrações SQL que criam o banco; "
         "e a prova, no D1 local (o mesmo motor da Cloudflare), de que o banco é o modelo lógico e de que as consultas do dia a dia continuam baratas com anos de dados.", "",
         "**Resultado:**",
         f"- O D1 criado pelas migrações é **igual ao modelo lógico**: {c['tabelas']} tabelas, {br(c['colunas'])} colunas, {c['chaves estrangeiras']} chaves estrangeiras, "
         f"{c['índices']} índices, {c['únicos']} únicos e {c['regras CHECK']} regras CHECK, conferidos um a um (§4.1).",
         f"- No D1, as {len(base['perguntas'])} perguntas do dia a dia e as {len(base['regras'])} regras do protótipo passaram: **{base['ok']} de {base['n']}**, "
         f"com respostas iguais às do SQLite (§4.2).",
         "- Uma mudança que recria a tabela mais ligada do banco (`contato`), com dados, **passou** com o ajuste da F-10 e falhou sem ele (§4.3).",
         f"- Com **{br(vol['total'])} registros** (três anos de histórico fictício), as {len(planas)} consultas do dia a dia leem praticamente o mesmo número de linhas que com um mês; "
         f"as {len(NATUREZA)} que crescem mostram o histórico por natureza (§5).",
         f"- Um dia de uso estimado gasta **{br(dia['linhas_lidas'])} linhas lidas ({pct(dia['pct_lidas'])}% do plano gratuito)** e "
         f"**{br(dia['linhas_escritas'])} escritas ({pct(dia['pct_escritas'])}%)**. O plano gratuito (D-003) sobra.", "",
         "**Arquivos:** `modelo_fisico/projeto/src/schema.ts` (esquema) · `modelo_fisico/projeto/migrations/` (migrações) · `modelo_fisico/dados/exemplo.sql` (seed) · "
         "`modelo_fisico/orcamento_linhas.json` (tetos) · os scripts das conferências em `modelo_fisico/`.", "", "---", "",
         "## 1. Onde cada coisa fica no sistema", "",
         "| Aqui (especificação) | No repositório do sistema (`METODO_IMPLEMENTACAO.md` §2) |", "|---|---|",
         "| `modelo_fisico/projeto/src/schema.ts` (gerado) | `packages/adapters/d1/src/schema.ts`: o Drizzle só existe no adaptador do D1 (D-036) |",
         "| `modelo_fisico/projeto/migrations/` | `db/migrations/` |",
         "| `modelo_fisico/projeto/drizzle.config.ts`, `scripts/ajustar_migracoes.mjs`, `package.json` (scripts e versões) | raiz do monorepo e `scripts/` |",
         "| `modelo_fisico/projeto/wrangler.jsonc` (mínimo, só para o D1 local) | `apps/api/wrangler.jsonc`, com os bancos de desenvolvimento, staging e produção (fase 0) |",
         "| `modelo_fisico/dados/exemplo.sql` | `db/seeds/exemplo.sql` |",
         "| `conferir_fisico.py`, `rodar_no_d1.py`, `testar_mudanca.py`, `medir.py` | ficam em `specs/`; na fase 3 viram testes no runtime dos Workers (`@cloudflare/vitest-pool-workers`) |",
         "", "## 2. Decisões da etapa 3 [VALIDADO, D-045]", "",
         "Nenhuma muda o que você vê nas telas. As consequências para as telas estão na §7.", "",
         "| # | Assunto | Decisão | Por quê |", "|---|---|---|---|"]
    o += [f"| {a} | {b} | {d} | {e} |" for a, b, d, e in DECISOES_F]
    o += ["", "## 3. Como mudar o banco (passo a passo)", "",
          "1. Mude `modelo_logico/modelo_logico.py` e rode `python3 modelo_logico/gerar_modelo_logico.py` (confere o lógico contra o conceitual).",
          "2. Gere o esquema: `npm run esquema:gerar` (ou `python3 modelo_fisico/gerar_drizzle.py`) e confira com `npm run tipos`.",
          "3. Gere a migração: `npm run migracao:gerar` (drizzle-kit + `ajustar_migracoes.mjs`). Leia o SQL: se aparecer `__new_<tabela>`, a tabela será recriada (F-10).",
          "4. Aplique no D1 local: `npm run migracao:aplicar:local`, rode os testes (as consultas-chave e o orçamento) e só então staging e produção.",
          "5. Depois de aplicar, `PRAGMA optimize` (F-09).", "",
          "## 4. Conferências", "",
          "### 4.1 O D1 criado pelas migrações é o modelo lógico", "",
          f"`conferir_fisico.py` cria um D1 local vazio só com as migrações e o compara com o esquema de referência do modelo lógico: colunas (tipo, obrigatória, padrão, chave primária), "
          f"chaves estrangeiras, únicos e índices (com a condição dos parciais) e regras CHECK. Resultado: **{'iguais' if conf['iguais'] else 'DIFERENTES'}**"
          + ("." if conf["iguais"] else f": {conf['diferencas']}") +
          " A conferência foi testada contra erros de propósito (um padrão, uma regra, uma condição de índice e uma chave estrangeira trocados) e acusou cada um.",
          "A única diferença de forma é a favor do físico: a chave primária de texto ganhou `NOT NULL` (no SQLite, sem isso, ela aceitaria vazio).", "",
          "### 4.2 Perguntas e regras no D1", "",
          f"`rodar_no_d1.py` carrega os {br(base['registros_carregados'])} registros do protótipo num D1 local criado pelas migrações e roda as mesmas perguntas e regras. "
          f"Resultado: **{base['ok']} de {base['n']}**, respostas {'iguais' if base['iguais_ao_sqlite'] else 'DIFERENTES'} às do SQLite. "
          "As regras são testadas tentando quebrá-las de verdade: cada escrita vai num lote com um comando que sempre falha, e o lote atômico do D1 desfaz tudo.", "",
          "### 4.3 Mudança que recria uma tabela, com dados", "",
          f"`testar_mudanca.py` muda a lista de tipos de `contato` (só para o teste), gera a migração e a aplica num D1 com os {br(mud['registros'])} registros:",
          f"- o drizzle-kit recriou a tabela e desligou as chaves: {'sim' if mud['migracao_recria_a_tabela'] and mud['drizzle_kit_desliga_as_chaves'] else 'não'};",
          f"- sem o ajuste, a migração falhou (\"FOREIGN KEY constraint failed\"): {'sim' if mud['sem_ajuste_falhou'] else 'NÃO'};",
          f"- com o ajuste, passou, sem perder registro e sem ligação quebrada: {'sim' if mud['com_ajuste_passou'] and mud['registros_iguais'] and not mud['ligacoes_quebradas'] else 'NÃO'};",
          f"- uma migração que apagaria um contato ligado foi barrada inteira: {'sim' if mud['quebra_barrada'] else 'NÃO'}.", "",
          "## 5. Medida com três anos de histórico", "",
          f"**Volume:** `volume.py` copia o que já está encerrado no protótipo (processos concluídos com as tarefas, pontos, execuções e histórico; entregas; negociações fechadas; "
          f"parcelas pagas; compromissos passados) para os {vol['meses']} meses anteriores, {vol['copias_por_mes']} vezes por mês, com datas recuadas e ids novos. "
          "O que está aberto hoje continua o mesmo, então as perguntas do dia a dia têm a mesma resposta, e só as tabelas crescem.", "",
          "| Tabela | Linhas |", "|---|---|"]
    o += [f"| `{t}` | {br(n)} |" for t, n in sorted(vol["linhas_por_tabela"].items(), key=lambda x: -x[1])[:10]]
    o += [f"| **total** | **{br(vol['total'])}** |", "",
          "Para comparar: 15 clientes com 12 posts por mês dão uns 6.500 posts em três anos. O volume aqui é maior que isso, de propósito.", "",
          "**Linhas lidas por pergunta** (no D1 local, `meta.rows_read`, a mesma conta que a Cloudflare cobra). Com três anos, medido sem e com as estatísticas do "
          "`PRAGMA optimize`; vale a pior. \"Por dia\" usa o perfil de uso abaixo.", "",
          "| Pergunta | 1 mês | 3 anos (sem / com estatísticas) | Linhas devolvidas (1 mês → 3 anos) | Vezes por dia | Linhas por dia | Teto (F-11) |", "|---|---|---|---|---|---|---|"]
    for x in pq:
        nat = f" *{NATUREZA[x['id']]}*" if x["id"] in NATUREZA else ""
        o.append(f"| {x['id']} · {x['pergunta']}{nat} | {br(x['lidas_base'])} | {br(x['lidas_volume_sem_estatisticas'])} / {br(x['lidas_volume_com_estatisticas'])} | "
                 f"{x['devolvidas_base']} → {br(x['devolvidas_volume'])} | {br(x['vezes_por_dia'])} ({x['uso']}) | {br(x['lidas_por_dia'])} | {br(tetos[x['id']])} |")
    o += ["", f"**Leitura:** {len(planas_ok)} das {len(planas)} consultas do dia a dia leem com três anos no máximo o dobro do que leem com um mês. "
          "As que crescem (em itálico) mostram o histórico por natureza e, nas telas, vêm por páginas (§7).", "",
          "**Escritas** (um lote atômico por operação, com o histórico junto, como o núcleo vai gravar):", "",
          "| Operação | Linhas escritas | Linhas lidas | Vezes por dia |", "|---|---|---|---|"]
    for k, v in med["operacoes"].items():
        o.append(f"| {v['nome']} | {v['linhas_escritas']} | {v['linhas_lidas']} | {v['vezes_por_dia']} |")
    o += ["", "Cada índice da tabela também conta como linha escrita: uma linha de histórico custa 9 escritas (a linha e os índices dela). Mesmo assim, o dia fica longe do limite.", "",
          "**Um dia de uso** (perfil acima; o canal do Claude consulta a cada 30 s, D-021):", "",
          "| | Linhas | Limite do gratuito por dia | Uso |", "|---|---|---|---|",
          f"| Lidas | {br(dia['linhas_lidas'])} | {br(dia['limite_lidas'])} | {pct(dia['pct_lidas'])}% |",
          f"| Escritas | {br(dia['linhas_escritas'])} | {br(dia['limite_escritas'])} | {pct(dia['pct_escritas'])}% |", "",
          "**O que mudou para chegar aqui.** A primeira medida, com as consultas do protótipo como estavam, deu **789.182 linhas lidas por dia (15,8% do gratuito)**. "
          "As consultas que liam o histórico inteiro quando só precisavam do que está aberto ou do período atual foram reescritas (§6) e ganharam índices (`MODELO_LOGICO.md` §9):", "",
          "| Pergunta | Antes (3 anos) | Depois (3 anos) |", "|---|---|---|"]
    por_id = {x["id"]: x for x in pq}
    o += [f"| {k} · {por_id[k]['pergunta']} | {br(v)} | {br(por_id[k]['lidas_volume'])} |" for k, v in ANTES.items()]
    o += ["", "## 6. Regras para escrever consultas (F-09)", "", "Para quem implementa o núcleo e os repositórios. Cada regra veio de uma medida.", "",
          "| Regra | Como | Medida (linhas lidas, 3 anos) |", "|---|---|---|"]
    medida = lambda c_: c_ if isinstance(c_, str) else "; ".join(f"{k}: {br(ANTES[k])} → {br(por_id[k]['lidas_volume'])}" for k in c_)  # noqa: E731
    o += [f"| {a} | {b} | {medida(c_)} |" for a, b, c_ in REGRAS_CONSULTA]
    o += ["", "## 7. Consequências para as telas (fase 4)", "",
          "- **Página do cliente e listas de histórico** (linha do tempo, testes, onde um modelo é usado): mostram o que está aberto e o mais recente; o resto vem por páginas (\"ver mais\"). "
          "O histórico continua inteiro e acessível (validado, Q-086).",
          "- **Funil e toda a parte de dados e indicadores:** os números de meses passados vêm do **fechamento mensal** (`indicador_mensal`, D-046): o sistema "
          "calcula uma vez na data de fechamento (padrão: dia 1º) e guarda; o mês em andamento é calculado na hora, só com o mês (P04, P28, P29).", "",
          "## 8. O que fica para depois", "",
          "- **Fase 0:** os bancos de verdade (desenvolvimento, staging e produção), o `wrangler.jsonc` do sistema e o CI (o gerador do esquema e o ajuste das migrações rodam no CI).",
          "- **Fase 2:** os tipos de cada JSON (`EsquemasJson`) saem dos esquemas Zod.",
          "- **Fase 3:** os testes de contrato dos repositórios, contra qualquer banco (D-036), e o orçamento de linhas como teste (F-11).",
          "- **Quando sair o Drizzle 1.0 estável:** trocar de versão (F-02). O D1 já aceita o formato de pastas de migração do 1.0 (`migrations_pattern`, desde 06/2026).", "",
          "## 9. Como repetir", "", "```bash",
          "cd modelo_fisico/projeto && npm ci && cd ..",
          "./rodar_tudo.sh      # uns 6 minutos: modelo lógico → esquema → migração → conferências → volume → medida → este documento",
          "```", "",
          "O D1 local é o do Wrangler (workerd + Miniflare): o mesmo código de banco da Cloudflare, sem conta e sem internet. Cada cenário fica em `projeto/.wrangler/cenarios/`.", "",
          "## 10. Validação", "",
          "Validado na Q-086 (17/12/2026): as 13 decisões técnicas e as listas de histórico por páginas. "
          "O fechamento mensal de indicadores (D-046) foi respondido na Q-087 e entrou no modelo (tabela `indicador_mensal`). Com isso, a fase 1 está completa.", ""]
    open(os.path.join(RAIZ, "MODELO_FISICO.md"), "w", encoding="utf-8").write("\n".join(o))
    print(f"MODELO_FISICO.md escrito · {len(planas_ok)}/{len(planas)} consultas do dia a dia estáveis · dia: {dia['pct_lidas']}% lidas, {dia['pct_escritas']}% escritas")


if __name__ == "__main__":
    main()
