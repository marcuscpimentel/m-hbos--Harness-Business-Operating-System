"""As funções básicas da primeira entrega e o testador de consultas. Nenhuma conhece o negócio: tudo vem por parâmetro."""
import datetime as d, re, sqlite3, unicodedata
class Recusa(Exception): pass
def limpo(x): return re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFD", str(x or "").lower()).encode("ascii", "ignore").decode()).strip()
def calcular_datas(data, dias, uteis=False, feriados=()):
    x = d.date.fromisoformat(data); p = 1 if dias >= 0 else -1; fer = set(feriados)
    if not uteis: return str(x + d.timedelta(days=dias))
    n = abs(dias)
    while n: x += d.timedelta(days=p); n -= x.weekday() < 5 and str(x) not in fer
    return str(x)
def calcular_valores(itens, conta, campo=None):
    v = [i[campo] for i in itens] if campo else list(itens)
    if any(not isinstance(x, int) for x in v): raise Recusa("dinheiro é em centavos inteiros")
    return {"soma": sum(v), "maior": max(v, default=0), "menor": min(v, default=0), "quantos": len(v)}[conta]
def dividir_valor(total, partes):
    b, r = divmod(total, partes); return [b + (i < r) for i in range(partes)]
def comparar_listas(previsto, realizado, por, quantidade=None):
    """O que faltou, o que sobrou e o que bateu. Serve para previsto e entregue, pedido e recebido."""
    s = lambda l: {k: sum((x.get(quantidade, 1) if quantidade else 1) for x in l if x[por] == k) for k in {x[por] for x in l}}
    a, b = s(previsto), s(realizado); return [{"item": k, "previsto": a.get(k, 0), "realizado": b.get(k, 0), "diferenca": b.get(k, 0) - a.get(k, 0)} for k in sorted(a.keys() | b.keys())]
def agrupar_e_somar(itens, por, campo=None):
    o = {}
    for x in itens: o[x.get(por)] = o.get(x.get(por), 0) + (x[campo] if campo else 1)
    return [{"grupo": k, "total": v} for k, v in sorted(o.items(), key=lambda z: (-z[1], str(z[0])))]
def achar_repetidos(novos, conhecidos, por):
    """Tira de uma lista quem já existe. Compara sem acento, sem maiúscula e sem símbolo."""
    c = {limpo(x[k]) for x in conhecidos for k in por if x.get(k)}; vis = set(); ok, rep = [], []
    for x in novos:
        ch = {limpo(x[k]) for k in por if x.get(k)}; (rep if ch & (c | vis) else ok).append(x); vis |= ch
    return {"novos": ok, "repetidos": rep}
def o_que_falta(registro, campos): return [c for c in campos if registro.get(c) in (None, "", [], {})]
def preencher_modelo(modelo, dados):
    f = sorted({c for c in re.findall(r"\{(\w+)\}", modelo) if dados.get(c) in (None, "")})
    if f: raise Recusa("falta preencher " + ", ".join(f))
    return re.sub(r"\{(\w+)\}", lambda m: str(dados[m[1]]), modelo)
def conferir_texto(texto, maximo=None, minimo=None, proibidas=(), obrigatorias=()):
    p = []; pal = f" {limpo(texto)} "
    if maximo and len(texto) > maximo: p.append(f"tem {len(texto)} caracteres; o máximo é {maximo}")
    if minimo and len(texto) < minimo: p.append(f"tem {len(texto)} caracteres; o mínimo é {minimo}")
    p += [f"usa \"{w}\"" for w in proibidas if f" {limpo(w)} " in pal] + [f"falta \"{w}\"" for w in obrigatorias if f" {limpo(w)} " not in pal]; return p
def conferir_imagem(caminho, largura=None, altura=None, formatos=None, max_bytes=None):
    import os; from PIL import Image
    with Image.open(caminho) as i: w, h, f = i.width, i.height, i.format
    p = []
    if largura and altura and (w, h) != (largura, altura): p.append(f"tem {w} x {h}; o certo é {largura} x {altura}")
    if formatos and f not in formatos: p.append(f"está em {f}")
    if max_bytes and os.path.getsize(caminho) > max_bytes: p.append("está pesada demais")
    return p
def contraste(a, b):
    """Dá para ler? Conta de contraste entre a cor do texto e a do fundo (a mesma dos padrões de acessibilidade)."""
    def l(h): r = [int(h.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]; r = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in r]; return .2126 * r[0] + .7152 * r[1] + .0722 * r[2]
    x, y = sorted((l(a), l(b)), reverse=True); return round((x + .05) / (y + .05), 2)
def importar_planilha(texto, colunas, obrigatorias=()):
    import csv, io
    ls = list(csv.DictReader(io.StringIO(texto), delimiter=";" if texto.split("\n")[0].count(";") > texto.split("\n")[0].count(",") else ",")); ok, erro = [], []
    for n, l in enumerate(ls, 2):
        r = {para: (l.get(de) or "").strip() for de, para in colunas.items()}; f = o_que_falta(r, obrigatorias); (erro if f else ok).append({"linha": n, "falta": f} if f else r)
    return {"certas": ok, "com_erro": erro}
def distribuir_no_calendario(itens, dias, por=None, um_por_dia=True):
    """Espalha itens pelos dias, sem dois no mesmo dia e sem repetir o mesmo tipo em seguida, quando dá."""
    if um_por_dia and len(itens) > len(dias): raise Recusa(f"são {len(itens)} itens para {len(dias)} dias")
    f = {}
    for x in itens: f.setdefault(x.get(por) if por else 0, []).append(x)
    o, ult = [], object()
    while any(f.values()):
        k = max((k for k in f if f[k] and k != ult), key=lambda k: len(f[k]), default=None); k = next(q for q in f if f[q]) if k is None else k; o.append(f[k].pop(0)); ult = k
    pa = len(dias) / max(len(o), 1); return [dict(x, dia=dias[int(i * pa)]) for i, x in enumerate(o)]
# ---------- o testador de consultas (P-12): nenhuma consulta entra em uso sem passar aqui
def testar_consulta(banco, sql, parametros, tabelas, sigilosos=(), dono=None, teto=100):
    """banco: função que devolve uma conexão com uma cópia dos dados. dono: (parâmetro, [(tabela, condição que diz quem é de outro)])."""
    p = []; c = banco(); lidas, proib = set(), []
    def guarda(ac, a, b, *_):
        if ac in (sqlite3.SQLITE_SELECT, sqlite3.SQLITE_FUNCTION, getattr(sqlite3, "SQLITE_RECURSIVE", 33)): return sqlite3.SQLITE_OK
        if ac == sqlite3.SQLITE_READ:
            lidas.add(a)
            if (a, b) in set(sigilosos): proib.append(f"{a}.{b}"); return sqlite3.SQLITE_DENY
            return sqlite3.SQLITE_OK
        proib.append("tenta mudar dados"); return sqlite3.SQLITE_DENY
    usados = set(re.findall(r":(\w+)", sql))
    if usados != set(parametros): p.append("os parâmetros não batem com os declarados")
    if not re.search(r"\blimit\b\s+(:?\w+)\s*$", sql.strip().rstrip(";"), re.I): p.append("não tem limite")
    c.set_authorizer(guarda)
    try: r = c.execute(sql, {k: v for k, v in parametros.items() if k in usados}).fetchmany(teto + 1)
    except sqlite3.Error as x: c.set_authorizer(None); return p + (sorted({f"mostra dado sigiloso: {z}" if "." in z else z for z in proib}) or [str(x)])
    c.set_authorizer(None)
    if lidas - set(tabelas): p.append("lê tabela não declarada: " + ", ".join(sorted(lidas - set(tabelas))))
    if len(r) > teto: p.append(f"traz mais de {teto} linhas")
    if dono: # mexe nos dados dos outros: se a resposta muda, a consulta mistura
        k = banco()
        for t, cond in dono[1]:
            cols = [x[1] for x in k.execute(f"PRAGMA table_info({t})") if x[2] == "TEXT" and x[1] not in ("id", "excluido_em") and not x[1].endswith("_id")]
            for z in cols:
                try: k.execute(f"UPDATE {t} SET {z}='ZZ' WHERE {cond}", {dono[0]: parametros.get(dono[0])})
                except sqlite3.IntegrityError: pass
        if k.execute(sql, {a: b for a, b in parametros.items() if a in usados}).fetchmany(teto + 1) != r: p.append("mistura dados de outros")
    return p
