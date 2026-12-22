"""Os 11 essenciais escritos como qualquer outro esquema: a mesma fábrica cria os dois."""
import os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(os.path.dirname(AQUI), "formatos"), os.path.dirname(AQUI)]
import essenciais as E
R = lambda r, **k: dict(regra=r, travada=True, **k)
REGRAS = dict(contato=[R("um_destes", campos=["nome", "empresa", "telefone", "email", "instagram"]), R("nao_aponta_para_si", campo="trabalha_em")], lead=[R("exige", quando={"situacao": "descartado"}, campo="motivo_descarte"), R("exige", quando={"situacao": "convertido"}, campo="convertido_em")], pessoa_equipe=[R("nao_antes", campo="fim", de="inicio")],
 etapa_funil=[R("entre", campo="probabilidade", de=0, ate=100)], negociacao=[R("so_quando", quando={"situacao": "aberta"}, campo="etapa"), R("exige", quando={"situacao": ["ganha", "perdida"]}, campo="fechada_em"), R("exige", quando={"situacao": "perdida"}, campo="motivo_perda")], proposta=[R("exige", quando={"estado": "aceita"}, campo="aceita_em"), R("exige", quando={"estado": ["enviada", "aceita", "recusada"]}, campo="enviada_em")],
 recebimento=[R("so_quando", quando={"situacao": "recebido"}, campo="recebido_em"), R("exige", quando={"situacao": "cancelado"}, campo="motivo_cancelamento"), R("minimo", campo="valor", valor=0)], compromisso=[R("nao_antes", campo="fim", de="inicio"), R("juntos", campos=["excecao_de", "dia_original"]), R("nunca_juntos", campos=["excecao_de", "recorrencia"])], documento=[R("um_destes", campos=["arquivo", "endereco"])],
 produto_servico=[R("minimo", campo="preco", valor=0)], item_proposta=[R("maior_que", campo="quantidade", valor=0), R("conta", campo="valor", quantidade="quantidade", vezes="valor_unitario")])
U = dict(contato_etiqueta=[["contato", "etiqueta"]], cliente=[["contato"]], lead=[dict(campos=["contato"], quando={"situacao": ["novo", "em_conversa"]})], fornecedor=[["contato"]], pessoa_equipe=[dict(campos=["contato"], quando={"fim": None})], etapa_funil=[["funil", "nome"]], proposta=[["grupo", "versao"], dict(campos=["grupo"], quando={"estado": "aceita"})], compromisso=[dict(campos=["id_externo"], quando={"id_externo": "*"}), dict(campos=["excecao_de", "dia_original"], quando={"excecao_de": "*"})], produto_servico=[dict(campos=["nome"], quando={"ativo": 1})], documento=[dict(campos=["substitui"], quando={"substitui": "*"})])
# Quem muda o quê. O que não está aqui: o agente propõe e você aprova. so_acao: só uma ação com nome muda (contratos/src/acoes.ts)
QUEM = dict(proposta=dict(so_acao=["grupo", "versao", "estado", "enviada_em", "aceita_em", "aceita_como"]), negociacao=dict(so_acao=["situacao", "fechada_em", "ultima_atividade_em"]), recebimento=dict(so_acao=["situacao", "recebido_em"], sensivel=True),
 item_proposta=dict(sensivel=True), parcela_proposta=dict(sensivel=True), abertura_proposta=dict(so_acao=["quando", "dispositivo"]), conversa=dict(agente_direto=True))
# Aberto impede excluir aquilo de que depende (L-08). Parte sai junto com o todo
ABERTO = dict(lead=dict(situacao=["novo", "em_conversa"]), negociacao=dict(situacao=["aberta"]), proposta=dict(estado=["rascunho", "enviada"]), recebimento=dict(situacao=["aberto"]), cliente=dict(situacao=["ativo"]))
PARTE = dict(contato_etiqueta="contato", conversa="contato", etapa_funil="funil", item_proposta="proposta", parcela_proposta="proposta", abertura_proposta="proposta")
def campo(tab, c):
    n, tp, ob, desc = c; d = dict(nome=n, rotulo=n.replace("_", " ").capitalize(), ajuda=desc)
    if ob: d["obrigatorio"] = True
    if (tab, n) in E.SIGILOSOS: d["sigiloso"] = True
    if tp.startswith(">>"): d |= dict(tipo="arquivo") if tp[2:] == "arquivo" else dict(tipo="referencia", aponta=tp[2:])
    elif tp.startswith(">"): d |= dict(tipo="referencia", aponta=tp[1:])
    elif tp.startswith("opcao:"): d |= dict(tipo="opcao", opcoes=tp[6:].split(","))
    elif tp.startswith("lista:"): d |= dict(tipo="lista", lista=tp[6:])
    else: d["tipo"] = tp
    return d
slug = lambda s: re.sub(r"[^a-z]+", "_", s.lower().translate(str.maketrans("áâãçéêíóôõú", "aaaceeiooou"))).strip("_")
def funcao(q):
    """As consultas prontas dos essenciais também são funções, e já vêm testadas."""
    n, faz, ent, vazio, sql = q; tabs = sorted(set(re.findall(r"\b(?:from|join)\s+(\w+)", sql, re.I)) & {t["nome"] for e in E.ESS for t in e["tabelas"]}); lim = re.search(r"limit\s+(:?\w+)\s*$", sql, re.I)[1]
    return dict(peca="funcao", nome=n, faz=faz, recebe=[dict(chave=k, tipo="data" if k in ("de", "ate", "hoje") else "numero" if k == "quantidade" else "texto" if k in ("grupo", "setor", "fuso") else "referencia", obrigatoria=True) for k in ent], entrega=[dict(chave="linhas", tipo="lista")],
        precisa=[dict(tipo="tabelas", conexao=t, acao="ler") for t in tabs], por_dentro="consulta", consulta=sql, limite=100 if lim.startswith(":") else int(lim), onde_roda="servidor", se_vazio=vazio if vazio in ("seguir", "avisar", "esperar") else "seguir")
# As três consultas do próprio motor: valem para qualquer empresa e não dependem de nenhum esquema
def _m(nome, faz, recebe, tabelas, sql): return dict(peca="funcao", nome=nome, faz=faz, recebe=[dict(chave=k, tipo=t, obrigatoria=True) for k, t in recebe], entrega=[dict(chave="linhas", tipo="lista")], precisa=[dict(tipo="tabelas", conexao=t, acao="ler") for t in tabelas], por_dentro="consulta", consulta=" ".join(sql.split()), limite=100, onde_roda="servidor", se_vazio="seguir")
MOTOR = [
 _m("resumo_do_dia", "O que ficou feito, o que está aberto e o que vem amanhã", (("inicio_do_dia", "texto"), ("fim_do_dia", "texto"), ("amanha", "data"), ("quantidade", "numero")), ["etapa", "ponto_ancoragem"], """
   select situacao, tipo, nome, quem, processo_id, detalhe from (
    select 2 as o, 'aberto' as situacao, 'decisao' as tipo, nome, 'pessoa' as quem, processo_id, null as detalhe, prazo_validacao as quando from ponto_ancoragem where excluido_em is null and estado in ('aguardando_validacao','parado')
    union all select 3, 'aberto', 'etapa', nome, quem, processo_id, espera_detalhe, prazo from etapa where excluido_em is null and estado in ('pronta','em_andamento','esperando') and coalesce(substr(espera_ate,1,10),inicio_previsto,prazo,'')<>:amanha
    union all select 1, 'amanha', 'etapa', nome, quem, processo_id, espera_detalhe, prazo from etapa where excluido_em is null and estado in ('bloqueada','pronta','em_andamento','esperando') and coalesce(substr(espera_ate,1,10),inicio_previsto,prazo)=:amanha
    union all select 4, 'feito', 'decisao', nome, 'pessoa', processo_id, null, liberado_em from ponto_ancoragem where excluido_em is null and liberado_em>=:inicio_do_dia and liberado_em<:fim_do_dia
    union all select 5, 'feito', 'etapa', nome, quem, processo_id, null, concluida_em from etapa where excluido_em is null and estado='concluida' and concluida_em>=:inicio_do_dia and concluida_em<:fim_do_dia
   ) order by o, quando is null, quando, nome limit :quantidade"""),
 _m("historico_da_etapa", "Quantas vezes uma etapa rodou, quantas foi refeita ou falhou e quanto tempo levou, por quem faz", (("processo", "texto"), ("etapa", "texto"), ("quantidade", "numero")), ["etapa", "execucao", "processo_aplicado", "versao_modelo_processo", "modelo_processo"], """
   select e.quem, count(*) as vezes, sum(e.estado='concluida') as concluidas, sum(e.rodada-1) as refeitas, sum((select count(*) from execucao x where x.etapa_id=e.id and x.resultado='falhou')) as falhas,
    round(avg((select sum((julianday(x.fim)-julianday(x.inicio))*1440) from execucao x where x.etapa_id=e.id and x.fim is not null)),1) as minutos_em_media, max(e.concluida_em) as ultima_vez
   from modelo_processo m join versao_modelo_processo v on v.modelo_id=m.id join processo_aplicado p on p.versao_modelo_id=v.id join etapa e on e.processo_id=p.id
   where m.nome=:processo and e.apelido=:etapa and e.estado<>'bloqueada' and e.excluido_em is null and p.excluido_em is null group by e.quem order by vezes desc limit :quantidade"""),
 _m("falhas_e_tentativas", "Que etapas mais falharam ou foram refeitas num período, com o último motivo", (("inicio", "texto"), ("fim", "texto"), ("quantidade", "numero")), ["etapa", "execucao", "processo_aplicado", "versao_modelo_processo", "modelo_processo"], """
   with x as (select etapa_id, count(*) as tentativas, sum(resultado='falhou') as falhas, sum(resultado='interrompida') as interrompidas, max(rodada) as rodada from execucao where inicio>=:inicio and inicio<:fim and excluido_em is null group by etapa_id)
   select m.nome as processo, e.nome as etapa, sum(x.tentativas) as tentativas, sum(x.falhas) as falhas, sum(x.interrompidas) as interrompidas, sum(x.rodada-1) as refeitas,
    (select y.motivo_falha from execucao y join etapa z on z.id=y.etapa_id join processo_aplicado q on q.id=z.processo_id join versao_modelo_processo w on w.id=q.versao_modelo_id where w.modelo_id=m.id and z.apelido=e.apelido and y.resultado='falhou' and y.inicio>=:inicio and y.inicio<:fim order by y.fim desc, y.id desc limit 1) as ultimo_motivo
   from x join etapa e on e.id=x.etapa_id join processo_aplicado p on p.id=e.processo_id join versao_modelo_processo v on v.id=p.versao_modelo_id join modelo_processo m on m.id=v.modelo_id
   group by m.id, e.apelido having sum(x.falhas)+sum(x.interrompidas)+sum(x.rodada-1)>0 order by falhas desc, refeitas desc, etapa limit :quantidade"""),
]
FUNCOES = [funcao(q) for q in E.Q] + MOTOR
ESQUEMAS = [dict(peca="esquema", nome=slug(e["nome"]), rotulo=e["nome"], categoria="essencial", depende=[slug(x) for x in e["depende"]], tabelas=[dict(nome=t["nome"], rotulo=t["desc"], campos=[campo(t["nome"], c) for c in t["campos"]], regras=REGRAS.get(t["nome"], []), nao_repete=U.get(t["nome"], [])) | {k: d[t["nome"]] for k, d in (("quem_muda", QUEM), ("aberto_quando", ABERTO), ("parte_de", PARTE)) if t["nome"] in d} for t in e["tabelas"]]) for e in E.ESS]
