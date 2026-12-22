"""Mede, no D1 local, as linhas lidas de cada pergunta do dia a dia e as linhas escritas das operações mais comuns.

Dois cenários, os dois criados pelas migrações do Drizzle:
- base: os dados de exemplo do protótipo (cerca de 1.200 registros);
- volume: os mesmos dados com anos de histórico encerrado (volume.py).

Para cada pergunta: linhas lidas nos dois cenários (no de volume, sem e com as estatísticas do PRAGMA optimize; vale a
maior), linhas devolvidas, e se a leitura cresceu com o histórico sem a resposta crescer (sinal de índice faltando). Para as operações: linhas escritas e lidas de um lote típico do núcleo.
Por fim, a estimativa de um dia de uso contra o plano gratuito do D1 (D-003), a partir de um perfil de uso explícito.

Uso:  python3 medir.py   (depois do rodar_no_d1.py)  ->  medicao.json
"""
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import d1_local as D  # noqa: E402
import rodar_no_d1 as R  # noqa: E402

LIMITE_LEITURAS_DIA, LIMITE_ESCRITAS_DIA = 5_000_000, 100_000  # plano gratuito do D1 (conferido em 17/12/2026)

# Perfil de um dia de uso (premissas; ajustar quando houver uso real). Vezes por dia que cada pergunta é feita.
PERFIL = {
    "P01": (40, "tela Hoje aberta"), "P02": (100, "o Claude consulta a fila"), "P03": (20, "pontos esperando você"),
    "P04": (5, "funil"), "P08": (5, "pacote do cliente no mês"), "P09": (3, "regra de alternância"),
    "P10": (106, "atrasados: 10 na tela + o motor de lembretes a cada 15 min"), "P11": (3, "quem fez cada etapa"),
    "P12": (3, "o que mudou desde a reunião"), "P13": (5, "backlog interno"), "P14": (15, "página do cliente"),
    "P15": (2, "falhas do Claude"), "P16": (2880, "canal do Claude: consulta a cada 30 s (D-021)"),
    "P17": (20, "sugestões pendentes"), "P18": (1, "onde um modelo é usado"), "P19": (20, "tela de entregáveis filtrada"),
    "P20": (5, "reserva"), "P21": (5, "visão geral"), "P22": (2, "fechamento do mês"), "P23": (3, "a receber"),
    "P24": (4, "vencidas: 3 na tela + 1 do motor"), "P25": (1, "contratos perto do fim: motor, 1 vez por dia"),
    "P26": (2, "parcelas esperando medição"), "P27": (2, "testes dos pontos"),
    "P28": (5, "indicadores dos meses fechados"), "P29": (10, "indicadores do mês em andamento"),
    "P30": (20, "pontos em aberto: a tela, a lista manual e a varredura sem modelo (D-053)"), "P31": (24, "processos ligados prontos: o motor, de hora em hora"),
}

AGORA = "2027-01-20T10:31:00.000Z"
# Operações típicas, escritas como o núcleo vai escrever: um lote atômico por operação, com o histórico junto (BM-07, ESPEC §11)
EV = ("INSERT INTO evento_historico (id, momento, ator_id, origem, entidade, entidade_id, acao, antes, depois, diferenca) "
      "VALUES ('{id}', '" + AGORA + "', '{ator}', '{origem}', '{ent}', '{eid}', '{acao}', NULL, NULL, '{dif}')")
OPERACOES = {
    "concluir_tarefa": ("Concluir uma tarefa e liberar a próxima (com histórico e aviso ao canal)", 60, [
        "UPDATE tarefa SET estado = 'concluida_por_ia', alterado_em = '" + AGORA + "', alterado_por_id = 'at_claude', versao_registro = versao_registro + 1 "
        "WHERE id = 'pa_post_y_estetica_0125_t2' AND versao_registro = 1",
        EV.format(id="eh_m1", ator="at_claude", origem="mcp", ent="tarefa", eid="pa_post_y_estetica_0125_t2", acao="alterar",
                  dif='{"estado": ["em_andamento", "concluida_por_ia"]}'),
        "UPDATE tarefa SET estado = 'pronta', alterado_em = '" + AGORA + "', alterado_por_id = 'at_sistema', versao_registro = versao_registro + 1 "
        "WHERE id = 'pa_post_y_estetica_0125_t3' AND estado = 'bloqueada'",
        EV.format(id="eh_m2", ator="at_sistema", origem="evento", ent="tarefa", eid="pa_post_y_estetica_0125_t3", acao="alterar",
                  dif='{"estado": ["bloqueada", "pronta"]}'),
        "INSERT INTO evento_sistema (id, ordem, tipo, entidade, entidade_id, criado_em, criado_por_id) "
        "SELECT 'es_m1', max(ordem) + 1, 'tarefa_pronta', 'tarefa', 'pa_post_y_estetica_0125_t3', '" + AGORA + "', 'at_sistema' FROM evento_sistema",
    ]),
    "reservar_tarefa": ("O Claude reserva a próxima tarefa da fila (escrita condicional)", 30, [
        "UPDATE tarefa SET estado = 'em_andamento', reservada_por_id = 'at_claude', reservada_ate = '2027-01-20T11:01:00.000Z', "
        "alterado_em = '" + AGORA + "', alterado_por_id = 'at_claude', versao_registro = versao_registro + 1 "
        "WHERE id = 'pa_post_agencia_0121_t2' AND estado = 'pronta' AND (reservada_ate IS NULL OR reservada_ate < '" + AGORA + "')",
        EV.format(id="eh_m3", ator="at_claude", origem="mcp", ent="tarefa", eid="pa_post_agencia_0121_t2", acao="alterar", dif='{"estado": ["pronta", "em_andamento"]}'),
    ]),
    "criar_tarefa": ("Criar uma tarefa avulsa", 20, [
        "INSERT INTO tarefa (id, dono_id, versao_modelo_id, estado, modo, prazo, criado_em, criado_por_id) "
        "VALUES ('tf_m1', 'ct_x', 'mtv_ajuste_1', 'pronta', 'manual', '2027-01-22', '" + AGORA + "', 'at_marcos')",
        EV.format(id="eh_m4", ator="at_marcos", origem="ui", ent="tarefa", eid="tf_m1", acao="criar", dif="{}"),
    ]),
    "pagar_parcela": ("Marcar uma parcela como paga", 1, [
        "UPDATE parcela SET paga = 1, paga_em = '2027-01-20', alterado_em = '" + AGORA + "', alterado_por_id = 'at_marcos', "
        "versao_registro = versao_registro + 1 WHERE id = 'ctr_y_p3'",
        EV.format(id="eh_m5", ator="at_marcos", origem="ui", ent="parcela", eid="ctr_y_p3", acao="alterar", dif='{"paga": [0, 1]}'),
    ]),
}


def medir_perguntas(pasta):
    with R.ConexaoTeste(pasta) as con:
        perguntas, regras = R.rodar(con)
    return {q["id"]: q for q in perguntas}, regras


def medir_operacoes(pasta):
    out = {}
    with D.ConexaoD1(pasta) as con:
        for chave, (nome, _, sqls) in OPERACOES.items():
            metas = con.lote(sqls)
            out[chave] = {"linhas_escritas": sum(m["rows_written"] for m in metas), "linhas_lidas": sum(m["rows_read"] for m in metas),
                          "comandos": len(sqls), "por_comando": [m["rows_written"] for m in metas]}
    return out


def main():
    base = os.path.join(D.ESTADOS, "base")
    vol = os.path.join(D.ESTADOS, "volume")
    if not os.path.isdir(base):
        raise SystemExit("rode antes: python3 rodar_no_d1.py")
    pb, _ = medir_perguntas(base)
    pv_sem, regras_v = medir_perguntas(vol)  # sem estatísticas do planejador (banco recém-criado pelas migrações)
    with D.ConexaoD1(vol) as con:
        con.execute("PRAGMA optimize")  # o que a Cloudflare recomenda depois de mudar o esquema: coleta estatísticas (ANALYZE)
    pv_com, _ = medir_perguntas(vol)
    pv = {k: dict(v, linhas_lidas=max(v["linhas_lidas"], pv_com[k]["linhas_lidas"]), sem_estatisticas=v["linhas_lidas"],
                  com_estatisticas=pv_com[k]["linhas_lidas"]) for k, v in pv_sem.items()}
    ops = medir_operacoes(vol)  # escreve no cenário de volume: rode as operações por último

    info_vol = json.load(open(os.path.join(AQUI, "dados", "volume.json"), encoding="utf-8"))
    linhas = []
    for qid, qv in pv.items():
        qb = pb[qid]
        lb, lv = qb["linhas_lidas"], qv["linhas_lidas"]
        nb, nv = len(qb["linhas"]), len(qv["linhas"])
        mesma = qb["linhas"] == qv["linhas"]
        cresceu = lv / max(lb, 1)
        alerta = mesma and cresceu > 3 and lv > 1000  # leu muito mais para dar a mesma resposta
        vezes, uso = PERFIL[qid]
        linhas.append({"id": qid, "pergunta": qv["pergunta"], "lidas_base": lb, "lidas_volume": lv,
                       "lidas_volume_sem_estatisticas": qv["sem_estatisticas"], "lidas_volume_com_estatisticas": qv["com_estatisticas"], "devolvidas_base": nb,
                       "devolvidas_volume": nv, "mesma_resposta": mesma, "cresceu": round(cresceu, 1), "alerta": alerta,
                       "vezes_por_dia": vezes, "uso": uso, "lidas_por_dia": vezes * lv})
    leituras = sum(x["lidas_por_dia"] for x in linhas)
    escritas = sum(ops[k]["linhas_escritas"] * OPERACOES[k][1] for k in OPERACOES)
    leituras_ops = sum(ops[k]["linhas_lidas"] * OPERACOES[k][1] for k in OPERACOES)
    saida = {
        "volume": {k: info_vol[k] for k in ("meses", "copias_por_mes", "total", "linhas_por_tabela")},
        "perguntas": linhas,
        "regras_no_volume": [{"id": r["id"], "ok": r["ok"], "detalhe": r["detalhe"][:160]} for r in regras_v],
        "operacoes": {k: {"nome": OPERACOES[k][0], "vezes_por_dia": OPERACOES[k][1], **v} for k, v in ops.items()},
        "dia": {"linhas_lidas": leituras + leituras_ops, "limite_lidas": LIMITE_LEITURAS_DIA,
                "pct_lidas": round(100 * (leituras + leituras_ops) / LIMITE_LEITURAS_DIA, 1),
                "linhas_escritas": escritas, "limite_escritas": LIMITE_ESCRITAS_DIA, "pct_escritas": round(100 * escritas / LIMITE_ESCRITAS_DIA, 2),
                "maiores": sorted(((x["id"], x["lidas_por_dia"]) for x in linhas), key=lambda x: -x[1])[:5]},
    }
    json.dump(saida, open(os.path.join(AQUI, "medicao.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Volume: {saida['volume']['total']} registros. Um dia de uso: {saida['dia']['linhas_lidas']:,} linhas lidas "
          f"({saida['dia']['pct_lidas']}% do gratuito) e {escritas:,} escritas ({saida['dia']['pct_escritas']}%)")
    for x in linhas:
        print(f"  {x['id']} lidas {x['lidas_base']:>6} → {x['lidas_volume_sem_estatisticas']:>7} / {x['lidas_volume_com_estatisticas']:>7}  devolvidas {x['devolvidas_base']:>3} → {x['devolvidas_volume']:>5}"
              f"  {'mesma' if x['mesma_resposta'] else 'MUDOU'}  {'ALERTA' if x['alerta'] else ''}  ×{x['vezes_por_dia']}/dia = {x['lidas_por_dia']:,}")
    for k, v in ops.items():
        print(f"  {k}: {v['linhas_escritas']} escritas, {v['linhas_lidas']} lidas, por comando {v['por_comando']}")
    print("  regras no volume:", sum(r["ok"] for r in regras_v), "/", len(regras_v),
          [r["id"] for r in regras_v if not r["ok"]])


if __name__ == "__main__":
    main()
