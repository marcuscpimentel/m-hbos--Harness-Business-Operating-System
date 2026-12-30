"""Prova do motor sobre o banco de verdade. O estado inteiro mora nas tabelas: entre uma chamada e outra, nada fica na memória.

Como grava: cada passo lê, decide e grava UM lote atômico, com uma guarda. Se outra pessoa mudou o registro, ou se o passo
já foi feito, a guarda derruba o lote inteiro. Se tudo cair entre dois lotes, `avancar` continua do que está gravado.
É o jeito que funciona no D1, que não tem transação com leitura no meio.
"""
import copy, datetime as dt, json, os, re, sqlite3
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
        l, avisos = s.preparar(p); s.lote(l)
        return avisos + (s.conferir_regras() if p["peca"] == "bloco" and p.get("regras") else [])
    def preparar(s, p):
        """Confere e devolve o que gravar. Um pacote junta várias peças num lote só."""
        t = {"processo": ("modelo_processo", "versao_modelo_processo", "modelo_id"), "bloco": ("bloco", "versao_bloco", "bloco_id")}[p["peca"]]
        avisos = s.conferir_processo(p) if p["peca"] == "processo" else s.conferir_bloco(p)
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
        for x in p.get("nos", []):
            for nm in ([x["processo"]] if x.get("processo") else sorted(set(x["processo_por"]["opcoes"].values()))): uso.add((x["id"], "processo", nm, "", 0))
        for o, pc, nm, a, op in sorted(uso): l += s.ins("uso_peca", dona_entidade=t[1], dona_id=vid, onde=o, peca=pc, peca_nome=nm, acao=a, opcional=op)
        return l, avisos
    def conferir_processo(s, p):
        ap = [e["apelido"] for e in p["etapas"]]
        if len(ap) != len(set(ap)) or {"recebe", "bloco", "empresa", "de", "entrega", "aprovada", "item", "context"} & set(ap): raise Erro("apelido repetido ou reservado")
        saida, avisos = {}, []
        for i, e in enumerate(p["etapas"]):
            for r in REF.findall(json.dumps(e.get("recebe", {}))):
                a = r.split(".")
                if a[0] in ("empresa", "context"): continue
                if a[0] == "recebe":
                    if a[1] not in {x["chave"] for x in p["recebe"]}: raise Erro(f"{p['nome']}/{e['apelido']}: o processo não recebe {a[1]}")
                elif a[0] == "bloco": raise Erro(f"{p['nome']}/{e['apelido']}: o processo não enxerga o bloco")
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
            if e.get("quem_vem_de"):
                m = REF.fullmatch(e["quem_vem_de"]); a = m[1].split(".") if m else []
                if len(a) != 2 or a[0] != "recebe" or a[1] not in {x["chave"] for x in p["recebe"]}: raise Erro(f"{p['nome']}/{e['apelido']}: quem_vem_de precisa apontar para algo que o processo recebe")
            if e.get("recomeca_de"):
                ini = max([j for j in range(i) if p["etapas"][j].get("ponto")], default=-1)
                if e["recomeca_de"] not in [x["apelido"] for x in p["etapas"][ini + 1:i] if not x.get("ponto")]: raise Erro(f"{p['nome']}/{e['apelido']}: recomeca_de aponta para fora do trecho")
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
    def conferir_bloco(s, f):
        if len({n["id"] for n in f["nos"]}) != len(f["nos"]) or f["comeca_em"] not in {n["id"] for n in f["nos"]}: raise Erro("lugar repetido ou começo que não existe")
        varia = next((n for n in f["nos"] if n.get("processo_por")), None)
        if varia:  # o mesmo bloco, com o miolo trocado pelo valor que ele recebe (2.2): cada opção tem de encaixar
            pp = varia["processo_por"]; m = REF.fullmatch(pp["valor"]) if isinstance(pp.get("valor"), str) else None
            if not m or m[1].split(".")[0] != "recebe" or m[1].split(".")[-1] not in {x["chave"] for x in f["recebe"]}: raise Erro(f"{varia['id']}: o processo só pode vir de algo que o bloco recebe")
            if not pp.get("opcoes"): raise Erro(f"{varia['id']}: diga as opções de processo")
            av = []
            for k, proc in sorted(pp["opcoes"].items()):
                g = copy.deepcopy(f); x = next(n for n in g["nos"] if n["id"] == varia["id"]); x.pop("processo_por"); x["processo"] = proc
                try: av += s.conferir_bloco(g)
                except Erro as e: raise Erro(f"com {k} ({proc}): {e}")
            return list(dict.fromkeys(av))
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
                    elif a[0] == "bloco":
                        c = comp.get(a[1])
                        if not c or i not in c["le"]: raise Erro(f"{i} não pode ler {a[1]}")
                        tp = c["tipo"]
                    elif a[0] in ("entrega", "aprovada"):
                        if a[1] not in no: raise Erro(f"{a[1]} não é um lugar do bloco")
                        fontes = [a[1]] + [x["id"] for x in f["nos"] if x.get("versao_de") == a[1]]
                        tp = next((x["tipo"] for z in fontes for x in s.sai(nos[z]) if x["chave"] == a[2]), None)
                        if not tp: raise Erro(f"a peça de {a[1]} não tem {a[2]}")
                        if a[0] == "aprovada" and not any(x.get("avalia") == a[1] for x in f["nos"]): raise Erro(f"ninguém avalia a peça de {a[1]}")
                    elif a[0] == "recebe":
                        tp = next((x["tipo"] for x in f["recebe"] if x["chave"] == a[1]), None)
                        if not tp: raise Erro(f"o bloco não recebe {a[1]}")
                    if tp and no[i].get("espera") == "todos_os_itens": tp = "lista"
                    if tp and not combina(tp, r["tipo"]): raise Erro(f"encaixe não combina: {tp} em {r['tipo']} ({i})")
            if no[i].get("espera") == "todos":
                dono = {}
                for l in ent:
                    for k in l.get("passa", {}):
                        if dono.setdefault(k, l["de"]) != l["de"]: raise Erro(f"no encontro {i}, {dono[k]} e {l['de']} passam {k}: qual vale?")
            for r in p["recebe"]:
                if not r["obrigatoria"] or (r.get("assunto") and i != f["comeca_em"]): continue  # o assunto do bloco vale para todos os processos dele (2.2)
                if i == f["comeca_em"] and r["chave"] not in {x["chave"] for x in f["recebe"] if x["obrigatoria"]}: raise Erro(f"o bloco não recebe {r['chave']}")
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
        r = f.get("regras")
        if r:  # o lado de fora do bloco: o que o centralizador precisa para começar e o que o bloco grava ao terminar (2.2)
            sai_b = {x["chave"] for q in nos.values() for x in s.sai(q)}; rec = {x["chave"] for x in f["recebe"]}; esp = {y for m in r.get("precisa_de", []) for y in Nucleo.opcoes(m)} | set(r.get("chega_de_outro_assunto", [])); g = r.get("ao_terminar_grava", {})
            for m in esp:
                if m in Nucleo.fatos_de(r): raise Erro(f"o bloco espera o fato {m}, que ele mesmo grava")
            if r.get("os_outros_esperam") and not Nucleo.fatos_de(r): raise Erro("o bloco faz os outros itens do pedido esperarem, mas não grava nenhum fato")
            cq = r.get("comeca_quando", {})
            if cq.get("por") and cq["por"] not in rec: raise Erro(f"o limite por {cq['por']} usa algo que o bloco não recebe")
            if cq.get("por") and not cq.get("no_maximo_em_andamento"): raise Erro("o limite por grupo precisa do número no máximo em andamento")
            for k, v in r.get("recebe", {}).items():
                if k not in rec: raise Erro(f"o bloco não recebe {k}")
                m = REF.fullmatch(v) if isinstance(v, str) else None
                if not m: continue
                a = m[1].split(".")
                if a == ["assunto"] or (a[0] == "item" and len(a) == 2): continue
                if a[0] != "fato" or len(a) != 2: raise Erro(f"{v} não é de onde o centralizador tira valores")
                if a[1] not in esp: raise Erro(f"{k} lê o fato {a[1]}, que o bloco não espera")
            if "recebe" in r:
                for x in f["recebe"]:
                    if x["obrigatoria"] and x["chave"] not in r["recebe"]: raise Erro(f"o centralizador não tem de onde tirar {x['chave']}")
            for x in g.get("itens", []):
                if x.get("para_cada") and x["para_cada"] not in sai_b: raise Erro(f"o bloco não entrega a lista {x['para_cada']}")
                for v in list(x.get("passa", {}).values()) + [x[k] for k in ("prazo_final", "prioridade") if x.get(k)]:
                    m = REF.fullmatch(v) if isinstance(v, str) else None
                    if not m: continue
                    a = m[1].split(".")
                    if a[0] == "cada" and len(a) <= 2:
                        if not x.get("para_cada"): raise Erro(f"{v} só vale com para_cada")
                    elif a[0] == "de" and len(a) == 2:
                        if a[1] not in sai_b: raise Erro(f"o bloco não entrega {a[1]}")
                    else: raise Erro(f"{v} não é de onde o item novo tira valores")
        volta(f["comeca_em"], []); return list(dict.fromkeys(avisos))
    # ---------- começar
    def criar_processo(s, vid, d, recebe, **v):
        pid = v.pop("id", None) or s.id("p"); quem = v.pop("quem", "sistema")
        a = next((r for r in d["recebe"] if r.get("assunto")), None)
        if a and isinstance((recebe or {}).get(a["chave"]), dict): x = recebe[a["chave"]]; v.setdefault("assunto_entidade", x["tabela"]); v.setdefault("assunto_id", x["id"])
        ag = d.get("agendamento", {}); prazo = v.get("inicio") or str(s.hoje); dias = sum(e.get("duracao_dias", 0) for e in d["etapas"])
        l = s.ins("processo_aplicado", quem, id=pid, versao_modelo_id=vid, congelado=J(d), recebe=J(recebe), estado="planejado", ancora="inicio", direcao="para_frente", origem_ancora="bloco" if v.get("bloco_aplicado_id") else "manual",
                  tipo_prazo=ag.get("tipo_prazo", "flexivel"), **{"inicio": str(s.hoje), "prazo_final": str(dt.date.fromisoformat(prazo) + dt.timedelta(days=dias)), **v})
        for i, e in enumerate(d["etapas"], 1):
            if e.get("ponto"):
                k = s.id("o"); l += s.ins("ponto_ancoragem", id=k, processo_id=pid, nome=e["nome"], apelido=e["apelido"], posicao=i)
                for x in e.get("itens_validacao", []): l += s.ins("item_validacao", ponto_id=k, texto=x)
            else:
                quem_e = e["quem"]; m = REF.fullmatch(e.get("quem_vem_de") or "")
                if m and (recebe or {}).get(m[1].split(".")[1]) in ("pessoa", "agente"): quem_e = recebe[m[1].split(".")[1]]  # o mesmo bloco, quem responde muda pelo assunto
                l += s.ins("etapa", id=s.id("t"), processo_id=pid, nome=e["nome"], apelido=e["apelido"], posicao=i, quem=quem_e, modelos=J(e.get("modelo")) if quem_e == "agente" else None, tentativas=e.get("tentativas", 1), contexto=J(e.get("contexto")))
        return pid, l
    @staticmethod
    def escolhe(f, recebe):
        """O processo de um lugar pode vir do que o bloco recebe (2.2): o mesmo bloco, com o processo do meio trocado."""
        if not any(n.get("processo_por") for n in f["nos"]): return f
        f = copy.deepcopy(f)
        for n in f["nos"]:
            pp = n.pop("processo_por", None)
            if pp:
                v = (recebe or {}).get(REF.fullmatch(pp["valor"])[1].split(".")[-1])
                if v not in pp["opcoes"]: raise Erro(f"o bloco {f['nome']} não tem processo para {v!r} em {n['id']}")
                n["processo"] = pp["opcoes"][v]
        return f
    @staticmethod
    def do_assunto(r, v, F):
        """O que o processo recebe como assunto, quando a ligação não passa, é o assunto do bloco (2.2)."""
        return v if v is not None or not r.get("assunto") or not F["assunto_id"] else {"tabela": F["assunto_entidade"], "id": F["assunto_id"]}
    def aplicar_processo(s, nome, recebe=None, **v):
        vid, d = s.atual(nome); falta = [r["chave"] for r in d["recebe"] if r["obrigatoria"] and (recebe or {}).get(r["chave"]) is None]
        if falta: raise Erro("falta " + ", ".join(falta))
        pid, l = s.criar_processo(vid, d, recebe, quem="voce", **v); s.lote(l); s.avancar(pid); return pid
    def aplicar_bloco(s, nome, recebe=None, **v):
        r = s.um("SELECT v.id,v.definicao FROM bloco f JOIN versao_bloco v ON v.bloco_id=f.id AND v.numero=f.versao_atual WHERE f.nome=? AND f.situacao='ativo'", nome); f = s.escolhe(L(r["definicao"]), recebe)
        falta = [x["chave"] for x in f["recebe"] if x["obrigatoria"] and (recebe or {}).get(x["chave"]) is None]
        if falta: raise Erro("falta " + ", ".join(falta))
        cong = {"bloco": f, "processos": {}}
        for n in f["nos"]: vid, d = s.atual(n["processo"]); cong["processos"][n["id"]] = {"versao": vid, "definicao": d}
        fid = v.pop("id", None) or s.id("f"); junto = v.pop("junto", []); por = v.pop("por", "voce")
        l = s.ins("bloco_aplicado", por, id=fid, versao_bloco_id=r["id"], congelado=J(cong), recebe=J(recebe), **v); l += s.avisa("bloco_iniciado", "bloco_aplicado", fid)
        x = cong["processos"][f["comeca_em"]]; pid, m = s.criar_processo(x["versao"], x["definicao"], {k["chave"]: (recebe or {}).get(k["chave"]) for k in x["definicao"]["recebe"]}, origem="bloco", bloco_aplicado_id=fid, lugar=f["comeca_em"], ramo="0", assunto_entidade=v.get("assunto_entidade"), assunto_id=v.get("assunto_id"))
        s.lote(l + m + junto); s.avancar(pid); return fid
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
        if "{{context." in p["congelado"]: base["context"] = s.context_do_assunto(p["assunto_entidade"], p["assunto_id"])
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
        if not p["bloco_aplicado_id"]: return None
        f = L(s.um("SELECT congelado FROM bloco_aplicado WHERE id=?", p["bloco_aplicado_id"])["congelado"])["bloco"]
        for l in f["ligacoes"]:
            if l["para"] != p["lugar"] or l["tipo"] not in ("termino_termino", "inicio_termino"): continue
            if s.um("SELECT 1 FROM ajuste WHERE bloco_aplicado_id=? AND operacao='descartar_ligacao' AND alvo=?", p["bloco_aplicado_id"], lig_id(l)): continue
            col = "concluido_em" if l["tipo"] == "termino_termino" else "iniciado_em"
            m = s.um(f"SELECT {col} d FROM processo_aplicado WHERE bloco_aplicado_id=? AND lugar=? AND ramo IN ({','.join('?' * len(subir(p['ramo'])))}) ORDER BY id DESC LIMIT 1", p["bloco_aplicado_id"], l["de"], *subir(p["ramo"]))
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
            livre = x["estado"] == ("bloqueada" if x["_t"] == "etapa" else "inativo") or x["estado"] == "esperando" and x["espera_por"] in ("bloco", "conexao", "esquema_desligado", "entrada", "data", "context") or x["estado"] == "esperando" and x["espera_por"] == "autorizacao" and x["recebido"] is None
            if not livre: break
            tr = s.travado(p) if ultimo else None; rec = val(de.get("recebe", {})); dia = None
            if de.get("depois_de_dias"):
                ant = [i for i in its if i["posicao"] < x["posicao"]]; base = max([(i.get("concluida_em") or i.get("liberado_em") or p["iniciado_em"])[:10] for i in ant[-1:]] or [p["iniciado_em"][:10]]); alvo = dt.date.fromisoformat(base) + dt.timedelta(days=de["depois_de_dias"])
                if alvo > s.hoje: dia = ("data", f"começa em {alvo:%d/%m/%Y}", f"{alvo}T00:00:00.000Z")
            if x["_t"] == "ponto_ancoragem":
                if tr: break
                s.lote(s.muda("ponto_ancoragem", x, estado="aguardando_validacao", recebido=J(rec)) + s.avisa("ponto_aguardando_validacao", "ponto_ancoragem", x["id"])); break
            vazio = [r for v in de.get("recebe", {}).values() if isinstance(v, str) and (m := REF.fullmatch(v)) and (r := m[1]).startswith("empresa.") and val(v) is None]
            sem_ctx = [r.split(".")[1] for v in de.get("recebe", {}).values() if isinstance(v, str) and (m := REF.fullmatch(v)) and (r := m[1]).startswith("context.") and val(v) is None]
            por = dia if dia else ("bloco", *tr) if tr else (*s.falta_conexao(de), None) if s.falta_conexao(de) else ("entrada", "falta preencher " + ", ".join(vazio), None) if vazio else ("context", "falta a parte " + ", ".join(sem_ctx) + " do context", None) if sem_ctx else None
            if por:
                if x["estado"] != "esperando" or (x["espera_por"], x["espera_detalhe"], x["espera_ate"]) != por: s.lote(s.muda("etapa", x, estado="esperando", espera_por=por[0], espera_detalhe=por[1], espera_ate=por[2]))
                break
            s.lote(s.muda("etapa", x, estado="pronta", recebido=J(rec), espera_por=None, espera_detalhe=None, espera_ate=None) + s.avisa("etapa_pronta", "etapa", x["id"], {"quem": x["quem"]})); break
        if p["bloco_aplicado_id"]: s.avancar_bloco(p["bloco_aplicado_id"])
    def entregou(s, p, its=None):
        v = {x["apelido"]: L(x["entregue"]) or {} for x in (its or s.itens(p["id"]))}; return {x["chave"]: v.get(x["de"], {}).get(x["chave"]) for x in s.sai(L(p["congelado"]))}
    def ultima(s, fid, ramo, peca, aprovada=False):
        for r in subir(ramo):
            e = s.um("SELECT * FROM entrega WHERE bloco_aplicado_id=? AND ramo=? AND peca=?" + (" AND situacao='aprovada'" if aprovada else "") + " ORDER BY versao DESC LIMIT 1", fid, r, peca)
            if e: return e
    def concluir_processo(s, p, its, d):
        en = s.entregou(p, its); res = d.get("resultados", ["pronto"])[0]
        if d.get("resultado_de"): a, k = d["resultado_de"]; res = next(L(x["entregue"]) for x in its if x["apelido"] == a)[k]
        l = s.muda("processo_aplicado", p, estado="concluido", resultado=res, concluido_em=s.agora()); fid = p["bloco_aplicado_id"]; no = {}
        if fid:
            f = L(s.um("SELECT congelado FROM bloco_aplicado WHERE id=?", fid)["congelado"])["bloco"]; no = next(n for n in f["nos"] if n["id"] == p["lugar"])
            for c in f.get("compartilhado", []):
                if p["lugar"] not in c["grava"]: continue
                for e in d["etapas"]:
                    if c["chave"] in e.get("compartilha", []):
                        v = L(next(x["entregue"] for x in its if x["apelido"] == e["apelido"])) or {}; t = s.um("SELECT * FROM informacao_compartilhada WHERE bloco_aplicado_id=? AND ramo=? AND chave=?", fid, p["ramo"], c["chave"])
                        l += s.muda("informacao_compartilhada", t, valor=J(v.get(c["chave"])), gravada_por_id=p["id"]) if t else s.ins("informacao_compartilhada", bloco_aplicado_id=fid, ramo=p["ramo"], chave=c["chave"], valor=J(v.get(c["chave"])), gravada_por_id=p["id"])
        if any(x["tipo"] == "arquivo" for x in s.sai(d)):
            peca = no.get("versao_de") or p["lugar"] or "principal"; ant = s.ultima(fid, p["ramo"], peca) if fid else None
            if ant and ant["ramo"] != p["ramo"]: ant = None
            itens = {**(L(ant["itens"]) if ant else {}), **{k: v for k, v in en.items() if v is not None}}
            if ant and ant["situacao"] == "pronta": l += s.muda("entrega", ant, situacao="substituida")
            l += s.ins("entrega", processo_id=p["id"], bloco_aplicado_id=fid, ramo=p["ramo"], peca=peca, versao=ant["versao"] + 1 if ant else 1, itens=J(itens), anterior_id=ant["id"] if ant else None)
        if no.get("avalia"):
            e = s.ultima(fid, p["ramo"], no["avalia"])
            if e: l += s.muda("entrega", e, situacao="aprovada" if res in d.get("avalia", {}).get("aprova_quando", []) else "mudanca_pedida", decidida_por_processo_id=p["id"])
        s.lote(l + s.avisa("processo_concluido", "processo_aplicado", p["id"], {"resultado": res}))
    # ---------- bloco: tudo sai do que está gravado; repetir não duplica
    def avancar_bloco(s, fid):
        andou = True; criados = []
        while andou:
            andou = False; F = s.um("SELECT * FROM bloco_aplicado WHERE id=?", fid)
            if F["estado"] != "em_andamento": return
            cong = L(F["congelado"]); f = cong["bloco"]; no = {n["id"]: n for n in f["nos"]}; frec = L(F["recebe"]) or {}
            ps = s.q("SELECT * FROM processo_aplicado WHERE bloco_aplicado_id=? ORDER BY id", fid); la = s.q("SELECT * FROM ligacao_aplicada WHERE bloco_aplicado_id=?", fid); ja = {(x["de_processo_id"], x["ligacao"]) for x in la}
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
                        if a[0] == "bloco":
                            for r in subir(p["ramo"]):
                                c = s.um("SELECT valor FROM informacao_compartilhada WHERE bloco_aplicado_id=? AND ramo=? AND chave=?", fid, r, a[1])
                                if c: return L(c["valor"])
                            return None
                        e = s.ultima(fid, p["ramo"], a[1], a[0] == "aprovada"); return L(e["itens"]).get(a[2]) if e else None
                    esp = no[l["para"]].get("espera"); w = []
                    if "para_cada" in l:
                        lista = val(l["para_cada"]) or []
                        # cada item de cada lista ganha um ramo só seu: duas listas do mesmo processo não se misturam
                        n0 = max([int(r["ramo"].rsplit(".", 1)[1]) for r in s.q("SELECT ramo FROM ligacao_aplicada WHERE bloco_aplicado_id=? AND item>0", fid) if r["ramo"].rsplit(".", 1)[0] == p["ramo"]], default=0)
                        for i, it in enumerate(lista, 1): w += s.ins("ligacao_aplicada", item=i, bloco_aplicado_id=fid, ligacao=k, de_processo_id=p["id"], para_lugar=l["para"], ramo=f"{p['ramo']}.{n0 + i}", estado="esperando_data", comeca_em=quando, passa=J({a: val(b, it) for a, b in l.get("passa", {}).items()}))
                        if not lista: w = s.ins("ligacao_aplicada", bloco_aplicado_id=fid, ligacao=k, de_processo_id=p["id"], para_lugar=l["para"], ramo=p["ramo"], estado="descartada", motivo="a lista veio vazia")
                    else:
                        rm = p["ramo"].rsplit(".", 1)[0] if esp == "todos_os_itens" else p["ramo"]
                        w = s.ins("ligacao_aplicada", bloco_aplicado_id=fid, ligacao=k, de_processo_id=p["id"], para_lugar=l["para"], ramo=rm, estado="esperando_outros" if esp in ("todos", "todos_os_itens") else "esperando_data", comeca_em=quando, passa=J({a: val(b) for a, b in l.get("passa", {}).items()}))
                    s.lote(w); andou = True
            if andou: continue
            vivos = [p for p in ps if p["estado"] in ("planejado", "em_andamento")]; esp = [x for x in la if x["estado"].startswith("esperando")]; ramo_de = {p["id"]: p["ramo"] for p in ps}
            def nasce(xs, lugar, ramo, passa):
                x = cong["processos"][lugar]; pid, w = s.criar_processo(x["versao"], x["definicao"], {r["chave"]: s.do_assunto(r, passa.get(r["chave"]), F) for r in x["definicao"]["recebe"]}, origem="bloco", bloco_aplicado_id=fid, lugar=lugar, ramo=ramo, inicio=str(s.hoje), assunto_entidade=F["assunto_entidade"], assunto_id=F["assunto_id"])
                for y in xs: w += s.muda("ligacao_aplicada", y, estado="cumprida", processo_criado_id=pid)
                s.lote(w); criados.append(pid)
            for x in esp:
                if x["estado"] == "esperando_data" and x["comeca_em"] <= str(s.hoje): nasce([x], x["para_lugar"], x["ramo"], L(x["passa"]) or {}); andou = True
            grupos = {}
            for x in esp:
                if x["estado"] == "esperando_outros" and x["comeca_em"] <= str(s.hoje): grupos.setdefault((x["para_lugar"], x["ramo"]), []).append(x)
            for (lugar, ramo), xs in grupos.items():
                if andou: break
                forca = s.um("SELECT 1 FROM ajuste WHERE bloco_aplicado_id=? AND operacao='seguir_ligacao' AND alvo=? AND criado_em>=?", fid, f"{lugar}@{ramo}", min(y["criado_em"] for y in xs))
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
            if not vivos and not esp: s.lote(s.muda("bloco_aplicado", F, estado="concluido", concluido_em=s.agora(), parado_desde=None) + s.avisa("bloco_concluido", "bloco_aplicado", fid)); s.bloco_terminou(fid); break
            anda = any(x["estado"] == "esperando_data" or x["comeca_em"] > str(s.hoje) for x in esp) or any(not s.um("SELECT 1 FROM etapa WHERE processo_id=? AND estado='esperando' AND espera_por='bloco' AND espera_ate IS NULL", p["id"]) or (s.travado(p) or (0, 1))[1] or s.travado(p) is None for p in vivos)
            if not anda and not F["parado_desde"]: s.lote(s.muda("bloco_aplicado", F, parado_desde=s.agora()) + s.avisa("bloco_parado", "bloco_aplicado", fid))
            if anda and F["parado_desde"]: s.lote(s.muda("bloco_aplicado", F, parado_desde=None))
        for pid in criados: s.avancar(pid)
        # alguém pode estar segurado por uma ligação de término
        for x in s.q("SELECT DISTINCT p.id FROM processo_aplicado p JOIN etapa e ON e.processo_id=p.id WHERE p.bloco_aplicado_id=? AND e.estado='esperando' AND e.espera_por='bloco'", fid):
            p = s.um("SELECT * FROM processo_aplicado WHERE id=?", x["id"])
            if s.travado(p) is None: s.avancar(p["id"])
    # ---------- trabalhar
    def fila(s, quem="agente"):
        """O que é para alguém de fora vem antes do interno; depois o prazo rígido; depois quem tem menos folga; depois a prioridade e o prazo (D-050, 2.2)."""
        es = s.q("SELECT e.*,p.tipo_prazo tp,c.de_fora,i.id item,i.prioridade ip FROM etapa e LEFT JOIN processo_aplicado p ON p.id=e.processo_id LEFT JOIN bloco_aplicado b ON b.id=p.bloco_aplicado_id LEFT JOIN mh_item i ON i.id=b.item_id LEFT JOIN mh_centralizador c ON c.id=i.centralizador_id WHERE e.estado='pronta' AND e.quem=? AND e.excluido_em IS NULL", quem)
        folga = {x["item"]: s.folga(x["item"]) for x in es if x["item"]}
        es.sort(key=lambda e: (not e["de_fora"], (e["tp"] or "flexivel") == "flexivel", folga.get(e["item"]) if folga.get(e["item"]) is not None else 10 ** 6, e["prioridade"] or e["ip"] or 99, e["prazo"] or "9999", e["id"]))
        return [{k: v for k, v in e.items() if k not in ("de_fora", "item", "ip")} for e in es[:20]]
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
    def decidir(s, oid, aprova, sai=None, recomeca_de=None, motivo=None):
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
        # recomeça a partir de: a etapa escolhida e todas as seguintes do trecho voltam, porque cada uma lê o que a anterior entregou
        its = s.itens(p["id"]); ini = max([i["posicao"] for i in its if i["_t"] == "ponto_ancoragem" and i["posicao"] < o["posicao"]], default=0); trecho = [i for i in its if ini < i["posicao"] < o["posicao"] and i["_t"] == "etapa"]
        de = recomeca_de or d.get("recomeca_de") or (trecho[0]["apelido"] if trecho else None); ini_r = next((i["posicao"] for i in trecho if i["apelido"] == de), None)
        if ini_r is None: raise Erro("escolha uma etapa deste trecho para recomeçar")
        alvo = [i for i in trecho if i["posicao"] >= ini_r]
        l = s.muda("ponto_ancoragem", o, "voce", estado="inativo", tentativas=o["tentativas"] + 1, motivo_reprovacao=motivo or "refazer")
        for i in alvo: l += s.muda("etapa", i, "voce", estado="bloqueada", rodada=i["rodada"] + 1, motivo_reabertura=motivo or "refazer", entregue=None, concluida_em=None, tentativas_usadas=0)
        s.lote(l); s.avancar(p["id"])
    def dispensar(s, pid, motivo):
        p = s.um("SELECT * FROM processo_aplicado WHERE id=?", pid); l = s.muda("processo_aplicado", p, "voce", estado="dispensado", motivo_dispensa=motivo)
        for e in s.itens(pid):
            if e["_t"] == "etapa" and e["estado"] not in FEITA: l += s.muda("etapa", e, "voce", estado="dispensada", motivo_dispensa=motivo, espera_por=None, espera_detalhe=None, reservada_por_id=None, reservada_ate=None)
        s.lote(l)
        if p["bloco_aplicado_id"]: s.avancar_bloco(p["bloco_aplicado_id"])
    def ajustar_bloco(s, fid, op, alvo, por): s.lote(s.ins("ajuste", "voce", bloco_aplicado_id=fid, operacao=op, alvo=alvo, justificativa=por, por_onde="editor")); s.avancar_bloco(fid)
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
    def relogio(s, minuto=0):
        """A cada 15 minutos. As regras de data dos centralizadores, só na primeira passada de cada hora (minuto < 15)."""
        for e in s.q("SELECT * FROM etapa WHERE estado='em_andamento' AND reservada_ate<?", f"{s.hoje}T00:00:00.000Z"):
            x = s.um("SELECT * FROM execucao WHERE etapa_id=? AND resultado IS NULL ORDER BY id DESC", e["id"]); s.lote(s.muda("etapa", e, estado="pronta", reservada_por_id=None, reservada_ate=None) + (s.muda("execucao", x, resultado="interrompida", fim=s.agora()) if x else []))
        for e in s.q("SELECT * FROM etapa WHERE estado='esperando' AND espera_por='limite_de_uso' AND espera_ate<=?", s.agora()): s.lote(s.muda("etapa", e, estado="pronta", espera_por=None, espera_detalhe=None, espera_ate=None))
        for p in s.q("SELECT id FROM processo_aplicado WHERE estado IN ('planejado','em_andamento') ORDER BY id"): s.avancar(p["id"])
        for f in s.q("SELECT id FROM bloco_aplicado WHERE estado='em_andamento' ORDER BY id"): s.avancar_bloco(f["id"])
        for r in s.q("SELECT * FROM rotina WHERE ativa=1 AND inicio<=? AND (fim IS NULL OR fim>=?)", str(s.hoje), str(s.hoje)):
            g = L(r["recorrencia"]); fr = g.get("frequencia") or g.get("tipo")  # a operação chama de frequencia
            if r["pelo_centralizador"] and not r["receita"] and fr in {**s.MESES, **s.SEMANAS}: per, ini_p, fim_p = s.periodo_de(fr, r["inicio"], s.hoje)
            else: per = str(s.hoje) if fr == "diaria" else "%d-W%02d" % s.hoje.isocalendar()[:2] if fr == "semanal" else str(s.hoje)[:7]; ini_p, fim_p = s.hoje, s.hoje + dt.timedelta(days=1)
            if r["receita"]: s.gerar_periodo(r); continue
            if s.um("SELECT 1 FROM ocorrencia WHERE rotina_id=? AND periodo=?", r["id"], per): continue
            if r["pelo_centralizador"]:  # a data que se repete vira um item com prazo no centralizador do assunto
                cid = s.abrir_centralizador(r["assunto_entidade"], r["assunto_id"], por="sistema"); prazo = s.prazo_do_periodo(g.get("prazo"), ini_p, fim_p); iid = s.id("it")
                try: s.lote(s.ins_item(cid, r["bloco_id"], "sistema", id=iid, chave=f"{per}|{r['id']}", origem="rotina", recebe=J(L(r["recebe"]) or {}), prazo_final=prazo) + s.ins("ocorrencia", rotina_id=r["id"], periodo=per, item_id=iid))
                except Conflito: continue
                s.mexeu(cid); continue
            f = s.um("SELECT f.nome,v.id,v.definicao FROM bloco f JOIN versao_bloco v ON v.bloco_id=f.id AND v.numero=f.versao_atual WHERE f.id=?", r["bloco_id"]); fl = s.escolhe(L(f["definicao"]), L(r["recebe"]) or {}); cong = {"bloco": fl, "processos": {}}
            for n in fl["nos"]: vid, d = s.atual(n["processo"]); cong["processos"][n["id"]] = {"versao": vid, "definicao": d}
            fid = s.id("f"); rec = L(r["recebe"]) or {}; x = cong["processos"][fl["comeca_em"]]; pid, m = s.criar_processo(x["versao"], x["definicao"], {k["chave"]: rec.get(k["chave"]) for k in x["definicao"]["recebe"]}, origem="bloco", bloco_aplicado_id=fid, lugar=fl["comeca_em"], ramo="0")
            try: s.lote(s.ins("bloco_aplicado", id=fid, versao_bloco_id=f["id"], congelado=J(cong), recebe=J(rec), origem="rotina") + m + s.ins("ocorrencia", rotina_id=r["id"], periodo=per, bloco_aplicado_id=fid))
            except Conflito: continue
            s.avancar(pid)
        if minuto < 15:  # uma vez por hora: as regras de data e a conferência de cada centralizador aberto
            for c in s.q("SELECT id FROM mh_centralizador WHERE fechado_em IS NULL AND excluido_em IS NULL ORDER BY id"): s.mexeu(c["id"])
    def dispensar_bloco(s, fid, motivo):
        F = s.um("SELECT * FROM bloco_aplicado WHERE id=?", fid); l = s.muda("bloco_aplicado", F, "voce", estado="dispensado", motivo_dispensa=motivo)
        for p in s.q("SELECT id FROM processo_aplicado WHERE bloco_aplicado_id=? AND estado IN ('planejado','em_andamento')", fid):
            pp = s.um("SELECT * FROM processo_aplicado WHERE id=?", p["id"]); l += s.muda("processo_aplicado", pp, "voce", estado="dispensado", motivo_dispensa=motivo)
            for e in s.itens(p["id"]):
                if e["_t"] == "etapa" and e["estado"] not in FEITA: l += s.muda("etapa", e, "voce", estado="dispensada", motivo_dispensa=motivo, espera_por=None, espera_detalhe=None, reservada_por_id=None, reservada_ate=None)
        s.lote(l); s.bloco_terminou(fid)

    # ================================================================ 2.2: o context e o centralizador de cada assunto
    # O motor não conhece o negócio: as partes do context, os blocos, os fatos e as receitas são da empresa.
    # ---------- configuração e dias úteis
    def cfg(s, grupo, chave, padrao):
        r = s.um("SELECT valor FROM configuracao WHERE grupo=? AND chave=? AND excluido_em IS NULL", grupo, chave); return L(r["valor"]) if r else padrao
    def util(s, d): return not s.cfg("prazos", "dias_uteis", True) or (d.weekday() < 5 and str(d) not in s.cfg("prazos", "feriados", []))
    def somar_uteis(s, d, n):
        """Anda n dias úteis a partir de d (para trás se n < 0). Sábado, domingo e feriado não contam (D-025)."""
        d = dt.date.fromisoformat(d[:10]) if isinstance(d, str) else d; p = 1 if n >= 0 else -1; k = abs(n)
        while k: d += dt.timedelta(days=p); k -= s.util(d)
        return d
    def util_ate(s, d):
        """O último dia útil até d (o próprio d, se for útil)."""
        d = dt.date.fromisoformat(d[:10]) if isinstance(d, str) else d
        while not s.util(d): d -= dt.timedelta(days=1)
        return d
    def uteis_entre(s, a, b):
        a, b = [dt.date.fromisoformat(x[:10]) if isinstance(x, str) else x for x in (a, b)]; p = 1 if b >= a else -1; n = 0; d = a
        while d != b: d += dt.timedelta(days=p); n += p * s.util(d)
        return n
    @staticmethod
    def chave_assunto(ent, aid): return f"{ent}:{aid}" if ent else "empresa"
    # ---------- context: versão atual numa linha por parte, e o registro que só cresce
    def definir_parte(s, nome, processo, descricao=None):
        m = s.um("SELECT id FROM modelo_processo WHERE nome=? AND excluido_em IS NULL", processo)
        if not m: raise Erro(f"o processo {processo} não existe")
        x = s.um("SELECT * FROM mh_parte_context WHERE nome=? AND excluido_em IS NULL", nome)
        s.lote(s.muda("mh_parte_context", x, "voce", modelo_processo_id=m["id"], descricao=descricao) if x else s.ins("mh_parte_context", "voce", nome=nome, descricao=descricao, modelo_processo_id=m["id"]))
    def context_do_assunto(s, ent, aid):
        """Uma consulta simples, pelo índice do assunto. Sem cache (decisão de 29/12)."""
        return {r["nome"]: L(r["conteudo"]) for r in s.q("SELECT p.nome,c.conteudo FROM mh_context c JOIN mh_parte_context p ON p.id=c.parte_id AND p.ativa=1 WHERE c.assunto_entidade IS ? AND c.assunto_id IS ?", ent, aid)}
    def ler_context(s, ent, aid, parte, ate=None):
        """A versão atual, direto na linha; com ate, a versão daquele momento, reconstruída pelo registro."""
        k = s.chave_assunto(ent, aid) + "/" + parte
        r = s.um("SELECT conteudo FROM mh_context WHERE chave=?", k) if ate is None else s.um("SELECT conteudo FROM mh_context_registro WHERE chave=? AND criado_em<=? ORDER BY versao DESC LIMIT 1", k, ate)
        return L(r["conteudo"]) if r else None
    def gravar_context(s, pid, parte, conteudo, motivo):
        """Só o processo dono grava, e só depois de um ponto aprovado nele. A versão atual e o registro entram no mesmo lote."""
        p = s.um("SELECT p.*,v.modelo_id FROM processo_aplicado p JOIN versao_modelo_processo v ON v.id=p.versao_modelo_id WHERE p.id=?", pid)
        d = s.um("SELECT * FROM mh_parte_context WHERE nome=? AND ativa=1 AND excluido_em IS NULL", parte)
        if not d: raise Erro(f"a parte {parte} do context não existe")
        if d["modelo_processo_id"] != p["modelo_id"]: raise Erro(f"só o processo dono grava a parte {parte} do context")
        o = s.um("SELECT * FROM ponto_ancoragem WHERE processo_id=? AND estado IN ('aprovado','liberado_forcado') ORDER BY posicao DESC LIMIT 1", pid)
        if not o: raise Erro(f"a parte {parte} só é gravada depois de um ponto aprovado")
        k = s.chave_assunto(p["assunto_entidade"], p["assunto_id"]) + "/" + parte; a = s.um("SELECT * FROM mh_context WHERE chave=?", k); v = a["versao"] + 1 if a else 1; cid = a["id"] if a else s.id("ctx")
        l = s.muda("mh_context", a, conteudo=J(conteudo), versao=v, gravado_por_processo_id=pid) if a else s.ins("mh_context", id=cid, chave=k, assunto_entidade=p["assunto_entidade"], assunto_id=p["assunto_id"], parte_id=d["id"], conteudo=J(conteudo), versao=v, gravado_por_processo_id=pid)
        l += s.ins("mh_context_registro", chave=k, assunto_entidade=p["assunto_entidade"], assunto_id=p["assunto_id"], parte_id=d["id"], versao=v, conteudo=J(conteudo), motivo=motivo, processo_id=pid, ponto_id=o["id"], aprovado_por_id=o["liberado_por_id"])
        s.lote(l + s.avisa("context_alterado", "mh_context", cid, {"versao": v}))
        for x in s.q("SELECT DISTINCT e.processo_id FROM etapa e JOIN processo_aplicado q ON q.id=e.processo_id WHERE e.estado='esperando' AND e.espera_por='context' AND q.assunto_entidade IS ? AND q.assunto_id IS ?", p["assunto_entidade"], p["assunto_id"]): s.avancar(x["processo_id"])
        return v
    # ---------- centralizador: tabela de itens, fatos (as marcas) e receita
    def abrir_centralizador(s, ent=None, aid=None, nome=None, de_fora=False, por="voce"):
        k = s.chave_assunto(ent, aid); c = s.um("SELECT id FROM mh_centralizador WHERE chave=? AND excluido_em IS NULL", k)
        if c: return c["id"]
        cid = s.id("cz"); s.lote(s.ins("mh_centralizador", por, id=cid, chave=k, assunto_entidade=ent, assunto_id=aid, nome=nome or k, de_fora=int(de_fora))); return cid
    def bloco_atual(s, bid):
        r = s.um("SELECT f.id,f.nome,v.definicao FROM bloco f JOIN versao_bloco v ON v.bloco_id=f.id AND v.numero=f.versao_atual WHERE f.id=? OR f.nome=?", bid, bid)
        if not r: raise Erro(f"o bloco {bid} não existe")
        return r["id"], r["nome"], L(r["definicao"]).get("regras") or {}
    def chave_item(s, cid, bloco, chave="", pedido=None, periodo=None):
        """Pedido (ou, sem pedido, o assunto) + tipo de bloco + período + chave: o mesmo item nunca entra duas vezes."""
        ped = f"{pedido['tabela']}:{pedido['id']}" if pedido else s.um("SELECT chave FROM mh_centralizador WHERE id=?", cid)["chave"]; return f"{ped}|{s.bloco_atual(bloco)[0]}|{periodo or ''}|{chave}"
    def ins_item(s, cid, bloco, por="voce", chave="", pedido=None, periodo=None, **v):
        v.setdefault("id", s.id("it"))
        return s.ins("mh_item", por, centralizador_id=cid, bloco_id=s.bloco_atual(bloco)[0], chave=chave, periodo=periodo, chave_unica=s.chave_item(cid, bloco, chave, pedido, periodo), pedido_entidade=(pedido or {}).get("tabela"), pedido_id=(pedido or {}).get("id"), **v)
    def reabre(s, cid):
        c = s.um("SELECT * FROM mh_centralizador WHERE id=?", cid); return s.muda("mh_centralizador", c, fechado_em=None) if c["fechado_em"] else []
    def acrescentar_item(s, cid, bloco, recebe=None, prazo_final=None, chave="", pedido=None, item_pai_id=None, devolve=None, prioridade=None, por="voce"):
        """Uma pessoa, um bloco ao terminar ou um item de outro assunto põe um item na lista, a qualquer hora. Repetir não duplica."""
        pai = s.um("SELECT * FROM mh_item WHERE id=?", item_pai_id) if item_pai_id else None
        origem = "pessoa" if not pai else "bloco" if pai["centralizador_id"] == cid else "outro_assunto"; iid = s.id("it")
        periodo = pai["periodo"] if pai else None
        try: s.lote(s.ins_item(cid, bloco, por, id=iid, chave=chave, pedido=pedido, periodo=periodo, origem=origem, recebe=J(recebe or {}), prazo_final=prazo_final, item_pai_id=item_pai_id, devolve=devolve, prioridade=prioridade) + s.reabre(cid))
        except Conflito:
            x = s.um("SELECT * FROM mh_item WHERE chave_unica=?", s.chave_item(cid, bloco, chave, pedido, periodo)); mud = {}
            if pai and not x["item_pai_id"]: mud.update(item_pai_id=pai["id"], devolve=devolve)
            if prazo_final and (not x["prazo_final"] or prazo_final < x["prazo_final"]): mud["prazo_final"] = prazo_final
            if mud: s.lote(s.muda("mh_item", x, por, **mud)); s.mexeu(cid)
            if mud.get("item_pai_id") and x["situacao"] == "concluido" and not s.bloco_atual(x["bloco_id"])[2].get("ao_terminar_grava", {}).get("itens"):  # já estava pronto: devolve na hora
                s.lote(s.grava_marca(pai["centralizador_id"], pai["id"], devolve, L(x["entregue"]), x["id"])); s.mexeu(pai["centralizador_id"])
            return x["id"]
        s.mexeu(cid); return iid
    def linhas_receita(s, receita):
        r = s.q("SELECT b.nome,r.por_periodo,r.prazo FROM mh_receita r JOIN bloco b ON b.id=r.bloco_id WHERE r.receita=? AND r.ativa=1 AND r.excluido_em IS NULL ORDER BY r.id", receita)
        if not r: raise Erro(f"a receita {receita} não existe")
        return r
    def aplicar_receita(s, cid, receita, pedido=None, recebe=None, prazo_final=None, refazer=(), periodicidade=None, inicio=None, fim=None, antecedencia_dias=None):
        """Grava os itens que faltam neste pedido: o fluxo dele. O bloco feito uma vez cujo fato (a marca) o assunto já tem, de um pedido anterior,
        fica como já atendido, a não ser que o pedido peça para refazer (29/12, 18h39). Os blocos por período nascem para o primeiro
        período, e uma rotina do pedido faz nascer os dos períodos seguintes, enquanto estiver ligada (29/12, 18h42)."""
        linhas = s.linhas_receita(receita); c = s.um("SELECT * FROM mh_centralizador WHERE id=?", cid); ini = inicio or str(s.hoje)
        if any(x["por_periodo"] for x in linhas) and not periodicidade: raise Erro(f"a receita {receita} tem blocos por período: diga a periodicidade do pedido")
        tem = {r["nome"] for r in s.q("SELECT nome FROM mh_fato WHERE centralizador_id=? AND item_id IS NULL AND periodo IS NULL", cid)}; l, criados, atendidos = [], [], []
        per, pa, pb = s.periodo_de(periodicidade, ini, dt.date.fromisoformat(ini)) if periodicidade else (None, None, None); primeiro = None
        for x in linhas:
            p = per if x["por_periodo"] else None; grava = s.bloco_atual(x["nome"])[2].get("ao_terminar_grava", {}).get("fatos", [])
            if not p and x["nome"] not in refazer and grava and set(grava) <= tem: atendidos.append(x["nome"]); continue
            if s.um("SELECT 1 FROM mh_item WHERE chave_unica=?", s.chave_item(cid, x["nome"], "", pedido, p)): continue
            iid = s.id("it"); primeiro = primeiro or (iid if p else None)
            pz = s.prazo_do_periodo(L(x["prazo"]), pa, pb) if p and x["prazo"] else prazo_final
            l += s.ins_item(cid, x["nome"], id=iid, pedido=pedido, periodo=p, origem="receita", receita=receita, recebe=J(recebe or {}), prazo_final=pz); criados.append(x["nome"])
        if per and primeiro:
            rid = s.id("ro"); l += s.ins("rotina", "voce", id=rid, receita=receita, pedido_entidade=(pedido or {}).get("tabela"), pedido_id=(pedido or {}).get("id"), pelo_centralizador=1, assunto_entidade=c["assunto_entidade"], assunto_id=c["assunto_id"], recebe=J(recebe or {}),
                                     recorrencia=J({"frequencia": periodicidade, "antecedencia_dias": antecedencia_dias if antecedencia_dias is not None else s.cfg("centralizador", "antecedencia_dias", 10)}), inicio=ini, fim=fim)
            l += s.ins("ocorrencia", rotina_id=rid, periodo=per, item_id=primeiro)
        if l: s.lote(l + s.reabre(cid))
        s.mexeu(cid); return criados, atendidos
    MESES = {"mensal": 1, "bimestral": 2, "trimestral": 3, "semestral": 6, "anual": 12}; SEMANAS = {"semanal": 1, "quinzenal": 2}
    def periodo_de(s, tipo, inicio, d):
        """O período que contém d, contado a partir do início do pedido: (nome do período, primeiro dia, primeiro dia do seguinte)."""
        ini = dt.date.fromisoformat(inicio[:10]) if isinstance(inicio, str) else inicio
        if tipo in s.MESES:
            k = s.MESES[tipo]; i = ((d.year - ini.year) * 12 + d.month - ini.month) // k * k; mes = lambda n: dt.date(ini.year + (ini.month - 1 + n) // 12, (ini.month - 1 + n) % 12 + 1, 1)
            a, b = mes(i), mes(i + k); return f"{a:%Y-%m}", a, b
        if tipo in s.SEMANAS:
            k = 7 * s.SEMANAS[tipo]; base = ini - dt.timedelta(days=ini.weekday()); a = base + dt.timedelta(days=(d - base).days // k * k); return "%d-W%02d" % a.isocalendar()[:2], a, a + dt.timedelta(days=k)
        raise Erro(f"periodicidade desconhecida: {tipo}")
    def gerar_periodo(s, r):
        """A data que se repete: antes de cada período começar (a antecedência é configuração), nascem os blocos por período da receita."""
        g = L(r["recorrencia"]); per, a, b = s.periodo_de(g.get("frequencia") or g.get("tipo"), r["inicio"], s.hoje + dt.timedelta(days=g.get("antecedencia_dias", s.cfg("centralizador", "antecedencia_dias", 10))))
        if s.um("SELECT 1 FROM ocorrencia WHERE rotina_id=? AND periodo=?", r["id"], per) or (r["fim"] and str(a) > r["fim"]) or str(a) < r["inicio"][:10]: return
        cid = s.abrir_centralizador(r["assunto_entidade"], r["assunto_id"], por="sistema"); ped = {"tabela": r["pedido_entidade"], "id": r["pedido_id"]} if r["pedido_id"] else None; l = []; primeiro = None
        for x in s.linhas_receita(r["receita"]):
            if not x["por_periodo"] or s.um("SELECT 1 FROM mh_item WHERE chave_unica=?", s.chave_item(cid, x["nome"], "", ped, per)): continue
            iid = s.id("it"); primeiro = primeiro or iid; l += s.ins_item(cid, x["nome"], "sistema", id=iid, pedido=ped, periodo=per, origem="rotina", receita=r["receita"], recebe=r["recebe"], prazo_final=s.prazo_do_periodo(L(x["prazo"]), a, b))
        if not primeiro: return
        try: s.lote(l + s.ins("ocorrencia", rotina_id=r["id"], periodo=per, item_id=primeiro) + s.reabre(cid))
        except Conflito: return
        s.mexeu(cid)
    def dispensar_item(s, iid, motivo):
        it = s.um("SELECT * FROM mh_item WHERE id=?", iid)
        if it["situacao"] not in ("aguardando", "liberado"): raise Erro("o bloco deste item já começou: dispense o bloco")
        s.lote(s.muda("mh_item", it, "voce", situacao="dispensado", motivo_dispensa=motivo)); s.mexeu(it["centralizador_id"])
    def marcas(s, cid): return {(r["item_id"], r["periodo"], r["nome"]): L(r["valor"]) for r in s.q("SELECT item_id,periodo,nome,valor FROM mh_fato WHERE centralizador_id=?", cid)}
    def grava_marca(s, cid, item_id, nome, valor, por_item, periodo=None):
        k = f"{cid}|{item_id or ''}|{periodo or ''}|{nome}"; x = s.um("SELECT * FROM mh_fato WHERE chave=?", k)
        return s.muda("mh_fato", x, valor=J(valor), gravado_por_item_id=por_item) if x else s.ins("mh_fato", chave=k, centralizador_id=cid, item_id=item_id, periodo=periodo, nome=nome, valor=J(valor), gravado_por_item_id=por_item)
    @staticmethod
    def marca(it, m, marcas):
        """O fato (a marca) que vale para o item: o dele, o do período dele, ou o do assunto inteiro."""
        for k in ((it["id"], None, m), (None, it["periodo"], m), (None, None, m)):
            if k in marcas: return True, marcas[k]
        return False, None
    @staticmethod
    def falta(it, r, marcas): return [m for m in r.get("precisa_de", []) if not any(Nucleo.marca(it, x, marcas)[0] for x in Nucleo.opcoes(m))]
    @staticmethod
    def opcoes(m): return list(m) if isinstance(m, list) else [m]  # precisa_de: "fato", ou ["fato", "outro"] = qualquer um deles (2.2)
    @staticmethod
    def fatos_de(r):
        """Os fatos que um bloco grava: ao terminar, e quando todos os itens que ele pediu terminarem."""
        g = r.get("ao_terminar_grava", {}); return set(g.get("fatos", [])) | {x["quando_todos_terminarem"] for x in g.get("itens", []) if x.get("quando_todos_terminarem")}
    def filhos(s, it, j=None):
        xs = s.q("SELECT * FROM mh_item WHERE item_pai_id=? AND centralizador_id=? AND excluido_em IS NULL ORDER BY id", it["id"], it["centralizador_id"])
        return [x for x in xs if j is None or x["chave"].startswith(f"{it['id']}.{j}.")]
    def terminou_tudo(s, it):
        """O item e tudo o que ele pediu, e o que estes pediram, terminaram."""
        return it["situacao"] in ("concluido", "dispensado") and all(s.terminou_tudo(x) for x in s.filhos(it))
    def quando_todos(s, cid):
        """Quando todos os itens que um bloco pediu terminam: grava o fato prometido (lista vazia grava na hora) e devolve ao item que pediu
        de outro assunto. Repetir não faz nada."""
        mc = s.marcas(cid); l = []; outros = set()
        for it in s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND situacao='concluido' AND excluido_em IS NULL", cid):
            g = s.bloco_atual(it["bloco_id"])[2].get("ao_terminar_grava", {})
            for j, x in enumerate(g.get("itens", [])):
                m = x.get("quando_todos_terminarem")
                if m and (None, it["periodo"], m) not in mc and all(s.terminou_tudo(y) for y in s.filhos(it, j)):
                    l += s.grava_marca(cid, None, m, {"itens": [L(y["entregue"]) for y in s.filhos(it, j)]}, it["id"], it["periodo"]); mc[(None, it["periodo"], m)] = 1
            if it["devolve"] and g.get("itens"):
                pai = s.um("SELECT * FROM mh_item WHERE id=?", it["item_pai_id"]); k = (pai["id"], None, it["devolve"])
                if k not in s.marcas(pai["centralizador_id"]) and s.terminou_tudo(it):
                    l += s.grava_marca(pai["centralizador_id"], pai["id"], it["devolve"], {**(L(it["entregue"]) or {}), "itens": [L(y["entregue"]) for y in s.filhos(it)]}, it["id"])
                    if pai["centralizador_id"] != cid: outros.add(pai["centralizador_id"])
        if l: s.lote(l)
        for c in outros: s.mexeu(c)
    def fluxo_aberto(s, it):
        """Os outros itens do mesmo pedido (o fluxo dele) ainda não terminaram. Sem pedido, os do assunto."""
        xs = s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND pedido_entidade IS ? AND pedido_id IS ? AND id<>? AND excluido_em IS NULL", it["centralizador_id"], it["pedido_entidade"], it["pedido_id"], it["id"])
        return any(x["situacao"] not in ("concluido", "dispensado") and not s.bloco_atual(x["bloco_id"])[2].get("comeca_quando", {}).get("fim_do_fluxo") for x in xs)
    def espera_no_pedido(s, it, r):
        """Os itens do mesmo pedido (sem pedido, os do assunto) de um bloco que faz os outros esperarem (os_outros_esperam) e que gravam um fato
        de que este item precisa. Enquanto não terminarem, com tudo o que pediram, este espera: mesmo que tenha a alternativa, e mesmo que o fato
        já exista de antes. Dispensado, deixa de valer (2.3)."""
        quer = {x for m in r.get("precisa_de", []) for x in Nucleo.opcoes(m)}
        if not quer: return []
        xs = s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND pedido_entidade IS ? AND pedido_id IS ? AND id<>? AND excluido_em IS NULL ORDER BY id", it["centralizador_id"], it["pedido_entidade"], it["pedido_id"], it["id"])
        return [x for x in xs if Nucleo.serve(x, it) and not s.terminou_tudo(x) and (rx := s.bloco_atual(x["bloco_id"])[2]).get("os_outros_esperam") and quer & Nucleo.fatos_de(rx)]
    def na_vez(s, it, r, its):
        """Um limite de quantos itens do mesmo bloco andam juntos (por grupo, se o bloco disser): começa o de menor prioridade, depois o mais antigo."""
        cq = r.get("comeca_quando", {}); n = cq.get("no_maximo_em_andamento")
        if not n: return None
        grupo = lambda x: (L(x["recebe"]) or {}).get(cq["por"]) if cq.get("por") else None; g = grupo(it)
        andando = [x for x in s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND bloco_id=? AND situacao='em_andamento'", it["centralizador_id"], it["bloco_id"]) if grupo(x) == g]
        if len(andando) >= n: return False
        fila = sorted((x for x in its if x["bloco_id"] == it["bloco_id"] and x["situacao"] == "liberado" and grupo(x) == g), key=lambda x: (x["prioridade"] if x["prioridade"] is not None else 99, x["id"]))
        return fila[0]["id"] == it["id"] if fila else None
    @staticmethod
    def prazo_do_periodo(regra, a, b):
        """O prazo de um item que se repete: um dia do mês (o último, se o mês for curto), ou dias úteis depois do começo ou do fim do período."""
        if not regra: return None
        if regra.get("dia_do_mes"):
            ultimo = (dt.date(a.year + a.month // 12, a.month % 12 + 1, 1) - dt.timedelta(days=1)).day; return str(dt.date(a.year, a.month, min(int(regra["dia_do_mes"]), ultimo)))
        base = a if regra.get("do_periodo", "fim") == "inicio" else b - dt.timedelta(days=1); return str(base + dt.timedelta(days=regra.get("dias", 0)))
    @staticmethod
    def serve(y, x): return not y["periodo"] or y["periodo"] == x["periodo"]
    def mexeu(s, cid):
        """A função que reage (o listener): roda depois de cada gravação do assunto. Só código: o próximo passo sai sempre do que está gravado."""
        for x in s.q("SELECT b.id FROM mh_item i JOIN bloco_aplicado b ON b.id=i.bloco_aplicado_id WHERE i.centralizador_id=? AND i.situacao='em_andamento' AND b.estado IN ('concluido','dispensado')", cid):
            s.bloco_terminou(x["id"]); return  # o servidor caiu depois que o bloco terminou: o item segue de onde parou
        s.quando_todos(cid); s.prazos(cid); tentou = set()
        while True:
            its = s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND situacao IN ('aguardando','liberado') AND excluido_em IS NULL ORDER BY id", cid); mc = s.marcas(cid); fez = False
            for it in its:
                if it["id"] in tentou: continue
                r = s.bloco_atual(it["bloco_id"])[2]
                if it["situacao"] == "aguardando":
                    if s.falta(it, r, mc) or s.espera_no_pedido(it, r): continue
                    antes, prazo = r.get("comeca_quando", {}).get("dias_antes_do_prazo"), it["prazo_calculado"] or it["prazo_final"]
                    if antes is not None and prazo and s.hoje < s.somar_uteis(s.util_ate(prazo), -antes): continue  # prazo num dia não útil conta do último dia útil antes dele
                    if r.get("comeca_quando", {}).get("fim_do_fluxo") and s.fluxo_aberto(it): continue
                    s.lote(s.muda("mh_item", it, situacao="liberado") + s.avisa("item_liberado", "mh_item", it["id"])); fez = True; continue  # libera todos antes de começar algum: a vez segue a prioridade
                if fez: continue
                if s.espera_no_pedido(it, r): tentou.add(it["id"]); continue  # o item do pedido que os outros esperam entrou depois que este foi liberado
                if s.na_vez(it, r, its) is False: tentou.add(it["id"]); continue
                tentou.add(it["id"]); fez = s.comecar_item(it, r, mc); break
            if not fez: break
        s.conferir_centralizador(cid); s.fechamento(cid)
    def comecar_item(s, it, r, mc):
        c = s.um("SELECT * FROM mh_centralizador WHERE id=?", it["centralizador_id"]); rec = L(it["recebe"]) or {}
        def val(v):
            m = REF.fullmatch(v) if isinstance(v, str) else None
            if not m: return v
            a = m[1].split(".")
            if a[0] == "assunto": return {"tabela": c["assunto_entidade"], "id": c["assunto_id"]} if c["assunto_id"] else None
            if a[0] == "item": return rec.get(a[1])
            if a[0] == "fato": return Nucleo.marca(it, a[1], mc)[1]
        passa = {k: val(v) for k, v in r["recebe"].items()} if "recebe" in r else rec; fid = s.id("f")
        junto = s.muda("mh_item", it, situacao="em_andamento", bloco_aplicado_id=fid, iniciado_em=s.agora())
        try: s.aplicar_bloco(s.bloco_atual(it["bloco_id"])[1], passa, id=fid, junto=junto, por="sistema", origem="centralizador", item_id=it["id"], assunto_entidade=c["assunto_entidade"], assunto_id=c["assunto_id"])
        except Erro: s.avisa_uma_vez(it["id"], "item_com_problema", "nao_comeca"); return False
        return True
    def entregue_do_bloco(s, fid):
        en = {}
        for p in s.q("SELECT * FROM processo_aplicado WHERE bloco_aplicado_id=? AND estado='concluido' ORDER BY concluido_em,id", fid): en.update({k: v for k, v in s.entregou(p).items() if v is not None})
        return en
    def bloco_terminou(s, fid):
        """O bloco ao terminar: o item fica concluído com o que o bloco entregou, os fatos (as marcas) são gravados, os itens novos entram
        e a função que reage roda de novo. Repetir não faz nada."""
        F = s.um("SELECT * FROM bloco_aplicado WHERE id=?", fid); it = s.um("SELECT * FROM mh_item WHERE id=?", F["item_id"]) if F["item_id"] else None
        if not it or it["situacao"] != "em_andamento": return
        cid = it["centralizador_id"]; c = s.um("SELECT * FROM mh_centralizador WHERE id=?", cid)
        if F["estado"] == "dispensado": s.lote(s.muda("mh_item", it, situacao="dispensado", motivo_dispensa="o bloco foi dispensado: " + (F["motivo_dispensa"] or ""))); s.mexeu(cid); return
        r = s.bloco_atual(it["bloco_id"])[2]; g = r.get("ao_terminar_grava", {}); en = s.entregue_do_bloco(fid); ped = {"tabela": it["pedido_entidade"], "id": it["pedido_id"]} if it["pedido_id"] else None
        l = s.muda("mh_item", it, situacao="concluido", entregue=J(en), concluido_em=s.agora()); incompleta = False
        for m in g.get("fatos", []): l += s.grava_marca(cid, None, m, en, it["id"], it["periodo"])
        pai = s.um("SELECT * FROM mh_item WHERE id=?", it["item_pai_id"]) if it["devolve"] else None
        if pai and g.get("itens"): pai = None  # pediu itens: devolve só quando eles também terminarem (o centralizador confere)
        if pai: l += s.grava_marca(pai["centralizador_id"], pai["id"], it["devolve"], en, it["id"])
        def val(v, cada=None):
            m = REF.fullmatch(v) if isinstance(v, str) else None
            if not m: return v
            if m[1] == "cada": return cada
            a = m[1].split("."); return (cada or {}).get(a[1]) if a[0] == "cada" and isinstance(cada, dict) else en.get(a[1]) if a[0] == "de" else None
        for j, x in enumerate(g.get("itens", [])):
            lista = en.get(x["para_cada"]) if x.get("para_cada") else [None]
            if lista is None: incompleta = True; continue
            for i, cada in enumerate(lista, 1):
                w = s.ins_item(cid, x["bloco"], chave=f"{it['id']}.{j}.{i}", pedido=ped, periodo=it["periodo"], origem="bloco", item_pai_id=it["id"], recebe=J({k: val(v, cada) for k, v in x.get("passa", {}).items()}), prazo_final=val(x["prazo_final"], cada) if x.get("prazo_final") else None,
                               prioridade=val(x["prioridade"], cada) if x.get("prioridade") else None)
                l += w
        s.lote(l + s.avisa("item_concluido", "mh_item", it["id"]))
        if incompleta: s.avisa_uma_vez(it["id"], "item_com_problema", "entrega_incompleta")
        s.mexeu(cid)
        if pai and pai["centralizador_id"] != cid: s.mexeu(pai["centralizador_id"])
    # ---------- gestão de prazo
    def tempo(s, bid):
        """Dias úteis que um bloco leva: o palpite do desenho até haver histórico; depois, a mediana das últimas execuções reais."""
        r = s.bloco_atual(bid)[2]; n = s.cfg("centralizador", "execucoes_para_estimar", 10)
        xs = sorted(s.uteis_entre(x["iniciado_em"], x["concluido_em"]) for x in s.q("SELECT iniciado_em,concluido_em FROM mh_item WHERE bloco_id=? AND situacao='concluido' ORDER BY concluido_em DESC LIMIT ?", s.bloco_atual(bid)[0], n))
        if len(xs) >= s.cfg("centralizador", "minimo_para_estimar", 3): return xs[len(xs) // 2]
        return r.get("tempo_estimado_dias", 1)
    def provedores(s, it, its):
        """Quem precisa terminar antes do item: quem grava um fato de que ele precisa (ou o filho que prometeu o fato de quando todos terminarem) e quem devolve para ele."""
        r = s.bloco_atual(it["bloco_id"])[2]; quer = {x for m in r.get("precisa_de", []) for x in Nucleo.opcoes(m)}; out = []
        for y in its:
            if y["id"] == it["id"]: continue
            gy = s.bloco_atual(y["bloco_id"])[2].get("ao_terminar_grava", {})
            if quer & set(gy.get("fatos", [])) and Nucleo.serve(y, it) or (y["item_pai_id"] == it["id"] and y["devolve"] in quer): out.append(y); continue
            pai = next((z for z in its if z["id"] == y["item_pai_id"]), None)
            if pai and Nucleo.serve(y, it):
                gp = s.bloco_atual(pai["bloco_id"])[2].get("ao_terminar_grava", {}).get("itens", [])
                if any(x.get("quando_todos_terminarem") in quer and y["chave"].startswith(f"{pai['id']}.{j}.") for j, x in enumerate(gp)): out.append(y)
        return out
    def prazos(s, cid, vistos=None):
        """De trás para a frente: quem grava um fato de que um item precisa tem de terminar antes do prazo dele menos o tempo dele."""
        vistos = vistos or set()
        if cid in vistos: return
        vistos.add(cid); its = s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND situacao NOT IN ('concluido','dispensado') AND excluido_em IS NULL ORDER BY id", cid)
        calc = {x["id"]: dt.date.fromisoformat(x["prazo_final"]) if x["prazo_final"] else None for x in its}; alvo = {}
        mn = lambda *v: min(filter(None, v))
        def tf(x, j=None):  # o tempo dos itens que o item ainda vai pedir, quando o que ele promete depende deles
            if x["situacao"] in ("concluido", "dispensado"): return 0
            es = s.bloco_atual(x["bloco_id"])[2].get("ao_terminar_grava", {}).get("itens", []); return max([s.tempo(e["bloco"]) for k, e in enumerate(es) if j is None or k == j] or [0])
        pedidos = its + [x for x in s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND situacao='concluido' AND devolve IS NOT NULL", cid) if not s.terminou_tudo(x)]
        for x in pedidos:  # o pedido de outro assunto herda o prazo do item que o pediu; termina antes o bastante para os itens que ainda vai pedir
            pai = s.um("SELECT * FROM mh_item WHERE id=?", x["item_pai_id"]) if x["item_pai_id"] and x["devolve"] else None
            if pai and pai["centralizador_id"] != cid and (pai["prazo_calculado"] or pai["prazo_final"]):
                lim = s.somar_uteis(pai["prazo_calculado"] or pai["prazo_final"], -s.tempo(pai["bloco_id"])); alvo[x["id"]] = lim
                if x["id"] in calc: calc[x["id"]] = mn(calc[x["id"]], s.somar_uteis(lim, -tf(x)))
                for y in its:  # os itens que ele pediu herdam o prazo inteiro
                    if y["item_pai_id"] == x["id"]: calc[y["id"]] = mn(calc[y["id"]], lim)
        for _ in range(len(its) + 1):
            mudou = False
            for x in its:
                if calc[x["id"]] is None: continue
                lim = s.somar_uteis(calc[x["id"]], -s.tempo(x["bloco_id"]))
                for y in s.provedores(x, its):
                    if calc[y["id"]] is None or lim < calc[y["id"]]: calc[y["id"]] = lim; mudou = True
                quer = {o for m in s.bloco_atual(x["bloco_id"])[2].get("precisa_de", []) for o in Nucleo.opcoes(m)}
                for z in its:  # quem promete um fato de quando todos terminarem e ainda não pediu os itens: termina antes do tempo deles
                    for j, e in enumerate(s.bloco_atual(z["bloco_id"])[2].get("ao_terminar_grava", {}).get("itens", [])):
                        if z["id"] != x["id"] and e.get("quando_todos_terminarem") in quer and Nucleo.serve(z, x):
                            v = s.somar_uteis(lim, -tf(z, j))
                            if calc[z["id"]] is None or v < calc[z["id"]]: calc[z["id"]] = v; mudou = True
                if x["devolve"] and x["item_pai_id"] and x["id"] in alvo:  # o pedido de outro assunto só termina com o que ele pediu: os filhos herdam o prazo inteiro
                    for y in its:
                        if y["item_pai_id"] == x["id"] and (calc[y["id"]] is None or alvo[x["id"]] < calc[y["id"]]): calc[y["id"]] = alvo[x["id"]]; mudou = True
                pai = next((z for z in its if z["id"] == x["item_pai_id"] and z["centralizador_id"] == cid), None)
                if pai and (calc[pai["id"]] is None or lim < calc[pai["id"]]): calc[pai["id"]] = lim; mudou = True  # quem pediu o item termina antes de ele começar
            if not mudou: break
        l = []
        for x in its:
            v = str(calc[x["id"]]) if calc[x["id"]] else None
            if v != x["prazo_calculado"]: l += s.muda("mh_item", x, prazo_calculado=v)
        if l: s.lote(l)
        for f in s.q("SELECT DISTINCT f.centralizador_id c FROM mh_item f JOIN mh_item p ON p.id=f.item_pai_id WHERE p.centralizador_id=? AND f.centralizador_id<>? AND f.situacao NOT IN ('concluido','dispensado')", cid, cid): s.prazos(f["c"], vistos)
    def folga(s, iid):
        """Dias úteis que sobram: até o prazo, menos o que falta do bloco. Negativa = vai estourar pelo ritmo atual."""
        x = s.um("SELECT * FROM mh_item WHERE id=?", iid); prazo = x["prazo_calculado"] or x["prazo_final"]
        if not prazo or x["situacao"] in ("concluido", "dispensado"): return None
        resta = max(0, s.tempo(x["bloco_id"]) - (s.uteis_entre(x["iniciado_em"], s.hoje) if x["iniciado_em"] else 0)); return s.uteis_entre(s.hoje, prazo) - resta
    # ---------- conferência: só avisa, com o problema, o assunto e o que fazer
    def avisa_uma_vez(s, iid, tipo, problema=None):
        """Um aviso por item, problema e dia."""
        for e in s.q("SELECT dados FROM evento_sistema WHERE entidade='mh_item' AND entidade_id=? AND tipo=? AND criado_em>=?", iid, tipo, f"{s.hoje}T00:00:00.000Z"):
            if (L(e["dados"]) or {}).get("problema") == problema: return
        s.lote(s.avisa(tipo, "mh_item", iid, {"problema": problema} if problema else {"folga": s.folga(iid)}))
    def conferir_centralizador(s, cid):
        its = s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND excluido_em IS NULL ORDER BY id", cid); abertos = [x for x in its if x["situacao"] not in ("concluido", "dispensado")]; mc = s.marcas(cid); achou = []
        for x in abertos:
            if x["situacao"] == "aguardando":
                for m in s.falta(x, s.bloco_atual(x["bloco_id"])[2], mc):
                    vem = any(set(Nucleo.opcoes(m)) & Nucleo.fatos_de(s.bloco_atual(y["bloco_id"])[2]) and Nucleo.serve(y, x) for y in abertos if y["id"] != x["id"]) or any(s.um("SELECT 1 FROM mh_item WHERE item_pai_id=? AND devolve=? AND situacao NOT IN ('concluido','dispensado')", x["id"], o) for o in Nucleo.opcoes(m)) \
                        or any(set(Nucleo.opcoes(m)) & Nucleo.fatos_de(s.bloco_atual(y["bloco_id"])[2]) and Nucleo.serve(y, x) and not s.terminou_tudo(y) for y in its if y["situacao"] == "concluido")
                    if not vem: achou.append((x["id"], "espera_o_que_nao_vem"))
            if x["situacao"] == "em_andamento" and s.um("SELECT 1 FROM bloco_aplicado WHERE id=? AND parado_desde IS NOT NULL", x["bloco_aplicado_id"]): achou.append((x["id"], "parado"))
            f = s.folga(x["id"])
            if f is not None and f < 0: s.avisa_uma_vez(x["id"], "item_prazo_em_risco")
        for iid, pr in dict.fromkeys(achou): s.avisa_uma_vez(iid, "item_com_problema", pr)
        return achou
    def fechamento(s, cid):
        """Quando todos os itens terminam: cada um pronto ou dispensado com motivo, e as entregas e os fatos prometidos existem."""
        c = s.um("SELECT * FROM mh_centralizador WHERE id=?", cid); its = s.q("SELECT * FROM mh_item WHERE centralizador_id=? AND excluido_em IS NULL", cid)
        if c["fechado_em"] or not its or any(x["situacao"] not in ("concluido", "dispensado") for x in its): return None
        mc = s.marcas(cid); ruins = [x["id"] for x in its if x["situacao"] == "concluido" and (not L(x["entregue"]) or any((None, x["periodo"], m) not in mc for m in s.bloco_atual(x["bloco_id"])[2].get("ao_terminar_grava", {}).get("fatos", [])))]
        for iid in ruins: s.avisa_uma_vez(iid, "item_com_problema", "entrega_incompleta")
        if ruins: return False
        s.lote(s.muda("mh_centralizador", c, fechado_em=s.agora()) + s.avisa("assunto_fechado", "mh_centralizador", cid, {"itens": len(its)})); return True
    # ---------- receitas e a conferência das regras ao configurar
    def receita(s, nome, blocos):
        """Grava as linhas da receita (serviço -> blocos) e confere as regras de novo."""
        tem = {r["bloco_id"]: r for r in s.q("SELECT * FROM mh_receita WHERE receita=? AND excluido_em IS NULL", nome)}; l = []
        def linha(b):  # "bloco" = uma vez; ("bloco", "por_periodo"); ou {"bloco", "por_periodo", "prazo"}
            if isinstance(b, str): return b, 0, None
            if isinstance(b, dict): return b["bloco"], int(bool(b.get("por_periodo"))), J(b["prazo"]) if b.get("prazo") else None
            return b[0], int(b[1] == "por_periodo"), None
        quer = {s.bloco_atual(x[0])[0]: x[1:] for x in map(linha, blocos)}
        for bid, (pp, pz) in quer.items():
            if bid not in tem: l += s.ins("mh_receita", "voce", receita=nome, bloco_id=bid, por_periodo=pp, prazo=pz)
            elif (tem[bid]["por_periodo"], tem[bid]["ativa"], tem[bid]["prazo"]) != (pp, 1, pz): l += s.muda("mh_receita", tem[bid], "voce", por_periodo=pp, ativa=1, prazo=pz)
        for bid, r in tem.items():
            if bid not in quer and r["ativa"]: l += s.muda("mh_receita", r, "voce", ativa=0)
        if l: s.lote(l)
        return s.conferir_regras()
    def conferir_regras(s, limite_combinacoes=8):
        """Ao salvar um bloco ou uma receita: dependência impossível, espera circular e a simulação das combinações de serviços.
        Só avisa: nada é barrado nem corrigido."""
        bl = {r["nome"]: L(r["definicao"]).get("regras") for r in s.q("SELECT f.nome,v.definicao FROM bloco f JOIN versao_bloco v ON v.bloco_id=f.id AND v.numero=f.versao_atual WHERE f.situacao='ativo' AND f.excluido_em IS NULL")}
        bl = {k: v for k, v in bl.items() if v is not None}; av = []
        grava = lambda b: Nucleo.fatos_de(bl.get(b, {})); chega = lambda b: set(bl.get(b, {}).get("chega_de_outro_assunto", []))
        quem = {m: sorted(b for b in bl if m in grava(b)) for b in bl for m in grava(b)}; esperado = lambda b: bool(bl.get(b, {}).get("os_outros_esperam"))
        quer = lambda b: {x for m in bl.get(b, {}).get("precisa_de", []) for x in Nucleo.opcoes(m)}
        for b, r in sorted(bl.items()):
            for m in r.get("precisa_de", []):
                if not any(x in quem or x in chega(b) for x in Nucleo.opcoes(m)): av.append(f"o bloco {b} espera o fato {' ou '.join(Nucleo.opcoes(m))}, que nenhum bloco grava")
            for x in r.get("ao_terminar_grava", {}).get("itens", []):
                if x["bloco"] not in bl and not s.um("SELECT 1 FROM bloco WHERE nome=?", x["bloco"]): av.append(f"o bloco {b} grava itens de {x['bloco']}, que não existe")
        def ciclo(b, cam):
            if b in cam: av.append("espera circular: " + " > ".join(cam[cam.index(b):] + [b])); return
            for m in bl.get(b, {}).get("precisa_de", []):
                for x in Nucleo.opcoes(m):  # com alternativa, basta um caminho; menos o de um bloco que os outros esperam (2.3)
                    for y in quem.get(x, []):
                        if not isinstance(m, list) or esperado(y): ciclo(y, cam + [b])
        for b in sorted(bl): ciclo(b, [])
        rec = {}
        for r in s.q("SELECT r.receita,b.nome FROM mh_receita r JOIN bloco b ON b.id=r.bloco_id WHERE r.ativa=1 AND r.excluido_em IS NULL ORDER BY r.receita,r.id"): rec.setdefault(r["receita"], []).append(r["nome"])
        nomes = sorted(rec); import itertools
        combos = [c for k in range(1, len(nomes) + 1) for c in itertools.combinations(nomes, k)] if len(nomes) <= limite_combinacoes else [(x,) for x in nomes] + list(itertools.combinations(nomes, 2)) + [tuple(nomes)]
        for c in combos:
            pend = {b for r in c for b in rec[r]}; feitos, tem = set(), set(); andou = True
            while andou:
                andou = False
                for b in sorted(pend - feitos):
                    if all(any(x in tem or x in chega(b) for x in Nucleo.opcoes(m)) for m in bl.get(b, {}).get("precisa_de", [])) and not any(y != b and y not in feitos and esperado(y) and quer(b) & grava(y) for y in pend):
                        feitos.add(b); tem |= grava(b); pend |= {x["bloco"] for x in bl.get(b, {}).get("ao_terminar_grava", {}).get("itens", [])}; andou = True
            for b in sorted(pend - feitos):
                falta = [" ou ".join(Nucleo.opcoes(m)) for m in bl.get(b, {}).get("precisa_de", []) if not any(x in tem or x in chega(b) for x in Nucleo.opcoes(m))]
                falta += [f"o bloco {y}, que ele espera" for y in sorted(pend - feitos) if y != b and esperado(y) and quer(b) & grava(y)]
                av.append(f"com {' + '.join(c)}, o bloco {b} nunca começa: falta " + ", ".join(falta))
        return list(dict.fromkeys(av))
