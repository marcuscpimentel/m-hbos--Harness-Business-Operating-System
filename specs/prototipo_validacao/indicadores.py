"""Os indicadores do fechamento mensal (D-046): o que cada um conta e como se calcula.

É a definição de referência. No sistema, cada indicador vira uma função do núcleo (D-036) com esta mesma conta;
o fechamento grava o resultado em indicador_mensal, uma linha por número.

Regras de contagem (D-046, resposta do usuário na Q-087):
- produção conta pela data da entrega (entregue_em);
- financeiro conta pela data em que o dinheiro foi recebido (paga_em): um produto terminado no dia 31 entra na produção
  daquele mês, e o dinheiro dele entra no mês em que chegar; o atraso de pagamento aparece em em_atraso_centavos;
- comercial conta pela data em que a negociação fechou (fechada_em) ou a proposta foi enviada (enviada_em).

Parâmetros de cada consulta: :ini (primeiro dia do mês), :fim (primeiro dia do mês seguinte) e :corte (o dia do
fechamento; no mês em andamento, hoje), usado só no atraso. Todas leem só o mês, pelos índices (MODELO_FISICO.md, F-09).
O mês em andamento usa as mesmas contas, calculadas na hora (pergunta P29).
"""

# (indicador, grupo, o que conta, recorte além do total, SQL do total, SQL por recorte -> (recorte_id, rotulo, valor))
_GANHA = "FROM oportunidade o WHERE o.situacao = '{s}' AND o.fechada_em >= :ini AND o.fechada_em < :fim AND o.excluido_em IS NULL"
# "+e.situacao": sem estatísticas, o planejador preferiria o índice por situação, que leria os entregues de todos os tempos
_ENTREGUE = ("FROM entregavel e WHERE +e.situacao = 'entregue' AND e.entregue_em >= :ini AND e.entregue_em < :fim AND e.excluido_em IS NULL")
_RECEBIDO = ("FROM parcela pa JOIN contrato ct ON ct.id = pa.contrato_id JOIN contato c ON c.id = ct.contato_id "
             "WHERE pa.contrato_id IS NOT NULL AND pa.paga = 1 AND pa.paga_em >= :ini AND pa.paga_em < :fim AND pa.excluido_em IS NULL")
# em atraso no dia do corte (o dia do fechamento; no mês em andamento, hoje): venceu antes dele e não tinha sido paga até ele
_ATRASO = ("FROM (SELECT * FROM parcela WHERE contrato_id IS NOT NULL AND paga = 0 AND prazo < :corte AND excluido_em IS NULL "
           "      UNION ALL SELECT * FROM parcela WHERE contrato_id IS NOT NULL AND paga = 1 AND paga_em >= :corte AND prazo < :corte AND excluido_em IS NULL) pa "
           "JOIN contrato ct ON ct.id = pa.contrato_id JOIN contato c ON c.id = ct.contato_id")
# "+h.entidade": o + impede o planejador de usar o índice por entidade, que leria o histórico de todas as tarefas de todos
# os tempos; assim ele usa o índice do momento e lê só o mês (MODELO_FISICO.md §6, ordem fixa)
_TAREFA = ("FROM evento_historico h WHERE h.momento >= :ini AND h.momento < :fim AND +h.entidade = 'tarefa' AND h.acao IN ('criar', 'alterar') "
           "AND json_extract(h.depois, '$.estado') = '{e}'")
_CLIENTE = "coalesce(c.empresa, c.instagram, c.nome_pessoa)"
# o lado do pacote do entregável fica do lado do contrato (D-058)
_PACOTE = "JOIN entregavel_pacote ep ON ep.entregavel_id = e.id AND ep.excluido_em IS NULL"

INDICADORES = [
    ("leads_novos", "comercial", "Contatos externos cadastrados no mês", None,
     "SELECT count(*) FROM contato WHERE tipo = 'externo' AND criado_em >= :ini AND criado_em < :fim AND excluido_em IS NULL", None),
    ("propostas_enviadas", "comercial", "Propostas (cada versão) enviadas no mês", None,
     "SELECT count(*) FROM proposta WHERE enviada_em >= :ini AND enviada_em < :fim AND excluido_em IS NULL", None),
    ("negociacoes_ganhas", "comercial", "Negociações ganhas no mês", "funil",
     "SELECT count(*) " + _GANHA.format(s="ganha"),
     "SELECT o.funil_id, f.nome, count(*) " + _GANHA.format(s="ganha").replace("FROM oportunidade o", "FROM oportunidade o JOIN funil f ON f.id = o.funil_id") + " GROUP BY o.funil_id"),
    ("negociacoes_perdidas", "comercial", "Negociações perdidas no mês", "funil",
     "SELECT count(*) " + _GANHA.format(s="perdida"),
     "SELECT o.funil_id, f.nome, count(*) " + _GANHA.format(s="perdida").replace("FROM oportunidade o", "FROM oportunidade o JOIN funil f ON f.id = o.funil_id") + " GROUP BY o.funil_id"),
    ("valor_ganho_centavos", "comercial", "Valor estimado das negociações ganhas no mês", "funil",
     "SELECT coalesce(sum(o.valor_estimado), 0) " + _GANHA.format(s="ganha"),
     "SELECT o.funil_id, f.nome, coalesce(sum(o.valor_estimado), 0) " + _GANHA.format(s="ganha").replace("FROM oportunidade o", "FROM oportunidade o JOIN funil f ON f.id = o.funil_id") + " GROUP BY o.funil_id"),
    ("recebido_centavos", "financeiro", "Dinheiro recebido no mês (parcelas de contrato pagas no mês, pela data do pagamento)", "contato",
     "SELECT coalesce(sum(pa.valor), 0) " + _RECEBIDO,
     f"SELECT ct.contato_id, {_CLIENTE}, sum(pa.valor) " + _RECEBIDO + " GROUP BY ct.contato_id"),
    ("em_atraso_centavos", "financeiro", "Parcelas vencidas e não pagas no dia do fechamento", "contato",
     "SELECT coalesce(sum(pa.valor), 0) " + _ATRASO,
     f"SELECT ct.contato_id, {_CLIENTE}, sum(pa.valor) " + _ATRASO + " GROUP BY ct.contato_id"),
    ("entregues", "produção", "Entregáveis entregues no mês, pela data da entrega", "servico",
     "SELECT count(*) " + _ENTREGUE,
     "SELECT e.servico_id, sv.nome, count(*) " + _ENTREGUE.replace("FROM entregavel e", "FROM entregavel e JOIN servico sv ON sv.id = e.servico_id") + " GROUP BY e.servico_id"),
    ("entregues_no_prazo", "produção", "Dos entregues no mês, os que saíram até a data prevista", "servico",
     "SELECT count(*) " + _ENTREGUE + " AND substr(e.entregue_em, 1, 10) <= e.data_prevista",
     "SELECT e.servico_id, sv.nome, count(*) " + _ENTREGUE.replace("FROM entregavel e", "FROM entregavel e JOIN servico sv ON sv.id = e.servico_id")
     + " AND substr(e.entregue_em, 1, 10) <= e.data_prevista GROUP BY e.servico_id"),
    ("extras", "produção", "Entregáveis extras (fora do pacote) entregues no mês", "contato",
     "SELECT count(*) " + _ENTREGUE.replace("FROM entregavel e", "FROM entregavel e " + _PACOTE) + " AND ep.relacao_pacote = 'extra'",
     f"SELECT e.dono_id, {_CLIENTE}, count(*) " + _ENTREGUE.replace("FROM entregavel e", "FROM entregavel e " + _PACOTE + " JOIN contato c ON c.id = e.dono_id")
     + " AND ep.relacao_pacote = 'extra' GROUP BY e.dono_id"),
    ("tarefas_concluidas_voce", "produção", "Tarefas que você concluiu no mês", None, "SELECT count(*) " + _TAREFA.format(e="concluida"), None),
    ("tarefas_concluidas_agente", "produção", "Tarefas que o agente concluiu no mês", None, "SELECT count(*) " + _TAREFA.format(e="concluida_por_ia"), None),
    ("falhas_agente", "produção", "Execuções do agente que falharam no mês (a tarefa volta para a fila até esgotar as tentativas da IA e depois vai para você, D-054)", None,
     "SELECT count(*) FROM execucao e JOIN ator a ON a.id = e.ator_id WHERE a.tipo = 'agente' AND e.resultado = 'falhou' "
     "AND e.inicio >= :ini AND e.inicio < :fim AND e.excluido_em IS NULL", None),
]


def limites(periodo):
    a, m = int(periodo[:4]), int(periodo[5:7])
    a2, m2 = (a + 1, 1) if m == 12 else (a, m + 1)
    return f"{a:04d}-{m:02d}-01", f"{a2:04d}-{m2:02d}-01"


def calcular(con, periodo, ligados=None, corte=None):
    """Calcula os indicadores de um mês. Devolve [(indicador, recorte, recorte_id, rotulo, valor)]."""
    ini, fim = limites(periodo)
    p = {"ini": ini, "fim": fim, "corte": corte or fim}
    out = []
    for ind, _, _, recorte, sql_total, sql_recorte in INDICADORES:
        if ligados is not None and ind not in ligados:
            continue
        out.append((ind, "total", None, None, int(con.execute(sql_total, p).fetchone()[0] or 0)))
        if recorte:
            out += [(ind, recorte, rid, rot, int(v or 0)) for rid, rot, v in con.execute(sql_recorte, p).fetchall()]
    return out


def fechar_mes(con, periodo, quando, por="at_sistema", ins=None):
    """Grava o fechamento de um mês. Com ins (o Banco.ins do protótipo), cada linha vai também para o histórico."""
    linhas = calcular(con, periodo)
    for ind, rec, rid, rot, valor in linhas:
        id_ = f"im_{periodo}_{ind}" + (f"_{rid}" if rid else "")
        cols = dict(periodo=periodo, indicador=ind, recorte=rec, recorte_id=rid, rotulo=rot, valor=valor)
        if ins:
            ins("indicador_mensal", id_, em=quando, por=por, **cols)
        else:
            con.execute("INSERT INTO indicador_mensal (id, periodo, indicador, recorte, recorte_id, rotulo, valor, criado_em, criado_por_id) "
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", (id_, periodo, ind, rec, rid, rot, valor, quando, por))
    return len(linhas)


def sql_mes_em_andamento(periodo, hoje):
    """Uma consulta só, com os totais do mês em andamento, cada indicador numa coluna (sem UNION: limite do D1, F-08)."""
    ini, fim = limites(periodo)
    cols = []
    for ind, _, _, _, sql_total, _ in INDICADORES:
        q = sql_total.replace(":ini", f"'{ini}'").replace(":fim", f"'{fim}'").replace(":corte", f"'{hoje}'")
        cols.append(f"({q}) AS {ind}")
    return "SELECT " + ",\n       ".join(cols)
