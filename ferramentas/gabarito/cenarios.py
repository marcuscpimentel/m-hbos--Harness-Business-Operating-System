"""Os cenários do gabarito. Cada tarefa da fase 3 acrescenta os seus. As peças são de empresas fictícias."""
import copy, datetime as dt

from nucleo import Erro, L
from pecas import ALTERA, AVALIA, COBRA, ENCOMENDA, F_CLIENTE, F_PADARIA, POST, PRODUZ, PUBLICA, D, R


def etapa(apelido, recebe, entrega, quem="agente", **k): return {"apelido": apelido, "nome": apelido, "quem": quem, "recebe": recebe, "entrega": entrega, **k}
def processo(nome, recebe, etapas, **k): return {"peca": "processo", "nome": nome, "recebe": recebe, "etapas": etapas, **k}
def ligacao(de, para, tipo="termino_inicio", folga=0, resultado="pronto", **k): return {"de": de, "resultado": resultado, "para": para, "tipo": tipo, "folga_dias": folga, **k}
def bloco(nome, recebe, comeca, nos, ligacoes, **k): return {"peca": "bloco", "nome": nome, "recebe": recebe, "comeca_em": comeca, "comeca_com": [{"tipo": "manual"}], "nos": nos, "ligacoes": ligacoes, **k}
def simples(nome, quem="pessoa", dias=0): return processo(nome, [], [etapa("e", {}, [D("s", "texto")], quem, duracao_dias=dias)])


def publicar(n, *pecas):
    for p in pecas: n.publicar(copy.deepcopy(p))
def padrao(n, e):
    """Uma entrega qualquer, do tipo que a etapa promete."""
    exemplo = {"data": "2027-01-04", "numero": 1, "lista": [], "json": {}, "sim_nao": True, "link": "https://exemplo.com/a", "arquivo": ["a.png"]}
    return {x["chave"]: exemplo.get(x["tipo"], f"<{x['chave']}>") for x in n.definicao(e)["entrega"]}
def agente(n, respostas=None):
    """O agente trabalha até a fila acabar."""
    while (e := n.assumir()):
        r = (respostas or {}).get(e["apelido"]); n.entregar(e["id"], r(L(e["recebido"])) if r else padrao(n, e))
def pessoa(n, apelido, sai=None, lugar=None, ramo=None):
    e = n.um("SELECT e.* FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id WHERE e.estado='pronta' AND e.apelido=? AND (? IS NULL OR p.lugar=?) AND (? IS NULL OR p.ramo=?) ORDER BY e.id", apelido, lugar, lugar, ramo, ramo)
    n.entregar(e["id"], sai or padrao(n, e), "voce")
def ponto(n, apelido, aprova=True, sai=None, ramo=None, **k):
    o = n.um("SELECT o.id FROM ponto_ancoragem o JOIN processo_aplicado p ON p.id=o.processo_id WHERE o.estado='aguardando_validacao' AND o.apelido=? AND (? IS NULL OR p.ramo=?) ORDER BY o.id", apelido, ramo, ramo)
    n.decidir(o["id"], aprova, sai, **k)
def dias(n, quantos):
    for _ in range(quantos): n.hoje += dt.timedelta(days=1); n.relogio()
def recusa(f):
    try: f()
    except Erro: return
    raise AssertionError("o motor de prova devia ter recusado")


def processo_sozinho(n):
    publicar(n, POST); n.aplicar_processo("post_estatico", {"tema": "sono"}); agente(n); ponto(n, "revisao")
def processo_recomeca(n):
    publicar(n, POST); n.aplicar_processo("post_estatico", {"tema": "sono"}); agente(n); ponto(n, "revisao", False, recomeca_de="arte", motivo="trocar a foto"); agente(n, {"arte": lambda r: {"arquivos": ["nova.png"]}}); ponto(n, "revisao")
    recusa(lambda: n.decidir(n.um("SELECT id FROM ponto_ancoragem")["id"], False, recomeca_de="arte"))
def agente_falha(n):
    publicar(n, processo("tenta", [], [etapa("e", {}, [D("s", "texto")], tentativas=2)])); n.aplicar_processo("tenta"); e = n.assumir()["id"]; recusa(lambda: n.entregar(e, {}))
    n.falhar(e, "não abriu o arquivo"); n.falhar(n.assumir()["id"], "não abriu o arquivo"); n.assumir(); pessoa(n, "e")
def espera_dias(n):
    publicar(n, processo("contato", [R("quem", "texto")], [etapa("primeiro", {"q": "{{recebe.quem}}"}, [D("s", "texto")], "pessoa"), etapa("segundo", {"s": "{{primeiro.s}}"}, [D("t", "texto")], "pessoa", depois_de_dias=3)]))
    recusa(lambda: n.aplicar_processo("contato")); n.aplicar_processo("contato", {"quem": "Ana"}); pessoa(n, "primeiro"); dias(n, 3); pessoa(n, "segundo")
def peca_com_versoes(n):
    publicar(n, POST, AVALIA, ALTERA, PUBLICA, F_CLIENTE); n.aplicar_bloco("post_para_cliente", {"tema": "sono", "cliente": {"tabela": "cliente", "id": "c1"}}, assunto_entidade="cliente", assunto_id="c1")
    v = [0]
    def arte(r): v[0] += 1; return {"arquivos": [f"v{v[0]}.png"]}
    agente(n, {"arte": arte}); ponto(n, "revisao")
    for resposta in ("mudanca_na_arte", "aprovado"): pessoa(n, "enviar"); ponto(n, "resposta", True, {"resposta": resposta, "comentario": "aumentar o título"}); agente(n, {"ajustar": arte})
    pessoa(n, "publicar")
def um_por_item(n):
    publicar(n, ENCOMENDA, PRODUZ, COBRA, F_PADARIA); n.aplicar_bloco("encomenda", {"contato": {"tabela": "contato", "id": "a"}})
    pessoa(n, "anotar", {"itens": [{"n": "bolo", "v": 80}, {"n": "pão", "v": 20}, {"n": "torta", "v": 60}], "para_quando": "2027-02-01"})
    for ramo in ("0.3", "0.1", "0.2"): pessoa(n, "fazer", {"feito": f"item {ramo}"}, ramo=ramo)
    n.entregar(n.um("SELECT id FROM etapa WHERE quem='funcao' AND estado='pronta'")["id"], {"total": 160}, "sistema"); ponto(n, "gravar")
def encontro_dos_itens(n):
    publicar(n, processo("lista", [], [etapa("a", {}, [D("temas", "lista")], "pessoa")]), processo("faz", [R("tema", "texto")], [etapa("f", {"t": "{{recebe.tema}}"}, [D("s", "texto")], "pessoa")]), processo("junta", [R("tudo", "lista")], [etapa("j", {"l": "{{recebe.tudo}}"}, [D("t", "texto")], "pessoa")]),
             bloco("mes", [], "lista", [{"id": "lista", "processo": "lista"}, {"id": "faz", "processo": "faz"}, {"id": "junta", "processo": "junta", "espera": "todos_os_itens"}], [ligacao("lista", "faz", para_cada="{{de.temas}}", passa={"tema": "{{item}}"}), ligacao("faz", "junta", passa={"tudo": "{{de.s}}"})]))
    n.aplicar_bloco("mes"); pessoa(n, "a", {"temas": ["A", "B", "C"]})
    for ramo in ("0.2", "0.3", "0.1"): pessoa(n, "f", {"s": f"feito {ramo}"}, ramo=ramo)
    pessoa(n, "j")
def encontro_dos_lados(n):
    nos = [{"id": x, "processo": x} for x in ("ini", "foto", "texto")] + [{"id": "site", "processo": "site", "espera": "todos"}]
    publicar(n, simples("ini"), simples("foto"), simples("texto"), processo("site", [R("f", "texto"), R("x", "texto")], [etapa("m", {"f": "{{recebe.f}}", "x": "{{recebe.x}}"}, [D("s", "texto")], "pessoa")]),
             bloco("pagina", [], "ini", nos, [ligacao("ini", "foto"), ligacao("ini", "texto"), ligacao("foto", "site", passa={"f": "{{de.s}}"}), ligacao("texto", "site", passa={"x": "{{de.s}}"})]))
    for ordem in (("texto", "foto"), ("foto", "texto")):
        n.aplicar_bloco("pagina"); pessoa(n, "e")
        for lugar in ordem: pessoa(n, "e", {"s": f"{lugar} primeiro em {ordem[0]}"}, lugar)
        pessoa(n, "m")
def quatro_ligacoes(n):
    publicar(n, *[simples(x, dias=2) for x in ("z", "a", "b", "c", "d")], bloco("tipos", [], "z", [{"id": x, "processo": x} for x in "zabcd"], [ligacao("z", "a"), ligacao("a", "b", "inicio_inicio", 1), ligacao("z", "c"), ligacao("a", "c", "termino_termino"), ligacao("z", "d"), ligacao("b", "d", "inicio_termino", 2)]))
    n.aplicar_bloco("tipos"); pessoa(n, "e", lugar="z"); dias(n, 1); pessoa(n, "e", lugar="a"); dias(n, 2)
    for x in "bcd": pessoa(n, "e", lugar=x)
def bloco_parado(n):
    publicar(n, simples("z"), simples("a"), simples("b"), bloco("trava", [], "z", [{"id": x, "processo": x} for x in "zab"], [ligacao("z", "b"), ligacao("b", "a"), ligacao("a", "b", "termino_termino")]))
    b = n.aplicar_bloco("trava"); pessoa(n, "e"); n.ajustar_bloco(b, "descartar_ligacao", "a:pronto:b", "não precisa mais"); pessoa(n, "e", lugar="b"); pessoa(n, "e", lugar="a")


def biblioteca(n):
    """Publica, muda e tenta publicar processos montados errado. Cada recusa tem o seu motivo."""
    def ruim(muda, base=POST):
        x = copy.deepcopy(base); muda(x); recusa(lambda: n.publicar(x))
    publicar(n, POST, COBRA); novo = copy.deepcopy(POST); novo["etapas"][0]["nome"] = "Escrever a legenda nova"; publicar(n, novo, AVALIA)
    def e(x, i): return x["etapas"][i]
    ruim(lambda x: e(x, 1).update(apelido=e(x, 0)["apelido"]))
    ruim(lambda x: e(x, 0).update(apelido="recebe"))
    ruim(lambda x: e(x, 0)["recebe"].update(a="{{recebe.nao_tem}}"))
    ruim(lambda x: e(x, 0)["recebe"].update(a="texto com {{recebe.nao_tem}} no meio"))
    ruim(lambda x: e(x, 0)["recebe"].update(a="{{%s.x}}" % e(x, 1)["apelido"]))
    ruim(lambda x: e(x, 1).setdefault("recebe", {}).update(a="{{%s.nao_entrega}}" % e(x, 0)["apelido"]))
    ruim(lambda x: e(x, 0)["recebe"].update(a="{{bloco.x}}"))
    ruim(lambda x: e(x, 0).update(quem_vem_de="{{recebe.nao_tem}}"))
    ruim(lambda x: e(x, 0).update(quem_vem_de="qualquer texto"))
    ruim(lambda x: e(x, -1).update(recomeca_de="nao_existe"))
    ruim(lambda x: x.update(entrega=[{"chave": "x", "tipo": "texto", "de": e(x, 0)["apelido"]}]))
    ruim(lambda x: x.update(resultados=["sim", "nao"]))
    ruim(lambda x: x.update(resultado_de=[e(x, 0)["apelido"], "nao_existe"]), AVALIA)
    livre = copy.deepcopy(POST); livre["nome"] = "post_livre"; e(livre, 0)["funcoes"] = [{"funcao": "ultimos"}]; e(livre, 0)["skill"] = ["legenda"]
    e(livre, 0)["conexoes"] = {"tabelas": [{"conexao": "itens", "acoes": ["ler", "criar"]}], "rag": [{"conexao": "busca", "acoes": ["buscar"], "opcional": True}]}
    publicar(n, livre)


CENARIOS = {
    "biblioteca": ("Processos são publicados e mudados; os montados errado são recusados, cada um com o seu motivo", biblioteca),
    "processo_sozinho": ("Um processo roda sozinho, do começo ao fim, e deixa a entrega", processo_sozinho),
    "processo_recomeca": ("O ponto é reprovado e o trabalho recomeça da arte; depois da entrega, não reabre", processo_recomeca),
    "agente_falha": ("O agente falha, tenta de novo e, sem mais tentativas, a etapa passa para uma pessoa", agente_falha),
    "espera_dias": ("Falta um dado obrigatório e o processo não começa; com ele, a segunda etapa espera três dias", espera_dias),
    "peca_com_versoes": ("O cliente pede uma mudança, nasce a segunda versão e é ela que se publica", peca_com_versoes),
    "um_por_item": ("Cada item da encomenda vira um processo, e eles terminam fora de ordem", um_por_item),
    "encontro_dos_itens": ("O processo que junta tudo espera todos os itens e recebe a lista na ordem original", encontro_dos_itens),
    "encontro_dos_lados": ("O site espera a foto e o texto, venha qual vier primeiro", encontro_dos_lados),
    "quatro_ligacoes": ("Os quatro tipos de ligação, com folga em dias", quatro_ligacoes),
    "bloco_parado": ("Dois processos esperam um pelo outro: o bloco avisa que parou, e a pessoa descarta a ligação", bloco_parado),
}
