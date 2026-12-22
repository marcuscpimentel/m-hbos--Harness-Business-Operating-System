#!/usr/bin/env python3
"""O porteiro no Claude Code: um hook PreToolUse que confere cada chamada antes de ela acontecer.

O programa do computador escreve o arquivo com o que a etapa atual liberou. Sem arquivo, com arquivo velho ou com
qualquer erro, a resposta é não. Uso: MHBOS_ETAPA=/caminho/etapa.json python3 porteiro.py < pedido.json
"""
import json, os, sys, time
def nao(por): print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny", "permissionDecisionReason": "porteiro: " + por}}, ensure_ascii=False)); sys.exit(0)
def main():
    p = json.load(sys.stdin); nome = p["tool_name"]; dados = p.get("tool_input") or {}
    e = json.load(open(os.environ["MHBOS_ETAPA"], encoding="utf-8"))
    if e["vale_ate"] < time.time(): nao("a etapa não está mais reservada")
    if nome.startswith("mcp__"):
        _, serv, acao = nome.split("__", 2)
        if serv == e["sistema"]: sys.exit(0)  # as ferramentas do próprio mHBOS têm as suas regras no servidor
        a = e["acoes"].get(serv, {}).get(acao)
        if a is None: nao(f"{serv}.{acao} não foi liberada nesta etapa")
        if a == "sensivel" and f"{serv}.{acao}" not in e.get("autorizadas", []): nao(f"{serv}.{acao} espera a autorização do usuário")
        sys.exit(0)
    if nome in ("Read", "Glob", "Grep"):
        alvo = os.path.realpath(dados.get("file_path") or dados.get("path") or e["pasta"]); base = os.path.realpath(e["pasta"])
        if alvo != base and not alvo.startswith(base + os.sep): nao("só pode ler a pasta desta etapa")
        sys.exit(0)
    nao(f"{nome} não é usada pelo sistema")
if __name__ == "__main__":
    try: main()
    except SystemExit: raise
    except BaseException as x: nao(f"não consegui conferir ({type(x).__name__})")
