"""Testes do motor sobre o banco de verdade. Uso: python3 prova_motor.py [rodadas do caos]"""
import copy, json, random, re, sys, os, datetime as dt
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(os.path.dirname(AQUI),'formatos')]
from nucleo import Nucleo, Erro, Conflito, Queda, L, J
from pecas import *
ok = tot = 0; falhas = []
def t(nome, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", nome)
    if not c: falhas.append(nome)
def barra(f, txt=""):
    try: f(); return False
    except Erro as x: return txt in str(x)
def novo(*p, **k):
    n = Nucleo(**k)
    for x in p: n.publicar(copy.deepcopy(x))
    return n
def anda(n, gente, agente, funcoes=None, dias=0, max=400):
    """gente e agente: {apelido: função(recebido, etapa)}; None = ainda não respondeu."""
    parado = set()
    for _ in range(max):
        e = n.assumir()
        if e: sai = agente.get(e["apelido"], lambda r, e: {x["chave"]: f"<{x['chave']}>" for x in n.definicao(e)["entrega"]})(L(e["recebido"]), e); n.falhar(e["id"], "deu errado") if sai is None else n.entregar(e["id"], sai); continue
        if n.rodar_funcoes(funcoes or {}): continue
        fez = False
        for e in n.fila("pessoa"):
            if e["id"] in parado: continue
            f = gente.get(e["apelido"]); sai = f(L(e["recebido"]), e) if f else {x["chave"]: f"<{x['chave']}>" for x in n.definicao(e)["entrega"]}
            if sai is None: parado.add(e["id"]); continue
            n.entregar(e["id"], sai, "voce"); fez = True; break
        if fez: continue
        for o in n.q("SELECT * FROM ponto_ancoragem WHERE estado='aguardando_validacao' ORDER BY id"):
            if o["id"] in parado: continue
            f = gente.get(o["apelido"]); r = f(L(o["recebido"]) or {}, o) if f else {}
            if r is None: parado.add(o["id"]); continue
            if "recomeca_de" in r: n.decidir(o["id"], False, recomeca_de=r["recomeca_de"], motivo="refaz")
            else: n.decidir(o["id"], True, r)
            fez = True; break
        if fez: continue
        if dias: dias -= 1; n.hoje += dt.timedelta(days=1); n.relogio(); continue
        return
    raise AssertionError("não parou")
def coerente(n):
    """O que nunca pode acontecer, em qualquer situação."""
    r = []
    a = lambda nome, sql: n.q(sql) and r.append(nome)
    a("dois processos pela mesma ligação", "SELECT 1 FROM ligacao_aplicada WHERE estado='cumprida' AND processo_criado_id IS NULL")
    a("processo do bloco sem ligação que o criou", "SELECT 1 FROM processo_aplicado p WHERE bloco_aplicado_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM ligacao_aplicada l WHERE l.processo_criado_id=p.id) AND id<>(SELECT min(id) FROM processo_aplicado q WHERE q.bloco_aplicado_id=p.bloco_aplicado_id)")
    a("processo concluído com etapa aberta", "SELECT 1 FROM processo_aplicado p JOIN etapa e ON e.processo_id=p.id WHERE p.estado='concluido' AND e.estado NOT IN('concluida','dispensada')")
    a("bloco concluído com processo aberto", "SELECT 1 FROM bloco_aplicado f JOIN processo_aplicado p ON p.bloco_aplicado_id=f.id WHERE f.estado='concluido' AND p.estado IN('planejado','em_andamento')")
    a("duas etapas abertas no mesmo processo", "SELECT processo_id FROM etapa WHERE estado IN('pronta','em_andamento','esperando') GROUP BY 1 HAVING count(*)>1")
    a("etapa do agente em andamento sem reserva", "SELECT 1 FROM etapa WHERE estado='em_andamento' AND quem='agente' AND reservada_por_id IS NULL")
    a("mudança sem histórico", "SELECT 1 FROM etapa e WHERE versao_registro<>(SELECT count(*) FROM evento_historico h WHERE h.entidade='etapa' AND h.entidade_id=e.id)")
    a("duas versões aprovadas seguidas sem mudança", "SELECT 1 FROM entrega GROUP BY processo_id HAVING count(*)>1")
    a("chave estrangeira quebrada", "PRAGMA foreign_key_check")
    return r
TODOS = (POST, AVALIA, ALTERA, PUBLICA, F_CLIENTE, F_INTERNO)
CLI = {"tabela": "cliente", "id": "c1"}
arte = lambda k=[0]: None
def artista():
    k = [0]
    def f(r, e): k[0] += 1; return {"arquivos": [f"v{k[0]}_{i}.png" for i in range(8)]}
    return f
# ---------- o caminho normal
n = novo(*TODOS); resp = iter(["mudanca_na_arte", "mudanca_na_arte", "aprovado"]); visto = {}
G = {"resposta": lambda r, o: {"resposta": next(resp), "comentario": "aumentar o logo"}, "publicar": lambda r, e: visto.update(r) or {"link": "http://x"}}; ar = artista(); A = {"arte": ar, "ajustar": ar, "legenda": lambda r, e: {"legenda": "Oi!"}}
fid = n.aplicar_bloco("post_para_cliente", {"tema": "sono", "cliente": CLI}, assunto_entidade="cliente", assunto_id="c1"); anda(n, G, A)
ent = n.q("SELECT * FROM entrega ORDER BY versao"); F = n.um("SELECT * FROM bloco_aplicado")
t("post para cliente chega ao fim com três versões", F["estado"] == "concluido" and [e["versao"] for e in ent] == [1, 2, 3] and [e["situacao"] for e in ent] == ["mudanca_pedida", "mudanca_pedida", "aprovada"])
t("Publicar recebe a versão aprovada e a legenda guardada no bloco", visto["arquivos"][0] == "v3_0.png" and visto["legenda"] == "Oi!")
t("uma peça de 8 arquivos é uma versão só", len(L(ent[-1]["itens"])["arquivos"]) == 8)
t("cada alteração foi um processo novo", n.um("SELECT count(*) k FROM processo_aplicado WHERE lugar='alterar'")["k"] == 2)
t("dá para achar todo o trabalho de um registro", n.um("SELECT count(*) k FROM processo_aplicado WHERE assunto_entidade='cliente' AND assunto_id='c1'")["k"] == 7)
t("nada incoerente no banco", coerente(n) == [])
n = novo(*TODOS); fid = n.aplicar_bloco("post_da_empresa", {"tema": "x"}); anda(n, {}, {}); t("o mesmo processo serve num bloco sem cliente", n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido" and coerente(n) == [])
n = novo(POST); pid = n.aplicar_processo("post_estatico", {"tema": "x"}); anda(n, {}, {}); t("um processo roda sozinho, sem bloco, e deixa a entrega", n.um("SELECT estado FROM processo_aplicado")["estado"] == "concluido" and n.um("SELECT versao FROM entrega")["versao"] == 1)
# ---------- a padaria, no mesmo motor
n = novo(ENCOMENDA, PRODUZ, COBRA, F_PADARIA); tt = []
n.aplicar_bloco("encomenda", {"contato": {"tabela": "contato", "id": "a"}}); anda(n, {"anotar": lambda r, e: {"itens": [{"n": "bolo", "v": 80}, {"n": "pão", "v": 20}, {"n": "torta", "v": 60}], "para_quando": "2027-02-01"}, "gravar": lambda r, o: tt.append(r["total"]) or {}}, {}, {"calcular_valores": lambda r: {"total": sum(i["v"] for i in r["itens"])}})
t("a padaria roda no mesmo motor: 3 itens feitos e R$ 160 a receber", n.um("SELECT count(*) k FROM processo_aplicado WHERE lugar='fazer' AND estado='concluido'")["k"] == 3 and tt == [160] and n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido" and coerente(n) == [])
# ---------- vários itens, espera e encontro
E1 = lambda ap, r, en, q="agente", **k: {"apelido": ap, "nome": ap, "quem": q, "recebe": r, "entrega": en, **k}
P1 = lambda nome, rec, ets, **k: {"peca": "processo", "nome": nome, "recebe": rec, "etapas": ets, **k}
LG = lambda a, b, tipo="termino_inicio", folga=0, res="pronto", **k: {"de": a, "resultado": res, "para": b, "tipo": tipo, "folga_dias": folga, **k}
FL = lambda nome, rec, com, nos, ligs, **k: {"peca": "bloco", "nome": nome, "recebe": rec, "comeca_em": com, "comeca_com": [{"tipo": "manual"}], "nos": nos, "ligacoes": ligs, **k}
NO = lambda i, p=None, **k: {"id": i, "processo": p or i, **k}
MES = [P1("agenda", [], [E1("a", {}, [D("temas", "lista")])]), P1("post", [R("tema", "texto")], [E1("leg", {"t": "{{recebe.tema}}"}, [D("legenda", "texto")], compartilha=["legenda"]), E1("arte", {"l": "{{leg.legenda}}"}, [D("arq", "arquivo")])]),
 P1("aval", [R("arq", "arquivo")], [E1("av", {"q": "{{recebe.arq}}"}, [D("r", "opcao"), D("c", "texto_longo")], "pessoa", ponto=True)], resultados=["sim", "nao"], resultado_de=["av", "r"], avalia={"aprova_quando": ["sim"]}), P1("muda", [R("c", "texto_longo")], [E1("m", {"c": "{{recebe.c}}"}, [D("arq", "arquivo")])]),
 P1("pub", [R("arq", "arquivo"), R("legenda", "texto")], [E1("p", {"x": "{{recebe.arq}}", "y": "{{recebe.legenda}}"}, [D("link", "link")])]), P1("relatorio", [R("links", "lista")], [E1("rel", {"l": "{{recebe.links}}"}, [D("t", "texto")])])]
FMES = FL("mes", [], "agenda", [NO("agenda"), NO("post"), NO("aval", avalia="post"), NO("muda", versao_de="post"), NO("pub"), NO("relatorio", espera="todos_os_itens")],
 [LG("agenda", "post", para_cada="{{de.temas}}", passa={"tema": "{{item}}"}), LG("post", "aval", passa={"arq": "{{de.arq}}"}), LG("aval", "muda", res="nao", passa={"c": "{{de.c}}"}), LG("muda", "aval", passa={"arq": "{{de.arq}}"}), LG("aval", "pub", res="sim", passa={"arq": "{{aprovada.post.arq}}", "legenda": "{{bloco.legenda}}"}), LG("pub", "relatorio", passa={"links": "{{de.link}}"})], compartilhado=[{"chave": "legenda", "tipo": "texto", "grava": ["post"], "le": ["pub"]}])
def mes(queda=None, ordem="BDAC", nega="A"):
    n = novo(*MES, FMES, queda=None); n.queda = queda; pub = []; vez = {}; rel = []
    aber = set()
    def av(r, o):
        x = r["q"][-1]
        if x not in aber: return None
        vez[x] = vez.get(x, 0) + 1; return {"r": "nao" if x in nega and vez[x] == 1 else "sim", "c": "mudar " + x}
    A = {"a": lambda r, e: {"temas": list(ordem)}, "leg": lambda r, e: {"legenda": "leg " + r["t"]}, "arte": lambda r, e: {"arq": "arte " + r["l"][-1]}, "m": lambda r, e: {"arq": "nova " + r["c"][-1]}, "p": lambda r, e: pub.append((r["x"], r["y"])) or {"link": "http " + r["x"]}, "rel": lambda r, e: rel.append(r["l"]) or {"t": "ok"}}
    return n, av, A, aber, pub, rel
n, av, A, aber, pub, rel = mes(); n.aplicar_bloco("mes")
for x in "CADB": anda(n, {"av": av}, A); aber.add(x)
antes = list(rel); anda(n, {"av": av}, A)
t("quatro posts num bloco, com respostas fora de ordem: cada um publica a sua arte e a sua legenda", sorted(pub) == [("arte B", "leg B"), ("arte C", "leg C"), ("arte D", "leg D"), ("nova A", "leg A")])
t("o relatório espera os quatro, sai uma vez só e vem na ordem da agenda", antes == [] and rel == [["http arte B", "http arte D", "http nova A", "http arte C"]] and coerente(n) == [])
n, av, A, aber, pub, rel = mes(ordem=""); n.aplicar_bloco("mes"); anda(n, {}, A); t("agenda vazia não trava: o bloco termina", n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido")
S = lambda nome, *rec, q="agente", dias=0: P1(nome, [R(r, "texto", False) for r in rec], [E1("e", {r: "{{recebe.%s}}" % r for r in rec}, [D("s", "texto")], q, duracao_dias=dias)])
JUNTA = FL("junta", [], "ini", [NO("ini"), NO("foto"), NO("texto"), NO("site", espera="todos")], [LG("ini", "foto"), LG("ini", "texto"), LG("foto", "site", passa={"f": "{{de.s}}"}), LG("texto", "site", passa={"x": "{{de.s}}"})])
n = novo(S("ini"), S("foto", q="pessoa"), S("texto"), S("site", "f", "x"), JUNTA); n.aplicar_bloco("junta"); rec = []; v = {"e": lambda r, e: None}; anda(n, v, {}); meio = n.um("SELECT count(*) k FROM processo_aplicado WHERE lugar='site'")["k"]
anda(n, {}, {"e": lambda r, e: rec.append(r) or {"s": "z"}}); t("um encontro espera os dois lados e junta o que cada um trouxe", meio == 0 and rec == [{"f": "<s>", "x": "<s>"}] and n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido")
def dupla(ordem): # o texto sai duas vezes e a foto também; tem de dar dois sites, em qualquer ordem
    n = novo(S("ini"), P1("duas", [], [E1("d", {}, [D("s", "texto")])]), S("foto", q="pessoa"), S("texto", q="pessoa"), S("site", "f", "x"), FL("j2", [], "ini", [NO("ini"), NO("duas"), NO("foto"), NO("texto"), NO("site", espera="todos")], [LG("ini", "duas"), LG("ini", "foto"), LG("ini", "texto"), LG("duas", "foto"), LG("duas", "texto"), LG("foto", "site", passa={"f": "{{de.s}}"}), LG("texto", "site", passa={"x": "{{de.s}}"})])); n.aplicar_bloco("j2"); anda(n, {"e": lambda r, e: None}, {}); c = {"foto": 0, "texto": 0}; got = []
    for l in ordem:
        l = {"F": "foto", "T": "texto"}[l]; e = n.um("SELECT e.id FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id WHERE p.lugar=? AND e.estado='pronta' ORDER BY e.id", l); c[l] += 1; n.entregar(e["id"], {"s": f"{l}{c[l]}"}, "voce"); anda(n, {"e": lambda r, e: None}, {"e": lambda r, e: got.append((r["f"], r["x"])) or {"s": "k"}})
    return sorted(got), n.um("SELECT estado FROM bloco_aplicado")["estado"]
t("se os dois lados chegam duas vezes, formam pares, e a ordem não muda o resultado", all(dupla(o) == ([("foto1", "texto1"), ("foto2", "texto2")], "concluido") for o in ("FFTT", "FTFT", "TTFF", "TFFT")))
# ---------- os quatro tipos de ligação e a folga
def par(tipo, folga, da=0):
    k = S("a", q="pessoa", dias=da), S("b", q="pessoa"), S("z"); f = FL("par", [], "z", [NO("z"), NO("a"), NO("b")], [LG("z", "a"), *([LG("a", "b", tipo, folga)] if tipo[-6:] == "inicio" else [LG("z", "b"), LG("a", "b", tipo, folga)])])
    n = novo(*k, f); n.aplicar_bloco("par"); anda(n, {"e": lambda r, e: None}, {}); return n
est = lambda n, l: (lambda r: r and r["e"])(n.um("SELECT e.estado e FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id WHERE p.lugar=?", l))
def faz(n, l): e = n.um("SELECT e.id FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id WHERE p.lugar=?", l); n.entregar(e["id"], {"s": "k"}, "voce")
def passa(n, d):
    for _ in range(d): n.hoje += dt.timedelta(days=1); n.relogio()
n = par("termino_inicio", 2); faz(n, "a"); a0 = est(n, "b"); passa(n, 1); a1 = est(n, "b"); passa(n, 1); t("término com início, folga de 2 dias: começa no dia certo", (a0, a1, est(n, "b")) == (None, None, "pronta"))
n = par("inicio_inicio", 1); a0 = est(n, "b"); passa(n, 1); t("início com início, folga de 1 dia: começa com o outro ainda aberto", a0 is None and est(n, "b") == "pronta" and est(n, "a") == "pronta")
n = par("termino_termino", 0); a0 = est(n, "b"); faz(n, "a"); t("término com término: só pode terminar depois do outro", a0 == "esperando" and est(n, "b") == "pronta")
n = par("inicio_termino", 3); a0 = est(n, "b"); passa(n, 3); t("início com término, folga de 3 dias: libera o fim no dia certo", a0 == "esperando" and est(n, "b") == "pronta")
n = par("termino_inicio", -2, da=5); a0 = est(n, "b"); passa(n, 3); t("folga negativa: começa 2 dias antes do fim previsto do outro", a0 is None and est(n, "b") == "pronta" and est(n, "a") == "pronta")
# ---------- refazer, versões e o que já está rodando
n = novo(*TODOS); vez = [0]; n.aplicar_bloco("post_da_empresa", {"tema": "x"})
def rev(r, o): vez[0] += 1; return {"recomeca_de": "arte"} if vez[0] == 1 else {}
anda(n, {"revisao": rev}, {"arte": artista()}); en = n.q("SELECT * FROM entrega"); t("refazer antes da entrega não cria versão, e vale o arquivo novo", len(en) == 1 and L(en[0]["itens"])["arquivos"][0] == "v2_0.png")
o = n.um("SELECT id FROM ponto_ancoragem"); t("depois da entrega não se reabre", barra(lambda: n.decidir(o["id"], False, recomeca_de="arte"), "já terminou"))
n = novo(*TODOS); n.aplicar_bloco("post_da_empresa", {"tema": "x"}); p2 = copy.deepcopy(POST); p2["etapas"] = p2["etapas"][:1] + p2["etapas"][2:]; p2["etapas"][1]["recebe"] = {}; f2 = copy.deepcopy(F_INTERNO)
t("mudar um processo de um jeito que quebra o bloco é percebido ao salvar o bloco", (n.publicar(p2), barra(lambda: n.publicar(f2), "não compartilha"))[1])
anda(n, {}, {}); t("o que já está rodando não muda quando você altera o processo", n.um("SELECT count(*) k FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id WHERE p.lugar='criar'")["k"] == 3 and n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido")
# ---------- agente: falha, limite de uso, reserva
n = novo(P1("w", [], [E1("e", {}, [D("s", "texto")], tentativas=2)])); n.aplicar_processo("w"); e = n.assumir(); n.falhar(e["id"], "x"); q1 = n.um("SELECT quem FROM etapa")["quem"]; e = n.assumir(); n.falhar(e["id"], "x"); t("o agente falha: tenta de novo até o limite e depois passa para você", q1 == "agente" and n.um("SELECT quem,estado FROM etapa") == {"quem": "pessoa", "estado": "pronta"} and n.um("SELECT estado FROM processo_aplicado")["estado"] == "em_andamento")
def lim(regra, quais):
    n = novo(P1("w", [], [E1("e", {}, [D("s", "texto")], modelo={"lista": ["a1", "a2"], "se_acabar": regra})]))
    for x in ("a1", "a2"): n.lote(n.ins("conexao", nome=x, tipo="modelo", servico=x, sem_limite_ate="2027-01-05T00:00:00.000Z" if x in quais else None))
    n.aplicar_processo("w"); return n, n.assumir()
n, e = lim("trocar", ["a1"]); x = n.um("SELECT * FROM execucao"); t("acabou o limite: troca de agente e registra a troca", e["usa"] == "a2" and x["no_lugar_de"] == "a1" and x["motivo_troca"])
n, e = lim("esperar", ["a1"]); a0 = est2 = n.um("SELECT estado FROM etapa")["estado"]; passa(n, 1); t("esperar: não troca e volta sozinho quando o limite renova", e is None and a0 == "esperando" and n.assumir()["usa"] == "a1")
n, e = lim("trocar_depois_esperar", ["a1", "a2"]); passa(n, 1); t("troca e, se nenhum pode, espera", e is None and n.assumir()["usa"] == "a1")
n, e = lim("trocar", ["a1", "a2"]); passa(n, 2); t("só trocar, e nenhum pode: fica com você, com aviso", e is None and n.um("SELECT estado,espera_ate FROM etapa") == {"estado": "esperando", "espera_ate": None})
n = novo(P1("w", [], [E1("e", {}, [D("s", "texto")])])); n.aplicar_processo("w"); e = n.assumir(); a = n.assumir(); passa(n, 1); t("dois agentes não pegam a mesma etapa; reserva vencida volta para a fila", a is None and n.assumir()["id"] == e["id"])
t("entrega fora do formato é recusada e nada é gravado", barra(lambda: n.entregar(e["id"], {}), "falta entregar") and n.um("SELECT estado FROM etapa")["estado"] == "em_andamento")
n.entregar(e["id"], {"s": "1"}); k = n.um("SELECT count(*) k FROM execucao WHERE resultado='entregue'")["k"]; n.entregar(e["id"], {"s": "1"}); t("entregar duas vezes a mesma coisa não duplica", n.um("SELECT count(*) k FROM execucao WHERE resultado='entregue'")["k"] == k == 1)
# ---------- porteiro
def serv(ac="alterar", rep=False, efeito="altera", lib=True):
    n = novo(P1("w", [], [E1("e", {}, [D("s", "texto")], conexoes={"api": [{"conexao": "frete", "acoes": ["alterar", "apagar"]}]})])); c = n.id("c"); n.lote(n.ins("conexao", id=c, nome="frete", tipo="api", servico="Frete", estado="funcionando")); n.lote(n.ins("acao_conexao", conexao_id=c, nome="alterar", efeito=efeito, liberada=int(lib), aceita_repeticao=int(rep)) + n.ins("acao_conexao", conexao_id=c, nome="consultar", efeito="le", liberada=1)); n.aplicar_processo("w"); return n, n.assumir()["id"]
n, e = serv(); feito = []; r1 = n.chamar(e, "frete", "alterar", lambda k: feito.append(k) or {"ok": 1}); r2 = n.chamar(e, "frete", "alterar", lambda k: feito.append(k)); t("pedido repetido ao serviço de fora não é feito duas vezes", r1 == r2 and len(feito) == 1)
t("ação que não está no cadastro é barrada e fica registrada", barra(lambda: n.chamar(e, "frete", "apagar", None), "não está no cadastro") and n.um("SELECT estado FROM chamada WHERE pedido='frete.apagar'")["estado"] == "barrada")
t("ação liberada na empresa mas não na etapa é barrada", barra(lambda: n.chamar(e, "frete", "consultar", None), "não liberou"))
n, e = serv(lib=False); t("ação nova começa bloqueada", barra(lambda: n.chamar(e, "frete", "alterar", None), "bloqueada"))
def some(k): feito.append(k); raise TimeoutError()
n, e = serv(); feito = []; barra(lambda: n.chamar(e, "frete", "alterar", some)); b = barra(lambda: n.chamar(e, "frete", "alterar", some), "confira"); t("o serviço não respondeu e não aceita repetição: não repete sozinho e chama você", b and len(feito) == 1 and n.um("SELECT estado FROM chamada")["estado"] == "incerta")
n, e = serv(rep=True); feito = []; barra(lambda: n.chamar(e, "frete", "alterar", some)); n.chamar(e, "frete", "alterar", lambda k: feito.append(k) or {}); t("se o serviço aceita repetição, repete com a mesma identificação", len(feito) == 2 and feito[0] == feito[1])
n, e = serv(efeito="sensivel"); feito = []; b = barra(lambda: n.chamar(e, "frete", "alterar", lambda k: feito.append(k) or {}), "autorização") and not feito; n.autorizar(n.um("SELECT id FROM chamada")["id"]); n.chamar(e, "frete", "alterar", lambda k: feito.append(k) or {}); t("ação sensível espera a sua autorização", b and len(feito) == 1)
# ---------- esquema e conexão desligados
n = novo(ENCOMENDA); n.lote(n.ins("esquema_instalado", nome="produto_servico", categoria="essencial", ligado=0)); n.aplicar_processo("anotar_encomenda", {"contato": "a"}); a0 = n.um("SELECT estado,espera_por FROM etapa"); q = n.um("SELECT * FROM esquema_instalado"); n.lote(n.muda("esquema_instalado", q, ligado=1)); n.relogio()
t("esquema desligado: a etapa espera; ligou, continua", a0 == {"estado": "esperando", "espera_por": "esquema_desligado"} and n.um("SELECT estado FROM etapa")["estado"] == "pronta")
t("antes de desligar, dá para saber o que para", [x["onde"] for x in n.q("SELECT onde FROM uso_peca WHERE peca='tabela' AND peca_nome='produto_servico'")] == ["anotar"])
n = novo(); n.instalar_esquema("Contatos", "essencial"); n.instalar_esquema("Contratos", "livre", ["Contatos"]); t("um esquema essencial não pode depender de um livre", barra(lambda: n.instalar_esquema("X", "essencial", ["Contratos"]), "não pode depender") and barra(lambda: n.instalar_esquema("Y", "livre", ["Nada"]), "falta instalar"))
pf = P1("w", [], [E1("e", {}, [D("s", "texto")], funcoes=[{"funcao": "ultimos"}], conexoes={"tabelas": [{"conexao": "itens", "acoes": ["ler"]}], "rag": [{"conexao": "busca", "acoes": ["buscar"], "opcional": True}]})]); n = novo(); a0 = n.publicar(copy.deepcopy(pf)); fi = n.id("f")
n.lote(n.ins("funcao", id=fi, nome="ultimos", faz="x")); vf = n.id("v"); n.lote(n.ins("versao_funcao", id=vf, funcao_id=fi, numero=1, definicao=J({"precisa": [{"tipo": "tabelas", "conexao": "itens", "acao": "ler"}]}))); b0 = barra(lambda: n.publicar(copy.deepcopy(pf)), "não foi aprovada"); v0 = n.um("SELECT * FROM versao_funcao"); n.lote(n.muda("versao_funcao", v0, estado="aprovada", testada_em=n.agora(), aprovada_em=n.agora())); c0 = n.publicar(copy.deepcopy(pf)) == []; pf["etapas"][0]["conexoes"].pop("tabelas")
t("função: avisa se falta instalar, recusa se não foi aprovada ou se a etapa não liberou o que ela usa", a0 and b0 and c0 and barra(lambda: n.publicar(pf), "não liberou"))
def cone(op): return P1("w", [], [E1("e", {}, [D("s", "texto")], conexoes={"rag": [{"conexao": "busca", "acoes": ["buscar"], "opcional": op}]})])
def liga(op): n = novo(cone(op)); n.lote(n.ins("conexao", nome="busca", tipo="rag", servico="x", ligada=0)); n.aplicar_processo("w"); return n
n1, n2 = liga(True), liga(False); e2 = n2.um("SELECT estado FROM etapa")["estado"]; k = n2.um("SELECT * FROM conexao"); n2.lote(n2.muda("conexao", k, ligada=1)); n2.relogio()
t("conexão opcional desligada não segura a etapa; a obrigatória segura e depois libera", (n1.um("SELECT estado FROM etapa")["estado"], e2, n2.um("SELECT estado FROM etapa")["estado"]) == ("pronta", "esperando", "pronta"))
n = novo(P1("w", [], [E1("e", {}, [D("arq", "arquivo")])])); n.lote(n.ins("conexao", nome="disco", tipo="arquivos", servico="x")); n.aplicar_processo("w"); e = n.assumir(); n.entregar(e["id"], {"arq": "z1"}, arquivos=[{"conexao": "disco", "id": "z1", "nome": "arte.png", "marca": "aa"}]); k = n.um("SELECT id FROM entrega")["id"]
t("arquivo trocado depois da aprovação é percebido", n.conferir_arquivos(k, lambda i: "aa") and barra(lambda: n.conferir_arquivos(k, lambda i: "bb"), "mudou depois"))
f = copy.deepcopy(F_CLIENTE); f["ligacoes"] = f["ligacoes"][:1]; n = novo(POST, AVALIA, ALTERA, PUBLICA); f["nos"] = f["nos"][:2]; f["compartilhado"] = []; n.publicar(f); n.aplicar_bloco("post_para_cliente", {"tema": "x", "cliente": CLI}); anda(n, {"resposta": lambda r, o: {"resposta": "mudanca_na_arte"}}, {}); t("resultado sem ligação não começa nada", n.um("SELECT count(*) k FROM processo_aplicado")["k"] == 2 and n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido")
# ---------- pedidos que vieram dos processos reais
n = novo(P1("w", [], [E1("a", {}, [D("s", "texto")], "pessoa"), E1("b", {"x": "{{a.s}}"}, [D("s", "texto")], depois_de_dias=3)])); n.aplicar_processo("w"); passa(n, 2); e = n.um("SELECT id FROM etapa WHERE apelido='a'"); n.entregar(e["id"], {"s": "1"}, "voce"); q = lambda: n.um("SELECT estado,espera_por FROM etapa WHERE apelido='b'"); a0 = q(); passa(n, 2); a1 = q(); passa(n, 1)
t("uma etapa pode esperar 3 dias depois da anterior, contados do dia em que ela terminou", a0 == a1 == {"estado": "esperando", "espera_por": "data"} and q()["estado"] == "pronta")
LI = P1("lista", [], [E1("m", {}, [D("itens", "lista")]), E1("pt", {"itens": "{{m.itens}}"}, [D("aprovar", "lista"), D("recusar", "lista"), D("decisoes", "json")], "pessoa", ponto=True, decide_por_item={"lista": "itens", "opcoes": ["aprovar", "recusar"], "exige_motivo": ["recusar"]})], entrega=[dict(D("aprovados", "lista"), de="pt", chave="aprovar")])
n = novo(LI, P1("um", [R("i", "texto")], [E1("z", {"i": "{{recebe.i}}"}, [D("s", "texto")])]), FL("cada", [], "l", [NO("l", "lista"), NO("u", "um")], [LG("l", "u", para_cada="{{de.aprovar}}", passa={"i": "{{item}}"})])); n.aplicar_bloco("cada"); fz = []
anda(n, {"pt": lambda r, o: None}, {"m": lambda r, e: {"itens": ["A", "B", "C"]}}); o = n.um("SELECT id FROM ponto_ancoragem")["id"]; de_ = lambda *x: {"decisoes": [{"decisao": a, "motivo": b} for a, b in x]}
b1 = barra(lambda: n.decidir(o, True, de_(("aprovar", None))), "faltam decisões"); b2 = barra(lambda: n.decidir(o, True, de_(("aprovar", None), ("recusar", None), ("aprovar", None))), "falta o motivo"); n.decidir(o, True, de_(("aprovar", None), ("recusar", "fora do tema"), ("aprovar", None))); anda(n, {}, {"z": lambda r, e: fz.append(r["i"]) or {"s": "ok"}})
t("num ponto com lista, você decide item por item; só os aprovados seguem, e a recusa pede o motivo", b1 and b2 and fz == ["A", "C"] and coerente(n) == [])
# caminhos diferentes são processos encadeados, e não etapas puladas
prep=P1("preparar_post",[R("tema","texto")],[E1("texto",{"t":"{{recebe.tema}}"},[D("legenda","texto")],compartilha=["legenda"]),E1("ficha",{"l":"{{texto.legenda}}"},[D("ficha","texto_longo")]),E1("ok",{"ficha":"{{ficha.ficha}}"},[D("foto","opcao"),D("ficha","texto_longo")],"pessoa",ponto=True)],entrega=[dict(D("ficha","texto_longo"),de="ok")],resultados=["foto_gerada","foto_pronta"],resultado_de=["ok","foto"])
ger=P1("gerar_foto",[R("ficha","texto_longo")],[E1("prompt",{"f":"{{recebe.ficha}}"},[D("prompt","texto_longo")]),E1("gerar",{"p":"{{prompt.prompt}}"},[D("imagens","arquivo")],"pessoa")])
esc=P1("escolher_foto",[R("ficha","texto_longo")],[E1("escolher",{"f":"{{recebe.ficha}}"},[D("imagens","arquivo")],"pessoa")])
mon=P1("montar_post",[R("imagens","arquivo"),R("legenda","texto")],[E1("montar",{"i":"{{recebe.imagens}}","l":"{{recebe.legenda}}"},[D("arquivos","arquivo")])])
fl=FL("post",[R("tema","texto")],"p",[NO("p","preparar_post"),NO("g","gerar_foto"),NO("e","escolher_foto"),NO("m","montar_post")],[LG("p","g",res="foto_gerada",passa={"ficha":"{{de.ficha}}"}),LG("p","e",res="foto_pronta",passa={"ficha":"{{de.ficha}}"}),*[LG(x,"m",passa={"imagens":"{{de.imagens}}","legenda":"{{bloco.legenda}}"}) for x in "ge"]],compartilhado=[{"chave":"legenda","tipo":"texto","grava":["p"],"le":["m"]}])
def cam(r): n = novo(prep, ger, esc, mon, fl); n.aplicar_bloco("post", {"tema": "x"}); anda(n, {"ok": lambda a, o: {"foto": r}}, {}); return [x["lugar"] for x in n.q("select lugar from processo_aplicado order by id")], n.um("select estado from bloco_aplicado")["estado"]
t("com ou sem foto gerada: caminhos diferentes por processos encadeados, sem pular etapa", cam("foto_gerada") == (["p", "g", "m"], "concluido") and cam("foto_pronta") == (["p", "e", "m"], "concluido"))
# ---------- bloco parado e dispensa
n = novo(S("ini"), S("foto", q="pessoa"), S("texto"), S("site", "f", "x"), JUNTA); fid = n.aplicar_bloco("junta"); anda(n, {"e": lambda r, e: None}, {}); p = n.um("SELECT id FROM processo_aplicado WHERE lugar='foto'"); n.dispensar(p["id"], "sem foto"); F = n.um("SELECT * FROM bloco_aplicado")
t("se um lado do encontro foi dispensado, o bloco não trava calado: avisa", F["estado"] == "em_andamento" and F["parado_desde"] and n.um("SELECT count(*) k FROM evento_sistema WHERE tipo='bloco_parado'")["k"] == 1)
n.ajustar_bloco(fid, "seguir_ligacao", "site@0", "vai sem foto"); anda(n, {}, {}); t("e você pode mandar seguir com o que chegou", n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido" and coerente(n) == [])
# ---------- conferências ao salvar
n = novo(POST, AVALIA, ALTERA, PUBLICA)
def ruim(m, base=F_CLIENTE): x = copy.deepcopy(base); m(x); return lambda: n.publicar(x)
casos = [(lambda x: x["ligacoes"][1].update(resultado="talvez"), "não tem o resultado"), (lambda x: x["ligacoes"][0].update(passa={}), "precisa de peca"), (lambda x: x["ligacoes"][0].update(passa={"peca": "{{recebe.tema}}"}), "não combina"), (lambda x: x["compartilhado"][0].update(le=["criar"]), "não pode ler"), (lambda x: x["compartilhado"][0].update(grava=["alterar"]), "não compartilha"), (lambda x: x["ligacoes"].pop(0), "nada começa"), (lambda x: x["ligacoes"][0].update(folga_dias=-1), "não pode esperar a entrega"), (lambda x: x["nos"][1].pop("avalia"), "ninguém avalia"), (lambda x: x["recebe"].pop(0), "não recebe tema"), (lambda x: x["nos"][2].update(versao_de="nada"), "não existe"), (lambda x: x["ligacoes"].append(dict(x["ligacoes"][0])), "repetida"), (lambda x: x["nos"][1].update(espera="todos"), "qual vale")]
for m, x in casos:
    try: ruim(m)(); print("  aceitou:", x)
    except Erro as e: x in str(e) or print("  esperava", x, "veio", e)
t(f"{len(casos)} blocos montados errado são recusados, cada um com o seu motivo", all(barra(ruim(m), x) for m, x in casos))
def olha(x): x["etapas"][0]["recebe"]["legenda"] = "{{bloco.legenda}}"
t("o processo não enxerga o bloco", barra(ruim(olha, PUBLICA), "não enxerga"))
n = novo(S("a"), S("b")); t("volta sem decisão de pessoa só avisa", n.publicar(FL("v", [], "a", [NO("a"), NO("b")], [LG("a", "b"), LG("b", "a")])) != [])
nivel = novo(S("a"), FL("longo", [], "n0", [NO(f"n{i}", "a") for i in range(60)], [LG(f"n{i}", f"n{i+1}") for i in range(59)])); nivel.aplicar_bloco("longo"); anda(nivel, {}, {}); t("uma corrente de 60 processos vai até o fim: não há limite", nivel.um("SELECT count(*) k FROM processo_aplicado WHERE estado='concluido'")["k"] == 60)
# ---------- rotina
n = novo(*TODOS); f = n.um("SELECT id FROM bloco WHERE nome='post_da_empresa'"); n.lote(n.ins("rotina", bloco_id=f["id"], recebe=J({"tema": "s"}), recorrencia=J({"tipo": "semanal"}), inicio="2027-01-01")); [n.relogio() for _ in range(3)]; passa(n, 14); t("rotina semanal: uma vez por semana, mesmo com o relógio rodando várias vezes", n.um("SELECT count(*) k FROM bloco_aplicado")["k"] == 3)
# ---------- 2.2: o context e o centralizador de cada assunto
NO1 = lambda i, p: {"id": i, "processo": p}
BL = lambda nome, rec, proc, regras: {"peca": "bloco", "nome": nome, "recebe": rec, "comeca_em": "x", "comeca_com": [{"tipo": "manual"}], "nos": [NO1("x", proc)], "ligacoes": [], "regras": regras}
PONTO = lambda ap, rec, en, **k: dict(E1(ap, rec, en, "pessoa"), ponto=True, **k)
PI = P1("fazer_identidade", [R("quem", "referencia")], [E1("criar", {"q": "{{recebe.quem}}"}, [D("arquivos", "arquivo")]), PONTO("aprovar", {"arquivos": "{{criar.arquivos}}"}, [D("arquivos", "arquivo")])])
PM = P1("planejar_periodo", [R("quem", "referencia")], [E1("planejar", {"q": "{{recebe.quem}}"}, [D("pecas", "lista")])])
PP = P1("fazer_peca", [R("tema", "texto"), R("identidade", "json")], [E1("criar", {"t": "{{recebe.tema}}", "i": "{{recebe.identidade}}"}, [D("arquivos", "arquivo")])])
PS = P1("fazer_site", [R("quem", "referencia")], [E1("montar", {"q": "{{recebe.quem}}"}, [D("arquivos", "arquivo")])])
PJ = P1("juntar", [R("pecas", "json")], [E1("juntar", {"p": "{{recebe.pecas}}"}, [D("arquivos", "arquivo")])])
B_ID = BL("b_identidade", [R("quem", "referencia")], "fazer_identidade", {"recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"fatos": ["identidade_aprovada"]}, "tempo_estimado_dias": 5})
B_MES = BL("b_planejar", [R("quem", "referencia")], "planejar_periodo", {"precisa_de": ["identidade_aprovada"], "recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"fatos": ["plano_aprovado"], "itens": [{"bloco": "b_peca", "para_cada": "pecas", "passa": {"tema": "{{cada}}"}}]}, "tempo_estimado_dias": 2})
B_PECA = BL("b_peca", [R("tema", "texto"), R("identidade", "json")], "fazer_peca", {"precisa_de": ["identidade_aprovada", "plano_aprovado"], "recebe": {"tema": "{{item.tema}}", "identidade": "{{fato.identidade_aprovada}}"}, "tempo_estimado_dias": 1})
B_SITE = BL("b_site", [R("quem", "referencia")], "fazer_site", {"precisa_de": ["identidade_aprovada"], "recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"fatos": ["site_pronto"]}, "tempo_estimado_dias": 3})
PSOLTO = P1("solto", [], [E1("fazer", {}, [D("s", "texto")])]); B_SOLTO = BL("b_solto", [], "solto", {"tempo_estimado_dias": 1})
B_JUNTA = BL("b_juntar", [R("pecas", "json")], "juntar", {"precisa_de": ["pecas_prontas"], "chega_de_outro_assunto": ["pecas_prontas"], "recebe": {"pecas": "{{fato.pecas_prontas}}"}, "tempo_estimado_dias": 1})
C22 = (PI, PM, PP, PS, PJ, B_ID, B_MES, B_PECA, B_SITE, B_JUNTA, PSOLTO, B_SOLTO)
def novo22():
    n = novo(*C22); n.receita("site", ["b_identidade", "b_site"]); n.receita("social", ["b_identidade", ("b_planejar", "por_periodo")]); return n
CLI1 = ("cliente", "c1"); P_1, P_2 = {"tabela": "acordo", "id": "a1"}, {"tabela": "acordo", "id": "a2"}
sit = lambda n, cid: sorted((n.um("SELECT nome FROM bloco WHERE id=?", x["bloco_id"])["nome"], x["periodo"] or "", x["situacao"]) for x in n.q("SELECT * FROM mh_item WHERE centralizador_id=?", cid))
n = novo22(); cid = n.abrir_centralizador(*CLI1, de_fora=True)
cr, at = n.aplicar_receita(cid, "site", pedido=P_1); s0 = sit(n, cid)
t("a receita grava os itens do pedido, e o que já pode começa na hora", cr == ["b_identidade", "b_site"] and s0 == [("b_identidade", "", "em_andamento"), ("b_site", "", "aguardando")])
t("aplicar a mesma receita no mesmo pedido de novo não duplica nada", n.aplicar_receita(cid, "site", pedido=P_1) == ([], []) and len(n.q("SELECT 1 FROM mh_item")) == 2)
anda(n, {}, {}); s1 = sit(n, cid); c = n.um("SELECT * FROM mh_centralizador WHERE id=?", cid)
t("o bloco aprovado grava a marca, o centralizador começa o que ela libera, e o assunto fecha com tudo entregue", s1 == [("b_identidade", "", "concluido"), ("b_site", "", "concluido")] and n.um("SELECT 1 FROM mh_fato WHERE nome='identidade_aprovada'") and c["fechado_em"] and n.um("SELECT 1 FROM evento_sistema WHERE tipo='assunto_fechado'"))
t("o bloco começado pelo centralizador recebe o assunto e guarda o item", n.um("SELECT count(*) k FROM bloco_aplicado WHERE origem='centralizador' AND item_id IS NOT NULL AND assunto_id='c1'")["k"] == 2)
cr, at = n.aplicar_receita(cid, "social", pedido=P_2, periodicidade="mensal", inicio="2027-01-04")
t("no pedido novo, o bloco cuja marca o assunto já tem fica como já atendido, e o assunto reabre", at == ["b_identidade"] and cr == ["b_planejar"] and not n.um("SELECT fechado_em f FROM mh_centralizador")["f"])
pl = lambda r, e: {"pecas": ["a", "b", "c"]}; anda(n, {}, {"planejar": pl}); its = n.q("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_peca')")
t("o bloco que termina grava itens novos, um por item da lista, no mesmo pedido e no mesmo período", len(its) == 3 and {x["periodo"] for x in its} == {"2027-01"} and {L(x["recebe"])["tema"] for x in its} == {"a", "b", "c"} and all(x["pedido_id"] == "a2" and x["situacao"] == "concluido" for x in its))
t("o bloco novo recebe o valor da marca de que precisa", all(L(e["recebido"])["i"] for e in n.q("SELECT e.recebido FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id JOIN versao_modelo_processo v ON v.id=p.versao_modelo_id JOIN modelo_processo m ON m.id=v.modelo_id WHERE m.nome='fazer_peca'")))
cr, at = n.aplicar_receita(cid, "site", pedido={"tabela": "acordo", "id": "a3"}, refazer=["b_identidade"])
t("o pedido que pede para refazer um bloco o refaz, mesmo com a marca já existindo; o resto que já existe fica atendido", cr == ["b_identidade"] and at == ["b_site"])
k0 = n.um("SELECT count(*) k FROM mh_item WHERE periodo='2027-02'")["k"]
for _ in range(25): n.hoje += dt.timedelta(days=1); n.relogio(); n.relogio(minuto=30)
k1 = n.q("SELECT periodo,count(*) k FROM mh_item WHERE periodo IS NOT NULL AND bloco_id=(SELECT id FROM bloco WHERE nome='b_planejar') GROUP BY 1")
t("serviço que se repete: antes de cada período, nascem uma vez só os blocos por período", k0 == 0 and [(x["periodo"], x["k"]) for x in k1] == [("2027-01", 1), ("2027-02", 1)] and n.um("SELECT count(*) k FROM ocorrencia")["k"] == 2)
fev = n.um("SELECT * FROM mh_item WHERE periodo='2027-02'")
t("a marca de um período não libera o período seguinte", fev["situacao"] == "em_andamento" and not n.um("SELECT 1 FROM mh_item WHERE periodo='2027-02' AND bloco_id=(SELECT id FROM bloco WHERE nome='b_peca')"))
r = n.um("SELECT * FROM rotina WHERE receita='social'"); n.lote(n.muda("rotina", r, ativa=0)); [n.relogio() for _ in range(1)]; n.hoje += dt.timedelta(days=40); n.relogio()
t("com a rotina do pedido desligada, os períodos param de nascer", n.um("SELECT count(*) k FROM ocorrencia")["k"] == 2)
# prazos de trás para a frente, tempo estimado e fila
n = novo22(); n.hoje = dt.date(2027, 1, 4); cid = n.abrir_centralizador(*CLI1)
n.aplicar_receita(cid, "site", pedido=P_1, prazo_final="2027-01-20"); pz = {x["bloco_id"]: x["prazo_calculado"] for x in n.q("SELECT * FROM mh_item")}; bid = lambda nm: n.um("SELECT id FROM bloco WHERE nome=?", nm)["id"]
t("de trás para a frente, em dias úteis: o site até dia 20 quer a identidade até dia 15", pz[bid("b_site")] == "2027-01-20" and pz[bid("b_identidade")] == "2027-01-15")
t0 = n.tempo(bid("b_peca")); n2 = novo22(); c2 = n2.abrir_centralizador(*CLI1); n2.aplicar_receita(c2, "social", pedido=P_2, periodicidade="mensal"); anda(n2, {}, {"planejar": lambda r, e: {"pecas": ["a", "b", "c"]}})
t("o tempo de um bloco começa no palpite do desenho e passa a seguir o histórico real", t0 == 1 and n2.tempo(n2.um("SELECT id FROM bloco WHERE nome='b_peca'")["id"]) == 0)
n = novo22(); ce = n.abrir_centralizador(None, None, "empresa"); cc = n.abrir_centralizador(*CLI1, de_fora=True); n.receita("solto", ["b_solto"]); n.aplicar_receita(ce, "solto"); n.aplicar_receita(cc, "solto", pedido=P_1)
f0 = n.fila(); dono = lambda e: n.um("SELECT p.assunto_id a FROM processo_aplicado p WHERE p.id=?", e["processo_id"])["a"]
t("na fila, o trabalho para alguém de fora vem antes do interno", len(f0) == 2 and dono(f0[0]) == "c1" and dono(f0[1]) is None)
# conferência: ao configurar e durante
n = novo22(); av = n.receita("so_site", ["b_site"])
t("a simulação das combinações acha o bloco que nunca começa", any("com so_site, o bloco b_site nunca começa: falta identidade_aprovada" == x for x in av))
x1 = copy.deepcopy(B_SITE); x1["nome"] = "b_a"; x1["regras"] = {"precisa_de": ["m_b"], "recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"fatos": ["m_a"]}, "tempo_estimado_dias": 1}; x2 = copy.deepcopy(x1); x2["nome"] = "b_b"; x2["regras"] = {**x1["regras"], "precisa_de": ["m_a"], "ao_terminar_grava": {"fatos": ["m_b"]}}
x3 = copy.deepcopy(x1); x3["nome"] = "b_c"; x3["regras"] = {**x1["regras"], "precisa_de": ["ninguem_grava"], "ao_terminar_grava": {}}
av = n.publicar(x1) + n.publicar(x2) + n.publicar(x3)
t("ao salvar, avisa a espera circular e a marca que nenhum bloco grava, sem barrar", "espera circular: b_a > b_b > b_a" in av and "o bloco b_c espera o fato ninguem_grava, que nenhum bloco grava" in av)
cid = n.abrir_centralizador(*CLI1); n.aplicar_receita(cid, "site", pedido=P_1); i_id = n.um("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_identidade')")
n.dispensar_bloco(i_id["bloco_aplicado_id"], "o cliente desistiu")
t("bloco dispensado deixa o item dispensado, e quem esperava por ele é avisado: espera o que não vem", n.um("SELECT situacao s FROM mh_item WHERE id=?", i_id["id"])["s"] == "dispensado" and n.um("SELECT 1 FROM evento_sistema WHERE tipo='item_com_problema' AND dados LIKE '%espera_o_que_nao_vem%'"))
k = n.um("SELECT count(*) k FROM evento_sistema WHERE tipo='item_com_problema'")["k"]; n.relogio(); n.relogio()
t("o mesmo problema é avisado uma vez por dia", n.um("SELECT count(*) k FROM evento_sistema WHERE tipo='item_com_problema'")["k"] == k)
n = novo22(); n.hoje = dt.date(2027, 1, 4); cid = n.abrir_centralizador(*CLI1); n.aplicar_receita(cid, "site", pedido=P_1, prazo_final="2027-01-08")
t("prazo que estoura pelo ritmo atual é avisado: prazo em risco", n.um("SELECT 1 FROM evento_sistema WHERE tipo='item_prazo_em_risco'") is not None)
# ligação entre assuntos
n = novo22(); n.hoje = dt.date(2027, 1, 4); ce = n.abrir_centralizador(None, None, "empresa"); cc = n.abrir_centralizador(*CLI1)
pai = n.acrescentar_item(ce, "b_juntar", prazo_final="2027-01-29"); n.receita("so_id", ["b_identidade"]); n.aplicar_receita(cc, "so_id", pedido=P_1)
filho = n.acrescentar_item(cc, "b_site", item_pai_id=pai, devolve="pecas_prontas", pedido=P_1)
f = n.um("SELECT * FROM mh_item WHERE id=?", filho); t("o item pedido a outro assunto herda o prazo, sem um assunto ler o outro", f["origem"] == "outro_assunto" and f["prazo_calculado"] == "2027-01-28")
anda(n, {}, {}); jp = n.um("SELECT * FROM mh_item WHERE id=?", pai)
t("quando o item de outro assunto termina, a marca chega no item pai e ele começa", jp["situacao"] == "concluido" and n.um("SELECT 1 FROM mh_fato WHERE item_id=? AND nome='pecas_prontas'", pai))
# o context
CTX = P1("usar_tom", [R("x", "texto")], [E1("escrever", {"tom": "{{context.tom}}"}, [D("t", "texto")])])
n = novo(PI, CTX); n.definir_parte("tom", "fazer_identidade"); u = n.aplicar_processo("usar_tom", {"x": "y"}, assunto_entidade="cliente", assunto_id="c1"); e0 = n.um("SELECT * FROM etapa WHERE processo_id=?", u)
t("etapa que lê uma parte do context que ainda não existe espera, dizendo o quê", e0["estado"] == "esperando" and e0["espera_por"] == "context" and "tom" in e0["espera_detalhe"])
pi = n.aplicar_processo("fazer_identidade", {"quem": CLI}, assunto_entidade="cliente", assunto_id="c1"); b1 = barra(lambda: n.gravar_context(pi, "tom", "leve", "primeira"), "depois de um ponto aprovado")
b2 = barra(lambda: n.gravar_context(u, "tom", "leve", "x"), "só o processo dono"); anda(n, {}, {})
v1 = n.gravar_context(pi, "tom", "leve", "a marca é leve"); e1 = n.um("SELECT * FROM etapa WHERE processo_id=?", u)
t("só o processo dono grava o context, e só depois de um ponto aprovado", b1 and b2 and v1 == 1)
t("quando a parte chega, a etapa que esperava segue com o valor", e1["estado"] == "pronta" and L(e1["recebido"])["tom"] == "leve")
antes = n.agora(); n.hoje += dt.timedelta(days=1); n.gravar_context(pi, "tom", "sério", "mudou de ideia")
t("o registro só cresce e reconstrói a versão de uma data", n.ler_context("cliente", "c1", "tom") == "sério" and n.ler_context("cliente", "c1", "tom", ate=antes) == "leve" and n.um("SELECT count(*) k FROM mh_context_registro")["k"] == 2 and n.um("SELECT count(*) k FROM mh_context")["k"] == 1)
t("o context de um assunto não aparece em outro", n.ler_context("cliente", "c2", "tom") is None and n.ler_context(None, None, "tom") is None)
# recomeça a partir de, e quem faz vindo do assunto
TR = P1("tres", [], [E1("e1", {}, [D("s", "texto")]), E1("e2", {"a": "{{e1.s}}"}, [D("s", "texto")]), E1("e3", {"a": "{{e2.s}}"}, [D("s", "texto")]), PONTO("ok", {"a": "{{e3.s}}"}, [], recomeca_de="e2")])
n = novo(TR); rodou = []; n.aplicar_processo("tres"); vz = 0
for _ in range(20):
    e = n.assumir()
    if e: rodou.append(e["apelido"]); n.entregar(e["id"], {"s": e["apelido"]}); continue
    o = n.um("SELECT * FROM ponto_ancoragem WHERE estado='aguardando_validacao'")
    if not o: break
    vz += 1; n.decidir(o["id"], vz > 1, {} if vz > 1 else None, motivo="de novo")
t("recomeça a partir de: a etapa escolhida no ponto e as seguintes voltam; a anterior fica", rodou == ["e1", "e2", "e3", "e2", "e3"] and n.um("SELECT estado FROM processo_aplicado")["estado"] == "concluido")
t("recomeça a partir de fora do trecho é barrado ao salvar", barra(lambda: novo(P1("t2", [], [E1("e1", {}, [D("s", "texto")]), PONTO("o1", {}, []), E1("e2", {}, [D("s", "texto")]), PONTO("o2", {}, [], recomeca_de="e1")])), "fora do trecho"))
QV = P1("quem_varia", [R("quem_responde", "opcao")], [E1("responder", {}, [D("s", "texto")], "pessoa", quem_vem_de="{{recebe.quem_responde}}")])
n = novo(QV); a1 = n.aplicar_processo("quem_varia", {"quem_responde": "agente"}); a2 = n.aplicar_processo("quem_varia", {"quem_responde": "pessoa"})
t("o mesmo processo: quem faz a etapa vem do que ele recebe (a IA num assunto, uma pessoa no outro)", [n.um("SELECT quem FROM etapa WHERE processo_id=?", x)["quem"] for x in (a1, a2)] == ["agente", "pessoa"])
# as regras do bloco são conferidas ao salvar
def rg(**k): b = copy.deepcopy(B_PECA); b["regras"] = {**b["regras"], **k}; return b
t("regras do bloco erradas são barradas ao salvar, cada uma com o motivo", all(barra(lambda b=b: novo(*C22[:5], B_ID, B_MES, b), m) for b, m in [
    (rg(recebe={"tema": "{{item.tema}}", "identidade": "{{fato.outra}}"}), "não espera"), (rg(recebe={"tema": "{{item.tema}}"}), "não tem de onde tirar identidade"),
    (rg(recebe={"nada": "x", "tema": "{{item.tema}}", "identidade": "{{fato.identidade_aprovada}}"}), "não recebe nada"), (rg(ao_terminar_grava={"fatos": ["plano_aprovado"]}), "ele mesmo grava"),
    (rg(ao_terminar_grava={"itens": [{"bloco": "b_peca", "para_cada": "nao_tem"}]}), "não entrega a lista"), (rg(recebe={"tema": "{{de.x}}", "identidade": "{{fato.identidade_aprovada}}"}), "não é de onde")]))
# ---------- 2.2, segunda passada: as regras que os testes de uso pediram (D-148)
PA_ = P1("fazer_a", [R("tema", "texto")], [E1("criar", {"t": "{{recebe.tema}}"}, [D("arquivos", "arquivo")])]); PB_ = P1("fazer_b", [R("tema", "texto")], [E1("criar", {"t": "{{recebe.tema}}"}, [D("arquivos", "arquivo")])])
PC_ = P1("fazer_c", [R("outra", "numero")], [E1("criar", {}, [D("arquivos", "arquivo")])])
VARIA = lambda op: {"peca": "bloco", "nome": "b_varia", "recebe": [R("tipo", "texto"), R("tema", "texto")], "comeca_em": "x", "comeca_com": [{"tipo": "manual"}], "nos": [{"id": "x", "processo_por": {"valor": "{{recebe.tipo}}", "opcoes": op}}], "ligacoes": [], "regras": {"recebe": {"tipo": "{{item.tipo}}", "tema": "{{item.tema}}"}, "tempo_estimado_dias": 1}}
n = novo(PA_, PB_, PC_, VARIA({"a": "fazer_a", "b": "fazer_b"}))
fa = n.aplicar_bloco("b_varia", {"tipo": "a", "tema": "t"}); fb = n.aplicar_bloco("b_varia", {"tipo": "b", "tema": "t"})
usou = lambda f: L(n.um("SELECT congelado FROM bloco_aplicado WHERE id=?", f)["congelado"])["bloco"]["nos"][0]["processo"]
t("o mesmo bloco troca o processo do meio pelo valor que recebe, e cada opção é conferida ao salvar", usou(fa) == "fazer_a" and usou(fb) == "fazer_b" and barra(lambda: n.publicar(VARIA({"a": "fazer_a", "c": "fazer_c"})), "com c (fazer_c)") and barra(lambda: n.aplicar_bloco("b_varia", {"tipo": "z", "tema": "t"}), "não tem processo para 'z'"))
B_MES2 = BL("b_planejar2", [R("quem", "referencia")], "planejar_periodo", {"recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"itens": [{"bloco": "b_peca2", "para_cada": "pecas", "passa": {"tema": "{{cada}}"}, "quando_todos_terminarem": "pecas_prontas"}]}, "tempo_estimado_dias": 2})
B_PECA2 = BL("b_peca2", [R("tema", "texto")], "fazer_a", {"recebe": {"tema": "{{item.tema}}"}, "tempo_estimado_dias": 2})
B_FIM = BL("b_fim", [R("pecas", "json")], "juntar", {"precisa_de": ["pecas_prontas"], "recebe": {"pecas": "{{fato.pecas_prontas}}"}, "tempo_estimado_dias": 1})
B_FIM2 = copy.deepcopy(B_FIM); B_FIM2["nome"] = "b_fim2"; B_FIM2["regras"] = {**B_FIM["regras"], "chega_de_outro_assunto": ["pecas_prontas"]}
C23 = (PI, PM, PP, PJ, PA_, PSOLTO, B_SOLTO, B_ID, B_MES2, B_PECA2, B_FIM, B_FIM2)
n = novo(*C23); cid = n.abrir_centralizador(*CLI1); n.receita("todos", ["b_planejar2", "b_fim"]); n.aplicar_receita(cid, "todos", pedido=P_1); fim_ini = []
o_mx = n.mexeu
def mx(c): o_mx(c); fim_ini.append([x["situacao"] for x in n.q("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_peca2')")] + ["fim:" + n.um("SELECT situacao FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_fim')")["situacao"]])
n.mexeu = mx; anda(n, {}, {"planejar": lambda r, e: {"pecas": ["a", "b", "c"]}})
ok_ord = all(x[-1] in ("fim:aguardando",) for x in fim_ini if any(s != "concluido" for s in x[:-1]))
t("o fato de quando todos terminarem: quem espera os itens pedidos por um bloco só começa depois do último", ok_ord and n.um("SELECT situacao s FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_fim')")["s"] == "concluido" and len(L(n.um("SELECT valor FROM mh_fato WHERE nome='pecas_prontas'")["valor"])["itens"]) == 3)
n = novo(*C23); cid = n.abrir_centralizador(*CLI1); n.receita("todos", ["b_planejar2", "b_fim"]); n.aplicar_receita(cid, "todos", pedido=P_1); anda(n, {}, {"planejar": lambda r, e: {"pecas": []}})
t("lista vazia não trava: o fato de quando todos terminarem é gravado na hora", n.um("SELECT situacao s FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_fim')")["s"] == "concluido")
n = novo(*C23); n.hoje = dt.date(2027, 1, 4); ce = n.abrir_centralizador(None, None, "empresa"); cc = n.abrir_centralizador(*CLI1)
pai = n.acrescentar_item(ce, "b_fim2", prazo_final="2027-01-29"); fil = n.acrescentar_item(cc, "b_planejar2", item_pai_id=pai, devolve="pecas_prontas", pedido=P_1)
t("o pedido a outro assunto que ainda vai pedir itens termina antes o bastante para eles (prazo do pai, menos o dele, menos o dos itens)", n.um("SELECT prazo_calculado p FROM mh_item WHERE id=?", fil)["p"] == "2027-01-26")
anda(n, {}, {"planejar": lambda r, e: {"pecas": ["a", "b"]}}); filhos = n.q("SELECT * FROM mh_item WHERE item_pai_id=? AND centralizador_id=?", fil, cc); jp = n.um("SELECT * FROM mh_item WHERE id=?", pai)
t("o pedido a outro assunto só devolve quando os itens que ele pediu também terminaram, e eles herdam o prazo inteiro", jp["situacao"] == "concluido" and jp["iniciado_em"] >= max(x["concluido_em"] for x in filhos) and {x["prazo_calculado"] for x in filhos} == {"2027-01-28"})
n = novo(*C23); cid = n.abrir_centralizador(*CLI1); n.receita("so_fim", ["b_fim"]); n.aplicar_receita(cid, "so_fim", pedido=P_1); ex = n.acrescentar_item(cid, "b_fim", pedido=P_1, item_pai_id=pai if False else None)
ce = n.abrir_centralizador(None, None, "empresa"); pai2 = n.acrescentar_item(ce, "b_solto"); x0 = n.um("SELECT id FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_fim')")["id"]
x1 = n.acrescentar_item(cid, "b_fim", pedido=P_1, item_pai_id=pai2, devolve="ok", prazo_final="2027-03-01")
t("pedir de outro assunto um item que já existe liga o pedido a ele, sem duplicar", x1 == x0 and n.um("SELECT item_pai_id p, devolve d, prazo_final f FROM mh_item WHERE id=?", x0) == {"p": pai2, "d": "ok", "f": "2027-03-01"} and n.um("SELECT count(*) k FROM mh_item WHERE centralizador_id=?", cid)["k"] == 1)
B_OU = BL("b_ou", [R("quem", "referencia")], "fazer_site", {"precisa_de": [["identidade_aprovada", "sistema_extraido"]], "recebe": {"quem": "{{assunto}}"}, "tempo_estimado_dias": 1})
B_EXT = BL("b_extrair", [R("quem", "referencia")], "fazer_site", {"recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"fatos": ["sistema_extraido"]}, "tempo_estimado_dias": 1})
n = novo(PI, PS, B_ID, B_OU, B_EXT); av = n.receita("com_sistema", ["b_extrair", "b_ou"]); cid = n.abrir_centralizador(*CLI1); n.aplicar_receita(cid, "com_sistema", pedido=P_1); anda(n, {}, {})
t("precisa de um fato OU outro: começa com qualquer um, e a simulação ao salvar não avisa nada", not av and [x[2] for x in sit(n, cid)] == ["concluido", "concluido"])
B_LIM = BL("b_lim", [R("grupo", "texto"), R("tema", "texto")], "fazer_a", {"recebe": {"tema": "{{item.tema}}", "grupo": "{{item.grupo}}"}, "comeca_quando": {"no_maximo_em_andamento": 1, "por": "grupo"}, "tempo_estimado_dias": 1})
B_LIM["recebe"] = [R("tema", "texto"), R("grupo", "texto", False)]
n = novo(PA_, B_LIM); cid = n.abrir_centralizador(None, None, "empresa"); vistos = []
o_ci = n.comecar_item
def ci(it, r, mc): ok = o_ci(it, r, mc); vistos.append(sorted(L(x["recebe"])["grupo"] for x in n.q("SELECT * FROM mh_item WHERE situacao='em_andamento'"))); return ok
n.comecar_item = ci
for i, (g, p) in enumerate([("x", 3), ("x", 1), ("x", 2), ("y", 1)]): n.lote(n.ins_item(cid, "b_lim", chave=str(i), recebe=J({"tema": "t", "grupo": g}), prioridade=p, origem="pessoa"))
n.mexeu(cid); anda(n, {}, {}); ordem = [x["prioridade"] for x in sorted(n.q("SELECT i.*, b.id bid FROM mh_item i JOIN bloco_aplicado b ON b.id=i.bloco_aplicado_id"), key=lambda x: x["bid"]) if L(x["recebe"])["grupo"] == "x"]
t("no máximo um em andamento por grupo; dentro do grupo, a vez segue a prioridade", all(len(v) == len(set(v)) for v in vistos) and ["x", "y"] in vistos and ordem == [1, 2, 3])
B_DEPOIS = BL("b_depois", [], "solto", {"comeca_quando": {"fim_do_fluxo": True}, "tempo_estimado_dias": 1})
n = novo(*C22, B_DEPOIS); n.receita("com_fim", ["b_identidade", "b_site", "b_depois"]); cid = n.abrir_centralizador(*CLI1); n.aplicar_receita(cid, "com_fim", pedido=P_1)
s0 = sit(n, cid); anda(n, {}, {}); its = {n.um("SELECT nome FROM bloco WHERE id=?", x["bloco_id"])["nome"]: x for x in n.q("SELECT * FROM mh_item WHERE centralizador_id=?", cid)}
t("o bloco que começa no fim do fluxo espera todos os outros itens do pedido", ("b_depois", "", "aguardando") in s0 and its["b_depois"]["iniciado_em"] >= max(its["b_identidade"]["concluido_em"], its["b_site"]["concluido_em"]))
B_FECHA = BL("b_fecha", [], "solto", {"comeca_quando": {"dias_antes_do_prazo": 0}, "tempo_estimado_dias": 1})
n = novo(*C22, B_FECHA); n.hoje = dt.date(2027, 1, 4); n.receita("mes", ["b_identidade", {"bloco": "b_fecha", "por_periodo": True, "prazo": {"do_periodo": "fim"}}]); cid = n.abrir_centralizador(*CLI1)
n.aplicar_receita(cid, "mes", pedido=P_1, periodicidade="mensal", inicio="2027-01-04"); anda(n, {}, {}, dias=40)
fe = {x["periodo"]: x for x in n.q("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_fecha')")}
t("a receita dá prazo ao bloco por período (o último dia do mês), e ele só começa no prazo; num domingo, no último dia útil antes", fe["2027-01"]["prazo_final"] == "2027-01-31" and fe["2027-01"]["iniciado_em"][:10] == "2027-01-29" and fe["2027-02"]["prazo_final"] == "2027-02-28")
n = novo(*C22, B_FECHA); n.hoje = dt.date(2027, 1, 2); ce = n.abrir_centralizador(None, None, "empresa"); bf = n.um("SELECT id FROM bloco WHERE nome='b_fecha'")["id"]
n.lote(n.ins("rotina", bloco_id=bf, pelo_centralizador=1, recebe=J({}), recorrencia=J({"frequencia": "trimestral", "prazo": {"do_periodo": "fim"}}), inicio="2027-01-01") + n.ins("rotina", bloco_id=bf, pelo_centralizador=1, recebe=J({}), recorrencia=J({"frequencia": "mensal", "prazo": {"dia_do_mes": 31}}), inicio="2027-01-01"))
for _ in range(100): n.hoje += dt.timedelta(days=1); n.relogio()
pz = sorted(x["prazo_final"] for x in n.q("SELECT * FROM mh_item"))
t("a data que se repete vale para qualquer frequência: a do trimestre nasce uma vez por trimestre, e o dia 31 vira o último dia do mês curto", pz == ["2027-01-31", "2027-02-28", "2027-03-31", "2027-03-31", "2027-04-30", "2027-06-30"])
PQ = P1("primeiro", [], [E1("a", {}, [D("s", "texto")])]); PSEG = P1("segundo", [R("quem", "referencia", True) | {"assunto": True}], [E1("b", {"q": "{{recebe.quem}}"}, [D("s", "texto")])])
FL2 = {"peca": "bloco", "nome": "dois", "recebe": [], "comeca_em": "a", "comeca_com": [{"tipo": "manual"}], "nos": [NO1("a", "primeiro"), NO1("b", "segundo")], "ligacoes": [LG("a", "b")]}
n = novo(PQ, PSEG, FL2); f = n.aplicar_bloco("dois", {}, assunto_entidade="cliente", assunto_id="c1"); anda(n, {}, {})
t("dentro do bloco, o assunto vale para todos os processos: não é preciso passar o assunto em cada ligação", L(n.um("SELECT recebe FROM processo_aplicado WHERE lugar='b'")["recebe"])["quem"] == {"tabela": "cliente", "id": "c1"})
# queda no meio da gravação: o centralizador continua de onde parou
def central(queda, semente):
    n = novo22(); n.queda = None; cid = n.abrir_centralizador(*CLI1); rq = random.Random(semente); c = [0]
    def q(w): x = rq.random() < queda; c[0] += x; return x
    n.queda = q if queda else None
    for _ in range(200):
        try:
            if not n.um("SELECT 1 FROM mh_item"): n.aplicar_receita(cid, "social", pedido=P_2, periodicidade="mensal", inicio="2027-01-04")
            anda(n, {}, {"planejar": lambda r, e: {"pecas": ["a", "b"]}}); n.hoje += dt.timedelta(days=1); n.relogio()
        except (Queda, Conflito): continue
        if n.um("SELECT 1 FROM mh_item") and not n.um("SELECT 1 FROM mh_item WHERE situacao<>'concluido'"): break
    n.queda = None; return sorted((x["situacao"], x["periodo"] or "", x["chave"].count(".")) for x in n.q("SELECT * FROM mh_item")), len(n.q("SELECT 1 FROM mh_fato")), c[0], coerente(n)
base = central(0, 0); dif = [s for s in range(12) if central(.08, s)[:2] != base[:2] or central(.08, s)[3]]
t("o centralizador aguenta queda no meio da gravação: o resultado é o mesmo de quando nada cai", base[0] and not dif)
def central2(queda, semente):
    """As regras de D-148, com quedas: pedido a outro assunto que gera itens, fato de quando todos terminam e limite de quantos andam juntos."""
    n = novo(*C23, B_LIM); n.hoje = dt.date(2027, 1, 4); rq = random.Random(semente); c = [0]
    def q(w): x = rq.random() < queda; c[0] += x; return x
    n.queda = q if queda else None
    for _ in range(300):
        try:
            if not n.um("SELECT 1 FROM mh_centralizador"):
                n.queda = None; ce = n.abrir_centralizador(None, None, "empresa"); cc = n.abrir_centralizador(*CLI1); n.receita("todos", ["b_planejar2", "b_fim"]); n.queda = q if queda else None
            ce = n.um("SELECT id FROM mh_centralizador WHERE chave='empresa'")["id"]; cc = n.um("SELECT id FROM mh_centralizador WHERE chave<>'empresa'")["id"]
            pai = n.acrescentar_item(ce, "b_fim2", prazo_final="2027-02-26")  # repetir não duplica: depois de uma queda, pede de novo
            for i, g in enumerate("xxy"): n.acrescentar_item(ce, "b_lim", recebe={"tema": "t", "grupo": g}, chave=str(i))
            n.acrescentar_item(cc, "b_planejar2", item_pai_id=pai, devolve="pecas_prontas", pedido=P_1)
            anda(n, {}, {"planejar": lambda r, e: {"pecas": ["a", "b", "c"]}}); n.hoje += dt.timedelta(days=1); n.relogio()
        except (Queda, Conflito): continue
        if n.um("SELECT count(*) k FROM mh_item")["k"] >= 8 and not n.um("SELECT 1 FROM mh_item WHERE situacao<>'concluido'"): break
    n.queda = None; return sorted((x["situacao"], x["chave"].count("."), x["prazo_calculado"] or "") for x in n.q("SELECT * FROM mh_item")), len(n.q("SELECT 1 FROM mh_fato")), c[0], coerente(n)
base2 = central2(0, 0); dif2 = [s for s in range(12) if central2(.08, s)[:2] != base2[:2] or central2(.08, s)[3]]
t("as regras de D-148 também aguentam queda no meio da gravação", len(base2[0]) == 8 and base2[1] == 2 and not dif2)
# ---------- 2.3: o item que os outros do pedido esperam (D-149)
B_IDN = copy.deepcopy(B_ID); B_IDN["nome"] = "b_identidade_nova"; B_IDN["regras"] = {**B_ID["regras"], "os_outros_esperam": True}
C24 = (PI, PS, B_IDN, B_OU, B_EXT)
def novo24():
    n = novo(*C24); n.receita("nova", ["b_identidade_nova"]); n.receita("extrai", ["b_extrair"]); n.receita("site", ["b_ou"]); vi = []; o = n.comecar_item
    def ci(it, r, mc):  # quando o bloco que tem alternativa começa: como estavam os itens de identidade nova do mesmo pedido
        if n.um("SELECT nome FROM bloco WHERE id=?", it["bloco_id"])["nome"] == "b_ou": vi.append([x["situacao"] for x in n.q("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_identidade_nova') AND pedido_id IS ?", it["pedido_id"])])
        return o(it, r, mc)
    n.comecar_item = ci; return n, vi
def aplica(n, cid, ped, *rs):
    for r in rs: n.aplicar_receita(cid, r, pedido=ped)
n, vi = novo24(); cid = n.abrir_centralizador(*CLI1); aplica(n, cid, P_1, "nova", "extrai", "site"); anda(n, {"aprovar": lambda r, o: None}, {})
s1 = sit(n, cid); anda(n, {}, {})
t("o pedido tem o item que os outros esperam: o bloco com alternativa não começa com o fato extraído; espera a identidade nova terminar", ("b_extrair", "", "concluido") in s1 and ("b_ou", "", "aguardando") in s1 and vi == [["concluido"]] and all(x[2] == "concluido" for x in sit(n, cid)))
n, vi = novo24(); cid = n.abrir_centralizador(*CLI1); aplica(n, cid, P_1, "extrai", "site"); anda(n, {}, {})
t("o pedido não tem esse item: a alternativa vale, e o bloco começa com o fato extraído", vi == [[]] and [x[2] for x in sit(n, cid)] == ["concluido", "concluido"])
n, vi = novo24(); cid = n.abrir_centralizador(*CLI1); aplica(n, cid, P_1, "nova"); anda(n, {}, {}); n.aplicar_receita(cid, "nova", pedido=P_2, refazer=("b_identidade_nova",)); aplica(n, cid, P_2, "site"); anda(n, {"aprovar": lambda r, o: None}, {})
s3 = sit(n, cid); anda(n, {}, {})
t("o fato já existe de um pedido anterior: mesmo assim, o pedido novo espera o seu próprio item terminar", s3.count(("b_ou", "", "aguardando")) == 1 and vi == [["concluido"]])
n, vi = novo24(); cid = n.abrir_centralizador(*CLI1); aplica(n, cid, P_1, "nova", "extrai", "site"); aplica(n, cid, P_2, "extrai", "site"); anda(n, {"aprovar": lambda r, o: None}, {})
ous = {x["pedido_id"]: x["situacao"] for x in n.q("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_ou')")}
t("a espera vale só dentro do mesmo pedido: o outro pedido do mesmo assunto segue com a alternativa", ous == {"a1": "aguardando", "a2": "concluido"})
n, vi = novo24(); cid = n.abrir_centralizador(*CLI1); aplica(n, cid, P_1, "nova", "extrai", "site")
idn = n.um("SELECT id FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_identidade_nova')")["id"]; n.lote(n.muda("mh_item", n.um("SELECT * FROM mh_item WHERE id=?", idn), situacao="aguardando"))
n.dispensar_item(idn, "o cliente desistiu da identidade nova"); n.mexeu(cid); anda(n, {}, {})
t("o item esperado é dispensado: a espera acaba, e a alternativa volta a valer", vi == [["dispensado"]] and ("b_ou", "", "concluido") in sit(n, cid))
n, vi = novo24(); cid = n.abrir_centralizador(*CLI1); aplica(n, cid, P_1, "extrai", "site"); n.lote(n.muda("mh_item", n.um("SELECT * FROM mh_item WHERE bloco_id=(SELECT id FROM bloco WHERE nome='b_ou')"), situacao="liberado"))
n.acrescentar_item(cid, "b_identidade_nova", pedido=P_1); anda(n, {"aprovar": lambda r, o: None}, {}); s6 = sit(n, cid); anda(n, {}, {})
t("o item esperado entra no pedido depois que o outro já estava liberado: o liberado ainda espera", ("b_ou", "", "liberado") in s6 and vi == [["concluido"]])
B_ESP_X = copy.deepcopy(B_IDN); B_ESP_X["regras"] = {"precisa_de": ["nunca_vem"], "recebe": {"quem": "{{assunto}}"}, "ao_terminar_grava": {"fatos": ["identidade_aprovada"]}, "os_outros_esperam": True, "tempo_estimado_dias": 1}
n = novo(PI, PS, B_ESP_X, B_OU, B_EXT); n.receita("extrai", ["b_extrair", "b_ou"]); av = n.receita("nova", ["b_identidade_nova"])
B_CIC = copy.deepcopy(B_IDN); B_CIC["regras"] = {**B_IDN["regras"], "precisa_de": ["site_pronto"]}; B_OU2 = copy.deepcopy(B_OU); B_OU2["regras"] = {**B_OU["regras"], "ao_terminar_grava": {"fatos": ["site_pronto"]}}
n2 = novo(PI, PS, B_EXT); n2.publicar(copy.deepcopy(B_CIC)); av2 = n2.publicar(copy.deepcopy(B_OU2))
SEMF = copy.deepcopy(B_SOLTO); SEMF["nome"] = "b_sem_fato"; SEMF["regras"] = {**B_SOLTO["regras"], "os_outros_esperam": True}
t("conferência ao salvar: o bloco esperado que nunca começa trava quem o espera, a espera em roda é avisada, e esperar sem gravar fato é barrado",
  "com extrai + nova, o bloco b_ou nunca começa: falta o bloco b_identidade_nova, que ele espera" in av and any("espera circular" in x and "b_identidade_nova" in x for x in av2) and barra(lambda: novo(PSOLTO, SEMF), "não grava nenhum fato"))
def espera(queda, semente):
    """A espera do pedido, com quedas no meio da gravação."""
    n, vi = novo24(); rq = random.Random(semente); c = [0]
    def q(w): x = rq.random() < queda; c[0] += x; return x
    for _ in range(200):
        try:
            if not n.um("SELECT 1 FROM mh_centralizador"): n.queda = None; n.abrir_centralizador(*CLI1)
            cid = n.um("SELECT id FROM mh_centralizador")["id"]; n.queda = q if queda else None
            aplica(n, cid, P_1, "nova", "extrai", "site"); aplica(n, cid, P_2, "extrai", "site")  # repetir não duplica: depois de uma queda, aplica de novo
            anda(n, {}, {}); n.hoje += dt.timedelta(days=1); n.relogio()
        except (Queda, Conflito): continue
        if n.um("SELECT count(*) k FROM mh_item")["k"] == 5 and not n.um("SELECT 1 FROM mh_item WHERE situacao<>'concluido'"): break
    n.queda = None; return sorted((x["pedido_id"], n.um("SELECT nome FROM bloco WHERE id=?", x["bloco_id"])["nome"], x["situacao"]) for x in n.q("SELECT * FROM mh_item")), sorted(set(map(tuple, vi))), c[0], coerente(n)
b24 = espera(0, 0); d24 = [s for s in range(12) if (lambda r: r[:2] != b24[:2] or r[3])(espera(.08, s))]
t("a espera do pedido também aguenta queda no meio da gravação", len(b24[0]) == 5 and b24[1] == [(), ("concluido",)] and not d24)
# ---------- palavras de negócio no motor
src = open(os.path.join(AQUI, "nucleo.py"), encoding="utf-8").read() + open(os.path.join(AQUI, "modelo_motor.py"), encoding="utf-8").read().split("TABELAS = [")[1]
t("nenhuma palavra de negócio no motor", not re.findall(r"\b(?:clientes?|contatos?|contratos?|propostas?|parcelas?|leads?|projetos?|posts?|padaria|figma|drive|instagram|encomendas?|legendas?|vendas?|telegram)\b", src, re.I))
# ---------- caos: o servidor cai em qualquer lote, antes ou depois de gravar
def limpo(n): # o resultado do trabalho, sem ids nem horas
    return (sorted((p["lugar"], p["ramo"], p["estado"], p["resultado"], p["recebe"]) for p in n.q("SELECT * FROM processo_aplicado")), sorted((e["ramo"], e["peca"], e["versao"], e["situacao"], e["itens"]) for e in n.q("SELECT * FROM entrega")), n.um("SELECT estado FROM bloco_aplicado")["estado"], sorted((e["apelido"], e["quem"], e["estado"], e["entregue"] or "") for e in n.q("SELECT * FROM etapa")))
def corre(semente, queda):
    rnd = random.Random(semente); ordem = "".join(rnd.sample("ABCDEFG", rnd.randint(1, 6))); nega = "".join(x for x in ordem if rnd.random() < .4)
    n, av, A, aber, pub, rel = mes(None, ordem, nega); aber |= set(ordem); vezes = {}
    def av2(r, o): x = r["q"]; return {"r": "nao" if x[-1] in nega and x.startswith("arte") else "sim", "c": "mudar " + x[-1]} # depende só do que recebeu
    caiu = [0]; rq = random.Random(semente * 7 + 1)
    def q(quando):
        if rq.random() < queda: caiu[0] += 1; return True
        return False
    n.queda = q if queda else None
    def firme(f):
        while True:
            try: return f()
            except (Queda, Conflito): n.queda, z = None, n.queda; n.relogio() if n.um("SELECT 1 FROM bloco_aplicado") else None; n.queda = z
    while not n.um("SELECT 1 FROM bloco_aplicado"):
        try: n.aplicar_bloco("mes")
        except Queda: pass
    for _ in range(60):
        firme(lambda: anda(n, {"av": av2}, A))
        r = n.um("SELECT * FROM etapa WHERE estado='em_andamento'")
        if r: n.hoje += dt.timedelta(days=1); firme(n.relogio); continue
        if n.um("SELECT estado FROM bloco_aplicado")["estado"] == "concluido": break
        firme(n.relogio)
    return n, caiu[0]
# ---------- blocos sorteados: qualquer desenho termina ou avisa que parou
def sorteia(i):
    r = random.Random(i); m = r.randint(3, 9); ps = []; nos = []; ligs = []
    for k in range(m):
        multi = r.random() < .4; pes = r.random() < .3
        ps.append(P1(f"p{k}", [R(f"x{j}", "json", False) for j in range(m)], [E1("e", {f"x{j}": "{{recebe.x%d}}" % j for j in range(m)}, [D("s", "opcao"), D("arq", "arquivo")], "pessoa" if pes else "agente", duracao_dias=r.randint(0, 3))], resultados=["r1", "r2"] if multi else ["r1"], **({"resultado_de": ["e", "s"]} if multi else {})))
        nos.append(NO(f"p{k}", **({"espera": "todos"} if k > 1 and r.random() < .35 else {})))
    for k in range(1, m):
        for a in set(r.choices(range(k), k=r.randint(1, 3))):
            res = r.choice(ps[a]["resultados"]); tp = r.choices(["termino_inicio", "inicio_inicio"], [5, 1])[0]
            ligs.append(LG(f"p{a}", f"p{k}", tp, r.choice([0, 0, 1, 3]), res, passa={} if tp[0] == "i" else {f"x{a}": "{{de.s}}"}))
        if r.random() < .15: ligs.append(LG(f"p{r.randrange(k)}", f"p{k}", r.choice(["termino_termino", "inicio_termino"]), r.randint(0, 2)))
    vis = {}; ligs = [vis.setdefault((l["de"], l["resultado"], l["para"]), l) for l in ligs if (l["de"], l["resultado"], l["para"]) not in vis]
    return ps, FL("s", [], "p0", nos, ligs)
def roda(i, queda):
    ps, f = sorteia(i); n = novo(*ps); 
    try: n.publicar(f)
    except Erro: return None, 0
    esc = lambda r, e: {"s": random.Random(f"{i}{n.um('SELECT lugar FROM processo_aplicado WHERE id=?', e['processo_id'])['lugar']}{r}").choice(["r1", "r2"]), "arq": "z"}
    rq = random.Random(i + 5); c = [0]
    def q(w): x = rq.random() < queda; c[0] += x; return x
    while not n.um("SELECT 1 FROM bloco_aplicado"):
        n.queda = q if queda else None
        try: n.aplicar_bloco("s")
        except Queda: pass
    for _ in range(80):
        try: anda(n, {"e": esc}, {"e": esc}); n.hoje += dt.timedelta(days=1); n.relogio()
        except (Queda, Conflito): pass
        F = n.um("SELECT * FROM bloco_aplicado")
        if F["estado"] == "concluido" or F["parado_desde"]: break
    return n, c[0]
tam = 4 * (int(sys.argv[1]) if len(sys.argv) > 1 else 150); us = pa = cq = cor = 0; mal = []
for i in range(tam):
    a, _ = roda(i, 0)
    if a is None: continue
    b, c = roda(i, .05); us += 1; cq += c; F = b.um("SELECT * FROM bloco_aplicado"); pa += bool(F["parado_desde"])
    li = lambda n: (sorted((p["lugar"], p["estado"], p["resultado"] or "") for p in n.q("SELECT * FROM processo_aplicado")), bool(n.um("SELECT parado_desde p FROM bloco_aplicado")["p"]))
    # quando um lado de um encontro roda mais de uma vez ao mesmo tempo, vale quem termina primeiro: aí só a coerência se compara
    _, fl = sorteia(i); enc = {x["id"] for x in fl["nos"] if x.get("espera")}; rep = {r["lugar"] for r in a.q("SELECT lugar FROM processo_aplicado GROUP BY lugar HAVING count(*)>1")}; corrida = any(l["para"] in enc and l["de"] in rep for l in fl["ligacoes"]); cor += corrida
    if not (F["estado"] == "concluido" or F["parado_desde"]) or coerente(b) or (not corrida and li(a) != li(b)): mal.append(i)
t(f"{us} blocos de desenho sorteado, com {cq} quedas: todos terminam ou avisam que pararam ({pa}), sem diferença com o caminho sem quedas", not mal and us > tam / 2)
if mal: print("mal", mal[:8], [coerente(roda(mal[0], .05)[0])], li(roda(mal[0],0)[0]), li(roda(mal[0],.05)[0]))
n = novo(P1("w", [], [E1("e", {}, [D("s", "texto")], "pessoa")])); n.aplicar_processo("w"); velho = n.um("SELECT * FROM etapa"); n.lote(n.muda("etapa", velho, prioridade=1))
try: n.lote(n.muda("etapa", velho, prioridade=9)); deu = False
except Conflito: deu = True
t("duas gravações ao mesmo tempo: a segunda não passa por cima da primeira", deu and n.um("SELECT prioridade p FROM etapa")["p"] == 1)
# duas listas do mesmo processo, que se encontram no mesmo lugar: o texto de um item nunca vai para o outro. E a lista pode ser refeita
LX = [P1("plano", [], [E1("l", {}, [D("a", "lista"), D("b", "lista")])]), P1("fa", [R("x", "texto")], [E1("w", {"x": "{{recebe.x}}"}, [D("txt", "texto")], compartilha=["txt"])]), P1("fb", [R("x", "texto")], [E1("w", {"x": "{{recebe.x}}"}, [D("txt", "texto")], compartilha=["txt"])]),
      P1("une", [R("x", "texto"), R("txt", "texto")], [E1("u", {"x": "{{recebe.x}}", "txt": "{{recebe.txt}}"}, [D("arq", "arquivo")])]), P1("de_novo", [R("k", "texto", False)], [E1("pt", {}, [D("r", "opcao")], "pessoa", ponto=True)], resultados=["refaz", "chega"], resultado_de=["pt", "r"])]
LX[1]["entrega"] = LX[2]["entrega"] = [dict(D("txt", "texto"), de="w")]
FX2 = FL("listas", [], "plano", [NO(x) for x in ("plano", "fa", "fb", "une", "de_novo")], [LG("plano", "fa", para_cada="{{de.a}}", passa={"x": "{{item}}"}), LG("plano", "fb", para_cada="{{de.b}}", passa={"x": "{{item}}"}), LG("fa", "une", passa={"x": "{{de.txt}}", "txt": "{{bloco.txt}}"}), LG("fb", "une", passa={"x": "{{de.txt}}", "txt": "{{bloco.txt}}"}), LG("plano", "de_novo"), LG("de_novo", "plano", res="refaz")])
FX2["compartilhado"] = [{"chave": "txt", "tipo": "texto", "grava": ["fa", "fb"], "le": ["une"]}]
n = novo(*LX, FX2); fid = n.aplicar_bloco("listas"); vz = [0]
def repete(r, o): vz[0] += 1; return {"r": "refaz" if vz[0] == 1 else "chega"}
anda(n, {"pt": repete}, {"l": lambda r, e: {"a": ["a1", "a2"], "b": ["b1", "b2", "b3"]}, "w": lambda r, e: {"txt": r["x"]}})
rs = [L(x["recebe"]) for x in n.q("SELECT recebe FROM processo_aplicado WHERE lugar='une'")]; vs = n.q("SELECT ramo, max(versao) v FROM entrega WHERE peca='une' GROUP BY ramo")
t("duas listas no mesmo bloco, e a mesma lista feita duas vezes, não misturam textos nem versões", len(rs) == 10 and all(x["x"] == x["txt"] for x in rs) and len(vs) == 10 and all(x["v"] == 1 for x in vs))
rod = int(sys.argv[1]) if len(sys.argv) > 1 else 150; iguais = quedas = 0; ruins = []
for i in range(rod):
    a, _ = corre(i, 0); b, c = corre(i, .06); quedas += c; bom = limpo(a) == limpo(b) and not coerente(b); iguais += bom
    if not bom: ruins.append(i)
t(f"{rod} meses sorteados com {quedas} quedas do servidor: o resultado é igual ao de quando nada cai, sem duplicar nem perder", not ruins and quedas > rod)
if ruins: print("ruins", ruins[:10], coerente(corre(ruins[0], .06)[0]))
print(f"{ok} de {tot}")
json.dump({"ok": ok, "total": tot, "falhas": falhas, "caos": {"rodadas": rod, "quedas": quedas}}, open(os.path.join(AQUI, "resultado_prova.json"), "w"), ensure_ascii=False, indent=1)
