import os, sys, sqlite3, json, re
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI]
from livres import *; from de_para import *; from pacotes import *; import essenciais as E, funcoes_basicas as FB
ok = tot = 0
def t(n, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
def rec(f, tx=""):
    try: f(); return False
    except (Recusa, sqlite3.IntegrityError) as x: return tx in str(x) or print("  veio:", x)
TB = {x["nome"]: x for l in LIVRES.values() for x in l["pecas"][0]["tabelas"]}
Z = next(p for p in ("/home/claude/z/modelo_logico", os.path.join(os.path.dirname(AQUI), "historico", "v1.73", "modelo_logico"), os.path.join(os.path.dirname(AQUI), "modelo_logico")) if os.path.exists(p + "/modelo_logico.py")); sys.path.insert(0, Z); import modelo_logico as M
V = {x["nome"]: x for x in M.TABELAS} if isinstance(M.TABELAS[0], dict) else {x.nome: x for x in M.TABELAS}
falta, n = [], 0
for a, b in ONDE.items():
    novos = {c["nome"] for c in TB[b]["campos"]}; cols = V[a]["colunas"] if isinstance(V[a], dict) else V[a].colunas
    for c in cols:
        c = (c if isinstance(c, str) else c["nome"]).split(":")[0].strip(); n += 1; d = DEPARA.get(f"{a}.{c}", c[:-3] if c.endswith("_id") else c)
        if not d.startswith("SAI:") and d not in novos: falta.append(f"{a}.{c}")
t(f"as {n} colunas das 22 tabelas da 1.73 têm lugar ou motivo de sair", not falta and len(ONDE) == 22); falta and print(falta)
for l in LIVRES:
    e = Empresa.nascer("x"); fila = [l]
    def poe_dep(x):
        for d in LIVRES[x]["pecas"][0]["depende"]:
            if d in LIVRES: poe_dep(d)
        e.instalar(pacote(x))
    poe_dep(l)
    if e.c.execute("PRAGMA foreign_key_check").fetchall(): break
else: l = None
t("cada esquema livre entra sozinho, só com os que ele precisa", l is None)
t("sem o que precisa, o pacote diz o que instalar antes", rec(lambda: Empresa.nascer("x").instalar(pacote("medicao")), "instale antes o pacote livre_contratos") or rec(lambda: Empresa.nascer("x").instalar(pacote("medicao")), "instale antes"))
t("nenhum esquema livre fala de uma empresa ou de um ramo", not re.search(r"cl[ií]nica|m[eé]dic[oa]s?\b|inova", json.dumps(LIVRES, ensure_ascii=False).lower()))
# ---------- uma empresa com dados
def cheia():
    e = Empresa.nascer("x"); [e.instalar(pacote(l)) for l in LIVRES]; c = e.c
    def p(tb, **v): c.execute(f"INSERT INTO {tb}({','.join(v)}) VALUES({','.join('?' * len(v))})", tuple(v.values()))
    e.p = p
    for i in "ab": p("contato", id="ct" + i, tipo="pessoa", nome=i); p("cliente", id=i, contato_id="ct" + i, situacao="ativo"); p("marca", id="m" + i, cliente_id=i, nome="M" + i, tom_de_voz="calmo")
    for x, y in (("img", "imagem"), ("car", "carrossel")): p("tipo_entrega", id=x, nome=y, ativo=1)
    p("contrato", id="k", cliente_id="a", titulo="Social", estado="vigente", inicio="2027-01-01", fim="2027-02-10", assinatura_exigida=1); p("contrato", id="k2", cliente_id="b", titulo="Longo", estado="vigente", inicio="2027-01-01", fim="2028-01-01", assinatura_exigida=0)
    p("item_contrato", id="i", contrato_id="k", ordem=1, descricao="Pacote", valor=100000, periodicidade="mensal"); p("previsao_entrega", id="p1", item_contrato_id="i", tipo_id="img", quantidade=4, por_periodo="mensal"); p("previsao_entrega", id="p2", item_contrato_id="i", tipo_id="car", quantidade=2, por_periodo="mensal")
    ent = [("e1", "a", "img", "entregue", "2027-01-05", "2027-01-05T10:00:00Z"), ("e2", "a", "img", "entregue", "2027-01-06", "2027-01-09T10:00:00Z"), ("e3", "a", "img", "previsto", "2027-01-20", None), ("e4", "a", "car", "pronto", None, None), ("e5", "b", "img", "entregue", "2027-01-07", "2027-01-07T10:00:00Z"), ("e6", "a", "car", "entregue", "2027-01-08", "2027-01-08T10:00:00Z")]
    p("tipo_conteudo", id="tc1", marca_id="ma", nome="dica"); p("tipo_conteudo", id="tc2", marca_id="ma", nome="caso"); p("regra_alternancia", id="r1", marca_id="ma", regra="nao_repetir_tipo_seguido", ativa=1); p("pilar", id="pi", marca_id="ma", nome="cuidado", proporcao_alvo=50)
    for i, cl, tp, st, dp, em in ent:
        p("entregavel", id=i, cliente_id=cl, marca_id="m" + cl, tipo_id=tp, titulo="Peça " + i, situacao=st, data_prevista=dp, entregue_em=em); p("publicacao", id="pu" + i, entregavel_id=i, marca_id="m" + cl, rede="instagram", tipo_conteudo_id={"e1": "tc1", "e2": "tc1", "e6": "tc2"}.get(i), gancho="g" + i)
        if cl == "a" and i != "e4": p("entrega_do_pacote", id="x" + i, entregavel_id=i, item_contrato_id="i", periodo="2027-01", relacao="extra" if i == "e6" else "do_pacote", motivo_extra="Pedido" if i == "e6" else None)
    p("recebimento", id="re", contato_id="cta", descricao="Entrada", valor=50000, situacao="aberto", origem_tabela="contrato", origem_registro="k"); p("recebimento", id="rp", contato_id="cta", descricao="Paga", valor=30000, situacao="recebido", vence_em="2027-01-05", recebido_em="2027-01-06"); p("recebimento", id="ra", contato_id="ctb", descricao="Velha", valor=7000, situacao="aberto", vence_em="2026-12-20")
    p("medicao", id="md", item_contrato_id="i", tipo="entrega", quando="apos_entrega", situacao="aberta", recebimento_id="re"); p("medicao_espera", id="s1", medicao_id="md", entregavel_id="e1"); p("medicao_espera", id="s2", medicao_id="md", entregavel_id="e3")
    p("medicao", id="mf", item_contrato_id="i", tipo="periodo", periodo="2026-12", situacao="fechada", fechada_em="2027-01-02T10:00:00Z", fechada_por_id="voce", resultado="{}"); p("ajuste_medicao", id="aj", medicao_id="mf", tipo_id="img", quantidade=-1, decisao="passa", periodo_destino="2027-01")
    p("sistema_visual", id="sv", marca_id="ma", uso="digital", situacao="aprovado", aprovado_em="2027-01-01", cores='["#112233"]'); p("arquivo_modelo", id="am", sistema_visual_id="sv", nome="Feed", endereco="https://x/y"); p("formato", id="fo", nome="Feed", largura=1080, altura=1350, unidade="px", maximo_letras=2200)
    p("imagem_acervo", id="im", marca_id="ma", titulo="Foto", endereco="https://x", origem="banco"); p("uso_imagem", id="u1", imagem_id="im", peca_tabela="entregavel", peca_registro="e1", usada_em="2027-01-05"); p("imagem_acervo", id="im2", marca_id="ma", titulo="Nunca usada", endereco="https://y", origem="propria"); [p("referencia", id="rf" + f, fila=f, endereco="https://r" + f, situacao="na_fila") for f in ("site", "posts")]
    p("gravacao", id="gr", cliente_id="a", titulo="Entrevista", endereco="https://v"); p("corte", id="co2", gravacao_id="gr", de_segundo=9.5, ate_segundo=10, motivo="silencio"); p("corte", id="co1", gravacao_id="gr", de_segundo=1, ate_segundo=2, motivo="vicio_de_fala")
    p("projeto", id="pj", cliente_id="a", nome="Site", estado="em_andamento", inicio_previsto="2027-01-01"); p("projeto", id="pq", cliente_id="a", nome="Parado", estado="pausado", inicio_previsto="2027-01-01"); p("combinado", id="cb", cliente_id="a", escopo="4 posts", revisoes=2, combinado_em="2027-01-01")
    p("lista_prospeccao", id="lp", segmento="Padarias", semana="2027-01-04"); p("prospect", id="pr1", lista_id="lp", nome="Pão", instagram="@pao", situacao="contatado", contatado_em="2027-01-05"); p("prospect", id="pr2", lista_id="lp", nome="Trigo", instagram="@trigo", situacao="sugerido")
    p("formulario", id="fm", nome="Geral", perguntas="[]", ativo=1); p("resposta_formulario", id="rfm", formulario_id="fm", contato_id="cta", respostas='{"publico":"famílias"}', preenchida_por="cliente", enviada_em="2027-01-02T10:00:00Z"); p("comentario", id="cm", entregavel_id="e1", autor_id="voce", texto="Trocar a foto", pede_revisao=1)
    [p("problema", id=f"pb{i}", tipo=x, gravidade="grave", motivo="m", situacao="aberto", criado_em="2027-01-05T10:00:00Z") for i, x in enumerate(["margem", "margem", "texto pequeno"])]; p("semana_capacidade", id="sc", semana="2027-01-04", pessoa_id="voce", horas=20)
    p("reuniao", id="ru", momento="2027-01-03T10:00:00Z", assunto="Semana", estado="encerrada", ata="..."); p("decisao", id="d1", texto="Só Instagram", estado="validada"); p("decisao", id="d0", texto="Antiga", estado="substituida", substituida_por_id="d1"); p("pergunta_aberta", id="pg", texto="E o site?", estado="aberta")
    p("indicador", id="in", nome="entregues", rotulo="Entregues", unidade="quantidade", ligado=1); [p("indicador_mensal", id="im" + m, periodo=m, indicador_id="in", recorte="total", valor=v) for m, v in (("2026-11", 8), ("2026-12", 11))]; p("meta", id="mt", periodo="2026-12", indicador_id="in", alvo=10); p("lead", id="ld", contato_id="cta", situacao="novo", criado_em="2027-01-03T10:00:00Z")
    return e
base = cheia(); molde = sqlite3.connect(":memory:"); base.c.backup(molde)
def banco(): c = sqlite3.connect(":memory:"); molde.backup(c); return c
PAR = dict(fuso="-3 hours", marca="ma", cliente="a", contato="cta", quantidade=20, de="2027-01-01", ate="2027-01-31", hoje="2027-01-10", contrato="k", item_contrato="i", periodo="2027-01", lista="lp", nome="Feed", uso="digital", fila="site", gravacao="gr", entregavel="e1", indicador="entregues")
SEP = dict(marca=[("marca", "id<>:marca"), ("publicacao", "marca_id<>:marca"), ("entregavel", "marca_id<>:marca"), ("tipo_conteudo", "marca_id<>:marca")], cliente=[("projeto", "cliente_id<>:cliente"), ("entregavel", "cliente_id<>:cliente"), ("marca", "cliente_id<>:cliente")], fila=[("referencia", "fila<>:fila")], contrato=[("contrato", "id<>:contrato")])
sig = [(x["nome"], c["nome"]) for e in V_ESS for x in e["tabelas"] for c in x["campos"] if c.get("sigiloso")] if (V_ESS := __import__("essenciais_v2").ESQUEMAS) else []
FN = {p["nome"]: p for l in LIVRES.values() for p in l["pecas"] if p["peca"] == "funcao"}; ruins = {}
for k, p in FN.items():
    pr = {x["chave"]: PAR[x["chave"]] for x in p["recebe"]}; do = next((a for a in ("marca", "cliente", "fila", "contrato") if a in pr), None)
    r = FB.testar_consulta(banco, p["consulta"], pr, [z["conexao"] for z in p["precisa"]], sig, (do, SEP[do]) if do else None)
    if r: ruins[k] = r
t(f"as {len(FN)} consultas dos livres passam no testador: só leem, têm limite e não misturam clientes ou marcas", not ruins); ruins and print(ruins)
def q(n, **k): c = banco(); pr = {x["chave"]: k.get(x["chave"], PAR[x["chave"]]) for x in FN[n]["recebe"]}; return c.execute(FN[n]["consulta"], pr).fetchall()
def apagado(k):  # com tudo da tabela principal excluído, a consulta não pode mostrar nada
    c = banco(); tb = re.findall(r"\b(?:from|join)\s+(\w+)", FN[k]["consulta"], re.I); tb = [x for x in dict.fromkeys(tb) if c.execute("select 1 from sqlite_master where type='table' and name=?", (x,)).fetchone()]
    for x in ({r["conexao"] for r in FN[k]["precisa"]} & set(tb)): c.execute("PRAGMA ignore_check_constraints=1"); [c.execute(f"DROP TRIGGER {n}") for (n,) in c.execute("select name from sqlite_master where type='trigger' and tbl_name=?", (x,)).fetchall()]; c.execute(f"update {x} set excluido_em='2027-01-01T00:00:00Z'")
    r = c.execute(FN[k]["consulta"], {x["chave"]: PAR[x["chave"]] for x in FN[k]["recebe"]}).fetchall(); return [x for x in r if any(isinstance(v, (int, float)) and v for v in x[1:]) or not isinstance(x[-1], (int, float))]
sobra = {k: apagado(k)[:1] for k in FN if apagado(k)}; t("nada excluído aparece numa consulta dos livres", not sobra); sobra and print(sobra)
vz = [k for k in FN if not q(k)]; t("nenhuma consulta volta vazia onde há dado para mostrar", set(vz) == {"contratos_perto_do_fim", "como_foi_a_medicao", "medicoes_prontas"})  # estas três dependem da data e são conferidas abaixo
t("como está o pacote de janeiro: previsto, entregue, extra e o que falta, por tipo", q("pacote_no_periodo") == [("car", "carrossel", 2, 0, 1, 0, 2), ("img", "imagem", 4, 2, 0, 0, 2)])
t("como dezembro foi fechado, com a decisão tomada", q("como_foi_a_medicao", periodo="2026-12")[0][0] == "fechada" and q("como_foi_a_medicao", periodo="2026-12")[0][4] == "passa")
t("que parcela espera medição, e quantas entregas faltam", [(x[0], x[5]) for x in q("parcelas_esperando_medicao")] == [("re", 1)] and q("medicoes_prontas") == [])
base.c.execute("UPDATE entregavel SET situacao='entregue', entregue_em='2027-01-20T10:00:00Z' WHERE id='e3'"); t("entregou o que faltava: a medição aparece como pronta para fechar", base.c.execute(FN["medicoes_prontas"]["consulta"], dict(hoje="2027-01-21", quantidade=5)).fetchall()[0][0] == "md"); base.c.execute("UPDATE entregavel SET situacao='previsto', entregue_em=NULL WHERE id='e3'")
t("que posts seguidos repetem o tipo, contra a regra da marca", q("quebra_de_alternancia") == [("Peça e2", "2027-01-06", "repete o tipo")])
t("entregas de um cliente no mês, e o que está na reserva", len(q("entregas_do_cliente")) == 4 and [x[0] for x in q("reserva")] == ["e4"])
t("contrato que termina em 30 dias, e o que falta para um valer", [x[0] for x in q("contratos_perto_do_fim", ate="2027-02-15")] == ["k"] and [x[0] for x in q("o_que_falta_no_contrato")] == ["falta a assinatura", "parcela sem data: Entrada"])
t("projeto pausado não ocupa o calendário", [x[0] for x in q("projetos_no_calendario")] == ["pj"])
n = {a: b for f in ("numeros_da_producao", "numeros_do_financeiro", "numeros_do_comercial", "numeros_do_trabalho", "extras_do_periodo") for a, b in q(f)}
t("os 13 indicadores do mês saem certos", set(n) == set(IND.split("/")) and (n["entregues"], n["entregues_no_prazo"], n["recebido_centavos"], n["em_atraso_centavos"], n["extras"], n["leads_novos"]) == (4, 3, 30000, 7000, 1, 1))
base.c.execute("UPDATE entregavel SET entregue_em='2027-02-01T01:30:00Z' WHERE id='e5'"); k = base.c.execute(FN["numeros_da_producao"]["consulta"], dict(de="2027-01-01", ate="2027-01-31", fuso="-3 hours")).fetchall(); f2 = base.c.execute(FN["numeros_da_producao"]["consulta"], dict(de="2027-02-01", ate="2027-02-28", fuso="-3 hours")).fetchall(); base.c.execute("UPDATE entregavel SET entregue_em='2027-01-07T10:00:00Z' WHERE id='e5'")
t("o que foi entregue às 22h30 do último dia conta no mês certo", k[0][1] == 4 and f2[0][1] == 0)
t("meses fechados, com a meta ao lado", q("meses_fechados") == [("2026-12", 11, 10), ("2026-11", 8, None)])
t("a imagem nunca usada aparece primeiro, e as filas de referência não se misturam", [x[1] for x in q("imagens_da_marca")] == ["Nunca usada", "Foto"] and len(q("proximas_referencias")) == 1)
p = base.p
t("regras de dinheiro e de medição: extra sem motivo, cobrança sem parcela e mês fechado duas vezes são recusados", rec(lambda: p("entrega_do_pacote", id="z", entregavel_id="e4", item_contrato_id="i", relacao="extra"), "exige") and rec(lambda: p("ajuste_medicao", id="z", medicao_id="mf", quantidade=1, decisao="cobra"), "recebimento") and rec(lambda: p("medicao", id="z", item_contrato_id="i", tipo="periodo", periodo="2026-12", situacao="aberta"), "UNIQUE"))
t("mês escrito errado, contrato com fim antes do início e dois números para o mesmo mês são recusados", rec(lambda: p("meta", id="z", periodo="2027-13", indicador_id="in", alvo=1), "mes") and rec(lambda: p("contrato", id="z", cliente_id="a", titulo="t", estado="vigente", inicio="2027-02-01", fim="2027-01-01", assinatura_exigida=0), "nao_antes") and rec(lambda: p("indicador_mensal", id="z", periodo="2026-12", indicador_id="in", recorte="total", valor=1), "UNIQUE"))
e = base.esquema("medicao"); e["tabelas"][1]["regras"] = []; t("a regra de dinheiro fica travada, mesmo num esquema livre", rec(lambda: base.alterar_esquema(e), "não sai"))
base.desligar("redes_sociais", True); t("desligar Redes sociais não apaga posts nem afeta Entregas", len(base.q("SELECT 1 FROM publicacao")) == 6 and len(base.q("SELECT 1 FROM entregavel")) == 6)
e = cheia(); e.c.execute("UPDATE versao_funcao SET estado='aprovada',testada_em='x',aprovada_em='x'"); pid = e.aplicar_processo("fechar_mes", dict(periodo="2027-01", de="2027-01-01", ate="2027-01-31"))
def conta(n): return lambda r: {"linhas": [list(x) for x in e.c.execute(FN[n]["consulta"], r)]}
def guarda(r):
    ls = r["comercial"] + r["financeiro"] + r["trabalho"]
    for i, (k, v) in enumerate(ls):
        if not e.q("SELECT 1 FROM indicador WHERE nome=?", k): e.p("indicador", id="i" + k, nome=k, rotulo=k, unidade="centavos" if "centavos" in k else "quantidade", ligado=1)
        e.p("indicador_mensal", id="n" + k, periodo=r["periodo"], indicador_id="i" + k, recorte="total", valor=v)
    return {"quantos": len(ls)}
fs = {k: conta(k) for k in ("numeros_do_comercial", "numeros_do_financeiro", "numeros_do_trabalho")} | {"gravar": guarda}
while e.rodar_funcoes(fs): pass
o = e.um("SELECT id FROM ponto_ancoragem WHERE estado='aguardando_validacao'"); e.decidir(o["id"], True, {})
while e.rodar_funcoes(fs): pass
t("fechar o mês: o sistema calcula, você confere e os números ficam guardados", e.um("SELECT estado FROM processo_aplicado WHERE id=?", pid)["estado"] == "concluido" and e.um("SELECT valor v FROM indicador_mensal WHERE id='nrecebido_centavos'")["v"] == 30000)
t("os 47 livres da lista têm esquema pronto ou ficha, e mais 4 vieram dos seus processos", len(LIVRES) + len(FICHAS) == 51)
print(ok, "de", tot)
