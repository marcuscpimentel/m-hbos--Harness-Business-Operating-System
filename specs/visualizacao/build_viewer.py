"""Gera a página de visualização do modelo conceitual a partir do MODELO_CONCEITUAL.md.

Fonte única: o markdown. A página tem um explorador (coisa por coisa, com dados e ligações)
e o documento completo renderizado, com os diagramas Mermaid.
"""
import json
import re
import sys

src, out = sys.argv[1], sys.argv[2]
md = open(src, encoding="utf-8").read()

IDS = {
    "ATOR": "Ator", "CREDENCIAL_ACESSO": "Credencial de acesso", "EVENTO_HISTORICO": "Evento de histórico",
    "EVENTO_SISTEMA": "Evento do sistema", "CONFIGURACAO": "Configuração",
    "DEF_CAMPO_PERSONALIZADO": "Definição de campo personalizado", "SUGESTAO": "Sugestão",
    "ITEM_SUGESTAO": "Item da sugestão", "REGRA_LEMBRETE": "Regra de lembrete", "NOTIFICACAO": "Notificação", "INDICADOR_MENSAL": "Indicador do mês",
    "CONTATO": "Contato", "MARCA": "Marca", "SERVICO": "Serviço", "FUNIL": "Funil", "ETAPA_FUNIL": "Etapa do funil",
    "OPORTUNIDADE": "Oportunidade", "PROPOSTA": "Proposta", "ITEM_COMERCIAL": "Item comercial", "PARCELA": "Parcela",
    "ABERTURA_PROPOSTA": "Abertura da proposta", "MODELO_CONDICOES": "Modelo de condições comerciais",
    "MODELO_PAGINA": "Modelo de página", "FORMULARIO": "Formulário", "RESPOSTA_FORMULARIO": "Resposta de formulário",
    "CONTRATO": "Contrato",
    "PREVISAO_ENTREGAVEIS": "Previsão de entregáveis",
    "MEDICAO": "Medição", "AJUSTE_MEDICAO": "Ajuste da medição", "TIPO_ENTREGAVEL": "Tipo de entregável", "ENTREGAVEL": "Entregável", "ENTREGAVEL_PACOTE": "Entregável do pacote", "MODELO_ESTRUTURA_PASTAS": "Modelo de estrutura de pastas", "PROJETO": "Projeto",
    "LINK": "Link", "NOTA": "Nota", "MODELO_TAREFA": "Modelo de Tarefa",
    "VERSAO_MODELO_TAREFA": "Versão do Modelo de Tarefa", "MODELO_PROCESSO": "Modelo de Processo",
    "VERSAO_MODELO_PROCESSO": "Versão do Modelo de Processo", "SKILL": "Skill", "FERRAMENTA": "Ferramenta",
    "FONTE_DADOS": "Fonte de dados", "AREA_INTERNA": "Área interna", "GATILHO_EVENTO": "Gatilho por evento",
    "PROCESSO_APLICADO": "Processo aplicado", "AJUSTE": "Ajuste", "TAREFA": "Tarefa",
    "PONTO_ANCORAGEM": "Ponto de ancoragem", "ITEM_VALIDACAO": "Item de validação",
    "EXECUCAO": "Execução", "RESULTADO_TESTE": "Resultado de teste", "SESSAO_AGENTE": "Sessão do agente", "LIGACAO_PROCESSO": "Ligação entre processos", "ROTINA": "Rotina",
    "OCORRENCIA": "Ocorrência", "COMPROMISSO": "Compromisso", "TIPO_CONTEUDO": "Tipo de conteúdo", "PILAR": "Pilar",
    "REGRA_ALTERNANCIA": "Regra de alternância", "PUBLICACAO": "Publicação", "REUNIAO": "Reunião",
    "DECISAO": "Decisão", "PERGUNTA_ABERTA": "Pergunta em aberto", "COMENTARIO": "Comentário",
}

# Blocos e coisas, a partir das tabelas da seção 3
blocks = []
sec3 = md.split("## 3. Os blocos, coisa por coisa")[1].split("## 4.")[0]
for part in re.split(r"^### ", sec3, flags=re.M)[1:]:
    title = part.splitlines()[0].strip()
    title = re.sub(r"^\d+\.\d+\s+", "", title)
    ents = []
    for line in part.splitlines():
        m = re.match(r"^\| \*\*([^*]+)\*\* \| (.*?) \| (.*?) \| (.*?) \|\s*$", line)
        if m:
            ents.append({"nome": m.group(1), "oque": m.group(2), "dados": m.group(3), "origem": m.group(4)})
    if ents:
        blocks.append({"titulo": title, "coisas": ents})

known = {e["nome"] for b in blocks for e in b["coisas"]}

# Ligações, a partir dos diagramas de cada bloco
LEFT = {"||": "um", "|o": "zero ou um", "}o": "zero ou vários", "}|": "um ou vários"}
RIGHT = {"||": "um", "o|": "zero ou um", "o{": "zero ou vários", "|{": "um ou vários"}
rel = re.compile(r'^\s*([A-Z_]+)\s+(\|\||\|o|\}o|\}\|)(--|\.\.)(\|\||o\||o\{|\|\{)\s+([A-Z_]+)\s*:\s*"([^"]*)"', re.M)
links = []
seen = set()
missing = set()
for b in re.findall(r"```mermaid\n(erDiagram.*?)```", md, re.S):
    for m in rel.finditer(b):
        a, la, _, rb, bb, label = m.groups()
        for x in (a, bb):
            if x not in IDS:
                missing.add(x)
        key = (a, bb, la, rb)
        if key in seen:
            continue
        seen.add(key)
        links.append({"de": IDS.get(a, a), "para": IDS.get(bb, bb), "rotulo": label,
                      "card_de": LEFT[la], "card_para": RIGHT[rb]})
if missing:
    sys.exit(f"identificadores sem nome: {missing}")
unknown = {n for l in links for n in (l["de"], l["para"])} - known
if unknown:
    sys.exit(f"ligações para coisas sem tabela: {unknown}")

import os
base = os.path.dirname(os.path.abspath(out))
svg = open(os.path.join(base, "esquema_completo.svg"), encoding="utf-8").read()
svg = svg[svg.index("<svg"):]
svg = re.sub(r'<svg width="[^"]*" height="[^"]*"', '<svg id="esq" preserveAspectRatio="xMidYMid meet"', svg, count=1)
esquema = json.load(open(os.path.join(base, "esquema.json"), encoding="utf-8"))
data = {"blocos": blocks, "ligacoes": links, "esquema": esquema}
print(f"{sum(len(b['coisas']) for b in blocks)} coisas, {len(blocks)} blocos, {len(links)} ligações")

def js(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")

html = r"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Modelo conceitual — mHBOS</title>
<meta name="claude:search" content="Explorador do modelo conceitual de dados de um sistema de gestão de empresa: cada entidade com seus dados principais, origem e ligações clicáveis, agrupadas por bloco. Inclui uma aba com as decisões pendentes e o documento completo com diagramas entidade-relacionamento em Mermaid. Funciona como um dicionário navegável, parecido com um wiki de modelagem.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fbfaf7,#1c1b19);--fg:light-dark(#1f1e1c,#ecebe6);--mut:light-dark(#6b6862,#a3a09a);--line:light-dark(#e4e1d9,#34322e);--card:light-dark(#ffffff,#252421);--acc:light-dark(#0f6e56,#5dcaa5);--acc-bg:light-dark(#e1f5ee,#0f2e26);--warn:light-dark(#854f0b,#fac775);--warn-bg:light-dark(#faeeda,#3a2a10);--chip:light-dark(#f1efe8,#2e2c29)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{padding:28px 32px 8px;max-width:1240px;margin:0 auto}
h1{font-size:24px;font-weight:600;margin:0 0 4px}
.sub{color:var(--mut);margin:0}
.stats{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}
.stat{background:var(--chip);border-radius:999px;padding:3px 12px;font-size:13px}
nav.tabs{max-width:1240px;margin:18px auto 0;padding:0 32px;display:flex;gap:4px;border-bottom:1px solid var(--line)}
nav.tabs button{background:none;border:0;border-bottom:2px solid transparent;padding:10px 14px;font:inherit;color:var(--mut);cursor:pointer}
nav.tabs button.on{color:var(--fg);border-color:var(--acc);font-weight:600}
main{max-width:1240px;margin:0 auto;padding:22px 32px 60px}
.pane{display:none}.pane.on{display:block}
.exp{display:grid;grid-template-columns:minmax(260px,360px) 1fr;gap:24px;align-items:start}
@media (max-width:860px){.exp{grid-template-columns:1fr}}
.side{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;padding-right:6px}
.search{width:100%;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font:inherit;margin-bottom:10px}
.blk{margin:0 0 14px}
.blk h3{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:0 0 6px;font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:3px 10px;font-size:13px;cursor:pointer;color:var(--fg)}
.chip:hover{border-color:var(--acc)}
.chip.on{background:var(--acc-bg);border-color:var(--acc);color:var(--acc);font-weight:600}
.chip.rel{background:var(--chip)}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:22px 24px}
.card h2{margin:0;font-size:22px;font-weight:600}
.card .bl{color:var(--mut);font-size:13px;margin:2px 0 14px}
.card h4{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:18px 0 6px}
.card ul{margin:0;padding-left:18px}
.card li{margin:2px 0}
.rels{list-style:none;padding:0!important}
.rels li{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px dashed var(--line)}
.rels .lab{color:var(--mut)}
.card-n{font-size:12px;color:var(--mut)}
.hint{color:var(--mut);font-size:14px}
.warn{background:var(--warn-bg);color:var(--warn);border-radius:8px;padding:8px 12px;font-size:14px;margin-top:12px}
.doc{max-width:980px}
.doc h1{font-size:24px}.doc h2{font-size:20px;margin-top:36px;border-top:1px solid var(--line);padding-top:20px}.doc h3{font-size:17px;margin-top:28px}
.doc table{border-collapse:collapse;width:100%;margin:12px 0;font-size:14px;display:block;overflow-x:auto}
.doc th,.doc td{border:1px solid var(--line);padding:6px 9px;vertical-align:top;text-align:left}
.doc th{background:var(--chip)}
.doc code{background:var(--chip);padding:1px 5px;border-radius:4px;font-size:.9em}
.doc pre{background:var(--chip);padding:12px;border-radius:8px;overflow:auto}
.mermaid{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px;margin:14px 0;overflow:auto}
.mermaid svg{height:auto}
.mermaid.big svg{max-width:none!important}
.mermaid{cursor:zoom-in}.mermaid.big{cursor:zoom-out}
.dec{display:grid;gap:12px}
.dec .card h2{font-size:18px;margin-bottom:6px}
.decbody p{margin:8px 0}.decbody ul{margin:4px 0 8px}
.esqbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.esqbar .search{flex:1 1 260px;margin:0}
.btn{min-width:44px;height:40px;padding:0 14px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font:inherit;cursor:pointer}
.btn:hover{border-color:var(--acc)}.btn:focus-visible,.search:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.legend{display:flex;flex-wrap:wrap;gap:16px;font-size:13px;color:var(--mut);margin:4px 0 10px}
.canvas{position:relative;height:calc(100vh - 140px);min-height:520px;border:1px solid var(--line);border-radius:12px;background:#fff;overflow:hidden;touch-action:none;cursor:grab}
.canvas.drag{cursor:grabbing}.canvas svg{width:100%;height:100%;display:block}
.canvas g.node{cursor:pointer}
.canvas .dim{opacity:.1}
.canvas g.edge.hl path{stroke:#D85A30;stroke-width:2.6}
.canvas g.edge.hl polygon,.canvas g.edge.hl ellipse,.canvas g.edge.hl polyline{stroke:#D85A30}
.canvas g.node.sel>polygon,.canvas g.node.sel polygon:first-of-type{stroke:#D85A30;stroke-width:4}
.info{position:absolute;left:12px;top:12px;max-width:min(380px,calc(100% - 24px));background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-size:14px;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.info h3{margin:0 0 2px;font-size:17px}.info .bl{color:var(--mut);font-size:12px;margin-bottom:6px}
.info .chips{margin-top:8px}.info .x{position:absolute;right:6px;top:4px;border:0;background:none;font-size:18px;color:var(--mut);cursor:pointer;width:32px;height:32px}
.tag{display:inline-block;background:var(--acc-bg);color:var(--acc);border-radius:6px;padding:1px 8px;font-size:12px;font-weight:600;margin-right:6px}
</style>
</head>
<body>
<header>
  <h1>Modelo conceitual — mHBOS</h1>
  <p class="sub">Fase 1, etapa 1 de 3 · versão 2 · 08/12/2026 · proposta para validação</p>
  <div class="stats" id="stats"></div>
</header>
<nav class="tabs">
  <button data-p="esq" class="on">Esquema completo</button>
  <button data-p="exp">Explorar coisa por coisa</button>
  <button data-p="dec">Suas decisões</button>
  <button data-p="doc">Documento completo</button>
</nav>
<main>
  <section class="pane on" id="esq-pane">
    <div class="esqbar">
      <input class="search" id="eq" placeholder="Ir para a tabela… (ex.: proposta)" list="eqlist" autocomplete="off">
      <datalist id="eqlist"></datalist>
      <button class="btn" id="zin" aria-label="Aproximar">+</button>
      <button class="btn" id="zout" aria-label="Afastar">−</button>
      <button class="btn" id="zfit">Ver tudo</button>
    </div>
    <p class="hint">Arraste para mover, use a roda do mouse (ou os botões) para aproximar. <b>Clique numa tabela</b> para destacar só as ligações dela. Campos em azul apontam para outra tabela. Toda tabela também tem identificador, criado e alterado (quando e por quem) e excluído em.</p>
    <div class="legend"><span><b>⟞</b> um</span><span><b>⟜○</b> zero ou um</span><span><b>⋲○</b> zero ou vários (pé de galinha)</span><span><i>tracejado</i>: muitos para muitos</span></div>
    <div class="canvas" id="canvas">__SVG__<div class="info" id="info" hidden></div></div>
  </section>
  <section class="pane" id="exp">
    <div class="exp">
      <div class="side">
        <input class="search" id="q" placeholder="Buscar coisa ou dado (ex.: parcela, prazo, Drive)">
        <div id="list"></div>
      </div>
      <div id="detail"></div>
    </div>
  </section>
  <section class="pane" id="dec"><div class="dec" id="declist"></div></section>
  <section class="pane" id="doc"><div class="doc" id="docbody"></div></section>
</main>
<script id="data" type="application/json">__DATA__</script>
<script id="md" type="application/json">__MD__</script>
<script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js"></script>
<script>
const D = JSON.parse(document.getElementById('data').textContent);
const MD = JSON.parse(document.getElementById('md').textContent);
const ents = [];
D.blocos.forEach(b => b.coisas.forEach(c => ents.push({...c, bloco: b.titulo})));
const byName = Object.fromEntries(ents.map(e => [e.nome, e]));
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*(.+?)\*/g,'<i>$1</i>');
const pend = (MD.match(/\(P-\d\)|a validar, P-\d|, P-\d\)/g)||[]).length;
document.getElementById('stats').innerHTML = [
  Object.keys(D.esquema.coisas).length+' tabelas', D.esquema.relacoes.length+' relacionamentos', Object.values(D.esquema.coisas).reduce((s,c)=>s+c.campos.length,0)+' campos', D.blocos.length+' blocos', '77 requisitos conferidos', '11 cenários simulados', '6 decisões validadas'
].map(s=>'<span class="stat">'+s+'</span>').join('');

let current = 'Contato';
function renderList(filter){
  const f = (filter||'').toLowerCase();
  const el = document.getElementById('list');
  el.innerHTML = D.blocos.map(b => {
    const cs = b.coisas.filter(c => !f || (c.nome+' '+c.oque+' '+c.dados).toLowerCase().includes(f));
    if(!cs.length) return '';
    return '<div class="blk"><h3>'+esc(b.titulo)+'</h3><div class="chips">'+cs.map(c=>'<button class="chip'+(c.nome===current?' on':'')+'" data-e="'+esc(c.nome)+'">'+esc(c.nome)+'</button>').join('')+'</div></div>';
  }).join('') || '<p class="hint">Nada encontrado.</p>';
}
function renderDetail(name){
  current = name;
  const e = byName[name];
  const parts=[]; let depth=0, cur='';
  for(const ch of e.dados){ if(ch==='(') depth++; if(ch===')') depth--; if(ch===';' && depth===0){ parts.push(cur.trim()); cur=''; } else cur+=ch; }
  if(cur.trim()) parts.push(cur.trim());
  const dados = parts.map(d=>'<li>'+inline(d)+'</li>').join('');
  const out = D.ligacoes.filter(l=>l.de===name), inc = D.ligacoes.filter(l=>l.para===name);
  const li = [];
  const per = 'por '+name.toLowerCase()+': ';
  out.forEach(l=>li.push('<li><span class="lab">'+esc(name)+' · '+esc(l.rotulo)+' →</span><button class="chip rel" data-e="'+esc(l.para)+'">'+esc(l.para)+'</button><span class="card-n">('+esc(per)+l.card_para+')</span></li>'));
  inc.forEach(l=>li.push('<li><button class="chip rel" data-e="'+esc(l.de)+'">'+esc(l.de)+'</button><span class="lab">· '+esc(l.rotulo)+' → '+esc(name)+'</span><span class="card-n">('+esc(per)+l.card_de+')</span></li>'));
  const pv = /P-\d/.test(e.dados+e.oque) ? '<div class="warn">Esta coisa tem um ponto que depende da sua decisão (veja a aba "Suas decisões").</div>' : '';
  document.getElementById('detail').innerHTML = '<div class="card"><h2>'+esc(name)+'</h2><div class="bl">'+esc(e.bloco)+'</div>'+
    '<p>'+inline(e.oque)+'</p><h4>Dados principais</h4><ul>'+dados+'</ul>'+
    '<h4>Ligações <span class="card-n" style="text-transform:none;letter-spacing:0">(clique para navegar; entre parênteses, quantas existem)</span></h4>'+(li.length?'<ul class="rels">'+li.join('')+'</ul>':'<p class="hint">Transversal: é usada por todo o sistema, sem ligação fixa com uma coisa só.</p>')+
    '<h4>Origem</h4><p>'+inline(e.origem)+'</p>'+pv+'</div>';
  renderList(document.getElementById('q').value);
}
document.addEventListener('click', ev => {
  const c = ev.target.closest('[data-e]'); if(c){ renderDetail(c.dataset.e); document.getElementById('detail').scrollIntoView({block:'nearest'}); }
  const mm = ev.target.closest('.mermaid'); if(mm){ mm.classList.toggle('big'); }
  const t = ev.target.closest('nav.tabs button');
  if(t){ document.querySelectorAll('nav.tabs button').forEach(b=>b.classList.toggle('on',b===t)); document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id===t.dataset.p||p.id===t.dataset.p+'-pane')); if(t.dataset.p==='esq') fit(); if(t.dataset.p==='doc') renderDoc(); }
});
document.getElementById('q').addEventListener('input', e => renderList(e.target.value));

// ---------- Esquema completo: mover, aproximar, destacar ----------
const svgEl = document.getElementById('esq');
const canvas = document.getElementById('canvas');
const info = document.getElementById('info');
const E = D.esquema;
const keyToName = Object.fromEntries(Object.entries(E.coisas).map(([n,c])=>[c.key,n]));
const vb0 = svgEl.getAttribute('viewBox').split(/[ ,]+/).map(Number);
let vb = vb0.slice();
const setVB = () => svgEl.setAttribute('viewBox', vb.join(' '));
function fit(){ vb = vb0.slice(); setVB(); }
function zoomAt(f, cx, cy){
  const r = canvas.getBoundingClientRect();
  const px = cx===undefined ? .5 : (cx - r.left)/r.width, py = cy===undefined ? .5 : (cy - r.top)/r.height;
  const nw = Math.min(vb0[2]*1.2, Math.max(200, vb[2]*f)), nh = nw * vb[3]/vb[2];
  vb = [vb[0] + (vb[2]-nw)*px, vb[1] + (vb[3]-nh)*py, nw, nh]; setVB();
}
canvas.addEventListener('wheel', ev => { ev.preventDefault(); zoomAt(ev.deltaY>0 ? 1.15 : 1/1.15, ev.clientX, ev.clientY); }, {passive:false});
document.getElementById('zin').onclick = () => zoomAt(1/1.4);
document.getElementById('zout').onclick = () => zoomAt(1.4);
document.getElementById('zfit').onclick = () => { fit(); clearSel(); };
let drag = null, moved = false;
canvas.addEventListener('pointerdown', ev => { if(ev.target.closest('.info')) return; drag = {x:ev.clientX, y:ev.clientY, vb:vb.slice()}; moved=false; canvas.setPointerCapture(ev.pointerId); });
canvas.addEventListener('pointermove', ev => { if(!drag) return; const r = canvas.getBoundingClientRect(); const s = vb[2]/r.width;
  const dx = ev.clientX-drag.x, dy = ev.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>4){ moved=true; canvas.classList.add('drag'); }
  vb = [drag.vb[0]-dx*s, drag.vb[1]-dy*s, vb[2], vb[3]]; setVB(); });
canvas.addEventListener('pointerup', ev => { canvas.classList.remove('drag'); const wasDrag = moved; drag = null;
  const tgt = document.elementFromPoint(ev.clientX, ev.clientY) || ev.target;
  if(wasDrag || tgt.closest('.info')) return;
  const g = tgt.closest('g.node'); if(g){ selectKey(g.id.slice(2)); } else clearSel(); });
const nodes = [...svgEl.querySelectorAll('g.node')], edges = [...svgEl.querySelectorAll('g.edge')], clusters = [...svgEl.querySelectorAll('g.cluster')];
function clearSel(){ [...nodes,...edges,...clusters].forEach(x=>x.classList.remove('dim','hl','sel')); info.hidden = true; }
function selectKey(k){
  const keep = new Set([k]);
  edges.forEach(e => { const [, a, b] = e.id.split('__'); const on = a===k || b===k; e.classList.toggle('hl', on); e.classList.toggle('dim', !on); if(on){ keep.add(a); keep.add(b); } });
  nodes.forEach(n => { const nk = n.id.slice(2); n.classList.toggle('dim', !keep.has(nk)); n.classList.toggle('sel', nk===k); });
  clusters.forEach(c => c.classList.add('dim'));
  const name = keyToName[k]; const c = E.coisas[name]; const e = byName[name];
  const viz = [...keep].filter(x=>x!==k).map(x=>keyToName[x]).sort();
  info.innerHTML = '<button class="x" aria-label="Fechar">×</button><h3>'+esc(name)+'</h3><div class="bl">'+esc(c.bloco)+' · '+c.campos.length+' campos · liga-se a '+viz.length+' tabelas</div>'+
    (e ? '<div>'+inline(e.oque)+'</div>' : '') + '<div class="chips">'+viz.map(v=>'<button class="chip rel" data-k="'+E.coisas[v].key+'">'+esc(v)+'</button>').join('')+'</div>'+
    '<p style="margin:8px 0 0"><button class="chip" data-e="'+esc(name)+'" data-goexp="1">Ver os dados e a origem no explorador</button></p>';
  info.hidden = false;
}
function centerOn(k){
  const g = document.getElementById('n_'+k); if(!g) return; const b = g.getBBox();
  const m = svgEl.getScreenCTM().inverse().multiply(g.getScreenCTM());
  const p1 = new DOMPoint(b.x, b.y).matrixTransform(m), p2 = new DOMPoint(b.x+b.width, b.y+b.height).matrixTransform(m);
  const cx = (p1.x+p2.x)/2, cy = (p1.y+p2.y)/2, bw = Math.abs(p2.x-p1.x);
  const w = Math.max(bw*4, 1400), h = w * vb[3]/vb[2];
  vb = [cx - w/2, cy - h/2, w, h]; setVB(); selectKey(k);
}
info.addEventListener('click', ev => { const x = ev.target.closest('.x'); if(x){ clearSel(); return; }
  const kk = ev.target.closest('[data-k]'); if(kk){ centerOn(kk.dataset.k); }
  const go = ev.target.closest('[data-goexp]'); if(go){ document.querySelector('nav.tabs button[data-p="exp"]').click(); } });
document.getElementById('eqlist').innerHTML = Object.keys(E.coisas).sort().map(n=>'<option value="'+esc(n)+'">').join('');
document.getElementById('eq').addEventListener('change', ev => { const n = Object.keys(E.coisas).find(x=>x.toLowerCase()===ev.target.value.trim().toLowerCase())
  || Object.keys(E.coisas).find(x=>x.toLowerCase().includes(ev.target.value.trim().toLowerCase())); if(n) centerOn(E.coisas[n].key); });
fit();
renderDetail(current);

// Decisões
const decSec = MD.split('## 5. Pontos que precisam da sua decisão')[1].split('**As outras suposições')[0];
const parts5 = decSec.split(/^### /m).slice(1);
const mdToHtml = s => window.marked ? marked.parse(s) : '<pre>'+esc(s)+'</pre>';
document.getElementById('declist').innerHTML = '<p class="hint">As seis foram validadas por você (D-037).</p>' + parts5.map(s=>{
  const nl = s.indexOf('\n'); const head = s.slice(0,nl); const body = s.slice(nl+1);
  const m = head.match(/^(P-\d)\s+—\s+(.*)$/);
  return '<div class="card"><h2><span class="tag">'+esc(m?m[1]:'')+'</span>'+esc(m?m[2]:head)+'</h2><div class="decbody">'+mdToHtml(body)+'</div></div>';
}).join('') + '<p class="hint">As outras suposições da versão 1 foram conferidas nas especificações e não precisam de decisão (detalhe no documento, seção 5).</p>';

// Documento completo
let docDone = false;
async function renderDoc(){
  if(docDone) return; docDone = true;
  const body = document.getElementById('docbody');
  if(!window.marked){ body.innerHTML='<pre>'+esc(MD)+'</pre>'; return; }
  const src = MD.replace(/!\[Esquema completo\]\([^)]*\)/, '*(Nesta página, o esquema está na aba "Esquema completo".)*').replace(/```mermaid\n([\s\S]*?)```/g, (m, g) => '\n<div class="mermaid">'+esc(g.replace(/\n\s*\n/g,'\n'))+'</div>\n');
  body.innerHTML = marked.parse(src);
  if(window.mermaid){
    try{ mermaid.initialize({startOnLoad:false, theme:'neutral', securityLevel:'strict', flowchart:{useMaxWidth:true}, er:{useMaxWidth:false}}); await mermaid.run({querySelector:'.mermaid'}); }catch(e){ console.error(e); }
  }
}
</script>
</body>
</html>
"""
html = html.replace("__DATA__", js(data)).replace("__MD__", js(md)).replace("__SVG__", svg)
open(out, "w", encoding="utf-8").write(html)
print("ok", out)
