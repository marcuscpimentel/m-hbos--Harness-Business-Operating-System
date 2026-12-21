"""Bateria de testes de conformidade do pacote (pedido do usuário em 17/12/2026, antes da fase 2).

Confere se tudo funciona, se tudo casa e se não há conflito. Seis grupos (TESTES_CONFORMIDADE.md):
  1. Refazer tudo do zero: uma cópia limpa do pacote gera tudo de novo, idêntico.
  2. Os modelos casam: conceitual ↔ lógico ↔ D1 ↔ Postgres.
  3. O sistema se comporta: perguntas e regras no SQLite e no D1, mudança com dados, tetos de linhas com três anos.
  4. Os documentos não se contradizem: referências, status, arquivos, números, estados, nomes antigos, consultas-chave,
     e o núcleo não depende de nenhum tipo de negócio.
  5. As páginas abrem sem erro, no computador e no celular.
  6. Releitura das decisões (manual): testes/revisao_manual.md.

Uso:  python3 testes/bateria.py            (completo, uns 10 minutos)
      python3 testes/bateria.py --rapido   (sem o grupo 1)
Escreve testes/resultado_bateria.json e TESTES_CONFORMIDADE.md.
"""
import glob
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.path.insert(0, os.path.join(RAIZ, "modelo_logico"))
sys.path.insert(0, os.path.join(RAIZ, "prototipo_validacao"))
sys.path.insert(0, os.path.join(RAIZ, "visualizacao"))
AMB = {**os.environ, "WRANGLER_SEND_METRICS": "false", "CI": "1", "NO_COLOR": "1"}
RES = []


def teste(grupo, id_, nome, ok, detalhe="", achados=None):
    RES.append({"grupo": grupo, "id": id_, "nome": nome, "ok": ok, "detalhe": detalhe, "achados": achados or []})
    print(f"{'OK   ' if ok is True else 'PULOU' if ok is None else 'FALHA'} {id_} {nome}" + (f" · {detalhe}" if detalhe else ""))
    for a in (achados or [])[:12]:
        print("        -", a)


def ler(p):
    return open(os.path.join(RAIZ, p), encoding="utf-8").read()


def roda(cwd, *cmd, timeout=900):
    r = subprocess.run(list(cmd), cwd=cwd, env=AMB, capture_output=True, text=True, timeout=timeout)
    return r.returncode == 0, (r.stdout + r.stderr)


# =============================================================== 1. Refazer tudo do zero
GERADOS = ["MODELO_LOGICO.md", "MODELO_FISICO.md", "modelo_logico/esquema_sqlite.sql", "modelo_logico/esquema_postgres.sql",
           "modelo_logico/modelo_logico.json", "modelo_logico/verificacao.json", "modelo_fisico/projeto/src/schema.ts",
           "modelo_fisico/projeto/migrations/0000_inicial.sql", "modelo_fisico/medicao.json", "modelo_fisico/orcamento_linhas.json",
           "modelo_fisico/conferencia_fisico.json", "modelo_fisico/teste_mudanca.json", "modelo_fisico/dados/exemplo.sql",
           "modelo_fisico/dados/volume.json", "prototipo_validacao/rodada4.json", "prototipo_validacao/RELATORIO.md",
           "prototipo_validacao/validacao.html", "visualizacao/modelo_logico.html", "contratos/src/tipos.ts", "contratos/src/entidades.ts",
           "contratos/resultado_validacao.json", "CONTRATOS.md", "contratos/portas/openapi.json", "contratos/portas/mcp.json",
           "contratos/portas/canal.json", "contratos/portas/conferencia.json", "visualizacao/revisao_fase2.html"]


def grupo1():
    tmp = tempfile.mkdtemp(prefix="bateria_")
    excluir = ("node_modules", ".wrangler", "__pycache__", "volume.db", "volume.sql")
    shutil.copytree(RAIZ, os.path.join(tmp, "p"), ignore=shutil.ignore_patterns(*excluir))
    p = os.path.join(tmp, "p")
    ok_npm, out_npm = roda(os.path.join(p, "modelo_fisico", "projeto"), "npm", "ci", timeout=600)
    if ok_npm:
        ok_npm, out_npm = roda(os.path.join(p, "contratos"), "npm", "ci", timeout=600)
    ok, out = roda(os.path.join(p, "modelo_fisico"), "./rodar_tudo.sh", timeout=1500) if ok_npm else (False, out_npm)
    teste(1, "1.1", "O pacote refaz tudo numa cópia limpa (npm ci + rodar_tudo.sh)", ok, "" if ok else out[-600:])
    if ok:
        dif = [g for g in GERADOS if not os.path.exists(os.path.join(p, g)) or
               open(os.path.join(p, g), "rb").read() != open(os.path.join(RAIZ, g), "rb").read()]
        teste(1, "1.2", "Tudo o que é gerado sai idêntico ao que está no pacote", not dif,
              f"{len(GERADOS) - len(dif)} de {len(GERADOS)} arquivos iguais", [f"diferente: {d}" for d in dif])
    else:
        teste(1, "1.2", "Tudo o que é gerado sai idêntico ao que está no pacote", None, "não rodou: o 1.1 falhou")
    shutil.rmtree(tmp, ignore_errors=True)


# =============================================================== 2. Os modelos casam
def grupo2():
    ok, out = roda(os.path.join(RAIZ, "modelo_logico"), sys.executable, "gerar_modelo_logico.py")
    m = re.search(r"(\d+) tabelas, (\d+) colunas .* (\d+) avisos", out)
    teste(2, "2.1", "Conceitual ↔ lógico: cada coisa, campo e ligação do conceitual está no lógico", ok and m and m.group(3) == "0",
          out.strip().splitlines()[-1] if out.strip() else "")
    import modelo_dados
    coisas = sum(len(b[2]) for b in modelo_dados.BLOCOS)
    tabs = json.load(open(os.path.join(RAIZ, "modelo_logico", "modelo_logico.json"), encoding="utf-8"))["tabelas"]
    sem_par = sorted({b for blk in modelo_dados.BLOCOS for b in blk[2]} - {t["conceitual"] for t in tabs if t["conceitual"]})
    teste(2, "2.2", "Toda coisa do conceitual tem tabela no lógico", not sem_par, f"{coisas} coisas, {len(tabs)} tabelas", sem_par)
    conf = json.load(open(os.path.join(RAIZ, "modelo_fisico", "conferencia_fisico.json"), encoding="utf-8"))
    teste(2, "2.3", "Lógico ↔ D1: o banco criado pelas migrações é igual ao modelo lógico", conf["iguais"],
          ", ".join(f"{v} {k}" for k, v in conf["contagem"].items()), conf["diferencas"])
    antes = {f: open(os.path.join(RAIZ, "contratos", "src", f), encoding="utf-8").read() for f in ("tipos.ts", "entidades.ts")}
    ok_g, out_g = roda(os.path.join(RAIZ, "contratos"), sys.executable, "gerar_entidades.py")
    mudou = [f for f in antes if open(os.path.join(RAIZ, "contratos", "src", f), encoding="utf-8").read() != antes[f]]
    ok_t, out_t = roda(os.path.join(RAIZ, "contratos"), "npx", "tsc", "--noEmit") if os.path.isdir(os.path.join(RAIZ, "contratos", "node_modules")) else (None, "")
    teste(2, "2.4", "Lógico ↔ contratos: os esquemas das entidades saem do modelo lógico, estão em dia e compilam",
          (ok_g and not mudou and ok_t) if ok_t is not None else None, out_g.strip().splitlines()[-1] if out_g.strip() else "",
          [f"desatualizado: contratos/src/{f}" for f in mudou] + ([out_t[-300:]] if ok_t is False else []))
    # Postgres (prova de banco trocável, D-036)
    if not shutil.which("psql"):
        teste(2, "2.5", "Lógico ↔ Postgres: o esquema carrega num Postgres de verdade", None, "Postgres não instalado aqui")
        return
    subprocess.run(["service", "postgresql", "start"], capture_output=True)
    sql = os.path.join(RAIZ, "modelo_logico", "esquema_postgres.sql")
    shutil.copy(sql, "/tmp/esquema_pg_bateria.sql")
    os.chmod("/tmp/esquema_pg_bateria.sql", 0o644)
    pg = lambda *a: subprocess.run(["su", "postgres", "-c", " ".join(a)], capture_output=True, text=True)  # noqa: E731
    pg("psql -q -c 'DROP DATABASE IF EXISTS bateria'")
    pg("psql -q -c 'CREATE DATABASE bateria'")
    r = pg("psql -q -v ON_ERROR_STOP=1 -d bateria -f /tmp/esquema_pg_bateria.sql")
    n = pg("psql -tA -d bateria -c \"SELECT count(*) FROM information_schema.tables WHERE table_schema='public'\"").stdout.strip()
    nfk = pg("psql -tA -d bateria -c \"SELECT count(*) FROM information_schema.table_constraints WHERE constraint_type='FOREIGN KEY'\"").stdout.strip()
    teste(2, "2.5", "Lógico ↔ Postgres: o esquema carrega num Postgres de verdade", r.returncode == 0 and n == str(len(tabs)),
          f"{n} tabelas, {nfk} chaves estrangeiras" + ("" if r.returncode == 0 else " · " + r.stderr[-300:]))


# =============================================================== 3. O sistema se comporta
def grupo3():
    r4 = json.load(open(os.path.join(RAIZ, "prototipo_validacao", "rodada4.json"), encoding="utf-8"))
    falhas = [f"{x['id']}: {x.get('falhas') or x.get('detalhe')}" for x in r4["perguntas"] + r4["regras"] if not x["ok"]]
    n = len(r4["perguntas"]) + len(r4["regras"])
    teste(3, "3.1", "Perguntas e regras no banco de teste (SQLite)", not falhas, f"{n - len(falhas)} de {n}", falhas)
    b = json.load(open(os.path.join(RAIZ, "modelo_fisico", "resultado_d1_base.json"), encoding="utf-8"))
    teste(3, "3.2", "As mesmas perguntas e regras no D1, com as mesmas respostas", b["iguais_ao_sqlite"] and b["ok"] == b["n"] == n,
          f"{b['ok']} de {b['n']}", b["diferencas"])
    m = json.load(open(os.path.join(RAIZ, "modelo_fisico", "teste_mudanca.json"), encoding="utf-8"))
    teste(3, "3.3", "Mudança que recria tabela, com dados: falha sem o ajuste, passa com ele, e a proteção continua", m["passou"])
    med = json.load(open(os.path.join(RAIZ, "modelo_fisico", "medicao.json"), encoding="utf-8"))
    tetos = json.load(open(os.path.join(RAIZ, "modelo_fisico", "orcamento_linhas.json"), encoding="utf-8"))["tetos"]
    acima = [f"{x['id']}: {x['lidas_volume']} > teto {tetos.get(x['id'])}" for x in med["perguntas"]
             if x["id"] not in tetos or x["lidas_volume"] > tetos[x["id"]]]
    teste(3, "3.4", "Com três anos de histórico, cada consulta-chave fica no teto de linhas (F-11)", not acima,
          f"{len(med['perguntas']) - len(acima)} de {len(med['perguntas'])}", acima)
    alertas = [x["id"] for x in med["perguntas"] if x["alerta"]]
    teste(3, "3.5", "Nenhuma consulta lê mais com o histórico para dar a mesma resposta", not alertas, "", alertas)
    d = med["dia"]
    teste(3, "3.6", "Um dia de uso fica abaixo de 10% do plano gratuito (leitura e escrita)", d["pct_lidas"] < 10 and d["pct_escritas"] < 10,
          f"lidas {d['pct_lidas']}%, escritas {d['pct_escritas']}%")
    rv = [r["id"] for r in med["regras_no_volume"] if not r["ok"]]
    teste(3, "3.7", "As regras continuam valendo com três anos de dados", not rv, f"{len(med['regras_no_volume']) - len(rv)} de {len(med['regras_no_volume'])}", rv)
    cv = json.load(open(os.path.join(RAIZ, "contratos", "resultado_validacao.json"), encoding="utf-8"))
    falhas_c = cv["erros"] + cv["historico_fora_da_tabela"] + cv["canal_com_erro"] + [f"passou e não devia: {x}" for x in cv["errados_que_passaram"]] \
        + [f"barrado e não devia: {x}" for x in cv["bons_barrados"]] + cv["sem_json_schema"] + cv["processos_com_erro"] \
        + [f"ligação errada que passou: {x}" for x in cv["ligacoes_erradas_que_passaram"]] + [f"ligação certa barrada: {x}" for x in cv["ligacoes_boas_barradas"]]
    pc = cv["processos_conferidos"]
    teste(3, "3.8", "O protótipo passa nos contratos, com as ligações dos processos; os exemplos errados são barrados e os certos, aceitos", not falhas_c,
          f"{cv['registros']} registros, {cv['json_conferidos']} valores JSON, {pc['versoes_de_tarefa']} versões de tarefa, {pc['versoes_de_processo']} de processo, "
          f"{pc['processos_aplicados']} processos aplicados, {cv['errados'] + cv['ligacoes_erradas']} errados, {cv['bons'] + cv['ligacoes_boas']} certos, "
          f"{cv['esquemas_em_json_schema']} esquemas em JSON Schema", falhas_c)
    op = cv["operacoes"]
    falhas_o = op["problemas"] + [f"chamada errada que passou: {x}" for x in op["chamadas_erradas_que_passaram"]] \
        + [f"chamada certa barrada: {x}" for x in op["chamadas_boas_barradas"]]
    teste(3, "3.9", "O catálogo de operações: cada operação que o protótipo usa tem contrato, as erradas são barradas pelo motivo certo "
          "e os erros do banco viram mensagens claras", not falhas_o,
          f"{op['total']} operações ({op['nomeadas']} com nome, {op['de_cadastro']} de cadastro), {op['regras_do_banco']} regras do banco com frase, "
          f"{len(op['erros_do_banco_traduzidos'])} erros do banco traduzidos, {op['chamadas_erradas']} chamadas erradas, {op['chamadas_boas']} certas", falhas_o)


    teste(3, "3.10", "As portas (API, MCP e canal) saem do catálogo, são documentos válidos e aceitam o que o protótipo manda", *portas())


def portas():
    """Confere as portas por fora do gerador: os esquemas são JSON Schema válidos, o OpenAPI é válido (quando o validador está
    instalado) e as operações das sugestões do protótipo passam nos esquemas da API e das ferramentas, como o Zod (CT-40, CT-41)."""
    from jsonschema import Draft202012Validator
    from jsonschema.exceptions import SchemaError
    d = os.path.join(RAIZ, "contratos", "portas")
    conf = json.load(open(os.path.join(d, "conferencia.json"), encoding="utf-8"))
    api = json.load(open(os.path.join(d, "openapi.json"), encoding="utf-8"))
    mcp = json.load(open(os.path.join(d, "mcp.json"), encoding="utf-8"))
    canal = json.load(open(os.path.join(d, "canal.json"), encoding="utf-8"))
    falhas = list(conf["problemas"])
    for f in mcp["ferramentas"]:
        for lado in ("inputSchema", "outputSchema"):
            try:
                Draft202012Validator.check_schema(f[lado])
            except SchemaError as e:
                falhas.append(f"MCP {f['name']} {lado}: {e.message[:80]}")
    valido = "validador do OpenAPI não instalado aqui"
    try:
        from openapi_spec_validator import validate
        validate(api)
        valido = "OpenAPI 3.1 válido"
    except ImportError:
        pass
    except Exception as e:  # noqa: BLE001
        falhas.append(f"OpenAPI inválido: {str(e)[:120]}")
    ferr = {f["name"]: f for f in mcp["ferramentas"]}
    rota = {o["operationId"]: (c, m) for c, ms in api["paths"].items() for m, o in ms.items()}
    def corpo(op):
        c, m = rota[op]
        ptr = "/".join(["#", "paths", c.replace("~", "~0").replace("/", "~1"), m, "requestBody", "content", "application~1json", "schema"])
        return Draft202012Validator({**api, "$ref": ptr})
    con = sqlite3.connect(os.path.join(RAIZ, "prototipo_validacao", "teste.db"))
    n = 0
    for (iid, operacao) in con.execute("SELECT id, operacao FROM item_sugestao"):
        o = json.loads(operacao)
        op, dados = o["op"], o["dados"]
        if op in ferr:
            erros = list(Draft202012Validator(ferr[op]["inputSchema"]).iter_errors({**dados, "chave_repeticao": "teste-0001"}))
        elif op.split("_", 1)[0] in ("criar", "alterar", "excluir") and op in rota and rota[op][1] == "post":
            erros = list(corpo(op).iter_errors(dados))
            erros += list(Draft202012Validator(ferr["operar_cadastro"]["inputSchema"]).iter_errors({"operacao": op, "dados": dados, "chave_repeticao": "teste-0001"}))
        else:
            erros = []
        n += 1
        falhas += [f"{iid} ({op}): {e.message[:100]}" for e in erros[:2]]
    if not all(set(x["params"]["meta"]) >= {"tipo", "tabela", "id", "ordem"} for x in canal["exemplos_do_prototipo"]):
        falhas.append("canal: aviso sem tipo, tabela, id ou ordem")
    return (not falhas, f"{conf['api']['rotas']} rotas, {conf['mcp']['ferramentas']} ferramentas, {conf['canal']['vao_ao_agente']} de "
            f"{conf['canal']['avisos_no_prototipo']} avisos ao agente; {valido}; {n} operações do protótipo conferidas", falhas)


# =============================================================== 4. Os documentos não se contradizem
DOCS = sorted(glob.glob(os.path.join(RAIZ, "*.md")) + glob.glob(os.path.join(RAIZ, "benchmarks", "*.md"))
              + glob.glob(os.path.join(RAIZ, "historico", "*.md")))
HISTORICOS = {"CHANGELOG.md", "DECISOES.md", "COMPATIBILIZACAO.md", "ATA_2026-12-07.md", "MATRIZ_MARCO01.md", "TESTES_CONFORMIDADE.md",
              "LEVANTAMENTO_COMERCIAL.md", "BM-F1_MODELAGEM.md"}
MONOREPO = ("packages/", "apps/", "db/", "specs/", "skills/", ".github/", "CLAUDE.md", "AGENTS.md", "controle/", "scripts/", "src/", "migrations/", "node_modules")


def grupo4():
    import gerar_modelo_logico as G
    textos = {os.path.basename(p): open(p, encoding="utf-8").read() for p in DOCS if not p.endswith("TESTES_CONFORMIDADE.md")}
    dec = ler("DECISOES.md")
    pq = ler("PERGUNTAS_ABERTAS.md")
    definidas_d = set(re.findall(r"^### (D-\d{3})", dec, re.M))
    definidas_q = set(re.findall(r"^\| (Q-\d{3}) \|", pq, re.M))
    # 4.1 referências
    faltam = []
    for nome, t in textos.items():
        for d in sorted(set(re.findall(r"\bD-\d{3}\b", t)) - definidas_d):
            faltam.append(f"{nome}: {d} não existe")
        for q in sorted(set(re.findall(r"\bQ-\d{3}\b", t)) - definidas_q):
            faltam.append(f"{nome}: {q} não existe")
    ml, mf = ler("MODELO_LOGICO.md"), ler("MODELO_FISICO.md")
    for nome, t in textos.items():
        for x in sorted(set(re.findall(r"\bL-\d{2}\b", t))):
            if f"| {x} |" not in ml:
                faltam.append(f"{nome}: {x} não existe no MODELO_LOGICO.md")
        for x in sorted(set(re.findall(r"\bF-\d{2}\b", t))):
            if f"| {x} |" not in mf:
                faltam.append(f"{nome}: {x} não existe no MODELO_FISICO.md")
    teste(4, "4.1", "Toda decisão (D, L, F) e pergunta (Q) citada existe", not faltam,
          f"{len(definidas_d)} decisões, {len(definidas_q)} perguntas", faltam)
    # 4.2 status: índice da DECISOES × seção × perguntas respondidas
    confl = []
    for d, titulo, status in re.findall(r"^\| (D-\d{3}) \| (.*?) \| (.*?) \|$", dec, re.M):
        sec = re.search(rf"^### {d}\b.*?\n\*\*Status:\*\*(.*?)$", dec, re.M | re.S)
        if not sec:
            confl.append(f"{d}: sem a linha de status na seção")
            continue
        s_idx, s_sec = status.lower(), sec.group(1).lower()
        if ("substitu" in s_idx) != ("substitu" in s_sec) or (
                "substitu" not in s_idx and ("validad" in s_idx) != ("validad" in s_sec)):
            confl.append(f"{d}: índice diz \"{status.strip()}\", seção diz \"{sec.group(1).strip()[:70]}\"")
    for q, texto, refs in re.findall(r"^\| (Q-\d{3}) \| (.*?) \| ([^|]*) \|[^|]*\|$", pq, re.M):
        if texto.startswith("✅"):
            for d in re.findall(r"D-\d{3}", refs):
                linha = re.search(rf"^\| {d} \| .*? \| (.*?) \|$", dec, re.M)
                if linha and linha.group(1).strip().lower().startswith("**proposta**"):
                    confl.append(f"{q} está respondida, mas {d} continua só \"proposta\" no índice")
    teste(4, "4.2", "O status de cada decisão é o mesmo no índice, na seção e nas perguntas respondidas", not confl, "", confl)
    # 4.3 arquivos citados
    sem = []
    bases = ["", "modelo_fisico", "modelo_fisico/projeto", "modelo_fisico/projeto/scripts", "modelo_fisico/projeto/src",
             "modelo_fisico/projeto/migrations", "modelo_logico", "prototipo_validacao",
             "visualizacao", "benchmarks", "referencias", "testes", "contratos", "contratos/src", "historico"]
    genericos = {"SKILL.md", "TESTES_CONFORMIDADE.md"}  # SKILL.md é o arquivo de cada Skill (D-032); o relatório é escrito por esta bateria
    for nome, t in textos.items():
        if nome in ("CHANGELOG.md", "DECISOES.md", "ATA_2026-12-07.md"):  # registros históricos: citam arquivos que já foram tirados
            continue
        for ref in sorted(set(re.findall(r"`([\w./-]+\.(?:md|py|json|sql|html|ts|mjs|sh|svg|dot|png|jsonc))`", t))):
            if ref.startswith(MONOREPO) or "<" in ref or "*" in ref or ref in genericos:
                continue
            if not any(os.path.exists(os.path.join(RAIZ, b, ref)) for b in bases):
                sem.append(f"{nome}: `{ref}`")
    teste(4, "4.3", "Todo arquivo citado nos documentos existe no pacote", not sem, "", sem)
    # 4.4 versão
    v_leia = re.search(r"\*\*Versão:\*\* ([\d.]+)", ler("00_LEIA_PRIMEIRO.md")).group(1)
    v_ch = re.search(r"^## ([\d.]+) ", ler("CHANGELOG.md"), re.M).group(1)
    teste(4, "4.4", "A versão do 00_LEIA_PRIMEIRO é a última do CHANGELOG", v_leia == v_ch, f"{v_leia} × {v_ch}")
    # 4.5 números e situações velhas nos documentos do estado atual
    med = json.load(open(os.path.join(RAIZ, "modelo_fisico", "medicao.json"), encoding="utf-8"))
    r4 = json.load(open(os.path.join(RAIZ, "prototipo_validacao", "rodada4.json"), encoding="utf-8"))
    import modelo_dados
    n_tab = len(json.load(open(os.path.join(RAIZ, "modelo_logico", "modelo_logico.json"), encoding="utf-8"))["tabelas"])
    n_coisas = sum(len(b[2]) for b in modelo_dados.BLOCOS)
    n_p, n_r = len(r4["perguntas"]), len(r4["regras"])
    velhos = []
    padroes = [(r"\b(\d+) tabelas\b", n_tab, "tabelas"), (r"\b(\d+) coisas\b", n_coisas, "coisas"),
               (r"\bas (\d+) perguntas\b", n_p, "perguntas"), (r"\b(\d+) perguntas do dia a dia\b", n_p, "perguntas"),
               (r"\be (?:as )?(\d+) regras\b(?! CHECK)", n_r, "regras"), (r"\b(\d+) de (\d+)\b(?= (?:perguntas|passaram|com respostas))", n_p + n_r, "resultado")]
    pct = f"{med['dia']['pct_lidas']}".replace(".", ",") + "%"
    esq = json.load(open(os.path.join(RAIZ, "visualizacao", "esquema.json"), encoding="utf-8"))
    conceitual = [(r"\b(\d+) tabelas\b", len(esq["coisas"]), "tabelas do conceitual"), (r"\b(\d+) coisas\b", n_coisas, "coisas"),
                  (r"\b(\d+) relacionamentos\b", len(esq["relacoes"]), "relacionamentos")]
    for nome, t in textos.items():
        if nome in HISTORICOS:
            continue
        regras_num = conceitual if nome == "MODELO_CONCEITUAL.md" else padroes
        for ln, linha in enumerate(t.splitlines(), 1):
            if re.search(r"rodada [123]|antes|primeira medida|até a rodada|na época|histórico:|\b(?:0[1-9]|1[0-6])/12\b", linha, re.I):
                continue
            for rx, esperado, o_que in regras_num:
                for m in re.finditer(rx, linha):
                    v = int(m.group(1))
                    if o_que == "resultado":
                        if int(m.group(2)) != esperado and int(m.group(2)) > 30:
                            velhos.append(f"{nome}:{ln}: \"{m.group(0)}\" (hoje: {esperado})")
                    elif v != esperado and not (o_que == "tabelas" and v < 10):
                        velhos.append(f"{nome}:{ln}: \"{m.group(0)}\" (hoje: {esperado} {o_que})")
            for rx in [r"aguarda a sua validação", r"\(D-04[4-6], em proposta\)", r"espera a validação na \*\*Q-08[5-7]",
                       r"janela de 90 dias", r"\b1,6%"]:
                if re.search(rx, linha) and not (rx == r"\b1,6%" and "1,6%" in pct):
                    velhos.append(f"{nome}:{ln}: \"{re.search(rx, linha).group(0)}\"")
    teste(4, "4.5", "Os documentos do estado atual não têm números nem situações velhas", not velhos,
          f"hoje: {n_tab} tabelas, {n_coisas} coisas, {n_p} perguntas, {n_r} regras, {pct} de leitura por dia", velhos)
    # 4.6 nomes antigos
    antigos = []
    for arq, termos in [("MODELO_LOGICO.md", [r"pergunta_aberto\b", r"\btipo_id\b"]), ("modelo_fisico/projeto/src/schema.ts", [r"pergunta_aberto\b", r"\bcoisa_id\b", r"\btipo_id\b"]),
                        ("ESPECIFICACAO_TECNICA.md", [r"pacote de alterações"]), ("GLOSSARIO.md", [r"pacote de alterações"]), ("MODULOS.md", [r"pacote de alterações"])]:
        for ln, linha in enumerate(ler(arq).splitlines(), 1):
            for rx in termos:
                if re.search(rx, linha) and not re.search(r"antes|D-037|virou|era\b|corre[cç][aã]o|mudou", linha):
                    antigos.append(f"{arq}:{ln}: {re.search(rx, linha).group(0)}")
    # o nome antigo do sistema (até a versão 1.63): só nos registros históricos e nas notas que contam a troca
    for p in sorted(glob.glob(os.path.join(RAIZ, "**", "*"), recursive=True)):
        rel = os.path.relpath(p, RAIZ)
        if (not os.path.isfile(p) or rel.startswith(("historico", "referencia_marco01", "node_modules")) or "/node_modules/" in rel
                or rel in ("CHANGELOG.md", "testes/bateria.py", "testes/resultado_bateria.json", "TESTES_CONFORMIDADE.md")
                or not rel.endswith((".md", ".txt", ".py", ".ts", ".json", ".jsonc", ".sql", ".html", ".mjs", ".sh", ".svg"))):
            continue
        for ln, linha in enumerate(open(p, encoding="utf-8", errors="ignore").read().splitlines(), 1):
            if re.search(r"inova\s*cl[ií]nicas", linha, re.I) and not re.search(r"se chamava", linha):
                antigos.append(f"{rel}:{ln}: InovaClínicas")
    teste(4, "4.6", "Nenhum nome antigo sobrou onde não é nota histórica (inclui InovaClínicas, o nome até a 1.63)", not antigos, "", antigos)
    # 4.7 estados da especificação × listas do banco
    tabs = {t["nome"]: t for t in json.load(open(os.path.join(RAIZ, "modelo_logico", "modelo_logico.json"), encoding="utf-8"))["tabelas"]}
    espec = ler("ESPECIFICACAO_TECNICA.md")
    sec6 = espec[espec.index("## 6. Máquinas de estado"):espec.index("## 7.")]
    partes = re.split(r"^### ", sec6, flags=re.M)[1:]
    mapa = {"Tarefa": ("tarefa", "estado"), "Ponto de ancoragem": ("ponto_ancoragem", "estado"),
            "Processo Aplicado": ("processo_aplicado", "estado"), "Sugestão": ("sugestao", "estado")}
    derivados = {"aguardando_validacao", "bloqueado", "atrasado"}  # do processo: condições exibidas, não estados (§6)
    paradas = {"qualquer", "os", "as", "hook", "todos", "o", "a", "derivada", "derivadas"}
    difs = []
    for parte in partes:
        tit = parte.splitlines()[0]
        chave = next((k for k in mapa if tit.startswith(k)), None)
        if not chave:
            continue
        t, c = mapa[chave]
        valores = next(x["valores"] for x in tabs[t]["cols"] if x["nome"] == c)
        texto = parte
        faltam_no_texto = [v for v in valores if not re.search(rf"\b{v}\b", texto)]
        citados = set()
        for bloco in re.findall(r"```text\n(.*?)```", texto, re.S):
            for linha in bloco.splitlines():
                citados |= {m for m in re.findall(r"(?:^|►\s*|/\s*)([a-z][a-z_]*)", linha.strip()) if m not in paradas}
        for linha in texto.splitlines():
            if "estado" in linha.lower() or "→" in linha:
                for negrito in re.findall(r"\*\*([a-z_ →]+)\*\*", linha):
                    citados |= {x.strip() for x in negrito.split("→") if x.strip()}
        fora = sorted(x for x in citados if x not in valores and x not in paradas and not (t == "processo_aplicado" and x in derivados) and len(x) > 3)
        if faltam_no_texto:
            difs.append(f"{t}.{c}: o banco tem {faltam_no_texto}, a §6 não cita")
        if fora:
            difs.append(f"{t}.{c}: a §6 cita {fora}, o banco não tem")
    teste(4, "4.7", "Os estados da especificação (§6) são os mesmos das listas do banco", not difs, "tarefa, ponto, processo, sugestão", difs)
    # 4.8 consultas-chave: perguntas e índices existem
    from modelo_logico import CONSULTAS_CHAVE
    import perguntas as P
    tabs_g = G.montar()
    ids_p = {q["id"] for q in P.PERGUNTAS}
    perfil = __import__("importlib").import_module("medir").PERFIL if os.path.join(RAIZ, "modelo_fisico") in sys.path else None
    erros = []
    for nome, ps, idx in CONSULTAS_CHAVE:
        for p_ in re.findall(r"P\d{2}", ps):
            if p_ not in ids_p:
                erros.append(f"{nome}: {p_} não existe")
        for tab, cols, *_ in [m for m in re.findall(r"(\w+)\(([^)]*)\)", " ; ".join(idx))]:
            cs = [c.strip() for c in cols.split(",")]
            planos = [i["cols"] for i in G.plano_indices(tabs_g[tab])] if tab in tabs_g else []
            if tab in tabs_g and tabs_g[tab]["tipo"] == "ligacao":
                planos.append(list(tabs_g[tab]["unicos"][0][0]))  # a chave da ligação
            if cs not in planos:
                erros.append(f"{nome}: índice {tab}({cols}) não existe")
    tetos = json.load(open(os.path.join(RAIZ, "modelo_fisico", "orcamento_linhas.json"), encoding="utf-8"))["tetos"]
    for p_ in sorted(ids_p):
        if p_ not in tetos:
            erros.append(f"{p_} sem teto de linhas")
        if perfil is not None and p_ not in perfil:
            erros.append(f"{p_} sem uso por dia no perfil")
    teste(4, "4.8", "As consultas-chave apontam para perguntas e índices que existem, e toda pergunta tem teto e uso por dia", not erros,
          f"{len(CONSULTAS_CHAVE)} consultas-chave, {len(ids_p)} perguntas", erros)
    # 4.9 o núcleo não depende de nenhum tipo de negócio (pedido do usuário em 21/12/2026, versão 1.67)
    achados = []
    # o núcleo não aponta para nenhuma tabela das partes específicas (D-058, que estendeu a D-030 a todas): quem guarda a
    # ligação é a parte específica, e o núcleo nem sabe que ela existe
    NUCLEO = {"Fundação", "Contatos e marcas", "Projetos e entregáveis", "Biblioteca: os moldes", "Execução: os processos em uso", "Agenda"}
    sm = {t_["nome"] for t_ in tabs.values() if t_["bloco"] == "Social media"}
    especificas = {t_["nome"] for t_ in tabs.values() if t_["bloco"] not in NUCLEO}
    for t_ in tabs.values():
        if t_["bloco"] not in NUCLEO:
            continue
        for c in t_["cols"]:
            if c.get("ref") in especificas:
                achados.append(f"{t_['nome']}.{c['nome']} aponta para {c['ref']} ({tabs[c['ref']]['bloco']} é uma parte específica, D-058)")
            if re.search(r"drive|figma|telegram|claude|codex", c["nome"]):
                achados.append(f"{t_['nome']}.{c['nome']}: nome de fornecedor numa coluna do núcleo (D-058)")
    # o agente e os canais de aviso são listas que você edita, não listas fechadas no banco (D-058)
    _ml = json.load(open(os.path.join(RAIZ, "modelo_logico", "modelo_logico.json"), encoding="utf-8"))
    if "FerramentaIA" in _ml["enums"] or "ferramentas_ia" not in _ml["listas"] or "canais_aviso" not in _ml["listas"]:
        achados.append("a ferramenta de IA ou os canais de aviso voltaram a ser lista fechada (D-058)")
    # as duas chaves do social media estão nas Configurações
    for arq in ("DECISOES.md", "ESPECIFICACAO_TECNICA.md"):
        for chave in ("social_media_empresa", "social_media_clientes"):
            if chave not in ler(arq):
                achados.append(f"{arq}: falta a configuração {chave}")
    # frases que tratavam a agência como parte do sistema não voltam nos documentos que descrevem o sistema
    retiradas = [r"O primeiro uso, e o exemplo", r"Servi[cç]os iniciais", r"papelaria das cl[ií]nicas",
                 r"Cat[aá]logo dos 5 servi[cç]os", r"\(\"ag[eê]ncia [eé] consultoria\"\)", r"ag[eê]ncia [eé] consultoria, nada r[ií]gido"]
    for arq in ("00_LEIA_PRIMEIRO.md", "README.md", "ESPECIFICACAO_TECNICA.md", "MODELO_CONCEITUAL.md", "MODULOS.md",
                "GLOSSARIO.md", "ONDE_PARAMOS.md", "testes/revisao_manual.md"):
        for ln, linha in enumerate(ler(arq).splitlines(), 1):
            for rx in retiradas:
                if re.search(rx, linha, re.I):
                    achados.append(f"{arq}:{ln}: {re.search(rx, linha, re.I).group(0)}")
    teste(4, "4.9", "O núcleo do sistema não depende de nenhum tipo de negócio: agência, clínicas e social media aparecem só como exemplo "
          "ou como módulo opcional", not achados, f"{len(especificas)} tabelas das partes específicas ({len(sm)} do social media), nenhuma apontada pelo núcleo" if not achados else "", achados)


# =============================================================== 5. As páginas abrem sem erro
PAGINAS = ["visualizacao/modelo_conceitual.html", "visualizacao/modelo_logico.html", "visualizacao/referencia_ux.html",
           "prototipo_validacao/validacao.html", "visualizacao/revisao_fase2.html"]


def grupo5():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        teste(5, "5.1", "As páginas abrem sem erro, no computador e no celular", None, "Playwright não instalado aqui")
        return
    achados, externos = [], set()
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for pag in PAGINAS:
            for largura in (1280, 390):
                pg = b.new_page(viewport={"width": largura, "height": 900})
                erros = []
                pg.on("pageerror", lambda e, erros=erros: erros.append(str(e)[:160]))
                pg.on("console", lambda m, erros=erros: m.type == "error" and erros.append(m.text[:160]))
                locais = []
                pg.on("requestfailed", lambda r, locais=locais: locais.append(r.url.replace("file://" + RAIZ + "/", "")) if r.url.startswith("file:")
                      else externos.add(re.sub(r"^https?://([^/]+).*", r"\1", r.url)))
                pg.goto("file://" + os.path.join(RAIZ, pag))
                pg.wait_for_timeout(1200)
                erros = [e for e in erros if "net::" not in e and "Failed to load resource" not in e]
                largo = pg.evaluate("document.documentElement.scrollWidth")
                if erros:
                    achados.append(f"{pag} ({largura}px): {erros[0]}")
                if locais:
                    achados.append(f"{pag} ({largura}px): não carregou {len(locais)} arquivo(s) do pacote, ex.: {locais[0]}")
                if largo > largura + 1:
                    achados.append(f"{pag} ({largura}px): a página fica mais larga que a tela ({largo}px)")
                pg.close()
        b.close()
    teste(5, "5.1", "As páginas abrem sem erro e sem rolar para o lado, no computador (1280px) e no celular (390px)", not achados,
          f"{len(PAGINAS)} páginas" + (f"; não alcançáveis daqui (fontes e bibliotecas da internet): {', '.join(sorted(externos))}" if externos else ""), achados)


# =============================================================== relatório
def escrever_md():
    rev = os.path.join(RAIZ, "testes", "revisao_manual.md")
    revisao = open(rev, encoding="utf-8").read() if os.path.exists(rev) else "_Ainda não feita._\n"
    nomes = {1: "Refazer tudo do zero", 2: "Os modelos casam", 3: "O sistema se comporta", 4: "Os documentos não se contradizem", 5: "As páginas abrem sem erro"}
    ok = sum(1 for r in RES if r["ok"] is True)
    falha = [r for r in RES if r["ok"] is False]
    pulou = [r for r in RES if r["ok"] is None]
    o = ["# Testes de conformidade — mHBOS", "",
         "**Gerado** por `testes/bateria.py` (grupos 1 a 5) · revisão manual em `testes/revisao_manual.md` (grupo 6) · pedido do usuário em 17/12/2026: "
         "\"rode uma bateria de testes para garantir que o andamento até o momento está em conformidade\", antes da fase 2.", "",
         f"**Resultado:** {ok} de {len(RES)} testes automáticos passaram" + (f"; {len(falha)} falharam" if falha else "") + (f"; {len(pulou)} não rodaram aqui" if pulou else "") + ".", "",
         "## Como repetir", "", "```bash", "python3 testes/bateria.py            # completo (uns 10 minutos; precisa de Node, npm e do Postgres para o 2.4)",
         "python3 testes/bateria.py --rapido   # sem refazer tudo do zero", "```", ""]
    for g in sorted(nomes):
        o += [f"## {g}. {nomes[g]}", "", "| # | Teste | Resultado | Detalhe |", "|---|---|---|---|"]
        for r in [x for x in RES if x["grupo"] == g]:
            res = "✅ passou" if r["ok"] is True else "⚪ não rodou" if r["ok"] is None else "❌ falhou"
            det = (r["detalhe"] or "").replace("|", "/")
            if r["achados"]:
                det += ("; " if det else "") + "; ".join(a.replace("|", "/") for a in r["achados"][:8])
            o.append(f"| {r['id']} | {r['nome']} | {res} | {det} |")
        o.append("")
    o += ["## 6. Releitura das decisões (manual)", "", revisao]
    open(os.path.join(RAIZ, "TESTES_CONFORMIDADE.md"), "w", encoding="utf-8").write("\n".join(o))


def main():
    rapido = "--rapido" in sys.argv
    sys.path.insert(0, os.path.join(RAIZ, "modelo_fisico"))
    if not rapido:
        grupo1()
    grupo2()
    grupo3()
    grupo4()
    grupo5()
    if rapido:
        antigo = os.path.join(RAIZ, "testes", "resultado_bateria.json")
        if os.path.exists(antigo):
            RES[:0] = [r for r in json.load(open(antigo, encoding="utf-8"))["testes"] if r["grupo"] == 1]
    json.dump({"testes": RES}, open(os.path.join(RAIZ, "testes", "resultado_bateria.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    escrever_md()
    falhas = [r["id"] for r in RES if r["ok"] is False]
    print(f"\n{sum(1 for r in RES if r['ok'] is True)} de {len(RES)} passaram" + (f" · falharam: {falhas}" if falhas else ""))
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
