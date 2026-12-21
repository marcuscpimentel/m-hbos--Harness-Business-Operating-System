"""Gera o esquema completo (todas as tabelas, campos e relacionamentos) em SVG, com Graphviz.

Também confere se o esquema bate com o MODELO_CONCEITUAL.md: mesmas coisas e nenhum
relacionamento dos diagramas de bloco sem um campo correspondente aqui.

Uso: python3 build_esquema.py ../MODELO_CONCEITUAL.md esquema_completo.svg esquema.json
"""
import html
import json
import re
import subprocess
import sys
import unicodedata

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from modelo_dados import parse  # noqa: E402

md_path, svg_path, json_path = sys.argv[1:4]
md = open(md_path, encoding="utf-8").read()
ents, rels = parse()


def key(nome):
    s = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_").upper()


# 1. Mesmas coisas que as tabelas do documento
sec3 = md.split("## 3. Os blocos, coisa por coisa")[1].split("## 4.")[0]
md_ents = set(re.findall(r"^\| \*\*([^*]+)\*\* \|", sec3, re.M))
falta_aqui, falta_md = md_ents - set(ents), set(ents) - md_ents
if falta_aqui or falta_md:
    sys.exit(f"coisas diferentes do documento. Só no documento: {falta_aqui}. Só no esquema: {falta_md}")

# 2. Todo relacionamento dos diagramas de bloco tem campo (ou é muitos para muitos)
def key2(nome):
    return "_".join(w for w in key(nome).split("_") if w not in ("DE", "DA", "DO", "DOS", "DAS"))


by_key = {key2(n): n for n in ents}
ALIAS = {"MODELO_CONDICOES": "Modelo de condições comerciais",
         "VERSAO_MODELO_TAREFA": "Versão do Modelo de Tarefa", "VERSAO_MODELO_PROCESSO": "Versão do Modelo de Processo",
         "DEF_CAMPO_PERSONALIZADO": "Definição de campo personalizado", "FONTE_DADOS": "Fonte de dados",
         "GATILHO_EVENTO": "Gatilho por evento", "PONTO_ANCORAGEM": "Ponto de ancoragem",
         "PERGUNTA_ABERTA": "Pergunta em aberto", "ETAPA_FUNIL": "Etapa do funil", "AREA_INTERNA": "Área interna",
         "ABERTURA_PROPOSTA": "Abertura da proposta", "SESSAO_AGENTE": "Sessão do agente",
         "LIGACAO_PROCESSO": "Ligação entre processos"}
pairs = {frozenset((r["de"], r["para"])) for r in rels}
rel_re = re.compile(r'^\s*([A-Z_]+)\s+\S+\s+([A-Z_]+)\s*:\s*"([^"]*)"', re.M)
faltando = []
for b in re.findall(r"```mermaid\n(erDiagram.*?)```", md, re.S):
    for a, c, rot in rel_re.findall(b):
        na, nc = ALIAS.get(a) or by_key.get(a), ALIAS.get(c) or by_key.get(c)
        if not na or not nc:
            sys.exit(f"identificador desconhecido no documento: {a} ou {c}")
        if frozenset((na, nc)) not in pairs:
            faltando.append(f"{na} —{rot}— {nc}")
if faltando:
    sys.exit("relacionamentos do documento sem campo no esquema:\n  " + "\n  ".join(faltando))

# 3. Graphviz
ARROW = {"um": "teetee", "zero_ou_um": "teeodot", "varios": "crowodot"}


def esc(s):
    return html.escape(s, quote=True)


lines = ['digraph esquema {', 'graph [layout=fdp, start=7, K=1.1, sep="+14", splines=true, fontname="Helvetica", fontsize=20, pad=0.4, bgcolor="white"];',
         'node [shape=plain, fontname="Helvetica"];', 'edge [color="#8a877f", penwidth=1.1, dir=both, arrowsize=0.8];']
blocos = []
for n, e in ents.items():
    if e["bloco"] not in [b for b, _ in blocos]:
        blocos.append((e["bloco"], e["cor"]))
for i, (bloco, cor) in enumerate(blocos):
    lines.append(f'subgraph cluster_{i} {{ label=<<B>{esc(bloco)}</B>>; fontsize=46; fontcolor="{cor}"; color="{cor}"; style="rounded"; penwidth=1.5; margin=18;')
    for n, e in ents.items():
        if e["bloco"] != bloco:
            continue
        rows = [f'<TR><TD BGCOLOR="{cor}" PORT="h" COLSPAN="2" ALIGN="LEFT"><FONT COLOR="white" POINT-SIZE="15"><B>{esc(n)}</B></FONT></TD></TR>']
        for j, f in enumerate(e["campos"]):
            nome = f["campo"]
            dica = f["dica"]
            if f["alvo"]:
                nome_html = f'<FONT COLOR="#185FA5"><B>{esc(nome)}</B></FONT>'
                dica = ("→ " + f["alvo"] + (" (opcional)" if f["opcional"] else "")) + (f" · {dica}" if dica else "")
            else:
                nome_html = esc(nome)
            if len(dica) > 46:
                dica = dica[:45] + "…"
            dica_html = f'<FONT COLOR="#6b6862" POINT-SIZE="10">{esc(dica)}</FONT>' if dica else " "
            rows.append(f'<TR><TD ALIGN="LEFT">{nome_html}</TD><TD ALIGN="LEFT" PORT="f{j}">{dica_html}</TD></TR>')
        label = '<<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="0" CELLPADDING="4" COLOR="#b4b2a9" BGCOLOR="white">' + "".join(rows) + "</TABLE>>"
        lines.append(f'  {key(n)} [id="n_{key(n)}", label={label}, tooltip="{esc(n)}"];')
    lines.append("}")
for i, r in enumerate(rels):
    a, b = key(r["de"]), key(r["para"])
    if r.get("nn"):
        lines.append(f'{a}:h -> {b}:h [id="e_{i}__{a}__{b}", arrowtail=crowodot, arrowhead=crowodot, style=dashed, color="#b4b2a9", tooltip="{esc(r["de"])} {esc(r["rotulo"])} {esc(r["para"])} (muitos para muitos)"];')
        continue
    j = next(k for k, f in enumerate(ents[r["de"]]["campos"]) if f["campo"] == r["campo"])
    tail = ARROW["zero_ou_um"] if r["unico"] else ARROW["varios"]
    head = ARROW["zero_ou_um"] if r["opcional"] else ARROW["um"]
    tip = f'{r["de"]}.{r["campo"]} → {r["para"]}'
    lines.append(f'{a}:f{j}:e -> {b}:h [id="e_{i}__{a}__{b}", arrowtail={tail}, arrowhead={head}, tooltip="{esc(tip)}"];')
lines.append("}")
dot = "\n".join(lines)
open(svg_path.replace(".svg", ".dot"), "w", encoding="utf-8").write(dot)
res = subprocess.run(["fdp", "-Tsvg", "-o", svg_path], input=dot.encode(), capture_output=True)
if res.returncode:
    sys.exit(res.stderr.decode())
warn = res.stderr.decode().strip()
if warn:
    print("avisos do Graphviz:", warn[:800])

out = {"coisas": {n: {"key": key(n), **e} for n, e in ents.items()}, "relacoes": [dict(r, i=i) for i, r in enumerate(rels)]}
json.dump(out, open(json_path, "w", encoding="utf-8"), ensure_ascii=False)
n_campos = sum(len(e["campos"]) for e in ents.values())
print(f"{len(ents)} tabelas, {n_campos} campos, {len(rels)} relacionamentos ({sum(1 for r in rels if r.get('nn'))} muitos para muitos)")
