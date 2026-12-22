"""Testes dos formatos e dos esquemas essenciais. O motor tem os seus próprios testes em motor/prova_motor.py."""
import copy,re,sqlite3,json
from pecas import *
import essenciais as E
class Erro(Exception): pass
ok=tot=0
def t(n,c):
    global ok,tot; tot+=1; ok+=bool(c); print("PASSOU" if c else "FALHOU",n)
def barra(f,txt=""):
    try: f(); return False
    except (Erro,sqlite3.IntegrityError) as x: return txt in str(x)
c=sqlite3.connect(":memory:"); [c.execute(x) for x in E.ddl()]; t("os 11 esquemas viram 20 tabelas num banco so",c.execute("select count(*) from sqlite_master where type='table'").fetchone()[0]==20)
ess={x["nome"] for x in E.ESS}; tabs={y["nome"]:x["nome"] for x in E.ESS for y in x["tabelas"]}
lg=[(tabs[y["nome"]],k[1].lstrip(">")) for x in E.ESS for y in x["tabelas"] for k in y["campos"] if k[1].startswith(">")]
t("toda ligacao dos essenciais aponta para essencial ou para o motor",all(b in tabs or b in E.MOTOR for _,b in lg))
c.execute("insert into contato(id,tipo,nome) values('ana','pessoa','Dra. Ana')"); c.execute("insert into lead(id,contato_id,situacao) values('l1','ana','novo')"); c.execute("update lead set situacao='convertido',convertido_em='2027-03-01'"); c.execute("insert into cliente(id,contato_id,situacao) values('c1','ana','ativo')")
t("lead vira cliente sem duplicar a pessoa",c.execute("select count(*) from contato").fetchone()[0]==1 and {r[0] for r in c.execute(next(x[4] for x in E.Q if x[0]=="ja_e_conhecido"),{"contato":"ana"})}=={"cliente","lead"})
t("contato sem identificador e recusado",barra(lambda:c.execute("insert into contato(id,tipo) values('z','pessoa')")))
t("recebido sem data e recusado",barra(lambda:c.execute("insert into recebimento(id,descricao,valor,situacao) values('r','x',10,'recebido')")))
t("negociacao perdida sem motivo e recusada",barra(lambda:c.execute("insert into negociacao(id,contato_id,funil_id,titulo,situacao,fechada_em) values('n','ana','f','x','perdida','2027-01-01')")))
P={"fuso":"-3 hours","cliente":"c1","contato":"ana","quantidade":10,"funil":"f","hoje":"2027-01-20","grupo":"g","proposta":"p","de":"2027-01-01","ate":"2027-02-01","setor":"s"}
def roda(q): c.execute(q[4],{k:P[k] for k in q[2]}).fetchall(); return set(re.findall(r":(\w+)",q[4]))==set(q[2]) and "limit" in q[4]
t("as consultas prontas rodam, com limite e so com os parametros declarados",all(roda(q) for q in E.Q))
def poe(tab,**v): c.execute(f"insert into {tab}({','.join(v)}) values({','.join('?'*len(v))})",tuple(v.values()))
poe("contato",id="clinica",tipo="empresa",nome="Clínica"); poe("contato",id="dona",tipo="pessoa",nome="Bia",trabalha_em_id="clinica"); poe("contato",id="recep",tipo="pessoa",nome="Rui",trabalha_em_id="clinica",telefone="1"); poe("contato",id="filho",tipo="pessoa",nome="Leo",telefone="1")
q=dict((x[0],x[4]) for x in E.Q); t("uma empresa cliente pode ter várias pessoas",[r[1] for r in c.execute(q["pessoas_da_empresa"],{"contato":"clinica","quantidade":9})]==["Bia","Rui"])
t("ninguem trabalha em si mesmo",barra(lambda:c.execute("update contato set trabalha_em_id='dona' where id='dona'")))
poe("cliente",id="k1",contato_id="dona",situacao="ativo"); poe("fornecedor",id="f1",contato_id="dona",situacao="ativo"); poe("pessoa_equipe",id="e1",contato_id="dona",fim="2026-01-01"); poe("pessoa_equipe",id="e2",contato_id="dona")
t("a mesma pessoa pode ser cliente, fornecedora e da equipe, sem repetir o cadastro",c.execute("select count(*) from contato where nome='Bia'").fetchone()[0]==1)
t("quem saiu da equipe pode voltar, mas nao fica duas vezes ao mesmo tempo",barra(lambda:poe("pessoa_equipe",id="e3",contato_id="dona")))
poe("lead",id="l8",contato_id="filho",situacao="descartado",motivo_descarte="sem verba"); poe("lead",id="l9",contato_id="filho",situacao="novo",indicado_por_id="dona"); t("lead descartado pode voltar como lead novo",barra(lambda:poe("lead",id="l10",contato_id="filho",situacao="novo")))
t("nenhuma consulta pronta mostra dado sigiloso",not any(re.search(r"\b"+f+r"\b",x[4]) and tb in x[4] for tb,f in E.SIGILOSOS for x in E.Q if "from documento" not in x[4]))
# venda
um=lambda q,*a:c.execute(q,a).fetchone()
poe("funil",id="v1",nome="Vendas",ordem=1,ativo=1); poe("etapa_funil",id="ev",funil_id="v1",nome="Proposta",ordem=1)
poe("contato",id="ze",tipo="pessoa",nome="Zé"); poe("lead",id="lz",contato_id="ze",situacao="em_conversa",origem="Instagram"); poe("negociacao",id="nz",contato_id="ze",funil_id="v1",etapa_id="ev",titulo="Site",situacao="aberta",valor_estimado=300000)
for v,es in ((1,"substituida"),(2,"enviada")): poe("proposta",id=f"pz{v}",contato_id="ze",negociacao_id="nz",grupo="gz",versao=v,estado=es,titulo="Site",mostrar_valores_por_item=1,enviada_em="2027-01-02")
def recusa(f):
    try: f(); return False
    except E.Recusa: return True
t("so a ultima versao enviada pode ser aceita",recusa(lambda:E.aceitar_proposta(c,"pz1","Zé","2027-01-05","cz")))
E.aceitar_proposta(c,"pz2","Zé, por mensagem","2027-01-05","cz"); E.aceitar_proposta(c,"pz2","Zé","2027-01-06","cz2")
t("aceitou a proposta: vira cliente, o lead fecha e a negociacao fica ganha, uma vez so",um("select count(*) from cliente where contato_id='ze'")[0]==1 and um("select situacao,convertido_em from lead where id='lz'")==("convertido","2027-01-05") and um("select situacao,etapa_id from negociacao where id='nz'")==("ganha",None))
poe("contato",id="ivo",tipo="pessoa",nome="Ivo"); poe("cliente",id="ci",contato_id="ivo",situacao="ex_cliente",desde="2020-01-01"); E.virar_cliente(c,"ivo","2027-01-05","x"); E.virar_cliente(c,"ivo","2027-01-05","y")
t("marcar a mao funciona sem proposta, e ex-cliente volta com a data antiga",um("select situacao,desde from cliente where contato_id='ivo'")==("ativo","2020-01-01"))
poe("contato",id="lu",tipo="pessoa",nome="Lu"); poe("proposta",id="pl",contato_id="lu",grupo="gl",versao=1,estado="enviada",titulo="x",mostrar_valores_por_item=1,enviada_em="2027-01-02"); E.aceitar_proposta(c,"pl","Lu","2027-01-05","cl",ligadas=())
t("com a reacao desligada, aceitar nao cria cliente",um("select count(*) from cliente where contato_id='lu'")[0]==0)
poe("item_proposta",id="i1",proposta_id="pl",ordem=1,descricao="Bolo",quantidade=3,valor_unitario=8000,valor=24000); t("conta errada na linha da proposta e recusada",barra(lambda:poe("item_proposta",id="i2",proposta_id="pl",ordem=2,descricao="Bolo",quantidade=3,valor_unitario=8000,valor=20000)))
poe("recebimento",id="r1",contato_id="ze",descricao="Entrada",valor=100000,situacao="aberto",vence_em="2027-01-10"); E.receber_parte(c,"r1",40000,"2027-01-08","r2")
t("pagou uma parte: divide em dois e a soma continua a mesma",um("select sum(valor) from recebimento where descricao like 'Entrada%'")[0]==100000 and um("select valor,situacao from recebimento where id='r2'")==(60000,"aberto"))
t("cancelar cobranca exige o motivo",barra(lambda:c.execute("update recebimento set situacao='cancelado' where id='r2'")))
poe("parcela_proposta",id="pp1",proposta_id="pz2",ordem=1,descricao="Entrada site",valor=150000,prazo="2027-01-05"); poe("parcela_proposta",id="pp2",proposta_id="pz2",ordem=2,descricao="Saldo site",valor=150000)
antes=um("select count(*) from recebimento where origem_registro='pz2'")[0]; lst=E.parcelas_para_conferir(c,"pz2"); lst[1]["vence_em"]="2027-02-20"; n1=E.confirmar_parcelas(c,"pz2",lst); n2=E.confirmar_parcelas(c,"pz2",lst)
t("aceitar nao lanca dinheiro sozinho; voce confere, muda a data e confirma, uma vez so",antes==0 and (n1,n2)==(2,0) and um("select vence_em from recebimento where id='pz2-r2'")[0]=="2027-02-20")
# organizacao
cp=lambda i,ini,**v:poe("compromisso",id=i,titulo=i,inicio=ini,dia_inteiro=0,fuso="America/Sao_Paulo",**{"situacao":"marcado",**v})
cp("semanal","2027-01-04T13:00:00",recorrencia="FREQ=WEEKLY"); cp("mudou","2027-03-10T15:00:00",excecao_de_id="semanal",dia_original="2027-03-08"); cp("caiu","2027-03-15T13:00:00",excecao_de_id="semanal",dia_original="2027-03-15",situacao="cancelado"); cp("visita","2027-03-11T09:00:00")
t("reuniao semanal aparece meses depois; um dia mudado e um cancelado nao mexem na serie",E.agenda(c,"2027-03-01T00:00:00","2027-04-01T00:00:00")==[("2027-03-01T13:00:00","semanal"),("2027-03-10T15:00:00","mudou"),("2027-03-11T09:00:00","visita"),("2027-03-22T13:00:00","semanal"),("2027-03-29T13:00:00","semanal")])
doc=lambda i,**v:poe("documento",id=i,titulo=i,tipo="documento",endereco="http://x",sigiloso=0,principal=0,**v)
doc("alvara26",vence_em="2027-01-31"); doc("seguro",vence_em="2027-01-20"); doc("alvara27",vence_em="2028-01-31",substitui_id="alvara26")
t("documento renovado para de avisar que vai vencer",[r[0] for r in c.execute(next(x[4] for x in E.Q if x[0]=="documentos_vencendo"),{"ate":"2027-02-28","quantidade":9})]==["seguro"])
# formatos finais conferidos por codigo
import formatos_schema as FS
from jsonschema import Draft202012Validator as DV
for x in FS.DEF.values(): DV.check_schema(x)
vale=lambda x:not list(DV(FS.DEF[x["peca"]]).iter_errors(json.loads(json.dumps(x))))
certas=[POST,AVALIA,ALTERA,PUBLICA,F_CLIENTE,F_INTERNO,ENCOMENDA,PRODUZ,COBRA,F_PADARIA,ULTIMOS,FIGMA,FRETE,POSTS,PACOTE]
for x in certas:
    if not vale(x): print("ERRO",x["nome"],[ (list(e.path),e.message[:120]) for e in DV(FS.DEF[x["peca"]]).iter_errors(x)][:3])
t(f"as {len(certas)} pecas de exemplo passam no formato final",all(map(vale,certas)))
def ruim(x,f): y=copy.deepcopy(x); f(y); return not vale(y)
erradas=[ruim(POST,lambda y:y["etapas"][0].update(quem="robo")),ruim(POST,lambda y:y.pop("recebe")),ruim(POST,lambda y:y["etapas"][0]["conexoes"].update(planilha=[])),ruim(POST,lambda y:y.update(processos_ligados=[])),ruim(POST,lambda y:y["etapas"][3].update(quem="agente")),ruim(COBRA,lambda y:y["etapas"][0].pop("funcao")),ruim(AVALIA,lambda y:y["etapas"][0].update(modelo={"lista":["x"],"se_acabar":"esperar"})),
 ruim(F_CLIENTE,lambda y:y["ligacoes"][0].update(tipo="depois")),ruim(F_CLIENTE,lambda y:y.pop("comeca_com")),ruim(ULTIMOS,lambda y:y.pop("limite")),ruim(FIGMA,lambda y:y.update(segredo="abc-123-senha")),ruim(FRETE,lambda y:y["acoes"][0].pop("efeito")),ruim(POSTS,lambda y:y.update(categoria="opcional")),ruim(PACOTE,lambda y:y.update(dados=[]))]
t(f"as {len(erradas)} pecas erradas de proposito sao recusadas",all(erradas))
if not all(erradas): print("ERRO indices",[i for i,v in enumerate(erradas) if not v])
print(ok,"de",tot)
