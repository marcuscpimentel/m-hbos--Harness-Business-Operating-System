"""As perguntas do dia a dia da 1.73 que ficaram com o motor, respondidas na 2.0, e a prova de que cada uma usa índice.
Uso: python3 prova_perguntas.py"""
import contextlib, copy, io, json, os, sqlite3, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); sys.path[:0] = [os.path.join(RAIZ, x) for x in ("instalacao", "livres", "modelos", "motor", "formatos", "")]
argv, sys.argv = sys.argv, ["x", "1"]
with contextlib.redirect_stdout(io.StringIO()): import prova_motor as PM
sys.argv = argv
from pacotes import *; from consultas import CONSULTAS
ok = tot = 0
def t(n, c, det=None):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
    if not c and det is not None: print("   ", str(det)[:700])
n = Empresa.nascer("Teste"); [n.publicar(copy.deepcopy(p)) for p in PM.TODOS]; J = json.dumps
n.lote(n.ins("setor", "voce", id="mkt", nome="Marketing"))
D = dict(quantidade=50, hoje="2027-02-01", desde="2027-01-01", ordem=2, tabela="cliente", registro="c1", peca="processo", nome="", processo="", ponto="")
def r(q, **k): return [dict(x) for x in n.c.execute(CONSULTAS[q][3], {**D, **k})]
ficha = {"tema": "volta às aulas", "cliente": {"tabela": "cliente", "id": "c1"}}
fid = n.aplicar_fluxo("post_para_cliente", ficha, assunto_entidade="cliente", assunto_id="c1"); n.aplicar_fluxo("post_para_cliente", ficha, assunto_entidade="cliente", assunto_id="c1")
t("P02 a fila do agente mostra o que está pronto para ele", len(r("fila_do_agente")) == 2 and r("fila_do_agente")[0]["id"] == n.fila()[0]["id"], (r("fila_do_agente"), n.fila()))
e = n.assumir(); n.falhar(e["id"], "a foto não abriu"); f = r("onde_o_agente_falhou"); t("P15 onde o agente falhou, com o motivo e com quem ficou", len(f) == 1 and f[0]["motivo_falha"] == "a foto não abriu" and f[0]["agora_com"] in ("agente", "pessoa"), f)
et = n.um("SELECT * FROM etapa WHERE estado IN ('pronta','bloqueada')"); n.lote(n.muda("etapa", et, prazo="2027-01-25")); a = r("atrasados"); t("P10 uma etapa que passou do prazo aparece com os dias", len(a) == 1 and a[0]["dias"] == 7, a); et = n.um("SELECT * FROM etapa WHERE id=?", et["id"]); n.lote(n.muda("etapa", et, prazo=None))
pid = n.um("SELECT id FROM processo_aplicado ORDER BY criado_em, id")["id"]
PM.anda(n, {x["apelido"]: (lambda *a: None) for p in PM.TODOS if p["peca"] == "processo" for x in p["etapas"] if x.get("ponto")}, {})
pts = r("pontos_em_aberto"); t("P03 e P30 as decisões que esperam você", len(pts) >= 1 and all(x["estado"] == "aguardando_validacao" for x in pts), n.q("select estado,quem,nome from etapa"))
po = n.um("SELECT * FROM ponto_ancoragem WHERE id=?", pts[0]["id"]); n.lote(n.muda("ponto_ancoragem", po, "agente", prazo_validacao="2027-01-20", preparado_em=n.agora(), preparo=J({"resumo": "duas opções", "opcoes": [{"rotulo": "A", "efeito": "publica"}], "recomendacao": "A", "motivo": "prazo"})))
pts = r("pontos_em_aberto"); t("a vencida vem primeiro e já traz a recomendação do agente", pts[0]["id"] == po["id"] and pts[0]["vencido"] == 1 and pts[0]["recomendacao"] == "A", pts)
t("P01 e P10 o que tenho para hoje, com o atrasado em cima", r("tenho_para_hoje")[0]["atrasada"] == 1 and r("tenho_para_hoje")[0]["tipo"] == "ponto", r("tenho_para_hoje"))
q = r("quem_fez_cada_etapa", processo=pid); t("P11 quem fez cada etapa, e quando", len({x["quem"] for x in q}) >= 2 and any(x["mudanca"] == "concluida" for x in q) and [x["momento"] for x in q] == sorted(x["momento"] for x in q), q[:4])
t("P12 o que mudou desde a última reunião", sum(x["vezes"] for x in r("o_que_mudou_desde")) == n.um("SELECT count(*) c FROM evento_historico WHERE momento>?", D["desde"])["c"] > 0)
n.publicar(copy.deepcopy(PM.LI)); v = n.aplicar_processo(PM.LI["nome"]) if not [x for x in PM.LI["recebe"] if x["obrigatoria"]] else None
if v is None: pr = n.um("SELECT * FROM processo_aplicado WHERE estado='em_andamento' AND fluxo_aplicado_id IS NOT NULL ORDER BY id DESC"); v = pr["id"]
pr = n.um("SELECT * FROM processo_aplicado WHERE id=?", v); n.lote(n.muda("processo_aplicado", pr, estado="planejado", ancora="nenhuma", direcao=None, data_ancora=None, origem_ancora=None, inicio=None, prazo_final=None, prioridade=1, data_meta="2027-03-01", setor_id="mkt")); b = r("sem_data"); t("P13 o trabalho sem data, com setor e prioridade", len(b) == 1 and b[0]["setor"] == "Marketing" and b[0]["data_meta"] == "2027-03-01", b)
t("P14 todo o trabalho de um cliente, sem o motor saber o que é um cliente", len(r("trabalho_do_registro")) >= 2 and r("trabalho_do_registro", registro="outro") == [])
t("P16 os avisos depois do segundo", r("avisos_depois_de")[0]["ordem"] == 3)
n.lote(n.ins("sugestao", "agente", id="sg", autor_id="agente", origem="agente", titulo="Remanejar a semana", estado="pendente"), n.ins("item_sugestao", "agente", id="is", sugestao_id="sg", ordem=1, operacao=J({"op": "alterar_prazo", "dados": {}}), estado="pendente")) if False else [n.lote(x) for x in (n.ins("sugestao", "agente", id="sg", autor_id="agente", origem="agente", titulo="Remanejar a semana", estado="pendente"), n.ins("item_sugestao", "agente", id="is", sugestao_id="sg", ordem=1, operacao=J({"op": "alterar_prazo", "dados": {}}), estado="pendente"))]
s = r("sugestoes_pendentes"); t("P17 as sugestões que esperam você", len(s) == 1 and s[0]["o_que_mudaria"] == "alterar_prazo", s)
u = r("quem_usa", nome="post_estatico") or r("quem_usa", nome=json.loads(n.um("SELECT congelado c FROM processo_aplicado WHERE id=?", pid)["c"])["nome"]); t("P18 quem usa um processo, e em que versão", {x["quem_usa"] for x in u} >= {"post_para_cliente"} and all(x["versao"] for x in u), u)
t("P21 o que está em aberto, por setor", {x["setor"] for x in r("aberto_por_setor")} == {"Marketing", "sem setor"} or {x["setor"] for x in r("aberto_por_setor")} == {"Marketing"}, r("aberto_por_setor"))
n.lote(n.ins("resultado_teste", id="rt", ponto_id=po["id"], hook="Legenda dentro das regras", tentativa=1, passou=0, motivo="2.431 letras", etapas_devolvidas="[]")); t("P27 que testes rodaram num ponto", r("testes_dos_pontos", ponto=po["id"])[0]["motivo"] == "2.431 letras")
n.decidir(po["id"], True); l = n.um("SELECT * FROM ligacao_aplicada"); n.lote(n.muda("ligacao_aplicada", l, estado="esperando_data", comeca_em="2027-01-30")) if l else None; t("P31 as ligações que já podem começar", l and [x["ligacao"] for x in r("ligacoes_que_podem_comecar")] == [l["ligacao"]] and r("ligacoes_que_podem_comecar", hoje="2027-01-01") == [])
# ---------- as regras da 1.73 que ficaram com o motor
def barra(f):
    try: f(); return False
    except (sqlite3.IntegrityError, Exception) as x: return True
fx = n.um("SELECT * FROM fluxo"); 
def cria(tb, **v): return n.lote(n.ins(tb, "voce", **v))
cria("rotina", id="ro", fluxo_id=fx["id"], recorrencia=J({"tipo": "mensal", "dia": 1}), inicio="2027-01-01", ativa=1, recebe="{}"); cria("ocorrencia", rotina_id="ro", periodo="2027-01", fluxo_aplicado_id=fid)
t("R01 uma rotina nunca roda duas vezes no mesmo período", barra(lambda: cria("ocorrencia", rotina_id="ro", periodo="2027-01", fluxo_aplicado_id=fid)) and not barra(lambda: cria("ocorrencia", rotina_id="ro", periodo="2027-02", fluxo_aplicado_id=n.um("SELECT id FROM fluxo_aplicado WHERE id<>?", fid)["id"])))
sem = [x["nome"] for x in json.load(open(os.path.join(RAIZ, "motor", "modelo_motor.json")))["tabelas"] if x["tipo"] == "registro" and "excluido_em" not in [k["nome"] for k in x["cols"]]]; t("R12 nada se apaga de verdade no motor", not sem, sem)
t("R13 toda etapa criada está no histórico", n.um("SELECT count(*) c FROM etapa e WHERE NOT EXISTS (SELECT 1 FROM evento_historico h WHERE h.entidade='etapa' AND h.entidade_id=e.id AND h.acao='criar')")["c"] == 0)
t("R14 etapa do agente em andamento está sempre reservada", n.um("SELECT count(*) c FROM etapa WHERE quem='agente' AND estado='em_andamento' AND (reservada_ate IS NULL OR reservada_por_id IS NULL)")["c"] == 0)
# ---------- nenhuma varre uma tabela inteira que cresce
CRESCE = {"etapa", "processo_aplicado", "ponto_ancoragem", "execucao", "evento_historico", "evento_sistema", "item_sugestao", "resultado_teste", "ligacao_aplicada", "uso_peca", "item_validacao"}; varre = {}
import re
for k, (_, _, _, sql) in CONSULTAS.items():
    ap = dict((b, a) for a, b in re.findall(r"(?:FROM|JOIN)\s+(\w+)(?:\s+(?!WHERE|ON|JOIN|LEFT|CROSS|ORDER|GROUP)(\w+))?", sql))
    for (*_, d) in n.c.execute("EXPLAIN QUERY PLAN " + sql, D):
        m = re.match(r"SCAN (\w+)(?! USING (?:COVERING )?INDEX)", d)
        if m and ap.get(m[1], m[1]) in CRESCE: varre[k] = d
t(f"as {len(CONSULTAS)} consultas do motor acham pelo índice, sem ler a tabela inteira", not varre, varre)
VELHAS = {f"P{i:02}" for i in (1, 2, 3, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 27, 30, 31)}; t("cada uma das 16 perguntas do motor tem a sua consulta e a operação que a usa", {x for v in CONSULTAS.values() for x in re.findall(r"P\d\d", v[0])} == VELHAS)
print(f"{ok} de {tot}"); raise SystemExit(ok != tot)
