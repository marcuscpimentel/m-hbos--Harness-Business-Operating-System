"""Preenche o banco de teste com um mês fictício de uma empresa de exemplo, a Agência Exemplo: janeiro de 2027.

"Hoje" no teste é quarta-feira, 20/01/2027, 10h30. Todos os nomes de clínicas e pessoas são fictícios.
Cada registro criado também gera um evento de histórico (quem criou e quando).
"""
import json
import sqlite3

HOJE = "2027-01-20"
AGORA = "2027-01-20T10:30:00"

MARCOS, CLAUDE, SISTEMA = "at_marcos", "at_claude", "at_sistema"
from indicadores import INDICADORES, fechar_mes  # noqa: E402  (D-046)
from biblioteca import FONTES, LEGENDA_2_CRITERIOS, PROCESSOS, TAREFAS, fontes_da_sequencia  # noqa: E402  (fase 2, etapa 2)

# Colunas JSON do modelo lógico: um texto solto vira texto JSON ("mcp" -> "\"mcp\"") para passar no json_valid
import os as _os
_LOGICO = json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "modelo_logico", "modelo_logico.json"), encoding="utf-8"))
COLUNAS_JSON = {(t["nome"], c["nome"]) for t in _LOGICO["tabelas"] for c in t["cols"] if c["tipo"] == "json"}
# Dinheiro em centavos (L-03): aqui os valores são escritos em reais e convertidos na gravação
COLUNAS_DINHEIRO = {(t["nome"], c["nome"]) for t in _LOGICO["tabelas"] for c in t["cols"] if c["tipo"] == "dinheiro"}
# Instantes em UTC com Z (L-04): aqui são escritos sem o Z, para ler fácil, e ganham o Z na gravação (achado da fase 2, CT-09).
# As horas do mês de teste são fictícias; o Z só diz que são instantes, como o contrato exige.
COLUNAS_DATA_HORA = {(t["nome"], c["nome"]) for t in _LOGICO["tabelas"] for c in t["cols"] if c["tipo"] == "data_hora"}
import re as _re


def _z(v):
    if isinstance(v, str) and _re.match(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$", v):
        return v + ("Z" if len(v) == 19 else ":00Z")
    if isinstance(v, str) and _re.match(r"^\d{4}-\d{2}-\d{2}$", v):  # só o dia, num instante: meio-dia, para o dia não mudar no fuso da empresa
        return v + "T12:00:00Z"
    return v


def _sem_acento(t):
    import unicodedata
    return unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()


def _json(tabela, k, v):
    if (tabela, k) in COLUNAS_DATA_HORA:
        return _z(v)
    if (tabela, k) in COLUNAS_DINHEIRO and v is not None:
        return int(round(v * 100))
    if isinstance(v, (dict, list)):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, str) and (tabela, k) in COLUNAS_JSON:
        try:
            json.loads(v)
            return v
        except ValueError:
            return json.dumps(v, ensure_ascii=False)
    return v


class Banco:
    def __init__(self, con):
        self.con = con
        self.n_hist = 0
        self.n_ev = 0

    def ins(self, tabela, id_, em="2027-01-02T09:00:00", por=MARCOS, hist=True, **cols):
        pacote = {k: cols.pop(k) for k in PACOTE if k in cols} if tabela == "entregavel" else {}
        self._ins(tabela, id_, em, por, hist, **cols)
        if pacote.get("item_comercial_id"):  # o lado do pacote fica do lado do contrato, em entregavel_pacote (D-058)
            self._ins("entregavel_pacote", "ep" + id_[2:], em, por, hist, entregavel_id=id_, **pacote)
        return id_

    def _ins(self, tabela, id_, em, por, hist, **cols):
        etiquetas = cols.pop("etiquetas", None) if tabela == "contato" else None  # viraram tabela (L-13)
        cols = {k: _json(tabela, k, v) for k, v in cols.items()}
        cols = {"id": id_, **cols}
        if tem_coluna(self.con, tabela, "criado_em"):  # tabelas de ligação e o histórico não têm (modelo lógico, L-05)
            cols.update({"criado_em": _z(em), "criado_por_id": por})
        q = f"INSERT INTO {tabela} ({', '.join(cols)}) VALUES ({', '.join('?' * len(cols))})"
        try:
            self.con.execute(q, list(cols.values()))
        except Exception as e:
            raise SystemExit(f"{tabela} {id_}: {e} · {cols}")
        for et in etiquetas or []:
            self.con.execute("INSERT INTO contato_etiqueta (contato_id, etiqueta) VALUES (?, ?)", (id_, et))
        if hist:
            self.hist(tabela, id_, "criar", em, por, depois={k: v for k, v in cols.items() if k not in ("criado_em", "criado_por_id")})
        return id_

    def hist(self, entidade, entidade_id, acao, em, por, antes=None, depois=None, origem="ui", sugestao=None, execucao=None):
        self.n_hist += 1
        self.con.execute(
            "INSERT INTO evento_historico (id, momento, ator_id, origem, entidade, entidade_id, acao, antes, depois, sugestao_id, execucao_id)"
            " VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (f"eh_{self.n_hist:05d}", _z(em), por, origem, entidade, entidade_id, acao,
             json.dumps(antes, ensure_ascii=False) if antes else None, json.dumps(depois, ensure_ascii=False) if depois else None,
             sugestao, execucao))

    def mudar(self, tabela, id_, em, por, origem="ui", **novos):
        if tabela == "entregavel" and any(k in PACOTE for k in novos):  # D-058: o lado do pacote muda em entregavel_pacote
            self.mudar("entregavel_pacote", "ep" + id_[2:], em, por, origem, **{k: novos.pop(k) for k in list(novos) if k in PACOTE})
            if not novos:
                return
        novos = {k: _json(tabela, k, v) for k, v in novos.items()}
        antes = dict(zip(novos, self.con.execute(f"SELECT {', '.join(novos)} FROM {tabela} WHERE id=?", (id_,)).fetchone()))
        sets = ", ".join(f"{k}=?" for k in novos)
        try:
            self.con.execute(f"UPDATE {tabela} SET {sets}, alterado_em=?, alterado_por_id=?, versao_registro = versao_registro + 1 WHERE id=?",
                             [*novos.values(), _z(em), por, id_])
        except Exception as e:
            raise SystemExit(f"mudar {tabela} {id_}: {e} · {novos}")
        self.hist(tabela, id_, "alterar", em, por, antes=antes, depois=novos, origem=origem)

    def evento(self, tipo, entidade, entidade_id, em, **dados):
        self.n_ev += 1
        self.ins("evento_sistema", f"es_{self.n_ev:04d}", em=em, por=SISTEMA, hist=False, ordem=self.n_ev, tipo=tipo,
                 entidade=entidade, entidade_id=entidade_id, dados=dados or None)


# As colunas do entregável que ficam do lado do contrato, em entregavel_pacote (D-058)
PACOTE = ("item_comercial_id", "periodo", "relacao_pacote", "motivo_extra", "ajuste_origem_id")


def tem_coluna(con, tabela, coluna):
    return any(r[1] == coluna for r in con.execute(f"PRAGMA table_info({tabela})"))


def __H__(x):  # resumo fictício e único por credencial
    import hashlib
    return hashlib.sha256(x.encode()).hexdigest()


def preencher(con):
    b = Banco(con)
    I = b.ins

    # ---------------- Fundação ----------------
    I("ator", MARCOS, em="2026-12-01T09:00:00", por=MARCOS, tipo="pessoa", nome="Marcos", email="marcos@agenciaexemplo.example", ativo=1)
    I("ator", CLAUDE, em="2026-12-01T09:00:00", tipo="agente", nome="Claude", ativo=1)
    I("ator", SISTEMA, em="2026-12-01T09:00:00", tipo="sistema", nome="Sistema", ativo=1)
    for k, g, v in [("fuso", "geral", "America/Sao_Paulo"), ("limite_tarefas_por_sessao", "agente", 10), ("reserva_minutos", "agente", 15),
                    ("prazo_em_dias", "processos", "uteis"), ("etiquetas_contato", "contatos", ["parceiro", "indicação"]),
                    ("assinatura_no_aceite", "comercial", False), ("metricas_instagram", "social", ["curtidas", "comentarios", "salvos"]),
                    ("motivos_extra", "entregaveis", ["cortesia", "cobrado à parte", "reposição", "adiantado"]), ("confirmar_aprovacao_apos_dias", "social", 60),
                    ("dia_fechamento", "indicadores", 1), ("indicadores_ligados", "indicadores", [i[0] for i in INDICADORES]),
                    # arquitetura do harness (D-048 a D-054; aprovadas em 20/12/2026). Os nomes dos modelos e os horários são exemplos:
                    # os horários padrão da varredura estão na Q-004; os limites de uso por ferramenta ficam vazios até a Q-090.
                    ("profundidade_max_processos", "processos", 2), ("modelos_ia", "agente", ["modelo_rapido", "modelo_forte"]),
                    ("horarios_varredura_pontos", "lembretes", ["09:00", "13:00", "17:00"]),
                    ("limites_uso_por_ferramenta", "agente", {"claude_code": None, "codex": None}), ("ferramenta_preferida", "agente", "claude_code"),
                    # D-058: a lista das ferramentas de IA e o conector que acorda cada uma; os canais de aviso; os tipos que viram publicação
                    ("ferramentas_ia", "agente", ["claude_code", "codex"]), ("conector_por_ferramenta", "agente", {"claude_code": "canal", "codex": "iniciador"}),
                    ("canais_aviso", "lembretes", ["telegram", "email"]),
                    ("tipos_que_viram_publicacao", "social", ["te_imagem", "te_carrossel", "te_video"])]:
        I("configuracao", f"cfg_{k}", em="2026-12-01T09:00:00", grupo=g, chave=k, valor=json.dumps(v, ensure_ascii=False), valor_padrao=json.dumps(v, ensure_ascii=False))
    I("definicao_campo_personalizado", "dc_especialidade", aplica_a="contato", chave="especialidade", rotulo="Especialidade da clínica",
      tipo_valor="lista", opcoes=["odontologia", "dermatologia", "estética", "laboratório"], ordem=1, obrigatorio=0)
    I("credencial_acesso", "cr_mcp", ator_id=CLAUDE, tipo="token_mcp", segredo_hash=__H__("cr_mcp"), escopo={"permissoes": ["mcp:tudo"]})
    I("credencial_acesso", "cr_canal", ator_id=SISTEMA, tipo="token_canal", segredo_hash=__H__("cr_canal"), escopo={"permissoes": ["eventos:ler"]})
    I("regra_lembrete", "rl_agenda", nome="Agenda do dia", tipo="horario_fixo", parametros={"hora": "07:00", "conteudo": "agenda do dia"}, canais=["telegram"], ativa=1)
    I("regra_lembrete", "rl_prazo", nome="Um dia antes do prazo", tipo="antes_do_prazo", parametros={"antecedencia_dias": 1, "hora": "08:00"}, canais=["telegram"], ativa=1)
    I("regra_lembrete", "rl_ponto", nome="Ponto esperando validação", tipo="evento", parametros={"evento": "ponto_aguardando_validacao", "repetir_horas": 4}, canais=["telegram"], ativa=1)
    I("regra_lembrete", "rl_pontos_abertos", nome="Todos os pontos em aberto", tipo="pontos_em_aberto", parametros={"conteudo": "pontos em aberto, os vencidos primeiro"},
      canais=["telegram"], ativa=1)  # D-053: nos horários da varredura, sem modelo
    I("regra_lembrete", "rl_followup", nome="Follow-up sem resposta", tipo="sem_atividade", parametros={"dias_sem_atividade": 3}, canais=["telegram"], ativa=1)

    # ---------------- Contatos e marcas ----------------
    I("contato", "ct_agencia", em="2026-12-01T09:00:00", tipo="interno", empresa="Agência Exemplo", email="contato@agenciaexemplo.example", instagram="@agenciaexemplo",
      ficha="Empresa de marketing e design para clínicas. Começa em 2027 com 5 serviços: identidade visual, social media, sites, vídeos e papelaria digital.")
    I("contato", "ct_x", em="2026-12-02T10:00:00", tipo="externo", situacao="cliente", nome_pessoa="Dra. Ana Lima", empresa="Clínica X Odontologia",
      instagram="@clinicax", telefone="(11) 90000-0001", email="ana@clinicax.example", origem_lead="indicação",
      ficha="Clínica odontológica de bairro, 2 cadeiras, público familiar. Quer parecer moderna sem perder a proximidade.",
      campos_extra={"especialidade": "odontologia"})
    I("contato", "ct_y", em="2026-11-20T10:00:00", tipo="externo", situacao="cliente", nome_pessoa="Dr. Paulo Reis", empresa="Clínica Y",
      instagram="@clinicay", email="paulo@clinicay.example", origem_lead="Instagram",
      ficha="Clínica com duas frentes: estética e odontologia, cada uma com marca própria.", campos_extra={"especialidade": "estética"})
    I("contato", "ct_vita", em="2026-12-15T10:00:00", tipo="externo", situacao="cliente", etiquetas=["parceiro"], empresa="Laboratório Vita",
      nome_pessoa="Carla Souza", email="carla@labvita.example", campos_extra={"especialidade": "laboratório"})
    I("contato", "ct_bemviver", em="2027-01-10T10:00:00", tipo="externo", situacao="cliente", etiquetas=["parceiro"], empresa="Clínica Bem Viver",
      nome_pessoa="Rui Matos", telefone="(11) 90000-0004")
    I("contato", "ct_sorrir", em="2027-01-16T15:00:00", tipo="externo", situacao="lead", instagram="@clinicasorrir")  # só o @
    I("contato", "ct_dermasul", em="2027-01-08T10:00:00", tipo="externo", situacao="lead", empresa="Derma Sul", nome_pessoa="Lia Prado", email="lia@dermasul.example")
    I("contato", "ct_prime", em="2026-12-20T10:00:00", tipo="externo", situacao="lead", empresa="Odonto Prime", telefone="(11) 90000-0007")
    I("contato", "ct_vidaplena", em="2026-12-03T10:00:00", tipo="externo", situacao="lead", empresa="Clínica Vida Plena")
    I("contato", "ct_bemestar", em="2027-01-12T10:00:00", tipo="externo", situacao="lead", empresa="Instituto Bem Estar")
    I("marca", "mc_agencia", contato_id="ct_agencia", nome="Agência Exemplo", posicionamento="Marketing que entende de clínica", tom_de_voz="Próximo, claro, sem jargão",
      identidade_visual_texto="Verde-petróleo e branco; títulos em sans-serif pesada; fotos reais de consultório.")
    I("marca", "mc_x", contato_id="ct_x", nome="Clínica X", tom_de_voz="Acolhedor e familiar")
    I("marca", "mc_y_estetica", contato_id="ct_y", nome="Y Estética", tom_de_voz="Sofisticado, sem promessas de resultado",
      identidade_visual_texto="Nude e dourado; serifada elegante.", identidade_visual_link="https://drive.google.com/…/y-estetica")
    I("marca", "mc_y_odonto", contato_id="ct_y", nome="Y Odonto", tom_de_voz="Didático")
    I("marca", "mc_vita", contato_id="ct_vita", nome="Laboratório Vita")

    # ---------------- Biblioteca ----------------
    for k, n in [("mkt", "Marketing"), ("com", "Comercial"), ("adm", "Administrativo")]:
        I("area_interna", f"ar_{k}", em="2026-12-01T09:00:00", nome=n, ativa=1)
    for k, n, tp in [("claude", "Claude", "texto"), ("figma", "Figma", "design"), ("drive", "Google Drive", "arquivos"), ("insta", "Instagram", "rede social")]:
        I("ferramenta", f"fe_{k}", em="2026-12-01T09:00:00", nome=n, tipo=tp)
    for k, n in [("legenda", "legenda-instagram"), ("marca", "aplicar-marca"), ("proposta", "proposta-comercial")]:
        I("skill", f"sk_{k}", em="2026-12-01T09:00:00", nome=n, caminho_repositorio=f"skills/{n}/SKILL.md", versao_commit="a1b2c3d")
    # Fontes, Modelos de Tarefa e Modelos de Processo no formato da fase 2, etapa 2 (biblioteca.py, CONTRATOS.md §5).
    # Publicados em 20 e 21/11, antes do primeiro processo aplicado (28/11): um processo usa a versão atual na aplicação (Q-088).
    for k, caminhos in FONTES.items():
        I("fonte_dados", f"fd_{k}", em="2026-12-01T09:00:00", chave=k, caminhos=caminhos)

    def versao_tarefa(id_, k, em, numero, criterios=None, nota=None):
        nome, dur, apta, ferrs, skills, entradas, saidas, passos, crit, efeitos = TAREFAS[k]
        I("versao_modelo_tarefa", id_, em=em, modelo_id=f"mt_{k}", numero=numero, objetivo=nome, entradas=entradas, saidas=saidas, passos=passos,
          criterios_qualidade=criterios or crit, duracao_padrao=dur, modo_padrao="manual", apta_para_ia=apta, usa_skills=1 if skills else 0,
          efeitos=efeitos, publicada_em=em, nota_mudanca=nota)
        for f in ferrs:
            con.execute("INSERT INTO versao_tarefa_ferramenta VALUES (?,?)", (id_, f))
        for sk in skills:
            con.execute("INSERT INTO versao_tarefa_skill VALUES (?,?)", (id_, sk))

    for k, (nome, *_r) in TAREFAS.items():
        I("modelo_tarefa", f"mt_{k}", em="2026-11-20T09:00:00", nome=nome, situacao="ativo", versao_atual=1)
        versao_tarefa(f"mtv_{k}_1", k, "2026-11-20T09:00:00", 1)
    # a legenda ganhou uma versão 2 em 15/01; os processos antigos continuam na versão 1
    versao_tarefa("mtv_legenda_2", "legenda", "2027-01-15T11:00:00", 2, criterios=LEGENDA_2_CRITERIOS, nota="CTA obrigatório no fim")
    b.mudar("modelo_tarefa", "mt_legenda", "2027-01-15T11:00:00", MARCOS, versao_atual=2)

    for k, (nome, params, seq, agenda, area, *ligados) in PROCESSOS.items():
        I("modelo_processo", f"mp_{k}", em="2026-11-21T09:00:00", nome=nome, situacao="ativo", versao_atual=1)
        I("versao_modelo_processo", f"mpv_{k}_1", em="2026-11-21T09:00:00", modelo_id=f"mp_{k}", numero=1, parametros=params, sequencia=seq,
          dono_padrao=("empresa" if area else None), area_padrao_id=area, agendamento_padrao=agenda, publicada_em="2026-11-21T09:00:00",
          processos_ligados=(ligados[0] if ligados else None))
        for i, it in enumerate(seq, 1):  # a cópia de consulta da sequência (L-13)
            con.execute("INSERT INTO versao_processo_sequencia VALUES (?,?,?,?,?)",
                        (f"mpv_{k}_1", i, it["tipo"], it["apelido"], it.get("modelo_tarefa_id")))
        for f in fontes_da_sequencia(seq):
            con.execute("INSERT INTO versao_processo_fonte VALUES (?,?)", (f"mpv_{k}_1", f"fd_{f}"))
    I("gatilho_evento", "gt_onboarding", em="2026-12-06T09:00:00", tipo_evento="pagamento_confirmado", filtro={"primeira_parcela": True},
      modelo_processo_id="mp_onb", preenchimento={"dono": "evento.contato_id", "ancora": "evento.paga_em", "parametros": {"contrato": "evento.contrato_id"}}, ativo=1)
    I("modelo_estrutura_pastas", "mep_cliente", em="2026-12-06T09:00:00", nome="Cliente padrão",
      arvore=["{cliente}/01-Briefing", "{cliente}/02-Projetos/{projeto}/Design", "{cliente}/03-Entregas"], quando_criar="pagamento_confirmado")

    # ---------------- Comercial ----------------
    servicos = {"iv": ("Identidade visual", "mp_iv"), "sm": ("Social media", "mp_agenda"), "site": ("Sites e landing pages", "mp_site"),
                "video": ("Vídeos", None), "pap": ("Papelaria digital", None)}
    I("modelo_pagina", "pg_proposta", em="2026-12-06T09:00:00", tipo="proposta", nome="Proposta (geral)", conteudo={"blocos": [{"tipo": "capa"}, {"tipo": "escopo"}, {"tipo": "valores"}, {"tipo": "aceite"}]})
    I("modelo_pagina", "pg_envelope", em="2026-12-06T09:00:00", tipo="envelope", nome="Envelope animado", conteudo={"blocos": [{"tipo": "envelope"}]})
    for k, (n, mp) in servicos.items():
        I("servico", f"sv_{k}", em="2026-12-06T09:00:00", nome=n, modelo_processo_id=mp, ativo=1)
    I("modelo_condicoes_comerciais", "mcc_4030", em="2026-12-06T09:00:00", nome="40/30/30", conteudo={"parcelas": [
      {"descricao": "Entrada", "percentual": 40, "quando": "na assinatura"},
      {"descricao": "Layout", "percentual": 30, "quando": "depois da entrega do layout", "depois_da_medicao": True},
      {"descricao": "Entrega", "percentual": 30, "quando": "na entrega"}]})
    I("modelo_condicoes_comerciais", "mcc_sm", em="2026-12-06T09:00:00", nome="Social media contínuo", conteudo={"recorrencia": {"periodicidade": "mensal", "dia_vencimento": 10, "vigencia_meses": 12}})
    I("formulario", "fm_briefing_iv", em="2026-12-06T09:00:00", nome="Briefing de identidade visual", servico_id="sv_iv",
      perguntas=[{"chave": "como_quer_ser_vista", "texto": "Como a clínica quer ser vista?", "tipo": "texto_longo", "obrigatoria": True},
                 {"chave": "concorrentes", "texto": "Concorrentes que admira?", "tipo": "texto_longo", "obrigatoria": False},
                 {"chave": "cores_a_evitar", "texto": "Cores a evitar?", "tipo": "texto", "obrigatoria": False}])
    I("funil", "fn_vendas", em="2026-12-01T09:00:00", nome="Vendas", ordem=1, ativo=1)
    I("funil", "fn_parcerias", em="2026-12-01T09:00:00", nome="Parcerias", ordem=2, ativo=1)
    for i, (k, n, d) in enumerate([("contato", "Primeiro contato", 7), ("diag", "Diagnóstico", 7), ("prop", "Proposta enviada", 3), ("negoc", "Negociação", 5)], 1):
        I("etapa_funil", f"et_v_{k}", em="2026-12-01T09:00:00", funil_id="fn_vendas", nome=n, ordem=i, dias_ate_parado=d)
    for i, (k, n) in enumerate([("abord", "Abordagem"), ("conversa", "Conversa"), ("acordo", "Acordo")], 1):
        I("etapa_funil", f"et_p_{k}", em="2026-12-01T09:00:00", funil_id="fn_parcerias", nome=n, ordem=i, dias_ate_parado=10)
    O = lambda id_, em, **c: I("oportunidade", id_, em=em, **c)
    O("op_x", "2026-12-02T10:00:00", contato_id="ct_x", funil_id="fn_vendas", titulo="Identidade + site", valor_estimado=12000, situacao="ganha", fechada_em="2026-12-18", ultima_atividade_em="2026-12-18")
    O("op_y", "2026-11-20T10:00:00", contato_id="ct_y", funil_id="fn_vendas", titulo="Social media Y Estética", valor_estimado=26400, situacao="ganha", fechada_em="2026-11-28", ultima_atividade_em="2026-11-28")
    O("op_sorrir", "2027-01-16T15:00:00", contato_id="ct_sorrir", funil_id="fn_vendas", etapa_id="et_v_contato", titulo="Primeira conversa", situacao="aberta", ultima_atividade_em="2027-01-16")
    O("op_dermasul", "2027-01-08T10:00:00", contato_id="ct_dermasul", funil_id="fn_vendas", etapa_id="et_v_prop", titulo="Landing page", valor_estimado=3800, situacao="aberta", ultima_atividade_em="2027-01-14")
    O("op_prime", "2026-12-20T10:00:00", contato_id="ct_prime", funil_id="fn_vendas", etapa_id="et_v_diag", titulo="Social media", valor_estimado=2000, situacao="aberta", ultima_atividade_em="2026-12-28")
    O("op_vidaplena", "2026-12-03T10:00:00", contato_id="ct_vidaplena", funil_id="fn_vendas", titulo="Identidade visual", valor_estimado=5000, situacao="perdida",
      motivo_perda="Fechou com empresa local mais barata", fechada_em="2026-12-22", ultima_atividade_em="2026-12-22")
    O("op_vita", "2026-12-15T10:00:00", contato_id="ct_vita", funil_id="fn_parcerias", titulo="Identidade visual como vitrine", situacao="ganha", fechada_em="2027-01-08", ultima_atividade_em="2027-01-08")
    O("op_bemviver", "2027-01-10T10:00:00", contato_id="ct_bemviver", funil_id="fn_parcerias", titulo="Landing page como vitrine", situacao="ganha", fechada_em="2027-01-15", ultima_atividade_em="2027-01-15")
    O("op_bemestar", "2027-01-12T10:00:00", contato_id="ct_bemestar", funil_id="fn_parcerias", etapa_id="et_p_conversa", titulo="Vídeo institucional", situacao="aberta", ultima_atividade_em="2027-01-13")

    def proposta(id_, op, versao, estado, em, itens, parcelas=(), **c):
        c.setdefault("titulo", f"Proposta para {c.get('nome_exibido') or op}")
        I("proposta", id_, em=em, oportunidade_id=op, versao=versao, estado=estado, **c)
        for i, (sv, desc, valor, per) in enumerate(itens, 1):
            I("item_comercial", f"{id_}_i{i}", em=em, proposta_id=id_, ordem=i, servico_id=sv, descricao=desc, quantidade=1, valor=valor, periodicidade=per)
        for i, (desc, valor, prazo) in enumerate(parcelas, 1):
            I("parcela", f"{id_}_p{i}", em=em, proposta_id=id_, ordem=i, descricao=desc, valor=valor, prazo=prazo, paga=0)
    proposta("pr_x1", "op_x", 1, "substituida", "2026-12-05T10:00:00", [("sv_iv", "Identidade visual", 5000, None), ("sv_site", "Site institucional", 7000, None)],
             nome_exibido="Clínica X", mostrar_valores_por_item=1, enviada_em="2026-12-05", condicoes_id="mcc_4030")
    proposta("pr_x2", "op_x", 2, "aceita", "2026-12-12T10:00:00", [("sv_iv", "Identidade visual", 4500, None), ("sv_site", "Site institucional", 6500, None)],
             [("Entrada", 4400, "2027-01-05"), ("Depois da entrega do logo (medição)", 3300, None), ("Saldo final", 3300, "2027-03-15")],
             nome_exibido="Clínica X", mostrar_valores_por_item=1, enviada_em="2026-12-12", aceita_em="2026-12-18", aceita_como="manual", condicoes_id="mcc_4030")
    proposta("pr_y1", "op_y", 1, "aceita", "2026-11-25T10:00:00", [("sv_sm", "Social media Y Estética (12 posts/mês)", 2200, "mensal")],
             nome_exibido="Clínica Y", mostrar_valores_por_item=0, enviada_em="2026-11-25", aceita_em="2026-11-28", aceita_como="manual", condicoes_id="mcc_sm")
    proposta("pr_dermasul", "op_dermasul", 1, "enviada", "2027-01-14T10:00:00", [("sv_site", "Landing page", 3800, None)], [("No aceite", 1900, None), ("Com o site no ar", 1900, None)],
             nome_exibido="Derma Sul", mostrar_valores_por_item=0, enviada_em="2027-01-14")
    proposta("pr_vita", "op_vita", 1, "aceita", "2027-01-05T10:00:00", [("sv_iv", "Identidade visual (parceria, sem custo)", 0, None)],
             nome_exibido="Laboratório Vita", enviada_em="2027-01-05", aceita_em="2027-01-08", aceita_como="manual")
    if any(r[1] == "ator_id" and not r[3] for r in con.execute("PRAGMA table_info(credencial_acesso)")):  # correção A-3
        I("credencial_acesso", "cr_link_dermasul", em="2027-01-14T10:05:00", tipo="link_proposta", alvo_entidade="proposta", alvo_id="pr_dermasul", segredo_hash=__H__("cr_link_dermasul"), escopo={"permissoes": ["proposta:ler"]})
    for i, em in enumerate(["2027-01-14T19:02:00", "2027-01-17T08:40:00", "2027-01-19T21:40:00"], 1):
        I("abertura_proposta", f"ab_dermasul_{i}", em=em, por=SISTEMA, proposta_id="pr_dermasul", dispositivo="celular")
    b.evento("proposta_aceita", "proposta", "pr_x2", "2026-12-18T16:00:00", oportunidade_id="op_x", contato_id="ct_x")

    # ---------------- Contratos e pagamentos (D-041: só parcelas, cadastradas à mão) ----------------
    def contrato(id_, contato, prop, estado, em, inicio, **c):
        I("contrato", id_, em=em, contato_id=contato, proposta_origem_id=prop, titulo=c.pop("titulo"), estado=estado, inicio=inicio, assinatura_exigida=0, **c)
        for (pid, ordem, sv, desc_item, valor, per) in con.execute("SELECT id, ordem, servico_id, descricao, valor, periodicidade FROM item_comercial WHERE proposta_id=?", (prop,)).fetchall():
            I("item_comercial", pid.replace(prop, id_), em=em, contrato_id=id_, ordem=ordem, servico_id=sv, descricao=desc_item, quantidade=1, valor=valor / 100, periodicidade=per)
        # o contrato nasce em rascunho com as parcelas copiadas da proposta; você revisa (nada é gerado depois, Q-078)
        for (pid, ordem, desc, valor, prazo) in con.execute("SELECT id, ordem, descricao, valor, prazo FROM parcela WHERE proposta_id=?", (prop,)).fetchall():
            I("parcela", pid.replace(prop, id_), em=em, contrato_id=id_, ordem=ordem, descricao=desc, valor=valor / 100, prazo=prazo, paga=0)
    contrato("ctr_x", "ct_x", "pr_x2", "vigente", "2026-12-18T16:00:00", "2027-01-05", titulo="Clínica X — identidade e site", assinado_em="2027-01-04")
    contrato("ctr_y", "ct_y", "pr_y1", "vigente", "2026-11-28T16:00:00", "2026-12-01", fim="2027-11-30", titulo="Clínica Y — social media 2027", assinado_em="2026-12-12")
    contrato("ctr_vita", "ct_vita", "pr_vita", "vigente", "2027-01-08T16:00:00", "2027-01-08", titulo="Vita — parceria identidade visual")
    contrato("ctr_y_verao", "ct_y", None, "vigente", "2026-02-01T10:00:00", "2026-02-01", fim="2027-01-31", titulo="Clínica Y — campanha de verão (vigência acabando)")
    # as mensalidades da Clínica Y: você cadastrou as 12 à mão ao registrar o contrato (Q-077)
    meses = ["dez/26", "jan/27", "fev/27", "mar/27", "abr/27", "mai/27", "jun/27", "jul/27", "ago/27", "set/27", "out/27", "nov/27"]
    for i, mes in enumerate(meses, 1):
        ano, m = (2026, 12) if i == 1 else (2027, i - 1)
        I("parcela", f"ctr_y_p{i}", em="2026-11-28T16:05:00", contrato_id="ctr_y", ordem=i, descricao=f"Mensalidade {mes}", valor=2200, prazo=f"{ano}-{m:02d}-10", paga=0)
    b.mudar("parcela", "ctr_y_p1", "2026-12-10T09:30:00", MARCOS, paga=1, paga_em="2026-12-10")
    b.mudar("parcela", "ctr_y_p2", "2027-01-11T09:30:00", MARCOS, paga=1, paga_em="2027-01-11")
    I("parcela", "ctr_y_verao_p1", em="2026-02-01T10:05:00", contrato_id="ctr_y_verao", ordem=1, descricao="Campanha de verão (parcela única)", valor=1500, prazo="2027-01-15", paga=0)
    # Clínica X, contrato sem recorrência: a 2ª parcela vence depois da medição "entrega do logo" (D-043)
    I("medicao", "md_x_logo", em="2026-12-18T16:00:00", item_comercial_id="ctr_x_i1", tipo="entrega", quando="apos_entrega", situacao="aberta")
    b.mudar("parcela", "ctr_x_p2", "2026-12-18T16:01:00", MARCOS, medicao_id="md_x_logo")
    # pagamento da 1ª parcela da Clínica X → evento → gatilho do onboarding
    b.mudar("parcela", "ctr_x_p1", "2027-01-05T11:20:00", MARCOS, paga=1, paga_em="2027-01-05")
    b.evento("pagamento_confirmado", "parcela", "ctr_x_p1", "2027-01-05T11:20:00", contrato_id="ctr_x", contato_id="ct_x", paga_em="2027-01-05", primeira_parcela=True)
    # ---------------- Entregáveis: tipos e previsões (D-038) ----------------
    for k, n, sv in [("imagem", "Imagem", "sv_sm"), ("carrossel", "Carrossel", "sv_sm"), ("video", "Vídeo", "sv_sm"), ("logo", "Logo", "sv_iv"),
                     ("manual", "Manual da marca", "sv_iv"), ("site", "Site", "sv_site"), ("landing", "Landing page", "sv_site"), ("papelaria", "Peça de papelaria", "sv_pap")]:
        I("tipo_entregavel", f"te_{k}", em="2026-11-01T09:00:00", nome=n, servico_padrao_id=sv, ativo=1)  # os que viram publicação: configuração do social media (D-058)
    for k, tp, q in [("img", "te_imagem", 6), ("car", "te_carrossel", 4), ("vid", "te_video", 2)]:
        I("previsao_entregaveis", f"pv_y_{k}", em="2026-11-28T16:00:00", item_comercial_id="ctr_y_i1", tipo_entregavel_id=tp, quantidade=q, por_periodo="mensal", preferencia_saldo=None)
    I("previsao_entregaveis", "pv_x_logo", em="2026-12-18T16:00:00", item_comercial_id="ctr_x_i1", tipo_entregavel_id="te_logo", quantidade=1, prazo="2027-02-19")
    I("previsao_entregaveis", "pv_x_manual", em="2026-12-18T16:00:00", item_comercial_id="ctr_x_i1", tipo_entregavel_id="te_manual", quantidade=1, prazo="2027-02-19")
    I("previsao_entregaveis", "pv_x_site", em="2026-12-18T16:00:00", item_comercial_id="ctr_x_i2", tipo_entregavel_id="te_site", quantidade=1, prazo="2027-03-31")
    I("previsao_entregaveis", "pv_vita_logo", em="2027-01-08T16:00:00", item_comercial_id="ctr_vita_i1", tipo_entregavel_id="te_logo", quantidade=1, prazo="2027-02-26")

    # ---------------- Projetos ----------------
    P = lambda id_, em, **c: I("projeto", id_, em=em, **c)
    P("pj_x_iv", "2027-01-06T09:10:00", contato_id="ct_x", servico_id="sv_iv", nome="Identidade visual", estado="em_andamento", inicio_previsto="2027-01-06", fim_previsto="2027-02-19")
    P("pj_x_site", "2027-01-06T09:10:00", contato_id="ct_x", servico_id="sv_site", nome="Site institucional", estado="planejado", inicio_previsto="2027-02-22", fim_previsto="2027-03-31")
    P("pj_y_sm", "2026-12-12T09:00:00", contato_id="ct_y", servico_id="sv_sm", nome="Social media 2027", estado="em_andamento", inicio_previsto="2027-01-01", fim_previsto="2027-12-31")
    P("pj_vita_iv", "2027-01-08T16:30:00", contato_id="ct_vita", servico_id="sv_iv", nome="Identidade visual (parceria)", estado="em_andamento", inicio_previsto="2027-01-11", fim_previsto="2027-02-26")
    P("pj_bemviver_lp", "2027-01-15T16:30:00", contato_id="ct_bemviver", servico_id="sv_site", nome="Landing page (parceria)", estado="pausado", inicio_previsto="2027-01-18")
    # o item do contrato sabe que projeto nasceu dele (correção A-1; desde a 1.73, a ligação fica do lado do contrato, D-058)
    for pj, it in [("pj_x_iv", "ctr_x_i1"), ("pj_x_site", "ctr_x_i2"), ("pj_y_sm", "ctr_y_i1"), ("pj_vita_iv", "ctr_vita_i1")]:
        b.mudar("item_comercial", it, "2027-01-06T09:11:00", SISTEMA, origem="evento", projeto_id=pj)
    I("link", "lk_x_pasta", em="2027-01-05T11:21:00", por=SISTEMA, contato_id="ct_x", tipo="pasta", titulo="Pasta da Clínica X", endereco="https://drive.google.com/…/clinica-x", id_externo="1AbC", principal=1,
      registro_origem_entidade="modelo_estrutura_pastas", registro_origem_id="mep_cliente")
    I("link", "lk_x_iv_figma", em="2027-01-07T10:00:00", projeto_id="pj_x_iv", tipo="design", titulo="Arquivo do logo", endereco="https://figma.com/…/logo-x")
    I("nota", "nt_y", em="2027-01-09T10:00:00", projeto_id="pj_y_sm", tipo="anotacao", texto="Cliente prefere posts às 18h.")
    I("resposta_formulario", "rf_briefing_x", em="2027-01-06T15:00:00", formulario_id="fm_briefing_iv", contato_id="ct_x", projeto_id="pj_x_iv",
      respostas={"como_quer_ser_vista": "Moderna e acolhedora"}, preenchida_por="usuario", enviada_em="2027-01-06")

    # ---------------- Processos aplicados ----------------
    PARAMETROS_EXEMPLO = {
        "pa_onb_x": {"contrato": "ctr_x"},
        "pa_prop_dermasul": {"negociacao": "op_dermasul", "servicos": ["Identidade visual", "Social media"], "condicoes": "mcc_4030"},
        "pa_estrut_onb": {"objetivo": "Padronizar o onboarding de clientes novos"},
        "pa_estrut_ficha": {"objetivo": "Montar a ficha padrão de cliente"},
        "pa_acessos_x": {"contrato": "ctr_x"},
    }

    def processo(id_, mp, dono, em, estado, itens, projeto=None, area=None, agenda=None, inicio=None, prazo_final=None, por=MARCOS, **c):
        mpv = f"mpv_{mp}_1"
        snap = con.execute("SELECT sequencia FROM versao_modelo_processo WHERE id=?", (mpv,)).fetchone()[0]
        if agenda is None:
            agenda = json.loads(con.execute("SELECT agendamento_padrao FROM versao_modelo_processo WHERE id=?", (mpv,)).fetchone()[0])
        ag = {"ancora": agenda.get("ancora"), "origem_ancora": agenda.get("origem_ancora", agenda.get("origem")), "direcao": agenda.get("direcao"),
              "tipo_prazo": agenda.get("tipo_prazo") or ("flexivel" if dono == "ct_agencia" else "rigido"), "data_ancora": agenda.get("data")}
        veio = c.pop("de_onde_veio", None) or {}
        if "parametros" not in c:  # os valores dos parâmetros de cada processo (formato da versão, CONTRATOS.md §5)
            c["parametros"] = PARAMETROS_EXEMPLO.get(id_) or (
                {"entregavel": veio["registro"]} if mp == "post" and veio.get("registro") else
                {"marca": {"ct_y": "mc_y_estetica", "ct_agencia": "mc_agencia"}[dono]} if mp == "agenda" else
                {"segmento": "clínicas odontológicas"} if mp == "prosp" else None)
        # camada rasa (D-048): quem nasce de efeito ou ligação de outro processo sobe um nível
        if c.get("tarefa_origem_id"):
            c["nivel"] = 1 + con.execute("SELECT p.nivel FROM tarefa t JOIN processo_aplicado p ON p.id = t.processo_id WHERE t.id = ?", (c["tarefa_origem_id"],)).fetchone()[0]
        if c.get("ligacao_origem_id"):
            c["nivel"] = 1 + con.execute("SELECT nivel FROM processo_aplicado WHERE id = ?", (c.pop("_ligado_a"),)).fetchone()[0]
        if veio:
            c["origem"] = veio["tipo"]
            if veio.get("registro"):
                c.update(registro_origem_entidade="entregavel", registro_origem_id=veio["registro"])
        # a cópia congelada guarda a versão de cada tarefa que estava atual na aplicação (Q-088)
        congelada = []
        for item in json.loads(snap):
            if item["tipo"] == "tarefa":
                item = {**item, "versao_modelo_tarefa_id": con.execute(
                    "SELECT id FROM versao_modelo_tarefa WHERE modelo_id = ? AND publicada_em <= ? ORDER BY numero DESC LIMIT 1",
                    (item["modelo_tarefa_id"], _z(em))).fetchone()[0]}
            congelada.append(item)
        I("processo_aplicado", id_, em=em, por=por, versao_modelo_id=mpv, snapshot=congelada, dono_id=dono, projeto_id=projeto, area_id=area,
          estado=estado, **ag, inicio=inicio, prazo_final=prazo_final, **c)
        seq = [(i, it["tipo"], it["apelido"], it.get("versao_modelo_tarefa_id")) for i, it in enumerate(congelada, 1)]
        for ordem, tipo, apelido, mtv in seq:
            it = itens.get(apelido, {})
            if tipo == "tarefa":
                I("tarefa", f"{id_}_{apelido}", em=em, por=por, processo_id=id_, versao_modelo_id=mtv, apelido=apelido, posicao=ordem,
                  estado=it.get("estado", "bloqueada"), modo=it.get("modo", "manual"), prazo=it.get("prazo"), inicio_previsto=it.get("inicio"),
                  responsavel_id=it.get("resp"), reservada_por_id=it.get("reservada_por"), reservada_ate=it.get("reservada_ate"),
                  motivo_falha=it.get("falha"), saidas=it.get("saidas"), entrada_faltando=it.get("faltando"),
                  tentativas_ia=it.get("tentativas_ia", 1), tentativas_ia_usadas=it.get("tentativas_ia_usadas", 0))
            else:
                extra = {}
                if tem_coluna(con, "ponto_ancoragem", "nome"):  # correção A-6: o ponto em uso guarda o nome do molde
                    molde = next(s for s in json.loads(snap) if s["apelido"] == apelido)
                    extra.update(nome=molde["nome"], foco=molde.get("foco"))
                I("ponto_ancoragem", f"{id_}_{apelido}", em=em, por=por, processo_id=id_, apelido=apelido, posicao=ordem, **extra,
                  estado=it.get("estado", "inativo"), prazo_validacao=it.get("prazo"), tentativas=it.get("tentativas", 0),
                  preparo=it.get("preparo"), preparado_em=it.get("preparado_em"),
                  liberado_por_id=it.get("por"),
                  liberado_em=it.get("em") or ((it.get("prazo") or em[:10]) + "T17:00:00" if it.get("estado") in ("aprovado", "liberado_forcado") else None))
        return id_

    C, D = "concluida", "concluida_por_ia"
    # Onboarding da Clínica X: nasceu do gatilho, sem projeto
    processo("pa_onb_x", "onb", "ct_x", "2027-01-05T11:20:00", "concluido", {
        "t1": {"estado": C, "prazo": "2027-01-05"}, "t2": {"estado": C, "prazo": "2027-01-08"}, "t3": {"estado": C, "prazo": "2027-01-06"}, "t4": {"estado": C, "prazo": "2027-01-06"}},
        por=SISTEMA, inicio="2027-01-05", prazo_final="2027-01-08", gatilho_id="gt_onboarding",
        de_onde_veio={"tipo": "gatilho", "evento": "es_0002"},
        **({"evento_origem_id": "es_0002"} if tem_coluna(con, "processo_aplicado", "evento_origem_id") else {}))
    # D-049: o onboarding traz, no Modelo, o processo ligado "Preparar pastas e acessos internos" (início → início). Ao aplicar o
    # onboarding, o sistema criou o processo ligado e a ligação, já cumprida, porque os dois começam juntos. Ele sobe um nível (D-048).
    con.execute("PRAGMA defer_foreign_keys = ON")  # o processo e a ligação apontam um para o outro: gravados no mesmo lote, como o núcleo faz
    processo("pa_acessos_x", "acessos", "ct_x", "2027-01-05T11:20:00", "concluido", {"t1": {"estado": C, "prazo": "2027-01-05", "resp": MARCOS}},
             por=SISTEMA, inicio="2027-01-05", prazo_final="2027-01-05", ligacao_origem_id="lp_onb_acessos_x", _ligado_a="pa_onb_x",
             de_onde_veio={"tipo": "ligacao"})
    I("ligacao_processo", "lp_onb_acessos_x", em="2027-01-05T11:20:00", por=SISTEMA, processo_anterior_id="pa_onb_x", processo_seguinte_id="pa_acessos_x",
      tipo="inicio_inicio", folga_dias=0, origem="modelo", cumprida_em="2027-01-05T11:20:00")
    # Identidade visual da Clínica X: ponto do layout esperando você desde 18/01 (prazo era 19/01)
    processo("pa_x_iv", "iv", "ct_x", "2027-01-06T09:15:00", "em_andamento", {
        "t1": {"estado": D, "modo": "ia", "prazo": "2027-01-07", "saidas": {"referencias": "https://drive.google.com/…/referencias-x"}},
        "pA": {"estado": "aprovado", "prazo": "2027-01-08", "tentativas": 1, "por": MARCOS, "em": "2027-01-08T17:00:00"},
        "t2": {"estado": C, "prazo": "2027-01-15", "resp": MARCOS},
        "pB": {"estado": "aguardando_validacao", "prazo": "2027-01-19", "tentativas": 1, "preparado_em": "2027-01-20T07:04:00",
               "preparo": {"resumo": "O layout do logo está pronto desde 18/01, nas versões colorida e monocromática. A apresentação para a Dra. Ana é hoje, às 14h.",
                           "opcoes": [{"rotulo": "Aprovar", "efeito": "Libera o manual da marca, com prazo em 12/02"},
                                      {"rotulo": "Reprovar", "efeito": "O logo volta para ajuste; o manual fica parado"}],
                           "recomendacao": "Aprovar", "motivo": "Os dois itens do ponto estão atendidos; a apresentação de hoje confirma com a cliente"}},
        "t3": {"estado": "bloqueada", "prazo": "2027-02-12"}}, projeto="pj_x_iv", inicio="2027-01-06", prazo_final="2027-02-19",
        tarefa_origem_id="pa_onb_x_t4", de_onde_veio={"tipo": "efeito_de_tarefa"})
    processo("pa_x_site", "site", "ct_x", "2027-01-06T09:15:00", "planejado", {"t1": {"prazo": "2027-02-25"}}, projeto="pj_x_site",
             inicio="2027-02-22", prazo_final="2027-03-31", tarefa_origem_id="pa_onb_x_t4", de_onde_veio={"tipo": "efeito_de_tarefa"})
    # você ligou o site à identidade visual, à mão: o site só começa 2 dias depois que a identidade terminar (término → início, D-049)
    I("ajuste", "aj_x_iv_site", em="2027-01-06T09:20:00", processo_id="pa_x_iv", operacao="ligar_processo", alvo="processo",
      valor={"processo_id": "pa_x_site", "papel": "anterior", "tipo": "termino_inicio", "folga_dias": 2},
      justificativa="O site usa a identidade visual: começa 2 dias depois dela", por_onde="editor")
    I("ligacao_processo", "lp_x_iv_site", em="2027-01-06T09:20:00", processo_anterior_id="pa_x_iv", processo_seguinte_id="pa_x_site",
      tipo="termino_inicio", folga_dias=2, origem="ajuste")
    # Parceria Vita: o Claude falhou nas referências e a tarefa voltou para manual
    processo("pa_vita_iv", "iv", "ct_vita", "2027-01-11T09:00:00", "em_andamento", {
        "t1": {"estado": "pronta", "modo": "manual", "prazo": "2027-01-13", "falha": "Sem acesso ao conector de imagens de referência", "tentativas_ia_usadas": 1}},
        projeto="pj_vita_iv", inicio="2027-01-11", prazo_final="2027-02-26",
        agenda={"ancora": "inicio", "origem": "manual", "direcao": "para_frente", "tipo_prazo": "flexivel"})
    I("ajuste", "aj_vita_flex", em="2027-01-11T09:01:00", processo_id="pa_vita_iv", operacao="alterar_tipo_prazo", alvo="processo", valor={"tipo_prazo": "flexivel"},
      justificativa="Parceria sem custo: prazo flexível", por_onde="editor")
    # Parceria Bem Viver: projeto pausado, com tarefa vencida (não deve aparecer em "hoje")
    processo("pa_bemviver_lp", "site", "ct_bemviver", "2027-01-15T16:40:00", "em_andamento", {"t1": {"estado": "pronta", "prazo": "2027-01-18"}},
             projeto="pj_bemviver_lp", inicio="2027-01-18")
    # Proposta para a Derma Sul (lead): processo sem projeto, criou a proposta como efeito
    processo("pa_prop_dermasul", "proposta", "ct_dermasul", "2027-01-12T10:00:00", "concluido", {
        "t1": {"estado": D, "modo": "ia", "prazo": "2027-01-13"}, "pA": {"estado": "aprovado", "por": MARCOS, "em": "2027-01-14T09:30:00"}}, inicio="2027-01-12")
    # Backlog interno (sem âncora)
    processo("pa_estrut_onb", "estrut", "ct_agencia", "2027-01-04T10:00:00", "planejado", {}, area="ar_adm", prioridade=1, data_meta="2027-02-15")
    processo("pa_estrut_ficha", "estrut", "ct_agencia", "2027-01-09T10:00:00", "planejado", {}, area="ar_mkt", prioridade=2)
    # sugestão da reunião de 12/01, aprovada: estruturar o onboarding 3 dias depois do primeiro onboarding de verdade terminar (D-049)
    I("ligacao_processo", "lp_onb_estrut", em="2027-01-12T18:30:00", processo_anterior_id="pa_onb_x", processo_seguinte_id="pa_estrut_onb",
      tipo="termino_inicio", folga_dias=3, origem="sugestao")

    # ---------------- Rotinas e ocorrências ----------------
    R = lambda id_, **c: I("rotina", id_, em="2026-12-10T09:00:00", **c)
    R("rt_agenda_y", modelo_processo_id="mp_agenda", dono_id="ct_y", projeto_id="pj_y_sm", parametros={"marca": "mc_y_estetica"}, recorrencia={"frequencia": "mensal", "prazo": {"dia_do_mes": 25, "mes": "anterior"}}, inicio="2026-11-28", fim="2027-10-31", ativa=1)
    b.mudar("item_comercial", "ctr_y_i1", "2026-12-10T09:00:00", MARCOS, rotina_id="rt_agenda_y")  # o pacote sabe a rotina dele (D-058)
    R("rt_agenda_ag", modelo_processo_id="mp_agenda", dono_id="ct_agencia", area_id="ar_mkt", parametros={"marca": "mc_agencia"}, recorrencia={"frequencia": "mensal", "prazo": {"dia_do_mes": 25, "mes": "anterior"}}, inicio="2026-12-01", ativa=1)
    R("rt_prosp", modelo_processo_id="mp_prosp", dono_id="ct_agencia", area_id="ar_com", parametros={"segmento": "clínicas odontológicas"}, recorrencia={"frequencia": "semanal", "dias_semana": ["seg"], "prazo": {"dia_semana": "sex"}}, inicio="2027-01-04", ativa=1)
    R("rt_fech", modelo_processo_id="mp_fech", dono_id="ct_agencia", area_id="ar_adm", recorrencia={"frequencia": "mensal", "prazo": {"dia_do_mes": 5, "mes": "do_periodo"}}, inicio="2027-01-01", ativa=1)
    R("rt_dms", modelo_tarefa_id="mt_dms", dono_id="ct_agencia", area_id="ar_mkt", recorrencia={"frequencia": "diaria", "dias_semana": ["seg", "ter", "qua", "qui", "sex"]}, inicio="2027-01-04", ativa=1)

    def ocorrencia(rot, periodo, proc=None, tarefa=None, em="2026-12-01T03:00:00"):
        I("ocorrencia", f"oc_{rot}_{periodo}", em=em, por=SISTEMA, rotina_id=rot, periodo=periodo, processo_id=proc, tarefa_id=tarefa)
        if proc:  # o processo nasceu da rotina (L-11)
            con.execute("UPDATE processo_aplicado SET origem = 'rotina' WHERE id = ? AND origem = 'manual'", (proc,))

    # Agenda da Clínica Y: janeiro pronta (criou 12 publicações); fevereiro na fila do Claude (reserva vencida)
    processo("pa_agenda_y_jan", "agenda", "ct_y", "2026-12-01T03:00:00", "concluido", {"t1": {"estado": D, "modo": "ia", "prazo": "2026-12-23"},
             "pA": {"estado": "aprovado", "por": MARCOS, "em": "2026-12-24T10:00:00"}}, projeto="pj_y_sm", por=SISTEMA, prazo_final="2026-12-25")
    ocorrencia("rt_agenda_y", "2027-01", proc="pa_agenda_y_jan")
    processo("pa_agenda_y_fev", "agenda", "ct_y", "2027-01-02T03:00:00", "em_andamento", {
        "t1": {"estado": "pronta", "modo": "ia", "prazo": "2027-01-22", "reservada_por": CLAUDE, "reservada_ate": "2027-01-20T09:50:00"}},
        projeto="pj_y_sm", por=SISTEMA, prazo_final="2027-01-25")
    ocorrencia("rt_agenda_y", "2027-02", proc="pa_agenda_y_fev", em="2027-01-02T03:00:00")
    processo("pa_agenda_ag_jan", "agenda", "ct_agencia", "2026-12-01T03:00:00", "concluido", {"t1": {"estado": C, "prazo": "2026-12-23"},
             "pA": {"estado": "aprovado", "por": MARCOS, "em": "2026-12-23T18:00:00"}}, area="ar_mkt", por=SISTEMA, prazo_final="2026-12-25")
    ocorrencia("rt_agenda_ag", "2027-01", proc="pa_agenda_ag_jan")

    # Publicações e "Gerar post" (um processo por publicação, ancorado na data, para trás)
    tipos = {}
    for marca, nomes in [("mc_agencia", ["Educativo", "Bastidores", "Prova social"]), ("mc_y_estetica", ["Antes e depois", "Educativo", "Promoção"])]:
        for nm in nomes:
            tipos[(marca, nm)] = I("tipo_conteudo", f"tc_{marca}_{_sem_acento(nm.split()[0].lower())}", em="2026-12-10T09:00:00", marca_id=marca, nome=nm)
    I("pilar", "pl_ag_autoridade", em="2026-12-10T09:00:00", marca_id="mc_agencia", nome="Autoridade", proporcao_alvo=50)
    I("pilar", "pl_ag_proximidade", em="2026-12-10T09:00:00", marca_id="mc_agencia", nome="Proximidade", proporcao_alvo=50)
    I("regra_alternancia", "ra_ag_tipo", em="2026-12-10T09:00:00", marca_id="mc_agencia", tipo_regra="nao_repetir_tipo_seguido", parametros={"janela": 1}, ativa=1)
    I("regra_alternancia", "ra_y_tipo", em="2026-12-10T09:00:00", marca_id="mc_y_estetica", tipo_regra="nao_repetir_tipo_seguido", parametros={"janela": 1}, ativa=1)

    SIT = {"publicada": "entregue", "aprovada": "pronto"}

    def post(marca, dono, data, tipo, estado_pub, estado_proc, itens, projeto=None, area=None, planejada_por=None, pilar=None,
             tipo_ent="te_imagem", item=None, periodo=None, ocorrencia=None, relacao=None, motivo=None):
        eid = f"eg_{marca[3:]}_{data[5:7]}{data[8:]}"
        proc = f"pa_post_{marca[3:]}_{data[5:7]}{data[8:]}"
        situacao = SIT.get(estado_pub, "em_producao" if estado_proc == "em_andamento" else "previsto")
        I("entregavel", eid, em="2026-12-24T10:05:00", por=SISTEMA, dono_id=dono, projeto_id=projeto, area_id=area, marca_id=marca, servico_id="sv_sm",
          tipo_entregavel_id=tipo_ent, titulo=f"Post de {data[8:]}/{data[5:7]}", situacao=situacao, data_prevista=data, entregue_em=data if situacao == "entregue" else None,
          item_comercial_id=item, periodo=periodo, relacao_pacote=relacao, motivo_extra=motivo, ocorrencia_id=ocorrencia,
          visivel_ao_cliente=1 if dono != "ct_agencia" and situacao == "entregue" else 0)
        I("publicacao", f"pb_{marca[3:]}_{data[5:7]}{data[8:]}", em="2026-12-24T10:05:00", por=SISTEMA, entregavel_id=eid, rede="instagram",
          tipo_conteudo_id=tipos[(marca, tipo)], pilar_id=pilar,
          metricas={"curtidas": 40 + int(data[8:]) * 3, "comentarios": 4, "salvos": 9} if situacao == "entregue" else None)
        if estado_proc:
            processo(proc, "post", dono, "2026-12-24T10:05:00", estado_proc, itens, projeto=projeto, area=area, por=SISTEMA, prazo_final=data,
                     agenda={"ancora": "entrega", "origem": "registro", "direcao": "para_tras", "tipo_prazo": "rigido", "data": data},
                     tarefa_origem_id=f"{planejada_por}_t1" if planejada_por else None, de_onde_veio={"tipo": "efeito_de_tarefa", "registro": eid})
            b.mudar("entregavel", eid, "2026-12-24T10:05:01", SISTEMA, origem="evento", processo_id=proc)
        return eid

    # Dezembro da Clínica Y: 11 posts do pacote saíram, 1 imagem ficou para janeiro e 1 vídeo extra foi cobrado
    processo("pa_agenda_y_dez", "agenda", "ct_y", "2026-11-28T16:05:00", "concluido", {"t1": {"estado": D, "modo": "ia"}, "pA": {"estado": "aprovado", "por": MARCOS}},
             projeto="pj_y_sm", por=SISTEMA, prazo_final="2026-11-30")
    ocorrencia("rt_agenda_y", "2026-12", proc="pa_agenda_y_dez", em="2026-11-28T16:05:00")
    dez = [("2026-12-01", "Educativo", "te_imagem"), ("2026-12-03", "Antes e depois", "te_carrossel"), ("2026-12-05", "Educativo", "te_imagem"), ("2026-12-08", "Promoção", "te_video"),
           ("2026-12-10", "Educativo", "te_imagem"), ("2026-12-12", "Antes e depois", "te_carrossel"), ("2026-12-15", "Educativo", "te_imagem"), ("2026-12-17", "Promoção", "te_carrossel"),
           ("2026-12-19", "Educativo", "te_imagem"), ("2026-12-22", "Antes e depois", "te_carrossel"), ("2026-12-26", "Promoção", "te_video")]
    for d, tp, te in dez:
        post("mc_y_estetica", "ct_y", d, tp, "publicada", None, {}, projeto="pj_y_sm", tipo_ent=te, item="ctr_y_i1", periodo="2026-12",
             ocorrencia="oc_rt_agenda_y_2026-12", relacao="do_pacote")
    post("mc_y_estetica", "ct_y", "2026-12-20", "Promoção", "publicada", None, {}, projeto="pj_y_sm", tipo_ent="te_video", item="ctr_y_i1", periodo="2026-12",
         relacao="extra", motivo="cobrado à parte")
    post("mc_y_estetica", "ct_y", "2026-12-29", "Antes e depois", "planejada", None, {}, projeto="pj_y_sm", tipo_ent="te_imagem", item="ctr_y_i1", periodo="2026-12",
         ocorrencia="oc_rt_agenda_y_2026-12", relacao="do_pacote")  # não saiu
    I("medicao", "md_y_2026_12", em="2026-12-01T03:00:00", por=SISTEMA, item_comercial_id="ctr_y_i1", tipo="periodo", periodo="2026-12", situacao="aberta")
    I("ajuste_medicao", "aj_y_dez_imagem", em="2027-01-02T10:00:00", medicao_id="md_y_2026_12", tipo_entregavel_id="te_imagem", quantidade=-1, decisao="passa",
      justificativa="A clínica atrasou as fotos da equipe; a imagem sai em janeiro", periodo_destino="2027-01")
    I("ajuste_medicao", "aj_y_dez_video", em="2027-01-02T10:01:00", medicao_id="md_y_2026_12", tipo_entregavel_id="te_video", quantidade=1, decisao="cobra",
      justificativa="Vídeo extra de Natal pedido pela clínica")
    # extra cobrado: você adicionou a parcela no contrato, por JSON (sugestão aprovada), ligada ao ajuste (Q-079, D-043)
    I("sugestao", "sg_json_extra", em="2027-01-02T10:06:00", autor_id=MARCOS, origem="usuario", titulo="Cobrar o vídeo extra de dezembro (JSON colado)",
      estado="aprovado", decidida_em="2027-01-02T10:07:00")
    I("parcela", "ctr_y_extra_dez", em="2027-01-02T10:07:00", contrato_id="ctr_y", ordem=13, descricao="Vídeo extra de dezembro (cobrado no fechamento)",
      valor=250, prazo="2027-02-10", paga=0, ajuste_origem_id="aj_y_dez_video")
    I("item_sugestao", "is_json_extra_1", em="2027-01-02T10:06:00", sugestao_id="sg_json_extra", ordem=1,
      operacao={"op": "criar_parcela", "dados": {"contrato_id": "ctr_y", "descricao": "Vídeo extra de dezembro", "valor": 25000, "prazo": "2027-02-10", "ajuste_origem_id": "aj_y_dez_video"}},
      estado="aplicado", registro_resultante_entidade="parcela", registro_resultante_id="ctr_y_extra_dez", decidido_em="2027-01-02T10:07:00")
    b.mudar("entregavel", "eg_y_estetica_1229", "2027-01-02T10:00:30", MARCOS, periodo="2027-01", ajuste_origem_id="aj_y_dez_imagem", data_prevista="2027-01-30", titulo="Post de 30/01 (veio de dezembro)")
    b.mudar("medicao", "md_y_2026_12", "2027-01-02T10:05:00", MARCOS, situacao="fechada", fechada_em="2027-01-02T10:05:00", fechada_por_id=MARCOS,
            resultado={"te_imagem": {"previsto": 6, "entregue": 5}, "te_carrossel": {"previsto": 4, "entregue": 4}, "te_video": {"previsto": 2, "entregue": 2, "extras": 1}})
    I("medicao", "md_y_2027_01", em="2027-01-01T03:00:00", por=SISTEMA, item_comercial_id="ctr_y_i1", tipo="periodo", periodo="2027-01", situacao="aberta")

    feito = {a: {"estado": C} for a in ("t1", "t2", "t3", "t4")}
    feito["pA"] = {"estado": "aprovado", "por": MARCOS}
    y_tipos = ["Educativo", "Antes e depois", "Educativo", "Promoção", "Educativo", "Antes e depois", "Educativo", "Promoção", "Educativo", "Antes e depois", "Educativo", "Promoção"]
    y_datas = ["2027-01-04", "2027-01-06", "2027-01-08", "2027-01-11", "2027-01-13", "2027-01-15", "2027-01-18", "2027-01-20", "2027-01-22", "2027-01-25", "2027-01-27", "2027-01-29"]
    y_ent = ["te_imagem", "te_carrossel", "te_imagem", "te_video", "te_imagem", "te_carrossel", "te_imagem", "te_imagem", "te_carrossel", "te_video", "te_imagem", "te_carrossel"]
    PY = dict(projeto="pj_y_sm", planejada_por="pa_agenda_y_jan", item="ctr_y_i1", periodo="2027-01", ocorrencia="oc_rt_agenda_y_2027-01", relacao="do_pacote")
    for d, tp, te in zip(y_datas, y_tipos, y_ent):
        if d < "2027-01-20":
            post("mc_y_estetica", "ct_y", d, tp, "publicada", "concluido", feito, tipo_ent=te, **PY)
        elif d == "2027-01-20":
            post("mc_y_estetica", "ct_y", d, tp, "aprovada", "em_andamento", {**feito, "t4": {"estado": "pronta", "prazo": d}}, tipo_ent=te, **PY)
        elif d == "2027-01-22":
            post("mc_y_estetica", "ct_y", d, tp, "planejada", "em_andamento", {"t1": {"estado": D, "modo": "ia", "tentativas_ia": 2, "tentativas_ia_usadas": 1},
                 "t2": {"estado": D, "modo": "ia"}, "t3": {"estado": C},
                 "pA": {"estado": "aguardando_validacao", "prazo": "2027-01-21", "preparado_em": "2027-01-20T09:40:00",
                        "preparo": {"resumo": "Legenda e arte do post de 22/01 prontas; a pauta saiu na 2ª tentativa.",
                                    "opcoes": [{"rotulo": "Aprovar", "efeito": "Libera a publicação de 22/01"},
                                               {"rotulo": "Reprovar", "efeito": "Legenda e arte voltam para ajuste"}],
                                    "recomendacao": "Aprovar", "motivo": "Segue o tom de voz e a arte usa a identidade da marca"}}}, tipo_ent=te, **PY)
            I("ajuste", "aj_y22_tentativas", em="2026-12-24T10:05:00", processo_id="pa_post_y_estetica_0122", operacao="alterar_tentativas_ia", alvo="t1",
              valor={"tentativas_ia": 2}, justificativa="Pauta de promoção costuma precisar de uma 2ª tentativa", por_onde="editor")
        elif d == "2027-01-25":
            post("mc_y_estetica", "ct_y", d, tp, "planejada", "em_andamento", {"t1": {"estado": D, "modo": "ia"},
                 "t2": {"estado": "em_andamento", "modo": "ia", "prazo": "2027-01-21", "reservada_por": CLAUDE, "reservada_ate": "2027-01-20T10:40:00"}}, tipo_ent=te, **PY)
        else:
            post("mc_y_estetica", "ct_y", d, tp, "planejada", "planejado", {}, tipo_ent=te, **PY)
    # extra de cortesia em janeiro e um post de reserva (pronto, sem data, válido até março)
    post("mc_y_estetica", "ct_y", "2027-01-14", "Promoção", "publicada", None, {}, projeto="pj_y_sm", tipo_ent="te_video", item="ctr_y_i1", periodo="2027-01",
         relacao="extra", motivo="cortesia")
    b.mudar("entregavel", "eg_y_estetica_0114", "2027-01-14T18:00:00", MARCOS, titulo="Vídeo de bastidores (cortesia)")
    I("entregavel", "eg_y_reserva_1", em="2027-01-16T15:00:00", dono_id="ct_y", projeto_id="pj_y_sm", marca_id="mc_y_estetica", servico_id="sv_sm", tipo_entregavel_id="te_imagem",
      titulo="Dica de cuidados no verão", situacao="pronto", valido_ate="2027-03-31", item_comercial_id="ctr_y_i1", visivel_ao_cliente=0)
    I("publicacao", "pb_y_reserva_1", em="2027-01-16T15:00:00", entregavel_id="eg_y_reserva_1", rede="instagram", tipo_conteudo_id=tipos[("mc_y_estetica", "Educativo")])
    # Empresa: terças e quintas; 12/01 e 14/01 repetem "Educativo" (quebra a regra de alternância)
    ag = [("2027-01-05", "Educativo", "pl_ag_autoridade"), ("2027-01-07", "Bastidores", "pl_ag_proximidade"), ("2027-01-12", "Educativo", "pl_ag_autoridade"),
          ("2027-01-14", "Educativo", "pl_ag_autoridade"), ("2027-01-19", "Prova social", "pl_ag_proximidade"), ("2027-01-21", "Bastidores", "pl_ag_proximidade"),
          ("2027-01-26", "Educativo", "pl_ag_autoridade"), ("2027-01-28", "Prova social", "pl_ag_proximidade")]
    # 19/01: você ligou um teste no ponto deste post (D-042; os testes vêm desligados). O hook reprovou a legenda,
    # o Claude corrigiu, o hook passou e o sistema liberou o ponto, que não tem itens manuais.
    feito_teste = dict(feito, pA={"estado": "aprovado", "por": SISTEMA, "em": "2027-01-18T10:30:00"})
    for d, tp, pl in ag:
        if d < HOJE:
            post("mc_agencia", "ct_agencia", d, tp, "publicada", "concluido", feito_teste if d == "2027-01-19" else feito, area="ar_mkt",
                 planejada_por="pa_agenda_ag_jan", pilar=pl, tipo_ent="te_carrossel" if tp == "Educativo" else "te_imagem")
        elif d == "2027-01-21":
            post("mc_agencia", "ct_agencia", d, tp, "planejada", "em_andamento", {"t1": {"estado": C}, "t2": {"estado": "pronta", "modo": "ia", "prazo": "2027-01-20"}},
                 area="ar_mkt", planejada_por="pa_agenda_ag_jan", pilar=pl)
        else:
            post("mc_agencia", "ct_agencia", d, tp, "planejada", "planejado", {}, area="ar_mkt", planejada_por="pa_agenda_ag_jan", pilar=pl)
    pt = "pa_post_agencia_0119"
    testes = {"hooks": [{"nome": "Legenda dentro das regras", "abrange": ["t2"],
                         "checagens": [{"teste": "tamanho_maximo", "alvo": "{{t2.saidas.legenda}}", "valores": {"caracteres": 2200}}]}],
              "tentativas_max": 3, "ao_esgotar": "passar_para_mim", "liberar_sozinho": True}
    I("ajuste", "aj_teste_0119", em="2027-01-17T09:00:00", processo_id=pt, operacao="alterar_testes", alvo="pA", valor={"testes": testes},
      justificativa="Testar o loop de correção da legenda neste post", por_onde="json")
    I("resultado_teste", "rt_0119_1", em="2027-01-18T10:10:00", por=SISTEMA, ponto_id=f"{pt}_pA", hook="Legenda dentro das regras", tentativa=1, passou=0,
      motivo="Legenda com 2.431 caracteres (máximo 2.200)", tarefas_devolvidas=["t2"])
    b.mudar("tarefa", f"{pt}_t2", "2027-01-18T10:10:01", SISTEMA, motivo_reabertura="Hook \"Legenda dentro das regras\": 2.431 caracteres (máximo 2.200)")
    I("resultado_teste", "rt_0119_2", em="2027-01-18T10:30:00", por=SISTEMA, ponto_id=f"{pt}_pA", hook="Legenda dentro das regras", tentativa=2, passou=1,
      tarefas_devolvidas=[])
    b.mudar("ponto_ancoragem", f"{pt}_pA", "2027-01-18T10:30:01", SISTEMA,
            acompanhamento_testes=[{"hook": "Legenda dentro das regras", "tentativas_usadas": 2, "passou": True, "ultima_falha": "2.431 caracteres"}])
    for i, (tit, te, tp) in enumerate([("5 sinais de que a clínica precisa de nova identidade", "te_carrossel", "Educativo"),
                                       ("Bastidores: como nasce um post", "te_video", "Bastidores")], 1):
        I("entregavel", f"eg_ag_reserva_{i}", em="2027-01-17T11:00:00", dono_id="ct_agencia", area_id="ar_mkt", marca_id="mc_agencia", servico_id="sv_sm",
          tipo_entregavel_id=te, titulo=tit, situacao="pronto", visivel_ao_cliente=0)  # atemporais: sem "válido até"
        I("publicacao", f"pb_ag_reserva_{i}", em="2027-01-17T11:00:00", entregavel_id=f"eg_ag_reserva_{i}", rede="instagram", tipo_conteudo_id=tipos[("mc_agencia", tp)])

    # Prospecção semanal: semana 2 dispensada; semana 3 com tarefa atrasada
    processo("pa_prosp_w01", "prosp", "ct_agencia", "2027-01-04T03:00:00", "concluido", {"t1": {"estado": D, "modo": "ia"}, "t2": {"estado": C, "prazo": "2027-01-08"}}, area="ar_com", por=SISTEMA, prazo_final="2027-01-08")
    ocorrencia("rt_prosp", "2027-W01", proc="pa_prosp_w01", em="2027-01-04T03:00:00")
    processo("pa_prosp_w02", "prosp", "ct_agencia", "2027-01-11T03:00:00", "planejado", {}, area="ar_com", por=SISTEMA, prazo_final="2027-01-15")
    b.mudar("processo_aplicado", "pa_prosp_w02", "2027-01-11T09:00:00", MARCOS, estado="dispensado", motivo_dispensa="Semana de férias")
    ocorrencia("rt_prosp", "2027-W02", proc="pa_prosp_w02", em="2027-01-11T03:00:00")
    processo("pa_prosp_w03", "prosp", "ct_agencia", "2027-01-18T03:00:00", "em_andamento", {"t1": {"estado": D, "modo": "ia", "prazo": "2027-01-18"},
             "t2": {"estado": "em_andamento", "prazo": "2027-01-19", "resp": MARCOS}}, area="ar_com", por=SISTEMA, prazo_final="2027-01-22")
    ocorrencia("rt_prosp", "2027-W03", proc="pa_prosp_w03", em="2027-01-18T03:00:00")
    # Fechamento financeiro
    processo("pa_fech_2026_12", "fech", "ct_agencia", "2026-12-29T03:00:00", "concluido", {"t1": {"estado": C}, "t2": {"estado": C, "prazo": "2027-01-05"}}, area="ar_adm", por=SISTEMA, prazo_final="2027-01-05")
    ocorrencia("rt_fech", "2026-12", proc="pa_fech_2026_12", em="2026-12-29T03:00:00")
    processo("pa_fech_2027_01", "fech", "ct_agencia", "2027-01-15T03:00:00", "planejado", {"t1": {"prazo": "2027-02-04"}, "t2": {"prazo": "2027-02-05"}}, area="ar_adm", por=SISTEMA, prazo_final="2027-02-05")
    ocorrencia("rt_fech", "2027-01", proc="pa_fech_2027_01", em="2027-01-15T03:00:00")
    # Rotina de tarefa (sem processo): responder DMs
    for d, est in [("2027-01-19", C), (HOJE, "pronta")]:
        I("tarefa", f"tf_dms_{d}", em=f"{d}T03:00:00", por=SISTEMA, dono_id="ct_agencia", area_id="ar_mkt", versao_modelo_id="mtv_dms_1", estado=est, modo="manual", prazo=d)
        ocorrencia("rt_dms", d, tarefa=f"tf_dms_{d}", em=f"{d}T03:00:00")

    # Tarefas avulsas: follow-ups e ajuste pontual
    I("tarefa", "tf_fu_dermasul", em="2027-01-14T10:00:00", dono_id="ct_dermasul", registro_origem_entidade="oportunidade", registro_origem_id="op_dermasul", versao_modelo_id="mtv_followup_1", estado="pronta", modo="manual", prazo=HOJE)
    I("tarefa", "tf_fu_prime", em="2027-01-12T18:30:00", dono_id="ct_prime", registro_origem_entidade="oportunidade", registro_origem_id="op_prime", versao_modelo_id="mtv_followup_1", estado="pronta", modo="manual", prazo="2027-01-15")
    I("tarefa", "tf_ajuste_y", em="2027-01-13T10:00:00", dono_id="ct_y", projeto_id="pj_y_sm", versao_modelo_id="mtv_ajuste_1", estado=C, modo="manual", prazo="2027-01-14")

    # ---------------- Pontos: itens de validação ----------------
    for i, (txt, ok, origem) in enumerate([("Logo segue o briefing", 1, "usuario"), ("Versões colorida e monocromática", 0, "usuario"), ("Aprovação do cliente", 0, "cliente")], 1):
        I("item_validacao", f"iv_x_pB_{i}", em="2027-01-18T17:00:00", por=SISTEMA, ponto_id="pa_x_iv_pB", texto=txt, origem=origem, cumprido=1 if ok else None,
          decidido_por_id=MARCOS if ok else None, decidido_em="2027-01-19T09:00:00" if ok else None)
    for i, txt in enumerate(["Legenda no tom da marca", "Arte aprovada"], 1):
        I("item_validacao", f"iv_y22_{i}", em="2027-01-20T09:40:00", por=SISTEMA, ponto_id="pa_post_y_estetica_0122_pA", texto=txt, origem="usuario", cumprido=None)
    E = lambda id_, em, **c: I("entregavel", id_, em=em, **c)
    E("eg_x_logo", "2027-01-06T09:15:00", dono_id="ct_x", projeto_id="pj_x_iv", servico_id="sv_iv", tipo_entregavel_id="te_logo", titulo="Logo", situacao="em_producao",
      data_prevista="2027-02-19", item_comercial_id="ctr_x_i1", processo_id="pa_x_iv", tarefa_id="pa_x_iv_t2", ponto_id="pa_x_iv_pB", endereco="https://figma.com/…/logo-x", visivel_ao_cliente=0)
    E("eg_x_manual", "2027-01-06T09:15:00", dono_id="ct_x", projeto_id="pj_x_iv", servico_id="sv_iv", tipo_entregavel_id="te_manual", titulo="Manual da marca", situacao="previsto",
      data_prevista="2027-02-19", item_comercial_id="ctr_x_i1", processo_id="pa_x_iv", visivel_ao_cliente=0)
    con.execute("INSERT INTO medicao_entregavel VALUES (?, ?)", ("md_x_logo", "eg_x_logo"))  # medição "depois do logo" (D-043)
    E("eg_x_site", "2027-01-06T09:15:00", dono_id="ct_x", projeto_id="pj_x_site", servico_id="sv_site", tipo_entregavel_id="te_site", titulo="Site institucional", situacao="previsto",
      data_prevista="2027-03-31", item_comercial_id="ctr_x_i2", processo_id="pa_x_site", visivel_ao_cliente=0)
    E("eg_vita_logo", "2027-01-11T09:00:00", dono_id="ct_vita", projeto_id="pj_vita_iv", servico_id="sv_iv", tipo_entregavel_id="te_logo", titulo="Logo (parceria)", situacao="em_producao",
      data_prevista="2027-02-26", item_comercial_id="ctr_vita_i1", processo_id="pa_vita_iv", visivel_ao_cliente=0)
    E("eg_bemviver_lp", "2027-01-15T16:40:00", dono_id="ct_bemviver", projeto_id="pj_bemviver_lp", servico_id="sv_site", tipo_entregavel_id="te_landing", titulo="Landing page (parceria)",
      situacao="em_producao", processo_id="pa_bemviver_lp", visivel_ao_cliente=0)

    # ---------------- Claude: sessões e execuções ----------------
    I("sessao_agente", "ss_0107", em="2027-01-07T09:02:00", por=CLAUDE, ator_id=CLAUDE, ferramenta="claude_code", acionada_por="aviso", inicio="2027-01-07T09:02:00", fim="2027-01-07T09:30:00", tarefas_feitas=1, motivo_parada="ponto de ancoragem")
    I("sessao_agente", "ss_0120", em="2027-01-20T09:05:00", por=CLAUDE, ator_id=CLAUDE, ferramenta="claude_code", acionada_por="aviso", inicio="2027-01-20T09:05:00", fim="2027-01-20T09:41:00", tarefas_feitas=2, motivo_parada="ponto de ancoragem")
    I("sessao_agente", "ss_0120b", em="2027-01-20T10:20:00", por=CLAUDE, ator_id=CLAUDE, ferramenta="claude_code", acionada_por="aviso", inicio="2027-01-20T10:20:00", tarefas_feitas=0)
    X = lambda id_, em, por, **c: I("execucao", id_, em=em, por=por, **c)
    # ferramenta, modelo e consumo (D-051). Os nomes dos modelos são exemplos da lista modelos_ia; o consumo é o que a ferramenta informou
    IA = lambda ferramenta, modelo, entrada=None, saida=None: dict(ferramenta=ferramenta, modelo=modelo,  # noqa: E731
                                                                   consumo={"tokens_entrada": entrada, "tokens_saida": saida} if entrada else None)
    X("ex_x_t1", "2027-01-07T09:03:00", CLAUDE, tarefa_id="pa_x_iv_t1", ator_id=CLAUDE, sessao_id="ss_0107", inicio="2027-01-07T09:03:00", fim="2027-01-07T09:28:00", resultado="entregue",
      **IA("claude_code", "modelo_forte", 18400, 2100))
    X("ex_x_t2", "2027-01-12T14:00:00", MARCOS, tarefa_id="pa_x_iv_t2", ator_id=MARCOS, inicio="2027-01-12T14:00:00", fim="2027-01-18T16:50:00", resultado="entregue", ferramenta_e_prompt={"ferramenta": "Figma"})
    X("ex_vita_t1", "2027-01-11T09:10:00", CLAUDE, tarefa_id="pa_vita_iv_t1", ator_id=CLAUDE, inicio="2027-01-11T09:10:00", fim="2027-01-11T09:12:00", resultado="falhou", motivo_falha="Sem acesso ao conector de imagens de referência",
      **IA("codex", "modelo_rapido", 6200, 300))
    X("ex_y22_t1_falha", "2027-01-20T09:05:10", CLAUDE, tarefa_id="pa_post_y_estetica_0122_t1", ator_id=CLAUDE, sessao_id="ss_0120", inicio="2027-01-20T09:05:10", fim="2027-01-20T09:05:40",
      resultado="falhou", motivo_falha="A saída veio fora do formato declarado: a pauta voltou vazia", **IA("claude_code", "modelo_rapido", 5100, 40))
    X("ex_y22_t1", "2027-01-20T09:06:00", CLAUDE, tarefa_id="pa_post_y_estetica_0122_t1", ator_id=CLAUDE, sessao_id="ss_0120", inicio="2027-01-20T09:06:00", fim="2027-01-20T09:15:00", resultado="entregue",
      **IA("claude_code", "modelo_rapido", 5300, 420))
    X("ex_y22_t2", "2027-01-20T09:16:00", CLAUDE, tarefa_id="pa_post_y_estetica_0122_t2", ator_id=CLAUDE, sessao_id="ss_0120", inicio="2027-01-20T09:16:00", fim="2027-01-20T09:39:00", resultado="entregue",
      **IA("claude_code", "modelo_rapido", 7900, 650))
    X("ex_y25_t2", "2027-01-20T10:25:00", CLAUDE, tarefa_id="pa_post_y_estetica_0125_t2", ator_id=CLAUDE, sessao_id="ss_0120b", inicio="2027-01-20T10:25:00", **IA("claude_code", "modelo_rapido"))
    # histórico das etapas da identidade visual da Clínica X (quem fez o quê e quando)
    for coisa, id_, em, por, antes, depois, origem in [
        ("tarefa", "pa_x_iv_t1", "2027-01-06T09:15:00", SISTEMA, "bloqueada", "pronta", "evento"),
        ("tarefa", "pa_x_iv_t1", "2027-01-07T09:03:00", CLAUDE, "pronta", "em_andamento", "mcp"),
        ("tarefa", "pa_x_iv_t1", "2027-01-07T09:28:00", CLAUDE, "em_andamento", "concluida_por_ia", "mcp"),
        ("ponto_ancoragem", "pa_x_iv_pA", "2027-01-07T09:28:01", SISTEMA, "inativo", "aguardando_validacao", "evento"),
        ("ponto_ancoragem", "pa_x_iv_pA", "2027-01-08T17:00:00", MARCOS, "aguardando_validacao", "aprovado", "ui"),
        ("tarefa", "pa_x_iv_t2", "2027-01-08T17:00:01", SISTEMA, "bloqueada", "pronta", "evento"),
        ("tarefa", "pa_x_iv_t2", "2027-01-12T14:00:00", MARCOS, "pronta", "em_andamento", "ui"),
        ("tarefa", "pa_x_iv_t2", "2027-01-18T16:50:00", MARCOS, "em_andamento", "concluida", "ui"),
        ("ponto_ancoragem", "pa_x_iv_pB", "2027-01-18T16:50:01", SISTEMA, "inativo", "aguardando_validacao", "evento"),
    ]:
        b.hist(coisa, id_, "alterar", em, por, antes={"estado": antes}, depois={"estado": depois}, origem=origem)
    for tipo, coisa, id_, em in [("tarefa_pronta", "tarefa", "pa_agenda_y_fev_t1", "2027-01-15T03:00:00"), ("ponto_aprovado", "ponto_ancoragem", "pa_x_iv_pA", "2027-01-08T17:00:00"),
                                 ("tarefa_pronta", "tarefa", "pa_post_agencia_0121_t2", "2027-01-19T18:00:00"), ("tarefa_pronta", "tarefa", "pa_post_y_estetica_0125_t2", "2027-01-20T10:19:00")]:
        dados = {"processo_id": "pa_x_iv", "liberado_por": "pessoa"} if tipo == "ponto_aprovado" else {"modo": "ia", "processo_id": id_.rsplit("_", 1)[0]}
        b.evento(tipo, coisa, id_, em, **dados)
    # eventos novos da arquitetura do harness (D-049, D-054): começo e fim de processo e falha de tarefa
    b.evento("processo_iniciado", "processo_aplicado", "pa_onb_x", "2027-01-05T11:20:00", modelo_processo_id="mp_onb", dono_id="ct_x", nivel=0)
    b.evento("processo_iniciado", "processo_aplicado", "pa_acessos_x", "2027-01-05T11:20:00", modelo_processo_id="mp_acessos", dono_id="ct_x", nivel=1)
    b.evento("processo_concluido", "processo_aplicado", "pa_onb_x", "2027-01-08T17:00:00", modelo_processo_id="mp_onb", dono_id="ct_x", nivel=0)
    b.evento("tarefa_falhou", "tarefa", "pa_vita_iv_t1", "2027-01-11T09:12:00", processo_id="pa_vita_iv", tentativas_ia_usadas=1, volta_como="manual")
    b.evento("tarefa_falhou", "tarefa", "pa_post_y_estetica_0122_t1", "2027-01-20T09:05:40", processo_id="pa_post_y_estetica_0122", tentativas_ia_usadas=1, volta_como="ia")

    # ---------------- Agenda: compromissos ----------------
    K = lambda id_, **c: I("compromisso", id_, em="2027-01-15T10:00:00", fuso="America/Sao_Paulo", dia_inteiro=0, **c)
    K("cp_x_layout", titulo="Apresentação do layout — Clínica X", inicio="2027-01-20T14:00:00", fim="2027-01-20T15:00:00", contato_id="ct_x", projeto_id="pj_x_iv", processo_id="pa_x_iv")
    K("cp_gravacao", titulo="Gravação de vídeos para o Instagram", inicio="2027-01-20T16:00:00", fim="2027-01-20T17:30:00")
    K("cp_bemviver", titulo="Conversa com a Bem Viver", inicio="2027-01-20T11:00:00", fim="2027-01-20T11:30:00", contato_id="ct_bemviver", projeto_id="pj_bemviver_lp")
    K("cp_sorrir", titulo="Ligação com @clinicasorrir", inicio="2027-01-21T10:00:00", fim="2027-01-21T10:20:00", registro_origem_entidade="oportunidade", registro_origem_id="op_sorrir", contato_id="ct_sorrir")
    K("cp_diaria", titulo="Reunião diária com o Claude", inicio="2027-01-04T09:00:00", fim="2027-01-04T09:20:00", recorrencia="FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR")

    # ---------------- Reuniões ----------------
    I("reuniao", "rn_0112", em="2027-01-12T18:00:00", momento="2027-01-12T18:00:00", assunto="Semana 2", estado="encerrada", ata="Prioridades da semana.")
    I("sugestao", "sg_0119", em="2027-01-19T18:45:00", por=CLAUDE, autor_id=CLAUDE, origem="reuniao", titulo="Ata da reunião de 19/01", estado="parcialmente_aprovado", decidida_em="2027-01-19T19:00:00")
    I("reuniao", "rn_0119", em="2027-01-19T18:00:00", momento="2027-01-19T18:00:00", assunto="Semana 3", estado="encerrada", sugestao_id="sg_0119",
      briefing_usado={"gerado_em": "2027-01-19T17:55:00Z", "secoes": [{"titulo": "Hoje", "itens": ["3 compromissos"]},
                                                                      {"titulo": "Pendências", "itens": ["2 pontos esperando você"]}]}, ata="Parcerias limitadas; follow-up da Odonto Prime; ligação com @clinicasorrir.")
    I("decisao", "dc_parc_1", em="2027-01-12T18:30:00", texto="Parcerias: até 1 projeto sem custo por mês", estado="validada", reuniao_id="rn_0112")
    I("decisao", "dc_parc_2", em="2027-01-19T19:00:00", texto="Parcerias: até 2 projetos sem custo por trimestre", estado="validada", reuniao_id="rn_0119")
    b.mudar("decisao", "dc_parc_1", "2027-01-19T19:00:01", MARCOS, origem="reuniao", estado="substituida", substituida_por_id="dc_parc_2")
    I("pergunta_aberta", "pq_video", em="2027-01-19T19:00:00", texto="Vale oferecer vídeo institucional como parte das parcerias?", estado="aberta", reuniao_id="rn_0119")
    for i, (op, est, ref) in enumerate([
            ({"op": "criar_decisao", "dados": {"reuniao_id": "rn_0119", "texto": "Parcerias: até 2 projetos sem custo por trimestre"}}, "aplicado", "dc_parc_2"),
            ({"op": "criar_compromisso", "dados": {"titulo": "Ligação com @clinicasorrir", "inicio": "2027-01-21T10:00:00Z", "contato_id": "ct_sorrir"}}, "aplicado", "cp_sorrir"),
            ({"op": "alterar_prazo", "dados": {"processo_id": "pa_vita_iv", "deslocar_dias": 5}}, "rejeitado", None)], 1):
        I("item_sugestao", f"is_0119_{i}", em="2027-01-19T18:45:00", por=CLAUDE, sugestao_id="sg_0119", ordem=i, operacao=op, estado=est,
          registro_resultante_entidade=op["op"].replace("criar_", "") if est == "aplicado" else None,
          registro_resultante_id=ref if est == "aplicado" else None)
    b.hist("decisao", "dc_parc_2", "criar", "2027-01-19T19:00:00", MARCOS, origem="reuniao", sugestao="sg_0119")
    I("sugestao", "sg_claude_0120", em="2027-01-20T09:41:00", por=CLAUDE, autor_id=CLAUDE, origem="agente", titulo="Remanejar a semana: layout da Clínica X atrasado", estado="pendente")
    I("item_sugestao", "is_0120_1", em="2027-01-20T09:41:00", por=CLAUDE, sugestao_id="sg_claude_0120", ordem=1, operacao={"op": "alterar_prazo", "dados": {"tarefa_id": "pa_x_iv_t3", "deslocar_dias": 1}}, estado="pendente")
    I("nota", "nt_x_aprend", em="2027-01-19T19:00:00", contato_id="ct_x", tipo="aprendizado", texto="Dra. Ana responde melhor por áudio.",
      registro_origem_entidade="reuniao", registro_origem_id="rn_0119")

    # ---------------- Fechamento mensal de indicadores (D-046) ----------------
    # O sistema fechou novembro em 01/12 e dezembro em 01/01, às 03h. Janeiro ainda está em andamento.
    for periodo, quando in [("2026-11", "2026-12-01T03:00:00"), ("2026-12", "2027-01-01T03:00:00")]:
        fechar_mes(con, periodo, quando, por=SISTEMA, ins=lambda t, i, em, por, **c: I(t, i, em=em, por=por, **c))

    # ---------------- Notificações ----------------
    I("notificacao", "nf_agenda_0120", em="2027-01-20T07:00:00", por=SISTEMA, regra_id="rl_agenda", canal="telegram",
      chave_unica="agenda:2027-01-20", resumo="Hoje: 3 compromissos, 4 prazos, 2 pontos", enviada_em="2027-01-20T07:00:02", situacao_envio="enviada")
    I("notificacao", "nf_ponto_layout", em="2027-01-18T16:51:00", por=SISTEMA, regra_id="rl_ponto", entidade="ponto_ancoragem", entidade_id="pa_x_iv_pB", canal="telegram",
      chave_unica="ponto:pa_x_iv_pB:2027-01-18T16", resumo="Layout do logo da Clínica X aguardando você", enviada_em="2027-01-18T16:51:03", situacao_envio="enviada")
    return b


if __name__ == "__main__":
    import os
    aqui = os.path.dirname(os.path.abspath(__file__))
    db = os.path.join(aqui, "teste.db")
    if os.path.exists(db):
        os.remove(db)
    con = sqlite3.connect(db)
    con.executescript(open(os.path.join(aqui, "schema.sql"), encoding="utf-8").read())
    b = preencher(con)
    con.commit()
    n = {t: con.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    print(f"{sum(n.values())} registros em {len([v for v in n.values() if v])} tabelas com dados; {b.n_hist} eventos de histórico")
    vazias = [t for t, v in n.items() if not v]
    print("tabelas vazias:", vazias)
