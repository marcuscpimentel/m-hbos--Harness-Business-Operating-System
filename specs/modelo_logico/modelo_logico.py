"""Fonte única do MODELO LÓGICO do mHBOS (fase 1, etapa 2).

Tudo o que está em MODELO_LOGICO.md, no esquema de teste e na página do modelo lógico sai daqui,
pelo gerar_modelo_logico.py. Não editar os arquivos gerados à mão.

O modelo lógico é independente de banco (D-036). Ele diz QUE dado existe, de que tipo lógico, se é
obrigatório, quais regras valem e quais consultas precisam de índice. COMO isso vira SQL no D1
(Drizzle, migrações) é a etapa 3 (modelo físico).

Formato de cada coluna (uma string):
    "nome: tipo[?] [= padrão] [<- campo_conceitual] | descrição"
      tipo        um dos TIPOS abaixo; ref(tabela) aponta para outra tabela; enum(a, b) ou enum(NomeDaLista)
      ?           opcional (pode ficar vazio). Sem "?", é obrigatório
      = padrão    valor padrão
      <- campo    o campo do modelo conceitual de onde a coluna vem, quando o nome mudou
                  (vários campos: "<- a, b"; um campo virou várias colunas: repetir "<- campo" em cada uma)
"""

# ---------------------------------------------------------------------------------------------
# Tipos lógicos: nome -> (o que é, como fica no D1/SQLite, como ficaria num Postgres)
# ---------------------------------------------------------------------------------------------
TIPOS = {
    "id": ("Identificador UUIDv7, gerado pela aplicação (36 caracteres)", "TEXT", "uuid"),
    "ref": ("Aponta para o id de outra tabela (chave estrangeira)", "TEXT", "uuid"),
    "texto": ("Texto curto, de uma linha (até 300 caracteres)", "TEXT", "varchar(300)"),
    "texto_longo": ("Texto sem limite prático; pode ter Markdown", "TEXT", "text"),
    "inteiro": ("Número inteiro", "INTEGER", "integer"),
    "decimal": ("Número com casas decimais (quantidades fracionadas)", "REAL", "numeric(12,3)"),
    "dinheiro": ("Valor em reais, guardado em centavos inteiros (R$ 2.200,00 = 220000)", "INTEGER", "bigint"),
    "percentual": ("Inteiro de 0 a 100", "INTEGER", "smallint"),
    "booleano": ("Sim ou não", "INTEGER 0/1", "boolean"),
    "data": ("Dia do calendário, no fuso da empresa: AAAA-MM-DD", "TEXT", "date"),
    "data_hora": ("Instante em UTC, ISO 8601 com Z: AAAA-MM-DDThh:mm:ss.sssZ; mostrado no fuso da empresa", "TEXT", "timestamptz"),
    "periodo": ("Período de rotina ou de pacote: AAAA-MM (mês), AAAA-Www (semana ISO) ou AAAA-MM-DD (dia)", "TEXT", "varchar(10)"),
    "enum": ("Lista fechada, definida no código (estados, tipos). Mudar a lista exige versão nova do sistema", "TEXT + CHECK", "text + CHECK"),
    "lista": ("Valor de uma lista aberta das Configurações (você edita). Validado pela aplicação", "TEXT", "text"),
    "catalogo": ("Lista que cresce com o código (tipos de aviso, indicadores): o contrato confere, o banco não. Um valor novo não muda o banco (D-058)", "TEXT", "text"),
    "json": ("Documento JSON com esquema nomeado, validado pela aplicação (fase 2, contratos)", "TEXT (JSON)", "jsonb"),
    "url": ("Endereço web (link de uma pasta, de um arquivo, de um site…)", "TEXT", "text"),
    "hash": ("Resumo SHA-256 de um segredo, em hexadecimal. O segredo nunca é guardado", "TEXT", "char(64)"),
    "entidade": ("Nome de uma tabela deste modelo (para registros que apontam para qualquer tabela)", "TEXT", "text"),
}

# Tipos de tabela: quais colunas padrão cada uma recebe
TIPOS_TABELA = {
    "registro": ("Registro comum: pode ser alterado e excluído (exclusão lógica)",
                 ["id: id | Identificador (UUIDv7)",
                  "criado_em: data_hora | Quando foi criado",
                  "criado_por_id: ref(ator) | Quem criou",
                  "alterado_em: data_hora? | Última alteração",
                  "alterado_por_id: ref(ator)? | Quem alterou por último",
                  "excluido_em: data_hora? | Exclusão lógica: preenchido, o registro some das telas e das consultas",
                  "versao_registro: inteiro = 1 | Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"]),
    "inclusao": ("Só de inclusão: nunca é alterado nem excluído (versões, ajustes, aberturas, resultados, eventos)",
                 ["id: id | Identificador (UUIDv7)",
                  "criado_em: data_hora | Quando foi criado",
                  "criado_por_id: ref(ator) | Quem criou"]),
    "historico": ("O próprio histórico: só de inclusão, com o momento e o ator nas colunas dele", ["id: id | Identificador (UUIDv7)"]),
    "ligacao": ("Ligação de muitos para muitos: só as duas pontas (e a ordem, quando houver). As mudanças ficam no histórico do registro dono", []),
}

# ---------------------------------------------------------------------------------------------
# Listas fechadas com nome (usadas por mais de uma coluna) e listas abertas das Configurações
# ---------------------------------------------------------------------------------------------
ENUMS = {
    "Periodicidade": ("semanal, quinzenal, mensal, bimestral, trimestral, semestral, anual", "Período de um pacote ou de uma recorrência"),
    "DecisaoAjuste": ("passa, perde, compensa, cobra, outra", "O que fazer com uma diferença no fechamento da medição (D-038)"),
    "TipoEvento": ("tarefa_pronta, ponto_aguardando_validacao, ponto_aprovado, proposta_aceita, pagamento_confirmado, "
                   "entregavel_ganhou_data, contrato_perto_do_fim, medicao_pronta_para_fechar, testes_esgotados, "
                   "processo_iniciado, processo_concluido, tarefa_falhou, registro_criado, registro_alterado",
                   "Catálogo de eventos do sistema. Cresce com o código, sem mudar o banco (D-058). Os cinco últimos entraram em 20/12/2026 (D-049, D-054)"),
    "TipoLigacao": ("termino_inicio, inicio_inicio, termino_termino, inicio_termino",
                    "Tipo de ligação entre dois processos, como no MS Project: B começa (ou termina) quando A termina (ou começa) (D-049)"),
    "OrigemAcao": ("ui, mcp, cron, evento, reuniao, canal, portal", "Por onde a mudança entrou (§11)"),
    "Indicador": ("leads_novos, propostas_enviadas, negociacoes_ganhas, negociacoes_perdidas, valor_ganho_centavos, "
                  "recebido_centavos, em_atraso_centavos, entregues, entregues_no_prazo, extras, "
                  "tarefas_concluidas_voce, tarefas_concluidas_agente, falhas_agente",
                  "Catálogo do fechamento mensal (D-046). Cada indicador é uma conta registrada no código; um indicador novo não muda o banco (D-058). A definição de cada um está em prototipo_validacao/indicadores.py"),
    "RecorteIndicador": ("total, funil, servico, contato", "Por onde um indicador é separado. Cresce com o código, sem mudar o banco (D-058)"),
}
LISTAS = {
    "etiquetas": "Etiquetas de contato (por exemplo, parceiro) — R-77",
    "motivos_extra": "Motivos de um entregável extra, mais \"Outro\" com texto livre — D-038",
    "redes": "Redes sociais das publicações (Instagram no MVP) — D-030",
    "origens_lead": "De onde veio o lead (indicação, Instagram…) — D-031",
    "modelos_ia": "Os modelos de IA que uma tarefa pode pedir (mudam com o tempo) — D-051",
    "ferramentas_ia": "As ferramentas de IA que podem ser o agente (Claude Code, Codex…), cada uma com o seu conector; a escolhida é a ferramenta preferida — D-057, D-058",
    "canais_aviso": "Os canais que recebem os avisos (Telegram, e-mail, WhatsApp, outro sistema por API), cada um ligado ou desligado — D-058",
}

# Esquemas JSON: o conteúdo é definido na fase 2 (contratos); aqui fica o que cada um guarda
JSONS = {
    "Registro": "O registro inteiro, coluna por coluna (antes e depois no histórico)",
    "Diferenca": "Só as colunas que mudaram: {coluna: [antes, depois]}",
    "CanaisAviso": "Os canais de aviso de uma regra, da lista canais_aviso; vazio = todos os ligados (D-058)",
    "DadosEvento": "O mínimo para quem ouve o evento (ids e datas), sem dados pessoais",
    "EscopoCredencial": "O que a credencial pode fazer (ferramentas, cliente, proposta)",
    "ValorConfiguracao": "O valor de uma configuração, no tipo declarado por ela",
    "OpcoesCampo": "As opções de um campo personalizado do tipo lista",
    "CamposExtra": "Os valores dos campos personalizados: {chave: valor}",
    "OperacaoSugerida": "Uma operação do catálogo da API e do MCP, com os dados: {op, dados}. É a entrada por JSON (P14)",
    "ParametrosLembrete": "Antecedência, horário, dias e a que tipo de registro a regra se aplica",
    "CondicoesComerciais": "Itens e parcelas que o modelo de condições preenche",
    "ConteudoPagina": "Os blocos de uma página da Área do cliente",
    "PerguntasFormulario": "As perguntas: chave, texto, tipo e se é obrigatória",
    "RespostasFormulario": "As respostas: {chave: valor}",
    "ResultadoMedicao": "Previsto × entregue × extras, por tipo de entregável",
    "ArvorePastas": "A árvore de pastas, com marcadores como {cliente} e {projeto}",
    "EntradasTarefa": "As entradas da tarefa: chave, tipo de valor, obrigatória e, se faltar, o que a produz (MODELO_PROCESSOS §1)",
    "SaidasTarefa": "As saídas da tarefa: chave e tipo de valor",
    "PassosTarefa": "Os passos: ferramenta, instruções para pessoa e para IA, o que produz",
    "Criterios": "Os critérios de qualidade, em texto",
    "EfeitosTarefa": "Operações do catálogo que a tarefa faz ao concluir (ou depois do ponto): criar a proposta, aplicar processo… (D-024)",
    "ParametrosProcesso": "Os parâmetros do processo: chave, tipo, obrigatório",
    "SequenciaProcesso": "Tarefas (com ligações, contexto, modelo de IA e tentativas), pontos de ancoragem e testes dos pontos (MODELO_PROCESSOS §2 e §3b)",
    "AgendamentoPadrao": "Âncora, origem da âncora, direção e tipo de prazo padrão (D-033)",
    "CaminhosFonte": "Os caminhos que uma fonte de dados sabe resolver",
    "FiltroGatilho": "Condições sobre os dados do evento",
    "PreenchimentoGatilho": "Como preencher dono, projeto, parâmetros e âncora do processo aplicado",
    "SnapshotProcesso": "A cópia congelada da sequência da versão, no momento da aplicação",
    "ValoresParametros": "Os valores dos parâmetros: {chave: valor}",
    "ValorAjuste": "O novo valor que o ajuste aplica (prazo, modo, testes, contexto, modelo de IA, tentativas, ligação…)",
    "ValoresEntradas": "As entradas já resolvidas: {chave: valor}",
    "ValoresSaidas": "As saídas produzidas: {chave: valor}",
    "EntradaFaltando": "A entrada que falta e o processo ou cadastro que a produz (D-018)",
    "ListaApelidos": "Lista de apelidos de tarefas do processo (t1, t2…)",
    "AcompanhamentoTestes": "Por hook: tentativas usadas, se passou, última falha (D-042)",
    "FerramentaPrompt": "A ferramenta do passo e o prompt usados na execução. A ferramenta de IA e o modelo ficam em colunas próprias (D-051)",
    "ProcessosLigados": "Os processos que nascem ligados a este: o Modelo de Processo, o tipo de ligação, a folga em dias e os parâmetros (D-049)",
    "ContextoTarefa": "O contexto efetivo da tarefa: novo ou continua, e as tarefas anteriores incluídas (D-051)",
    "PreparoPonto": "O preparo do ponto pelo agente: resumo, opções (rótulo e efeito), recomendação e motivo (D-053)",
    "ConsumoExecucao": "O consumo que a ferramenta informou: tokens de entrada e de saída, ou a unidade dela. Opcional; nenhuma regra depende dele (D-051)",
    "RegraRecorrencia": "A regra da rotina: frequência, dias, até quando (D-017)",
    "Lembretes": "Antecedências dos lembretes do compromisso",
    "Participantes": "Nomes e e-mails dos participantes",
    "ParametrosAlternancia": "Os parâmetros da regra de alternância",
    "MetricasPublicacao": "As métricas configuradas (curtidas, comentários, salvos…)",
    "Briefing": "O briefing usado na reunião, como foi mostrado",
}


# ---------------------------------------------------------------------------------------------
# Tabelas
# ---------------------------------------------------------------------------------------------
def T(nome, conceitual, bloco, descricao, colunas, tipo="registro", regras=(), unicos=(), indices=(),
      compoe=None, mapa=None, origem_conceitual=None, regras_nucleo=()):
    """nome: nome da tabela · conceitual: a coisa do MODELO_CONCEITUAL.md (None se a tabela é nova)
    regras: (nome, condição) que todo registro cumpre (CHECK)
    unicos: (colunas, condição extra ou None, motivo). A exclusão lógica entra sozinha: único entre os não excluídos
    indices: (colunas, para quê) ou (colunas, para quê, condição): com condição, o índice é parcial (só as linhas que a cumprem)
    compoe: tabela(s) dona(s): excluir o dono exclui estes juntos (cascata lógica, feita pelo núcleo)
    mapa: {campo_conceitual: coluna_padrao} quando o campo virou uma coluna padrão (ex.: momento -> criado_em)
    origem_conceitual: (coisa, campo) quando a tabela inteira realiza um campo do conceitual (ex.: etiquetas)
    regras_nucleo: regras que dependem de outras tabelas e por isso ficam no núcleo (fase 3)"""
    return dict(nome=nome, conceitual=conceitual, bloco=bloco, descricao=descricao, colunas=list(colunas), tipo=tipo,
                regras=list(regras), unicos=list(unicos), indices=list(indices), compoe=compoe, mapa=mapa or {},
                origem_conceitual=origem_conceitual, regras_nucleo=list(regras_nucleo))


TABELAS = [
    # ============================== Fundação ==============================
    T("ator", "Ator", "Fundação", "Quem faz alguma coisa no sistema: você, o agente, o próprio sistema ou um cliente na Área do cliente.", [
        "tipo: enum(pessoa, agente, sistema, cliente_externo) | Que tipo de ator é; agente = o agente de IA, Claude Code ou Codex (até a 1.65, claude; Q-091)",
        "nome: texto | Nome exibido",
        "email: texto? | E-mail (pessoa e cliente externo)",
        "contato_id: ref(contato)? | Só no cliente externo: o cliente que ele representa",
        "ativo: booleano = true | Desativado, não acessa mais nada",
    ], regras=[("cliente externo aponta para o cliente, e só ele", "(tipo = 'cliente_externo') = (contato_id IS NOT NULL)")],
       unicos=[(["contato_id"], "contato_id IS NOT NULL", "um acesso por cliente (D-034)"),
               (["email"], "email IS NOT NULL", "o e-mail identifica a pessoa")]),

    T("credencial_acesso", "Credencial de acesso", "Fundação", "Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta.", [
        "ator_id: ref(ator)? | Dono da credencial; vazio no link de proposta de um lead (A-3)",
        "tipo: enum(token_mcp, token_canal, login_cliente, link_proposta) | Para que serve",
        "segredo_hash: hash | Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez",
        "escopo: json(EscopoCredencial)? | O que a credencial pode fazer",
        "alvo_entidade: entidade? <- alvo | No link de proposta: que tipo de registro ele abre",
        "alvo_id: id? <- alvo | No link de proposta: qual registro ele abre",
        "validade: data_hora? | Depois disso, não vale mais",
        "revogada_em: data_hora? | Revogada à mão",
        "ultimo_uso_em: data_hora? <- ultimo_uso | Último uso",
    ], regras=[("link de proposta aponta para a proposta", "tipo <> 'link_proposta' OR (alvo_entidade IS NOT NULL AND alvo_id IS NOT NULL)"),
               ("os outros tipos têm dono", "tipo = 'link_proposta' OR ator_id IS NOT NULL")],
       unicos=[(["segredo_hash"], None, "um segredo identifica uma credencial")]),

    T("evento_historico", "Evento de histórico", "Fundação",
      "O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote.", [
        "momento: data_hora | Quando a mudança aconteceu",
        "ator_id: ref(ator) | Quem fez",
        "origem: enum(OrigemAcao) | Por onde entrou",
        "entidade: entidade <- coisa | Em que tabela",
        "entidade_id: id <- coisa_id | Em que registro",
        "acao: enum(criar, alterar, excluir) | O que aconteceu",
        "antes: json(Registro)? | O registro antes (vazio na criação)",
        "depois: json(Registro)? | O registro depois (vazio na exclusão)",
        "diferenca: json(Diferenca)? | Só o que mudou",
        "sugestao_id: ref(sugestao)? | A sugestão que originou a mudança (numa reunião, a da ata; até a 1.72 havia também a reunião)",
        "execucao_id: ref(execucao)? | A execução de tarefa que a fez",
        "correlacao: texto? | Agrupa os eventos de uma mesma operação (um lote)",
    ], tipo="historico",
       indices=[(["entidade", "entidade_id", "momento"], "linha do tempo de um registro (P11, P14)"),
                (["momento"], "o que mudou desde… (P12, briefing)"),
                (["correlacao"], "todos os eventos de uma operação")]),

    T("evento_sistema", "Evento do sistema", "Fundação",
      "Um fato de negócio que outras partes precisam ouvir (o agente, gatilhos, lembretes). Numerados em ordem: o canal lê \"a partir do nº X\".", [
        "ordem: inteiro | Número crescente, sem buracos: o cursor de quem lê",
        "tipo: catalogo(TipoEvento) | Que fato aconteceu",
        "entidade: entidade <- coisa | Em que tabela",
        "entidade_id: id <- coisa_id | Em que registro",
        "dados: json(DadosEvento)? | O mínimo para quem ouve",
    ], tipo="inclusao", mapa={"momento": "criado_em"},
       unicos=[(["ordem"], None, "o cursor do canal (P16)")],
       indices=[(["tipo", "ordem"], "gatilhos e lembretes que ouvem um tipo")]),

    T("configuracao", "Configuração", "Fundação", "Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025).", [
        "grupo: texto | Grupo da tela de Configurações",
        "chave: texto | Identificador da opção",
        "valor: json(ValorConfiguracao) | Valor atual",
        "valor_padrao: json(ValorConfiguracao) | Valor de fábrica",
        "descricao: texto_longo? | Para que serve",
    ], unicos=[(["grupo", "chave"], None, "uma opção por chave")]),

    T("definicao_campo_personalizado", "Definição de campo personalizado", "Fundação", "Um campo extra criado por você, sem mudar o banco (BM-05).", [
        "aplica_a: enum(contato, proposta, contrato) | Em que cadastro o campo aparece",
        "chave: texto | Nome interno do campo",
        "rotulo: texto | Nome exibido",
        "tipo_valor: enum(texto, texto_longo, numero, dinheiro, data, booleano, lista, link) | Tipo do valor",
        "opcoes: json(OpcoesCampo)? | Só no tipo lista",
        "ordem: inteiro = 0 | Posição no formulário",
        "obrigatorio: booleano = false | Exige preenchimento",
    ], regras=[("lista tem opções", "tipo_valor <> 'lista' OR opcoes IS NOT NULL")],
       unicos=[(["aplica_a", "chave"], None, "uma chave por cadastro")]),

    T("sugestao", "Sugestão", "Fundação",
      "Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do agente, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14).", [
        "autor_id: ref(ator) | Quem preparou",
        "origem: enum(agente, reuniao, usuario) | De onde veio (até a 1.72, claude)",
        "titulo: texto | Resumo",
        "estado: enum(pendente, aprovado, parcialmente_aprovado, rejeitado) = pendente | Situação (§6)",
        "decidida_em: data_hora? | Quando você decidiu",
    ], regras=[("decidida tem data", "estado = 'pendente' OR decidida_em IS NOT NULL")],
       indices=[(["estado", "criado_em"], "sugestões pendentes (P17, briefing)")]),

    T("item_sugestao", "Item da sugestão", "Fundação", "Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.", [
        "sugestao_id: ref(sugestao) | A sugestão",
        "ordem: inteiro | Posição",
        "operacao: json(OperacaoSugerida) | A operação e os dados",
        "estado: enum(pendente, aprovado, editado, rejeitado, aplicado) = pendente | Situação do item",
        "registro_resultante_entidade: entidade? <- registro_resultante | Depois de aplicado: em que tabela",
        "registro_resultante_id: id? <- registro_resultante | Depois de aplicado: qual registro",
        "decidido_em: data_hora? | Quando você decidiu",
    ], compoe="sugestao", regras=[("aplicado diz o registro", "estado <> 'aplicado' OR registro_resultante_id IS NOT NULL")],
       unicos=[(["sugestao_id", "ordem"], None, "ordem dentro da sugestão")],
       indices=[(["estado", "sugestao_id"], "itens que esperam você (P17)")]),

    T("regra_lembrete", "Regra de lembrete", "Fundação", "Uma regra fixa de aviso, avaliada pelo Cron (§10).", [
        "nome: texto | Nome exibido",
        "tipo: enum(antes_do_prazo, antes_do_compromisso, horario_fixo, atraso, prazo_em_risco, evento, sem_atividade, pontos_em_aberto) | Como dispara. Lista semanal = horário fixo com dia; ponto aguardando = evento; follow-up = dias sem atividade; pontos em aberto = todos, nos horários da varredura, os vencidos primeiro (D-053)",
        "parametros: json(ParametrosLembrete) | Antecedência, horário, a que se aplica",
        "canais: json(CanaisAviso)? | Só estes canais; vazio = todos os canais ligados (D-058)",
        "ativa: booleano = true | Desligada, não avisa",
    ]),

    T("notificacao", "Notificação", "Fundação", "Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.", [
        "regra_id: ref(regra_lembrete) | A regra que gerou",
        "entidade: entidade? <- coisa | Sobre que tabela; vazio em avisos gerais, como a agenda do dia",
        "entidade_id: id? <- coisa_id | Sobre que registro",
        "canal: lista(canais_aviso) | Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia (D-058)",
        "chave_unica: texto | Regra + registro + ocasião + canal: não repete",
        "resumo: texto | O texto do aviso",
        "enviada_em: data_hora? | Quando saiu",
        "situacao_envio: enum(pendente, enviada, falhou) = pendente | Resultado do envio",
    ], regras=[("enviada tem data", "situacao_envio <> 'enviada' OR enviada_em IS NOT NULL")],
       unicos=[(["chave_unica"], None, "não repetir aviso")]),

    T("indicador_mensal", "Indicador do mês", "Fundação",
      "Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, "
      "uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês.", [
        "periodo: periodo | O mês (AAAA-MM)",
        "indicador: catalogo(Indicador) | Qual número. Os de dinheiro terminam em _centavos",
        "recorte: catalogo(RecorteIndicador) = total | O número do mês inteiro, ou de um funil, de um serviço ou de um cliente",
        "recorte_id: id? | O funil, o serviço ou o cliente; vazio no total",
        "rotulo: texto? | Nome do recorte no dia do fechamento (ex.: Clínica Y), para a tabela se ler sozinha, inclusive numa ferramenta externa",
        "valor: inteiro | Quantidade, ou centavos nos indicadores de dinheiro",
    ], regras=[("total não tem recorte", "(recorte = 'total') = (recorte_id IS NULL)")],
       unicos=[(["periodo", "indicador"], "recorte = 'total'", "um total por indicador e mês"),
               (["periodo", "indicador", "recorte", "recorte_id"], "recorte <> 'total'", "um número por recorte, indicador e mês")],
       indices=[(["indicador", "periodo"], "a série de um indicador nos meses fechados (P04, D-046)")],
       regras_nucleo=["O fechamento roda na data configurada (padrão: dia 1º), para o mês anterior, num lote só, com o histórico; se o mês já tem números, não faz nada.",
                      "Refazer um mês (ação sua, para um registro feito com atraso): os números antigos são excluídos (exclusão lógica, ficam no histórico) e os novos gravados no mesmo lote.",
                      "Só os indicadores ligados nas Configurações são calculados."]),

    # ============================== Contatos e marcas ==============================
    T("contato", "Contato", "Contatos e marcas",
      "O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só).", [
        "tipo: enum(interno, externo) = externo | Interno é a empresa",
        "situacao: enum(lead, cliente, ex_cliente)? | Vazia no contato interno (A-11)",
        "nome_pessoa: texto? | Nome da pessoa",
        "empresa: texto? | Nome da empresa",
        "instagram: texto? | Perfil",
        "telefone: texto? | Telefone",
        "email: texto? | E-mail",
        "origem_lead: lista(origens_lead)? | De onde veio",
        "observacoes: texto_longo? | Observações",
        "ficha: texto_longo? | Ficha do cliente em texto (P-5): fonte de dados dos processos",
        "campos_extra: json(CamposExtra) = {} | Campos personalizados",
    ], regras=[("só o externo tem situação", "(tipo = 'interno') = (situacao IS NULL)"),
               ("um identificador qualquer (D-031)", "COALESCE(nome_pessoa, empresa, instagram, telefone, email) IS NOT NULL")],
       unicos=[(["tipo"], "tipo = 'interno'", "existe uma única empresa (R06)")],
       indices=[(["situacao"], "listas de leads e clientes"), (["tipo", "criado_em"], "contatos novos no mês (indicadores, D-046)")],
       regras_nucleo=["Vira ex-cliente quando o último contrato ativo é finalizado (D-043)."]),

    T("contato_etiqueta", None, "Contatos e marcas", "As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta.", [
        "contato_id: ref(contato) | O contato",
        "etiqueta: lista(etiquetas) | A etiqueta",
    ], tipo="ligacao", compoe="contato", origem_conceitual=("Contato", "etiquetas"),
       unicos=[(["contato_id", "etiqueta"], None, "chave da ligação")],
       indices=[(["etiqueta"], "todos os parceiros, por exemplo")]),

    T("marca", "Marca", "Contatos e marcas", "A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua.", [
        "contato_id: ref(contato) | De quem é",
        "nome: texto | Nome da marca",
        "posicionamento: texto_longo? | Posicionamento",
        "mensagem: texto_longo? | Mensagem principal",
        "tom_de_voz: texto_longo? | Tom de voz: fonte de dados dos processos",
        "identidade_visual_texto: texto_longo? | Identidade visual descrita em texto",
        "identidade_visual_link: url? | Pasta da identidade visual",
        "guia_de_marca_link: url? | Guia de marca",
    ], unicos=[(["contato_id", "nome"], None, "nomes de marca não se repetem no mesmo contato")]),

    # ============================== Comercial ==============================
    T("servico", "Serviço", "Biblioteca: os moldes", "O catálogo do que a empresa faz. A página da proposta de cada serviço fica no modelo de página (D-058).", [
        "nome: texto | Nome",
        "descricao: texto_longo? | Descrição",
        "modelo_processo_id: ref(modelo_processo)? | Processo padrão do serviço",
        "ativo: booleano = true | Fora do catálogo quando desativado",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("funil", "Funil", "Comercial", "Um quadro de negociações (Vendas, Parcerias).", [
        "nome: texto | Nome",
        "ordem: inteiro = 0 | Posição entre os funis",
        "ativo: booleano = true | Desativado, sai da tela",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("etapa_funil", "Etapa do funil", "Comercial", "Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062).", [
        "funil_id: ref(funil) | O funil",
        "nome: texto | Nome da coluna",
        "ordem: inteiro | Posição no quadro",
        "probabilidade: percentual? | Chance de fechar, para previsão",
        "dias_ate_parado: inteiro? | Sem atividade por tantos dias, o cartão fica destacado",
    ], compoe="funil", unicos=[(["funil_id", "nome"], None, "nomes únicos no funil")],
       regras=[("probabilidade de 0 a 100", "probabilidade IS NULL OR probabilidade BETWEEN 0 AND 100")]),

    T("oportunidade", "Oportunidade", "Comercial", "Uma negociação com um contato, num funil.", [
        "contato_id: ref(contato) | Com quem",
        "funil_id: ref(funil) | Em que funil",
        "etapa_id: ref(etapa_funil)? | Em que coluna; só enquanto aberta",
        "titulo: texto | Resumo",
        "valor_estimado: dinheiro? | Valor esperado",
        "situacao: enum(aberta, ganha, perdida) = aberta | Ganha e perdida saem do quadro",
        "motivo_perda: texto_longo? | Por que perdeu",
        "fechada_em: data_hora? | Quando ganhou ou perdeu",
        "ultima_atividade_em: data_hora? <- ultima_atividade | Para destacar cartões parados",
    ], regras=[("aberta está numa etapa; fechada, não", "(situacao = 'aberta') = (etapa_id IS NOT NULL)"),
               ("fechada tem data", "situacao = 'aberta' OR fechada_em IS NOT NULL"),
               ("perdida tem motivo", "situacao <> 'perdida' OR motivo_perda IS NOT NULL")],
       indices=[(["funil_id", "situacao", "etapa_id"], "o quadro do funil (P04)"),
                (["situacao", "fechada_em"], "fechadas num período: taxa de fechamento recente (P04, etapa 3)")],
       regras_nucleo=["A etapa pertence ao mesmo funil da oportunidade."]),

    T("proposta", "Proposta", "Comercial", "O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4).", [
        "oportunidade_id: ref(oportunidade) | A negociação",
        "versao: inteiro = 1 | Número da versão",
        "estado: enum(rascunho, enviada, aceita, recusada, substituida) = rascunho | Situação",
        "nome_exibido: texto? | Como o cliente aparece na página",
        "titulo: texto | Título",
        "subtitulo: texto? | Subtítulo",
        "escopo: texto_longo? | O que está incluso",
        "prazo_entrega: texto? | Prazo, em texto livre",
        "mostrar_valores_por_item: booleano = true | Mostra ou esconde a decomposição",
        "pagina_id: ref(modelo_pagina)? | Modelo da página",
        "condicoes_id: ref(modelo_condicoes_comerciais)? | Condições aplicadas",
        "enviada_em: data_hora? | Quando foi enviada",
        "aceita_em: data_hora? | Quando foi aceita",
        "aceita_como: texto? | Como quem aceitou se identificou",
        "validade: data? | Até quando vale",
        "campos_extra: json(CamposExtra) = {} | Campos personalizados",
    ], regras=[("aceita tem data", "estado <> 'aceita' OR aceita_em IS NOT NULL"),
               ("enviada tem data", "estado = 'rascunho' OR enviada_em IS NOT NULL")],
       unicos=[(["oportunidade_id", "versao"], None, "versões numeradas"),
               (["oportunidade_id"], "estado = 'aceita'", "só uma proposta aceita por oportunidade (R05)")],
       indices=[(["enviada_em"], "propostas enviadas no mês (indicadores, D-046)")],
       regras_nucleo=["Só a última versão enviada pode ser aceita (P-4)."]),

    T("item_comercial", "Item comercial", "Comercial", "Uma linha de valor de uma proposta ou de um contrato.", [
        "proposta_id: ref(proposta)? | Ou da proposta…",
        "contrato_id: ref(contrato)? | …ou do contrato",
        "ordem: inteiro | Posição",
        "servico_id: ref(servico)? | Serviço do catálogo",
        "descricao: texto | O que é",
        "quantidade: decimal = 1 | Quantidade (informativa)",
        "valor: dinheiro | Valor total da linha",
        "periodicidade: enum(Periodicidade)? | Só informativa, por exemplo \"por mês\" (Q-078)",
        "projeto_id: ref(projeto)? | O projeto que este item do contrato originou (A-1; até a 1.72, no projeto)",
        "rotina_id: ref(rotina)? | A rotina que cria os previstos do pacote no período (D-038; até a 1.72, na rotina)",
    ], compoe=["proposta", "contrato"],
       regras=[("exatamente um entre proposta e contrato (A-8)", "(proposta_id IS NULL) <> (contrato_id IS NULL)")],
       indices=[(["proposta_id", "ordem"], "itens da proposta"), (["contrato_id", "ordem"], "itens do contrato")]),

    T("parcela", "Parcela", "Comercial",
      "Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043).", [
        "proposta_id: ref(proposta)? | Ou da proposta…",
        "contrato_id: ref(contrato)? | …ou do contrato",
        "ordem: inteiro | Posição",
        "descricao: texto | Qual parcela (mensalidade de março, entrada…)",
        "valor: dinheiro | Valor",
        "prazo: data? | Vencimento; vazio enquanto espera a medição",
        "paga: booleano = false | Foi paga",
        "paga_em: data? | Quando foi paga",
        "medicao_id: ref(medicao)? | A medição de entrega depois da qual vence",
        "ajuste_origem_id: ref(ajuste_medicao)? | O extra cobrado no fechamento que a originou (Q-079)",
    ], compoe=["proposta", "contrato"],
       regras=[("exatamente um entre proposta e contrato (A-8)", "(proposta_id IS NULL) <> (contrato_id IS NULL)"),
               ("paga tem a data do pagamento", "NOT paga OR paga_em IS NOT NULL"),
               ("medição e ajuste só em parcela de contrato", "contrato_id IS NOT NULL OR (medicao_id IS NULL AND ajuste_origem_id IS NULL)")],
       unicos=[(["ajuste_origem_id"], "ajuste_origem_id IS NOT NULL", "um extra cobrado vira uma parcela")],
       indices=[(["contrato_id", "ordem"], "parcelas do contrato"),
                (["paga", "prazo"], "a receber e vencidas (P23, P24, P26); só as do contrato: as da proposta nunca são cobradas e se acumulam (etapa 3)",
                 "contrato_id IS NOT NULL"),
                (["paga", "paga_em"], "o que foi pago num período (P23, etapa 3)", "contrato_id IS NOT NULL")],
       regras_nucleo=["Ao fechar a medição, o prazo da parcela passa a ser a data do fechamento; você pode mudar (Q-084)."]),

    T("abertura_proposta", "Abertura da proposta", "Comercial", "Cada vez que o cliente abre a proposta (registrada pela Área do cliente).", [
        "proposta_id: ref(proposta) | A proposta",
        "dispositivo: texto? | Celular, computador…",
    ], tipo="inclusao", mapa={"momento": "criado_em"},
       indices=[(["proposta_id", "criado_em"], "aberturas de uma proposta")]),

    T("modelo_condicoes_comerciais", "Modelo de condições comerciais", "Comercial", "Atalho que você aplica para preencher itens e parcelas.", [
        "nome: texto | Nome (\"Social media contínuo\", \"50/50\")",
        "conteudo: json(CondicoesComerciais) | Itens e parcelas",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("modelo_pagina", "Modelo de página", "Comercial", "O padrão das páginas que o cliente vê na Área do cliente.", [
        "tipo: enum(envelope, proposta, onboarding) | Que página",
        "servico_id: ref(servico)? | Variação por serviço; vazio = geral",
        "nome: texto | Nome",
        "conteudo: json(ConteudoPagina) | Os blocos",
    ]),

    T("formulario", "Formulário", "Comercial", "Um formulário de perguntas, como o briefing.", [
        "nome: texto | Nome",
        "servico_id: ref(servico)? | Serviço a que se aplica",
        "perguntas: json(PerguntasFormulario) | As perguntas",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("resposta_formulario", "Resposta de formulário", "Comercial", "As respostas de um contato a um formulário: fonte de dados dos processos.", [
        "formulario_id: ref(formulario) | O formulário",
        "contato_id: ref(contato) | Quem respondeu (o cliente)",
        "projeto_id: ref(projeto)? | O projeto, se houver",
        "respostas: json(RespostasFormulario) | As respostas",
        "preenchida_por: enum(cliente, usuario) | Quem digitou",
        "enviada_em: data_hora? | Quando foi enviada",
    ], indices=[(["contato_id", "formulario_id"], "o briefing de um cliente")]),

    # ============================== Contratos e pagamentos ==============================
    T("contrato", "Contrato", "Contratos e pagamentos", "O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa.", [
        "contato_id: ref(contato) | Com quem",
        "proposta_origem_id: ref(proposta)? | A proposta aceita que o originou",
        "titulo: texto | Título",
        "estado: enum(rascunho, vigente, pausado, finalizado, cancelado) = rascunho | Situação (D-041, D-043)",
        "inicio: data? | Início da vigência",
        "fim: data? | Fim da vigência; o sistema avisa antes",
        "assinatura_exigida: booleano = false | Vem da configuração",
        "assinado_em: data_hora? | Quando foi assinado",
        "documento_link: url? | O documento",
        "visivel_ao_cliente: booleano = false | Aparece na Área do cliente",
        "campos_extra: json(CamposExtra) = {} | Campos personalizados",
    ], regras=[("fim depois do início", "fim IS NULL OR inicio IS NULL OR fim >= inicio"),
               ("vigente tem início", "estado IN ('rascunho', 'cancelado') OR inicio IS NOT NULL")],
       unicos=[(["proposta_origem_id"], "proposta_origem_id IS NOT NULL", "uma proposta gera um contrato")],
       indices=[(["contato_id", "estado"], "contratos de um cliente"), (["estado", "fim"], "contratos perto do fim (P25)")],
       regras_nucleo=["Pausado: a rotina do pacote não cria os previstos; as parcelas ficam como estão (D-043).",
                      "Para ficar vigente, toda parcela do contrato tem prazo ou aponta para uma medição de entrega (no rascunho, ainda pode faltar)."]),

    T("previsao_entregaveis", "Previsão de entregáveis", "Contratos e pagamentos",
      "O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038).", [
        "item_comercial_id: ref(item_comercial) | O item do contrato",
        "tipo_entregavel_id: ref(tipo_entregavel)? <- tipo | Tipo; opcional",
        "descricao: texto? | Descrição",
        "quantidade: inteiro | Quantos",
        "por_periodo: enum(Periodicidade)? | Vazio = entrega única",
        "prazo: data? | Na entrega única",
        "preferencia_saldo: enum(DecisaoAjuste)? | Só pré-preenche o fechamento",
    ], compoe="item_comercial", regras=[("quantidade positiva", "quantidade > 0")]),

    T("medicao", "Medição", "Contratos e pagamentos",
      "Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043).", [
        "item_comercial_id: ref(item_comercial) | O item medido",
        "tipo: enum(periodo, entrega) | Que medição",
        "periodo: periodo? | No tipo período: qual",
        "quando: enum(data, apos_entrega)? | No tipo entrega: numa data ou depois das entregas",
        "data_prevista: data? | Quando acontece (quando = data)",
        "situacao: enum(aberta, fechada) = aberta | Situação",
        "resultado: json(ResultadoMedicao)? | Previsto × entregue × extras",
        "fechada_em: data_hora? | Quando você fechou",
        "fechada_por_id: ref(ator)? | Quem fechou",
    ], regras=[("período só e sempre no tipo período", "(tipo = 'periodo') = (periodo IS NOT NULL)"),
               ("a medição de entrega diz quando", "(tipo = 'entrega') = (quando IS NOT NULL)"),
               ("medição em data tem a data", "quando IS NULL OR quando <> 'data' OR data_prevista IS NOT NULL"),
               ("fechada diz quando e quem", "situacao = 'aberta' OR (fechada_em IS NOT NULL AND fechada_por_id IS NOT NULL)")],
       unicos=[(["item_comercial_id", "periodo"], "tipo = 'periodo'", "um fechamento por período (R17)")],
       indices=[(["situacao", "data_prevista"], "medições a fechar")]),

    T("medicao_entregavel", None, "Contratos e pagamentos", "Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084.", [
        "medicao_id: ref(medicao) | A medição",
        "entregavel_id: ref(entregavel) | O entregável esperado",
    ], tipo="ligacao", compoe="medicao", origem_conceitual=("Medição", "Entregável"),
       unicos=[(["medicao_id", "entregavel_id"], None, "chave da ligação")],
       indices=[(["entregavel_id"], "ao entregar, achar as medições que esperavam")]),

    T("ajuste_medicao", "Ajuste da medição", "Contratos e pagamentos", "Cada decisão sua no fechamento sobre uma diferença.", [
        "medicao_id: ref(medicao) | A medição",
        "tipo_entregavel_id: ref(tipo_entregavel)? <- tipo | De que tipo é a diferença",
        "quantidade: inteiro | Quanto (+ sobra, − falta)",
        "decisao: enum(DecisaoAjuste) | O que fazer",
        "justificativa: texto_longo? | Por quê",
        "periodo_destino: periodo? | Para onde vai, se passa adiante",
    ], compoe="medicao", regras=[("passa adiante diz para onde", "decisao <> 'passa' OR periodo_destino IS NOT NULL")]),

    T("entregavel_pacote", "Entregável do pacote", "Contratos e pagamentos",
      "O complemento de contrato de um entregável: o pacote, o período e se conta ou é extra. O entregável não sabe que ele existe, como na publicação (D-038, D-058).", [
        "entregavel_id: ref(entregavel) | O entregável",
        "item_comercial_id: ref(item_comercial) | O pacote ou a entrega única",
        "periodo: periodo? | O período do pacote",
        "relacao_pacote: enum(do_pacote, extra)? | Conta no pacote ou é extra",
        "motivo_extra: lista(motivos_extra)? | Por que é extra",
        "ajuste_origem_id: ref(ajuste_medicao)? | Saldo passado adiante que o trouxe",
    ], regras=[("extra tem motivo (R15)", "relacao_pacote IS NULL OR relacao_pacote <> 'extra' OR motivo_extra IS NOT NULL")],
       unicos=[(["entregavel_id"], None, "um complemento por entregável")],
       indices=[(["item_comercial_id", "periodo"], "o pacote no período (P08, P22)")]),

    T("modelo_estrutura_pastas", "Modelo de estrutura de pastas", "Contratos e pagamentos", "A árvore padrão de pastas que o sistema cria no serviço de arquivos ligado (hoje, o Google Drive, D-058).", [
        "nome: texto | Nome",
        "arvore: json(ArvorePastas) | As pastas",
        "quando_criar: catalogo(TipoEvento)? | O evento que cria as pastas (por exemplo, pagamento confirmado)",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    # ============================== Projetos e entregáveis ==============================
    T("projeto", "Projeto", "Projetos e entregáveis", "Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037).", [
        "contato_id: ref(contato) | O dono",
        "servico_id: ref(servico)? | O serviço",
        "nome: texto | Nome",
        "descricao: texto_longo? | Descrição",
        "estado: enum(planejado, em_andamento, pausado, finalizado) = planejado | Situação",
        "inicio_previsto: data? | Início previsto",
        "fim_previsto: data? | Fim previsto",
    ], indices=[(["contato_id", "estado"], "projetos de um cliente (P14)")]),

    T("link", "Link", "Projetos e entregáveis", "Pasta, arquivo de design, documento e outros links, do contato ou do projeto. O serviço de arquivos (hoje, o Google Drive) fica só no conector (D-058).", [
        "contato_id: ref(contato)? | Ou do contato…",
        "projeto_id: ref(projeto)? | …ou do projeto",
        "tipo: enum(pasta, design, documento, outro) | Que link (até a 1.72, pasta_drive e figma)",
        "titulo: texto | Título",
        "descricao: texto? | Descrição",
        "endereco: url | O link",
        "id_externo: texto? | Id do arquivo ou da pasta no serviço de arquivos (até a 1.72, id_drive)",
        "principal: booleano = false | O link principal do tipo",
        "registro_origem_entidade: entidade? <- registro_origem | O registro que o criou: tabela (por exemplo, um modelo de pastas)",
        "registro_origem_id: id? <- registro_origem | O registro que o criou",
    ], regras=[("exatamente um entre contato e projeto (A-8)", "(contato_id IS NULL) <> (projeto_id IS NULL)"),
               ("origem com tabela e registro juntos", "(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)")]),

    T("nota", "Nota", "Projetos e entregáveis", "Anotação ou aprendizado, com um único dono.", [
        "contato_id: ref(contato)? | Dono: um contato…",
        "projeto_id: ref(projeto)? | …um projeto…",
        "modelo_processo_id: ref(modelo_processo)? | …um Modelo de Processo…",
        "processo_id: ref(processo_aplicado)? | …ou um processo aplicado",
        "tipo: enum(anotacao, aprendizado) = anotacao | Aprendizado vira base de conhecimento",
        "texto: texto_longo | O conteúdo",
        "registro_origem_entidade: entidade? <- registro_origem | De onde saiu: tabela (por exemplo, uma reunião)",
        "registro_origem_id: id? <- registro_origem | De onde saiu",
    ], regras=[("origem com tabela e registro juntos", "(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)"),
               ("exatamente um dono (A-8)",
                "(CASE WHEN contato_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN projeto_id IS NULL THEN 0 ELSE 1 END)"
                " + (CASE WHEN modelo_processo_id IS NULL THEN 0 ELSE 1 END) + (CASE WHEN processo_id IS NULL THEN 0 ELSE 1 END) = 1")]),

    T("entregavel", "Entregável", "Projetos e entregáveis",
      "A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva.", [
        "dono_id: ref(contato) | Cliente ou empresa",
        "projeto_id: ref(projeto)? | Projeto, se houver",
        "area_id: ref(area_interna)? | Área, quando o dono é a empresa",
        "marca_id: ref(marca)? | Marca",
        "servico_id: ref(servico)? | Serviço",
        "tipo_entregavel_id: ref(tipo_entregavel)? <- tipo | Tipo; opcional",
        "titulo: texto | Título",
        "descricao: texto_longo? | Descrição",
        "situacao: enum(previsto, em_producao, pronto, entregue, cancelado) = previsto | Situação",
        "data_prevista: data? | Vazia e pronto = reserva",
        "entregue_em: data_hora? | Quando foi entregue",
        "valido_ate: data? | Opcional: depois disso, a reserva vence",
        "ocorrencia_id: ref(ocorrencia)? | Criado por uma rotina",
        "processo_id: ref(processo_aplicado)? | O processo que o produz",
        "tarefa_id: ref(tarefa)? | A tarefa de que é saída",
        "ponto_id: ref(ponto_ancoragem)? | Onde é aprovado",
        "endereco: url? | Link do arquivo final",
        "visivel_ao_cliente: booleano = false | Aparece na Área do cliente",
    ], regras=[("entregue tem data", "situacao <> 'entregue' OR entregue_em IS NOT NULL")],
       indices=[(["dono_id", "data_prevista"], "tela única filtrada por dono e mês (P19)"),
                (["dono_id", "entregue_em"], "o que foi entregue no mês, por dono (P19, etapa 3)"),
                (["entregue_em"], "o que foi entregue no mês, de todos (indicadores, D-046)"),
                (["situacao", "data_prevista"], "reserva e entregáveis em aberto (P20, P21)"),
                (["situacao"], "só os abertos: a visão geral não lê os entregues de todos os tempos (P21, etapa 3)",
                 "situacao IN ('previsto', 'em_producao', 'pronto')")],
       regras_nucleo=["Quando o dono é a empresa, a área é obrigatória (regra do dono, R04).",
                      "Ao ser entregue, avisa as medições que esperavam por ele (D-043)."]),

    T("tipo_entregavel", "Tipo de entregável", "Projetos e entregáveis", "Cadastro livre: imagem, carrossel, vídeo, logo, site…", [
        "nome: texto | Nome",
        "descricao: texto? | Descrição",
        "servico_padrao_id: ref(servico)? | Serviço mais comum",
        "ativo: booleano = true | Desativado, sai das listas",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    # ============================== Biblioteca ==============================
    T("modelo_tarefa", "Modelo de Tarefa", "Biblioteca: os moldes", "A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088).", [
        "nome: texto | Nome",
        "situacao: enum(ativo, arquivado) = ativo | Arquivado não aparece para novos processos",
        "versao_atual: inteiro = 1 | A versão atual: a única que vale para os processos novos (Q-088)",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("versao_modelo_tarefa", "Versão do Modelo de Tarefa", "Biblioteca: os moldes", "Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088).", [
        "modelo_id: ref(modelo_tarefa) | O modelo",
        "numero: inteiro | Número da versão",
        "objetivo: texto_longo | O que a tarefa entrega",
        "entradas: json(EntradasTarefa) | Entradas",
        "saidas: json(SaidasTarefa) | Saídas",
        "passos: json(PassosTarefa) | Passos",
        "criterios_qualidade: json(Criterios)? | Critérios",
        "duracao_padrao: inteiro? | Dias",
        "modo_padrao: enum(manual, ia) = manual | Modo ao aplicar (D-029)",
        "apta_para_ia: booleano = false | Pode ir para a fila do agente",
        "usa_skills: booleano = true | Usa as Skills (D-032)",
        "efeitos: json(EfeitosTarefa)? | Mudanças ao concluir (D-024)",
        "contexto_padrao: enum(novo, continua) = novo | Sessão limpa ou continuação da tarefa anterior (D-051)",
        "modelo_ia: lista(modelos_ia)? | O modelo de IA que executa; vazio = o padrão da ferramenta (D-051)",
        "tentativas_ia: inteiro = 1 | Quantas vezes volta para a fila em modo IA depois de falhar (D-054)",
        "publicada_em: data_hora | Quando foi publicada",
        "nota_mudanca: texto_longo? | O que mudou",
    ], tipo="inclusao", regras=[("pelo menos uma tentativa", "tentativas_ia >= 1")],
       unicos=[(["modelo_id", "numero"], None, "versões numeradas")]),

    T("modelo_processo", "Modelo de Processo", "Biblioteca: os moldes", "A identidade de um molde de processo.", [
        "nome: texto | Nome",
        "descricao: texto_longo? | Descrição",
        "situacao: enum(ativo, arquivado) = ativo | Situação",
        "versao_atual: inteiro = 1 | A versão atual: a única usada ao aplicar (Q-088)",
        "area_id: ref(area_interna)? | O setor a que o processo pertence (D-058)",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("versao_modelo_processo", "Versão do Modelo de Processo", "Biblioteca: os moldes", "Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088).", [
        "modelo_id: ref(modelo_processo) | O modelo",
        "numero: inteiro | Número da versão",
        "parametros: json(ParametrosProcesso)? | Parâmetros",
        "sequencia: json(SequenciaProcesso) | Tarefas, ligações, pontos e testes (D-042)",
        "dono_padrao: enum(empresa)? | Empresa; vazio = escolher ao aplicar (D-037)",
        "area_padrao_id: ref(area_interna)? | Área padrão",
        "agendamento_padrao: json(AgendamentoPadrao)? | Âncora, direção e tipo de prazo padrão (D-033)",
        "processos_ligados: json(ProcessosLigados)? | Os processos que nascem ligados a este (D-049)",
        "publicada_em: data_hora | Quando foi publicada",
        "nota_mudanca: texto_longo? | O que mudou",
    ], tipo="inclusao", unicos=[(["modelo_id", "numero"], None, "versões numeradas")]),

    T("versao_processo_sequencia", None, "Biblioteca: os moldes",
      "Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para \"que processos usam esta tarefa\". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088).", [
        "versao_modelo_processo_id: ref(versao_modelo_processo) | A versão do processo",
        "ordem: inteiro | Posição",
        "tipo: enum(tarefa, ponto) | Tarefa ou ponto de ancoragem",
        "apelido: texto | t1, pA…",
        "modelo_tarefa_id: ref(modelo_tarefa)? | Na tarefa: o Modelo de Tarefa (na versão atual, Q-088)",
    ], tipo="ligacao", compoe="versao_modelo_processo", origem_conceitual=("Versão do Modelo de Processo", "Modelo de Tarefa"),
       regras=[("tarefa aponta para o molde; ponto, não", "(tipo = 'tarefa') = (modelo_tarefa_id IS NOT NULL)")],
       unicos=[(["versao_modelo_processo_id", "ordem"], None, "chave da ligação"), (["versao_modelo_processo_id", "apelido"], None, "apelidos únicos na versão")],
       indices=[(["modelo_tarefa_id"], "que modelos de processo usam esta tarefa (conferir ao salvar a tarefa, Q-088)")]),

    T("versao_tarefa_skill", None, "Biblioteca: os moldes", "As Skills que cada versão de tarefa usa.", [
        "versao_modelo_tarefa_id: ref(versao_modelo_tarefa) | A versão da tarefa",
        "skill_id: ref(skill) | A Skill",
    ], tipo="ligacao", compoe="versao_modelo_tarefa", origem_conceitual=("Versão do Modelo de Tarefa", "Skill"),
       unicos=[(["versao_modelo_tarefa_id", "skill_id"], None, "chave da ligação")]),

    T("versao_tarefa_ferramenta", None, "Biblioteca: os moldes", "As ferramentas que os passos de cada versão de tarefa usam.", [
        "versao_modelo_tarefa_id: ref(versao_modelo_tarefa) | A versão da tarefa",
        "ferramenta_id: ref(ferramenta) | A ferramenta",
    ], tipo="ligacao", compoe="versao_modelo_tarefa", origem_conceitual=("Versão do Modelo de Tarefa", "Ferramenta"),
       unicos=[(["versao_modelo_tarefa_id", "ferramenta_id"], None, "chave da ligação")]),

    T("versao_processo_fonte", None, "Biblioteca: os moldes", "As fontes de dados que cada versão de processo referencia.", [
        "versao_modelo_processo_id: ref(versao_modelo_processo) | A versão do processo",
        "fonte_dados_id: ref(fonte_dados) | A fonte",
    ], tipo="ligacao", compoe="versao_modelo_processo", origem_conceitual=("Versão do Modelo de Processo", "Fonte de dados"),
       unicos=[(["versao_modelo_processo_id", "fonte_dados_id"], None, "chave da ligação")]),

    T("skill", "Skill", "Biblioteca: os moldes", "Pasta com SKILL.md no repositório, cadastrada no sistema (D-032).", [
        "nome: texto | Nome",
        "descricao: texto_longo? | Para que serve",
        "caminho_repositorio: texto | Caminho no repositório",
        "conteudo_publicado: texto_longo? | Cópia do SKILL.md publicado",
        "versao_commit: texto? | Commit da cópia",
    ], unicos=[(["nome"], None, "nomes únicos"), (["caminho_repositorio"], None, "um cadastro por pasta")]),

    T("ferramenta", "Ferramenta", "Biblioteca: os moldes", "O catálogo de ferramentas dos passos (D-019).", [
        "nome: texto | Nome",
        "tipo: texto? | Design, texto, imagem, vídeo…",
        "link: url? | Endereço",
        "conector: texto? | Conector MCP, se houver",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("fonte_dados", "Fonte de dados", "Biblioteca: os moldes", "O catálogo do que os processos referenciam com {{fonte.caminho}}.", [
        "chave: texto | contato, marca, projeto, entregavel…",
        "descricao: texto_longo? | Descrição",
        "caminhos: json(CaminhosFonte) | Caminhos que sabe resolver",
    ], unicos=[(["chave"], None, "chaves únicas")]),

    T("area_interna", "Área interna", "Biblioteca: os moldes", "Os setores da empresa, que ela mesma cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing). Cada setor carrega o seu conjunto de processos, internos e de clientes (D-058).", [
        "nome: texto | Nome",
        "ativa: booleano = true | Desativada, sai das listas",
    ], unicos=[(["nome"], None, "nomes únicos")]),

    T("gatilho_evento", "Gatilho por evento", "Biblioteca: os moldes", "A regra \"quando acontecer X, aplique o processo Y\" (D-024).", [
        "tipo_evento: catalogo(TipoEvento) | O evento ouvido",
        "filtro: json(FiltroGatilho)? | Condições",
        "modelo_processo_id: ref(modelo_processo) | O processo aplicado",
        "preenchimento: json(PreenchimentoGatilho) | Dono, projeto, parâmetros e âncora",
        "ativo: booleano = true | Desligado, não dispara",
    ], indices=[(["tipo_evento", "ativo"], "gatilhos de um tipo de evento")]),

    # ============================== Execução ==============================
    T("processo_aplicado", "Processo aplicado", "Execução: os processos em uso", "A cópia de uma versão de um Modelo de Processo, em uso, com um dono.", [
        "versao_modelo_id: ref(versao_modelo_processo) | A versão exata",
        "snapshot: json(SnapshotProcesso) | Cópia congelada da sequência",
        "dono_id: ref(contato) | Cliente ou empresa (D-037)",
        "projeto_id: ref(projeto)? | Projeto, se houver",
        "area_id: ref(area_interna)? | Obrigatória quando o dono é a empresa",
        "parametros: json(ValoresParametros)? | Valores dos parâmetros",
        "estado: enum(planejado, em_andamento, concluido, dispensado) = planejado | Situação (§6)",
        "motivo_dispensa: texto_longo? | Por que foi dispensado (só você dispensa, D-037)",
        "ancora: enum(inicio, entrega, nenhuma) <- agendamento | Âncora (D-033, A-4)",
        "origem_ancora: enum(manual, evento, recorrencia, registro, ligacao)? <- agendamento | De onde vem a data; ligacao = de outro processo, mais a folga (D-049)",
        "direcao: enum(para_frente, para_tras)? <- agendamento | Para a frente ou para trás",
        "tipo_prazo: enum(rigido, flexivel) <- agendamento | Ordena a fila e os atrasos (A-4)",
        "data_ancora: data? <- agendamento | A data de referência",
        "inicio: data? | Início",
        "prazo_final: data? | Prazo final",
        "prioridade: inteiro? | Prioridade no backlog",
        "data_meta: data? | Data-meta opcional no backlog",
        "origem: enum(manual, rotina, gatilho, efeito_de_tarefa, sugestao, ligacao) = manual <- de_onde_veio | Como nasceu",
        "gatilho_id: ref(gatilho_evento)? | O gatilho",
        "evento_origem_id: ref(evento_sistema)? | O evento que disparou (A-2)",
        "tarefa_origem_id: ref(tarefa)? | A tarefa cujo efeito o criou",
        "registro_origem_entidade: entidade? <- registro_origem | O registro que o ancora: tabela",
        "registro_origem_id: id? <- registro_origem | O registro que o ancora (ex.: o entregável)",
        "ligacao_origem_id: ref(ligacao_processo)? | A ligação que o criou (D-049)",
        "nivel: inteiro = 0 | Camada rasa: 0 = trabalho; sobe 1 quando nasce de efeito ou ligação de outro processo (D-048)",
    ], regras=[("dispensado tem motivo", "estado <> 'dispensado' OR motivo_dispensa IS NOT NULL"),
               ("ligação diz qual ligação, e só ela aponta para uma", "(origem = 'ligacao') = (ligacao_origem_id IS NOT NULL)"),
               ("nível não negativo", "nivel >= 0"),
               ("sem âncora não tem direção; com âncora tem", "(ancora = 'nenhuma') = (direcao IS NULL)"),
               ("gatilho diz qual evento", "origem <> 'gatilho' OR (gatilho_id IS NOT NULL AND evento_origem_id IS NOT NULL)"),
               ("efeito de tarefa diz qual tarefa", "origem <> 'efeito_de_tarefa' OR tarefa_origem_id IS NOT NULL")],
       unicos=[(["gatilho_id", "evento_origem_id"], "evento_origem_id IS NOT NULL", "o mesmo evento nunca aplica o mesmo gatilho duas vezes (R02)")],
       indices=[(["dono_id", "estado"], "processos de um cliente ou da empresa (P14, P21)"),
                (["estado", "tipo_prazo", "prazo_final"], "atrasados, rígidos primeiro (P10)"),
                (["ancora", "estado", "prioridade"], "backlog interno (P13)"),
                (["registro_origem_entidade", "registro_origem_id"], "o processo de um entregável")],
       regras_nucleo=["Quando o dono é a empresa, a área é obrigatória (R04).",
                      "Dentro de um projeto, o dono é o dono do projeto (R03).",
                      "Sem tipo de prazo informado: cliente = rígido, empresa = flexível (D-033).",
                      "Camada rasa: o nível nunca passa de profundidade_max_processos (Configurações, padrão 2); quem nasce de efeito ou ligação tem o nível de quem o criou + 1 (D-048)."]),

    T("ajuste", "Ajuste", "Execução: os processos em uso", "Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.", [
        "processo_id: ref(processo_aplicado) | O processo",
        "operacao: enum(adicionar, remover, alterar_prazo, alterar_tipo_prazo, alterar_modo, desativar_skills, liberar_ponto, alterar_testes, alterar_contexto, alterar_modelo_ia, alterar_tentativas_ia, ligar_processo) | O que muda",
        "alvo: texto | Apelido da tarefa ou do ponto, ou \"processo\"",
        "valor: json(ValorAjuste)? | O novo valor",
        "justificativa: texto_longo | Por quê",
        "por_onde: enum(editor, texto, json, sugestao) | Como entrou",
    ], tipo="inclusao", indices=[(["processo_id", "criado_em"], "ajustes de um processo")]),

    T("tarefa", "Tarefa", "Execução: os processos em uso", "Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo).", [
        "processo_id: ref(processo_aplicado)? | O processo; vazio na avulsa",
        "dono_id: ref(contato)? | Na avulsa: o dono",
        "projeto_id: ref(projeto)? | Projeto",
        "registro_origem_entidade: entidade? <- registro_origem | De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação)",
        "registro_origem_id: id? <- registro_origem | De onde veio a avulsa",
        "area_id: ref(area_interna)? | Setor (avulsa da empresa)",
        "versao_modelo_id: ref(versao_modelo_tarefa) | O molde",
        "apelido: texto? | No processo: t1, t2…",
        "posicao: inteiro? | No processo: a ordem",
        "estado: enum(bloqueada, pronta, aguardando_entrada, em_andamento, concluida, concluida_por_ia, dispensada) = bloqueada | Situação (§6)",
        "modo: enum(manual, ia) = manual | Quem executa (D-029)",
        "prazo: data? | Prazo",
        "inicio_previsto: data? | Quando precisa começar",
        "prioridade: inteiro? | Prioridade",
        "responsavel_id: ref(ator)? | Responsável",
        "estimativa: inteiro? | Minutos",
        "entradas_resolvidas: json(ValoresEntradas)? | Entradas já resolvidas",
        "saidas: json(ValoresSaidas)? | Saídas",
        "entrada_faltando: json(EntradaFaltando)? | O que falta (aguardando_entrada)",
        "reservada_por_id: ref(ator)? | Quem reservou (fila do agente)",
        "reservada_ate: data_hora? | Até quando vale a reserva",
        "usa_skills: booleano = true | Usa as Skills (D-032)",
        "contexto: json(ContextoTarefa)? | O contexto efetivo; vazio = novo, sem tarefas incluídas (D-051)",
        "modelo_ia: lista(modelos_ia)? | O modelo de IA efetivo; vazio = o padrão da ferramenta (D-051)",
        "tentativas_ia: inteiro = 1 | Quantas vezes volta para a fila em modo IA depois de falhar (D-054)",
        "tentativas_ia_usadas: inteiro = 0 | Quantas falhas da IA já houve",
        "motivo_falha: texto_longo? | Última falha da IA",
        "motivo_reabertura: texto_longo? | Quando um teste do ponto a devolveu (D-042)",
        "motivo_dispensa: texto_longo? | Por que foi dispensada (só você dispensa, D-037)",
    ], regras=[("dentro de um processo, ou avulsa com dono (A-8, R09)", "processo_id IS NOT NULL OR dono_id IS NOT NULL"),
               ("no processo, tem apelido e posição", "processo_id IS NULL OR (apelido IS NOT NULL AND posicao IS NOT NULL)"),
               ("reserva tem quem e até quando", "(reservada_por_id IS NULL) = (reservada_ate IS NULL)"),
               ("dispensada tem motivo", "estado <> 'dispensada' OR motivo_dispensa IS NOT NULL"),
               ("aguardando entrada diz o que falta", "estado <> 'aguardando_entrada' OR entrada_faltando IS NOT NULL"),
               ("pelo menos uma tentativa", "tentativas_ia >= 1"),
               ("tentativas usadas não negativas", "tentativas_ia_usadas >= 0"),
               ("origem com tabela e registro juntos", "(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)")],
       unicos=[(["processo_id", "apelido"], "processo_id IS NOT NULL", "apelidos únicos no processo")],
       indices=[(["estado", "modo", "prioridade", "prazo"], "a fila do agente (P02)"),
                (["processo_id", "posicao"], "as tarefas de um processo, em ordem"),
                (["estado", "prazo"], "o que tenho para hoje e o que está atrasado (P01, P10)"),
                (["dono_id", "estado"], "tarefas avulsas de um dono")],
       regras_nucleo=["Tarefa do agente em andamento está sempre reservada (R14).",
                      "Na avulsa, o tipo de prazo vem do dono: cliente = rígido, empresa = flexível (A-9).",
                      "Falha da IA: soma 1 em tentativas_ia_usadas; enquanto for menor que tentativas_ia, a tarefa volta para a fila em modo IA; depois, segue em modo manual (D-054)."]),

    T("ponto_ancoragem", "Ponto de ancoragem", "Execução: os processos em uso", "O ponto de controle em uso, que trava o trecho seguinte.", [
        "processo_id: ref(processo_aplicado) | O processo",
        "nome: texto | Copiado do molde (A-6)",
        "apelido: texto | pA, pB…",
        "posicao: inteiro | A ordem no processo",
        "estado: enum(inativo, aguardando_validacao, aprovado, reprovado, liberado_forcado, parado) = inativo | Situação (§6, D-042)",
        "foco: json(ListaApelidos)? | Tarefas críticas do trecho",
        "prazo_validacao: data? | Prazo para você validar",
        "tentativas: inteiro = 0 | Só as suas reprovações",
        "motivo_reprovacao: texto_longo? | Última reprovação",
        "acompanhamento_testes: json(AcompanhamentoTestes)? | Por hook; vazio se o ponto não tem testes",
        "preparo: json(PreparoPonto)? | O que o agente juntou para você decidir (D-053)",
        "preparado_em: data_hora? | Quando o preparo foi gravado",
        "liberado_por_id: ref(ator)? | Você ou, num ponto com testes configurados, o sistema",
        "liberado_em: data_hora? | Quando foi liberado",
    ], regras=[("liberado diz quem e quando", "estado NOT IN ('aprovado', 'liberado_forcado') OR (liberado_por_id IS NOT NULL AND liberado_em IS NOT NULL)"),
               ("tentativas não negativas", "tentativas >= 0"),
               ("preparo tem a data", "(preparo IS NULL) = (preparado_em IS NULL)")],
       unicos=[(["processo_id", "apelido"], None, "apelidos únicos no processo")],
       indices=[(["estado", "prazo_validacao"], "pontos que esperam você e pontos em aberto (P03, P30)"), (["processo_id", "posicao"], "pontos de um processo")],
       regras_nucleo=["Só uma pessoa libera, ou o sistema num ponto sem itens manuais com testes configurados e aprovados (Q-016, D-042, R11)."]),

    T("item_validacao", "Item de validação", "Execução: os processos em uso", "Cada conferência dentro do ponto.", [
        "ponto_id: ref(ponto_ancoragem) | O ponto",
        "texto: texto_longo | O que conferir",
        "origem: enum(usuario, cliente) = usuario | O cliente entra pela Área do cliente (D-034)",
        "cumprido: booleano? | Vazio = ainda não decidido",
        "decidido_por_id: ref(ator)? | Quem decidiu",
        "decidido_em: data_hora? | Quando",
        "comentario: texto_longo? | Comentário",
    ], compoe="ponto_ancoragem", regras=[("decidido diz quem e quando", "cumprido IS NULL OR (decidido_por_id IS NOT NULL AND decidido_em IS NOT NULL)")]),

    T("execucao", "Execução", "Execução: os processos em uso", "Cada vez que alguém trabalha numa tarefa, você ou o agente.", [
        "tarefa_id: ref(tarefa) | A tarefa",
        "ator_id: ref(ator) | Quem executou",
        "sessao_id: ref(sessao_agente)? | A sessão do agente",
        "inicio: data_hora | Início",
        "fim: data_hora? | Fim",
        "resultado: enum(entregue, falhou, interrompida)? | Vazio enquanto em curso",
        "entradas_usadas: json(ValoresEntradas)? | Entradas usadas",
        "saidas: json(ValoresSaidas)? | Saídas",
        "ferramenta: lista(ferramentas_ia)? | Só quando foi o agente: a ferramenta de IA (D-051, D-058)",
        "modelo: texto? | O modelo de IA usado, como a ferramenta informou (D-051)",
        "consumo: json(ConsumoExecucao)? | O que a ferramenta informou de uso; opcional (D-051)",
        "ferramenta_e_prompt: json(FerramentaPrompt)? | Ferramenta do passo e prompt usados",
        "motivo_falha: texto_longo? | Por que falhou",
    ], regras=[("terminada tem fim", "resultado IS NULL OR fim IS NOT NULL"),
               ("execução numa sessão do agente diz a ferramenta", "sessao_id IS NULL OR ferramenta IS NOT NULL"),
               ("falha tem motivo", "resultado IS NULL OR resultado <> 'falhou' OR motivo_falha IS NOT NULL")],
       indices=[(["tarefa_id", "inicio"], "quem fez cada etapa (P11)"), (["resultado", "inicio"], "onde o agente falhou (P15)")]),

    T("resultado_teste", "Resultado de teste", "Execução: os processos em uso", "Cada vez que um hook de um ponto roda (D-042).", [
        "ponto_id: ref(ponto_ancoragem) | O ponto",
        "hook: texto | Nome do hook",
        "tentativa: inteiro | Número da tentativa",
        "passou: booleano | Passou",
        "motivo: texto_longo? | O que falhou",
        "tarefas_devolvidas: json(ListaApelidos) | As tarefas que voltaram",
    ], tipo="inclusao", mapa={"rodou_em": "criado_em"},
       regras=[("falha tem motivo", "passou OR motivo IS NOT NULL")],
       indices=[(["ponto_id", "criado_em"], "o loop de um ponto (P27)")]),

    T("sessao_agente", "Sessão do agente", "Execução: os processos em uso", "Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude).", [
        "ator_id: ref(ator) | O agente",
        "ferramenta: lista(ferramentas_ia) | A ferramenta de IA da sessão (D-057, D-058)",
        "acionada_por: enum(aviso, mensagem, botao, rotina) | O que acordou a sessão: um aviso do sistema, uma mensagem sua pelo celular, um botão da tela ou uma rotina no horário. Sempre o agente da ferramenta preferida (D-057, D-058)",
        "inicio: data_hora | Início",
        "fim: data_hora? | Fim",
        "tarefas_feitas: inteiro = 0 | Quantas tarefas",
        "motivo_parada: texto? | Por que parou",
    ], indices=[(["inicio"], "sessões recentes")]),

    T("ligacao_processo", "Ligação entre processos", "Execução: os processos em uso",
      "A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049).", [
        "processo_anterior_id: ref(processo_aplicado) <- processo_anterior | O processo A",
        "processo_seguinte_id: ref(processo_aplicado) <- processo_seguinte | O processo B",
        "tipo: enum(TipoLigacao) | término→início, início→início, término→término ou início→término",
        "folga_dias: inteiro = 0 | Folga em dias; pode ser negativa",
        "origem: enum(modelo, ajuste, sugestao) | De onde veio a ligação",
        "cumprida_em: data_hora? | Quando a condição se cumpriu",
    ], regras=[("um processo não se liga a ele mesmo", "processo_anterior_id <> processo_seguinte_id")],
       unicos=[(["processo_anterior_id", "processo_seguinte_id", "tipo"], None, "uma ligação por par e tipo")],
       indices=[(["processo_seguinte_id"], "o que segura um processo B"),
                (["tipo", "processo_anterior_id"], "ligações que esperam a condição (P31)", "cumprida_em IS NULL")],
       regras_nucleo=["Sem ciclo: A não pode depender, direta ou indiretamente, de B quando B depende de A (D-049).",
                      "Camada rasa: um processo criado por ligação tem o nível de A + 1, até profundidade_max_processos (D-048).",
                      "TI e II dizem quando B começa; TT e IT seguram a última tarefa de B (bloqueada) até a condição se cumprir (D-049)."]),

    # ============================== Agenda ==============================
    T("rotina", "Rotina", "Agenda", "O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período.", [
        "modelo_processo_id: ref(modelo_processo)? | Ou um processo…",
        "modelo_tarefa_id: ref(modelo_tarefa)? | …ou uma tarefa",
        "dono_id: ref(contato) | Dono",
        "projeto_id: ref(projeto)? | Projeto",
        "area_id: ref(area_interna)? | Setor (dono empresa)",
        "parametros: json(ValoresParametros)? | Parâmetros",
        "recorrencia: json(RegraRecorrencia) | A regra",
        "inicio: data | Início",
        "fim: data? | Fim",
        "ativa: booleano = true | Desligada, não gera",
    ], regras=[("exatamente um entre modelo de processo e de tarefa (A-8)", "(modelo_processo_id IS NULL) <> (modelo_tarefa_id IS NULL)")],
       indices=[(["ativa"], "o Cron percorre as rotinas ativas")]),

    T("ocorrencia", "Ocorrência", "Agenda", "Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.", [
        "rotina_id: ref(rotina) | A rotina",
        "periodo: periodo | O período",
        "processo_id: ref(processo_aplicado)? | Ou o processo gerado…",
        "tarefa_id: ref(tarefa)? | …ou a tarefa gerada",
    ], regras=[("exatamente um entre processo e tarefa (A-8)", "(processo_id IS NULL) <> (tarefa_id IS NULL)")],
       unicos=[(["rotina_id", "periodo"], None, "nunca duplica (R01)"),
               (["processo_id"], "processo_id IS NOT NULL", "um processo nasce de uma ocorrência"),
               (["tarefa_id"], "tarefa_id IS NOT NULL", "uma tarefa nasce de uma ocorrência")]),

    T("compromisso", "Compromisso", "Agenda", "O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5).", [
        "titulo: texto | Título",
        "descricao: texto_longo? | Descrição",
        "inicio: data_hora | Início",
        "fim: data_hora? | Fim",
        "dia_inteiro: booleano = false | Dia inteiro",
        "fuso: texto = 'America/Sao_Paulo' | Fuso do compromisso",
        "recorrencia: texto? | Regra RRULE (RFC 5545), a mesma do Google Agenda",
        "lembretes: json(Lembretes)? | Lembretes",
        "participantes: json(Participantes)? | Participantes",
        "local_ou_link: texto? | Local ou link da chamada",
        "contato_id: ref(contato)? | Com quem",
        "projeto_id: ref(projeto)? | Projeto",
        "processo_id: ref(processo_aplicado)? | Processo",
        "tarefa_id: ref(tarefa)? | Tarefa",
        "registro_origem_entidade: entidade? <- registro_origem | Sobre o quê, quando não é contato, projeto, processo ou tarefa: tabela (por exemplo, uma negociação)",
        "registro_origem_id: id? <- registro_origem | Sobre o quê",
        "id_externo: texto? | Id no calendário externo (hoje, o Google Agenda)",
    ], regras=[("fim depois do início", "fim IS NULL OR fim >= inicio"),
               ("origem com tabela e registro juntos", "(registro_origem_entidade IS NULL) = (registro_origem_id IS NULL)")],
       unicos=[(["id_externo"], "id_externo IS NOT NULL", "um evento do calendário externo, um compromisso")],
       indices=[(["inicio"], "agenda do dia (P01)")]),

    # ============================== Social media ==============================
    T("tipo_conteudo", "Tipo de conteúdo", "Social media", "Os tipos de post de uma marca.", [
        "marca_id: ref(marca) | A marca",
        "nome: texto | Nome",
        "descricao: texto? | Descrição",
    ], unicos=[(["marca_id", "nome"], None, "nomes únicos na marca")]),

    T("pilar", "Pilar", "Social media", "Os temas de uma marca.", [
        "marca_id: ref(marca) | A marca",
        "nome: texto | Nome",
        "descricao: texto? | Descrição",
        "proporcao_alvo: percentual? | Parte desejada dos posts",
    ], unicos=[(["marca_id", "nome"], None, "nomes únicos na marca")],
       regras=[("proporção de 0 a 100", "proporcao_alvo IS NULL OR proporcao_alvo BETWEEN 0 AND 100")]),

    T("regra_alternancia", "Regra de alternância", "Social media", "Uma regra sobre a distribuição dos conteúdos.", [
        "marca_id: ref(marca) | A marca",
        "tipo_regra: enum(nao_repetir_tipo_seguido) | Que regra (o catálogo cresce com o código)",
        "parametros: json(ParametrosAlternancia)? | Parâmetros",
        "ativa: booleano = true | Desligada, não avisa",
    ]),

    T("publicacao", "Publicação", "Social media", "O complemento de rede social de um entregável (D-038).", [
        "entregavel_id: ref(entregavel) | O entregável",
        "rede: lista(redes) = 'instagram' | A rede",
        "perfil: texto? | O perfil",
        "tipo_conteudo_id: ref(tipo_conteudo)? | Tipo de conteúdo",
        "pilar_id: ref(pilar)? | Pilar",
        "legenda: texto_longo? | Legenda",
        "descricao_visual: texto_longo? | Descrição do visual",
        "link_publicacao: url? | Link do post publicado",
        "metricas: json(MetricasPublicacao)? | Métricas opcionais",
        "metricas_em: data_hora? | Quando as métricas foram lidas",
    ], unicos=[(["entregavel_id"], None, "um complemento por entregável (R16)")]),

    # ============================== Reuniões ==============================
    T("reuniao", "Reunião", "Reuniões", "Uma conversa assistida com o agente.", [
        "momento: data_hora | Quando aconteceu",
        "assunto: texto | Assunto",
        "estado: enum(aberta, encerrada) = aberta | Situação",
        "briefing_usado: json(Briefing)? | O briefing mostrado",
        "ata: texto_longo? | A ata",
        "sugestao_id: ref(sugestao)? | A sugestão gerada",
        "compromisso_id: ref(compromisso)? | O compromisso da agenda",
    ], unicos=[(["sugestao_id"], "sugestao_id IS NOT NULL", "uma sugestão por reunião"),
               (["compromisso_id"], "compromisso_id IS NOT NULL", "um compromisso por reunião")],
       indices=[(["momento"], "a última reunião (P12)")]),

    T("decisao", "Decisão", "Reuniões", "Uma decisão de negócio.", [
        "texto: texto_longo | A decisão",
        "estado: enum(proposta, validada, substituida) = proposta | Situação",
        "reuniao_id: ref(reuniao)? | Onde foi tomada",
        "substituida_por_id: ref(decisao)? | A decisão que a substituiu",
        "contato_id: ref(contato)? | Sobre que cliente",
        "projeto_id: ref(projeto)? | Sobre que projeto",
        "modelo_processo_id: ref(modelo_processo)? | Sobre que processo",
    ], regras=[("substituída diz por qual", "(estado = 'substituida') = (substituida_por_id IS NOT NULL)")],
       unicos=[(["substituida_por_id"], "substituida_por_id IS NOT NULL", "uma decisão substitui uma")]),

    T("pergunta_aberta", "Pergunta em aberto", "Reuniões", "Uma dúvida que ficou de uma reunião e volta no briefing seguinte.", [
        "texto: texto_longo | A pergunta",
        "estado: enum(aberta, respondida, descartada) = aberta | Situação",
        "reuniao_id: ref(reuniao)? | Onde surgiu",
        "resposta: texto_longo? | A resposta",
        "respondida_em: data_hora? | Quando",
    ], regras=[("respondida tem resposta e data", "estado <> 'respondida' OR (resposta IS NOT NULL AND respondida_em IS NOT NULL)")],
       indices=[(["estado"], "perguntas abertas no briefing")]),

    # ============================== Área do cliente ==============================
    T("comentario", "Comentário", "Área do cliente: só a preparação", "Uma observação sobre um entregável, sua ou do cliente.", [
        "entregavel_id: ref(entregavel) | O entregável",
        "autor_id: ref(ator) | Quem escreveu (inclusive o cliente)",
        "texto: texto_longo | O comentário",
        "pede_revisao: booleano = false | Pede mudança",
        "resolvido_em: data_hora? | Quando foi resolvido",
    ], indices=[(["entregavel_id", "criado_em"], "comentários de um entregável")]),
]

# Ligações do modelo conceitual que o modelo lógico realiza sem tabela própria
LIGACOES_SEM_TABELA = {
    ("Definição de campo personalizado", "Contato"): "coluna campos_extra (JSON) em contato, proposta e contrato, com a chave da definição (BM-05)",
    ("Evento do sistema", "Gatilho por evento"): "gatilho_evento.tipo_evento = evento_sistema.tipo; o processo aplicado guarda o evento que o disparou",
}

# Consultas-chave: o que o sistema mais pergunta ao banco, e as perguntas do protótipo que as testam
CONSULTAS_CHAVE = [
    ("Pendências do dia", "P01, P03, P10", ["tarefa(estado, prazo)", "ponto_ancoragem(estado, prazo_validacao)", "compromisso(inicio)"]),
    ("Fila do agente", "P02", ["tarefa(estado, modo, prioridade, prazo)"]),
    ("Funil", "P04", ["oportunidade(funil_id, situacao, etapa_id)", "oportunidade(situacao, fechada_em)"]),
    ("Pacote no período e fechamento", "P08, P22", ["entregavel_pacote(item_comercial_id, periodo)", "medicao(item_comercial_id, periodo)"]),
    ("Tela única de entregáveis e reserva", "P19, P20, P21", ["entregavel(dono_id, data_prevista)", "entregavel(dono_id, entregue_em)", "entregavel(situacao, data_prevista)", "entregavel(situacao) só os abertos"]),
    ("Linha do tempo e \"o que mudou desde\"", "P11, P12, P14", ["evento_historico(entidade, entidade_id, momento)", "evento_historico(momento)"]),
    ("Aviso ao agente", "P16", ["evento_sistema(ordem)"]),
    ("Backlog interno", "P13", ["processo_aplicado(ancora, estado, prioridade)"]),
    ("Sugestões pendentes", "P17", ["sugestao(estado, criado_em)"]),
    ("A receber e vencidas", "P23, P24", ["parcela(paga, prazo) só do contrato", "parcela(paga, paga_em) só do contrato"]),
    ("Contratos perto do fim", "P25", ["contrato(estado, fim)"]),
    ("Parcelas que esperam medição", "P26", ["parcela(paga, prazo) só do contrato", "medicao_entregavel(medicao_id, entregavel_id)"]),
    ("Loop de testes", "P27", ["resultado_teste(ponto_id, criado_em)"]),
    ("Pontos em aberto, com o preparo e os vencidos primeiro", "P30", ["ponto_ancoragem(estado, prazo_validacao)"]),
    ("Processos ligados prontos para começar", "P31", ["ligacao_processo(tipo, processo_anterior_id) só as que esperam"]),
    ("Indicadores: meses fechados e mês em andamento", "P04, P28, P29", ["indicador_mensal(periodo, indicador) só o total", "indicador_mensal(indicador, periodo)", "contato(tipo, criado_em)", "proposta(enviada_em)", "entregavel(entregue_em)",
                                                                       "oportunidade(situacao, fechada_em)", "parcela(paga, paga_em) só do contrato", "evento_historico(momento)", "execucao(resultado, inicio)"]),
]
