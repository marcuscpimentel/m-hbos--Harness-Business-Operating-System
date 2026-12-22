from modelos import *
o=["# Modelos gerais do mHBOS, versão 2\n\n**Situação:** 22/12/2026. A fonte é `modelos/modelos.py`; os testes, `modelos/prova_modelos.py`. Este documento é gerado por `modelos/gera_doc.py`.\n",
"Um modelo é um ponto de partida. A empresa copia, muda o que quiser e a cópia passa a ser dela. Dois processos podem sair do mesmo modelo e ficar bem diferentes. Melhorar o modelo depois não mexe nas cópias. Uma empresa nova não nasce com nenhum instalado.\n",
"Quem avalia, quantos contatos, quantos dias, que ferramenta e se algo é um processo só ou vários: **tudo isso é da empresa, e nunca do mHBOS** (D-133).\n",f"## Modelos de processo ({len(PROCESSOS)})\n"]
for g in dict.fromkeys(p["grupo"] for p in PROCESSOS.values()):
    o.append(f"### {g}\n")
    for n,p in PROCESSOS.items():
        if p["grupo"]!=g: continue
        o.append(f"**{p['titulo']}** (`{n}`). {p['serve']}.\n\n"+" → ".join(e["nome"]+(" (decisão)" if e.get("ponto") else "") for e in p["peca"]["etapas"])+f"\n\nA empresa ajusta: {p['ajusta']}."+(f" Termina em: {', '.join(p['peca']['resultados']).replace('_',' ')}." if p["peca"].get("resultados") else "")+"\n")
o.append(f"## Modelos de etapa ({len(ETAPAS)})\n\n| Etapa | Quem, no começo | Para que serve | A empresa ajusta |\n|---|---|---|---|"); o+=[f"| {e['nome']} | {'pessoa, decidindo' if e.get('ponto') else e['quem']} | {e['serve']} | {e['ajusta']} |" for e in ETAPAS.values()]
open(os.path.join(os.path.dirname(AQUI),"MODELOS.md"),"w").write("\n".join(o)+"\n")
