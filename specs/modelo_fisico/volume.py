"""Gera um banco com volume de anos de operação, para medir as consultas como serão de verdade.

Parte do banco de teste do protótipo (dezembro de 2026 e janeiro de 2027) e copia o que já está ENCERRADO para os
meses anteriores: processos concluídos ou dispensados com as suas tarefas, pontos, itens de validação, execuções,
resultados de teste, ajustes e entregáveis; entregáveis entregues e as suas publicações; negociações fechadas com
as propostas; parcelas pagas; compromissos passados. Cada cópia ganha ids novos, as ligações dentro da cópia
apontam para a cópia, as datas recuam o número de meses da cópia, e o histórico (evento_historico) e os avisos
(notificacao) desses registros são copiados junto.

Depois, o fechamento mensal de indicadores (D-046) de cada mês copiado, como o sistema faria no dia 1º.

Só o encerrado é copiado, porque é o que se acumula: o trabalho aberto de hoje continua o mesmo do protótipo.
Assim as perguntas do dia a dia têm a mesma resposta, e o que muda é o tamanho das tabelas que elas atravessam.

Uso:  python3 volume.py [meses] [cópias por mês]   (padrão: 36 meses, 10 cópias)
      ->  dados/volume.db (SQLite), dados/volume.json (contagens) e o cenário "volume" no D1 local (migrações + estes dados)
"""
import json
import os
import re
import shutil
import sqlite3
import sys
from collections import defaultdict

AQUI = os.path.dirname(os.path.abspath(__file__))
PROTO = os.path.join(AQUI, "..", "prototipo_validacao")
LOGICO_JSON = os.path.join(AQUI, "..", "modelo_logico", "modelo_logico.json")

# O que é "encerrado" em cada tabela-raiz
RAIZES = [
    ("processo_aplicado", "estado IN ('concluido', 'dispensado') AND evento_origem_id IS NULL"),
    ("tarefa", "processo_id IS NULL AND estado IN ('concluida', 'concluida_por_ia', 'dispensada')"),
    ("entregavel", "situacao = 'entregue'"),
    ("oportunidade", "situacao IN ('ganha', 'perdida')"),
    ("parcela", "paga = 1 AND contrato_id IS NOT NULL AND ajuste_origem_id IS NULL AND medicao_id IS NULL"),
    ("compromisso", "recorrencia IS NULL AND inicio < '2027-01-20'"),
]
# Tabelas que entram na cópia por serem parte de uma raiz (ligadas a ela por chave estrangeira)
PARTES = {"tarefa", "ponto_ancoragem", "item_validacao", "execucao", "resultado_teste", "ajuste", "entregavel", "publicacao",
          "proposta", "item_comercial", "parcela", "abertura_proposta"}
# Tabelas que apontam para qualquer registro (entidade + entidade_id): copiadas quando apontam para algo copiado
APONTAM = {"evento_historico", "notificacao"}
# Colunas de únicos que não são chave: ganham um sufixo na cópia
SUFIXO = {("notificacao", "chave_unica"), ("compromisso", "id_externo")}


def recua(valor, meses):
    """Recua uma data (AAAA-MM-DD…), um instante (AAAA-MM-DDThh:mm…) ou um mês (AAAA-MM) em N meses."""
    if not isinstance(valor, str):
        return valor
    m = re.match(r"^(\d{4})-(\d{2})(.*)$", valor)
    if not m or (m.group(3) and not m.group(3).startswith("-")):
        return valor
    a, mes = int(m.group(1)), int(m.group(2)) - meses
    while mes < 1:
        mes += 12
        a -= 1
    resto = m.group(3)
    if resto.startswith("-") and len(resto) >= 3 and resto[1:3].isdigit() and int(resto[1:3]) > 28:
        resto = "-28" + resto[3:]  # evita 31 de fevereiro
    return f"{a:04d}-{mes:02d}{resto}"


def main():
    meses = int(sys.argv[1]) if len(sys.argv) > 1 else 36
    copias = int(sys.argv[2]) if len(sys.argv) > 2 else 10
    tabs = {t["nome"]: t for t in json.load(open(LOGICO_JSON, encoding="utf-8"))["tabelas"]}
    refs = {n: {c["nome"]: c["ref"] for c in t["cols"] if c["ref"]} for n, t in tabs.items()}
    datas = {n: [c["nome"] for c in t["cols"] if c["tipo"] in ("data", "data_hora", "periodo")] for n, t in tabs.items()}
    filhos = defaultdict(list)  # tabela-pai -> [(tabela-filha, coluna)]
    for n, r in refs.items():
        if n in PARTES:
            for col, alvo in r.items():
                if col not in ("criado_por_id", "alterado_por_id"):
                    filhos[alvo].append((n, col))

    os.makedirs(os.path.join(AQUI, "dados"), exist_ok=True)
    destino = os.path.join(AQUI, "dados", "volume.db")
    if os.path.exists(destino):
        os.remove(destino)
    shutil.copy(os.path.join(PROTO, "teste.db"), destino)
    con = sqlite3.connect(destino)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")

    # 1. O conjunto encerrado (calculado uma vez, no banco do protótipo)
    conjunto = defaultdict(set)
    fila = []
    for t, onde in RAIZES:
        for (i,) in con.execute(f"SELECT id FROM {t} WHERE {onde}"):
            if i not in conjunto[t]:
                conjunto[t].add(i)
                fila.append((t, i))
    while fila:
        t, i = fila.pop()
        for filha, col in filhos.get(t, []):
            for (j,) in con.execute(f"SELECT id FROM {filha} WHERE {col} = ?", (i,)):
                if j not in conjunto[filha]:
                    conjunto[filha].add(j)
                    fila.append((filha, j))
    linhas = {t: [dict(r) for r in con.execute(f"SELECT * FROM {t} WHERE id IN ({','.join('?' * len(ids))})", list(ids))]
              for t, ids in conjunto.items()}
    apontam = {}
    for t in APONTAM:
        apontam[t] = [dict(r) for r in con.execute(f"SELECT * FROM {t}")
                      if r["entidade"] in conjunto and r["entidade_id"] in conjunto[r["entidade"]]]

    # 2. As cópias: uma por mês para trás e por réplica
    ordem = ["oportunidade", "proposta", "item_comercial", "abertura_proposta", "processo_aplicado", "tarefa", "ponto_ancoragem",
             "item_validacao", "execucao", "resultado_teste", "ajuste", "entregavel", "publicacao", "parcela", "compromisso"]
    assert set(linhas) <= set(ordem), set(linhas) - set(ordem)
    n_ins = defaultdict(int)
    con.execute("BEGIN")
    con.execute("PRAGMA defer_foreign_keys = ON")
    for k in range(1, meses + 1):
        for r in range(copias):
            suf = f"~{k:02d}{r}"
            novo = lambda t, i: f"{i}{suf}" if t in conjunto and i in conjunto[t] else i  # noqa: E731
            for t in ordem + sorted(APONTAM):
                fonte = linhas.get(t, []) if t not in APONTAM else apontam[t]
                for row in fonte:
                    x = dict(row)
                    x["id"] = f"{x['id']}{suf}"
                    for col, alvo in refs[t].items():
                        if x.get(col) is not None:
                            x[col] = novo(alvo, x[col])
                    if t in APONTAM:
                        x["entidade_id"] = novo(x["entidade"], x["entidade_id"])
                    for col in datas[t]:
                        x[col] = recua(x.get(col), k)
                    for (tt, col) in SUFIXO:
                        if tt == t and x.get(col) is not None:
                            x[col] = f"{x[col]}{suf}"
                    if t == "entregavel" and x.get("ocorrencia_id"):
                        x["ocorrencia_id"] = None  # a ocorrência é única por rotina e período: a cópia não a repete
                    cols = list(x)
                    con.execute(f"INSERT INTO {t} ({', '.join(cols)}) VALUES ({', '.join('?' * len(cols))})", [x[c] for c in cols])
                    n_ins[t] += 1
    # Os avisos do canal (evento_sistema) também se acumulam: um por tarefa copiada, com ordem anterior à dos avisos
    # do protótipo (o canal lê só os avisos depois do último que viu, P16).
    copiadas = con.execute("SELECT id, criado_em FROM tarefa WHERE id LIKE '%~%' ORDER BY criado_em, id").fetchall()
    n_av = 0
    for (tid, quando) in copiadas:
        n_av += 1
        con.execute("INSERT INTO evento_sistema (id, ordem, tipo, entidade, entidade_id, criado_em, criado_por_id) "
                    "VALUES (?, ?, 'tarefa_pronta', 'tarefa', ?, ?, 'at_sistema')", (f"es_v{n_av:06d}", n_av - len(copiadas) - 1, tid, quando))
    n_ins["evento_sistema"] = n_av
    # O fechamento mensal de indicadores (D-046) de cada mês copiado, como o sistema teria feito no dia 1º do mês seguinte
    sys.path.insert(0, PROTO)
    from indicadores import fechar_mes, limites
    n_im = 0
    for k in range(1, meses + 1):
        periodo = recua("2027-01", k)
        if not con.execute("SELECT 1 FROM indicador_mensal WHERE periodo = ?", (periodo,)).fetchone():
            n_im += fechar_mes(con, periodo, limites(periodo)[1] + "T03:00:00Z")
    n_ins["indicador_mensal"] = n_im
    con.execute("COMMIT")
    total = {t: con.execute(f"SELECT count(*) FROM {t}").fetchone()[0]
             for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")}
    erros = con.execute("PRAGMA foreign_key_check").fetchall()
    info = {"meses": meses, "copias_por_mes": copias, "copiados": dict(n_ins), "linhas_por_tabela": total,
            "total": sum(total.values()), "ligacoes_quebradas": len(erros), "conjunto_encerrado": {t: len(v) for t, v in conjunto.items()},
            "eventos_copiados_por_copia": len(apontam["evento_historico"])}
    json.dump(info, open(os.path.join(AQUI, "dados", "volume.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    grandes = sorted(total.items(), key=lambda x: -x[1])[:8]
    print(f"{info['total']} registros ({sum(n_ins.values())} copiados) · {meses} meses × {copias} cópias · ligações quebradas: {len(erros)}")
    print("   maiores:", ", ".join(f"{t} {n}" for t, n in grandes))
    # 3. O mesmo volume no D1 local: migrações do Drizzle + estes dados (leva uns 2 minutos)
    sys.path.insert(0, AQUI)
    import d1_local
    sql = os.path.join(AQUI, "dados", "volume.sql")
    d1_local.exportar(destino, sql)
    d1_local.preparar("volume", [sql])
    os.remove(sql)  # 80 MB; o volume.db basta para refazer
    print("   carregado no D1 local (cenário volume)")


if __name__ == "__main__":
    main()
