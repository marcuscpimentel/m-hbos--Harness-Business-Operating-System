"""Confere, no banco de teste, se as consultas-chave usam índice (EXPLAIN QUERY PLAN do SQLite).

Uso:  python3 verificar_indices.py   (depois de gerar o banco de teste e rodar as perguntas)
Escreve verificacao.json, que o gerar_modelo_logico.py põe no MODELO_LOGICO.md (§7) e na página.
É indicativo: o banco de teste é pequeno. A medida real, no D1 e com três anos de histórico, é a da etapa 3
(modelo_fisico/medir.py, MODELO_FISICO.md §5).
"""
import json
import os
import re
import sqlite3
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PROTO = os.path.join(AQUI, "..", "prototipo_validacao")
sys.path.insert(0, PROTO)
from perguntas import PERGUNTAS  # noqa: E402

# Tabelas que crescem com a operação: uma varredura completa nelas é o que se quer evitar
GRANDES = {"tarefa", "processo_aplicado", "ponto_ancoragem", "item_validacao", "entregavel", "publicacao", "evento_historico",
           "evento_sistema", "execucao", "parcela", "oportunidade", "compromisso", "notificacao", "resultado_teste", "medicao",
           "ocorrencia", "sugestao", "item_sugestao", "ajuste", "contato"}


# Varreduras aceitas: visões gerais que leem a tabela inteira de propósito. Depois da etapa 3 não há nenhuma:
# as que havia (P04, P09, P21) foram reescritas com janela de tempo, filtro por mês e estados pelo nome (MODELO_FISICO.md, F-09).
EXPLICA = {}


def main():
    con = sqlite3.connect(os.path.join(PROTO, "teste.db"))
    res = json.load(open(os.path.join(PROTO, "rodada4.json"), encoding="utf-8"))
    por_pergunta, varreduras = [], []
    for q in PERGUNTAS:
        sql = q["sql"].replace("{PONTO_NOME}", "mp.nome || ' — ' || pt.nome")
        plano = [r[3] for r in con.execute("EXPLAIN QUERY PLAN " + sql)]
        apelidos = {}
        for tab, ap in re.findall(r"(?:FROM|JOIN)\s+(\w+)(?:\s+(?:AS\s+)?(?!ON\b|WHERE\b|LEFT\b|JOIN\b|GROUP\b|ORDER\b)(\w+))?", sql, re.I):
            apelidos.setdefault(ap or tab, set()).add(tab)
            apelidos.setdefault(tab, set()).add(tab)
        subconsultas = {m.group(1) for p in plano for m in [re.match(r"(?:CO-ROUTINE|MATERIALIZE) (\w+)", p)] if m}  # ler o resultado de uma subconsulta não é varrer a tabela
        scans = sorted({t for p in plano for m in [re.match(r"SCAN (\w+)$", p)] if m and m.group(1) not in subconsultas
                        for t in apelidos.get(m.group(1), {m.group(1)}) if t in GRANDES})
        usa = sorted({m.group(1) for p in plano for m in [re.search(r"USING (?:COVERING )?INDEX (\w+)", p)] if m})
        por_pergunta.append({"id": q["id"], "pergunta": q["pergunta"], "indices": usa, "varre": scans, "plano": plano})
        for t in scans:
            varreduras.append(f"{q['id']} ({q['pergunta']}): `{t}`" + (f" — {EXPLICA[q['id']]}" if q["id"] in EXPLICA else " — sem explicação: revisar"))
    ok = sum(x["ok"] for x in res["perguntas"]) + sum(x["ok"] for x in res["regras"])
    n = len(res["perguntas"]) + len(res["regras"])
    saida = {"data": "17/12/2026", "n_perguntas": len(res["perguntas"]), "n_regras": len(res["regras"]), "ok": ok, "n": n,
             "com_indice": sum(1 for x in por_pergunta if not x["varre"]), "varreduras": varreduras, "por_pergunta": por_pergunta}
    json.dump(saida, open(os.path.join(AQUI, "verificacao.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{ok}/{n} passaram · {saida['com_indice']}/{len(PERGUNTAS)} perguntas sem varredura em tabela grande")
    for v in varreduras:
        print("  varre:", v)


if __name__ == "__main__":
    main()
