"""Prova do motor sobre o banco de verdade. O estado inteiro mora nas tabelas: entre uma chamada e outra, nada fica na memória.

Como grava: cada passo lê, decide e grava UM lote atômico, com uma guarda. Se outra pessoa mudou o registro, ou se o passo
já foi feito, a guarda derruba o lote inteiro. Se tudo cair entre dois lotes, `avancar` continua do que está gravado.
É o jeito que funciona no D1, que não tem transação com leitura no meio.
"""
import datetime as dt, json, os, re, sqlite3
AQUI = os.path.dirname(os.path.abspath(__file__))
REF = re.compile(r"\{\{([\w.]+)\}\}")
FEITA, LIBERADO = ("concluida", "dispensada"), ("aprovado", "liberado_forcado")
class Erro(Exception): pass
class Conflito(Exception): pass
class Queda(Exception): "O servidor caiu (só nos testes)."
J = lambda x: None if x is None else json.dumps(x, ensure_ascii=False)
L = lambda x: None if x is None else json.loads(x)
def lig_id(l): return l.get("id") or f"{l['de']}:{l['resultado']}:{l['para']}"
def subir(r): # 0.2.1 -> 0.2.1, 0.2, 0
    p = r.split("."); return [".".join(p[:i]) for i in range(len(p), 0, -1)]

class Nucleo:
    def __init__(s, con=None, queda=None):
        s.novo = con is None; s.extra = {}; s.c = con or sqlite3.connect(":memory:", isolation_level=None); s.c.row_factory = sqlite3.Row
        if s.novo: s.c.executescript(open(os.path.join(AQUI, "esquema_sqlite.sql"), encoding="utf-8").read())
        s.c.execute("PRAGMA foreign_keys=ON"); s.queda = queda; s.lotes = 0
        s.hoje = dt.date(2027, 1, 4); s.n = s.c.execute("SELECT count(*) FROM evento_historico").fetchone()[0] * 100
        if s.novo:
            s.c.execute("PRAGMA foreign_keys=OFF")
            for i, t in (("sistema", "sistema"), ("voce", "pessoa"), ("agente", "agente")):
                s.c.execute("INSERT INTO ator(id,tipo,nome,criado_em,criado_por_id) VALUES(?,?,?,?,?)", (i, t, i, s.agora(), "sistema"))
            s.c.execute("PRAGMA foreign_keys=ON")
    # ---------- base
    def agora(s): return f"{s.hoje}T12:00:00.000Z"
    def id(s, p="x"): s.n += 1; return f"{p}-{s.n:09d}"
    def q(s, sql, *a): return [dict(r) for r in s.c.execute(sql, a)]
    def um(s, sql, *a): r = s.q(sql, *a); return r[0] if r else None
    def ins(s, t, por="sistema", **v):
        v.setdefault("id", s.id(t[:3])); v = {"criado_em": s.agora(), "criado_por_id": por, **v}
        if t in ("uso_peca", "versao_processo_sequencia"): v = {k: x for k, x in v.items() if k not in ("id", "criado_em", "criado_por_id")}
        l = [(f"INSERT INTO {t}({','.join(v)}) VALUES({','.join('?' * len(v))})", tuple(v.values()))]
        return l + ([] if t in ("uso_peca", "versao_processo_sequencia", "evento_historico", "evento_sistema") else s.hist(t, v["id"], "criar", por))
    def hist(s, t, i, acao, quem, dif=None):
        return [("INSERT INTO evento_historico(id,momento,ator_id,origem,entidade,entidade_id,acao,diferenca) VALUES(?,?,?,?,?,?,?,?)", (s.id("h"), s.agora(), quem, "evento", t, i, acao, J(dif)))]
    def muda(s, t, r, por="sistema", **v):
        """Altera com guarda: só vale se o registro ainda é o que foi lido."""
        g = (f"INSERT INTO evento_historico(id,momento,ator_id,origem,entidade,entidade_id,acao,diferenca) SELECT ?,?,?,'evento',?,(SELECT id FROM {t} WHERE id=? AND versao_registro=?),'alterar',?",
             (s.id("h"), s.agora(), por, t, r["id"], r["versao_registro"], J({k: x for k, x in v.items() if k in ("estado", "resultado", "situacao")})))
        return [g, (f"UPDATE {t} SET {','.join(k + '=?' for k in v)},alterado_em=?,alterado_por_id=?,versao_registro=versao_registro+1 WHERE id=?", (*v.values(), s.agora(), por, r["id"]))]
    def avisa(s, tipo, t, i, dados=None):
        return [("INSERT INTO evento_sistema(id,ordem,tipo,entidade,entidade_id,dados,criado_em,criado_por_id) SELECT ?,coalesce(max(ordem),0)+1,?,?,?,?,?,'sistema' FROM evento_sistema", (s.id("e"), tipo, t, i, J(dados), s.agora()))]
    def lote(s, l):
        s.lotes += 1
        if s.queda and s.queda("antes"): raise Queda()
        s.c.execute("BEGIN")
        try:
            for sql, a in l: s.c.execute(sql, a)
        except sqlite3.IntegrityError as x:
            s.c.execute("ROLLBACK")
            if "evento_historico.entidade_id" in str(x): raise Conflito()
            if "UNIQUE" in str(x): raise Conflito(str(x))
            raise
        s.c.execute("COMMIT")
        if s.queda and s.queda("depois"): raise Queda()
    # ---------- publicar peças
    def publicar(s, p):
        l, avisos = s.preparar(p); s.lote(l); return avisos
    def preparar(s, p):
        """Confere e devolve o que gravar. Um pacote junta várias peças num lote só."""
        t = {"processo": ("modelo_processo", "versao_modelo_processo", "modelo_id"), "fluxo": ("fluxo", "versao_fluxo", "fluxo_id")}[p["peca"]]
        avisos = s.conferir_processo(p) if p["peca"] == "processo" else s.conferir_fluxo(p)
        m = s.um(f"SELECT * FROM {t[0]} WHERE nome=? AND excluido_em IS NULL", p["nome"]); vid = s.id("v")
        if m: n = m["versao_atual"] + 1; l = s.muda(t[0], m, "voce", versao_atual=n); mid = m["id"]
        else: n = 1; mid = s.id("m"); l = s.ins(t[0], "voce", id=mid, nome=p["nome"])
        l += s.ins(t[1], "voce", id=vid, **{t[2]: mid}, numero=n, definicao=J(p), publicada_em=s.agora())
        uso = set()
        for i, e in enumerate(p.get("etapas", [])):
            l += s.ins("versao_processo_sequencia", versao_modelo_processo_id=vid, ordem=i + 1, tipo="ponto" if e.get("ponto") else "etapa", apelido=e["apelido"])
            for k, xs in e.get("conexoes", {}).items():
                for x in xs:
                    for a in x["acoes"]: uso.add((e["apelido"], "tabela" if k == "tabelas" else "conexao", x["conexao"], a, int(x.get("opcional", False))))
            for f in e.get("funcoes", []): uso.add((e["apelido"], "funcao", f["funcao"], "", 0))
            for k in e.get("skill", []): uso.add((e["apelido"], "skill", k, "", 0))
        for x in p.get("nos", []): uso.add((x["id"], "processo", x["processo"], "", 0))
        for o, pc, nm, a, op in sorted(uso): l += s.ins("uso_peca", dona_entidade=t[1], dona_id=vid, onde=o, peca=pc, peca_nome=nm, acao=a, opcional=op)
        return l, avisos
    def conferir_processo(s, p):
        ap = [e["apelido"] for e in p["etapas"]]
        if len(ap) != len(set(ap)) or {"recebe", "fluxo", "empresa", "de", "entrega", "aprovada", "item"} & set(ap): raise Erro("apelido repetido ou reservado")
        saida, avisos = {}, []
        for i, e in enumerate(p["etapas"]):
            for r in REF.findall(json.dumps(e.get("recebe", {}))):
                a = r.split(".")
                if a[0] == "empresa": continue
                if a[0] == "recebe":
                    if a[1] not in {x["chave"] for x in p["recebe"]}: raise Erro(f"{p['nome']}/{e['apelido']}: o processo não recebe {a[1]}")
                elif a[0] == "fluxo": raise Erro(f"{p['nome']}/{e['apelido']}: o processo não enxerga o fluxo")
                elif a[0] not in saida: raise Erro(f"{p['nome']}/{e['apelido']}: {a[0]} não vem antes")
                elif a[1] not in saida[a[0]]: raise Erro(f"{p['nome']}/{e['apelido']}: {a[0]} não entrega {a[1]}")
            for u in e.get("funcoes", []):
                f = s.um("SELECT v.estado,v.definicao FROM funcao f JOIN versao_funcao v ON v.funcao_id=f.id WHERE f.nome=? ORDER BY v.estado='aprovada' DESC,v.numero DESC LIMIT 1", u["funcao"])
                if ("funcao", u["funcao"]) in s.extra: f = {"estado": "aprovada", "definicao": J(s.extra["funcao", u["funcao"]])}  # a conferir antes do primeiro uso
                if not f: avisos.append(f"falta instalar a função {u['funcao']}"); continue
                if f["estado"] == "a_conferir": avisos.append(f"a função {u['funcao']} espera você conferir")
                elif f["estado"] != "aprovada": raise Erro(f"a função {u['funcao']} ainda não foi aprovada")
                for x in L(f["definicao"]).get("precisa", []):
                    if not any(c["conexao"] == x["conexao"] and x["acao"] in c["acoes"] for c in e.get("conexoes", {}).get(x["tipo"], [])): raise Erro(f"a função {u['funcao']} precisa de {x['acao']} em {x['conexao']}, que a etapa não liberou")
            saida[e["apelido"]] = {x["chave"]: x["tipo"] for x in e["entrega"]}
        for x in p.get("entrega") or []:
            if x["chave"] not in saida.get(x.get("de"), {}): raise Erro(f"{p['nome']}: a entrega {x['chave']} não sai de {x.get('de')}")
        if len(p.get("resultados", ["pronto"])) > 1 and not p.get("resultado_de"): raise Erro(f"{p['nome']}: tem mais de um resultado e não diz de onde ele vem")
        if p.get("resultado_de") and p["resultado_de"][1] not in saida.get(p["resultado_de"][0], {}): raise Erro(f"{p['nome']}: resultado_de aponta para algo que não existe")
        return avisos
    def instalar_esquema(s, nome, categoria, depende=()):
        for d in depende:
            x = s.um("SELECT categoria FROM esquema_instalado WHERE nome=?", d)
            if not x: raise Erro(f"falta instalar {d}")
            if categoria == "essencial" and x["categoria"] == "livre": raise Erro("um essencial não pode depender de um livre")
        s.lote(s.ins("esquema_instalado", "voce", nome=nome, categoria=categoria, depende=J(list(depende))))
    @staticmethod
    def sai(p): u = p["etapas"][-1]; return p.get("entrega") or [dict(x, de=u["apelido"]) for x in u["entrega"]]
    def atual(s, nome):
        if ("processo", nome) in s.extra: return "a-instalar", s.extra["processo", nome]  # o pacote ainda não gravou, mas já confere
        r = s.um("SELECT v.id,v.definicao FROM modelo_processo m JOIN versao_modelo_processo v ON v.modelo_id=m.id AND v.numero=m.versao_atual WHERE m.nome=? AND m.situacao='ativo' AND m.excluido_em IS NULL", nome)
        if not r: raise Erro(f"o processo {nome} não existe")
        return r["id"], L(r["definicao"])
    def conferir_fluxo(s, f):
        nos = {n["id"]: s.atual(n["processo"])[1] for n in f["nos"]}; no = {n["id"]: n for n in f["nos"]}; comp = {c["chave"]: c for c in f.get("compartilhado", [])}; avisos = []
        combina = lambda d, r: d == r or "json" in (d, r) or {d, r} <= {"texto", "texto_longo", "opcao"} or {d, r} <= {"arquivo", "link"}
        if len(no) != len(f["nos"]) or f["comeca_em"] not in no: raise Erro("lugar repetido ou começo que não existe")
        ids = [lig_id(l) for l in f["ligacoes"]]
        if len(ids) != len(set(ids)): raise Erro("ligação repetida")
        for l in f["ligacoes"]:
            if l["de"] not in no or l["para"] not in no: raise Erro("ligação para um lugar que não existe")
            if l["tipo"] in ("termino_inicio",) and l["resultado"] not in nos[l["de"]].get("resultados", ["pronto"]): raise Erro(f"{l['de']} não tem o resultado {l['resultado']}")
            if l["folga_dias"] < 0 and "{{de." in json.dumps(l.get("passa", {})): raise Erro(f"{lig_id(l)}: começa antes de {l['de']} terminar e não pode esperar a entrega dele")
            if l["folga_dias"] < 0 and len(nos[l["de"]].get("resultados", ["pronto"])) > 1: raise Erro(f"{lig_id(l)}: começa antes do fim, quando ainda não há resultado para escolher")
        for x in f["nos"]:
            for k in ("versao_de", "avalia"):
                if x.get(k) and x[k] not in no: raise Erro(f"{x['id']}: {k} aponta para um lugar que não existe")
        for i, p in nos.items():
            ent = [l for l in f["ligacoes"] if l["para"] == i and l["tipo"] in ("termino_inicio", "inicio_inicio")]
            if i != f["comeca_em"] and not ent: raise Erro(f"nada começa {i}")
            for l in ent:
                for k, v in l.get("passa", {}).items():
                    r = next((x for x in p["recebe"] if x["chave"] == k), None)
                    if not r: raise Erro(f"{i} não recebe {k}")
                    m = REF.fullmatch(v) if isinstance(v, str) else None
                    if not m: continue
                    a = m[1].split("."); tp = None
                    if a[0] == "de":
                        if l["tipo"] == "inicio_inicio": raise Erro(f"{lig_id(l)}: começa junto com {l['de']} e não pode esperar a entrega dele")
                        tp = next((x["tipo"] for x in s.sai(nos[l["de"]]) if x["chave"] == a[1]), None)
                        if not tp: raise Erro(f"{l['de']} não entrega {a[1]}")
                    elif a[0] == "fluxo":
                        c = comp.get(a[1])
                        if not c or i not in c["le"]: raise Erro(f"{i} não pode ler {a[1]}")
                        tp = c["tipo"]
                    elif a[0] in ("entrega", "aprovada"):
                        if a[1] not in no: raise Erro(f"{a[1]} não é um lugar do fluxo")
                        fontes = [a[1]] + [x["id"] for x in f["nos"] if x.get("versao_de") == a[1]]
                        tp = next((x["tipo"] for z in fontes for x in s.sai(nos[z]) if x["chave"] == a[2]), None)
                        if not tp: raise Erro(f"a peça de {a[1]} não tem {a[2]}")
                        if a[0] == "aprovada" and not any(x.get("avalia") == a[1] for x in f["nos"]): raise Erro(f"ninguém avalia a peça de {a[1]}")
                    elif a[0] == "recebe":
                        tp = next((x["tipo"] for x in f["recebe"] if x["chave"] == a[1]), None)
                        if not tp: raise Erro(f"o fluxo não recebe {a[1]}")
                    if tp and no[i].get("espera") == "todos_os_itens": tp = "lista"
                    if tp and not combina(tp, r["tipo"]): raise Erro(f"encaixe não combina: {tp} em {r['tipo']} ({i})")
            if no[i].get("espera") == "todos":
                dono = {}
                for l in ent:
                    for k in l.get("passa", {}):
                        if dono.setdefault(k, l["de"]) != l["de"]: raise Erro(f"no encontro {i}, {dono[k]} e {l['de']} passam {k}: qual vale?")
            for r in p["recebe"]:
                if not r["obrigatoria"]: continue
                if i == f["comeca_em"] and r["chave"] not in {x["chave"] for x in f["recebe"] if x["obrigatoria"]}: raise Erro(f"o fluxo não recebe {r['chave']}")
                if no[i].get("espera") == "todos":
                    if not any(r["chave"] in l.get("passa", {}) for l in ent): raise Erro(f"{i} precisa de {r['chave']}")
                else:
                    for l in ent:
                        if r["chave"] not in l.get("passa", {}): raise Erro(f"{i} precisa de {r['chave']} e {l['de']} não passa")
        chega, frente = {f["comeca_em"]}, [f["comeca_em"]]
        while frente:
            i = frente.pop()
            for l in f["ligacoes"]:
                if l["de"] == i and l["tipo"] in ("termino_inicio", "inicio_inicio") and l["para"] not in chega: chega.add(l["para"]); frente.append(l["para"])
        if set(no) - chega: raise Erro("nada começa " + ", ".join(sorted(set(no) - chega)))
        for c in comp.values():
            for g in c["grava"]:
                if g not in no or not any(c["chave"] in e.get("compartilha", []) for e in nos[g]["etapas"]): raise Erro(f"{g} não compartilha {c['chave']}")
        def volta(i, cam):
            if i in cam:
                v = cam[cam.index(i):]
                if not any(e["quem"] == "pessoa" for j in v for e in nos[j]["etapas"]): avisos.append("volta sem decisão de pessoa: " + " > ".join(v + [i]))
                return
            for l in f["ligacoes"]:
                if l["de"] == i and l["tipo"] in ("termino_inicio", "inicio_inicio"): volta(l["para"], cam + [i])
        volta(f["comeca_em"], []); return list(dict.fromkeys(avisos))
    # ---------- começar
    def criar_processo(s, vid, d, recebe, **v):
        pid = v.pop("id", None) or s.id("p"); quem = v.pop("quem", "sistema")
        a = next((r for r in d["recebe"] if r.get("assunto")), None)
        if a and isinstance((recebe or {}).get(a["chave"]), dict): x = recebe[a["chave"]]; v.setdefault("assunto_entidade", x["tabela"]); v.setdefault("assunto_id", x["id"])
        ag = d.get("agendamento", {}); prazo = v.get("inicio") or str(s.hoje); dias = sum(e.get("duracao_dias", 0) for e in d["etapas"])
        l = s.ins("processo_aplicado", quem, id=pid, versao_modelo_id=vid, congelado=J(d), recebe=J(recebe), estado="planejado", ancora="inicio", direcao="para_frente", origem_ancora="fluxo" if v.get("fluxo_aplicado_id") else "manual",
                  tipo_prazo=ag.get("tipo_prazo", "flexivel"), **{"inicio": str(s.hoje), "prazo_final": str(dt.date.fromisoformat(prazo) + dt.timedelta(days=dias)), **v})
        for i, e in enumerate(d["etapas"], 1):
            if e.get("ponto"):
                k = s.id("o"); l += s.ins("ponto_ancoragem", id=k, processo_id=pid, nome=e["nome"], apelido=e["apelido"], posicao=i)
                for x in e.get("itens_validacao", []): l += s.ins("item_validacao", ponto_id=k, texto=x)
            else:
                l += s.ins("etapa", id=s.id("t"), processo_id=pid, nome=e["nome"], apelido=e["apelido"], posicao=i, quem=e["quem"], modelos=J(e.get("modelo")) if e["quem"] == "agente" else None, tentativas=e.get("tentativas", 1), contexto=J(e.get("contexto")))
        return pid, l
    def aplicar_processo(s, nome, recebe=None, **v):
        vid, d = s.atual(nome); falta = [r["chave"] for r in d["recebe"] if r["obrigatoria"] and (recebe or {}).get(r["chave"]) is None]
        if falta: raise Erro("falta " + ", ".join(falta))
        pid, l = s.criar_processo(vid, d, recebe, quem="voce", **v); s.lote(l); s.avancar(pid); return pid
    def aplicar_fluxo(s, nome, recebe=None, **v):
        r = s.um("SELECT v.id,v.definicao FROM fluxo f JOIN versao_fluxo v ON v.fluxo_id=f.id AND v.numero=f.versao_atual WHERE f.nome=? AND f.situacao='ativo'", nome); f = L(r["definicao"])
        falta = [x["chave"] for x in f["recebe"] if x["obrigatoria"] and (recebe or {}).get(x["chave"]) is None]
        if falta: raise Erro("falta " + ", ".join(falta))
        cong = {"fluxo": f, "processos": {}}
        for n in f["nos"]: vid, d = s.atual(n["processo"]); cong["processos"][n["id"]] = {"versao": vid, "definicao": d}
        fid = s.id("f"); l = s.ins("fluxo_aplicado", "voce", id=fid, versao_fluxo_id=r["id"], congelado=J(cong), recebe=J(recebe), **v); l += s.avisa("fluxo_iniciado", "fluxo_aplicado", fid)
        x = cong["processos"][f["comeca_em"]]; pid, m = s.criar_processo(x["versao"], x["definicao"], {k["chave"]: (recebe or {}).get(k["chave"]) for k in x["definicao"]["recebe"]}, origem="fluxo", fluxo_aplicado_id=fid, lugar=f["comeca_em"], ramo="0", assunto_entidade=v.get("assunto_entidade"), assunto_id=v.get("assunto_id"))
        s.lote(l + m); s.avancar(pid); return fid
    # ---------- andar
    def itens(s, pid):
        e = [dict(x, _t="etapa") for x in s.q("SELECT * FROM etapa WHERE processo_id=? AND excluido_em IS NULL", pid)]
        o = [dict(x, _t="ponto_ancoragem") for x in s.q("SELECT * FROM ponto_ancoragem WHERE processo_id=? AND excluido_em IS NULL", pid)]
        return sorted(e + o, key=lambda x: x["posicao"])
    @staticmethod
    def pronto(x): return x["estado"] in (FEITA if x["_t"] == "etapa" else LIBERADO)
    def valores(s, p, its):
        base = {"recebe": L(p["recebe"]) or {}, **{x["apelido"]: L(x["entregue"]) or {} for x in its if x["entregue"]}}
        emp = {r["chave"]: L(r["valor"]) for r in s.q("SELECT chave,valor FROM configuracao WHERE grupo='empresa'")} if "{{empresa." in p["congelado"] else {}
        base["empresa"] = emp
        def val(v):
            if isinstance(v, dict): return {k: val(x) for k, x in v.items()}
            if isinstance(v, list): return [val(x) for x in v]
            if not isinstance(v, str): return v
            pega = lambda r: base.get(r.split(".")[0], {}).get(r.split(".")[1])
            m = REF.fullmatch(v); return pega(m[1]) if m else REF.sub(lambda m: str(pega(m[1])), v)
        return val
    def falta_conexao(s, d):
        for n in [u["funcao"] for u in d.get("funcoes", [])] + ([d["funcao"]] if d.get("funcao") else []):
            r = s.um("SELECT max(v.estado='aprovada') ok FROM funcao f JOIN versao_funcao v ON v.funcao_id=f.id WHERE f.nome=?", n)
            if r["ok"] == 0: return "autorizacao", f"a função {n} veio de um pacote e espera você conferir"
        for k, xs in d.get("conexoes", {}).items():
            for x in xs:
                if x.get("opcional"): continue
                if k == "tabelas":
                    r = s.um("SELECT e.ligado FROM esquema_instalado e LEFT JOIN definicao_tabela t ON t.esquema_id=e.id WHERE e.nome=? OR t.nome=? LIMIT 1", x["conexao"], x["conexao"])
                    if r and not r["ligado"]: return "esquema_desligado", f"{x['conexao']} está desligado"
                else:
                    r = s.um("SELECT ligada,estado,se_cair,reserva_id FROM conexao WHERE nome=? AND excluido_em IS NULL", x["conexao"])
                    if r and r["se_cair"] == "trocar" and (not r["ligada"] or r["estado"] == "com_problema"): r = s.um("SELECT ligada,estado FROM conexao WHERE id=?", r["reserva_id"])
                    if r and (not r["ligada"] or r["estado"] == "com_problema"): return "conexao", f"{x['conexao']} não está funcionando"
        return None
    def travado(s, p):
        """Ligações que seguram o fim: término com término e início com término."""
        if not p["fluxo_aplicado_id"]: return None
        f = L(s.um("SELECT congelado FROM fluxo_aplicado WHERE id=?", p["fluxo_aplicado_id"])["congelado"])["fluxo"]
        for l in f["ligacoes"]:
            if l["para"] != p["lugar"] or l["tipo"] not in ("termino_termino", "inicio_termino"): continue
            if s.um("SELECT 1 FROM ajuste WHERE fluxo_aplicado_id=? AND operacao='descartar_ligacao' AND alvo=?", p["fluxo_aplicado_id"], lig_id(l)): continue
            col = "concluido_em" if l["tipo"] == "termino_termino" else "iniciado_em"
            m = s.um(f"SELECT {col} d FROM processo_aplicado WHERE fluxo_aplicado_id=? AND lugar=? AND ramo IN ({','.join('?' * len(subir(p['ramo'])))}) ORDER BY id DESC LIMIT 1", p["fluxo_aplicado_id"], l["de"], *subir(p["ramo"]))
            if not m or not m["d"]: return f"espera {l['de']} {'terminar' if col[0] == 'c' else 'começar'}", None
            ate = dt.date.fromisoformat(m["d"][:10]) + dt.timedelta(days=l["folga_dias"])
            if ate > s.hoje: return f"espera a folga de {l['de']}", str(ate) + "T00:00:00.000Z"
        return None
    def avancar(s, pid):
        while True:
            p = s.um("SELECT * FROM processo_aplicado WHERE id=?", pid)
            if p["estado"] in ("concluido", "dispensado"): break
            if p["estado"] == "planejado":
                if p["inicio"] and p["inicio"] > str(s.hoje): return
                s.lote(s.muda("processo_aplicado", p, estado="em_andamento", iniciado_em=s.agora()) + s.avisa("processo_iniciado", "processo_aplicado", pid)); continue
            its = s.itens(pid); x = next((i for i in its if not s.pronto(i)), None); d = L(p["congelado"])
            if x is None: s.concluir_processo(p, its, d); continue
            ultimo = x is its[-1]; de = next((e for e in d["etapas"] if e["apelido"] == x["apelido"]), {}); val = s.valores(p, its)
            livre = x["estado"] == ("bloqueada" if x["_t"] == "etapa" else "inativo") or x["estado"] == "esperando" and x["espera_por"] in ("fluxo", "conexao", "esquema_desligado", "entrada", "data") or x["estado"] == "esperando" and x["espera_por"] == "autorizacao" and x["recebido"] is None
            if not livre: break
            tr = s.travado(p) if ultimo else None; rec = val(de.get("recebe", {})); dia = None
            if de.get("depois_de_dias"):
                ant = [i for i in its if i["posicao"] < x["posicao"]]; base = max([(i.get("concluida_em") or i.get("liberado_em") or p["iniciado_em"])[:10] for i in ant[-1:]] or [p["iniciado_em"][:10]]); alvo = dt.date.fromisoformat(base) + dt.timedelta(days=de["depois_de_dias"])
                if alvo > s.hoje: dia = ("data", f"começa em {alvo:%d/%m/%Y}", f"{alvo}T00:00:00.000Z")
            if x["_t"] == "ponto_ancoragem":
                if tr: break
                s.lote(s.muda("ponto_ancoragem", x, estado="aguardando_validacao", recebido=J(rec)) + s.avisa("ponto_aguardando_validacao", "ponto_ancoragem", x["id"])); break
            vazio = [r for v in de.get("recebe", {}).values() if isinstance(v, str) and (m := REF.fullmatch(v)) and (r := m[1]).startswith("empresa.") and val(v) is None]
            por = dia if dia else ("fluxo", *tr) if tr else (*s.falta_conexao(de), None) if s.falta_conexao(de) else ("entrada", "falta preencher " + ", ".join(vazio), None) if vazio else None
            if por:
                if x["estado"] != "esperando" or (x["espera_por"], x["espera_detalhe"], x["espera_ate"]) != por: s.lote(s.muda("etapa", x, estado="esperando", espera_por=por[0], espera_detalhe=por[1], espera_ate=por[2]))
                break
            s.lote(s.muda("etapa", x, estado="pronta", recebido=J(rec), espera_por=None, espera_detalhe=None, espera_ate=None) + s.avisa("etapa_pronta", "etapa", x["id"], {"quem": x["quem"]})); break
        if p["fluxo_aplicado_id"]: s.avancar_fluxo(p["fluxo_aplicado_id"])
    def entregou(s, p, its=None):
        v = {x["apelido"]: L(x["entregue"]) or {} for x in (its or s.itens(p["id"]))}; return {x["chave"]: v.get(x["de"], {}).get(x["chave"]) for x in s.sai(L(p["congelado"]))}
    def ultima(s, fid, ramo, peca, aprovada=False):
        for r in subir(ramo):
            e = s.um("SELECT * FROM entrega WHERE fluxo_aplicado_id=? AND ramo=? AND peca=?" + (" AND situacao='aprovada'" if aprovada else "") + " ORDER BY versao DESC LIMIT 1", fid, r, peca)
            if e: return e
    def concluir_processo(s, p, its, d):
        en = s.entregou(p, its); res = d.get("resultados", ["pronto"])[0]
        if d.get("resultado_de"): a, k = d["resultado_de"]; res = next(L(x["entregue"]) for x in its if x["apelido"] == a)[k]
        l = s.muda("processo_aplicado", p, estado="concluido", resultado=res, concluido_em=s.agora()); fid = p["fluxo_aplicado_id"]; no = {}
        if fid:
            f = L(s.um("SELECT congelado FROM fluxo_aplicado WHERE id=?", fid)["congelado"])["fluxo"]; no = next(n for n in f["nos"] if n["id"] == p["lugar"])
            for c in f.get("compartilhado", []):
                if p["lugar"] not in c["grava"]: continue
                for e in d["etapas"]:
                    if c["chave"] in e.get("compartilha", []):
                        v = L(next(x["entregue"] for x in its if x["apelido"] == e["apelido"])) or {}; t = s.um("SELECT * FROM informacao_compartilhada WHERE fluxo_aplicado_id=? AND ramo=? AND chave=?", fid, p["ramo"], c["chave"])
                        l += s.muda("informacao_compartilhada", t, valor=J(v.get(c["chave"])), gravada_por_id=p["id"]) if t else s.ins("informacao_compartilhada", fluxo_aplicado_id=fid, ramo=p["ramo"], chave=c["chave"], valor=J(v.get(c["chave"])), gravada_por_id=p["id"])
        if any(x["tipo"] == "arquivo" for x in s.sai(d)):
            peca = no.get("versao_de") or p["lugar"] or "principal"; ant = s.ultima(fid, p["ramo"], peca) if fid else None
            if ant and ant["ramo"] != p["ramo"]: ant = None
            itens = {**(L(ant["itens"]) if ant else {}), **{k: v for k, v in en.items() if v is not None}}
            if ant and ant["situacao"] == "pronta": l += s.muda("entrega", ant, situacao="substituida")
            l += s.ins("entrega", processo_id=p["id"], fluxo_aplicado_id=fid, ramo=p["ramo"], peca=peca, versao=ant["versao"] + 1 if ant else 1, itens=J(itens), anterior_id=ant["id"] if ant else None)
        if no.get("avalia"):
            e = s.ultima(fid, p["ramo"], no["avalia"])
            if e: l += s.muda("entrega", e, situacao="aprovada" if res in d.get("avalia", {}).get("aprova_quando", []) else "mudanca_pedida", decidida_por_processo_id=p["id"])
        s.lote(l + s.avisa("processo_concluido", "processo_aplicado", p["id"], {"resultado": res}))
    # ---------- fluxo: tudo sai do que está gravado; repetir não duplica
    def avancar_fluxo(s, fid):
        andou = True; criados = []
        while andou:
            andou = False; F = s.um("SELECT * FROM fluxo_aplicado WHERE id=?", fid)
            if F["estado"] != "em_andamento": return
            cong = L(F["congelado"]); f = cong["fluxo"]; no = {n["id"]: n for n in f["nos"]}; frec = L(F["recebe"]) or {}
            ps = s.q("SELECT * FROM processo_aplicado WHERE fluxo_aplicado_id=? ORDER BY id", fid); la = s.q("SELECT * FROM ligacao_aplicada WHERE fluxo_aplicado_id=?", fid); ja = {(x["de_processo_id"], x["ligacao"]) for x in la}
            for p in ps:
                for l in f["ligacoes"]:
                    k = lig_id(l)
                    if l["de"] != p["lugar"] or (p["id"], k) in ja or l["tipo"] not in ("termino_inicio", "inicio_inicio"): continue
                    antes = l["tipo"] == "termino_inicio" and l["folga_dias"] < 0
                    if l["tipo"] == "termino_inicio" and not antes and not (p["estado"] == "concluido" and p["resultado"] == l["resultado"]): continue
                    if (l["tipo"] == "inicio_inicio" or antes) and p["estado"] not in ("em_andamento", "concluido"): continue
                    base = dt.date.fromisoformat(p["iniciado_em"][:10]) if l["tipo"] == "inicio_inicio" else dt.date.fromisoformat(p["prazo_final"]) if antes and p["estado"] != "concluido" else dt.date.fromisoformat(p["concluido_em"][:10])
                    quando = str(base + dt.timedelta(days=l["folga_dias"])); en = s.entregou(p) if p["estado"] == "concluido" else {}
                    def val(v, item=None):
                        if v == "{{item}}": return item
                        m = REF.fullmatch(v) if isinstance(v, str) else None
                        if not m: return v
                        a = m[1].split(".")
                        if a[0] == "item": return (item or {}).get(a[1])
                        if a[0] == "de": return en.get(a[1])
                        if a[0] == "recebe": return frec.get(a[1])
                        if a[0] == "fluxo":
                            for r in subir(p["ramo"]):
                                c = s.um("SELECT valor FROM informacao_compartilhada WHERE fluxo_aplicado_id=? AND ramo=? AND chave=?", fid, r, a[1])
                                if c: return L(c["valor"])
                            return None
                        e = s.ultima(fid, p["ramo"], a[1], a[0] == "aprovada"); return L(e["itens"]).get(a[2]) if e else None
                    esp = no[l["para"]].get("espera"); w = []
                    if "para_cada" in l:
                        lista = val(l["para_cada"]) or []
                        # cada item de cada lista ganha um ramo só seu: duas listas do mesmo processo não se misturam
                        n0 = max([int(r["ramo"].rsplit(".", 1)[1]) for r in s.q("SELECT ramo FROM ligacao_aplicada WHERE fluxo_aplicado_id=? AND item>0", fid) if r["ramo"].rsplit(".", 1)[0] == p["ramo"]], default=0)
                        for i, it in enumerate(lista, 1): w += s.ins("ligacao_aplicada", item=i, fluxo_aplicado_id=fid, ligacao=k, de_processo_id=p["id"], para_lugar=l["para"], ramo=f"{p['ramo']}.{n0 + i}", estado="esperando_data", comeca_em=quando, passa=J({a: val(b, it) for a, b in l.get("passa", {}).items()}))
                        if not lista: w = s.ins("ligacao_aplicada", fluxo_aplicado_id=fid, ligacao=k, de_processo_id=p["id"], para_lugar=l["para"], ramo=p["ramo"], estado="descartada", motivo="a lista veio vazia")
                    else:
                        rm = p["ramo"].rsplit(".", 1)[0] if esp == "todos_os_itens" else p["ramo"]
                        w = s.ins("ligacao_aplicada", fluxo_aplicado_id=fid, ligacao=k, de_processo_id=p["id"], para_lugar=l["para"], ramo=rm, estado="esperando_outros" if esp in ("todos", "todos_os_itens") else "esperando_data", comeca_em=quando, passa=J({a: val(b) for a, b in l.get("passa", {}).items()}))
                    s.lote(w); andou = True
            if andou: continue
            vivos = [p for p in ps if p["estado"] in ("planejado", "em_andamento")]; esp = [x for x in la if x["estado"].startswith("esperando")]; ramo_de = {p["id"]: p["ramo"] for p in ps}
            def nasce(xs, lugar, ramo, passa):
                x = cong["processos"][lugar]; pid, w = s.criar_processo(x["versao"], x["definicao"], {r["chave"]: passa.get(r["chave"]) for r in x["definicao"]["recebe"]}, origem="fluxo", fluxo_aplicado_id=fid, lugar=lugar, ramo=ramo, inicio=str(s.hoje), assunto_entidade=F["assunto_entidade"], assunto_id=F["assunto_id"])
                for y in xs: w += s.muda("ligacao_aplicada", y, estado="cumprida", processo_criado_id=pid)
                s.lote(w); criados.append(pid)
            for x in esp:
                if x["estado"] == "esperando_data" and x["comeca_em"] <= str(s.hoje): nasce([x], x["para_lugar"], x["ramo"], L(x["passa"]) or {}); andou = True
            grupos = {}
            for x in esp:
                if x["estado"] == "esperando_outros" and x["comeca_em"] <= str(s.hoje): grupos.setdefault((x["para_lugar"], x["ramo"]), []).append(x)
            for (lugar, ramo), xs in grupos.items():
                if andou: break
                forca = s.um("SELECT 1 FROM ajuste WHERE fluxo_aplicado_id=? AND operacao='seguir_ligacao' AND alvo=? AND criado_em>=?", fid, f"{lugar}@{ramo}", min(y["criado_em"] for y in xs))
                if no[lugar].get("espera") == "todos":
                    quer = {lig_id(l) for l in f["ligacoes"] if l["para"] == lugar and l["tipo"] in ("termino_inicio", "inicio_inicio")}; des = {l["de"] for l in f["ligacoes"] if lig_id(l) in quer}
                    tem = {next(l["de"] for l in f["ligacoes"] if lig_id(l) == y["ligacao"]) for y in xs}
                    if tem != des and not forca: continue
                    par = {}  # um de cada lado, o que chegou primeiro; o resto espera o próximo par
                    for y in sorted(xs, key=lambda y: y["id"]): par.setdefault(y["ligacao"].split(":")[0] if y["ligacao"] not in {l.get("id") for l in f["ligacoes"]} else next(l["de"] for l in f["ligacoes"] if l.get("id") == y["ligacao"]), y)
                    xs = list(par.values())
                    pa = {}
                    for y in sorted(xs, key=lambda y: y["id"]): pa.update(L(y["passa"]) or {})
                else:
                    dentro = lambda r: r.startswith(ramo + ".")
                    if (any(dentro(p["ramo"]) for p in vivos) or any(dentro(y["ramo"]) for y in esp)) and not forca: continue
                    o = sorted(xs, key=lambda y: [int(z) for z in ramo_de[y["de_processo_id"]].split(".")]); pa = {k: [(L(y["passa"]) or {}).get(k) for y in o] for k in {k for y in o for k in L(y["passa"]) or {}}}
                nasce(xs, lugar, ramo, pa); andou = True
            if andou: continue
            if not vivos and not esp: s.lote(s.muda("fluxo_aplicado", F, estado="concluido", concluido_em=s.agora(), parado_desde=None) + s.avisa("fluxo_concluido", "fluxo_aplicado", fid)); break
            anda = any(x["estado"] == "esperando_data" or x["comeca_em"] > str(s.hoje) for x in esp) or any(not s.um("SELECT 1 FROM etapa WHERE processo_id=? AND estado='esperando' AND espera_por='fluxo' AND espera_ate IS NULL", p["id"]) or (s.travado(p) or (0, 1))[1] or s.travado(p) is None for p in vivos)
            if not anda and not F["parado_desde"]: s.lote(s.muda("fluxo_aplicado", F, parado_desde=s.agora()) + s.avisa("fluxo_parado", "fluxo_aplicado", fid))
            if anda and F["parado_desde"]: s.lote(s.muda("fluxo_aplicado", F, parado_desde=None))
        for pid in criados: s.avancar(pid)
        # alguém pode estar segurado por uma ligação de término
        for x in s.q("SELECT DISTINCT p.id FROM processo_aplicado p JOIN etapa e ON e.processo_id=p.id WHERE p.fluxo_aplicado_id=? AND e.estado='esperando' AND e.espera_por='fluxo'", fid):
            p = s.um("SELECT * FROM processo_aplicado WHERE id=?", x["id"])
            if s.travado(p) is None: s.avancar(p["id"])
    # ---------- trabalhar
    def fila(s, quem="agente"):
        return s.q("SELECT e.*,p.tipo_prazo tp FROM etapa e LEFT JOIN processo_aplicado p ON p.id=e.processo_id WHERE e.estado='pronta' AND e.quem=? AND e.excluido_em IS NULL ORDER BY coalesce(p.tipo_prazo,'flexivel')='flexivel',coalesce(e.prioridade,99),coalesce(e.prazo,'9999'),e.id LIMIT 20", quem)
    def assumir(s, minutos=15):
        """O agente pega a próxima. Escolhe o modelo pela lista da etapa e pelo que ainda tem limite de uso."""
        for e in s.fila():
            m = L(e["modelos"]) or {"lista": ["padrao"], "se_acabar": "esperar"}; lim = {r["nome"]: r["sem_limite_ate"] for r in s.q("SELECT nome,sem_limite_ate FROM conexao WHERE tipo='modelo' AND sem_limite_ate>?", s.agora())}
            livres = [x for x in m["lista"] if x not in lim]; usa = m["lista"][0] if m["lista"][0] not in lim else (livres[0] if livres and m["se_acabar"] != "esperar" else None)
            if not usa:
                volta = min(lim[x] for x in (m["lista"][:1] if m["se_acabar"] == "esperar" else m["lista"])); sozinho = m["se_acabar"] != "trocar"
                s.lote(s.muda("etapa", e, estado="esperando", espera_por="limite_de_uso", espera_detalhe="acabou o limite de uso de " + ", ".join(x for x in m["lista"] if x in lim), espera_ate=volta if sozinho else None) + s.avisa("conexao_com_problema", "etapa", e["id"])); continue
            xid = s.id("x"); troca = m["lista"][0] if usa != m["lista"][0] else None
            try: s.lote(s.muda("etapa", e, "agente", estado="em_andamento", reservada_por_id="agente", reservada_ate=f"{s.hoje}T12:{minutos:02d}:00.000Z") + s.ins("execucao", "agente", id=xid, etapa_id=e["id"], ator_id="agente", inicio=s.agora(), recebido=e["recebido"], ferramenta=usa, modelo=usa, rodada=e["rodada"], no_lugar_de=troca, motivo_troca="acabou o limite de uso" if troca else None))
            except Conflito: continue
            return dict(e, execucao=xid, usa=usa)
        return None
    def definicao(s, e): return next(x for x in L(s.um("SELECT congelado FROM processo_aplicado WHERE id=?", e["processo_id"])["congelado"])["etapas"] if x["apelido"] == e["apelido"])
    def entregar(s, eid, sai, quem="agente", arquivos=()):
        """Os arquivos já subiram. Aqui, num lote só: a etapa, a execução, os arquivos, o histórico e o aviso."""
        e = s.um("SELECT * FROM etapa WHERE id=?", eid)
        if e["estado"] == "concluida": # a resposta se perdeu e pediram de novo: não repete, só continua
            if L(e["entregue"]) == sai: s.avancar(e["processo_id"]); return
            raise Erro("esta etapa já foi entregue")
        if e["estado"] not in (("em_andamento",) if quem == "agente" else ("em_andamento", "pronta")): raise Erro("a etapa não está em andamento")
        d = s.definicao(e); falta = [x["chave"] for x in d["entrega"] if sai.get(x["chave"]) is None]
        if falta: raise Erro("falta entregar " + ", ".join(falta))
        l = s.muda("etapa", e, quem, estado="concluida", entregue=J(sai), concluida_em=s.agora(), reservada_por_id=None, reservada_ate=None, motivo_falha=None); x = s.um("SELECT * FROM execucao WHERE etapa_id=? AND resultado IS NULL ORDER BY id DESC", eid)
        l += s.muda("execucao", x, quem, resultado="entregue", fim=s.agora(), entregue=J(sai)) if x else s.ins("execucao", quem, etapa_id=eid, ator_id=quem, inicio=s.agora(), fim=s.agora(), resultado="entregue", recebido=e["recebido"], entregue=J(sai), rodada=e["rodada"])
        for a in arquivos:
            c = s.um("SELECT id FROM conexao WHERE nome=?", a["conexao"]); l += s.ins("arquivo", quem, conexao_id=c["id"], id_externo=a["id"], nome=a["nome"], marca=a["marca"], conferido_em=s.agora(), etapa_id=eid)
        s.lote(l); s.avancar(e["processo_id"])
    def conferir_arquivos(s, entrega_id, marca_agora):
        """Antes de usar uma versão aprovada: os arquivos ainda são os mesmos que foram aprovados?"""
        e = s.um("SELECT * FROM entrega WHERE id=?", entrega_id); its = [x for v in L(e["itens"]).values() for x in (v if isinstance(v, list) else [v])]
        for a in s.q(f"SELECT * FROM arquivo WHERE id_externo IN ({','.join('?' * len(its))}) AND criado_em<=?", *its, e["criado_em"]):
            if marca_agora(a["id_externo"]) != a["marca"]: raise Erro(f"{a['nome']} mudou depois da aprovação")
        return True
    def falhar(s, eid, motivo):
        e = s.um("SELECT * FROM etapa WHERE id=?", eid); x = s.um("SELECT * FROM execucao WHERE etapa_id=? AND resultado IS NULL ORDER BY id DESC", eid); u = e["tentativas_usadas"] + 1; fim = u >= e["tentativas"]
        s.lote(s.muda("etapa", e, "agente", estado="pronta", quem="pessoa" if fim else e["quem"], modelos=None if fim else e["modelos"], tentativas_usadas=u, motivo_falha=motivo, reservada_por_id=None, reservada_ate=None) + (s.muda("execucao", x, "agente", resultado="falhou", fim=s.agora(), motivo_falha=motivo) if x else []) + s.avisa("etapa_falhou", "etapa", eid))
    def rodar_funcoes(s, funcoes):
        n = 0
        for e in s.fila("funcao"):
            d = s.definicao(e); s.entregar(e["id"], funcoes[d["funcao"]](L(e["recebido"])), "sistema"); n += 1
        return n
    @staticmethod
    def por_item(o, d, sai):
        """Uma decisão para cada item da lista. Cada resposta possível vira uma lista na entrega."""
        c = d.get("decide_por_item")
        if not c: return sai
        lista = (L(o["recebido"]) or {}).get(c["lista"]) or []; dec = sai.get("decisoes") or []
        if len(dec) != len(lista): raise Erro(f"faltam decisões: {len(dec)} de {len(lista)}")
        for i, x in enumerate(dec, 1):
            if x.get("decisao") not in c["opcoes"]: raise Erro(f"item {i}: escolha uma das opções")
            if x["decisao"] in c.get("exige_motivo", []) and not x.get("motivo"): raise Erro(f"item {i}: falta o motivo")
        return {**sai, "decisoes": [dict(x, item=it) for x, it in zip(dec, lista)], **{op: [x.get("editado", it) for x, it in zip(dec, lista) if x["decisao"] == op] for op in c["opcoes"]}}
    def decidir(s, oid, aprova, sai=None, refazer=(), motivo=None):
        o = s.um("SELECT * FROM ponto_ancoragem WHERE id=?", oid); p = s.um("SELECT * FROM processo_aplicado WHERE id=?", o["processo_id"])
        if p["estado"] != "em_andamento": raise Erro("o processo já terminou; para mudar, comece outro processo")
        if o["estado"] in LIBERADO and aprova: s.avancar(p["id"]); return
        if o["estado"] != "aguardando_validacao": raise Erro("o ponto não espera decisão")
        d = next(e for e in L(p["congelado"])["etapas"] if e["apelido"] == o["apelido"])
        if aprova:
            sai = s.por_item(o, d, sai or {}); sai = {**{k: v for k, v in (L(o["recebido"]) or {}).items() if k in {x["chave"] for x in d["entrega"]}}, **sai}; falta = [x["chave"] for x in d["entrega"] if sai.get(x["chave"]) is None and x["tipo"] != "texto_longo"]
            if falta: raise Erro("falta registrar " + ", ".join(falta))
            r = L(p["congelado"]).get("resultado_de")
            if r and r[0] == o["apelido"] and sai[r[1]] not in L(p["congelado"])["resultados"]: raise Erro(f"{sai[r[1]]} não é um dos resultados deste processo")
            s.lote(s.muda("ponto_ancoragem", o, "voce", estado="aprovado", entregue=J(sai), liberado_por_id="voce", liberado_em=s.agora()) + s.avisa("ponto_aprovado", "ponto_ancoragem", oid)); s.avancar(p["id"]); return
        its = s.itens(p["id"]); ini = max([i["posicao"] for i in its if i["_t"] == "ponto_ancoragem" and i["posicao"] < o["posicao"]], default=0); alvo = [i for i in its if i["apelido"] in refazer]
        if not alvo or any(not (ini < i["posicao"] < o["posicao"]) or i["_t"] != "etapa" for i in alvo): raise Erro("escolha etapas deste trecho")
        l = s.muda("ponto_ancoragem", o, "voce", estado="inativo", tentativas=o["tentativas"] + 1, motivo_reprovacao=motivo or "refazer")
        for i in alvo: l += s.muda("etapa", i, "voce", estado="bloqueada", rodada=i["rodada"] + 1, motivo_reabertura=motivo or "refazer", entregue=None, concluida_em=None, tentativas_usadas=0)
        s.lote(l); s.avancar(p["id"])
    def dispensar(s, pid, motivo):
        p = s.um("SELECT * FROM processo_aplicado WHERE id=?", pid); l = s.muda("processo_aplicado", p, "voce", estado="dispensado", motivo_dispensa=motivo)
        for e in s.itens(pid):
            if e["_t"] == "etapa" and e["estado"] not in FEITA: l += s.muda("etapa", e, "voce", estado="dispensada", motivo_dispensa=motivo, espera_por=None, espera_detalhe=None, reservada_por_id=None, reservada_ate=None)
        s.lote(l)
        if p["fluxo_aplicado_id"]: s.avancar_fluxo(p["fluxo_aplicado_id"])
    def ajustar_fluxo(s, fid, op, alvo, por): s.lote(s.ins("ajuste", "voce", fluxo_aplicado_id=fid, operacao=op, alvo=alvo, justificativa=por, por_onde="editor")); s.avancar_fluxo(fid)
    # ---------- porteiro
    def chamar(s, eid, conexao, acao, servico, chave=None):
        """servico(chave) faz o pedido. Pode devolver a resposta, falhar (Erro) ou sumir sem resposta (TimeoutError)."""
        e = s.um("SELECT * FROM etapa WHERE id=?", eid); a = s.um("SELECT a.* FROM acao_conexao a JOIN conexao c ON c.id=a.conexao_id WHERE c.nome=? AND a.nome=? AND c.ligada=1", conexao, acao)
        lib = any(x["conexao"] == conexao and acao in x["acoes"] for k, xs in s.definicao(e).get("conexoes", {}).items() if k != "tabelas" for x in xs); ch = f"{eid}:{e['rodada']}:{conexao}.{acao}:{chave or ''}"
        por = "a ação não está no cadastro" if not a else "a ação está bloqueada na empresa" if not a["liberada"] else "a etapa não liberou esta ação" if not lib else None
        if por: s.lote(s.ins("chamada", "agente", etapa_id=eid, acao_id=a and a["id"], pedido=f"{conexao}.{acao}", chave_repeticao=s.id("b"), estado="barrada", motivo=por)); raise Erro("porteiro: " + por)
        if a["efeito"] == "le": return servico(ch)
        c = s.um("SELECT * FROM chamada WHERE chave_repeticao=?", ch)
        if c and c["estado"] == "feita": return L(c["resposta"])
        if c and c["estado"] in ("enviada", "incerta") and not a["aceita_repeticao"]:
            if c["estado"] == "enviada": s.lote(s.muda("chamada", c, estado="incerta", motivo="saiu e a resposta não voltou") + s.avisa("chamada_espera_voce", "chamada", c["id"]))
            raise Erro("não sei se o pedido foi feito; confira antes de repetir")
        if a["efeito"] == "sensivel" and not (c and c["autorizada_por_id"]):
            if not c: s.lote(s.ins("chamada", "agente", etapa_id=eid, acao_id=a["id"], pedido=f"{conexao}.{acao}", chave_repeticao=ch, estado="esperando_voce") + s.avisa("chamada_espera_voce", "etapa", eid))
            raise Erro("espera a sua autorização")
        if not c: s.lote(s.ins("chamada", "agente", etapa_id=eid, acao_id=a["id"], pedido=f"{conexao}.{acao}", chave_repeticao=ch, estado="enviada"))
        else: s.lote(s.muda("chamada", c, estado="enviada", motivo=None))
        try: r = servico(ch)
        except TimeoutError: c = s.um("SELECT * FROM chamada WHERE chave_repeticao=?", ch); s.lote(s.muda("chamada", c, estado="incerta", motivo="saiu e a resposta não voltou") + s.avisa("chamada_espera_voce", "chamada", c["id"])); raise Erro("não sei se o pedido foi feito; confira antes de repetir")
        except Erro as x: c = s.um("SELECT * FROM chamada WHERE chave_repeticao=?", ch); s.lote(s.muda("chamada", c, estado="falhou", motivo=str(x))); raise
        c = s.um("SELECT * FROM chamada WHERE chave_repeticao=?", ch); s.lote(s.muda("chamada", c, estado="feita", resposta=J(r))); return r
    def autorizar(s, cid): c = s.um("SELECT * FROM chamada WHERE id=?", cid); s.lote(s.muda("chamada", c, "voce", autorizada_por_id="voce"))
    # ---------- o relógio: só código, sem IA. Também conserta o que parou no meio
    def relogio(s):
        for e in s.q("SELECT * FROM etapa WHERE estado='em_andamento' AND reservada_ate<?", f"{s.hoje}T00:00:00.000Z"):
            x = s.um("SELECT * FROM execucao WHERE etapa_id=? AND resultado IS NULL ORDER BY id DESC", e["id"]); s.lote(s.muda("etapa", e, estado="pronta", reservada_por_id=None, reservada_ate=None) + (s.muda("execucao", x, resultado="interrompida", fim=s.agora()) if x else []))
        for e in s.q("SELECT * FROM etapa WHERE estado='esperando' AND espera_por='limite_de_uso' AND espera_ate<=?", s.agora()): s.lote(s.muda("etapa", e, estado="pronta", espera_por=None, espera_detalhe=None, espera_ate=None))
        for p in s.q("SELECT id FROM processo_aplicado WHERE estado IN ('planejado','em_andamento') ORDER BY id"): s.avancar(p["id"])
        for f in s.q("SELECT id FROM fluxo_aplicado WHERE estado='em_andamento' ORDER BY id"): s.avancar_fluxo(f["id"])
        for r in s.q("SELECT * FROM rotina WHERE ativa=1 AND inicio<=? AND (fim IS NULL OR fim>=?)", str(s.hoje), str(s.hoje)):
            g = L(r["recorrencia"]); per = str(s.hoje) if g["tipo"] == "diaria" else "%d-W%02d" % s.hoje.isocalendar()[:2] if g["tipo"] == "semanal" else str(s.hoje)[:7]
            if s.um("SELECT 1 FROM ocorrencia WHERE rotina_id=? AND periodo=?", r["id"], per): continue
            f = s.um("SELECT f.nome,v.id,v.definicao FROM fluxo f JOIN versao_fluxo v ON v.fluxo_id=f.id AND v.numero=f.versao_atual WHERE f.id=?", r["fluxo_id"]); fl = L(f["definicao"]); cong = {"fluxo": fl, "processos": {}}
            for n in fl["nos"]: vid, d = s.atual(n["processo"]); cong["processos"][n["id"]] = {"versao": vid, "definicao": d}
            fid = s.id("f"); rec = L(r["recebe"]) or {}; x = cong["processos"][fl["comeca_em"]]; pid, m = s.criar_processo(x["versao"], x["definicao"], {k["chave"]: rec.get(k["chave"]) for k in x["definicao"]["recebe"]}, origem="fluxo", fluxo_aplicado_id=fid, lugar=fl["comeca_em"], ramo="0")
            try: s.lote(s.ins("fluxo_aplicado", id=fid, versao_fluxo_id=f["id"], congelado=J(cong), recebe=J(rec), origem="rotina") + m + s.ins("ocorrencia", rotina_id=r["id"], periodo=per, fluxo_aplicado_id=fid))
            except Conflito: continue
            s.avancar(pid)
