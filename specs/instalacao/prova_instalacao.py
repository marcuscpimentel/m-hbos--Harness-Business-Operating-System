"""Prova do passo 7. Duas empresas inventadas, um pacote inventado."""
import copy, os, sqlite3, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pacotes import *
from pecas import POST, AVALIA, ALTERA, PUBLICA, F_CLIENTE
ok = tot = 0
def t(n, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
def rec(f, tx=""):
    try: f(); return False
    except (Recusa, Erro, sqlite3.IntegrityError) as x: return tx in str(x) or print("   veio:", x)
def foto(e): return "\n".join(x for x in e.c.iterdump())
C = lambda n, tp, **k: dict(nome=n, tipo=tp, **k); cp = copy.deepcopy
def poe(e, tb, **v): e.c.execute(f"INSERT INTO {tb}({','.join(v)}) VALUES({','.join('?' * len(v))})", tuple(v.values()))
# ---------- nascer
a = Empresa.nascer("Agência Um"); b = Empresa.nascer("Padaria Dois", ligados=["contatos", "clientes", "produtos_e_servicos", "recebimentos"])
vazias = [x["nome"] for x in a.q("SELECT nome FROM definicao_tabela")]
t("empresa nova nasce com os 11 essenciais e sem nenhum dado, processo, conexão ou setor", len(a.q("SELECT 1 FROM esquema_instalado WHERE ligado=1")) == 11 and not any(a.q(f"SELECT 1 FROM {x}") for x in vazias + ["modelo_processo", "fluxo", "conexao", "setor", "rotina"]))
t("cada empresa escolhe o que liga, no seu próprio banco", len(b.q("SELECT 1 FROM esquema_instalado WHERE ligado=1")) == 4)
t("o que foi criado é lido de volta igual ao desenho", all(normal(so_formato(e)) == normal(a.esquema(e["nome"])) for e in V.ESQUEMAS))
t("não desliga o que outro esquema usa; e avisa quem depende", rec(lambda: a.desligar("contatos"), "depende de contatos"))
# ---------- criar esquema
MARCAS = dict(peca="esquema", nome="marcas", categoria="livre", depende=["clientes"], tabelas=[dict(nome="marca", rotulo="Marca", campos=[C("nome", "texto", obrigatorio=True), C("cliente", "referencia", aponta="cliente"), C("tom", "texto_longo"), C("situacao", "opcao", opcoes=["ativa", "parada"], obrigatorio=True), C("nota", "inteiro"), C("projeto", "referencia", aponta="projeto", so_se_existir=True)], regras=[dict(regra="entre", campo="nota", de=0, ate=10)], nao_repete=[["nome"]])])
f0 = foto(a); r = a.alterar_esquema(MARCAS); t("criar um esquema mostra antes o que vai acontecer, sem mexer em nada", r["muda"] == ["nasce a tabela marca"] and foto(a) == f0)
a.alterar_esquema(MARCAS, True); poe(a, "marca", id="m1", nome="Sol", situacao="ativa", nota=5); poe(a, "marca", id="m2", nome="Lua", situacao="parada")
t("a tabela criada confere obrigatório, opção, regra e repetição", rec(lambda: poe(a, "marca", id="x", situacao="ativa"), "nome: é obrigatório") and rec(lambda: poe(a, "marca", id="x", nome="z", situacao="outra"), "opção que não existe") and rec(lambda: poe(a, "marca", id="x", nome="z", situacao="ativa", nota=11), "entre") and rec(lambda: poe(a, "marca", id="x", nome="Sol", situacao="ativa"), "UNIQUE"))
def com(n, **k): x = cp(MARCAS); x["nome"] = "outro"; x["tabelas"] = [dict(nome=n, campos=[C("a", "texto")]) | k]; return x
t("nome do motor, de outro esquema, reservado ou perigoso é recusado", all(rec(lambda: a.alterar_esquema(com(n))) for n in ("etapa", "marca", "mh_x", "select", "x; drop table ator", "Marca")))
t("tipo que não existe, referência para o nada e regra desconhecida são recusados", rec(lambda: a.alterar_esquema(com("n1", campos=[C("a", "cor")]))) and rec(lambda: a.alterar_esquema(com("n1", campos=[C("a", "referencia", aponta="nada")])), "não existe") and rec(lambda: a.alterar_esquema(com("n1", regras=[dict(regra="sql", texto="1=1")]))))
t("um texto com aspas numa opção ou regra não vira comando", (a.alterar_esquema(com("n2", campos=[C("a", "opcao", opcoes=["d'água", "x'); DROP TABLE ator; --"])]), True), a.existe("ator"))[1])
# ---------- mudar com dados
m2 = cp(MARCAS); tb = m2["tabelas"][0]; tb["campos"][3]["opcoes"] = ["ativa", "pausada"]; tb["campos"][2]["obrigatorio"] = True; tb["campos"].append(C("cor", "texto", obrigatorio=True)); tb["regras"] = [dict(regra="entre", campo="nota", de=6, ate=10)]
r = a.alterar_esquema(m2); t("mudar uma tabela com dados diz quantos registros antigos são afetados", len(r["avisos"]) == 4 and any("1 registros usam opções que saem" in x for x in r["avisos"]))
a.alterar_esquema(m2, True); a.c.execute("UPDATE marca SET nome='Sol 2' WHERE id='m1'"); dep = a.um("SELECT * FROM marca WHERE id='m1'")
t("a mudança não perde dado; o antigo pode ser corrigido aos poucos e o novo segue a regra nova", dep["nome"] == "Sol 2" and dep["nota"] == 5 and len(a.q("SELECT 1 FROM marca")) == 2 and rec(lambda: poe(a, "marca", id="x", nome="z", situacao="parada", tom="t", cor="c")) and rec(lambda: a.c.execute("UPDATE marca SET nota=20 WHERE id='m2'")))
t("campo e tabela não são apagados, e o tipo não muda", rec(lambda: a.alterar_esquema(MARCAS), "não é apagado") and rec(lambda: a.alterar_esquema(dict(m2, tabelas=[])), "não é apagada") and rec(lambda: a.alterar_esquema(dict(m2, tabelas=[dict(tb, campos=[dict(tb["campos"][0], tipo="inteiro")] + tb["campos"][1:])])), "não muda de tipo"))
poe(a, "marca", id="m3", nome="Mar", situacao="ativa", tom="t", cor="azul"); poe(a, "marca", id="m4", nome="Rio", situacao="ativa", tom="t", cor="azul"); m3 = cp(m2); m3["tabelas"][0]["nao_repete"].append(["cor"]); f0 = foto(a)
t("não repetir um campo que já tem repetição é recusado antes, e nada muda", rec(lambda: a.alterar_esquema(m3, True), "já há 1 repetições") and foto(a) == f0)
PROJ = dict(peca="esquema", nome="projetos", categoria="livre", tabelas=[dict(nome="projeto", campos=[C("nome", "texto", obrigatorio=True)])])
antes = "projeto_id" in [x[1] for x in a.c.execute("PRAGMA table_info(marca)")]; a.alterar_esquema(PROJ, True); t("campo que aponta para um esquema ausente espera e nasce junto com ele", not antes and "projeto_id" in [x[1] for x in a.c.execute("PRAGMA table_info(marca)")])
ct = a.esquema("contatos"); x = cp(ct); x["tabelas"][0]["campos"].append(C("aniversario", "data")); a.alterar_esquema(x, True); y = cp(x); y["tabelas"][0]["regras"] = []
t("a empresa acrescenta campo num essencial, mas não tira uma regra travada", "aniversario" in [z[1] for z in a.c.execute("PRAGMA table_info(contato)")] and rec(lambda: a.alterar_esquema(y), "não sai"))
# ---------- exportar e instalar
CON = [dict(peca="conexao", nome="drive", tipo="arquivos", servico="google_drive", segredo="DRIVE_CHAVE", acoes=[dict(nome="enviar", efeito="altera")]), dict(peca="conexao", nome="figma", tipo="mcp", servico="figma", segredo="FIGMA_CHAVE", acoes=[dict(nome="ler_arquivo", efeito="le"), dict(nome="criar_quadro", efeito="altera")])]
FUN = dict(peca="funcao", nome="ficha_teste", faz="Traz a ficha", recebe=[dict(chave="cliente", tipo="referencia", obrigatoria=False)], entrega=[dict(chave="ficha", tipo="json")], precisa=[], por_dentro="consulta", consulta="select id from cliente where id=:cliente limit :quantidade", limite=1, onde_roda="servidor")
post = cp(POST); post["etapas"][0]["funcoes"][0]["funcao"] = "ficha_teste"; post["etapas"][0]["conexoes"]["tabelas"] = [dict(conexao="cliente", acoes=["ler"]), dict(conexao="marca", acoes=["ler"], opcional=True)]
def pac(v, pecas, **k): return fechar("social", v, pecas, **k)
PE = [cp(MARCAS), *CON, FUN, post, AVALIA, ALTERA, PUBLICA, F_CLIENTE]; P1 = pac("1.0.0", PE)
n = Empresa.nascer("Estúdio Três"); f0 = foto(n); r = n.conferir(P1); t("conferir um pacote mostra tudo o que ele traz e não muda nada", len(r["muda"]) >= 9 and foto(n) == f0)
n.lotes = 0; n.instalar(P1); t("o pacote entra inteiro, num passo só, e o fluxo dele roda", n.lotes == 1 and n.aplicar_fluxo("post_para_cliente", {"tema": "x", "cliente": {"tabela": "cliente", "id": "c"}}))
t("conexão chega desligada, sem senha e com as ações fechadas; função chega para conferir", all(c["ligada"] == 0 and c["estado"] == "nao_testada" for c in n.q("SELECT * FROM conexao")) and not n.q("SELECT 1 FROM acao_conexao WHERE liberada=1") and n.um("SELECT v.estado FROM versao_funcao v JOIN funcao f ON f.id=v.funcao_id WHERE f.nome='ficha_teste'")["estado"] == "a_conferir")
def aprova(e): e.c.execute("UPDATE versao_funcao SET estado='aprovada',testada_em='2027-01-04',aprovada_em='2027-01-04'"); [e.avancar(x["id"]) for x in e.q("SELECT id FROM processo_aplicado")]
et = lambda: n.um("SELECT estado,espera_por FROM etapa WHERE apelido='briefing'"); e1 = et(); aprova(n); t("a etapa que usa a função do pacote espera você conferir, e anda sozinha depois", (e1["estado"], e1["espera_por"]) == ("esperando", "autorizacao") and et()["estado"] == "pronta")
q = Empresa.nascer("x"); f0 = foto(q); q.queda = lambda o: o == "antes"
try: q.instalar(P1)
except Exception: pass
q.queda = None; caiu = foto(q) == f0; ruim = cp(P1["pecas"]); ruim[-1] = dict(ruim[-1], comeca_em="nada"); t("se algo falha no meio, nada fica pela metade", caiu and rec(lambda: q.instalar(pac("1.0.0", ruim))) and foto(q) == f0)
z = cp(P1); z["pecas"][4]["etapas"][0]["nome"] = "outra coisa"; t("pacote alterado depois de fechado, que pede core mais novo ou que traz programa é recusado", rec(lambda: q.instalar(z), "alterado") and rec(lambda: q.instalar(pac("1.0.0", PE, core_minimo="2.5.0")), "pede o core") and rec(lambda: q.instalar(pac("1.0.0", [dict(FUN, por_dentro="codigo", nome="misteriosa")])), "não traz programa"))
n.c.execute("INSERT INTO marca(id,nome,situacao) VALUES('segredo1','Marca Secreta Ltda','ativa')"); ex, info = n.exportar("minha_copia", "1.0.0", [("fluxo", "post_para_cliente")])
t("exportar um fluxo leva junto tudo de que ele precisa", {(x["peca"], x["nome"]) for x in ex["pecas"]} == {(x["peca"], x["nome"]) for x in PE} and info["precisa_ligar"] == ["clientes"])
t("o pacote exportado não leva dado da empresa", "Secreta" not in json.dumps(ex, ensure_ascii=False) and "Estúdio" not in json.dumps(ex, ensure_ascii=False))
w = cp(PUBLICA); w["nome"] = "pub2"; w["etapas"][0]["instrucoes"] = "Mande para ana@cliente.com, em https://drive.x/abc"; n.publicar(w); t("exportar avisa quando há contato ou endereço escrito dentro de uma instrução", len(n.exportar("p", "1.0.0", [("processo", "pub2")])[1]["conferir"]) == 2)
q.instalar(ex); t("o que saiu de uma empresa entra em outra e fica igual", all(normal(q.peca(x["peca"], x["nome"])) == normal(n.peca(x["peca"], x["nome"])) for x in ex["pecas"]))
f0 = foto(n); n.instalar(P1); t("instalar o mesmo pacote outra vez não muda nada", foto(n) == f0)
# ---------- atualizar por cima do que a empresa mudou
def muda(e, nome, f): p = cp(e.peca("processo", nome)); f(p); e.publicar(p)
def minha(p): p["etapas"].insert(1, dict(apelido="ortografia", nome="Conferir ortografia", quem="pessoa", recebe={"t": "{{briefing.texto}}"}, entrega=[dict(chave="texto", tipo="texto_longo")])); p["etapas"][0]["nome"] = "Briefing do nosso jeito"
muda(n, "post_estatico", minha); mm = cp(n.esquema("marcas")); mm["tabelas"][0]["campos"].append(C("instagram", "texto")); mm["tabelas"][0]["campos"][3]["opcoes"].append("nossa"); n.alterar_esquema(mm, True); n.c.execute("UPDATE marca SET instagram='@s' WHERE id='segredo1'")
v2 = cp(PE); v2[4]["etapas"][0]["criterios"] = ["Tem chamada"]; v2[4]["etapas"][2]["instrucoes"] = "Use a grade nova"; v2[4]["etapas"].insert(3, dict(apelido="medida", nome="Conferir a medida", quem="pessoa", recebe={"a": "{{arte.arquivos}}"}, entrega=[dict(chave="certo", tipo="sim_nao")]))
tm = v2[0]["tabelas"][0]; tm["campos"][3]["opcoes"] = ["ativa", "parada", "encerrada"]; tm["campos"] = [c for c in tm["campos"] if c["nome"] != "tom"] + [C("cor_principal", "texto")]
rodando = n.um("SELECT congelado FROM processo_aplicado LIMIT 1")["congelado"]; r = n.atualizar(pac("1.1.0", v2)); p = n.peca("processo", "post_estatico"); ap = [e["apelido"] for e in p["etapas"]]
t("a atualização soma: ficam a etapa e o nome da empresa, e entram as melhorias do pacote", ap == ["briefing", "ortografia", "legenda", "arte", "medida", "revisao"] and p["etapas"][0]["nome"] == "Briefing do nosso jeito" and p["etapas"][0]["criterios"] == ["Tem chamada"] and r["escolher"] == [])
e = {c["nome"]: c for c in n.esquema("marcas")["tabelas"][0]["campos"]}; t("na tabela também: campo e opção da empresa ficam, os novos entram, e o que o pacote tirou só some da tela", e["situacao"]["opcoes"] == ["ativa", "parada", "encerrada", "nossa"] and "cor_principal" in e and e["tom"].get("escondido") and n.um("SELECT instagram i FROM marca WHERE id='segredo1'")["i"] == "@s")
t("o que já está rodando segue na versão em que começou", n.um("SELECT congelado FROM processo_aplicado LIMIT 1")["congelado"] == rodando)
v3 = cp(v2); v3[4]["etapas"][0]["nome"] = "Briefing em três partes"; v3[4]["descricao"] = "Post de uma imagem"; P3 = pac("1.2.0", v3); r = n.atualizar(P3); p = n.peca("processo", "post_estatico")
t("os dois mudaram o mesmo lugar: fica o da empresa, o resto entra, e aparece a pergunta", p["etapas"][0]["nome"] == "Briefing do nosso jeito" and p["descricao"] == "Post de uma imagem" and [(x["onde"], x["seu"], x["pacote"]) for x in r["escolher"]] == [("etapas/briefing/nome", "Briefing do nosso jeito", "Briefing em três partes")])
r2 = n.instalar(P3); fica = len(r2["escolher"]) == 1; cc = sqlite3.connect(":memory:", isolation_level=None); cc.executescript(foto(n)); g = Empresa(cc); g.codigos = set(); g.instalar(P3, {"processo/post_estatico": []}); k1 = g.peca("processo", "post_estatico")["etapas"][0]["nome"], len(g.conferir(P3)["escolher"])
n.instalar(P3, {"processo/post_estatico": ["etapas/briefing/nome"]}); k2 = n.peca("processo", "post_estatico")["etapas"][0]["nome"], len(n.conferir(P3)["escolher"]); t("a pergunta fica guardada até a escolha: manter o seu ou usar o do pacote", fica and k1 == ("Briefing do nosso jeito", 0) and k2 == ("Briefing em três partes", 0))
meu = cp(F_CLIENTE); meu["nome"] = "meu_fluxo"; n.publicar(meu); v4 = cp(v3); v4[6]["recebe"].append(dict(chave="motivo", tipo="texto", obrigatoria=True)); v4[8]["ligacoes"][1]["passa"]["motivo"] = "{{de.comentario}}"; r = n.atualizar(pac("1.3.0", v4)); t("mudança do pacote que quebraria um fluxo da empresa não entra, e o motivo aparece", not any(x["chave"] == "motivo" for x in n.peca("processo", "alteracao_de_arte")["recebe"]) and any("não encaixa" in x["assunto"] for x in r["escolher"]) and all(n.conferir_fluxo(n.peca("fluxo", f)) is not None for f in ("meu_fluxo", "post_para_cliente")))
t("voltar para uma versão mais velha é recusado", rec(lambda: n.atualizar(P1), "mais nova"))
u = Empresa.nascer("y"); u.publicar(cp(PUBLICA)); u2 = cp(PUBLICA); u2["etapas"][0]["nome"] = "Meu publicar"; u.publicar(u2); t("nome que já existe na empresa: ela escolhe manter o seu ou trocar", rec(lambda: u.instalar(P1), "já existe") and (u.instalar(P1, {"processo/publicar_post": "manter"}), u.peca("processo", "publicar_post")["etapas"][0]["nome"] == "Meu publicar")[1])
n.c.execute("UPDATE acao_conexao SET liberada=1"); v5 = cp(v4); v5[2]["acoes"][0]["efeito"] = "sensivel"; n.atualizar(pac("1.4.0", v5)); t("ação de conexão que mudou por dentro volta a ficar fechada; as outras continuam", {x["nome"]: x["liberada"] for x in n.q("SELECT nome,liberada FROM acao_conexao")} == {"enviar": 1, "ler_arquivo": 0, "criar_quadro": 1})
# ---------- desligar
usa = n.desligar("marcas", True); t("desligar um esquema diz que processos usam, e guarda os dados", usa == ["post_estatico"] and len(n.q("SELECT 1 FROM marca")) == 1); n.ligar("marcas")
# ---------- core novo
ess = [so_formato(x) for x in V.ESQUEMAS] + V.FUNCOES; ess[0] = cp(ess[0]); ess[0]["tabelas"][0]["campos"].append(C("apelido", "texto")); ESS21 = fechar("essenciais", "2.1.0", ess, "2.0.0"); PS = ["CREATE TABLE mh_painel (id TEXT PRIMARY KEY)", "ALTER TABLE rotina ADD COLUMN cor TEXT"]
cols = lambda e, x: [z[1] for z in e.c.execute(f"PRAGMA table_info({x})")]
n0 = {x: n.q(f"SELECT * FROM {x}") for x in ("marca", "modelo_processo", "processo_aplicado")}; [e.atualizar_core("2.1.0", PS, ESS21) for e in (a, b, n)]
t("o core novo chega às três empresas: a adaptação fica, os dados ficam, e o que era novo entra", all(e.core() == "2.1.0" and e.existe("mh_painel") and "apelido" in cols(e, "contato") for e in (a, b, n)) and "aniversario" in cols(a, "contato") and len(b.q("SELECT 1 FROM esquema_instalado WHERE ligado=1")) == 4 and all(n.q(f"SELECT * FROM {x}") == v for x, v in n0.items()))
f0 = foto(n); n.atualizar_core("2.1.0", PS, ESS21); t("aplicar a mesma versão do core outra vez não muda nada", foto(n) == f0)
t("a mudança do core não toca em tabela da empresa, não apaga e não ocupa um nome livre", rec(lambda: n.atualizar_core("2.2.0", ["ALTER TABLE marca ADD COLUMN x TEXT"]), "que é da empresa") and rec(lambda: n.atualizar_core("2.2.0", ["CREATE TABLE projeto2 (id TEXT)"]), "mh_") and rec(lambda: n.atualizar_core("2.2.0", ["DROP TABLE ator"]), "não é permitido") and rec(lambda: n.atualizar_core("2.2.0", ["ALTER TABLE ator DROP COLUMN email"]), "não apaga") and foto(n) == f0)
t("no fim, os bancos estão inteiros", all(e.c.execute("PRAGMA integrity_check").fetchone()[0] == "ok" and not e.c.execute("PRAGMA foreign_key_check").fetchall() for e in (a, b, n, q, u)))
# ---------- juntar versões, com mudanças sorteadas dos dois lados
import random
def sorteia(p, r, lado):
    p = cp(p); feito = {}
    for i in range(r.randint(0, 4)):
        e = r.choice(p["etapas"]); op = r.randint(0, 3)
        if op == 0: e["nome"] = f"{lado}{i}"; feito[e["apelido"], "nome"] = e["nome"]
        if op == 1: e["duracao_dias"] = r.randint(1, 9) * (10 if lado == "p" else 1); feito[e["apelido"], "duracao_dias"] = e["duracao_dias"]
        if op == 2: p["etapas"].insert(r.randint(0, len(p["etapas"])), dict(apelido=f"n_{lado}{i}", nome="x", quem="pessoa", entrega=[]))
        if op == 3: e.setdefault("criterios", []).append(f"{lado}{i}")
    return p, {k: v for k, v in feito.items()}
errou = 0; R = random.Random(7); B = cp(POST); B["etapas"][0]["criterios"] = ["base"]
for _ in range(4000):
    m, fm = sorteia(B, R, "m"); x, fx = sorteia(B, R, "p"); j, c = juntar(B, m, x); E_ = {e["apelido"]: e for e in j["etapas"]}
    certo = juntar(B, B, x) == (x, []) and juntar(B, m, B) == (m, []) and len(E_) == len(j["etapas"]) and {e["apelido"] for e in m["etapas"] + x["etapas"]} == set(E_)
    certo &= all(E_[a].get(k) == v for (a, k), v in fm.items()) and all(E_[a].get(k) == v for (a, k), v in fx.items() if (a, k) not in fm) and len(c) == sum(fm.get(k, v) != v for k, v in fx.items())
    certo &= all(set(e.get("criterios", [])) <= set(E_[e["apelido"]].get("criterios", [])) for e in m["etapas"] + x["etapas"]) and juntar(B, j, x)[0] == j and len(juntar(B, j, x)[1]) == len(c)
    so_m = [e["apelido"] for e in m["etapas"]]; errou += not (certo and [k for k in E_ if k in {e["apelido"] for e in B["etapas"]}] == [e["apelido"] for e in B["etapas"]])
t("4.000 atualizações sorteadas: nada da empresa se perde, tudo do pacote entra e só pergunta onde os dois mexeram", errou == 0); errou and print(errou)
print(ok, "de", tot)
