"""Roda os cenários no motor de prova e grava cada passo: o pedido, a resposta e uma cópia do banco.
Uso: python3 gravar.py <pasta specs> <pasta de saída>. Quem chama é o gerar.ts."""
import copy, json, os, sqlite3, sys

ESPECIFICACOES, SAIDA = sys.argv[1], sys.argv[2]
sys.dont_write_bytecode = True
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(ESPECIFICACOES, "motor"), os.path.join(ESPECIFICACOES, "formatos")]
from nucleo import Conflito, Erro, Nucleo
from cenarios import CENARIOS

# O que vale como pedido de fora. O resto o motor faz sozinho, por dentro de um destes.
PEDIDOS = ("publicar", "aplicar_processo", "aplicar_bloco", "assumir", "entregar", "falhar", "decidir", "relogio", "dispensar", "dispensar_bloco", "ajustar_bloco")


class Gravado(Nucleo):
    """O mesmo motor, com um gravador ligado. Não muda regra nenhuma."""

    def __init__(s, pasta):
        super().__init__()
        s.pasta, s.passos, s.dentro = pasta, [], False
        s.copiar(0)

    def copiar(s, n):
        d = sqlite3.connect(os.path.join(s.pasta, f"{n:04d}.db"))
        s.c.backup(d)
        d.close()


def ligar(nome):
    original = getattr(Nucleo, nome)

    def gravado(s, *a, **k):
        if s.dentro:
            return original(s, *a, **k)
        s.dentro, passo = True, {"dia": str(s.hoje), "pedido": nome, "com": json.loads(json.dumps([list(a), k], ensure_ascii=False))}
        try:
            r = original(s, *a, **k)
            # De quem assume, o banco já mostra a etapa: aqui fica o que foi escolhido. O resto vai inteiro.
            passo["resposta"] = {"id": r["id"], "usa": r["usa"], "execucao": r["execucao"]} if isinstance(r, dict) else json.loads(json.dumps(r, ensure_ascii=False))
            return r
        except (Erro, Conflito) as x:
            passo["erro"] = str(x)
            raise
        finally:
            s.dentro = False
            s.passos.append(passo)
            s.copiar(len(s.passos))

    setattr(Gravado, nome, gravado)


for p in PEDIDOS:
    ligar(p)
for nome, (titulo, fazer) in CENARIOS.items():
    pasta = os.path.join(SAIDA, nome)
    os.makedirs(pasta)
    n = Gravado(pasta)
    fazer(n)
    with open(os.path.join(pasta, "passos.json"), "w", encoding="utf-8") as f:
        json.dump({"titulo": titulo, "passos": n.passos}, f, ensure_ascii=False)
