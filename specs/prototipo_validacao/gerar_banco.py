"""Gera o banco de teste (SQLite, o mesmo motor do D1) a partir do MODELO LÓGICO.

Desde a etapa 2, o esquema não é mais aproximado: é o esquema de teste gerado por
modelo_logico/gerar_modelo_logico.py (modelo_logico/esquema_sqlite.sql). O banco de teste continua
descartável: o modelo físico (Drizzle, migrações do D1) é a etapa 3.

Uso: python3 gerar_banco.py  ->  escreve schema.sql
"""
import os
import re
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
LOGICO = os.path.join(AQUI, "..", "modelo_logico")


def gerar():
    subprocess.run([sys.executable, os.path.join(LOGICO, "gerar_modelo_logico.py")], check=True, stdout=subprocess.DEVNULL)
    sql = open(os.path.join(LOGICO, "esquema_sqlite.sql"), encoding="utf-8").read()
    return sql, re.findall(r"^CREATE TABLE (\w+)", sql, re.M)


if __name__ == "__main__":
    sql, nomes = gerar()
    open(os.path.join(AQUI, "schema.sql"), "w", encoding="utf-8").write(sql)
    print(f"{len(nomes)} tabelas, geradas do modelo lógico")
