"""A bateria do pacote 2.0: roda as provas de cada parte e confere se os documentos batem.
Uso: python3 testes/bateria.py [--rapido]   (o rápido usa menos rodadas sorteadas e pula o D1)
Escreve testes/resultado_bateria.json e TESTES_CONFORMIDADE.md."""
import datetime, glob, json, os, re, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); RAPIDO = "--rapido" in sys.argv; RES = []; AMB = {**os.environ, "PYTHONDONTWRITEBYTECODE": "1", "WRANGLER_SEND_METRICS": "false", "CI": "1"}
ler = lambda p: open(os.path.join(RAIZ, p), encoding="utf-8").read()
def teste(g, n, ok, det="", achados=()): RES.append(dict(grupo=g, nome=n, ok=ok, detalhe=det, achados=list(achados)[:20])); print({True: "PASSOU", False: "FALHOU", None: "NÃO RODOU"}[ok], n, "·", det); [print("   -", a) for a in list(achados)[:20]]
def roda(cwd, *cmd):
    r = subprocess.run(cmd, cwd=os.path.join(RAIZ, cwd), env=AMB, capture_output=True, text=True, timeout=1800); return r.returncode, r.stdout + r.stderr
def prova(g, nome, cwd, *cmd):
    c, o = roda(cwd, *cmd); m = re.findall(r"^\s*(\d+) de (\d+)", o, re.M); ruins = [l for l in o.split("\n") if l.startswith("FALHOU")]
    ok = c == 0 and not ruins and (not m or m[-1][0] == m[-1][1]) and (bool(m) or "PASSOU" in o); teste(g, nome, ok, f"{m[-1][0]} de {m[-1][1]}" if m else ("passou" if ok else "falhou"), ruins or ([] if ok else [o[-600:]]))
P = "As peças e o motor"
prova(P, "Os formatos das peças aceitam o certo e recusam o errado", "formatos", "python3", "prova_pecas.py")
prova(P, "As funções básicas e o testador de consultas", "formatos", "python3", "prova_funcoes.py")
prova(P, "O motor: processos, blocos, quedas no meio da gravação e casos sorteados", "motor", "python3", "prova_motor.py", "40" if RAPIDO else "300")
prova(P, "As conexões, o programa do computador e o porteiro", "conexoes", "python3", "prova_conexoes.py")
B = "O banco e a instalação"
prova(B, "A empresa nasce, muda tabelas, instala e atualiza pacotes sem perder nada", "instalacao", "python3", "prova_instalacao.py")
prova(B, "As consultas gerais do motor", "instalacao", "python3", "prova_consultas_motor.py")
prova(B, "Os 18 esquemas livres", "livres", "python3", "prova_livres.py")
prova(B, "Os modelos gerais: copiar, rodar e exportar", "modelos", "python3", "prova_modelos.py")
if not os.path.isdir(os.path.join(RAIZ, "motor", "d1", "node_modules")): teste(B, "O esquema Drizzle cria o mesmo banco", None, "falta: cd motor/d1 && npm ci")
else:
    prova(B, "O esquema Drizzle cria o mesmo banco do motor", "motor", "python3", "conferir_drizzle.py")
    if RAPIDO: teste(B, "A instalação no D1 local", None, "pulado no modo rápido")
    else: prova(B, "A instalação, a fábrica e um pacote no D1 local, iguais ao SQLite", "instalacao", "python3", "prova_d1.py")
K = "Os contratos"
if not os.path.isdir(os.path.join(RAIZ, "contratos", "node_modules")): teste(K, "Os contratos", None, "falta: cd contratos && npm ci")
else:
    antes = ler("contratos/src/entidades.ts") + ler("contratos/src/tipos.ts"); roda("contratos", "python3", "gerar_entidades.py"); teste(K, "Os contratos das tabelas saem do modelo do motor", antes == ler("contratos/src/entidades.ts") + ler("contratos/src/tipos.ts"), "em dia")
    c, o = roda("contratos", "npx", "tsc", "--noEmit"); teste(K, "O código dos contratos compila", c == 0, "TypeScript estrito", [o[:400]] if c else [])
    c, o = roda("contratos", "python3", "exportar_casos.py"); teste(K, "Os casos do motor foram exportados", c == 0 and "0 em que o motor tropeça" in o, o.strip().split("\n")[-1][:120])
    prova(K, "Os contratos dizem o mesmo que o motor, e o agente só faz o que pode", "contratos", "node", "--no-warnings", "validar.ts")
    antes = [ler("contratos/portas/" + x) for x in ("openapi.json", "mcp.json", "canal.json", "acoes.json")]; prova(K, "A API, as ferramentas do agente e o canal saem do catálogo", "contratos", "node", "--no-warnings", "gerar_portas.ts")
    teste(K, "Os arquivos das portas estão em dia", antes == [ler("contratos/portas/" + x) for x in ("openapi.json", "mcp.json", "canal.json", "acoes.json")], "4 arquivos")
    try:
        from openapi_spec_validator import validate; validate(json.loads(ler("contratos/portas/openapi.json"))); teste(K, "A API passa num validador que não é nosso", True, "OpenAPI 3.1")
    except ImportError: teste(K, "A API passa num validador que não é nosso", None, "falta: pip install openapi-spec-validator")
    except Exception as e: teste(K, "A API passa num validador que não é nosso", False, "", [str(e)[:300]])
V = "Comparado com a 1.73"
prova(V, "Os mesmos dados dão as mesmas respostas, com as mesmas regras", "conferencia", "python3", "prova_dados.py")
prova(V, "As perguntas do dia a dia que ficaram com o motor", "conferencia", "python3", "prova_perguntas.py")
# ---------------------------------------------------------------- documentos
D = "Os documentos"
MD = [os.path.relpath(p, RAIZ) for p in glob.glob(RAIZ + "/**/*.md", recursive=True) if "node_modules" not in p and "/historico/" not in p and "/referencia_marco01/" not in p]; REGISTRO = {"DECISOES.md", "CHANGELOG.md", "PERGUNTAS_ABERTAS.md", "GLOSSARIO.md", "MATRIZ_MARCO01.md", "benchmarks/BM-F1_MODELAGEM.md", "benchmarks/BM-F2_CONTRATOS.md"}; ATUAIS = [m for m in MD if m not in REGISTRO]
dec = ler("DECISOES.md"); ids = set(re.findall(r"^### (D-\d{3})", dec, re.M)); qs = set(re.findall(r"Q-\d{3}", ler("PERGUNTAS_ABERTAS.md"))); faltam = sorted({f"{m}: {x}" for m in MD for x in re.findall(r"\bD-\d{3}\b", ler(m)) if x not in ids} | {f"{m}: {x}" for m in MD for x in re.findall(r"\bQ-\d{3}\b", ler(m)) if x not in qs})
teste(D, "Toda decisão e pergunta citada existe", not faltam, f"{len(ids)} decisões", faltam)
ind = dict(re.findall(r"^\| (D-\d{3}) \|.*?\| \*\*(\w+)", dec, re.M)); sem = sorted(ids - set(re.findall(r"^\| (D-\d{3}) \|", dec, re.M))); teste(D, "Toda decisão está no índice", not sem, f"{len(ids)} no índice", sem)
todos = {os.path.relpath(p, RAIZ) for p in glob.glob(RAIZ + "/**/*", recursive=True) if "node_modules" not in p}; nomes = {os.path.basename(t) for t in todos if not t.startswith("historico/")}; velhos = {os.path.basename(t) for t in todos}
FORA = {"TESTES_CONFORMIDADE.md", "resultado_bateria.json", "SKILL.md", "AGENTS.md", "CLAUDE.md", "PAINEL.md"}; ex = lambda c, m: c in todos or c.rstrip("/") in todos or os.path.normpath(os.path.join(os.path.dirname(m), c)) in todos or os.path.basename(c) in FORA or "contratos/" + c in todos or c.startswith(("db/", "packages/", "apps/", "controle/", "skills/", "specs/"))
sem = sorted({f"{m}: {c}" for m in ATUAIS for c in re.findall(r"`([\w./-]+\.(?:md|py|ts|json|sql|html|txt|sh|mjs))`", ler(m)) if not ex(c, m) and not ("/" not in c and c in nomes)}); teste(D, "Todo arquivo citado nos documentos atuais existe", not sem, f"{len(ATUAIS)} documentos", sem)
SUMIU = {"REFERENCIAS.md", "build_referencia_ux.py", "referencias.html", "analise_acoplamento_v1.72.md"}  # já não existiam na 1.73
sem = sorted({f"{m}: {c}" for m in REGISTRO for c in re.findall(r"`([\w./-]+\.(?:md|py|ts|json|sql|html))`", ler(m)) if os.path.basename(c) not in velhos and os.path.basename(c) not in FORA | SUMIU}); teste(D, "O que os registros antigos citam está no pacote ou no histórico", not sem, "", sem)
v = re.search(r"\*\*Versão:\*\* ([\d.]+)", ler("00_LEIA_PRIMEIRO.md")).group(1), re.search(r"^## ([\d.]+)", ler("CHANGELOG.md"), re.M).group(1); teste(D, "A versão é a mesma na entrada e no histórico de versões", v[0] == v[1], " × ".join(v))
mm = json.loads(ler("motor/modelo_motor.json"))["tabelas"]; nt, nc = len(mm), sum(len(t["cols"]) for t in mm); port = json.loads(ler("contratos/portas/mcp.json"))["ferramentas"]
erro = [f"{m}: {a} {b}" for m in ATUAIS for a, b in re.findall(r"\b(\d+) (tabelas do motor|ferramentas do agente)", ler(m)) if int(a) != (nt if "tabelas" in b else len(port))]; teste(D, "Os números citados batem com o que existe", not erro, f"{nt} tabelas no motor, {nc} colunas, {len(port)} ferramentas", erro)
NEG = re.compile(r"\b(clientes?|contatos?|leads?|propostas?|contratos?|parcelas?|vendas?|posts?|marcas?|ag[êe]ncia|cl[íi]nicas?|figma|canva|instagram)\b", re.I)
ruim = [t["nome"] for t in mm if NEG.search(t["nome"].replace("_", " "))] + [f"{t['nome']}.{c['nome']}" for t in mm for c in t["cols"] if NEG.search(c["nome"].replace("_", " ")) and not c["nome"].startswith("marca")]; teste(D, "Nenhuma tabela ou coluna do motor fala de um negócio", not ruim, f"{nt} tabelas", ruim)
ruim = sorted({f"{m}: {x}" for m in ATUAIS for x in re.findall(r"InovaCl[íi]nicas", ler(m)) if m != "00_LEIA_PRIMEIRO.md"}); teste(D, "O nome antigo do projeto não sobrou", not ruim, "", ruim)
VELHO = r"\b(tarefa_pronta|assumir_tarefa|concluida_por_ia|aguardando_entrada|ligacao_processo|profundidade_max_processos|operar_cadastro` com|entregavel_pacote|area_interna|Modelo de Tarefa)\b"
ruim = sorted({f"{m}: {x}" for m in ATUAIS if m not in ("CONTRATOS.md", "LIVRES.md", "MOTOR.md", "FORMATOS.md", "BANCO.md", "INSTALACAO.md") and not m.startswith(("motor/", "referencias")) for x in re.findall(VELHO, ler(m))}); teste(D, "Os documentos atuais não usam nomes que saíram", not ruim, "", ruim)
met = ler("METODO_IMPLEMENTACAO.md"); sem = [f"Fase {i}" for i in range(8) if f"### Fase {i} " not in met] + [s for s in ("## 12. Fluxo de trabalho nas fases de código", "### 12.10") if s not in met]; teste(D, "O planejamento das fases 0 a 7 está inteiro", not sem, "8 fases e o trabalho com várias IAs", sem)
inv = ler("historico/refatoracao_v2/INVENTARIO.md"); lin = re.findall(r"^\|.*\| (Feito|Fase \d|Aberta|Histórico) \|$", inv, re.M); tot = int(re.search(r"(\d+) linhas", inv).group(1)); teste(D, "Cada linha do inventário da 1.73 tem uma situação", len(lin) == tot, f"{len(lin)} de {tot}")
# ---------------------------------------------------------------- relatório
okn, rod = sum(r["ok"] is True for r in RES), sum(r["ok"] is not None for r in RES); hoje = datetime.date.today().isoformat()
json.dump({"testes": RES}, open(os.path.join(AQUI, "resultado_bateria.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
md = ["# Testes de conformidade do mHBOS", "", f"**Gerado** por `testes/bateria.py`. **{okn} de {rod} passaram**" + (f"; {len(RES) - rod} não rodaram neste modo." if rod < len(RES) else "."), "", "```bash", "python3 testes/bateria.py            # tudo", "python3 testes/bateria.py --rapido   # menos rodadas sorteadas e sem o D1", "```"]
for g in dict.fromkeys(r["grupo"] for r in RES): md += ["", f"## {g}", "", "| Teste | Resultado | Detalhe |", "|---|---|---|"] + [f"| {r['nome']} | {'✅' if r['ok'] else '❌' if r['ok'] is False else '⚪ não rodou'} | {r['detalhe']} |" for r in RES if r["grupo"] == g]
md += ["", "## O que estes testes não provam", "", "- O sistema em uso: ele ainda não existe. O que roda aqui é a prova do desenho.", "- Drive, Figma, Claude Code, Codex e o D1 na nuvem.", "- Gatilhos por evento, lembretes, sugestões, efeitos da etapa e aprendizados. A regra está escrita e entra nos cenários da fase 3.", "- O context, o centralizador, as receitas e os prazos da 2.2 rodam só na prova do desenho, em Python. Em TypeScript, entram na fase 3.", "- A fábrica de tabelas em Postgres.", "", "A releitura à mão da 1.73 está em `historico/v1.73/testes/revisao_manual.md`.", ""]
open(os.path.join(RAIZ, "TESTES_CONFORMIDADE.md"), "w", encoding="utf-8").write("\n".join(md)); print(f"\n{okn} de {rod} passaram"); raise SystemExit(okn != rod)
