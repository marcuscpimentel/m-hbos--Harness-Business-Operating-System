"""Os esquemas livres prontos. Cada um é um pacote: o esquema, as consultas dele e nada mais. Nenhum vem ligado na primeira entrega."""
import os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(os.path.dirname(AQUI), "instalacao")]
from pacotes import fechar, F
PERI = "semanal/quinzenal/mensal/bimestral/trimestral/semestral/anual"; AJ = "passa/perde/compensa/cobra/outra"
def campos(txt):
    """nome tipo[!][?] (opções) | ajuda.   ! obrigatório   ? só nasce quando a tabela apontada existir   >tabela é referência   #lista é lista editável"""
    o = []
    for l in txt.strip().splitlines():
        m = re.fullmatch(r"\s*(\w+)\s+([>#]?\w+)([!?]*)\s*(?:\(([^)]*)\))?\s*\|\s*(.+?)\s*", l); assert m, l
        n, t, f, op, aj = m.groups(); c = dict(nome=n, rotulo=n.replace("_", " ").capitalize(), ajuda=aj)
        if t[0] == ">": c |= dict(tipo="referencia", aponta=t[1:])
        elif t[0] == "#": c |= dict(tipo="lista", lista=t[1:])
        elif op: c |= dict(tipo="opcao", opcoes=op.split("/"))
        else: c["tipo"] = t
        if "!" in f: c["obrigatorio"] = True
        if "?" in f: c["so_se_existir"] = True
        o.append(c)
    return o
# Quem muda o quê. O que não está aqui: o agente propõe e você aprova
QUEM = dict(contrato=dict(so_pessoa=["estado", "assinado_em"], sensivel=True), item_contrato=dict(sensivel=True), previsao_entrega=dict(sensivel=True), medicao=dict(so_pessoa=["situacao", "resultado", "fechada_em", "fechada_por"], sensivel=True), ajuste_medicao=dict(so_pessoa=["decisao"], sensivel=True),
 entregavel=dict(agente_direto=["data_prevista", "situacao", "entregue_em", "endereco", "descricao"]), pergunta_aberta=dict(agente_direto=True), problema=dict(agente_direto=True), corte=dict(agente_direto=True), indicador_mensal=dict(so_pessoa=["valor"]))
# Aberto impede excluir aquilo de que depende (L-08). Parte sai junto com o todo
ABERTO = dict(contrato=dict(estado=["rascunho", "vigente", "pausado"]), projeto=dict(estado=["planejado", "em_andamento", "pausado"]), entregavel=dict(situacao=["previsto", "em_producao", "pronto"]), medicao=dict(situacao=["aberta"]), problema=dict(situacao=["aberto"]))
PARTE = dict(item_contrato="contrato", previsao_entrega="item_contrato", medicao_espera="medicao", ajuste_medicao="medicao", entrega_do_pacote="entregavel", prospect="lista", arquivo_modelo="sistema_visual", uso_imagem="imagem", corte="gravacao", publicacao="entregavel", comentario="entregavel", meta="indicador")
def T(nome, rotulo, txt, regras=(), nao_repete=()): return dict(nome=nome, rotulo=rotulo, campos=campos(txt), regras=list(regras), nao_repete=list(nao_repete)) | {k: d[nome] for k, d in (("quem_muda", QUEM), ("aberto_quando", ABERTO), ("parte_de", PARTE)) if nome in d}
def R(regra, travada=False, **k): return dict(regra=regra, **({"travada": True} if travada else {}), **k)
LIVRES = {}
def S(nome, para_que, depende, tabelas, consultas=()):
    ps = [dict(peca="esquema", nome=nome, categoria="livre", depende=list(depende), tabelas=tabelas)]
    for q in consultas:
        n, faz, ent, vazio, sql = q; ent = ent + (["fuso"] if ":fuso" in sql else [])  # data e hora ficam gravadas em UTC; o dia é o da empresa, e quem preenche o fuso é o sistema
        tabs = sorted(set(re.findall(r"\b(?:from|join)\s+(\w+)", sql)) - set(re.findall(r"(\w+)\s+as\s*\(", sql)))
        lim = re.search(r"limit\s+(:?\w+)\s*$", sql)[1]
        ps.append(dict(peca="funcao", nome=n, faz=faz, recebe=[dict(chave=k, tipo=("data" if k in ("de", "ate", "hoje") else "numero" if k == "quantidade" else "texto" if k in ("periodo", "indicador", "uso", "nome", "fila", "fuso") else "referencia"), obrigatoria=True) for k in ent],
            entrega=[dict(chave="linhas", tipo="lista")], precisa=[dict(tipo="tabelas", conexao=t, acao="ler") for t in tabs], por_dentro="consulta", consulta=" ".join(sql.split()), limite=100 if lim.startswith(":") else int(lim), onde_roda="servidor", se_vazio=vazio))
    LIVRES[nome] = dict(para_que=para_que, pecas=ps, precisa={f"livre_{d}": "1.0.0" for d in depende if d in LIVRES})
def pacote(nome): x = LIVRES[nome]; return fechar(f"livre_{nome}", "1.0.0", x["pecas"], precisa=x["precisa"])
VIVO = "excluido_em is null"
# ------------------------------------------------------------------ base e vendas
S("marcas", "A identidade de cada cliente, ou da própria empresa: público, posicionamento e tom de voz.", ["clientes"], [T("marca", "Marca", """
 cliente >cliente | De quem é. Vazio é a própria empresa
 nome texto! | Nome da marca
 publico texto_longo | Com quem a marca fala
 posicionamento texto_longo | O lugar que ela quer ocupar
 mensagem texto_longo | A mensagem principal
 objetivos texto_longo | O que ela quer conseguir
 tom_de_voz texto_longo | Como ela fala
 nao_dizer texto_longo | Palavras e promessas proibidas
 identidade_visual_texto texto_longo | A identidade visual, descrita
 identidade_visual_link link | Onde está a identidade visual
 guia_de_marca_link link | O guia de marca""", nao_repete=[["cliente", "nome"], dict(campos=["nome"], quando={"cliente": None})])],
 [("ficha_da_marca", "Traz a ficha de uma marca", ["marca"], "esperar", f"select nome, publico, posicionamento, mensagem, objetivos, tom_de_voz, nao_dizer, identidade_visual_texto, identidade_visual_link, guia_de_marca_link from marca where id=:marca and {VIVO} limit 1"),
  ("marcas_do_cliente", "As marcas de um cliente", ["cliente", "quantidade"], "seguir", f"select id, nome from marca where cliente_id=:cliente and {VIVO} order by nome limit :quantidade")])
S("projetos", "Um trabalho com começo e fim, para um cliente ou para a própria empresa.", ["clientes"], [T("projeto", "Projeto", """
 cliente >cliente | Para quem é. Vazio é a própria empresa
 setor >setor | Que setor cuida
 produto_servico >produto_servico | O serviço
 nome texto! | Nome
 descricao texto_longo | Descrição
 estado opcao! (planejado/em_andamento/pausado/finalizado) | Situação
 inicio_previsto data | Quando deve começar
 fim_previsto data | Quando deve terminar""", [R("um_destes", campos=["cliente", "setor"]), R("nao_antes", campo="fim_previsto", de="inicio_previsto")])],
 [("projetos_do_cliente", "Os projetos de um cliente", ["cliente", "quantidade"], "seguir", f"select id, nome, estado, inicio_previsto, fim_previsto from projeto where cliente_id=:cliente and {VIVO} order by estado='finalizado', fim_previsto limit :quantidade"),
  ("projetos_no_calendario", "Os projetos que ocupam um período. Pausado não ocupa", ["de", "ate", "quantidade"], "seguir", f"select id, nome, cliente_id, estado, inicio_previsto, fim_previsto from projeto where {VIVO} and estado in ('planejado','em_andamento') and coalesce(inicio_previsto,:de)<=:ate and coalesce(fim_previsto,:ate)>=:de order by inicio_previsto limit :quantidade")])
S("entregas", "Tudo o que a empresa produz, com situação e data. Pronto e sem data é reserva.", ["clientes"], [T("tipo_entrega", "Tipo de entrega", """
 nome texto! | Imagem, carrossel, logo, site, bolo
 descricao texto | Descrição
 produto_servico >produto_servico | O serviço mais comum
 ativo sim_nao! | Desativado, sai das listas""", nao_repete=[["nome"]]), T("entregavel", "Entregável", """
 cliente >cliente | Para quem é. Vazio é a própria empresa
 setor >setor | O setor, quando é da própria empresa
 marca >marca? | A marca
 projeto >projeto? | O projeto
 produto_servico >produto_servico | O serviço
 tipo >tipo_entrega | O tipo
 titulo texto! | Título
 descricao texto_longo | Descrição
 situacao opcao! (previsto/em_producao/pronto/entregue/cancelado) | Situação
 data_prevista data | Vazia, num item pronto, quer dizer reserva
 entregue_em data_hora | Quando foi entregue
 valido_ate data | Depois disso, a reserva vence
 endereco link | Onde está o arquivo final
 visivel_ao_cliente sim_nao | Aparece para o cliente""", [R("exige", quando={"situacao": "entregue"}, campo="entregue_em"), R("um_destes", campos=["cliente", "setor"])])],
 [("entregas_do_cliente", "O que está previsto ou foi entregue a um cliente num período", ["cliente", "de", "ate", "quantidade"], "seguir", f"select id, titulo, situacao, data_prevista, entregue_em from entregavel where cliente_id=:cliente and {VIVO} and (data_prevista between :de and :ate or date(entregue_em,case when length(entregue_em)>10 then :fuso else '+0 hours' end) between :de and :ate) order by coalesce(data_prevista, entregue_em) limit :quantidade"),
  ("entregas_abertas", "O que falta entregar até uma data", ["ate", "quantidade"], "seguir", f"select id, titulo, cliente_id, situacao, data_prevista from entregavel where {VIVO} and situacao in ('previsto','em_producao','pronto') and data_prevista<=:ate order by data_prevista limit :quantidade"),
  ("reserva", "O que está pronto e sem data", ["hoje", "quantidade"], "seguir", f"select id, titulo, cliente_id, valido_ate from entregavel where {VIVO} and situacao='pronto' and data_prevista is null and (valido_ate is null or valido_ate>=:hoje) order by valido_ate is null, valido_ate limit :quantidade")])
S("contratos", "O acordo firmado, com vigência e itens. As parcelas continuam em Recebimentos.", ["clientes", "propostas", "recebimentos"], [T("contrato", "Contrato", """
 cliente >cliente! | Com quem
 proposta_origem >proposta | A proposta aceita que o originou
 titulo texto! | Título
 estado opcao! (rascunho/vigente/pausado/finalizado/cancelado) | Situação
 inicio data | Início da vigência
 fim data | Fim da vigência
 assinatura_exigida sim_nao! | Precisa de assinatura para valer
 assinado_em data_hora | Quando foi assinado
 documento >documento | O contrato assinado
 visivel_ao_cliente sim_nao | Aparece para o cliente
 motivo_fim texto | Por que terminou ou foi cancelado""", [R("nao_antes", True, campo="fim", de="inicio"), R("exige", True, quando={"estado": ["vigente", "pausado", "finalizado"]}, campo="inicio")], [dict(campos=["proposta_origem"], quando={"proposta_origem": "*"})]),
 T("item_contrato", "Item do contrato", f"""
 contrato >contrato! | O contrato
 item_proposta >item_proposta | De que item da proposta veio
 ordem inteiro! | Posição
 produto_servico >produto_servico | O serviço
 descricao texto! | O que é
 valor dinheiro | Valor, em centavos
 periodicidade opcao ({PERI}) | Vazio é uma vez só""", [R("minimo", True, campo="valor", valor=0)])],
 [("contratos_perto_do_fim", "Os contratos que terminam até uma data", ["hoje", "ate", "quantidade"], "seguir", f"select id, titulo, cliente_id, fim from contrato where {VIVO} and estado in ('vigente','pausado') and fim between :hoje and :ate order by fim limit :quantidade"),
  ("resumo_do_contrato", "O contrato com os itens", ["contrato", "quantidade"], "esperar", "select c.titulo, c.estado, c.inicio, c.fim, i.ordem, i.descricao, i.valor, i.periodicidade from contrato c left join item_contrato i on i.contrato_id=c.id and i.excluido_em is null where c.id=:contrato and c.excluido_em is null order by i.ordem limit :quantidade"),
  ("o_que_falta_no_contrato", "O que impede o contrato de valer. Vazio quer dizer pronto", ["contrato"], "seguir", "select 'falta a data de início' as falta from contrato where id=:contrato and excluido_em is null and inicio is null union all select 'falta a assinatura' from contrato where id=:contrato and excluido_em is null and assinatura_exigida=1 and assinado_em is null union all select 'não tem itens' from contrato where id=:contrato and excluido_em is null and not exists (select 1 from item_contrato where contrato_id=:contrato and excluido_em is null) union all select 'parcela sem data: '||r.descricao from recebimento r where r.origem_tabela='contrato' and r.origem_registro=:contrato and r.vence_em is null and r.situacao='aberto' and r.excluido_em is null limit 50")])
S("medicao", "Confere o que foi prometido e o que foi entregue, e libera a parcela.", ["contratos", "entregas", "recebimentos"], [T("previsao_entrega", "O que o item promete", f"""
 item_contrato >item_contrato! | O item do contrato
 tipo >tipo_entrega | O tipo
 descricao texto | Descrição
 quantidade inteiro! | Quantos
 por_periodo opcao ({PERI}) | Vazio é uma entrega só
 prazo data | Na entrega única
 preferencia_saldo opcao ({AJ}) | Só pré-preenche a decisão""", [R("maior_que", campo="quantidade", valor=0)]), T("medicao", "Medição", """
 item_contrato >item_contrato! | O item medido
 tipo opcao! (periodo/entrega) | De um período, ou de entregas
 periodo texto | O mês, como 2027-01
 quando opcao (data/apos_entrega) | Na medição de entrega: numa data, ou depois das entregas
 data_prevista data | Quando acontece
 situacao opcao! (aberta/fechada) | Situação
 resultado json | Previsto, entregue e extras
 recebimento >recebimento | A parcela que ela libera
 fechada_em data_hora | Quando foi fechada
 fechada_por >ator | Quem fechou""", [R("so_quando", True, quando={"tipo": "periodo"}, campo="periodo"), R("mes", campo="periodo"), R("so_quando", True, quando={"tipo": "entrega"}, campo="quando"), R("exige", True, quando={"quando": "data"}, campo="data_prevista"), R("exige", True, quando={"situacao": "fechada"}, campo="fechada_em"), R("exige", True, quando={"situacao": "fechada"}, campo="fechada_por")], [dict(campos=["item_contrato", "periodo"], quando={"tipo": "periodo"}), dict(campos=["recebimento"], quando={"recebimento": "*"})]),
 T("medicao_espera", "O que a medição espera", """
 medicao >medicao! | A medição
 entregavel >entregavel! | O que precisa ser entregue""", nao_repete=[["medicao", "entregavel"]]), T("ajuste_medicao", "Decisão sobre uma diferença", f"""
 medicao >medicao! | A medição
 tipo >tipo_entrega | De que tipo é a diferença
 quantidade inteiro! | Quanto: mais é sobra, menos é falta
 decisao opcao! ({AJ}) | O que fazer
 justificativa texto_longo | Por quê
 periodo_destino texto | Para que mês passa
 recebimento >recebimento | A cobrança que nasceu daqui""", [R("exige", True, quando={"decisao": "passa"}, campo="periodo_destino"), R("mes", campo="periodo_destino"), R("exige", True, quando={"decisao": "cobra"}, campo="recebimento"), R("exige", True, quando={"decisao": "outra"}, campo="justificativa")]),
 T("entrega_do_pacote", "A que pacote a entrega pertence", """
 entregavel >entregavel! | O entregável
 item_contrato >item_contrato! | O item do contrato
 periodo texto | O mês do pacote
relacao opcao (do_pacote/extra) | Conta no pacote do mês ou é extra. Vazio: entrega única do contrato, ou reserva ainda sem mês
 motivo_extra #motivos_extra | Por que é extra
 ajuste_origem >ajuste_medicao | A decisão que o trouxe de outro mês""", [R("exige", True, quando={"relacao": "extra"}, campo="motivo_extra"), R("mes", campo="periodo")], [["entregavel"]])],
 [("pacote_no_periodo", "Previsto, entregue, extra, o que veio de outro mês e o que falta, por tipo", ["item_contrato", "periodo"], "seguir", """with p as (select tipo_id t, sum(quantidade) q from previsao_entrega where item_contrato_id=:item_contrato and excluido_em is null group by 1), e as (select g.tipo_id t, sum(x.relacao='do_pacote') no_pacote, sum(x.relacao='do_pacote' and g.situacao='entregue') entregue, sum(x.relacao='extra' and g.situacao<>'cancelado') extra, count(x.ajuste_origem_id) veio from entrega_do_pacote x join entregavel g on g.id=x.entregavel_id where x.item_contrato_id=:item_contrato and x.periodo=:periodo and x.excluido_em is null and g.excluido_em is null group by 1) select k.t as tipo, (select nome from tipo_entrega where id=k.t) as nome, coalesce((select q from p where t is k.t),0) as previsto, coalesce((select entregue from e where t is k.t),0) as entregue, coalesce((select extra from e where t is k.t),0) as extra, coalesce((select veio from e where t is k.t),0) as veio_de_outro_mes, coalesce((select q from p where t is k.t),0)+coalesce((select veio from e where t is k.t),0)-coalesce((select entregue from e where t is k.t),0) as faltam from (select t from p union select t from e) k order by 2 limit 50"""),
  ("como_foi_a_medicao", "Como um item foi fechado num mês, com cada decisão", ["item_contrato", "periodo"], "seguir", "select m.situacao, m.fechada_em, m.resultado, a.quantidade, a.decisao, a.justificativa, a.periodo_destino, (select nome from tipo_entrega where id=a.tipo_id) as tipo, (select g.titulo from entrega_do_pacote x join entregavel g on g.id=x.entregavel_id where x.ajuste_origem_id=a.id and x.excluido_em is null) as virou_entrega, (select descricao from recebimento where id=a.recebimento_id) as virou_cobranca from medicao m left join ajuste_medicao a on a.medicao_id=m.id and a.excluido_em is null where m.item_contrato_id=:item_contrato and m.periodo=:periodo and m.excluido_em is null order by a.criado_em limit 50"),
  ("parcelas_esperando_medicao", "As parcelas presas a uma medição, e quantas entregas faltam", ["quantidade"], "seguir", "select r.id, r.descricao, r.valor, m.id as medicao, m.data_prevista, (select count(*) from medicao_espera s join entregavel g on g.id=s.entregavel_id where s.medicao_id=m.id and s.excluido_em is null and g.situacao<>'entregue') as faltam from medicao m join recebimento r on r.id=m.recebimento_id where m.situacao='aberta' and m.excluido_em is null and r.situacao='aberto' order by faltam, m.data_prevista limit :quantidade"),
  ("medicoes_prontas", "As medições que já podem ser fechadas", ["hoje", "quantidade"], "seguir", "select m.id, m.item_contrato_id, m.tipo, m.data_prevista from medicao m where m.situacao='aberta' and m.excluido_em is null and ((m.quando='data' and m.data_prevista<=:hoje) or (m.quando='apos_entrega' and exists (select 1 from medicao_espera s where s.medicao_id=m.id and s.excluido_em is null) and not exists (select 1 from medicao_espera s join entregavel g on g.id=s.entregavel_id where s.medicao_id=m.id and s.excluido_em is null and g.situacao<>'entregue'))) order by m.data_prevista limit :quantidade")])
S("combinados", "O que foi acertado de cada serviço: escopo, prazo e número de revisões.", ["clientes"], [T("combinado", "Combinado", """
 cliente >cliente! | Com quem
 projeto >projeto? | O projeto
 produto_servico >produto_servico | O serviço
 escopo texto_longo! | O que está incluído
 fora_do_escopo texto_longo | O que não está
 prazo data | Até quando
 revisoes inteiro | Quantas revisões estão incluídas
 combinado_em data! | Quando foi acertado""", [R("minimo", campo="revisoes", valor=0)])],
 [("combinado_do_cliente", "O último combinado de cada serviço de um cliente", ["cliente", "quantidade"], "avisar", f"select produto_servico_id, escopo, fora_do_escopo, prazo, revisoes, combinado_em from combinado where cliente_id=:cliente and {VIVO} order by combinado_em desc limit :quantidade")])
S("prospeccao", "Quem a empresa vai procurar, quem já foi contatado e quem respondeu.", ["contatos"], [T("lista_prospeccao", "Lista de prospecção", """
 segmento texto! | Que tipo de cliente
 semana data! | A semana
 meta inteiro | Quantos contatos""", nao_repete=[["segmento", "semana"]]), T("prospect", "Quem procurar", """
 lista >lista_prospeccao! | A lista
 nome texto! | Nome
 instagram texto | Perfil
 telefone texto | Telefone
 motivo texto_longo | Por que faz sentido
 situacao opcao! (sugerido/aprovado/contatado/respondeu/sem_resposta/recusado) | Situação
 motivo_recusa texto | Por que ficou de fora
 contatado_em data | Quando
 contato >contato | O cadastro, depois que respondeu""", [R("exige", quando={"situacao": "respondeu"}, campo="contato"), R("exige", quando={"situacao": "contatado"}, campo="contatado_em")], [dict(campos=["instagram"], quando={"instagram": "*"})])],
 [("prospects_da_lista", "Quem está numa lista", ["lista", "quantidade"], "avisar", f"select id, nome, instagram, telefone, motivo, situacao from prospect where lista_id=:lista and {VIVO} order by nome limit :quantidade"),
  ("ja_procurados", "Quem já foi procurado antes, para não repetir", ["quantidade"], "seguir", f"select nome, instagram from prospect where {VIVO} and situacao<>'sugerido' order by criado_em desc limit :quantidade")])
# ------------------------------------------------------------------ design e mídia
S("formatos_e_limites", "Medida, margem, peso e máximo de letras de cada formato.", [], [T("formato", "Formato", """
 nome texto! | Feed retrato, story, cartão de visita
 canal texto | Onde é usado
 largura decimal | Largura
 altura decimal | Altura
 unidade opcao (px/mm) | Pixels ou milímetros
 margem decimal | Margem de segurança
 peso_maximo_kb inteiro | Peso máximo do arquivo
 maximo_letras inteiro | Máximo de letras do texto
 observacao texto_longo | Outras regras
 conferido_em data | Quando a medida foi conferida""", [R("maior_que", campo="largura", valor=0), R("maior_que", campo="altura", valor=0), R("juntos", campos=["largura", "altura"])], [["nome"]])],
 [("medidas_do_formato", "As medidas e os limites de um formato", ["nome"], "esperar", f"select nome, canal, largura, altura, unidade, margem, peso_maximo_kb, maximo_letras, observacao from formato where nome=:nome and {VIVO} limit 1")])
S("sistemas_visuais", "Cores, fontes, logo, grid e o arquivo-modelo de cada formato, por marca.", ["marcas"], [T("sistema_visual", "Sistema visual", """
 marca >marca! | A marca
 uso opcao! (base/digital/impresso) | Para que serve
 situacao opcao! (rascunho/aprovado/antigo) | Situação
 fontes json | Fontes e tamanhos
 cores json | Cores, com o código
 logo link | O logo
 grid texto_longo | Grid e margens
 efeitos texto_longo | Efeitos e estilo de imagem
 componentes texto_longo | Botões, cartões e ícones
 arquivo_mestre link | O arquivo de design
 aprovado_em data | Quando foi aprovado""", [R("exige", quando={"situacao": "aprovado"}, campo="aprovado_em")], [dict(campos=["marca", "uso"], quando={"situacao": "aprovado"})]), T("arquivo_modelo", "Arquivo-modelo", """
 sistema_visual >sistema_visual! | O sistema visual
 formato >formato? | O formato
 nome texto! | Nome
 endereco link! | O arquivo para copiar""", nao_repete=[["sistema_visual", "nome"]])],
 [("sistema_visual_da_marca", "O sistema visual aprovado de uma marca", ["marca", "uso"], "esperar", f"select uso, fontes, cores, logo, grid, efeitos, componentes, arquivo_mestre from sistema_visual where marca_id=:marca and uso=:uso and situacao='aprovado' and {VIVO} limit 1"),
  ("modelos_da_marca", "Os arquivos-modelo de uma marca", ["marca", "quantidade"], "avisar", "select a.nome, a.endereco, s.uso from arquivo_modelo a join sistema_visual s on s.id=a.sistema_visual_id where s.marca_id=:marca and s.situacao='aprovado' and a.excluido_em is null and s.excluido_em is null order by a.nome limit :quantidade")])
S("acervo_visual", "Imagens da empresa e dos clientes, de onde vieram e onde já foram usadas. Guarda também as filas de referências.", ["marcas"], [T("imagem_acervo", "Imagem", """
 marca >marca | De que marca. Vazio serve para todas
 titulo texto! | O que mostra
 endereco link! | Onde está
 origem opcao! (gerada/banco/cliente/propria) | De onde veio
 pedido_usado texto_longo | O texto usado para gerar
 licenca texto | O que pode e o que não pode
 pessoas_autorizaram sim_nao | Se aparece gente, há autorização""", [R("exige", quando={"origem": "gerada"}, campo="pedido_usado")]), T("uso_imagem", "Onde a imagem foi usada", """
 imagem >imagem_acervo! | A imagem
 peca registro! | Em que peça
 usada_em data! | Quando"""), T("referencia", "Referência", """
 fila texto! | O nome da fila. Cada fila é de um processo, e elas não se misturam
 endereco link! | A referência
 por_que texto_longo | O que tem de bom nela
 situacao opcao! (na_fila/usada/descartada) | Situação""", nao_repete=[["fila", "endereco"]])],
 [("imagens_da_marca", "As imagens de uma marca, com a última vez que cada uma apareceu", ["marca", "quantidade"], "seguir", "select i.id, i.titulo, i.endereco, i.origem, (select max(usada_em) from uso_imagem u where u.imagem_id=i.id and u.excluido_em is null) as ultima_vez from imagem_acervo i where i.marca_id=:marca and i.excluido_em is null order by ultima_vez is not null, ultima_vez limit :quantidade"),
  ("proximas_referencias", "As próximas de uma fila", ["fila", "quantidade"], "seguir", f"select id, endereco, por_que from referencia where fila=:fila and situacao='na_fila' and {VIVO} order by criado_em limit :quantidade")])
S("midia_e_gravacoes", "Gravações, a transcrição com os tempos e os cortes.", ["clientes"], [T("gravacao", "Gravação", """
 cliente >cliente | De quem é. Vazio é a própria empresa
 titulo texto! | O que é
 endereco link! | Onde está
 gravada_em data | Quando
 duracao_segundos inteiro | Duração
 autorizacao sim_nao | Quem aparece autorizou
 transcricao json | O texto, com os tempos""", [R("minimo", campo="duracao_segundos", valor=0)]), T("corte", "Corte", """
 gravacao >gravacao! | A gravação
 de_segundo decimal! | Começo
 ate_segundo decimal! | Fim
 motivo opcao! (silencio/vicio_de_fala/repeticao/fora_do_tema/outro) | Por que sai
 aceito sim_nao | Você confirmou""", [R("minimo", campo="de_segundo", valor=0), R("nao_antes", campo="ate_segundo", de="de_segundo")])],
 [("cortes_da_gravacao", "Os cortes de uma gravação, na ordem", ["gravacao", "quantidade"], "seguir", f"select de_segundo, ate_segundo, motivo, aceito from corte where gravacao_id=:gravacao and {VIVO} order by de_segundo limit :quantidade")])
S("redes_sociais", "Pilares, tipos, regras de alternância e o que já foi publicado, por marca.", ["marcas", "entregas"], [T("perfil_social", "Perfil", """
 marca >marca! | A marca
 rede #redes! | A rede
 perfil texto! | O endereço do perfil
 ativo sim_nao! | A empresa cuida deste perfil""", nao_repete=[["rede", "perfil"]]), T("tipo_conteudo", "Tipo de conteúdo", """
 marca >marca! | A marca
 nome texto! | Nome
 descricao texto | Descrição, com um exemplo""", nao_repete=[["marca", "nome"]]), T("pilar", "Pilar", """
 marca >marca! | A marca
 nome texto! | O tema
 descricao texto | Descrição
 proporcao_alvo decimal | Que parte dos posts, de 0 a 100""", [R("entre", campo="proporcao_alvo", de=0, ate=100)], [["marca", "nome"]]), T("regra_alternancia", "Regra de alternância", """
 marca >marca! | A marca
 regra opcao! (nao_repetir_tipo_seguido/nao_repetir_pilar_seguido) | Que regra
 parametros json | Parâmetros
 ativa sim_nao! | Desligada, não avisa""", nao_repete=[["marca", "regra"]]), T("tipo_que_publica", "Tipos de entrega que viram publicação", """
 tipo >tipo_entrega! | O tipo de entrega""", nao_repete=[["tipo"]]), T("publicacao", "Publicação", """
 entregavel >entregavel! | O entregável
 marca >marca! | A marca
 rede #redes! | A rede
 perfil >perfil_social | O perfil
 tipo_conteudo >tipo_conteudo | O tipo
 pilar >pilar | O pilar
 gancho texto | O gancho escolhido
 legenda texto_longo | A legenda
 descricao_visual texto_longo | O que a imagem mostra
 link_publicacao link | O endereço do post
 metricas json | Curtidas, comentários, salvos e o que mais a empresa quiser
 metricas_em data_hora | Quando foram lidas""", [R("juntos", campos=["metricas", "metricas_em"])], [["entregavel"]])],
 [("estrategia_da_marca", "Os tipos, os pilares e as regras de uma marca", ["marca"], "esperar", "select 'tipo' as item, nome, descricao, null as alvo from tipo_conteudo where marca_id=:marca and excluido_em is null union all select 'pilar', nome, descricao, proporcao_alvo from pilar where marca_id=:marca and excluido_em is null union all select 'regra', regra, parametros, null from regra_alternancia where marca_id=:marca and ativa=1 and excluido_em is null limit 60"),
  ("ultimas_publicacoes", "O que a marca publicou por último, para não repetir", ["marca", "quantidade"], "seguir", "select e.titulo, p.gancho, p.descricao_visual, p.link_publicacao, t.nome as tipo, l.nome as pilar, e.entregue_em, p.metricas from publicacao p join entregavel e on e.id=p.entregavel_id left join tipo_conteudo t on t.id=p.tipo_conteudo_id left join pilar l on l.id=p.pilar_id where p.marca_id=:marca and p.excluido_em is null and e.situacao='entregue' order by e.entregue_em desc limit :quantidade"),
  ("quebra_de_alternancia", "Os posts seguidos que repetem o tipo ou o pilar, contra a regra da marca", ["marca", "de", "ate", "quantidade"], "seguir", "with f as (select e.id, e.titulo, coalesce(e.data_prevista,date(e.entregue_em,case when length(e.entregue_em)>10 then :fuso else '+0 hours' end)) as dia, p.tipo_conteudo_id as tp, p.pilar_id as pl from publicacao p join entregavel e on e.id=p.entregavel_id where p.marca_id=:marca and p.excluido_em is null and e.excluido_em is null and e.situacao<>'cancelado'), s as (select id, titulo, dia, tp, pl, lag(tp) over (order by dia,id) as tp0, lag(pl) over (order by dia,id) as pl0 from f where dia is not null) select titulo, dia, case when tp=tp0 and exists (select 1 from regra_alternancia where marca_id=:marca and regra='nao_repetir_tipo_seguido' and ativa=1 and excluido_em is null) then 'repete o tipo' else 'repete o pilar' end as problema from s where dia between :de and :ate and ((tp=tp0 and exists (select 1 from regra_alternancia where marca_id=:marca and regra='nao_repetir_tipo_seguido' and ativa=1 and excluido_em is null)) or (pl=pl0 and exists (select 1 from regra_alternancia where marca_id=:marca and regra='nao_repetir_pilar_seguido' and ativa=1 and excluido_em is null))) order by dia limit :quantidade")])
# ------------------------------------------------------------------ atendimento
S("formularios_e_briefings", "Perguntas prontas por serviço e as respostas de cada pessoa.", ["contatos"], [T("formulario", "Formulário", """
 nome texto! | Nome
 produto_servico >produto_servico | O serviço
 perguntas json! | Chave, texto, tipo, se é obrigatória e que campo do cadastro preenche
 ativo sim_nao! | Em uso""", nao_repete=[["nome"]]), T("resposta_formulario", "Resposta", """
 formulario >formulario! | O formulário
 contato >contato! | Quem respondeu
 projeto >projeto? | O projeto
 respostas json! | As respostas
 preenchida_por opcao! (cliente/empresa) | Quem digitou
 enviada_em data_hora | Quando""")],
 [("respostas_do_contato", "As últimas respostas de uma pessoa a cada formulário", ["contato", "quantidade"], "esperar", "select f.nome, r.respostas, r.enviada_em from resposta_formulario r join formulario f on f.id=r.formulario_id where r.contato_id=:contato and r.excluido_em is null order by r.enviada_em desc limit :quantidade")])
S("area_do_cliente", "O que o cliente vê e comenta. O endereço para ele entrar é outro projeto.", ["entregas"], [T("modelo_pagina", "Modelo de página", """
 nome texto! | Nome
 tipo opcao! (envelope/proposta/boas_vindas) | Que página
 produto_servico >produto_servico | Vazio vale para todos
 conteudo json! | Os blocos""", nao_repete=[["nome"]]), T("comentario", "Comentário", """
 entregavel >entregavel! | Sobre o quê
 autor >ator! | Quem escreveu
 texto texto_longo! | O comentário
 pede_revisao sim_nao! | Pede mudança
 resolvido_em data_hora | Quando foi resolvido""")],
 [("comentarios_abertos", "Os comentários de um entregável que ainda não foram resolvidos", ["entregavel", "quantidade"], "seguir", f"select texto, pede_revisao, criado_em from comentario where entregavel_id=:entregavel and resolvido_em is null and {VIVO} order by criado_em limit :quantidade")])
# ------------------------------------------------------------------ operação
S("problemas_encontrados", "Cada problema achado numa revisão: grave ou sugestão, e se foi resolvido.", [], [T("problema", "Problema", """
 peca registro | Onde foi achado
 tipo texto! | Que tipo de problema, em poucas palavras
 gravidade opcao! (grave/sugestao) | Grave impede de seguir
 onde texto | O lugar exato
 motivo texto_longo! | Por que é um problema
 situacao opcao! (aberto/resolvido/aceito_assim) | Situação
 resolvido_em data_hora | Quando""", [R("exige", quando={"situacao": "resolvido"}, campo="resolvido_em")])],
 [("problemas_que_se_repetem", "Os tipos de problema mais frequentes num período", ["de", "ate", "quantidade"], "seguir", f"select tipo, gravidade, count(*) as vezes from problema where {VIVO} and date(criado_em,case when length(criado_em)>10 then :fuso else '+0 hours' end) between :de and :ate group by tipo, gravidade order by vezes desc, tipo limit :quantidade")])
S("capacidade", "Quantas horas cada pessoa tem em cada semana.", [], [T("semana_capacidade", "Capacidade da semana", """
 semana data! | O primeiro dia da semana
 pessoa >ator! | Quem
 horas decimal! | Horas disponíveis
 observacao texto | Folgas e compromissos de fora""", [R("entre", campo="horas", de=0, ate=168)], [["semana", "pessoa"]])],
 [("horas_da_semana", "As horas disponíveis num período", ["de", "ate", "quantidade"], "avisar", f"select semana, pessoa_id, horas, observacao from semana_capacidade where {VIVO} and semana between :de and :ate order by semana limit :quantidade")])
# ------------------------------------------------------------------ estratégia
S("reunioes_e_decisoes", "O que foi conversado, o que foi decidido e o que ficou em aberto.", [], [T("reuniao", "Reunião", """
 momento data_hora! | Quando
 assunto texto! | Assunto
 estado opcao! (aberta/encerrada) | Situação
 briefing_usado json | O que o sistema mostrou no começo
 ata texto_longo | A ata
 sugestao >sugestao | O que ela propôs mudar
 compromisso >compromisso | O compromisso na agenda""", [R("exige", quando={"estado": "encerrada"}, campo="ata")], [dict(campos=["sugestao"], quando={"sugestao": "*"}), dict(campos=["compromisso"], quando={"compromisso": "*"})]), T("decisao", "Decisão", """
 texto texto_longo! | A decisão
 motivo texto_longo | Por quê
 estado opcao! (proposta/validada/substituida) | Situação
 reuniao >reuniao | Onde foi tomada
 substituida_por >decisao | A que entrou no lugar
 sobre registro | Sobre que cliente, projeto ou processo""", [R("so_quando", quando={"estado": "substituida"}, campo="substituida_por"), R("nao_aponta_para_si", campo="substituida_por")], [dict(campos=["substituida_por"], quando={"substituida_por": "*"})]), T("pergunta_aberta", "Pergunta em aberto", """
 texto texto_longo! | A pergunta
 estado opcao! (aberta/respondida/descartada) | Situação
 reuniao >reuniao | Onde surgiu
 resposta texto_longo | A resposta
 respondida_em data_hora | Quando""", [R("exige", quando={"estado": "respondida"}, campo="resposta"), R("exige", quando={"estado": "respondida"}, campo="respondida_em")])],
 [("perguntas_abertas", "O que ficou sem resposta", ["quantidade"], "seguir", f"select id, texto, criado_em from pergunta_aberta where estado='aberta' and {VIVO} order by criado_em limit :quantidade"),
  ("decisoes_que_valem", "As decisões que estão valendo, as mais novas primeiro", ["quantidade"], "seguir", f"select texto, motivo, criado_em from decisao where estado='validada' and {VIVO} order by criado_em desc limit :quantidade"),
  ("ultima_reuniao", "A última reunião e a ata", [], "seguir", f"select momento, assunto, ata from reuniao where estado='encerrada' and {VIVO} order by momento desc limit 1")])
IND = "leads_novos/propostas_enviadas/negociacoes_ganhas/negociacoes_perdidas/valor_ganho_centavos/recebido_centavos/em_atraso_centavos/entregues/entregues_no_prazo/extras/tarefas_concluidas_voce/tarefas_concluidas_agente/falhas_agente"
S("metas_e_indicadores", "Os números de cada mês fechado e as metas.", ["leads", "propostas", "negociacoes", "recebimentos"], [T("indicador", "Indicador", """
 nome texto! | O nome curto
 rotulo texto! | Como aparece na tela
 unidade opcao! (quantidade/centavos/percentual) | O que o número mede
 ligado sim_nao! | Entra no fechamento""", nao_repete=[["nome"]]), T("indicador_mensal", "Número do mês", """
 periodo texto! | O mês, como 2027-01
 indicador >indicador! | Qual número
 recorte opcao! (total/funil/servico/cliente) | Do mês inteiro ou de uma parte
 recorte_registro texto | De qual funil, serviço ou cliente
 rotulo texto | O nome dessa parte no dia do fechamento
 valor inteiro! | O número""", [R("mes", True, campo="periodo"), R("so_quando", True, quando={"recorte": ["funil", "servico", "cliente"]}, campo="recorte_registro")], [dict(campos=["periodo", "indicador"], quando={"recorte": "total"}), dict(campos=["periodo", "indicador", "recorte", "recorte_registro"], quando={"recorte_registro": "*"})]), T("meta", "Meta", """
 periodo texto! | O mês
 indicador >indicador! | Qual número
 alvo inteiro! | Onde quer chegar""", [R("mes", campo="periodo")], [["periodo", "indicador"]])],
 [("meses_fechados", "Os últimos meses fechados de um indicador", ["indicador", "quantidade"], "seguir", "select m.periodo, m.valor, (select alvo from meta a where a.indicador_id=m.indicador_id and a.periodo=m.periodo and a.excluido_em is null) as alvo from indicador_mensal m join indicador i on i.id=m.indicador_id where i.nome=:indicador and m.recorte='total' and m.excluido_em is null order by m.periodo desc limit :quantidade"),
  ("numeros_do_comercial", "Leads, propostas e negociações de um período", ["de", "ate"], "seguir", "select 'leads_novos' as indicador, count(*) as valor from lead where excluido_em is null and date(criado_em,case when length(criado_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'propostas_enviadas', count(*) from proposta where excluido_em is null and versao=1 and date(enviada_em,case when length(enviada_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'negociacoes_ganhas', count(*) from negociacao where excluido_em is null and situacao='ganha' and date(fechada_em,case when length(fechada_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'negociacoes_perdidas', count(*) from negociacao where excluido_em is null and situacao='perdida' and date(fechada_em,case when length(fechada_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'valor_ganho_centavos', coalesce(sum(valor_estimado),0) from negociacao where excluido_em is null and situacao='ganha' and date(fechada_em,case when length(fechada_em)>10 then :fuso else '+0 hours' end) between :de and :ate limit 10"),
  ("numeros_do_financeiro", "O que entrou no período e o que está atrasado no fim dele", ["de", "ate"], "seguir", "select 'recebido_centavos' as indicador, coalesce(sum(valor),0) as valor from recebimento where excluido_em is null and situacao='recebido' and date(recebido_em,case when length(recebido_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'em_atraso_centavos', coalesce(sum(valor),0) from recebimento where excluido_em is null and situacao='aberto' and vence_em<=:ate limit 10"),
  ("numeros_do_trabalho", "Etapas concluídas por você e pelo agente, e falhas", ["de", "ate"], "seguir", "select 'tarefas_concluidas_voce' as indicador, count(*) as valor from etapa where estado='concluida' and quem='pessoa' and date(concluida_em,case when length(concluida_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'tarefas_concluidas_agente', count(*) from etapa where estado='concluida' and quem='agente' and date(concluida_em,case when length(concluida_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'falhas_agente', count(*) from execucao where resultado='falhou' and date(fim,case when length(fim)>10 then :fuso else '+0 hours' end) between :de and :ate limit 10")])
LIVRES["entregas"]["pecas"].append(dict(LIVRES["entregas"]["pecas"][1], nome="numeros_da_producao", faz="O que foi entregue no período, e o que saiu no prazo", recebe=[dict(chave=k, tipo="texto" if k == "fuso" else "data", obrigatoria=True) for k in ("de", "ate", "fuso")], limite=10, consulta="select 'entregues' as indicador, count(*) as valor from entregavel where excluido_em is null and situacao='entregue' and date(entregue_em,case when length(entregue_em)>10 then :fuso else '+0 hours' end) between :de and :ate union all select 'entregues_no_prazo', count(*) from entregavel where excluido_em is null and situacao='entregue' and date(entregue_em,case when length(entregue_em)>10 then :fuso else '+0 hours' end) between :de and :ate and (data_prevista is null or date(entregue_em,case when length(entregue_em)>10 then :fuso else '+0 hours' end)<=data_prevista) limit 10"))
LIVRES["medicao"]["pecas"].append(dict(LIVRES["medicao"]["pecas"][1], nome="extras_do_periodo", faz="Quantas entregas extras houve num mês", recebe=[dict(chave="periodo", tipo="texto", obrigatoria=True)], limite=1, precisa=[dict(tipo="tabelas", conexao="entrega_do_pacote", acao="ler")], consulta="select 'extras' as indicador, count(*) as valor from entrega_do_pacote where excluido_em is null and relacao='extra' and periodo=:periodo limit 1"))
def _conta(ap, nome, fn, tabs): return dict(apelido=ap, nome=nome, quem="funcao", funcao=fn, recebe={"de": "{{recebe.de}}", "ate": "{{recebe.ate}}", "fuso": "{{empresa.fuso}}"}, conexoes=dict(tabelas=[dict(conexao=t, acoes=["ler"]) for t in tabs]), entrega=[dict(chave="linhas", tipo="lista")])
LIVRES["metas_e_indicadores"]["pecas"].append(dict(peca="processo", nome="fechar_mes", setor="Estratégia", descricao="Calcula os números do mês, você confere e eles ficam guardados. Refazer um mês é rodar de novo: os antigos ficam no histórico.",
    recebe=[dict(chave=k, tipo=t, obrigatoria=True) for k, t in (("periodo", "texto"), ("de", "data"), ("ate", "data"))], etapas=[
        _conta("comercial", "Contar leads, propostas e negociações", "numeros_do_comercial", ["lead", "proposta", "negociacao"]), _conta("financeiro", "Somar o que entrou e o que atrasou", "numeros_do_financeiro", ["recebimento"]), _conta("trabalho", "Contar etapas e falhas", "numeros_do_trabalho", ["etapa", "execucao"]),
        dict(apelido="conferir", nome="Conferir os números do mês", quem="pessoa", ponto=True, itens_validacao=["Os números fazem sentido", "O que foi registrado com atraso já entrou"], recebe={"comercial": "{{comercial.linhas}}", "financeiro": "{{financeiro.linhas}}", "trabalho": "{{trabalho.linhas}}"}, entrega=[dict(chave=k, tipo="lista") for k in ("comercial", "financeiro", "trabalho")]),
        dict(apelido="guardar", nome="Guardar os números", quem="funcao", funcao="gravar", recebe={"periodo": "{{recebe.periodo}}", "comercial": "{{conferir.comercial}}", "financeiro": "{{conferir.financeiro}}", "trabalho": "{{conferir.trabalho}}"}, conexoes=dict(tabelas=[dict(conexao="indicador_mensal", acoes=["gravar"])]), entrega=[dict(chave="quantos", tipo="numero")])]))
# ------------------------------------------------------------------ fichas dos outros: para que serve e quando usar
FICHAS = {
 "Objeções": ("O que as pessoas alegam para não comprar e a resposta que funciona", "Quando o mesmo motivo de perda aparece várias vezes"), "Pedidos": ("Venda de balcão ou de loja, com itens e entrega", "Quando a venda não passa por proposta"),
 "Público": ("Grupos de clientes, com dores e desejos", "Quando a marca fala com públicos bem diferentes"), "Ofertas e mensagens": ("O que se vende para cada público e com que frase", "Quando há mais de uma campanha ao mesmo tempo"), "Campanhas e anúncios": ("Verba, criativos, público e resultado de cada anúncio", "Quando houver anúncio pago toda semana"), "Site e blog": ("Páginas, textos, palavras de busca e datas", "Quando o site recebe conteúdo novo com frequência"), "Listas e envios": ("Quem recebe e-mails ou mensagens, e o que já recebeu", "Quando houver envio para muitas pessoas. Precisa guardar o consentimento"), "Experimentos": ("O que se testou, o que se esperava e o que aconteceu", "Quando se compara versões de anúncio, página ou processo"),
 "Atendimento": ("Pedidos e reclamações, com prazo de resposta", "Quando chegam muitos pedidos por semana"), "Satisfação": ("Nota e comentário depois de cada entrega", "Quando houver entregas suficientes para comparar"), "Agendamentos": ("Horários marcados por clientes, com vagas", "Quando o cliente escolhe o horário"),
 "Estoque": ("Quantidade de cada item, entradas e saídas", "Quando há material físico"), "Compras": ("O que pedir, a quem e quando chega", "Junto com Estoque ou Fornecedores"), "Equipamentos": ("Máquinas, manutenção e quem está usando", "Quando parar uma máquina para o trabalho"), "Vistorias e campo": ("Visita, fotos, medidas e o que foi achado", "Quando o trabalho acontece fora"),
 "Linguagem": ("Termos, jeito de escrever e exemplos aprovados", "Quando há muitos textos do mesmo tipo"), "Casos e provas": ("Resultados, depoimentos e autorização de uso", "Quando a venda precisa mostrar trabalhos feitos"), "Normas": ("Leis e normas que valem, com versão e trechos usados", "Quando um documento precisa citar a regra certa"), "Guias e consulta": ("Passo a passo e respostas internas", "Quando a mesma dúvida volta"),
 "Sistemas e versões": ("Cada sistema, a versão e o que mudou", "Quando a empresa mantém software"), "Requisitos e testes": ("O que o sistema precisa fazer e como se confere", "Junto com Sistemas e versões"), "Biblioteca de código": ("Trechos prontos, com linguagem e exemplo", "Quando o mesmo código é refeito"), "Erros resolvidos": ("O erro, a causa e a solução", "Quando o mesmo erro volta"), "Arquitetura": ("As partes de um sistema e as escolhas feitas", "Quando várias pessoas ou agentes mexem no mesmo sistema"), "Integrações": ("Que sistema conversa com qual, e o que passa", "Quando há mais de dois sistemas ligados"),
 "Apostas de crescimento": ("Ideias grandes, com custo, retorno esperado e decisão", "Quando há mais ideias do que tempo"), "Mercado e concorrentes": ("Quem disputa o mesmo cliente, preço e novidades", "Quando preço ou oferta dependem disso"), "Riscos": ("O que pode dar errado, a chance e o plano", "Quando um projeto tem prazo ou dinheiro alto"),
 "Financeiro": ("Contas a pagar, bancos e fluxo de caixa", "Quando Recebimentos não bastar. Decidido por você: só como livre, desligado"), "Obrigações e vencimentos": ("Impostos, licenças e taxas, com data", "Quando perder um prazo gera multa"), "Contas e acessos": ("Que contas a empresa tem e quem usa. Nunca a senha", "Quando mais de uma pessoa usa as mesmas contas"), "Recrutamento": ("Vagas, candidatos e fases", "Quando há vaga aberta"), "Treinamento": ("O que cada pessoa precisa aprender e já aprendeu", "Quando entra gente nova"),
}
