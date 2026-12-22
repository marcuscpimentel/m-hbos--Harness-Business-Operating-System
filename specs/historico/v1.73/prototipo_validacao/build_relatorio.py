"""Gera RELATORIO.md e validacao.html a partir das rodadas de teste.

Uso: python3 build_relatorio.py   (lê rodada1.json a rodada4.json e teste.db desta pasta)
"""
import html
import json
import os
import re
import sqlite3

AQUI = os.path.dirname(os.path.abspath(__file__))
r1 = json.load(open(os.path.join(AQUI, "rodada1.json"), encoding="utf-8"))
r2 = json.load(open(os.path.join(AQUI, "rodada2.json"), encoding="utf-8"))
r3 = json.load(open(os.path.join(AQUI, "rodada3.json"), encoding="utf-8"))
r4 = json.load(open(os.path.join(AQUI, "rodada4.json"), encoding="utf-8"))  # compatibilização, D-041
con = sqlite3.connect(os.path.join(AQUI, "teste.db"))

ACHADOS = [
    ("A-1", "Um contrato com dois projetos não dizia quanto da receita era de cada um; a margem por projeto saía errada", "P06", "O projeto aponta para o item do contrato que o originou (a margem saiu do sistema na D-041; a ligação continua)", "corrigido"),
    ("A-2", "Nada impedia o mesmo pagamento de aplicar o onboarding duas vezes", "R02", "O processo aplicado guarda o evento que o disparou, com chave única por gatilho e evento", "corrigido"),
    ("A-3", "O link da proposta para um lead era impossível, porque a credencial exigia uma conta", "R10", "A credencial pode não ter ator (link de proposta)", "corrigido"),
    ("A-4", "O tipo de prazo (rígido ou flexível) está dentro de um JSON, mas ordena a fila e os atrasos", "P02, P10, P13", "Virou coluna própria no modelo lógico (L-10)", "corrigido"),
    ("A-5", "Compromissos recorrentes não aparecem no \"hoje\" pelo SQL", "P01", "O banco guarda a regra; o núcleo calcula as datas (fase 3)", "para a fase 3"),
    ("A-6", "O ponto em uso não tinha nome; aparecia só \"pB\"", "P01, P03, P10", "O ponto guarda o nome copiado do molde", "corrigido"),
    ("A-7", "Parcelas existem na proposta e no contrato: qual gera os lançamentos?", "ao preencher", "A proposta guarda o que foi oferecido; o contrato, criado no aceite, tem as parcelas que valem (desde a D-041, não há lançamentos)", "regra registrada"),
    ("A-8", "Faltava a regra \"exatamente um\" (item de proposta ou contrato; tarefa de processo ou avulsa com dono…)", "R08, R09", "Restrição CHECK, adotada no modelo lógico (L-09)", "corrigido"),
    ("A-9", "Tarefa avulsa (follow-up) não tem regra de agendamento", "P10", "O tipo de prazo vem do dono: externo = rígido, interno = flexível", "regra registrada"),
    ("A-10", "\"Data ou gatilho\" da parcela era um campo só", "ao gerar o banco", "Dois campos: data e gatilho. Desde a D-041, a parcela tem só prazo; o gatilho está em aberto (Q-083)", "superado"),
    ("A-11", "A situação (lead, cliente…) não se aplica à empresa", "ao preencher", "Fica vazia no contato interno", "regra registrada"),
    ("B-1", "Rodada 3: um post de reserva pode ser do pacote, mas ainda não tem período", "ao preencher", "Fica sem período e sem relação com o pacote até ganhar uma data; aí entra no período (do pacote ou extra)", "regra registrada"),
    ("B-2", "Rodada 3: o que passa adiante no fechamento é um entregável novo ou o mesmo?", "ao preencher", "O mesmo entregável muda de período e guarda o ajuste que o trouxe; o histórico mostra a mudança", "regra registrada"),
    ("C-1", "Rodada 4: o teste R01 era barrado pela regra \"exatamente um\" e não chegava a testar a chave única", "R01", "O teste agora preenche o processo e esbarra na chave única, como deveria", "corrigido"),
    ("C-2", "Rodada 4: o financeiro saiu do modelo (D-041); só ficam as parcelas, com prazo e a marcação de paga", "P05 a P07, R07, R18", "Perguntas e regras do financeiro retiradas; novas P23 a P25 e R19", "corrigido"),
    ("C-4", "Rodada 4, etapa 2: o banco passou a ser gerado do modelo lógico, com tipos, obrigatoriedades e regras de verdade", "todas",
     "Os dados de teste foram completados (títulos, datas de liberação, motivos de dispensa); cada regra só conta se for barrada pelo motivo certo", "testado"),
    ("C-3", "Rodada 4, 17/12: respostas do usuário (D-042 validada, D-043)", "P22, P26, P27, R11", "O extra cobrado virou parcela ligada ao ajuste; medição de entrega para a Clínica X; um ponto com testes configurados, liberado pelo sistema", "testado"),
    ("C-5", "Rodada 4, 20/12: arquitetura do harness (D-048 a D-054), aprovada item a item", "P15, P16, P29, P30, P31, R21 a R23",
     "Ligações entre processos (uma do Modelo, uma por ajuste, uma por sugestão), o nível de cada processo, o preparo dos pontos, ferramenta, modelo e consumo das execuções, "
     "uma tarefa que falhou e voltou para a fila em modo IA, e os avisos novos do canal. P15, P16 e P29 mudaram porque os dados de teste ganharam essas coisas", "testado"),
]
RETIRADAS = [
    ("P05", "Quanto entra e quanto sai em janeiro?", "Fluxo de caixa e contas saíram do sistema (D-041). O que sobra está na P23."),
    ("P06", "Qual a margem do projeto Identidade visual da Clínica X?", "Custos e margem saíram do sistema (D-041)."),
    ("P07", "Quanto investi em parcerias?", "Custos saíram do sistema (D-041)."),
    ("R07", "A mensalidade de um mês nunca é lançada duas vezes", "Não há mais lançamentos nem geração automática: as mensalidades são parcelas cadastradas à mão (Q-078)."),
    ("R18", "Todo extra cobrado no fechamento virou um lançamento", "Não há mais lançamentos. Desde a D-043, o extra cobrado vira uma parcela que você adiciona (ver P22)."),
]
NOVAS4 = {"P23", "P24", "P25", "P26", "P27", "P30", "P31"}
REFEITAS4 = {"P14", "P22"}
GRUPOS = [
    ("Contatos e marcas", ["contato", "marca"]), ("Comercial", ["oportunidade", "proposta", "item_comercial", "parcela", "abertura_proposta"]),
    ("Contratos e pagamentos", ["contrato", "previsao_entregaveis", "medicao", "ajuste_medicao"]),
    ("Projetos e entregáveis", ["projeto", "entregavel", "tipo_entregavel", "link", "nota"]),
    ("Biblioteca", ["modelo_processo", "modelo_tarefa", "versao_modelo_tarefa"]), ("Execução", ["processo_aplicado", "tarefa", "ponto_ancoragem", "item_validacao", "execucao", "resultado_teste", "sessao_agente", "ligacao_processo"]),
    ("Agenda", ["rotina", "ocorrencia", "compromisso"]), ("Social media", ["publicacao", "tipo_conteudo", "regra_alternancia"]),
    ("Reuniões e sugestões", ["reuniao", "decisao", "pergunta_aberta", "sugestao", "item_sugestao"]), ("Fundação", ["evento_historico", "evento_sistema", "notificacao", "configuracao"]),
]
NOMES = {"contato": "contatos", "marca": "marcas", "oportunidade": "oportunidades", "proposta": "propostas", "item_comercial": "itens comerciais", "parcela": "parcelas",
         "abertura_proposta": "aberturas de proposta", "contrato": "contratos",
         "medicao": "medições", "previsao_entregaveis": "previsões de entregáveis", "ajuste_medicao": "ajustes de medição", "projeto": "projetos", "entregavel": "entregáveis",
         "tipo_entregavel": "tipos de entregável", "link": "links", "nota": "notas", "modelo_processo": "modelos de processo",
         "modelo_tarefa": "modelos de tarefa", "versao_modelo_tarefa": "versões de modelo de tarefa", "processo_aplicado": "processos aplicados", "tarefa": "tarefas",
         "ponto_ancoragem": "pontos de ancoragem", "item_validacao": "itens de validação", "execucao": "execuções", "resultado_teste": "resultados de teste", "sessao_agente": "sessões do agente", "ligacao_processo": "ligações entre processos",
         "rotina": "rotinas", "ocorrencia": "ocorrências", "compromisso": "compromissos", "publicacao": "complementos de publicação", "tipo_conteudo": "tipos de conteúdo",
         "regra_alternancia": "regras de alternância", "reuniao": "reuniões", "decisao": "decisões", "pergunta_aberta": "perguntas em aberto", "sugestao": "sugestões",
         "item_sugestao": "itens de sugestão", "evento_historico": "eventos de histórico", "evento_sistema": "eventos do sistema", "notificacao": "notificações",
         "configuracao": "configurações"}
contagem = {t: con.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for _, ts in GRUPOS for t in ts}
total = sum(con.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'"))
ok1 = sum(q["ok"] for q in r1["perguntas"]) + sum(r["ok"] for r in r1["regras"])
ok2 = sum(q["ok"] for q in r2["perguntas"]) + sum(r["ok"] for r in r2["regras"])
n = len(r2["perguntas"]) + len(r2["regras"])
ok3 = sum(q["ok"] for q in r3["perguntas"]) + sum(r["ok"] for r in r3["regras"])
n3 = len(r3["perguntas"]) + len(r3["regras"])
ok4 = sum(q["ok"] for q in r4["perguntas"]) + sum(r["ok"] for r in r4["regras"])
n4 = len(r4["perguntas"]) + len(r4["regras"])
g3 = {r["id"]: r for r in r3["regras"]}
g2 = {r["id"]: r for r in r2["regras"]}
REFEITAS = {"P08", "P09", "P14"}
p1 = {q["id"]: q for q in r1["perguntas"]}
g1 = {r["id"]: r for r in r1["regras"]}


def fmt(v):
    if v is None:
        return "—"
    if isinstance(v, float):
        if v == int(v):
            return f"{int(v):,}".replace(",", ".")
        return f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return str(v)


# ---------------- RELATORIO.md ----------------
md = [f"""# Relatório de validação do modelo conceitual — banco de teste

**Data:** 08/12/2026, atualizado em 17/12/2026 e em 20/12/2026 (rodada 4) · **Hoje no teste:** quarta-feira, 20/01/2027, 10h30 · **Dados:** fictícios

## Resultado

| | Verificações que passaram |
|---|---|
| Rodada 1 (modelo como estava) | **{ok1} de {n}** |
| Rodada 2 (depois das correções) | **{ok2} de {n}** |
| Rodada 3 (com a D-038: entregáveis, pacote, fechamento, reserva) | **{ok3} de {n3}** |
| Rodada 4 (compatibilização e respostas de 17/12: só parcelas, medição de entrega, testes nos pontos; em 20/12, a arquitetura do harness) | **{ok4} de {n4}** |

O banco de teste é gerado do **modelo lógico** (`modelo_logico/esquema_sqlite.sql`, etapa 2; até a rodada 3, do esquema conceitual), com {total} registros de dezembro de 2026 e janeiro de 2027. Na rodada 4 foram feitas {len(r4['perguntas'])} perguntas do dia a dia e testadas {len(r4['regras'])} regras, tentando quebrar cada uma de verdade. As respostas abaixo são as da rodada 4.

## Achados e o que foi feito

| # | Achado | Onde apareceu | O que foi feito | Situação |
|---|---|---|---|---|
"""]
md += [f"| {a} | {d} | {o} | {f} | {s} |\n" for a, d, o, f, s in ACHADOS]
md.append("\n## As perguntas\n")
for q in r4["perguntas"]:
    antes = p1.get(q["id"])
    md.append(f"\n### {q['id']} — {q['pergunta']}\n\n")
    if q["id"] in NOVAS4:
        md.append("**Nova na rodada 4 (" + ("D-048 a D-054, 20/12" if q["id"] in ("P30", "P31") else "D-041 a D-043") + ").**\n\n")
    elif q["id"] in REFEITAS4:
        md.append("**Refeita na rodada 4** para as parcelas (D-041).\n\n")
    elif antes is None:
        md.append("**Nova na rodada 3 (D-038).**\n\n")
    elif not antes["ok"]:
        md.append("**Corrigida na rodada 2.** Na rodada 1: " + (antes["nota"] or "; ".join(antes["falhas"])) + "\n\n")
    elif q["id"] in REFEITAS:
        md.append("**Refeita na rodada 3** para o entregável.\n\n")
    md.append("| " + " | ".join(q["colunas"]) + " |\n|" + "---|" * len(q["colunas"]) + "\n")
    for linha in q["linhas"][:15]:
        md.append("| " + " | ".join(fmt(v).replace("|", "/") for v in linha) + " |\n")
    if len(q["linhas"]) > 15:
        md.append(f"\n*(mais {len(q['linhas']) - 15} linhas)*\n")
    md.append(f"\n{q['nota']}\n\nTabelas usadas: {', '.join(q['tabelas'])}.\n")
md.append("\n## Retiradas na rodada 4 (D-041)\n\n| # | Pergunta ou regra | Por quê |\n|---|---|---|\n")
md += [f"| {i} | {t} | {m} |\n" for i, t, m in RETIRADAS]
md.append("\n## As regras\n\n| # | Regra | Como testei | Rodada 1 | Rodada 2 | Rodada 3 | Rodada 4 | Quem garante |\n|---|---|---|---|---|---|---|---|\n")
sim = lambda d, k: "—" if k not in d else ("✅" if d[k]["ok"] else "❌")
for r in r4["regras"]:
    md.append(f"| {r['id']} | {r['regra']} | {r['como']} | {sim(g1, r['id'])} | {sim(g2, r['id'])} | {sim(g3, r['id'])} | {'✅' if r['ok'] else '❌'} | {r['quem_garante']} |\n")
_med = os.path.join(AQUI, "..", "modelo_fisico", "medicao.json")
MED = json.load(open(_med, encoding="utf-8")) if os.path.exists(_med) else None
_bd1 = os.path.join(AQUI, "..", "modelo_fisico", "resultado_d1_base.json")
D1 = json.load(open(_bd1, encoding="utf-8")) if os.path.exists(_bd1) else {"ok": "?", "n": "?"}
if MED:
    _d = MED["dia"]
    md.append(f"""
## Etapa 3: no D1, com três anos de histórico

As mesmas perguntas e regras rodaram no D1 local (o mesmo motor da Cloudflare), num banco criado pelas migrações do modelo físico: {D1['ok']} de {D1['n']}, com as mesmas respostas.
Com {f"{MED['volume']['total']:,}".replace(",", ".")} registros fictícios (três anos), as consultas do dia a dia leem o mesmo número de linhas que com um mês, e um dia de uso estimado gasta
{str(_d['pct_lidas']).replace('.', ',')}% das linhas lidas e {str(_d['pct_escritas']).replace('.', ',')}% das escritas do plano gratuito. Detalhes em `MODELO_FISICO.md`.
""")
md.append("""
## Como repetir

```bash
cd prototipo_validacao
python3 gerar_banco.py                 # schema.sql a partir do modelo lógico
python3 dados_janeiro_2027.py          # teste.db com o mês de teste
python3 perguntas.py teste.db rodada4.json
python3 build_relatorio.py             # este relatório e validacao.html
```

O banco de teste é descartável: não é o modelo físico (etapa 3).
""")
open(os.path.join(AQUI, "RELATORIO.md"), "w", encoding="utf-8").write("".join(md))

# ---------------- validacao.html ----------------
E = lambda s: html.escape(str(s))
B = lambda s: re.sub(r"`([^`]+)`", r"<code>\1</code>", re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", E(s or "")))

cards = []
for q in r4["perguntas"]:
    antes = p1.get(q["id"])
    tag = ('<span class="tag new">nova na rodada 4</span>' if q["id"] in NOVAS4 else
           '<span class="tag new">refeita para as parcelas</span>' if q["id"] in REFEITAS4 else
           '<span class="tag new">nova na rodada 3</span>' if antes is None else
           '<span class="tag fix">corrigida na rodada 2</span>' if not antes["ok"] else
           '<span class="tag new">refeita para o entregável</span>' if q["id"] in REFEITAS else '<span class="tag ok">funciona</span>')
    rows = "".join("<tr>" + "".join(f"<td data-l=\"{E(c)}\">{E(fmt(v))}</td>" for c, v in zip(q["colunas"], l)) + "</tr>" for l in q["linhas"][:15])
    mais = f'<p class="mut">mais {len(q["linhas"]) - 15} linhas</p>' if len(q["linhas"]) > 15 else ""
    antes_html = f'<p class="antes"><b>Na rodada 1:</b> {B(antes["nota"] or "; ".join(antes["falhas"]))}</p>' if antes is not None and not antes["ok"] else ""
    cards.append(f"""<article class="q" id="{q['id']}"><header><span class="qid">{q['id']}</span><h3>{E(q['pergunta'])}</h3>{tag}</header>
{antes_html}<div class="scroll"><table class="stack"><thead><tr>{''.join(f'<th>{E(c)}</th>' for c in q['colunas'])}</tr></thead><tbody>{rows}</tbody></table></div>{mais}
<p>{B(q['nota'])}</p><p class="mut">Tabelas usadas: {E(', '.join(q['tabelas']))}</p>
<details><summary>Ver a consulta</summary><pre><code>{E(q['sql'])}</code></pre></details></article>""")
sim = lambda d, k: "—" if k not in d else ("✅" if d[k]["ok"] else "❌")
regras = "".join(f"""<tr><td>{r['id']}</td><td>{E(r['regra'])}</td><td>{E(r['como'])}</td><td class="c">{sim(g1, r['id'])}</td><td class="c">{sim(g2, r['id'])}</td><td class="c">{sim(g3, r['id'])}</td><td class="c">{'✅' if r['ok'] else '❌'}</td><td>{E(r['quem_garante'])}</td><td class="mut">{B(g1[r['id']]['nota'] if r['id'] in g1 and not g1[r['id']]['ok'] else r['nota'])}</td></tr>""" for r in r4["regras"])
retiradas = "".join(f"<tr><td>{i}</td><td>{E(t)}</td><td>{E(m)}</td></tr>" for i, t, m in RETIRADAS)
achados = "".join(f"<tr><td>{a}</td><td>{E(d)}</td><td>{E(o)}</td><td>{E(f)}</td><td><span class=\"st {('ok' if s in ('corrigido', 'testado', 'superado') else 'n')}\">{E(s)}</span></td></tr>" for a, d, o, f, s in ACHADOS)
grupos = "".join(f"<div class=\"g\"><h4>{E(g)}</h4><ul>" + "".join(f"<li><b>{contagem[t]}</b> {E(NOMES[t])}</li>" for t in ts) + "</ul></div>" for g, ts in GRUPOS)
nav = " ".join(f'<a href="#{q["id"]}">{q["id"]}</a>' for q in r4["perguntas"])

etapa3 = ""
if MED:
    _d = MED["dia"]
    _n = lambda x: f"{x:,}".replace(",", ".")  # noqa: E731
    _cresce = {"P14": "mostra o histórico: na tela, por páginas",
               "P18": "análise rara: lê o histórico do modelo", "P27": "mostra o histórico: na tela, por páginas"}
    _linhas = "".join(
        f"<tr><td>{E(x['id'])} · {E(x['pergunta'])}</td><td class='c'>{_n(x['lidas_base'])}</td><td class='c'><b>{_n(x['lidas_volume'])}</b></td>"
        f"<td class='c'>{_n(x['vezes_por_dia'])}</td><td class='c'>{_n(x['lidas_por_dia'])}</td>"
        f"<td>{'<span class=\"st\" style=\"white-space:normal\">' + _cresce[x['id']] + '</span>' if x['id'] in _cresce else '<span class=\"st ok\">não cresce</span>'}</td></tr>"
        for x in MED["perguntas"])
    etapa3 = f"""<h2>Etapa 3: no D1, com três anos de histórico</h2>
<p>As mesmas perguntas e regras rodaram no <b>D1 local</b> (o mesmo motor da Cloudflare), num banco criado pelas migrações do modelo físico: <b>{D1['ok']} de {D1['n']}</b>, com as mesmas respostas. Depois, o banco ganhou três anos de histórico fictício ({_n(MED['volume']['total'])} registros), e cada pergunta foi medida em <b>linhas lidas</b>, que é o que o D1 conta e cobra.</p>
<div class="score"><div class="r2"><span class="mut">Linhas lidas num dia de uso</span><b>{str(_d['pct_lidas']).replace('.', ',')}%</b><span class="mut">do plano gratuito ({_n(_d['linhas_lidas'])} de {_n(_d['limite_lidas'])})</span></div>
<div class="r2"><span class="mut">Linhas escritas num dia de uso</span><b>{str(_d['pct_escritas']).replace('.', ',')}%</b><span class="mut">do plano gratuito ({_n(_d['linhas_escritas'])} de {_n(_d['limite_escritas'])})</span></div>
<div class="r1"><span class="mut">Primeira medida, antes de reescrever 9 perguntas</span><b>15,8%</b><span class="mut">das linhas lidas do gratuito</span></div></div>
<div class="scroll"><table class="stack"><thead><tr><th>Pergunta</th><th>Linhas lidas com 1 mês</th><th>Com 3 anos</th><th>Vezes por dia</th><th>Linhas por dia</th><th>Com o histórico</th></tr></thead><tbody>{_linhas}</tbody></table></div>
<p class="mut">"Vezes por dia" é uma estimativa de uso (o canal do Claude consulta a cada 30 s). Com 3 anos, vale a pior medida entre sem e com as estatísticas do planejador. Detalhes, regras e decisões no MODELO_FISICO.md (D-045, em proposta).</p>"""

page = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Validação do modelo — mHBOS</title>
<meta name="claude:search" content="Relatório de validação de um modelo de dados: um banco de teste preenchido com um mês fictício de uma empresa responde a perguntas do dia a dia e é testado em regras. Mostra cada pergunta com a resposta em tabela, a consulta SQL, as regras com o resultado de duas rodadas e os achados corrigidos. Parecido com um relatório de testes de aceitação.">
<style>
/* VOICE: relatório de engenharia, calmo e preciso. IDEA: um caderno de testes de aceitação. PICTURE: o placar das duas rodadas, grande.
   COLOUR: tinta grafite sobre papel claro, verde-petróleo para o que passou, âmbar para o que foi corrigido. TYPE: Inter. LAYOUT: coluna única, tabelas largas. */
:root{{color-scheme:light dark;--bg:light-dark(#fbfaf7,#171615);--ink:light-dark(#1d1c1a,#ecebe6);--mut:light-dark(#66635d,#a19e97);--line:light-dark(#e3e0d8,#34322e);
--card:light-dark(#fff,#211f1d);--ok:light-dark(#0f6e56,#5dcaa5);--okbg:light-dark(#e1f5ee,#0f2e26);--fix:light-dark(#854f0b,#fac775);--fixbg:light-dark(#faeeda,#3a2a10);--chip:light-dark(#f1efe8,#2b2926)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip}}
main{{max-width:1100px;margin:0 auto;padding:clamp(24px,4vw,48px) max(4vw,16px) 64px}}
h1{{font-size:clamp(28px,4vw,40px);line-height:1.08;margin:0 0 8px;text-wrap:balance}}h2{{font-size:22px;margin:44px 0 12px}}h3{{font-size:17px;margin:0}}
.mut{{color:var(--mut);font-size:14px}}code{{overflow-wrap:anywhere;font-size:.9em}}pre{{background:var(--chip);padding:12px;border-radius:8px;overflow-x:auto;font-size:13px}}
.score{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px;margin:24px 0}}
.score div{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px}}.score b{{display:block;font-size:clamp(34px,5vw,52px);line-height:1}}
.score .r2 b{{color:var(--ok)}}.score .r1 b{{color:var(--fix)}}
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}}.g{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}}
.g h4{{margin:0 0 6px;font-size:14px}}.g ul{{margin:0;padding-left:16px;font-size:14px}}
.scroll{{overflow-x:auto}}.nav{{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}}.nav a{{background:var(--chip);border-radius:6px;padding:4px 8px;font-size:13px;color:var(--ink);text-decoration:none}}
table{{border-collapse:collapse;width:100%;font-size:14px;margin:10px 0}}th,td{{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}}th{{background:var(--chip);font-weight:600}}td.c{{text-align:center}}
.q{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:14px 0}}.q header{{display:flex;flex-wrap:wrap;align-items:center;gap:10px}}
.qid{{font-weight:700;color:var(--mut)}}.tag{{font-size:12px;border-radius:999px;padding:2px 10px;font-weight:600}}.tag.ok{{background:var(--okbg);color:var(--ok)}}.tag.fix{{background:var(--fixbg);color:var(--fix)}}.tag.new{{background:var(--chip);color:var(--ink)}}
.antes{{background:var(--fixbg);color:var(--fix);border-radius:8px;padding:8px 12px;font-size:14px}}
.st{{font-size:12px;border-radius:6px;padding:2px 8px;white-space:nowrap;background:var(--chip)}}.st.ok{{background:var(--okbg);color:var(--ok)}}
details summary{{cursor:pointer;color:var(--mut);font-size:14px;min-height:32px}}
@media(max-width:600px){{table{{font-size:13px}}.stack thead{{display:none}}.stack tr{{display:grid;padding-block:8px}}.stack td{{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}}.stack td::before{{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;color:var(--mut)}}}}
</style></head><body><main>
<h1>Validação do modelo: um mês da empresa num banco de teste</h1>
<p class="mut">mHBOS · fase 1 · 08/12/2026, atualizado em 17/12/2026 (etapa 3: medida no D1) · hoje no teste: quarta, 20/01/2027, 10h30 · dados fictícios</p>
<div class="score"><div class="r1"><span class="mut">Rodada 1, modelo como estava</span><b>{ok1} de {n}</b></div>
<div class="r2"><span class="mut">Rodada 2, depois das correções</span><b>{ok2} de {n}</b></div>
<div class="r2"><span class="mut">Rodada 3, com os entregáveis (D-038)</span><b>{ok3} de {n3}</b></div>
<div class="r2"><span class="mut">Rodada 4, compatibilização e respostas de 17/12</span><b>{ok4} de {n4}</b></div></div>
<p>O banco é gerado do modelo lógico (etapa 2; até a rodada 3, do esquema conceitual) e preenchido com dezembro de 2026 e janeiro de 2027 da empresa ({total} registros). Na rodada 1, o que falhou virou correção no modelo; na rodada 2, tudo passou. A rodada 3 refez o teste depois da D-038 (entregáveis, pacote, fechamento do mês, extras e reserva). A rodada 4, de 16 e 17/12/2026, tirou o financeiro completo (D-041), ficando só as parcelas, e aplicou as respostas de 17/12: o extra cobrado vira parcela, a medição de entrega e os testes nos pontos (D-042 e D-043). Em 20/12, ganhou a arquitetura do harness (D-048 a D-054): ligações entre processos, preparo dos pontos, contexto, modelo e tentativas por tarefa. São {len(r4['perguntas'])} perguntas e {len(r4['regras'])} regras.</p>
<h2>O que tem no mês de teste</h2><div class="grid">{grupos}</div>
<p class="mut">Inclui: a empresa com rotinas de posts, prospecção, fechamento e mensagens, e dois posts atemporais na reserva; leads em vários pontos do funil; dois parceiros com projetos sem custo (um pausado); a Clínica X com identidade e site; a Clínica Y com um pacote mensal de 6 imagens, 4 carrosséis e 2 vídeos, dezembro já fechado (uma imagem passada para janeiro e um vídeo extra cobrado), um extra de cortesia em janeiro e um post de reserva; o Claude trabalhando na fila (com uma falha e uma reserva vencida); uma reunião com sugestão; as parcelas dos contratos (mensalidades cadastradas à mão, uma vencida, um extra cobrado, uma parcela que espera a medição de entrega e um contrato perto do fim); um ponto com testes automáticos.</p>
<h2>Achados e o que foi feito</h2><div class="scroll"><table class="stack"><thead><tr><th>#</th><th>Achado</th><th>Onde apareceu</th><th>O que foi feito</th><th>Situação</th></tr></thead><tbody>{achados}</tbody></table></div>
<h2>As {len(r4['perguntas'])} perguntas</h2><p class="mut">As respostas são as da rodada 4, saídas do banco de teste. "Hoje" no teste é 20/01/2027, 10h30.</p><div class="nav">{nav}</div>
{''.join(cards)}
<h2>Retiradas na rodada 4 (D-041)</h2><div class="scroll"><table class="stack"><thead><tr><th>#</th><th>Pergunta ou regra</th><th>Por quê</th></tr></thead><tbody>{retiradas}</tbody></table></div>
<h2>As {len(r4['regras'])} regras</h2><p class="mut">Cada regra foi testada tentando quebrá-la de verdade (a tentativa é desfeita em seguida).</p>
<div class="scroll"><table class="stack"><thead><tr><th>#</th><th>Regra</th><th>Como testei</th><th>Rodada 1</th><th>Rodada 2</th><th>Rodada 3</th><th>Rodada 4</th><th>Quem garante</th><th>Observação</th></tr></thead><tbody>{regras}</tbody></table></div>
<h2>Depois da etapa 2</h2>
<ul><li>A regra "exatamente um" virou restrição da própria tabela (A-8, L-09), e âncora e tipo de prazo viraram colunas (A-4, L-10): feito no modelo lógico.</li>
<li>As {len(r4['perguntas'])} perguntas são a lista de consultas-chave do modelo lógico (§7), com os índices de cada uma.</li>
<li>A medida real das consultas no D1 foi feita na etapa 3 (abaixo). Fica para a fase 3: a recorrência de compromissos calculada no núcleo (A-5).</li></ul>
{etapa3}
</main><script>new MutationObserver(()=>{{for(const c of document.querySelectorAll('.stack td:not([data-l])')){{let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}}}).observe(document,{{childList:true,subtree:true}})</script></body></html>
"""
open(os.path.join(AQUI, "validacao.html"), "w", encoding="utf-8").write(page)
print(f"rodada 1: {ok1}/{n} · rodada 2: {ok2}/{n} · rodada 3: {ok3}/{n3} · rodada 4: {ok4}/{n4} · {total} registros")
