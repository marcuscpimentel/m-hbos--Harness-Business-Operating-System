"""Gera uma página HTML de leitura a partir de um documento .md do pacote.

Uso: python3 build_pagina_md.py <documento.md> <saida.html> "<descrição curta>"
Ex.: python3 build_pagina_md.py ../REFERENCIA_UX.md referencia_ux.html "Referência de UX"

As imagens continuam como arquivos separados. Por padrão, o caminho de cada imagem é
recalculado a partir da pasta da página, para a página abrir certo dentro do pacote
(ex.: ../referencias/...). Com --artefato no fim, o caminho fica igual ao do .md
(referencias/...), que é como as imagens vão junto quando a página é publicada.
O conversor cobre só o Markdown usado nos documentos: títulos, parágrafos,
listas, tabelas, imagens, links, negrito, código, blocos de código
(mermaid vira diagrama) e linha horizontal.
"""
import html
import os
import re
import sys
import unicodedata


def slug(texto):
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', t)
    return t


def converter(md):
    linhas = md.split("\n")
    out, nav, i = [], [], 0
    while i < len(linhas):
        ln = linhas[i]
        if not ln.strip():
            i += 1
            continue
        m = re.match(r"^```(\w*)\s*$", ln)
        if m:
            lang, bloco = m.group(1), []
            i += 1
            while i < len(linhas) and not linhas[i].startswith("```"):
                bloco.append(linhas[i])
                i += 1
            i += 1
            txt = html.escape("\n".join(bloco), quote=False)
            if lang == "mermaid":
                out.append(f'<pre class="mermaid">{txt}</pre>')
            else:
                out.append(f'<pre class="codigo"><code>{txt}</code></pre>')
            continue
        m = re.match(r"^(#{1,4}) (.+)$", ln)
        if m:
            n, txt = len(m.group(1)), m.group(2)
            ident = slug(txt)
            if n in (2, 4) or (n == 3 and txt.startswith(("Padrões que", "Ideias de processo", "Perguntas"))):
                curto = txt.split(" · ")[0] if n == 4 else txt.split(" — ")[0].split(" (")[0]
                nav.append((ident, curto, n))
            out.append(f'<h{n} id="{ident}">{inline(txt)}</h{n}>')
            i += 1
            continue
        if ln.strip() == "---":
            out.append("<hr>")
            i += 1
            continue
        m = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", ln.strip())
        if m:
            src = m.group(2)
            if not ARTEFATO and not re.match(r"^(https?:|data:|/)", src):  # o caminho do .md vale a partir da pasta da página
                src = os.path.relpath(os.path.join(os.path.dirname(os.path.abspath(src_md)), src), os.path.dirname(os.path.abspath(saida)))
            alt, src = html.escape(m.group(1)), html.escape(src)
            out.append(
                f'<figure><button class="zoom" data-src="{src}" data-alt="{alt}" '
                f'aria-label="Ampliar: {alt}"><img src="{src}" alt="{alt}" loading="lazy"></button>'
                f"<figcaption>{alt} · clique para ampliar</figcaption></figure>")
            i += 1
            continue
        if ln.startswith("|"):
            bloco = []
            while i < len(linhas) and linhas[i].startswith("|"):
                bloco.append([c.strip() for c in linhas[i].strip("|").split("|")])
                i += 1
            cab, corpo = bloco[0], bloco[2:]
            th = "".join(f"<th>{inline(c)}</th>" for c in cab)
            trs = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in corpo)
            out.append(f'<div class="scroll"><table class="stack"><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table></div>')
            continue
        if re.match(r"^(- |\d+\. )", ln):
            ordenada = bool(re.match(r"^\d+\. ", ln))
            itens = []
            while i < len(linhas) and re.match(r"^(- |\d+\. )", linhas[i]):
                itens.append(re.sub(r"^(- |\d+\. )", "", linhas[i]))
                i += 1
            tag = "ol" if ordenada else "ul"
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in itens) + f"</{tag}>")
            continue
        par = []
        while i < len(linhas) and linhas[i].strip() and not re.match(r"^(#|\||- |\d+\. |!\[|---|```)", linhas[i]):
            par.append(linhas[i].strip())
            i += 1
        out.append(f"<p>{inline(' '.join(par))}</p>")
    return "\n".join(out), nav


PAGINA = """<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITULO__ · mHBOS</title>
<meta name="claude:search" content="__BUSCA__">
<style>
/* VOICE: caderno de referência, calmo e claro
   IDEA: a própria referência visual validada (D-011): fundo cinza-claro, cards brancos, azul de destaque
   PICTURE: as capturas de tela, grandes e ampliáveis
   COLOUR and TYPE: cinza #f5f5f4, branco, azul #2563eb; Inter
   LAYOUT: coluna de leitura de 860px, navegação de seções numa linha que rola */
:root{color-scheme:light dark;--bg:light-dark(#f5f5f4,#121417);--card:light-dark(#ffffff,#1b1e23);--ink:light-dark(#18181b,#e7e7ea);--mute:light-dark(#6b6b73,#a1a1aa);--line:light-dark(#e4e4e7,#2d3138);--blue:light-dark(#2563eb,#6b9bff);--chip:light-dark(#e8efff,#1e2a44)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip}
html{scroll-padding-top:72px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
.scroll{overflow-x:auto}code{overflow-wrap:anywhere;font-size:.88em;background:var(--chip);padding:1px 5px;border-radius:6px}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;color:var(--mute)}.stack td:empty{display:none}}
</style>
<script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script>
</head><body>
<style>
header{background:var(--card);border-bottom:1px solid var(--line);padding:28px max(5vw,16px) 0}
header .in{max-width:860px;margin:0 auto}
header p{margin:4px 0 0;color:var(--mute);font-size:15px}
h1{font-size:clamp(30px,4vw,40px);line-height:1.08;margin:0;text-wrap:balance}
nav{display:flex;gap:6px;overflow-x:auto;padding:16px 0 14px;scrollbar-width:thin}
nav a{flex:none;font-size:14px;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 12px;background:var(--card)}
nav a.n4{color:var(--mute)}
nav a:hover,nav a:focus-visible{background:var(--chip);border-color:var(--blue);outline:none}
@media(min-width:900px){header{position:sticky;top:-80px;z-index:5}}
</style>
<header><div class="in"><h1>__TITULO__</h1><p>mHBOS · pacote __VERSAO__ · gerado de <code>__ARQUIVO__</code></p>
<nav aria-label="Seções">__NAV__</nav></div></header>
<style>
main{max-width:860px;margin:0 auto;padding:12px max(5vw,16px) 80px}
h2{font-size:28px;line-height:1.15;margin:48px 0 12px;text-wrap:balance}
h3{font-size:20px;margin:36px 0 8px}
h4{font-size:18px;margin:0 0 8px;padding:18px 20px 0}
h4+figure,h4~ul{margin-inline:20px}
p,li{max-width:70ch}
hr{border:0;border-top:1px solid var(--line);margin:40px 0}
table{border-collapse:collapse;width:100%;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;font-size:15px}
th,td{text-align:start;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}
th{background:var(--chip);font-weight:600}
tr:last-child td{border-bottom:0}
figure{margin:12px 0 16px}
pre.codigo{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;overflow-x:auto;font-size:13px;line-height:1.5}
pre.codigo code{background:none;padding:0;font-size:inherit}
td code{overflow-wrap:normal;white-space:nowrap}
@media(max-width:600px){td code{white-space:normal;overflow-wrap:anywhere}}
pre.mermaid{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;text-align:center;overflow-x:auto}
.zoom{display:block;width:100%;padding:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#000;cursor:zoom-in}
.zoom:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.zoom img{display:block;width:100%;height:auto}
figcaption{font-size:13px;color:var(--mute);margin-top:6px}
.cartao{background:var(--card);border:1px solid var(--line);border-radius:16px;margin:18px 0;padding-bottom:6px}
.cartao>p{padding:0 20px}
.cartao>ul{padding-inline-start:40px;margin-inline:0}
</style>
<main>
__CORPO__
</main>
<style>
#lupa{position:fixed;inset:0;background:rgb(0 0 0/.94);display:none;align-items:center;justify-content:center;z-index:20;padding:16px}
#lupa.on{display:flex}
#lupa img{max-width:100%;max-height:calc(100vh - 90px);border-radius:8px;background:#000}
#lupa .bar{position:absolute;top:10px;right:12px;display:flex;gap:8px}
#lupa button{min-width:44px;min-height:44px;border-radius:999px;border:1px solid #555;background:#222;color:#fff;font:15px Inter,system-ui,sans-serif;padding:0 14px;cursor:pointer}
#lupa p{position:absolute;bottom:8px;left:0;right:0;text-align:center;color:#ddd;font-size:14px;margin:0}
</style>
<div id="lupa" role="dialog" aria-modal="true" aria-label="Imagem ampliada">
<div class="bar"><button id="ant" aria-label="Imagem anterior">‹</button><button id="prox" aria-label="Próxima imagem">›</button><button id="fechar">Fechar ✕</button></div>
<img id="lupaimg" alt=""><p id="lupatxt"></p></div>
<script>
{
  // Agrupa cada V-xx (h4 e o que vem até o próximo título) num cartão
  for (const h of [...document.querySelectorAll('main h4')]) {
    const c = document.createElement('section'); c.className = 'cartao';
    h.before(c); let n = h;
    while (n && !/^H[1-4]$/.test(n.tagName) || n === h) { const prox = n.nextElementSibling; c.append(n); n = prox; if (!n) break; }
  }
  const botoes = [...document.querySelectorAll('.zoom')];
  const lupa = document.getElementById('lupa'), img = document.getElementById('lupaimg'), txt = document.getElementById('lupatxt');
  let atual = 0, voltar = null;
  const abrir = k => { atual = (k + botoes.length) % botoes.length; const b = botoes[atual];
    img.src = b.dataset.src; img.alt = b.dataset.alt; txt.textContent = b.dataset.alt + ' · ' + (atual + 1) + ' de ' + botoes.length;
    lupa.classList.add('on'); document.getElementById('fechar').focus(); };
  const fechar = () => { lupa.classList.remove('on'); if (voltar) voltar.focus(); };
  botoes.forEach((b, k) => b.addEventListener('click', () => { voltar = b; abrir(k); }));
  document.getElementById('fechar').addEventListener('click', fechar);
  document.getElementById('ant').addEventListener('click', () => abrir(atual - 1));
  document.getElementById('prox').addEventListener('click', () => abrir(atual + 1));
  lupa.addEventListener('click', e => { if (e.target === lupa) fechar(); });
  document.addEventListener('keydown', e => { if (!lupa.classList.contains('on')) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') abrir(atual - 1); if (e.key === 'ArrowRight') abrir(atual + 1); });
}
</script>
__MERMAID__
</body></html>
"""


BUSCAS = {
    "REFERENCIA_UX.md": "Documento de referência de interface do sistema mHBOS, em duas partes: o padrão visual validado e ideias de organização das telas tiradas de um vídeo de um time comercial. Página de leitura com capturas de tela ampliáveis, tabelas e perguntas para debater. Parecido com um guia de estilo ou um caderno de referências de design.",
}

MERMAID = """<script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script>
<script>{ try { mermaid.initialize({ startOnLoad: true, theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'default' }); } catch (e) {} }</script>"""


ARTEFATO, src_md, saida = False, ".", "."  # definidos no main


def main():
    global ARTEFATO, src_md, saida
    ARTEFATO = "--artefato" in sys.argv
    sys.argv = [a for a in sys.argv if a != "--artefato"]
    md_path, saida = sys.argv[1], sys.argv[2]
    src_md = md_path
    md = open(md_path, encoding="utf-8").read()
    arquivo = md_path.replace("\\", "/").split("/")[-1]
    m = re.match(r"^# (.+)\n", md)
    titulo = sys.argv[3] if len(sys.argv) > 3 else (m.group(1) if m else arquivo)
    md = re.sub(r"^# .+\n", "", md, count=1)  # o h1 vai no cabeçalho
    corpo, nav = converter(md)
    nav_html = "".join(
        f'<a class="n{n}" href="#{i}">{html.escape(t)}</a>' for i, t, n in nav)
    versao = "?"
    try:
        leia = open(md_path.replace(arquivo, "00_LEIA_PRIMEIRO.md"), encoding="utf-8").read()
        versao = re.search(r"\*\*Versão:\*\* ([\d.]+)", leia).group(1)
    except (OSError, AttributeError):
        pass
    busca = BUSCAS.get(arquivo, "Página de leitura de um documento do pacote de especificações do sistema mHBOS.")
    pagina = (PAGINA.replace("__NAV__", nav_html).replace("__CORPO__", corpo).replace("__VERSAO__", versao)
              .replace("__TITULO__", html.escape(titulo)).replace("__ARQUIVO__", html.escape(arquivo))
              .replace("__BUSCA__", html.escape(busca))
              .replace("__MERMAID__", MERMAID if 'class="mermaid"' in corpo else ""))
    open(saida, "w", encoding="utf-8").write(pagina)
    print(saida, len(pagina), "bytes;", len(nav), "seções")


if __name__ == "__main__":
    main()
