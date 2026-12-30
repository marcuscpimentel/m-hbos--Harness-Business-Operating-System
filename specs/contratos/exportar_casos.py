"""Leva para os testes dos contratos o que o motor de prova fez: um banco de verdade e milhares de peças certas e estragadas."""
import tempfile, copy, json, os, random, sys, io, contextlib, sqlite3
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); sys.path[:0] = [os.path.join(RAIZ, x) for x in ("instalacao", "livres", "modelos", "motor", "formatos", "")]
CT = os.path.join(tempfile.gettempdir(), "mhbos_contratos"); os.makedirs(CT, exist_ok=True); sys.argv = ["x", "1"]
with contextlib.redirect_stdout(io.StringIO()): import prova_motor as PM
import livres, modelos, essenciais_v2 as V; from pacotes import *; import pecas as PC; import formatos_schema as FS; from jsonschema import Draft202012Validator as DV
# 1. um banco cheio: essenciais, livres, processos e blocos rodados
e = Empresa.nascer("Empresa de teste"); [e.instalar(livres.pacote(n)) for n in livres.LIVRES]
for p in PM.TODOS: e.publicar(copy.deepcopy(p))
vez = {}
def resp(r, o): vez[o["processo_id"]] = 1; f = len(vez); return {"resposta": "mudanca_na_arte" if f % 3 == 1 else "aprovado", "comentario": "x"}
for i in range(4): e.aplicar_bloco("post_para_cliente", {"tema": f"t{i}", "cliente": {"tabela": "cliente", "id": "c1"}}, assunto_entidade="cliente", assunto_id="c1"); PM.anda(e, {"resposta": resp}, {})
for p in PM.C22: e.publicar(copy.deepcopy(p))  # 2.2: o context e o centralizador também passam pelos contratos
e.receita("site", ["b_identidade", "b_site"]); e.receita("social", ["b_identidade", ("b_planejar", "por_periodo")]); cz = e.abrir_centralizador("cliente", "c1", de_fora=True)
e.aplicar_receita(cz, "site", pedido=PM.P_1, prazo_final="2027-01-29"); e.aplicar_receita(cz, "social", pedido=PM.P_2, periodicidade="mensal"); PM.anda(e, {}, {"planejar": lambda r, x: {"pecas": ["a", "b"]}})
e.definir_parte("tom", "fazer_identidade"); pi = e.um("SELECT p.id FROM processo_aplicado p JOIN versao_modelo_processo v ON v.id=p.versao_modelo_id JOIN modelo_processo m ON m.id=v.modelo_id WHERE m.nome='fazer_identidade' AND p.estado='concluido'")["id"]; e.gravar_context(pi, "tom", "leve", "primeira versão")
e.publicar(modelos.copiar("planejar_lote", "lote")); e.aplicar_processo("lote", {"periodo": "2027-01"})
w = e.assumir(); e.falhar(w["id"], "não deu"); e.relogio()
if os.path.exists(CT + "/banco.db"): os.remove(CT + "/banco.db")
d = sqlite3.connect(CT + "/banco.db"); e.c.backup(d); d.close()
# 2. peças certas e estragadas, com a resposta do motor e do formato
R = random.Random(11); casos = []; lib = Empresa.nascer("b")
procs = [p for p in [*PM.TODOS, PC.POST, PC.AVALIA, PC.ALTERA, PC.PUBLICA, PC.ENCOMENDA, PC.PRODUZ, PC.COBRA] if p["peca"] == "processo"] + [modelos.copiar(m, m) for m in modelos.PROCESSOS]; blocos = [p for p in [*PM.TODOS, PC.F_CLIENTE, PC.F_INTERNO, PC.F_PADARIA, getattr(PM, "FMES", None), getattr(PM, "FX2", None), *[getattr(PM, x, None) for x in ("B_ID", "B_MES", "B_PECA", "B_SITE", "B_JUNTA", "B_SOLTO", "B_MES2", "B_PECA2", "B_FIM", "B_FIM2", "B_OU", "B_EXT", "B_LIM", "B_DEPOIS", "B_FECHA", "FL2", "B_IDN", "B_ESP_X", "B_CIC", "B_OU2")], PM.VARIA({"a": "fazer_a", "b": "fazer_b"})] if p and p["peca"] == "bloco"]
procs = list({p["nome"]: p for p in [*procs, *getattr(PM, "LX", []), PM.LI, *[getattr(PM, x) for x in ("PI", "PM", "PP", "PS", "PJ", "PSOLTO", "TR", "QV", "CTX", "PA_", "PB_", "PC_", "PQ", "PSEG")]]}.values()); base = {p["nome"]: p for p in procs}; lib.extra = {("processo", k): v for k, v in base.items()}
def folhas(x, cam=()):
    if isinstance(x, dict): return [z for k, v in x.items() for z in [(cam, k), *folhas(v, cam + (k,))]]
    if isinstance(x, list): return [z for k, v in enumerate(x) for z in [(cam, k), *folhas(v, cam + (k,))]]
    return []
def estraga(p):
    p = copy.deepcopy(p)
    for _ in range(R.randint(1, 2)):
        cam, k = R.choice(folhas(p)); o = p
        for c in cam: o = o[c]
        op = R.randint(0, 4)
        if op == 0: del o[k]
        elif op == 1 and isinstance(o, list): o.append(copy.deepcopy(o[k]))
        elif op == 2 and isinstance(o[k], str): o[k] = R.choice(["{{recebe.nada}}", "{{de.nada}}", "{{bloco.x}}", "inexistente", "pessoa", "texto", "lista", o[k] + "_x"])
        elif op == 3 and isinstance(o, dict): o["chave_a_mais"] = 1
        elif isinstance(o[k], bool): o[k] = not o[k]
        elif isinstance(o[k], int): o[k] = -1
    return p
def diz(p):
    if p.get("peca") not in ("processo", "bloco"): return dict(formato=False)
    if list(DV(FS.DEF[p["peca"]]).iter_errors(p)): return dict(formato=False)
    try: return dict(formato=True, avisos=(lib.conferir_processo if p["peca"] == "processo" else lib.conferir_bloco)(p))
    except Erro as x: return dict(formato=True, erro=str(x))
    except (KeyError, StopIteration, TypeError, IndexError) as x: return dict(formato=True, tropeca=repr(x))
for p in procs + blocos: casos += [dict(peca=p, **diz(p))] + [dict(peca=q, **diz(q)) for q in (estraga(p) for _ in range(60 if p["peca"] == "processo" else 400))]
json.dump(dict(processos=base, funcoes={}, casos=casos), open(CT + "/casos.json", "w"), ensure_ascii=False)
json.dump(dict(esquemas=[so_formato(x) for x in V.ESQUEMAS] + [l["pecas"][0] for l in livres.LIVRES.values()], funcoes=V.FUNCOES + [p for l in livres.LIVRES.values() for p in l["pecas"] if p["peca"] == "funcao"], pacotes=[livres.pacote(n) for n in livres.LIVRES], conexoes=[PC.FIGMA, PC.FRETE] if hasattr(PC, "FRETE") else []), open(CT + "/pecas.json", "w"), ensure_ascii=False)
print(len(casos), "peças;", sum(c.get("formato") and "erro" not in c and "tropeca" not in c for c in casos), "certas;", sum("erro" in c for c in casos), "com ligação quebrada;", sum(not c["formato"] for c in casos), "fora do formato;", sum("tropeca" in c for c in casos), "em que o motor tropeça")
