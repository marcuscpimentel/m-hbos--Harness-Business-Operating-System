"""As três consultas do motor, conferidas sobre processos que rodaram de verdade no motor."""
import os, sys, sqlite3, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pacotes import *; import funcoes_basicas as FB
ok = tot = 0
def t(n, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
D = lambda k, tp="texto": dict(chave=k, tipo=tp); e = Empresa.nascer("x")
e.publicar(dict(peca="processo", nome="relatorio", recebe=[], etapas=[dict(apelido="escrever", nome="Escrever", quem="agente", tentativas=3, recebe={}, entrega=[D("t")]), dict(apelido="ok", nome="Aprovar", quem="pessoa", ponto=True, recebe={"t": "{{escrever.t}}"}, entrega=[D("t")]), dict(apelido="mandar", nome="Mandar", quem="pessoa", depois_de_dias=1, recebe={}, entrega=[D("ok", "sim_nao")])]))
def q(n, **p): f = next(x for x in V.MOTOR if x["nome"] == n); return [dict(r) for r in e.c.execute(f["consulta"], p)]
dia = lambda d: dict(inicio_do_dia=f"{d}T03:00:00.000Z", fim_do_dia=f"{d + datetime.timedelta(days=1)}T03:00:00.000Z", amanha=str(d + datetime.timedelta(days=1)), quantidade=50)
ponto = lambda p: e.um("SELECT id FROM ponto_ancoragem WHERE processo_id=? AND estado='aguardando_validacao'", p)["id"]
def agente(p, falha=0):
    for i in range(falha): e.falhar(e.assumir()["id"], f"motivo {i + 1}")
    e.entregar(e.assumir()["id"], {"t": "x"})
a = e.aplicar_processo("relatorio"); agente(a, 2); b = e.aplicar_processo("relatorio"); agente(b); e.decidir(ponto(b), False, recomeca_de="escrever", motivo="curto"); agente(b); e.decidir(ponto(b), True, {}); c = e.aplicar_processo("relatorio")
r = q("resumo_do_dia", **dia(e.hoje)); s = sorted((x["situacao"], x["tipo"], x["nome"], x["processo_id"]) for x in r)
t("resumo do dia: separa feito, aberto e amanhã, sem repetir nada", s == sorted([("aberto", "decisao", "Aprovar", a), ("aberto", "etapa", "Escrever", c), ("amanha", "etapa", "Mandar", b), ("feito", "decisao", "Aprovar", b), ("feito", "etapa", "Escrever", a), ("feito", "etapa", "Escrever", b)]))
e.c.execute("UPDATE etapa SET concluida_em='2027-01-05T01:30:00.000Z' WHERE processo_id=? AND apelido='escrever'", (a,)); t("o que foi feito às 22h30 no Brasil conta no dia certo", any(x["situacao"] == "feito" and x["processo_id"] == a for x in q("resumo_do_dia", **dia(datetime.date(2027, 1, 4)))) and not any(x["situacao"] == "feito" and x["processo_id"] == a for x in q("resumo_do_dia", **dia(datetime.date(2027, 1, 5)))))
h = q("historico_da_etapa", processo="relatorio", etapa="escrever", quantidade=10); t("histórico da etapa: vezes, refeitas e falhas certas", len(h) == 1 and (h[0]["vezes"], h[0]["concluidas"], h[0]["refeitas"], h[0]["falhas"]) == (3, 2, 1, 2))
f = q("falhas_e_tentativas", inicio="2027-01-01", fim="2027-02-01", quantidade=10); t("falhas e tentativas do período, com o último motivo", len(f) == 1 and (f[0]["etapa"], f[0]["tentativas"], f[0]["falhas"], f[0]["refeitas"], f[0]["ultimo_motivo"]) == ("Escrever", 5, 2, 1, "motivo 2") and q("falhas_e_tentativas", inicio="2027-03-01", fim="2027-04-01", quantidade=10) == [])
def banco(): k = sqlite3.connect(":memory:"); e.c.backup(k); return k
P = dict(dia(e.hoje), processo="relatorio", etapa="escrever", inicio="2027-01-01", fim="2027-02-01"); ru = {x["nome"]: z for x in V.MOTOR if (z := FB.testar_consulta(banco, x["consulta"], {k["chave"]: P[k["chave"]] for k in x["recebe"]}, [y["conexao"] for y in x["precisa"]]))}
t("as três passam no testador, só leem e têm limite", not ru); ru and print(ru)
t("nascem com o sistema, já aprovadas, mesmo sem nenhum esquema ligado", len(Empresa.nascer("y", ligados=[]).q("SELECT 1 FROM funcao f JOIN versao_funcao v ON v.funcao_id=f.id WHERE v.estado='aprovada' AND f.nome IN ('resumo_do_dia','historico_da_etapa','falhas_e_tentativas')")) == 3)
print(ok, "de", tot)
