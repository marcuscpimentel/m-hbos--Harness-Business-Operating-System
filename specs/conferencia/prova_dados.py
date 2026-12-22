"""A prova de que nada se perdeu na troca: leva os dados de negócio do protótipo da 1.73 para uma empresa da 2.0 e faz as mesmas perguntas nos dois.
Uso: python3 prova_dados.py"""
import os, sys, sqlite3, json
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); sys.path[:0] = [os.path.join(RAIZ, x) for x in ("instalacao", "livres", "motor", "formatos", "")]
import livres, essenciais_v2 as V; from pacotes import *
VELHO = next(p for p in (os.path.join(RAIZ, "historico", "v1.73"), "/home/claude/z") if os.path.isdir(p)); sys.path.append(os.path.join(VELHO, "prototipo_validacao"))
import perguntas as PV
O = sqlite3.connect("file:" + os.path.join(VELHO, "prototipo_validacao", "teste.db") + "?mode=ro", uri=True); O.row_factory = sqlite3.Row; HOJE = "2027-01-20"; ok = tot = 0
def t(n, c, det=None):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
    if not c and det is not None: print("   ", str(det)[:900])
e = Empresa.nascer("Agência Exemplo"); [e.instalar(livres.pacote(l)) for l in livres.LIVRES]; c = e.c; c.row_factory = sqlite3.Row; N = {}
def cols(tb): return {r[1] for r in c.execute(f"PRAGMA table_info({tb})")}
def poe(tb, **v):
    v = {k: x for k, x in v.items() if x is not None}; c.execute(f"INSERT INTO {tb}({','.join(v)}) VALUES({','.join('?' * len(v))})", tuple(v.values())); N[tb] = N.get(tb, 0) + 1
def leva(de, para, troca=None, onde="1", faz=None):
    """Copia as colunas de mesmo nome; `troca` diz as que mudaram de nome; `faz` acerta a linha."""
    novas = cols(para)
    for r in O.execute(f"SELECT * FROM {de} WHERE {onde}"):
        v = {(troca or {}).get(k, k): r[k] for k in r.keys()}; v = {**v, **(faz(r) if faz else {})}; v = {k: x for k, x in v.items() if k in novas and not (k in ("criado_por_id", "alterado_por_id", "excluido_por_id") and x != "voce")}; poe(para, **v)
cli = {r["id"] for r in O.execute("SELECT id FROM contato WHERE tipo='externo' AND situacao<>'lead'")}; de_cli = lambda x: x if x in cli else None
leva("area_interna", "setor", faz=lambda r: dict(criado_por_id="voce")); leva("contato", "contato", faz=lambda r: dict(tipo="empresa" if r["empresa"] else "pessoa", nome=r["nome_pessoa"]))
for r in O.execute("SELECT * FROM contato WHERE tipo='externo'"):
    if r["id"] in cli: poe("cliente", id=r["id"], contato_id=r["id"], situacao="ativo" if r["situacao"] == "cliente" else "ex_cliente", ficha=r["ficha"])
for r in O.execute("SELECT * FROM contato WHERE tipo='externo'"): poe("lead", id="ld_" + r["id"], contato_id=r["id"], origem=r["origem_lead"], situacao="convertido" if r["id"] in cli else "novo", convertido_em=r["criado_em"][:10] if r["id"] in cli else None, criado_em=r["criado_em"])
leva("servico", "produto_servico", faz=lambda r: dict(tipo="servico")); leva("funil", "funil"); leva("etapa_funil", "etapa_funil"); leva("oportunidade", "negociacao")
op = {r["id"]: r["contato_id"] for r in O.execute("SELECT id, contato_id FROM oportunidade")}; mostra = lambda r: dict(contato_id=op[r["oportunidade_id"]], negociacao_id=r["oportunidade_id"], grupo=r["oportunidade_id"], titulo=r["titulo"] or r["nome_exibido"])
leva("modelo_condicoes_comerciais", "modelo_condicoes"); leva("proposta", "proposta", faz=mostra); leva("item_comercial", "item_proposta", {"servico_id": "produto_servico_id"}, "proposta_id IS NOT NULL"); leva("parcela", "parcela_proposta", onde="proposta_id IS NOT NULL")
leva("contrato", "contrato", {"contato_id": "cliente_id"}); leva("item_comercial", "item_contrato", {"servico_id": "produto_servico_id"}, "contrato_id IS NOT NULL"); ct = {r["id"]: r["contato_id"] for r in O.execute("SELECT id, contato_id FROM contrato")}
leva("parcela", "recebimento", {"prazo": "vence_em", "paga_em": "recebido_em"}, "contrato_id IS NOT NULL", lambda r: dict(contato_id=ct[r["contrato_id"]], origem_tabela="contrato", origem_registro=r["contrato_id"], situacao="recebido" if r["paga"] else "aberto"))
leva("tipo_entregavel", "tipo_entrega", {"servico_padrao_id": "produto_servico_id"}); leva("projeto", "projeto", {"contato_id": "cliente_id", "servico_id": "produto_servico_id"}, faz=lambda r: dict(cliente_id=de_cli(r["contato_id"])))
leva("marca", "marca", faz=lambda r: dict(cliente_id=de_cli(r["contato_id"]))); leva("entregavel", "entregavel", {"servico_id": "produto_servico_id", "tipo_entregavel_id": "tipo_id"}, faz=lambda r: dict(cliente_id=de_cli(r["dono_id"]), setor_id=r["area_id"]))
leva("previsao_entregaveis", "previsao_entrega", {"item_comercial_id": "item_contrato_id", "tipo_entregavel_id": "tipo_id"}); parc = {r["medicao_id"]: r["id"] for r in O.execute("SELECT id, medicao_id FROM parcela WHERE medicao_id IS NOT NULL")}; aj = {r["ajuste_origem_id"]: r["id"] for r in O.execute("SELECT id, ajuste_origem_id FROM parcela WHERE ajuste_origem_id IS NOT NULL")}
leva("medicao", "medicao", {"item_comercial_id": "item_contrato_id"}, faz=lambda r: dict(recebimento_id=parc.get(r["id"]), fechada_por_id="voce" if r["fechada_por_id"] else None)); leva("medicao_entregavel", "medicao_espera", faz=lambda r: {} if "id" in r.keys() else dict(id=f"{r['medicao_id']}_{r['entregavel_id']}"))
leva("ajuste_medicao", "ajuste_medicao", {"tipo_entregavel_id": "tipo_id"}, faz=lambda r: dict(recebimento_id=aj.get(r["id"]))); leva("entregavel_pacote", "entrega_do_pacote", {"item_comercial_id": "item_contrato_id", "relacao_pacote": "relacao"})
leva("tipo_conteudo", "tipo_conteudo"); leva("pilar", "pilar"); leva("regra_alternancia", "regra_alternancia", {"tipo_regra": "regra"}); mc = {r["id"]: r["marca_id"] for r in O.execute("SELECT id, marca_id FROM entregavel")}; leva("publicacao", "publicacao", faz=lambda r: dict(marca_id=mc[r["entregavel_id"]], metricas_em=r["metricas_em"] or (r["metricas"] and r["criado_em"])))
ind = [r[0] for r in O.execute("SELECT DISTINCT indicador FROM indicador_mensal")]; [poe("indicador", id=i, nome=i, rotulo=i, unidade="centavos" if "centavos" in i else "quantidade", ligado=1) for i in ind]; leva("indicador_mensal", "indicador_mensal", {"indicador": "indicador_id", "recorte_id": "recorte_registro"}, faz=lambda r: dict(recorte="cliente" if r["recorte"] == "contato" else r["recorte"], recorte_tabela={"contato": "cliente", "servico": "produto_servico", "funil": "funil"}.get(r["recorte"]))); leva("compromisso", "compromisso", faz=lambda r: dict(situacao="marcado"))
t(f"{sum(N.values())} registros de negócio do protótipo entraram em {len(N)} tabelas da 2.0, com todas as regras ligadas", sum(N.values()) > 200 and not c.execute("PRAGMA foreign_key_check").fetchall())
FN = {p["nome"]: p["consulta"] for p in V.FUNCOES + [p for l in livres.LIVRES.values() for p in l["pecas"]] if p["peca"] == "funcao"}
def novo(n, **k): return [dict(r) for r in c.execute(FN[n], {"fuso": "-3 hours", "quantidade": 200, "hoje": HOJE, "cliente": "ct_y", "de": "2027-01-01", "ate": "2027-01-31", **k})]
def velho(i): r = PV.rodar_pergunta(O_simples, next(q for q in PV.PERGUNTAS if q["id"] == i)); return [dict(zip(r["colunas"], x)) for x in r["linhas"]]
O_simples = sqlite3.connect("file:" + os.path.join(VELHO, "prototipo_validacao", "teste.db") + "?mode=ro", uri=True)
cent = lambda x: x // 100; so = lambda xs, *k: sorted(tuple(x[c] for c in k) for x in xs)
vf = velho("P04")[0]; ab = novo("quadro_do_funil", funil=O.execute("SELECT id FROM funil WHERE nome='Vendas'").fetchone()[0]); pa = novo("negociacoes_paradas")
t("P04 funil: as mesmas negociações abertas, o mesmo valor e as mesmas paradas, com o nome de quem é", (len(ab), cent(sum(x["valor_estimado"] or 0 for x in ab))) == (vf["abertas"], vf["valor_em_aberto"]) and all(x["nome"] and x["nome"] in vf["paradas"] for x in pa) and len(pa) == vf["paradas"].count(";") + 1 and all(x["nome"] for x in ab), (ab, pa, vf))
k = lambda x: (x["nome"], x["previsto"], x["veio_de_outro_mes"], x["entregue"], x["extra"], x["faltam"]); t("P08 pacote de janeiro: previsto, o que veio de dezembro, entregue, extra e o que falta", sorted(map(k, novo("pacote_no_periodo", item_contrato="ctr_y_i1", periodo="2027-01"))) == sorted(tuple(x.values()) for x in velho("P08")), novo("pacote_no_periodo", item_contrato="ctr_y_i1", periodo="2027-01"))
a = novo("quebra_de_alternancia", marca="mc_agencia"); b = velho("P09"); t("P09 a mesma quebra na alternância dos posts", len(a) == len(b) == 1 and a[0]["dia"] in b[0]["posts"])
a = {x["titulo"] for x in novo("entregas_do_cliente")} | {x["titulo"] for x in novo("reserva") if x["cliente_id"] == "ct_y"}; b = {x["titulo"] for x in velho("P19")}; t(f"P19 os mesmos {len(b)} entregáveis da Clínica Y em janeiro, com a reserva", a == b, a ^ b)
t("P20 a mesma reserva, com a mesma validade", so([{**x, "valido_ate": x["valido_ate"] or "atemporal"} for x in novo("reserva")], "titulo", "valido_ate") == so(velho("P20"), "titulo", "validade"))
a = novo("como_foi_a_medicao", item_contrato="ctr_y_i1", periodo="2026-12"); b = velho("P22"); t("P22 o fechamento de dezembro: as mesmas decisões, com a entrega e a cobrança que nasceram delas", so(a, "tipo", "quantidade", "decisao", "justificativa") == so(b, "tipo", "quantidade", "decisao", "justificativa") and all((x["virou_entrega"] or x["virou_cobranca"]) in next(y["consequencia"] for y in b if y["tipo"] == x["tipo"]) for x in a), a)
b = velho("P23"); a = [x for x in novo("a_receber") if (x["vence_em"] or "") <= "2027-02-28"]; r = novo("recebido_no_periodo")[0]; pg = [x for x in b if x["situacao"].startswith("paga")]
t("P23 o mesmo a receber até fevereiro e o mesmo recebido em janeiro", sorted((x["nome"], x["descricao"], cent(x["valor"])) for x in a) == sorted((x["cliente"], x["parcela"], x["valor"]) for x in b if x not in pg) and (r["quantos"], cent(r["total"])) == (len(pg), sum(x["valor"] for x in pg)), (a, r))
t("P24 o mesmo vencido, do mesmo cliente", [(x["nome"], x["descricao"], cent(x["valor"]), x["vence_em"]) for x in novo("vencidos")] == [(x["cliente"], x["parcela"], x["valor"], x["prazo"]) for x in velho("P24")])
t("P25 o mesmo contrato perto do fim", so(novo("contratos_perto_do_fim", ate="2027-02-19"), "titulo", "fim") == so(velho("P25"), "contrato", "fim"))
a = novo("parcelas_esperando_medicao"); b = velho("P26"); t("P26 a mesma parcela esperando medição, e quantas entregas faltam", [(x["descricao"], cent(x["valor"]), x["faltam"]) for x in a] == [(x["parcela"], x["valor"], x["espera_a_entrega_de"].count("(")) for x in b], a)
b = {}; [b.setdefault(x["indicador"], {}).update({x["periodo"]: x["valor"]}) for x in velho("P28")]; t(f"P28 os mesmos meses fechados, nos {len(ind)} indicadores", all({x["periodo"]: x["valor"] for x in novo("meses_fechados", indicador=i)} == b[i] for i in ind))
b = velho("P29")[0]; a = {x["indicador"]: x["valor"] for n in ("numeros_do_comercial", "numeros_do_financeiro", "numeros_da_producao") for x in novo(n, ate=HOJE)}; a["extras"] = novo("extras_do_periodo", periodo="2027-01")[0]["valor"]; m = [i for i in b if i not in ("tarefas_concluidas_voce", "tarefas_concluidas_agente", "falhas_agente")]
t(f"P29 o mês em andamento: os mesmos {len(m)} números de comercial, dinheiro e produção", {i: a.get(i) for i in m} == {i: b[i] for i in m}, (a, b))
PR = dict(funil="fn_vendas", proposta="pr_x2", grupo="op_x", contato="ct_y", setor="ar_mkt"); c.execute("SAVEPOINT s"); sobra = {}
for tb in {x["conexao"] for p in V.FUNCOES if p["peca"] == "funcao" for x in p["precisa"]}:
    if "excluido_em" in cols(tb) and tb in {x["nome"] for y in V.ESQUEMAS for x in y["tabelas"]}: [c.execute(f"DROP TRIGGER {r[0]}") for r in c.execute("SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name=?", (tb,)).fetchall()]; c.execute(f"UPDATE {tb} SET excluido_em='2027-01-01T00:00:00Z'")
for p in V.FUNCOES:
    if p["nome"] in ("resumo_do_dia", "historico_da_etapa", "falhas_e_tentativas"): continue
    k = {x["chave"]: {**PR, "quantidade": 99, "fuso": "-3 hours", "hoje": "2030-01-01", "cliente": "ct_y", "de": "2020-01-01", "ate": "2030-01-01"}[x["chave"]] for x in p["recebe"]}; r = [tuple(x) for x in c.execute(p["consulta"], k)]
    if [x for x in r if any(x)]: sobra[p["nome"]] = r[0]
c.execute("ROLLBACK TO s"); t("nada excluído aparece nas consultas dos essenciais", not sobra, sobra)
# ---------- as regras da 1.73 que foram para os esquemas
def barra(sql, *a):
    c.execute("SAVEPOINT r")
    try: c.execute(sql, a); return ""
    except sqlite3.IntegrityError as x: return str(x)
    finally: c.execute("ROLLBACK TO r")
def regra(cod, frase, sql, *a): m = barra(sql, *a); t(f"{cod} {frase}", m, "aceitou"); return m
regra("R05", "só uma versão aceita por proposta", "UPDATE proposta SET estado='aceita', aceita_em='2026-12-06T10:00:00Z' WHERE id='pr_x1'")
regra("R08", "um item sempre pertence a uma proposta", "INSERT INTO item_proposta(id,ordem,descricao,quantidade,valor) VALUES('x',9,'sem dono',1,1000)"); regra("R08", "e o do contrato, a um contrato", "INSERT INTO item_contrato(id,ordem,descricao,valor) VALUES('x',9,'sem dono',1000)")
regra("R15", "todo extra tem um motivo", "UPDATE entrega_do_pacote SET relacao='extra', motivo_extra=NULL WHERE id=(SELECT id FROM entrega_do_pacote WHERE relacao='do_pacote')")
regra("R16", "um entregável tem no máximo uma publicação", "INSERT INTO publicacao(id,entregavel_id,marca_id,rede) SELECT 'x',entregavel_id,marca_id,rede FROM publicacao LIMIT 1")
regra("R17", "um mês de um pacote tem um só fechamento", "INSERT INTO medicao(id,item_contrato_id,tipo,periodo,situacao) VALUES('x','ctr_y_i1','periodo','2027-01','aberta')")
regra("R18", "o extra cobrado aponta para a cobrança", "UPDATE ajuste_medicao SET recebimento_id=NULL WHERE decisao='cobra'")
regra("R19", "o que foi recebido tem a data", "UPDATE recebimento SET situacao='recebido', recebido_em=NULL WHERE id='ctr_y_p3'")
regra("R20", "um mês fechado tem um número só por indicador", "INSERT INTO indicador_mensal(id,periodo,indicador_id,recorte,valor) VALUES('x','2026-12','entregues','total',99)")
sem = [x[0] for x in c.execute("SELECT nome FROM definicao_tabela") if "excluido_em" not in cols(x[0])]; t("R12 nada se apaga de verdade: toda tabela da empresa tem a data de exclusão", not sem, sem)
print(f"{ok} de {tot}"); raise SystemExit(ok != tot)
