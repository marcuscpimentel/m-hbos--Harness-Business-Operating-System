import json, os, subprocess, sys, tempfile, time, tomllib
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from conectores import *
ok = tot = 0
def t(n, c):
    global ok, tot; tot += 1; ok += bool(c); print("PASSOU" if c else "FALHOU", n)
def cai(f, txt=""):
    try: f(); return False
    except Falha as x: return txt in str(x)
raiz = tempfile.mkdtemp(); AC = {"figma": {"ler_arquivo": "le", "criar_quadro": "altera", "publicar": "sensivel"}}
def trabalho(disco): # a mesma etapa, seja qual for o serviço
    a = disco.enviar("cliente/ref", "../../foto ruim?.png", b"foto", "k1"); p = Programa(raiz, disco); f = disco.listar("cliente/ref"); cs = p.abrir("etapa-1", f, AC)
    lido = [open(c, "rb").read() for c in cs]; open(os.path.join(p.pasta("etapa-1"), "saida", "arte.png"), "wb").write(b"arte nova"); return p, cs, lido
for D in (DiscoA, DiscoB):
    d = D(); p, cs, lido = trabalho(d); dentro = all(os.path.realpath(c).startswith(os.path.realpath(p.pasta("etapa-1"))) for c in cs); o = p.fechar("etapa-1", "cliente/entregas")
    t(f"{D.__name__}: baixa, entrega e apaga a cópia, sem mudar nada na etapa", lido == [b"foto"] and dentro and d.baixar(o[0]["id"]) == b"arte nova" and not os.path.exists(p.pasta("etapa-1")) and not os.path.exists(p.regras("etapa-1")))
d = DiscoA(); p, *_ = trabalho(d); d.cai = 9; e = cai(lambda: p.fechar("etapa-1", "x"), "sem internet"); ficou = os.path.exists(os.path.join(p.pasta("etapa-1"), "saida", "arte.png")); d.cai = 0; o = p.fechar("etapa-1", "x")
t("internet caiu no envio: a etapa não termina, a arte fica guardada e depois sobe", e and ficou and len(d.listar("x")) == 1)
d = DiscoA(); p, *_ = trabalho(d); d.some = 2; o = p.fechar("etapa-1", "x"); t("a resposta do envio se perdeu duas vezes: o arquivo não duplica", len(d.listar("x")) == 1)
d = DiscoA(); i = d.enviar("r", "a.png", b"1", "k"); f = d.listar("r"); d.a[i]["b"] = b"2"; t("arquivo trocado entre a escolha e o uso é percebido", cai(lambda: Programa(raiz, d).abrir("e", f, {}), "mudou"))
t("arquivo grande demais é recusado antes de baixar", cai(lambda: Programa(raiz, d).abrir("e", [dict(id=i, nome="v.mp4", tamanho=10**9)], {}), "grande demais"))
# ---------- porteiro, chamado como o Claude Code chama: pedido na entrada, resposta na saída
d = DiscoA(); p, cs, _ = trabalho(d)
def pede(nome, entrada=None, regras=None, cru=None):
    r = subprocess.run([sys.executable, os.path.join(AQUI, "porteiro.py")], input=cru or json.dumps({"hook_event_name": "PreToolUse", "tool_name": nome, "tool_input": entrada or {}}), capture_output=True, text=True, env={**os.environ, "MHBOS_ETAPA": regras or p.regras("etapa-1")})
    if r.returncode not in (0,): return "erro"
    return "passa" if not r.stdout.strip() else json.loads(r.stdout)["hookSpecificOutput"]["permissionDecisionReason"]
t("porteiro: a ação liberada passa", pede("mcp__figma__criar_quadro") == "passa" and pede("mcp__mhbos__entregar_resultado") == "passa")
t("porteiro: ação não liberada e ação nova do serviço são barradas", "não foi liberada" in pede("mcp__figma__apagar_arquivo") and "não foi liberada" in pede("mcp__outro__tudo"))
t("porteiro: ação sensível espera a sua autorização", "autorização" in pede("mcp__figma__publicar"))
t("porteiro: comando no computador, escrita solta e internet são barrados", all("não é usada" in pede(x) for x in ("Bash", "Write", "WebFetch", "Agent")))
os.symlink("/etc", os.path.join(p.pasta("etapa-1"), "atalho")); t("porteiro: lê só a pasta da etapa, mesmo com caminho disfarçado ou atalho", pede("Read", {"file_path": cs[0]}) == "passa" and all("só pode ler" in pede("Read", {"file_path": x}) for x in ("/etc/passwd", p.pasta("etapa-1") + "/../../segredo", p.pasta("etapa-1") + "/atalho/passwd", p.pasta("etapa-1") + "2/x")))
j = json.load(open(p.regras("etapa-1"))); j["vale_ate"] = time.time() - 1; v = os.path.join(raiz, "velho.json"); json.dump(j, open(v, "w"))
t("porteiro: na dúvida, não. Sem arquivo, com a reserva vencida ou com pedido estragado, barra", "não consegui conferir" in pede("mcp__figma__criar_quadro", regras="/nao/existe") and "reservada" in pede("mcp__figma__criar_quadro", regras=v) and "não consegui conferir" in pede("x", cru="{quebrado"))
c = tomllib.loads(config_codex(AC)); c2 = tomllib.loads(config_codex(AC, ["figma.publicar"])); t("no Codex, a conversa só enxerga as ações da etapa; a sensível entra depois de autorizada", c["mcp_servers"]["figma"]["enabled_tools"] == ["criar_quadro", "ler_arquivo"] and "publicar" in c2["mcp_servers"]["figma"]["enabled_tools"])
# ---------- RAG: só o encaixe
def etapa(r): return "sem trechos" if not (x := r.buscar("tom de voz da marca", "c1")) else x[0]["origem"]
r = RagSimples(); r.guardar("doc1", "O tom de voz da marca é calmo", "c1"); r.guardar("doc2", "O tom de voz da marca é ousado", "c2"); a = etapa(r); r.remover("doc1"); t("RAG: a mesma etapa roda sem ele; com ele, traz a origem e não mistura clientes", etapa(SemRag()) == "sem trechos" and a == "doc1" and etapa(r) == "sem trechos")
print(ok, "de", tot)
