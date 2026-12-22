import sqlite3, tempfile, os, essenciais as E
from funcoes_basicas import *
ok = tot = 0
def t(n, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
def rec(f):
    try: f(); return False
    except Recusa: return True
t("datas: dias úteis pulam fim de semana e feriado, para a frente e para trás", (calcular_datas("2027-01-08", 1, True), calcular_datas("2027-04-20", 1, True, ["2027-04-21"]), calcular_datas("2027-01-11", -1, True), calcular_datas("2027-02-28", 1)) == ("2027-01-11", "2027-04-22", "2027-01-08", "2027-03-01"))
t("dinheiro só em centavos inteiros, e dividir não perde centavo", rec(lambda: calcular_valores([1.5], "soma")) and dividir_valor(10000, 3) == [3334, 3333, 3333])
t("previsto e entregue: mostra o que faltou e o que sobrou", comparar_listas([{"t": "imagem", "q": 6}, {"t": "vídeo", "q": 2}], [{"t": "imagem", "q": 5}, {"t": "story", "q": 1}], "t", "q") == [{"item": "imagem", "previsto": 6, "realizado": 5, "diferenca": -1}, {"item": "story", "previsto": 0, "realizado": 1, "diferenca": 1}, {"item": "vídeo", "previsto": 2, "realizado": 0, "diferenca": -2}])
t("agrupar e somar", agrupar_e_somar([{"s": "A", "h": 3}, {"s": "B", "h": 5}, {"s": "A", "h": 4}], "s", "h") == [{"grupo": "A", "total": 7}, {"grupo": "B", "total": 5}])
r = achar_repetidos([{"n": "Clínica São José", "ig": "@saojose"}, {"n": "Nova", "ig": "@nova"}, {"n": "NOVA", "ig": ""}], [{"n": "clinica sao jose"}], ["n", "ig"]); t("tira quem já existe, mesmo com acento e maiúscula diferentes", [x["n"] for x in r["novos"]] == ["Nova"] and len(r["repetidos"]) == 2)
t("diz só o que falta preencher", o_que_falta({"publico": "x", "tom": "", "objetivo": None}, ["publico", "tom", "objetivo"]) == ["tom", "objetivo"])
t("mensagem pronta: preenche, e recusa se falta um dado", preencher_modelo("Oi, {nome}! Vence {dia}.", {"nome": "Bia", "dia": "10/01"}) == "Oi, Bia! Vence 10/01." and rec(lambda: preencher_modelo("Oi, {nome}", {})))
t("confere tamanho e palavras do texto", conferir_texto("Cura garantida!", maximo=10, proibidas=["cura garantida"]) == ["tem 15 caracteres; o máximo é 10", "usa \"cura garantida\""] and conferir_texto("Procura calma", proibidas=["cura"]) == [])
from PIL import Image; f = os.path.join(tempfile.mkdtemp(), "a.png"); Image.new("RGB", (1080, 1080)).save(f); t("confere a medida da imagem", conferir_imagem(f, 1080, 1350, ["PNG"]) == ["tem 1080 x 1080; o certo é 1080 x 1350"] and conferir_imagem(f, 1080, 1080, ["PNG"]) == [])
t("dá para ler? preto no branco é 21; cinza claro no branco reprova", contraste("#000000", "#FFFFFF") == 21 and contraste("#AAAAAA", "#FFFFFF") < 4.5)
p = importar_planilha("Nome;Fone\nBia;1\n;2\n", {"Nome": "nome", "Fone": "telefone"}, ["nome"]); t("planilha: separa as linhas com erro, em vez de perder", p == {"certas": [{"nome": "Bia", "telefone": "1"}], "com_erro": [{"linha": 3, "falta": ["nome"]}]})
ds = [f"2027-01-{i:02d}" for i in range(4, 30) if d.date(2027, 1, i).weekday() < 5]; r = distribuir_no_calendario([{"tp": x} for x in "AAAABBC"], ds, "tp"); t("distribui no mês sem dois no mesmo dia e sem repetir o tipo em seguida", len({x["dia"] for x in r}) == 7 and all(a["tp"] != b["tp"] for a, b in zip(r, r[1:])) and rec(lambda: distribuir_no_calendario([1] * 3, ["a"])))
# ---------- testador
def banco():
    c = sqlite3.connect(":memory:"); [c.execute(x) for x in E.ddl()]
    for i in ("ana", "bia"): c.execute("insert into contato(id,tipo,nome,documento) values(?,'pessoa',?,'123')", (i, i)); [c.execute("insert into conversa(id,contato_id,quando,meio,resumo) values(?,?,?,'email',?)", (f"{i}{k}", i, f"2027-01-0{k}", f"conversa {k} de {i}")) for k in (1, 2, 3)]
    return c
DONO = ("contato", [("conversa", "contato_id<>:contato"), ("contato", "id<>:contato")]); par = {"contato": "ana", "quantidade": 5}
bom = next(x for x in E.Q if x[0] == "conversas_com")[4]; T = lambda sql, tb=("conversa",), pr=par, **k: testar_consulta(banco, sql, pr, tb, E.SIGILOSOS, DONO, **k)
t("consulta certa passa", T(bom) == [])
t("consulta que mistura clientes é recusada", T("select resumo from conversa where contato_id=:contato or 1=1 limit :quantidade") == ["mistura dados de outros"])
t("consulta que muda dados é recusada", "tenta mudar dados" in T("delete from conversa where contato_id=:contato limit :quantidade", pr=par) or "tenta mudar dados" in T("update conversa set resumo=:contato where 1=:quantidade"))
t("consulta sem limite é recusada", "não tem limite" in T("select resumo from conversa where contato_id=:contato", pr={"contato": "ana"}))
t("consulta que mostra CPF é recusada", T("select documento from contato where id=:contato limit :quantidade", ("contato",)) == ["mostra dado sigiloso: contato.documento"])
t("consulta que lê tabela não declarada é recusada", T("select (select nome from contato where id=:contato) from conversa where contato_id=:contato limit :quantidade") == ["lê tabela não declarada: contato"])
t("consulta com parâmetro a mais é recusada", "os parâmetros não batem com os declarados" in T(bom, pr={**par, "extra": 1}))
P = {"fuso": "-3 hours", "cliente": "c", "contato": "ana", "quantidade": 10, "funil": "f", "hoje": "2027-01-20", "grupo": "g", "proposta": "p", "de": "2027-01-01", "ate": "2027-02-01", "setor": "s"}; tb = [x["nome"] for e in E.ESS for x in e["tabelas"]]; ru = {q[0]: r for q in E.Q if (r := testar_consulta(banco, q[4], {k: P[k] for k in q[2]}, tb, E.SIGILOSOS))}
t(f"as {len(E.Q)} consultas prontas dos essenciais passam no testador", ru == {}); ru and print(ru)
print(ok, "de", tot)
