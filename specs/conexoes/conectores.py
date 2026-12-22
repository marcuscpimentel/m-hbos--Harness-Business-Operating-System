"""Os contratos curtos dos conectores e o programa do computador. Os serviços aqui são de mentira, para a prova."""
import hashlib, json, os, re, shutil, time
class Falha(Exception): pass
md5 = lambda b: hashlib.md5(b).hexdigest()
class Arquivos:
    """Contrato: listar(pasta), baixar(id), marca(id), enviar(pasta, nome, bytes, chave). Enviar com a mesma chave não duplica."""
class DiscoA(Arquivos): # guarda por id, com a chave na ficha do arquivo
    def __init__(s): s.a = {}; s.cai = 0; s.some = 0
    def listar(s, pasta): return [dict(id=i, nome=x["nome"], marca=md5(x["b"]), tamanho=len(x["b"])) for i, x in s.a.items() if x["pasta"] == pasta]
    def baixar(s, i): return s.a[i]["b"]
    def marca(s, i): return md5(s.a[i]["b"]) if i in s.a else None
    def enviar(s, pasta, nome, b, chave):
        if s.cai: s.cai -= 1; raise Falha("sem internet")
        ja = next((i for i, x in s.a.items() if x["chave"] == chave), None)
        if ja is None: ja = f"id{len(s.a) + 1}"; s.a[ja] = dict(pasta=pasta, nome=nome, b=b, chave=chave)
        if s.some: s.some -= 1; raise Falha("enviou, mas a resposta não voltou")
        return ja
class DiscoB(Arquivos): # outro serviço, organizado por caminho, como os de objetos
    def __init__(s): s.o = {}; s.cai = 0; s.some = 0
    def listar(s, pasta): return [dict(id=k, nome=k.rsplit("/", 1)[1], marca=md5(v), tamanho=len(v)) for k, v in s.o.items() if k.startswith(pasta + "/")]
    def baixar(s, i): return s.o[i]
    def marca(s, i): return md5(s.o[i]) if i in s.o else None
    def enviar(s, pasta, nome, b, chave):
        if s.cai: s.cai -= 1; raise Falha("sem internet")
        k = f"{pasta}/{md5(chave.encode())[:8]}/{nome}"; s.o[k] = b
        if s.some: s.some -= 1; raise Falha("enviou, mas a resposta não voltou")
        return k
class Rag:
    """Contrato: guardar(documento, texto, assunto), remover(documento), buscar(pergunta, assunto, quantos) com a origem de cada trecho."""
class SemRag(Rag):
    def buscar(s, *a, **k): return []
class RagSimples(Rag): # só para provar o encaixe: conta palavras em comum
    def __init__(s): s.d = {}
    def guardar(s, doc, texto, assunto): s.d[doc] = (texto, assunto)
    def remover(s, doc): s.d.pop(doc, None)
    def buscar(s, pergunta, assunto, quantos=3):
        q = set(re.findall(r"\w{4,}", pergunta.lower())); r = [(len(q & set(re.findall(r"\w{4,}", t.lower()))), d, t) for d, (t, a) in s.d.items() if a == assunto]
        return [dict(trecho=t[:300], origem=d) for n, d, t in sorted(r, reverse=True)[:quantos] if n]
class Programa:
    """O programa do computador: baixa só os arquivos da etapa, diz ao porteiro o que vale, envia a versão nova e apaga a cópia."""
    def __init__(s, raiz, disco, sistema="mhbos"): s.raiz, s.d, s.sis = raiz, disco, sistema
    def pasta(s, etapa): return os.path.join(s.raiz, re.sub(r"[^\w-]", "_", etapa))
    def abrir(s, etapa, arquivos, acoes, minutos=15, teto=50_000_000):
        p = s.pasta(etapa); shutil.rmtree(p, ignore_errors=True); os.makedirs(os.path.join(p, "entrada")); os.makedirs(os.path.join(p, "saida")); o = []
        for i, a in enumerate(arquivos, 1):
            if a.get("tamanho", 0) > teto: raise Falha(f"{a['nome']} é grande demais")
            b = s.d.baixar(a["id"])
            if a.get("marca") and md5(b) != a["marca"]: raise Falha(f"{a['nome']} mudou desde que foi escolhido")
            n = f"{i:02d}_" + (re.sub(r"[^\w. -]", "_", os.path.basename(a["nome"].replace("\\", "/"))).lstrip(".") or "arquivo"); c = os.path.join(p, "entrada", n); open(c, "wb").write(b); o.append(c)
        json.dump(dict(etapa=etapa, sistema=s.sis, pasta=p, acoes=acoes, vale_ate=time.time() + minutos * 60), open(s.regras(etapa), "w")); return o
    def regras(s, etapa): return s.pasta(etapa) + ".json"
    def fechar(s, etapa, destino, rodada=1, tentar=3):
        """Envia tudo o que está em saida. Só devolve quando cada arquivo chegou e a marca confere. Aí apaga a cópia."""
        p = os.path.join(s.pasta(etapa), "saida"); o = []
        for n in sorted(os.listdir(p)):
            b = open(os.path.join(p, n), "rb").read()
            if not b: raise Falha(f"{n} está vazio")
            for t in range(tentar):
                try: i = s.d.enviar(destino, n, b, f"{etapa}:{rodada}:{n}:{md5(b)}"); break
                except Falha as x: erro = x
            else: raise erro
            if s.d.marca(i) != md5(b): raise Falha(f"{n} chegou diferente")
            o.append(dict(id=i, nome=n, marca=md5(b), tamanho=len(b)))
        s.limpar(etapa); return o
    def limpar(s, etapa): shutil.rmtree(s.pasta(etapa), ignore_errors=True); os.path.exists(s.regras(etapa)) and os.remove(s.regras(etapa))
def config_codex(acoes, autorizadas=()):
    """No Codex, a lista do que a etapa liberou vai na configuração da conversa. O que não está nela nem aparece para o agente."""
    o = []
    for serv, xs in sorted(acoes.items()):
        ok = sorted(a for a, ef in xs.items() if ef != "sensivel" or f"{serv}.{a}" in autorizadas); o += [f"[mcp_servers.{serv}]", f"enabled = {'true' if ok else 'false'}", "enabled_tools = " + json.dumps(ok)]
    return "\n".join(o) + "\n"
