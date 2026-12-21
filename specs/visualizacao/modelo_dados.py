"""Fonte única do esquema completo do modelo conceitual (tabelas, campos e relacionamentos).

Formato de cada campo:  "nome -> Coisa? | dica"
  -> Coisa   o campo aponta para outra coisa (relacionamento)
  ?          o relacionamento é opcional (zero ou um do lado de lá)
  !          no máximo um registro deste lado aponta para cada registro de lá (um para um)
  | dica     valores ou explicação curta

Toda tabela também tem: id, criado_em, criado_por, alterado_em, alterado_por, excluido_em (seção 1 do MODELO_CONCEITUAL.md).
"""

BLOCOS = [
    ("Fundação", "#7F77DD", {
        "Ator": ["tipo | pessoa, agente, sistema, cliente_externo", "nome", "email", "contato -> Contato?! | só cliente_externo", "ativo"],
        "Credencial de acesso": ["ator -> Ator? | vazio no link de proposta de um lead", "tipo | token_mcp, token_canal, login_cliente, link_proposta", "segredo_hash", "escopo", "alvo | ex.: a proposta do link", "validade", "revogada_em", "ultimo_uso"],
        "Evento de histórico": ["momento", "ator -> Ator", "origem | ui, mcp, cron, evento, reuniao, canal, portal", "coisa, coisa_id | qualquer registro", "acao", "antes", "depois", "diferenca", "sugestao -> Sugestão?", "execucao -> Execução?", "correlacao"],
        "Evento do sistema": ["ordem | número crescente", "tipo | catálogo no código: tarefa_pronta, ponto_aprovado… (D-058)", "coisa, coisa_id", "momento", "dados | mínimos"],
        "Configuração": ["grupo", "chave", "valor", "valor_padrao", "descricao"],
        "Definição de campo personalizado": ["aplica_a | contato, proposta, contrato…", "chave", "rotulo", "tipo_valor", "opcoes", "ordem", "obrigatorio"],
        "Sugestão": ["autor -> Ator", "origem | agente, reuniao, usuario", "titulo", "estado | pendente, aprovado, parcialmente_aprovado, rejeitado", "decidida_em"],
        "Item da sugestão": ["sugestao -> Sugestão", "ordem", "operacao | ação do sistema + dados", "estado | pendente, aprovado, editado, rejeitado, aplicado", "registro_resultante", "decidido_em"],
        "Regra de lembrete": ["nome", "tipo | antes do prazo, horário fixo, atraso…", "parametros", "canais | da lista de canais de aviso; vazio = todos (D-058)", "ativa"],
        "Notificação": ["regra -> Regra de lembrete", "coisa, coisa_id", "canal", "chave_unica | não repete", "resumo", "enviada_em", "situacao_envio"],
        "Indicador do mês": ["periodo | o mês (AAAA-MM)", "indicador | catálogo no código (D-046)", "recorte | total, funil, serviço ou cliente",
                             "recorte_id | o funil, o serviço ou o cliente", "rotulo | nome do recorte no fechamento", "valor | quantidade ou centavos"],
    }),
    ("Contatos e marcas", "#1D9E75", {
        "Contato": ["tipo | interno (a empresa) ou externo", "situacao | lead, cliente, ex_cliente", "etiquetas | ex.: parceiro", "nome_pessoa", "empresa", "instagram", "telefone", "email", "origem_lead", "observacoes", "ficha | texto", "campos_extra"],
        "Marca": ["contato -> Contato", "nome", "posicionamento", "mensagem", "tom_de_voz", "identidade_visual_texto", "identidade_visual_link | Drive", "guia_de_marca_link"],
    }),
    ("Comercial", "#D85A30", {
        "Funil": ["nome", "ordem", "ativo"],
        "Etapa do funil": ["funil -> Funil", "nome", "ordem", "probabilidade", "dias_ate_parado"],
        "Oportunidade": ["contato -> Contato", "funil -> Funil", "etapa -> Etapa do funil? | só enquanto aberta", "titulo", "valor_estimado", "situacao | aberta, ganha, perdida", "motivo_perda", "fechada_em", "ultima_atividade"],
        "Proposta": ["oportunidade -> Oportunidade", "versao", "estado | rascunho, enviada, aceita, recusada, substituida", "nome_exibido", "titulo", "subtitulo", "escopo | o que está incluso", "prazo_entrega | texto livre", "mostrar_valores_por_item", "pagina -> Modelo de página?", "condicoes -> Modelo de condições comerciais?", "enviada_em", "aceita_em, aceita_como", "validade", "campos_extra"],
        "Item comercial": ["proposta -> Proposta? | ou contrato", "contrato -> Contrato? | ou proposta", "ordem", "servico -> Serviço?", "descricao", "quantidade", "valor", "periodicidade | opcional, só informativa", "projeto -> Projeto? | o projeto que nasceu dele (D-058)", "rotina -> Rotina? | a rotina do pacote (D-058)"],
        "Parcela": ["proposta -> Proposta? | ou contrato", "contrato -> Contrato? | ou proposta", "ordem", "descricao | qual parcela", "valor", "prazo | vazio enquanto espera a medição", "paga | sim ou não", "paga_em", "medicao -> Medição? | vence depois dela", "ajuste_origem -> Ajuste da medição? | extra cobrado"],
        "Abertura da proposta": ["proposta -> Proposta", "momento", "dispositivo"],
        "Modelo de condições comerciais": ["nome", "conteudo | itens e parcelas"],
        "Modelo de página": ["tipo | envelope, proposta, onboarding", "servico -> Serviço? | variação", "nome", "conteudo"],
        "Formulário": ["nome", "servico -> Serviço?", "perguntas"],
        "Resposta de formulário": ["formulario -> Formulário", "contato -> Contato", "projeto -> Projeto?", "respostas", "preenchida_por | cliente ou usuário", "enviada_em"],
    }),
    ("Contratos e pagamentos", "#BA7517", {
        "Contrato": ["contato -> Contato", "proposta_origem -> Proposta?!", "titulo", "estado | rascunho, vigente, pausado, finalizado, cancelado", "inicio", "fim", "assinatura_exigida", "assinado_em", "documento_link", "visivel_ao_cliente", "campos_extra"],
        "Previsão de entregáveis": ["item_comercial -> Item comercial | o pacote ou a entrega única", "tipo -> Tipo de entregável? | opcional", "descricao", "quantidade", "por_periodo | mensal, semanal… ou vazio = entrega única", "prazo | para entrega única", "preferencia_saldo | só pré-preenche o fechamento"],
        "Medição": ["item_comercial -> Item comercial", "tipo | periodo ou entrega", "periodo | tipo período", "quando | data ou apos_entrega", "data_prevista", "situacao | aberta, fechada", "resultado | previsto × entregue × extras, por tipo", "fechada_em", "fechada_por -> Ator?"],
        "Ajuste da medição": ["medicao -> Medição", "tipo -> Tipo de entregável?", "quantidade | + ou −", "decisao | passa, perde, compensa, cobra, outra", "justificativa", "periodo_destino | se passa adiante"],
        "Entregável do pacote": ["entregavel -> Entregável", "item_comercial -> Item comercial | pacote ou entrega única", "periodo | do pacote", "relacao_pacote | do_pacote ou extra", "motivo_extra | lista aberta ou Outro", "ajuste_origem -> Ajuste da medição? | saldo passado adiante"],
        "Modelo de estrutura de pastas": ["nome", "arvore", "quando_criar"],
    }),
    ("Projetos e entregáveis", "#378ADD", {
        "Projeto": ["contato -> Contato", "servico -> Serviço?", "nome", "descricao", "estado | planejado, em_andamento, pausado, finalizado", "inicio_previsto", "fim_previsto"],
        "Link": ["contato -> Contato? | ou projeto", "projeto -> Projeto? | ou contato", "tipo | pasta, design, documento, outro", "titulo", "descricao", "endereco", "id_externo | no serviço de arquivos", "principal", "registro_origem | o molde que criou (L-14)"],
        "Nota": ["contato -> Contato? | um dos quatro", "projeto -> Projeto?", "modelo_processo -> Modelo de Processo?", "processo -> Processo aplicado?", "tipo | anotacao ou aprendizado", "texto", "registro_origem | de onde veio, por exemplo uma reunião (L-14)"],
        "Entregável": ["dono -> Contato | cliente ou empresa", "projeto -> Projeto?", "area -> Área interna? | se interno", "marca -> Marca?", "servico -> Serviço?", "tipo -> Tipo de entregável? | opcional", "titulo", "descricao",
                       "situacao | previsto, em_producao, pronto, entregue, cancelado", "data_prevista | vazia + pronto = reserva", "entregue_em", "valido_ate | opcional",
                       "ocorrencia -> Ocorrência? | criado por uma rotina",
                       "processo -> Processo aplicado? | o que o produz", "tarefa -> Tarefa? | saída de", "ponto -> Ponto de ancoragem? | onde é aprovado", "endereco", "visivel_ao_cliente"],
        "Tipo de entregável": ["nome | imagem, carrossel, vídeo, logo, site…", "descricao", "servico_padrao -> Serviço?", "ativo"],
    }),
    ("Biblioteca: os moldes", "#993556", {
        "Serviço": ["nome", "descricao", "modelo_processo -> Modelo de Processo?", "ativo"],
        "Modelo de Tarefa": ["nome", "situacao | ativo, arquivado", "versao_atual"],
        "Versão do Modelo de Tarefa": ["modelo -> Modelo de Tarefa", "numero", "objetivo", "entradas", "saidas", "passos", "criterios_qualidade", "duracao_padrao", "modo_padrao | manual", "apta_para_ia", "usa_skills | padrão sim", "efeitos | criar entregáveis, aplicar processo…", "contexto_padrao | novo ou continua (D-051)", "modelo_ia | lista das Configurações (D-051)", "tentativas_ia | padrão 1 (D-054)", "publicada_em", "nota_mudanca"],
        "Modelo de Processo": ["nome", "descricao", "area -> Área interna? | o setor (D-058)", "situacao", "versao_atual"],
        "Versão do Modelo de Processo": ["modelo -> Modelo de Processo", "numero", "parametros", "sequencia | tarefas, ligações, pontos e testes (D-042)", "dono_padrao | empresa ou vazio", "area_padrao -> Área interna?", "agendamento_padrao", "processos_ligados | modelo, tipo, folga, parâmetros (D-049)", "publicada_em", "nota_mudanca"],
        "Skill": ["nome", "descricao", "caminho_repositorio", "conteudo_publicado", "versao_commit"],
        "Ferramenta": ["nome", "tipo | design, texto, imagem, vídeo…", "link", "conector"],
        "Fonte de dados": ["chave | contato, marca, projeto, entregável…", "descricao", "caminhos"],
        "Área interna": ["nome | o setor, que a empresa cria e renomeia (D-058)", "ativa"],
        "Gatilho por evento": ["tipo_evento | pagamento confirmado…", "filtro", "modelo_processo -> Modelo de Processo", "preenchimento | dono, projeto, âncora", "ativo"],
    }),
    ("Execução: os processos em uso", "#0F6E56", {
        "Processo aplicado": ["versao_modelo -> Versão do Modelo de Processo", "snapshot", "dono -> Contato | cliente ou empresa", "projeto -> Projeto? | opcional", "area -> Área interna? | obrigatória se interno", "parametros", "estado | planejado, em_andamento, concluido, dispensado", "motivo_dispensa | só o usuário dispensa", "agendamento | âncora, origem, direção, prazo", "inicio", "prazo_final", "prioridade", "data_meta | backlog", "de_onde_veio | manual, rotina, gatilho, ligação…", "gatilho -> Gatilho por evento?", "evento_origem -> Evento do sistema? | o evento que disparou", "tarefa_origem -> Tarefa? | efeito de tarefa", "ligacao_origem -> Ligação entre processos? | a ligação que o criou (D-049)", "registro_origem | ex.: o entregável", "nivel | camada rasa: 0 = trabalho (D-048)"],
        "Ajuste": ["processo -> Processo aplicado", "operacao | … alterar_testes", "alvo", "valor", "justificativa", "por_onde | editor, texto, json, sugestão"],
        "Tarefa": ["processo -> Processo aplicado? | ou avulsa", "dono -> Contato? | se avulsa", "projeto -> Projeto?", "registro_origem | de onde veio, por exemplo um follow-up (L-14)", "area -> Área interna? | setor", "versao_modelo -> Versão do Modelo de Tarefa", "apelido, posicao", "estado | bloqueada, pronta, … dispensada", "motivo_dispensa | só o usuário dispensa", "modo | manual ou ia", "prazo", "inicio_previsto", "prioridade", "responsavel -> Ator?", "estimativa", "entradas_resolvidas", "saidas", "entrada_faltando", "reservada_por -> Ator?", "reservada_ate", "usa_skills", "contexto | novo ou continua, e as tarefas incluídas (D-051)", "modelo_ia", "tentativas_ia | padrão 1 (D-054)", "tentativas_ia_usadas", "motivo_falha", "motivo_reabertura | teste do ponto"],
        "Ponto de ancoragem": ["processo -> Processo aplicado", "nome | copiado do molde", "apelido, posicao", "estado | inativo, aguardando, aprovado… parado", "foco | tarefas críticas", "prazo_validacao", "tentativas | só reprovações", "motivo_reprovacao", "acompanhamento_testes | por hook", "preparo | contexto, opções e recomendação (D-053)", "preparado_em", "liberado_por -> Ator? | você ou o sistema", "liberado_em"],
        "Item de validação": ["ponto -> Ponto de ancoragem", "texto", "origem | usuario ou cliente", "cumprido", "decidido_por -> Ator?", "decidido_em", "comentario"],
        "Execução": ["tarefa -> Tarefa", "ator -> Ator", "sessao -> Sessão do agente?", "inicio", "fim", "resultado | entregue, falhou, interrompida", "entradas_usadas", "saidas", "ferramenta | da lista de ferramentas de IA (D-051, D-058)", "modelo | o modelo de IA usado (D-051)", "consumo | o que a ferramenta informar (D-051)", "ferramenta_e_prompt", "motivo_falha"],
        "Resultado de teste": ["ponto -> Ponto de ancoragem", "hook | nome", "tentativa", "passou | sim ou não", "motivo", "tarefas_devolvidas", "rodou_em"],
        "Sessão do agente": ["ator -> Ator", "ferramenta | da lista de ferramentas de IA (D-058)", "acionada_por | aviso, mensagem, botão, rotina", "inicio", "fim", "tarefas_feitas", "motivo_parada"],
        "Ligação entre processos": ["processo_anterior -> Processo aplicado | o processo A", "processo_seguinte -> Processo aplicado | o processo B", "tipo | término→início, início→início, término→término, início→término", "folga_dias | pode ser negativa; padrão 0", "origem | modelo, ajuste, sugestão", "cumprida_em"],
    }),
    ("Agenda", "#639922", {
        "Rotina": ["modelo_processo -> Modelo de Processo? | ou tarefa", "modelo_tarefa -> Modelo de Tarefa? | ou processo", "dono -> Contato", "projeto -> Projeto?", "area -> Área interna? | setor", "parametros", "recorrencia | diária, semanal, mensal", "inicio", "fim", "ativa"],
        "Ocorrência": ["rotina -> Rotina", "periodo | único por rotina", "processo -> Processo aplicado?! | ou tarefa", "tarefa -> Tarefa?! | ou processo"],
        "Compromisso": ["titulo", "descricao", "inicio", "fim", "dia_inteiro", "fuso", "recorrencia", "lembretes", "participantes", "local_ou_link", "contato -> Contato?", "projeto -> Projeto?", "processo -> Processo aplicado?", "tarefa -> Tarefa?", "registro_origem | de onde veio (L-14)", "id_externo | na agenda ligada"],
    }),
    ("Social media", "#D4537E", {
        "Tipo de conteúdo": ["marca -> Marca", "nome", "descricao"],
        "Pilar": ["marca -> Marca", "nome", "descricao", "proporcao_alvo"],
        "Regra de alternância": ["marca -> Marca", "tipo_regra", "parametros", "ativa"],
        "Publicação": ["entregavel -> Entregável! | o complemento de rede social", "rede | Instagram no MVP", "perfil", "tipo_conteudo -> Tipo de conteúdo?", "pilar -> Pilar?", "legenda", "descricao_visual", "link_publicacao", "metricas | opcionais", "metricas_em"],
    }),
    ("Reuniões", "#888780", {
        "Reunião": ["momento", "assunto", "estado | aberta, encerrada", "briefing_usado", "ata", "sugestao -> Sugestão?!", "compromisso -> Compromisso?!"],
        "Decisão": ["texto", "estado | proposta, validada, substituida", "reuniao -> Reunião?", "substituida_por -> Decisão?!", "contato -> Contato?", "projeto -> Projeto?", "modelo_processo -> Modelo de Processo?"],
        "Pergunta em aberto": ["texto", "estado | aberta, respondida, descartada", "reuniao -> Reunião?", "resposta", "respondida_em"],
    }),
    ("Área do cliente: só a preparação", "#5F5E5A", {
        "Comentário": ["entregavel -> Entregável", "autor -> Ator | inclusive o cliente", "texto", "pede_revisao", "resolvido_em"],
    }),
]

# Relacionamentos de muitos para muitos (guardados em listas dentro das versões ou em tabela de ligação, a decidir na etapa 2)
MUITOS_PARA_MUITOS = [
    ("Versão do Modelo de Processo", "Modelo de Tarefa", "sequência de"),
    ("Versão do Modelo de Tarefa", "Skill", "usa"),
    ("Versão do Modelo de Tarefa", "Ferramenta", "passos usam"),
    ("Versão do Modelo de Processo", "Fonte de dados", "referencia"),
    ("Definição de campo personalizado", "Contato", "estende (e proposta, contrato…)"),
    ("Evento do sistema", "Gatilho por evento", "é ouvido por"),
    ("Medição", "Entregável", "espera a entrega de"),
]


def parse():
    import re
    ents, rels = {}, []
    for bloco, cor, coisas in BLOCOS:
        for nome, campos in coisas.items():
            fs = []
            for c in campos:
                m = re.match(r"^(.*?)(?:\s*->\s*(.+?)([?!]*))?(?:\s*\|\s*(.*))?$", c)
                campo, alvo, flags, dica = m.group(1).strip(), m.group(2), m.group(3) or "", m.group(4) or ""
                fs.append({"campo": campo, "alvo": alvo.strip() if alvo else None, "opcional": "?" in flags,
                           "unico": "!" in flags, "dica": dica.strip()})
                if alvo:
                    rels.append({"de": nome, "campo": campo, "para": alvo.strip(), "opcional": "?" in flags, "unico": "!" in flags})
            ents[nome] = {"bloco": bloco, "cor": cor, "campos": fs}
    for a, b, rot in MUITOS_PARA_MUITOS:
        rels.append({"de": a, "campo": None, "para": b, "nn": True, "rotulo": rot})
    bad = [r for r in rels if r["para"] not in ents or r["de"] not in ents]
    if bad:
        raise SystemExit(f"relacionamentos para coisas inexistentes: {bad}")
    return ents, rels
