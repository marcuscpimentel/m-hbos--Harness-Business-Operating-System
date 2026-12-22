"""Como uma empresa nasce, muda, recebe pacotes e recebe versões novas do core. Referência para o núcleo final."""
import copy, hashlib, json, os, re, sqlite3, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); sys.path[:0] = [AQUI, RAIZ, os.path.join(RAIZ, "motor"), os.path.join(RAIZ, "formatos")]
import fabrica as F, essenciais_v2 as V
from fabrica import Recusa
from nucleo import Nucleo, Erro, J, L
CORE = "2.0.0"; ORDEM = ("esquema", "conexao", "funcao", "processo", "fluxo")
num = lambda v: tuple(int(x) for x in v.split("."))
marca = lambda p: hashlib.sha256(json.dumps(p, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
CHAVE = dict(tabelas="nome", campos="nome", etapas="apelido", nos="id", recebe="chave", entrega="chave", compartilhado="chave", acoes="nome")
NADA = object(); EXTRAS = ("quem_muda", "aberto_quando", "parte_de")
def chave_de(cam, xs):
    if cam and cam[-1] == "ligacoes": return lambda x: x.get("id") or f"{x['de']}:{x['resultado']}:{x['para']}"
    k = CHAVE.get(cam[-1]) if cam else None
    return (lambda x: x[k]) if k and xs and all(isinstance(x, dict) and k in x for x in xs) else None
def juntar(base, meu, novo, cam=(), usar=()):
    """Compara três desenhos: como veio, como está na empresa e como vem agora. Só pergunta quando os dois mudaram o mesmo lugar."""
    if meu == novo or novo == base: return meu, []
    if meu == base: return novo, []
    aqui = "/".join(cam)
    if all(isinstance(x, dict) for x in (base, meu, novo)):
        o, c = {}, []
        for k in list(dict.fromkeys([*novo, *meu])):
            r, x = juntar(base.get(k, NADA), meu.get(k, NADA), novo.get(k, NADA), cam + (k,), usar); c += x
            if r is not NADA: o[k] = r
        return o, c
    if all(isinstance(x, list) for x in (meu, novo)) and (isinstance(base, list) or base is NADA):
        b = base if isinstance(base, list) else []; f = chave_de(cam, meu + novo + b)
        if f:
            B, M, N = ({f(x): x for x in y} for y in (b, meu, novo)); r, c = {}, []
            for k in dict.fromkeys([*N, *M]):
                x, y = juntar(B.get(k, NADA), M.get(k, NADA), N.get(k, NADA), cam + (k,), usar); c += y
                if x is not NADA: r[k] = x
            comum = [k for k in B if k in M and k in N]; ob, om, on = ([k for k in y if k in comum] for y in (B, M, N))
            if om != ob and on != ob and om != on: c.append(dict(onde=aqui, assunto="ordem", seu=om, pacote=on))
            guia, outra = (list(M), list(N)) if om != ob and not (aqui in usar and on != ob) else (list(N), list(M))
            fim = [k for k in guia if k in r]
            for i, k in enumerate(outra):  # o que só existe do outro lado entra logo depois do vizinho de antes
                if k in r and k not in fim:
                    a = next((z for z in reversed(outra[:i]) if z in fim), None); fim.insert(fim.index(a) + 1 if a else 0, k)
            return [r[k] for k in fim], c
        if all(isinstance(x, (str, int)) for x in meu + novo + b) or cam[-1:] in (("regras",), ("nao_repete",)):  # listas simples: soma o que cada lado pôs e tira o que cada lado tirou
            return [x for x in novo if x in meu or x not in b] + [x for x in meu if x not in novo and x not in b], []
    if aqui in usar: return novo, []
    return meu, [dict(onde=aqui, assunto="valor", seu=None if meu is NADA else meu, pacote=None if novo is NADA else novo)]
SUSPEITO = [("endereço da internet", r"https?://"), ("e-mail", r"[\w.]+@[\w-]+\.\w"), ("telefone", r"\(?\d{2}\)?\s?9?\d{4}-?\d{4}\b"), ("CPF ou CNPJ", r"\d{3}\.\d{3}\.\d{3}-\d\d|\d{2}\.\d{3}\.\d{3}/\d{4}-\d\d"), ("senha ou chave", r"(?i)\b(sk-|ghp_|bearer |api[_-]?key|senha\s*[:=])")]
class Empresa(Nucleo):
    """Um banco por empresa."""
    # ---------- nascer
    @classmethod
    def nascer(cls, nome, ligados=None, codigos=()):
        s = cls(); s.codigos = set(codigos); s.lote([x for g, c, v in (("empresa", "nome", nome), ("empresa", "fuso", "-3 hours"), ("sistema", "versao_core", CORE)) for x in s.ins("configuracao", grupo=g, chave=c, valor=J(v), valor_padrao=J(v))])
        s.instalar(fechar("essenciais", "2.0.0", [so_formato(e) for e in V.ESQUEMAS] + V.FUNCOES))
        for e in V.ESQUEMAS:
            if ligados is not None and e["nome"] not in ligados: s.lote(s.muda("esquema_instalado", s.um("SELECT * FROM esquema_instalado WHERE nome=?", e["nome"]), "voce", ligado=0))
        return s
    def core(s): return L(s.um("SELECT valor FROM configuracao WHERE chave='versao_core'")["valor"])
    # ---------- ler o que existe
    def esquema(s, nome):
        e = s.um("SELECT * FROM esquema_instalado WHERE nome=? AND excluido_em IS NULL", nome)
        if not e: return None
        o = dict(peca="esquema", nome=nome, categoria=e["categoria"], depende=L(e["depende"]) or [], tabelas=[])
        if e["visoes"]: o["visoes"] = L(e["visoes"])
        for t in s.q("SELECT * FROM definicao_tabela WHERE esquema_id=? AND excluido_em IS NULL ORDER BY id", e["id"]):
            r = L(t["regras"]) or {}; cs = []
            for c in s.q("SELECT * FROM definicao_campo WHERE tabela_id=? AND excluido_em IS NULL ORDER BY ordem", t["id"]):
                d = dict(nome=c["nome"], tipo=c["tipo"], rotulo=c["rotulo"]); d |= {k: c[k] for k in ("lista", "ajuda") if c[k]} | {k: True for k in ("obrigatorio", "sigiloso", "escondido", "so_se_existir") if c[k]}
                if c["opcoes"]: d["opcoes"] = L(c["opcoes"])
                if c["aponta_para"]: d["aponta"] = c["aponta_para"]
                cs.append(d)
            o["tabelas"].append(dict(nome=t["nome"], rotulo=t["rotulo"], campos=cs, regras=r.get("regras", []), nao_repete=r.get("nao_repete", [])) | {k: r[k] for k in EXTRAS if r.get(k)})
        return o
    def peca(s, tipo, nome):
        if tipo == "esquema": return s.esquema(nome)
        if tipo == "conexao":
            c = s.um("SELECT * FROM conexao WHERE nome=? AND excluido_em IS NULL", nome)
            if not c: return None
            o = dict(peca="conexao", nome=nome, tipo=c["tipo"], servico=c["servico"], se_cair=c["se_cair"], acoes=[L(a["definicao"]) for a in s.q("SELECT * FROM acao_conexao WHERE conexao_id=? AND excluido_em IS NULL ORDER BY id", c["id"])])
            return o | ({"segredo": c["nome_segredo"]} if c["nome_segredo"] else {})
        a, b, k = dict(processo=("modelo_processo", "versao_modelo_processo", "modelo_id"), fluxo=("fluxo", "versao_fluxo", "fluxo_id"), funcao=("funcao", "versao_funcao", "funcao_id"))[tipo]
        r = s.um(f"SELECT v.definicao FROM {a} m JOIN {b} v ON v.{k}=m.id WHERE m.nome=? AND m.excluido_em IS NULL ORDER BY v.numero DESC LIMIT 1", nome); return L(r["definicao"]) if r else None
    def existe(s, t): return bool(s.um("SELECT 1 x FROM sqlite_master WHERE type='table' AND name=?", t))
    def real(s, t, novas=()):
        """Só os campos que já podem existir: o que aponta para um esquema ausente espera por ele."""
        return dict(t, campos=[c for c in t["campos"] if not (c.get("so_se_existir") and c["tipo"] == "referencia" and c["aponta"] not in novas and not s.existe(c["aponta"]))])
    # ---------- esquemas
    def preparar_esquema(s, e, novas, antes=None):
        """Descrever, conferir e mostrar o efeito. Devolve (o que gravar, o que muda, avisos) sem mexer em nada."""
        antes = antes if antes is not None else s.esquema(e["nome"]); l, muda, avisos = [], [], []
        motor = {r["name"] for r in s.q("SELECT name FROM sqlite_master WHERE type='table'")} - {r["nome"] for r in s.q("SELECT nome FROM definicao_tabela")}
        for d in e.get("depende", []):
            x = s.um("SELECT categoria,ligado FROM esquema_instalado WHERE nome=?", d); y = s.extra.get(("esquema", d))
            if not x and not y: raise Recusa(f"{e['nome']} precisa do esquema {d}")
            if e["categoria"] == "essencial" and (x or y)["categoria"] == "livre": raise Recusa("um essencial não pode depender de um livre")
        ex = s.um("SELECT * FROM esquema_instalado WHERE nome=?", e["nome"]); eid = ex["id"] if ex else s.id("esq")
        if ex: l += s.muda("esquema_instalado", ex, "voce", versao=ex["versao"] + 1, depende=J(e.get("depende", [])), visoes=J(e.get("visoes")))
        else: l += s.ins("esquema_instalado", "voce", id=eid, nome=e["nome"], categoria=e["categoria"], depende=J(e.get("depende", [])), visoes=J(e.get("visoes")))
        va = {t["nome"]: t for t in (antes or {"tabelas": []})["tabelas"]}; ddl = []
        for f in va.keys() - {t["nome"] for t in e["tabelas"]}: raise Recusa(f"a tabela {f} não é apagada. Desligue o esquema, e os dados continuam guardados")
        for t in e["tabelas"]:
            n = F.nome_ok(t["nome"]); dono = s.um("SELECT e.nome FROM definicao_tabela t JOIN esquema_instalado e ON e.id=t.esquema_id WHERE t.nome=?", n)
            if n in motor: raise Recusa(f"o nome {n} já é do motor")
            if dono and dono["nome"] != e["nome"]: raise Recusa(f"a tabela {n} já é do esquema {dono['nome']}")
            r = s.real(t, novas)
            for c in r["campos"]:
                if c["tipo"] == "referencia" and c.get("aponta") not in novas and not s.existe(c.get("aponta")): raise Recusa(f"{n}: {c['nome']} aponta para {c.get('aponta')}, que não existe")
            if n in va:
                fisico = [x for x in va[n]["campos"] if s.um("SELECT 1 x FROM definicao_campo c JOIN definicao_tabela t ON t.id=c.tabela_id WHERE t.nome=? AND c.nome=? AND c.criado=1", n, x["nome"])]
                falta = {c["nome"] for c in va[n]["campos"]} - {c["nome"] for c in t["campos"]}
                if falta: raise Recusa(f"{n}: um campo não é apagado. Esconda {', '.join(sorted(falta))}, e o dado continua guardado")
                sql, m, a = F.mudar(dict(va[n], campos=fisico), r, lambda q: [tuple(z) for z in s.c.execute(q)]); ddl += sql; muda += m + ([f"{n}: muda quem pode mudar o quê, ou o que impede excluir"] if any(va[n].get(k) != t.get(k) for k in EXTRAS) else []); avisos += a
                tr = s.um("SELECT * FROM definicao_tabela WHERE nome=?", n); tid = tr["id"]; l += s.muda("definicao_tabela", tr, "voce", rotulo=t.get("rotulo", n), regras=J(dict(regras=t.get("regras", []), nao_repete=t.get("nao_repete", [])) | {k: t[k] for k in EXTRAS if t.get(k)}))
            else:
                ddl += F.tabela_sql(r); muda.append(f"nasce a tabela {n}"); tid = s.id("tab"); l += s.ins("definicao_tabela", "voce", id=tid, esquema_id=eid, nome=n, rotulo=t.get("rotulo", n), regras=J(dict(regras=t.get("regras", []), nao_repete=t.get("nao_repete", [])) | {k: t[k] for k in EXTRAS if t.get(k)}))
            ja = {c["nome"]: c for c in s.q("SELECT * FROM definicao_campo WHERE tabela_id=?", tid)}; feitos = {c["nome"] for c in r["campos"]}
            for i, c in enumerate(t["campos"]):
                v = dict(rotulo=c.get("rotulo", c["nome"]), tipo=c["tipo"], opcoes=J(c.get("opcoes")), lista=c.get("lista"), ajuda=c.get("ajuda"), aponta_para=c.get("aponta"), ordem=i, criado=int(c["nome"] in feitos), **{k: int(bool(c.get(k))) for k in ("obrigatorio", "sigiloso", "escondido", "so_se_existir")})
                if c["nome"] not in ja: l += s.ins("definicao_campo", "voce", tabela_id=tid, nome=c["nome"], **v)
                elif any(ja[c["nome"]][k] != x for k, x in v.items()): l += s.muda("definicao_campo", ja[c["nome"]], "voce", **v)
        return [(x, ()) for x in ddl] + l, muda, avisos
    def esperando(s, novas, mexidos):
        """Campos que esperavam uma tabela que acaba de nascer."""
        l = []
        for e in {r["nome"] for r in s.q("SELECT e.nome FROM definicao_campo c JOIN definicao_tabela t ON t.id=c.tabela_id JOIN esquema_instalado e ON e.id=t.esquema_id WHERE c.criado=0 AND c.aponta_para IN (%s)" % ",".join("?" * len(novas)), *novas)} - set(mexidos) if novas else ():
            l += s.preparar_esquema(s.esquema(e), novas)[0]
        return l
    def alterar_esquema(s, e, confirmar=False):
        """A empresa cria ou muda um esquema. Sem confirmar, só mostra o que vai acontecer."""
        a = s.esquema(e["nome"]); presas = [(t["nome"], r) for t in (a or {"tabelas": []})["tabelas"] for r in t["regras"] if r.get("travada")]
        for n, r in presas:
            if not any(t["nome"] == n and r in t.get("regras", []) for t in e["tabelas"]): raise Recusa(f"{n}: esta regra vem com o sistema e não sai: {r['regra']}")
        velhas = {t["nome"] for t in (a or {"tabelas": []})["tabelas"]}; novas = {t["nome"] for t in e["tabelas"]} - velhas
        l, muda, avisos = s.preparar_esquema(e, novas)
        if confirmar: s.lote(l + s.esperando(novas, [e["nome"]]))
        return dict(muda=muda, avisos=avisos)
    def quem_usa(s, tabelas):
        n = [r["nome"] for r in s.q("SELECT DISTINCT m.nome FROM uso_peca u JOIN versao_modelo_processo v ON v.id=u.dona_id JOIN modelo_processo m ON m.id=v.modelo_id AND m.versao_atual=v.numero WHERE u.peca='tabela' AND u.peca_nome IN (%s) ORDER BY 1" % ",".join("?" * len(tabelas)), *tabelas)]; return n
    def desligar(s, nome, confirmar=False):
        e = s.um("SELECT * FROM esquema_instalado WHERE nome=?", nome); dep = [x["nome"] for x in s.q("SELECT nome,depende FROM esquema_instalado WHERE ligado=1") if nome in (L(x["depende"]) or [])]
        if dep: raise Recusa(f"{', '.join(dep)} depende de {nome}. Desligue antes")
        usa = s.quem_usa([nome] + [t["nome"] for t in s.esquema(nome)["tabelas"]])
        if confirmar: s.lote(s.muda("esquema_instalado", e, "voce", ligado=0))
        return usa
    def ligar(s, nome):
        for d in s.esquema(nome)["depende"]:
            if not s.um("SELECT ligado FROM esquema_instalado WHERE nome=?", d)["ligado"]: raise Recusa(f"ligue {d} antes")
        s.lote(s.muda("esquema_instalado", s.um("SELECT * FROM esquema_instalado WHERE nome=?", nome), "voce", ligado=1))
    # ---------- gravar função e conexão
    def preparar_funcao(s, p, de_fora):
        if p["por_dentro"] == "codigo" and p["nome"] not in s.codigos: raise Recusa(f"a função {p['nome']} é código e este core não a tem. Um pacote não traz programa")
        f = s.um("SELECT * FROM funcao WHERE nome=?", p["nome"]); fid = f["id"] if f else s.id("fun"); n = 1 + (s.um("SELECT max(numero) n FROM versao_funcao WHERE funcao_id=?", fid)["n"] or 0)
        return ([] if f else s.ins("funcao", "voce", id=fid, nome=p["nome"], faz=p["faz"])) + s.ins("versao_funcao", "voce", funcao_id=fid, numero=n, definicao=J(p), **(dict(estado="a_conferir") if de_fora else dict(estado="aprovada", testada_em=s.agora(), aprovada_em=s.agora())))
    def preparar_conexao(s, p):
        c = s.um("SELECT * FROM conexao WHERE nome=?", p["nome"]); cid = c["id"] if c else s.id("con"); l = [] if c else s.ins("conexao", "voce", id=cid, nome=p["nome"], tipo=p["tipo"], servico=p["servico"], nome_segredo=p.get("segredo"), ligada=0)
        ja = {a["nome"]: a for a in s.q("SELECT * FROM acao_conexao WHERE conexao_id=?", cid)}
        for a in p["acoes"]:
            if a["nome"] not in ja: l += s.ins("acao_conexao", "voce", conexao_id=cid, nome=a["nome"], efeito=a["efeito"], liberada=0, aceita_repeticao=int(a.get("aceita_repeticao", False)), definicao=J(a))
            elif L(ja[a["nome"]]["definicao"]) != a: l += s.muda("acao_conexao", ja[a["nome"]], "voce", efeito=a["efeito"], definicao=J(a), liberada=0)  # mudou por dentro: libera de novo
        return l
    # ---------- pacotes
    def exportar(s, nome, versao, pecas, core_minimo=CORE):
        """Leva as peças escolhidas e tudo de que elas precisam. Nunca leva dados, senhas ou execuções."""
        fila, leva = list(pecas), {}; fora = set()
        while fila:
            t, n = fila.pop()
            if (t, n) in leva: continue
            p = s.peca(t, n)
            if not p: raise Recusa(f"{t} {n} não existe")
            if t == "esquema" and p["categoria"] == "essencial": fora.add(n); continue
            leva[t, n] = p
            if t == "fluxo": fila += [("processo", x["processo"]) for x in p["nos"]]
            if t == "esquema": fila += [("esquema", x) for x in p["depende"]]
            for e in p.get("etapas", []):
                fila += [("funcao", f["funcao"]) for f in e.get("funcoes", [])] + ([("funcao", e["funcao"])] if e.get("funcao") else [])
                for k, xs in e.get("conexoes", {}).items():
                    for x in xs:
                        if k != "tabelas": fila.append(("conexao", x["conexao"])); continue
                        d = s.um("SELECT e.nome FROM esquema_instalado e LEFT JOIN definicao_tabela t ON t.esquema_id=e.id WHERE e.nome=? OR t.nome=? LIMIT 1", x["conexao"], x["conexao"])
                        if d: fila.append(("esquema", d["nome"]))
                        else: raise Recusa(f"{n} usa {x['conexao']}, que não existe")
        avisos = []
        def olha(x, cam):
            if isinstance(x, dict): [olha(v, cam + [k]) for k, v in x.items()]
            elif isinstance(x, list): [olha(v, cam + [(v.get("apelido") or v.get("nome") or str(i)) if isinstance(v, dict) else str(i)]) for i, v in enumerate(x)]
            elif isinstance(x, str): avisos.extend(f"{'/'.join(cam)}: parece {n}" for n, r in SUSPEITO if re.search(r, x))
        for (t, n), p in leva.items(): olha(p, [n])
        p = fechar(nome, versao, sorted(leva.values(), key=lambda x: (ORDEM.index(x["peca"]), x["nome"])), core_minimo); return p, dict(conferir=avisos, precisa_ligar=sorted(fora))
    def conferir(s, pac, escolhas=None): return s._pacote(pac, escolhas or {})[1]
    def instalar(s, pac, escolhas=None):
        l, r = s._pacote(pac, escolhas or {})
        if l: s.lote(l)
        return r
    atualizar = instalar
    def _pacote(s, pac, escolhas):
        """escolhas: {'processo/nome': 'manter' ou 'trocar' (nome já usado) ou [lugares em que vale o do pacote]}"""
        if pac.get("marca") != marca({k: v for k, v in pac.items() if k != "marca"}): raise Recusa("o pacote foi alterado depois de fechado")
        if num(pac["core_minimo"]) > num(s.core()): raise Recusa(f"o pacote pede o core {pac['core_minimo']}; aqui é {s.core()}")
        for n, v in (pac.get("precisa") or {}).items():
            tem = s.um("SELECT DISTINCT pacote_versao v FROM peca_instalada WHERE pacote=?", n)
            if not tem or num(tem["v"]) < num(v): raise Recusa(f"instale antes o pacote {n}, versão {v} ou mais nova")
        ant = s.um("SELECT DISTINCT pacote_versao v FROM peca_instalada WHERE pacote=?", pac["nome"])
        if ant and num(ant["v"]) > num(pac["versao"]): raise Recusa(f"já está instalada a versão {ant['v']}, mais nova")
        rel = dict(muda=[], avisos=[], suas=[], escolher=[]); final, orig, pend = {}, {}, {}
        for p in pac["pecas"]:
            k = (p["peca"], p["nome"]); r = f"{p['peca']}/{p['nome']}"; reg = s.um("SELECT * FROM peca_instalada WHERE peca=? AND peca_nome=?", *k); meu = s.peca(*k); esc = escolhas.get(r)
            if reg and reg["pacote"] != pac["nome"] and meu and normal(meu) == normal(p): s.extra[k] = meu; continue  # outro pacote já trouxe esta peça, igual
            if reg and reg["pacote"] != pac["nome"]: raise Recusa(f"{r} já veio do pacote {reg['pacote']}")
            if meu and not reg:
                if normal(meu) == normal(p): pass
                elif esc == "manter": rel["suas"].append(r); s.extra[k] = meu; continue
                elif esc != "trocar" or p["peca"] in ("esquema", "conexao"): raise Recusa(f"já existe {r}, criado aqui. " + ("Mantenha o seu ou mude o nome" if p["peca"] in ("esquema", "conexao") else "Mantenha o seu ou troque pelo do pacote"))
            orig[k] = (reg, p); f, c = p, []
            if reg and meu:
                base = L(reg["original"]); dec = isinstance(esc, (list, tuple)); f, c = juntar(normal(base), normal(meu), normal(p), (), esc if dec else ())
                if dec: c = []; f = normal(p) if "" in esc else f  # já escolheu: o que não citou fica como está na empresa
                if p["peca"] == "esquema": f = nada_some(meu, f, normal(p))
                if normal(meu) != normal(base): rel["suas"].append(r)
            final[k] = f; pend[k] = c
        ordem = sorted(final, key=lambda k: ORDEM.index(k[0])); novas = {t["nome"] for k in ordem if k[0] == "esquema" for t in final[k]["tabelas"] if not s.existe(t["nome"])}
        s.extra |= {k: final[k] for k in ordem}
        try:
            # peças que mudaram e não encaixam mais: fica a da empresa, e o motivo aparece para ela escolher
            while True:
                ruim = None
                fl = {n: (s.extra.get(("fluxo", n)) or s.peca("fluxo", n)) for n in [r["nome"] for r in s.q("SELECT nome FROM fluxo WHERE situacao='ativo' AND excluido_em IS NULL")] + [k[1] for k in ordem if k[0] == "fluxo"]}
                for k in [k for k in ordem if k[0] == "processo"] + [("fluxo", n) for n in fl]:
                    p = s.extra.get(k) or fl[k[1]]
                    try: (s.conferir_processo if k[0] == "processo" else s.conferir_fluxo)(p)
                    except (Erro, StopIteration, KeyError) as x:
                        culpa = [k] if k in final and s.peca(*k) and final[k] != s.peca(*k) else []
                        if k[0] == "fluxo": culpa += [("processo", n["processo"]) for n in p["nos"] if ("processo", n["processo"]) in final and s.peca("processo", n["processo"]) and final["processo", n["processo"]] != s.peca("processo", n["processo"])]
                        if not culpa: raise Recusa(f"{k[0]}/{k[1]}: {x}")
                        for q in culpa: final[q] = s.extra[q] = s.peca(*q); pend[q] = [dict(onde="", assunto=f"a versão nova não encaixa: {x}", seu=None, pacote=orig[q][1])]
                        ruim = True; break
                if not ruim: break
            l = []
            for k in ordem:
                f, reg = final[k], orig[k][0]; igual = s.peca(*k) is not None and normal(s.peca(*k)) == normal(f)
                if not igual:
                    if k[0] == "esquema": a, m, av = s.preparar_esquema(f, novas); rel["muda"] += m; rel["avisos"] += av
                    elif k[0] == "conexao": a = s.preparar_conexao(f); rel["muda"].append(f"conexão {k[1]}: entra desligada, sem senha e com as ações fechadas")
                    elif k[0] == "funcao": a = s.preparar_funcao(f, pac["nome"] != "essenciais"); rel["muda"].append(f"função {k[1]}: " + ("vem com o sistema, já testada" if pac["nome"] == "essenciais" else "entra para conferir antes do primeiro uso"))
                    else: a, av = s.preparar(f); rel["avisos"] += av; rel["muda"].append(f"{k[0]} {k[1]}: " + ("versão nova" if s.peca(*k) else "novo"))
                    l += a
                v = dict(pacote_versao=pac["versao"], versao=orig[k][1].get("versao", 1), original=J(orig[k][1]) if not (reg and pend[k]) else reg["original"], pendente=J(pend[k]) if pend[k] else None)
                if not reg: l += s.ins("peca_instalada", "voce", pacote=pac["nome"], peca=k[0], peca_nome=k[1], **v)
                elif any(reg[a] != b for a, b in v.items()): l += s.muda("peca_instalada", reg, "voce", **v)
                rel["escolher"] += [dict(peca="/".join(k), **c) for c in pend[k]]
            l += s.esperando(novas, [k[1] for k in ordem if k[0] == "esquema"])
        finally: s.extra = {}
        return l, rel
    # ---------- core
    def atualizar_core(s, versao, passos, essenciais=None):
        """Uma versão nova do core mexe só nas tabelas do motor. Os essenciais chegam como pacote e respeitam o que a empresa mudou."""
        if num(versao) <= num(s.core()): return dict(muda=[], avisos=[], suas=[], escolher=[])
        minhas = {r["nome"] for r in s.q("SELECT nome FROM definicao_tabela")}
        for q in passos:
            m = re.match(r"\s*(CREATE TABLE|ALTER TABLE|CREATE UNIQUE INDEX \w+ ON|CREATE INDEX \w+ ON|UPDATE|INSERT INTO)\s+(\w+)", q, re.I)
            if not m: raise Recusa("a mudança do core usa um comando que não é permitido")
            if m[2] in minhas: raise Recusa(f"a mudança do core mexe em {m[2]}, que é da empresa")
            if m[1].upper() == "CREATE TABLE" and not m[2].startswith("mh_"): raise Recusa(f"tabela nova do motor começa com mh_: {m[2]}")
            if re.search(r"\bDROP\b|\bRENAME\b", q, re.I): raise Recusa("a mudança do core não apaga nem troca nomes")
        l, r = s._pacote(essenciais, {}) if essenciais else ([], dict(muda=[], avisos=[], suas=[], escolher=[]))
        s.lote([(q, ()) for q in passos] + l + s.muda("configuracao", s.um("SELECT * FROM configuracao WHERE chave='versao_core'"), valor=J(versao))); return r
def nada_some(meu, f, novo):
    """Pacote que tira um campo ou uma tabela não apaga: o campo fica escondido, e o dado continua."""
    f = copy.deepcopy(f); T = {t["nome"]: t for t in f["tabelas"]}
    for t in meu["tabelas"]:
        if t["nome"] not in T: f["tabelas"].append(copy.deepcopy(t)); continue
        tem = {c["nome"] for c in T[t["nome"]]["campos"]}
        T[t["nome"]]["campos"] += [{k: v for k, v in c.items() if k != "obrigatorio"} | {"escondido": True} for c in t["campos"] if c["nome"] not in tem]
    return f
def so_formato(e):
    e = copy.deepcopy(e); e.pop("rotulo", None); return e
def normal(p):
    p = {k: v for k, v in copy.deepcopy(p).items() if k != "versao"}
    if p["peca"] == "esquema":
        p.setdefault("depende", [])
        for t in p["tabelas"]:
            t.setdefault("rotulo", t["nome"]); t.setdefault("regras", []); t.setdefault("nao_repete", [])
            for i, c in enumerate(t["campos"]): t["campos"][i] = {"rotulo": c["nome"], **{k: v for k, v in c.items() if v not in (False, None)}}
    if p["peca"] == "conexao": p.setdefault("se_cair", "esperar")
    return p
def fechar(nome, versao, pecas, core_minimo=CORE, precisa=None):
    p = dict(peca="pacote", nome=nome, versao=versao, core_minimo=core_minimo, pecas=pecas) | ({"precisa": precisa} if precisa else {}); return p | {"marca": marca(p)}
