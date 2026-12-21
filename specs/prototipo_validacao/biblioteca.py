"""A Biblioteca do protótipo no formato da fase 2, etapa 2 (CONTRATOS.md §5; MODELO_PROCESSOS_E_TAREFAS.md).

Modelos de Tarefa (entradas, saídas, passos, critérios e efeitos), Modelos de Processo (parâmetros, sequência com as
ligações, pontos e agendamento) e as fontes de dados com os caminhos que sabem resolver. Usada por dados_janeiro_2027.py.
"""

T, TL, LK, DT, NUM, LST, REF = "texto", "texto_longo", "link", "data", "numero", "lista", "referencia"


def ent(chave, tipo, obrig=True, ref=None, desc=None, resolver=None):
    e = {"chave": chave, "tipo": tipo, "obrigatoria": obrig}
    if ref:
        e["ref"] = ref
    if desc:
        e["descricao"] = desc
    if resolver:
        e["resolver_com"] = resolver
    return e


def sai(chave, tipo, ref=None, desc=None):
    s = {"chave": chave, "tipo": tipo}
    if ref:
        s["ref"] = ref
    if desc:
        s["descricao"] = desc
    return s


def passo(nome, pessoa=None, ia=None, ferramenta=None, produz=None, copiar=None):
    p = {"nome": nome}
    for k, v in (("ferramenta_id", ferramenta), ("instrucoes_pessoa", pessoa), ("instrucoes_ia", ia), ("copiar", copiar), ("produz", produz)):
        if v:
            p[k] = v
    return p


# Fontes de dados: a chave e os caminhos que cada uma resolve. A fonte acha o registro pelo contexto do processo:
# o dono (contato, empresa), o projeto, o registro de origem, a ocorrência da rotina ou um parâmetro do tipo
# referencia da mesma tabela (MODELO_PROCESSOS_E_TAREFAS.md, Fontes de dados).
FONTES = {
    "contato": ["nome_pessoa", "empresa", "instagram", "telefone", "email", "ficha"],
    "marca": ["nome", "posicionamento", "mensagem", "tom_de_voz", "identidade_visual_texto", "identidade_visual_link", "guia_de_marca_link",
              "tipos_conteudo", "pilares"],
    "projeto": ["nome", "descricao", "inicio_previsto", "fim_previsto"],
    "proposta": ["titulo", "escopo", "prazo_entrega", "itens", "valor_total"],
    "contrato": ["titulo", "inicio", "fim", "itens", "documento_link"],
    "briefing": ["respostas", "enviada_em"],
    "empresa": ["ficha", "marca.tom_de_voz", "marca.identidade_visual_link"],
    "publicacoes_recentes": ["lista"],
    "entregavel": ["titulo", "descricao", "data_prevista", "tipo", "marca.posicionamento", "marca.tom_de_voz", "marca.identidade_visual_link",
                   "marca.identidade_visual_texto", "publicacao.tipo_conteudo", "publicacao.pilar"],
    "ocorrencia": ["periodo", "entregaveis"],
}

FIGMA, CLAUDE, DRIVE, INSTA = "fe_figma", "fe_claude", "fe_drive", "fe_insta"
IV = {"tipo": "processo", "modelo_processo_id": "mp_iv"}
ONB = {"tipo": "processo", "modelo_processo_id": "mp_onb"}

# k: (nome, duração, apta para IA, ferramentas, skills, entradas, saídas, passos, critérios, efeitos)
TAREFAS = {
    "pauta": ("Selecionar pauta", 1, 1, [CLAUDE], [],
              [ent("posicionamento", TL), ent("data", DT), ent("tipo_conteudo", T), ent("tema", T, False)],
              [sai("pauta", TL)],
              [passo("Escolher a pauta do dia", ferramenta=CLAUDE, copiar=["posicionamento"], produz=["pauta"],
                     ia="Com o posicionamento {{posicionamento}}, escreva a pauta do post de {{data}} ({{tipo_conteudo}}). Tema sugerido: {{tema}}.",
                     pessoa="Leia o posicionamento da marca e escreva a pauta do post de {{data}}.")],
              ["Pauta dentro do pilar do mês", "Sem repetir o tema da semana"], None),
    "legenda": ("Gerar legenda", 1, 1, [CLAUDE], ["sk_legenda"],
                [ent("pauta", TL), ent("tom_de_voz", TL, resolver={"tipo": "cadastro", "entidade": "marca", "campo": "tom_de_voz"}),
                 ent("exemplos", LST, False)],
                [sai("legenda", TL)],
                [passo("Escrever a legenda", ferramenta=CLAUDE, produz=["legenda"],
                       ia="Escreva uma legenda sobre {{pauta}} no tom: {{tom_de_voz}}. Siga os exemplos: {{exemplos}}.",
                       pessoa="Abra o Claude, cole o prompt pronto e traga a legenda final.")],
                ["Tom de voz da marca", "Sem promessas de resultado médico", "CTA claro", "Até 2.200 caracteres"], None),
    "arte": ("Montar arte no Figma", 1, 0, [FIGMA], ["sk_marca"],
             [ent("texto", TL), ent("identidade", LK, resolver=IV), ent("tipo_conteudo", T, False)],
             [sai("arte", LK, desc="O frame no Figma")],
             [passo("Montar a arte no Figma", ferramenta=FIGMA, copiar=["texto", "identidade"], produz=["arte"],
                    pessoa="Abra a identidade {{identidade}} no Figma, monte a arte ({{tipo_conteudo}}) com o texto e traga o link do frame.")],
             ["Segue a identidade visual", "Texto legível no celular"], None),
    "publicar": ("Publicar e registrar", 1, 0, [INSTA], [],
                 [ent("legenda", TL), ent("arte", LK), ent("data", DT), ent("entregavel", REF, ref="entregavel")],
                 [sai("link_publicacao", LK)],
                 [passo("Publicar no Instagram", ferramenta=INSTA, copiar=["legenda"], produz=["link_publicacao"],
                        pessoa="Publique a arte {{arte}} com a legenda em {{data}} e traga o link do post.")],
                 None,
                 [{"op": "registrar_entrega", "dados": {"entregavel_id": "{{entregavel}}", "endereco": "{{link_publicacao}}"},
                   "descricao": "Marca o entregável como entregue, com o link do post (D-038)"}]),
    "agenda": ("Planejar agenda do mês", 2, 1, [CLAUDE], [],
               [ent("mes", T), ent("previstos", LST, desc="Os entregáveis previstos do mês"), ent("pilares", LST, False), ent("tipos_conteudo", LST, False)],
               [sai("agenda", LST, desc="Um item por entregável: entregavel_id, data, tipo_conteudo, pilar e tema")],
               [passo("Distribuir os posts no mês", ferramenta=CLAUDE, produz=["agenda"],
                      ia="Distribua os entregáveis {{previstos}} pelos dias de {{mes}}, alternando os pilares {{pilares}} e os tipos {{tipos_conteudo}}. "
                         "Devolva uma lista com entregavel_id, data, tipo_conteudo, pilar e tema.",
                      pessoa="Distribua os entregáveis previstos de {{mes}} no calendário, com tipo, pilar e tema de cada um.")],
               ["Pilares alternados", "Nenhum dia com dois posts"],
               [{"op": "planejar_entregavel", "para_cada": "{{agenda}}", "quando": "depois_do_ponto",
                 "dados": {"entregavel_id": "{{item.entregavel_id}}", "data_prevista": "{{item.data}}", "descricao": "{{item.tema}}"},
                 "descricao": "Dá a data e o tema a cada entregável do mês"},
                {"op": "criar_publicacao", "para_cada": "{{agenda}}", "quando": "depois_do_ponto",
                 "dados": {"entregavel_id": "{{item.entregavel_id}}", "tipo_conteudo_id": "{{item.tipo_conteudo}}", "pilar_id": "{{item.pilar}}"},
                 "descricao": "Guarda o tipo e o pilar de cada post na publicação, do lado do social media (D-058)"},
                {"op": "aplicar_processo", "para_cada": "{{agenda}}", "quando": "depois_do_ponto",
                 "dados": {"modelo_processo_id": "mp_post", "dono_id": "{{processo.dono_id}}", "projeto_id": "{{processo.projeto_id}}",
                           "area_id": "{{processo.area_id}}", "parametros": {"entregavel": "{{item.entregavel_id}}"}},
                 "descricao": "Aplica \"Gerar post\" a cada entregável, ancorado na data dele (D-033)"}]),
    "followup": ("Follow-up", 1, 0, [], [],
                 [ent("negociacao", REF, ref="oportunidade"), ent("ultimo_contato", TL, False)],
                 [sai("resumo", TL)],
                 [passo("Falar com o lead", produz=["resumo"], pessoa="Retome a conversa da negociação e registre o que foi combinado.")],
                 None, None),
    "ajuste": ("Ajuste pontual", 1, 0, [], [],
               [ent("pedido", TL)], [sai("resultado", LK)],
               [passo("Fazer o ajuste", produz=["resultado"], pessoa="Faça o ajuste pedido: {{pedido}}. Traga o link do arquivo ajustado.")],
               None, None),
    "dms": ("Responder mensagens do Instagram", 1, 0, [INSTA], [],
            [], [],
            [passo("Responder as mensagens", ferramenta=INSTA, pessoa="Responda as mensagens novas do Instagram da empresa.")],
            None, None),
    "montar_proposta": ("Montar proposta", 2, 1, [CLAUDE], ["sk_proposta"],
                        [ent("negociacao", REF, ref="oportunidade"), ent("servicos", LST), ent("condicoes", REF, ref="modelo_condicoes_comerciais"),
                         ent("ficha", TL, False)],
                        [sai("titulo", T), sai("escopo", TL)],
                        [passo("Escrever o título e o escopo", ferramenta=CLAUDE, produz=["titulo", "escopo"],
                               ia="Com a ficha {{ficha}} e os serviços {{servicos}}, escreva o título e o escopo da proposta.",
                               pessoa="Escreva o título e o escopo da proposta para os serviços {{servicos}}.")],
                        ["Escopo fala só do que foi pedido", "Sem valores no texto do escopo"],
                        [{"op": "criar_proposta", "dados": {"oportunidade_id": "{{negociacao}}", "condicoes_id": "{{condicoes}}",
                                                            "titulo": "{{titulo}}", "escopo": "{{escopo}}"},
                          "descricao": "Cria a proposta v1 a partir do modelo de condições; o ponto revisa a proposta criada"}]),
    "pasta": ("Criar pastas no Drive", 1, 0, [DRIVE], [],
              [ent("modelo_pastas", REF, ref="modelo_estrutura_pastas")], [sai("pasta", LK)],
              [passo("Conferir as pastas", ferramenta=DRIVE, produz=["pasta"], pessoa="Confira as pastas criadas e traga o link da pasta do cliente.")],
              None,
              [{"op": "criar_pastas", "dados": {"modelo_id": "{{modelo_pastas}}", "contato_id": "{{processo.dono_id}}"},
                "descricao": "Cria a estrutura de pastas no Drive pelo modelo (D-024, D-028)"}]),
    "briefing": ("Enviar e receber o briefing", 3, 0, [], [],
                 [ent("formulario", REF, ref="formulario")], [sai("respostas", REF, ref="resposta_formulario")],
                 [passo("Enviar o formulário e acompanhar", produz=["respostas"], pessoa="Envie o formulário ao cliente e marque quando a resposta chegar.")],
                 None, None),
    "criar_projetos": ("Criar os projetos do contrato", 1, 0, [], [],
                       [ent("contrato", REF, ref="contrato")], [],
                       [passo("Conferir os itens do contrato", pessoa="Confira os itens do contrato; ao concluir, o sistema cria um projeto por item.")],
                       None,
                       [{"op": "criar_projetos_do_contrato", "dados": {"contrato_id": "{{contrato}}"}, "descricao": "Um projeto por item do contrato"}]),
    "aplicar_servicos": ("Aplicar os processos dos serviços", 1, 0, [], [],
                         [ent("contrato", REF, ref="contrato")], [],
                         [passo("Conferir os serviços", pessoa="Confira os serviços do contrato; ao concluir, o sistema aplica o processo de cada um.")],
                         None,
                         [{"op": "aplicar_processos_dos_servicos", "dados": {"contrato_id": "{{contrato}}"},
                           "descricao": "Aplica o processo de cada serviço no projeto dele (âncora: início; origem: evento)"}]),
    "referencias": ("Pesquisar referências", 2, 1, [CLAUDE], ["sk_marca"],
                    [ent("briefing", TL, resolver=ONB), ent("ficha", TL, False)], [sai("referencias", LK, desc="O quadro de referências")],
                    [passo("Montar o quadro de referências", ferramenta=CLAUDE, produz=["referencias"],
                           ia="Com o briefing {{briefing}} e a ficha {{ficha}}, pesquise referências visuais e monte um quadro. Devolva o link.",
                           pessoa="Pesquise referências a partir do briefing e traga o link do quadro.")],
                    ["Referências coerentes com o briefing"], None),
    "logo": ("Criar o logo", 5, 0, [FIGMA], ["sk_marca"],
             [ent("referencias", LK), ent("briefing", TL)], [sai("logo", LK)],
             [passo("Desenhar o logo", ferramenta=FIGMA, produz=["logo"], copiar=["referencias"],
                    pessoa="Desenhe o logo a partir das referências aprovadas e traga o link do arquivo.")],
             ["Versões colorida e monocromática"], None),
    "manual": ("Montar o manual da marca", 4, 0, [FIGMA], ["sk_marca"],
               [ent("logo", LK)], [sai("manual", LK)],
               [passo("Montar o manual", ferramenta=FIGMA, produz=["manual"], pessoa="Monte o manual com o logo {{logo}}, cores, fontes e usos.")],
               None, None),
    "wireframe": ("Wireframe do site", 3, 0, [FIGMA], [],
                  [ent("briefing", TL, resolver=ONB), ent("paginas", LST, False)], [sai("wireframe", LK)],
                  [passo("Desenhar o wireframe", ferramenta=FIGMA, produz=["wireframe"], pessoa="Desenhe as páginas {{paginas}} a partir do briefing.")],
                  None, None),
    "dev_site": ("Desenvolver o site", 10, 0, [], [],
                 [ent("wireframe", LK)], [sai("site", LK)],
                 [passo("Desenvolver e publicar", produz=["site"], pessoa="Desenvolva o site a partir do wireframe {{wireframe}} e traga o endereço publicado.")],
                 None, None),
    "lista": ("Montar lista de prospecção", 1, 1, [CLAUDE], [],
              [ent("segmento", T), ent("quantidade", NUM, False)], [sai("lista", LST)],
              [passo("Montar a lista", ferramenta=CLAUDE, produz=["lista"],
                     ia="Monte uma lista de {{quantidade}} clínicas do segmento {{segmento}}, com nome e @ do Instagram.",
                     pessoa="Monte uma lista de clínicas do segmento {{segmento}}, com nome e @.")],
              None, None),
    "contatar": ("Contatar prospects", 2, 0, [INSTA], [],
                 [ent("lista", LST), ent("roteiro", TL, False)], [sai("contatados", NUM)],
                 [passo("Mandar as mensagens", ferramenta=INSTA, produz=["contatados"], copiar=["roteiro"],
                        pessoa="Mande a mensagem de abordagem para cada clínica da lista e anote quantas foram contatadas.")],
                 None, None),
    "conciliar": ("Conferir parcelas pagas", 1, 0, [], [],
                  [ent("mes", T)], [sai("pendentes", LST)],
                  [passo("Conferir as parcelas do mês", produz=["pendentes"], pessoa="Confira no banco as parcelas de {{mes}}, marque as pagas e liste as que faltam.")],
                  None, None),
    "fechar": ("Fechar o mês", 1, 0, [], [],
               [ent("mes", T), ent("pendentes", LST)], [sai("resumo", TL)],
               [passo("Fechar o mês", produz=["resumo"], pessoa="Feche {{mes}}: cobre as pendentes {{pendentes}} e escreva um resumo.")],
               None, None),
    "acessos": ("Preparar pastas e acessos internos", 1, 0, [DRIVE], [],
                [ent("contrato", REF, ref="contrato")], [sai("acessos", LK)],
                [passo("Dar os acessos internos", ferramenta=DRIVE, produz=["acessos"],
                       pessoa="Dê os acessos internos do contrato {{contrato}} (pastas de trabalho, senhas no cofre) e traga o link da lista.")],
                None, None),
    "estruturar": ("Estruturar processo", 3, 0, [], [],
                   [ent("objetivo", TL)], [sai("rascunho", LK)],
                   [passo("Escrever o rascunho do processo", produz=["rascunho"], pessoa="Escreva o rascunho do processo para: {{objetivo}}. Traga o link.")],
                   None, None),
}
# A legenda ganhou uma versão 2 em 15/01 (CTA obrigatório no fim); os processos antigos continuam na versão 1.
LEGENDA_2_CRITERIOS = TAREFAS["legenda"][8] + ["CTA no fim da legenda"]

P = lambda apelido, nome, itens, foco, prazo=None: {k: v for k, v in (  # noqa: E731
    ("tipo", "ponto"), ("apelido", apelido), ("nome", nome), ("itens_validacao", itens), ("foco", foco), ("prazo_validacao_dias", prazo)) if v is not None}


def t(apelido, modelo, **ligacoes):
    return {"tipo": "tarefa", "apelido": apelido, "modelo_tarefa_id": f"mt_{modelo}", "ligacoes": ligacoes}


# k: (nome, parâmetros, sequência, agendamento padrão, área padrão[, processos ligados (D-049)])
PROCESSOS = {
    "post": ("Gerar post", [{"chave": "entregavel", "tipo": REF, "ref": "entregavel", "obrigatoria": True, "descricao": "O entregável que o post produz (D-038)"}],
             [t("t1", "pauta", posicionamento="{{entregavel.marca.posicionamento}}", data="{{entregavel.data_prevista}}",
                tipo_conteudo="{{entregavel.publicacao.tipo_conteudo}}", tema="{{entregavel.descricao}}"),
              t("t2", "legenda", pauta="{{t1.saidas.pauta}}", tom_de_voz="{{entregavel.marca.tom_de_voz}}"),
              t("t3", "arte", texto="{{t2.saidas.legenda}}", identidade="{{entregavel.marca.identidade_visual_link}}",
                tipo_conteudo="{{entregavel.publicacao.tipo_conteudo}}"),
              P("pA", "Revisão do post", [], ["t2", "t3"], 1),
              t("t4", "publicar", legenda="{{t2.saidas.legenda}}", arte="{{t3.saidas.arte}}", data="{{entregavel.data_prevista}}",
                entregavel="{{parametros.entregavel}}")],
             {"ancora": "entrega", "origem_ancora": "registro", "direcao": "para_tras", "tipo_prazo": "rigido"}, "ar_mkt"),
    "agenda": ("Agenda mensal de conteúdos", [{"chave": "marca", "tipo": REF, "ref": "marca", "obrigatoria": True, "descricao": "A marca dos posts"}],
               [t("t1", "agenda", mes="{{ocorrencia.periodo}}", previstos="{{ocorrencia.entregaveis}}", pilares="{{marca.pilares}}",
                  tipos_conteudo="{{marca.tipos_conteudo}}"),
                P("pA", "Aprovar agenda", ["Datas e pilares conferidos"], ["t1"], 2)],
               {"ancora": "entrega", "origem_ancora": "recorrencia", "direcao": "para_tras", "tipo_prazo": "flexivel"}, "ar_mkt"),
    "prosp": ("Prospecção semanal", [{"chave": "segmento", "tipo": T, "obrigatoria": True, "padrao": "clínicas de estética"},
                                     {"chave": "quantidade", "tipo": NUM, "obrigatoria": False, "padrao": 20}],
              [t("t1", "lista", segmento="{{parametros.segmento}}", quantidade="{{parametros.quantidade}}"),
               t("t2", "contatar", lista="{{t1.saidas.lista}}")],
              {"ancora": "inicio", "origem_ancora": "recorrencia", "direcao": "para_frente", "tipo_prazo": "flexivel"}, "ar_com"),
    "fech": ("Conferência mensal das parcelas", None,
             [t("t1", "conciliar", mes="{{ocorrencia.periodo}}"), t("t2", "fechar", mes="{{ocorrencia.periodo}}", pendentes="{{t1.saidas.pendentes}}")],
             {"ancora": "entrega", "origem_ancora": "recorrencia", "direcao": "para_tras", "tipo_prazo": "rigido"}, "ar_adm"),
    "proposta": ("Montar proposta", [{"chave": "negociacao", "tipo": REF, "ref": "oportunidade", "obrigatoria": True},
                                     {"chave": "servicos", "tipo": LST, "obrigatoria": True},
                                     {"chave": "condicoes", "tipo": REF, "ref": "modelo_condicoes_comerciais", "obrigatoria": True}],
                 [t("t1", "montar_proposta", negociacao="{{parametros.negociacao}}", servicos="{{parametros.servicos}}",
                    condicoes="{{parametros.condicoes}}", ficha="{{contato.ficha}}"),
                  P("pA", "Revisar proposta", ["Escopo e valores conferidos"], ["t1"])],
                 {"ancora": "inicio", "origem_ancora": "manual", "direcao": "para_frente", "tipo_prazo": "rigido"}, "ar_com"),
    "onb": ("Onboarding de cliente", [{"chave": "contrato", "tipo": REF, "ref": "contrato", "obrigatoria": True}],
            [t("t1", "pasta", modelo_pastas="mep_cliente"), t("t2", "briefing", formulario="fm_briefing_iv"),
             t("t3", "criar_projetos", contrato="{{parametros.contrato}}"), t("t4", "aplicar_servicos", contrato="{{parametros.contrato}}")],
            {"ancora": "inicio", "origem_ancora": "evento", "direcao": "para_frente", "tipo_prazo": "rigido"}, None,
            # D-049: o onboarding começa e, no mesmo dia, começa "Preparar pastas e acessos internos" (início → início)
            [{"modelo_processo_id": "mp_acessos", "tipo": "inicio_inicio", "folga_dias": 0, "parametros": {"contrato": "{{parametros.contrato}}"}}]),
    "acessos": ("Preparar pastas e acessos internos", [{"chave": "contrato", "tipo": REF, "ref": "contrato", "obrigatoria": True}],
                [t("t1", "acessos", contrato="{{parametros.contrato}}")],
                {"ancora": "inicio", "origem_ancora": "ligacao", "direcao": "para_frente"}, None),
    "iv": ("Identidade visual", None,
           [t("t1", "referencias", briefing="{{briefing.respostas}}", ficha="{{contato.ficha}}"),
            P("pA", "Direção aprovada", ["Referências seguem o briefing"], ["t1"], 2),
            t("t2", "logo", referencias="{{t1.saidas.referencias}}", briefing="{{briefing.respostas}}"),
            P("pB", "Layout do logo", ["Logo segue o briefing", "Versões colorida e monocromática"], ["t2"], 1),
            t("t3", "manual", logo="{{t2.saidas.logo}}"),
            P("pC", "Entrega final", ["Manual completo", "Arquivos finais na pasta de entregas"], ["t3"], 2)],
           {"ancora": "inicio", "origem_ancora": "evento", "direcao": "para_frente", "tipo_prazo": "rigido"}, None),
    "site": ("Site institucional", None,
             [t("t1", "wireframe", briefing="{{briefing.respostas}}"),
              P("pA", "Wireframe aprovado", ["Páginas e seções conferidas"], ["t1"], 2),
              t("t2", "dev_site", wireframe="{{t1.saidas.wireframe}}"),
              P("pB", "Site no ar", ["Site no ar e responsivo", "Formulário de contato funcionando"], ["t2"], 2)],
             {"ancora": "inicio", "origem_ancora": "manual", "direcao": "para_frente", "tipo_prazo": "rigido"}, None),
    "estrut": ("Estruturar processo novo", [{"chave": "objetivo", "tipo": TL, "obrigatoria": True}],
               [t("t1", "estruturar", objetivo="{{parametros.objetivo}}")], {"ancora": "nenhuma"}, "ar_adm"),
}
for _k, (_n, _p, _seq, _a, _ar, *_lig) in PROCESSOS.items():
    for _it in _seq:
        if _it["tipo"] == "tarefa" and not _it["ligacoes"]:
            del _it["ligacoes"]


def fontes_da_sequencia(seq):
    """As fontes citadas nas ligações (para a tabela versao_processo_fonte)."""
    import re
    raizes = set()
    for it in seq:
        for v in (it.get("ligacoes") or {}).values():
            for r in re.findall(r"\{\{([A-Za-z0-9_.]+)\}\}", v if isinstance(v, str) else ""):
                raizes.add(r.split(".")[0])
    return sorted(r for r in raizes if r in FONTES)
