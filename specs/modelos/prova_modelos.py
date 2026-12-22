import json, os, re, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from modelos import *; from pacotes import *; import formatos_schema as FS; from jsonschema import Draft202012Validator as DV
ok = tot = 0
def t(n, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
txt = json.dumps([ETAPAS, PROCESSOS], ensure_ascii=False).lower()
t("nenhum modelo fala de uma empresa, de um ramo ou de uma marca de ferramenta", not re.search(r"ag[eê]ncia|cl[ií]nica|figma|canva|instagram|carrossel|stor(y|ies)|papelaria|v[ií]deo|skill lab|marcus|marcos", txt))
ruins = [(n, [x.message[:90] for x in DV(FS.DEF["processo"]).iter_errors(p["peca"])]) for n, p in PROCESSOS.items() if list(DV(FS.DEF["processo"]).iter_errors(p["peca"]))]; t(f"os {len(PROCESSOS)} modelos de processo passam no formato", not ruins); ruins and print(ruins[:3])
t("empresa nova não nasce com nenhum modelo instalado: ela copia o que quiser", not Empresa.nascer("x").q("SELECT 1 FROM modelo_processo"))
e = Empresa.nascer("x"); VAL = dict(sim_nao=1, numero=3, json={"a": 1}, lista=["um", "dois"], data="2027-01-05", referencia={"tabela": "cliente", "id": "c"}); ruins = []
def sai(d, r, p):
    o = {x["chave"]: VAL.get(x["tipo"], f"<{x['chave']}>") for x in d["entrega"]}; c = d.get("decide_por_item")
    if c: o = {"decisoes": [dict(decisao=c["opcoes"][i % 2], motivo="m") for i in range(len(r[c["lista"]]))]}
    if p.get("resultado_de", [0])[0] == d["apelido"]: o[p["resultado_de"][1]] = p["resultados"][0]
    return o
def roda(p):
    e.publicar(p); pid = e.aplicar_processo(p["nome"], {x["chave"]: VAL.get(x["tipo"], "x") for x in p["recebe"]})
    for _ in range(80):
        w = e.assumir()
        if w: e.entregar(w["id"], sai(e.definicao(w), L(w["recebido"]), p)); continue
        g = e.fila("pessoa")
        if g: e.entregar(g[0]["id"], sai(e.definicao(g[0]), L(g[0]["recebido"]), p), "voce"); continue
        o = e.um("SELECT * FROM ponto_ancoragem WHERE estado='aguardando_validacao'")
        if o: e.decidir(o["id"], True, sai(next(z for z in p["etapas"] if z["apelido"] == o["apelido"]), L(o["recebido"]), p)); continue
        if e.q("SELECT 1 FROM etapa WHERE estado='esperando' AND espera_por='data'"): e.hoje += datetime.timedelta(days=1); e.relogio(); continue
        break
    return pid, e.um("SELECT estado FROM processo_aplicado WHERE id=?", pid)["estado"] == "concluido"
for n in PROCESSOS:
    try: ruins += [] if roda(copiar(n, "meu_" + n))[1] else [n]
    except Exception as x: ruins.append((n, repr(x)))
t("cada modelo, copiado como está, roda do começo ao fim", not ruins); ruins and print(ruins[:4])
def rapido(p): next(x for x in p["etapas"] if x["apelido"] == "retomar")["depois_de_dias"] = 2
def insistente(p):
    i = next(i for i, x in enumerate(p["etapas"]) if x["apelido"] == "retomar"); p["etapas"][i]["depois_de_dias"] = 7; s = copy.deepcopy(p["etapas"][i]); s.update(apelido="retomar_de_novo", depois_de_dias=15); p["etapas"].insert(i + 1, s)
antes = json.dumps(PROCESSOS, sort_keys=True); d0 = e.hoje; a = roda(copiar("acompanhar_contato", "contato_rapido", rapido)); d1 = e.hoje; b = roda(copiar("acompanhar_contato", "contato_insistente", insistente)); d2 = e.hoje
t("dois processos saem do mesmo modelo, cada um com os seus contatos e dias, e o modelo não muda", a[1] and b[1] and (d1 - d0).days == 2 and (d2 - d1).days == 22 and json.dumps(PROCESSOS, sort_keys=True) == antes)
usa = {json.dumps(x["nome"]) for x in ETAPAS.values()}; t("todo modelo diz para que serve e o que a empresa ajusta", all(x["serve"] and x["ajusta"] for x in [*ETAPAS.values(), *PROCESSOS.values()]))
print(ok, "de", tot)
