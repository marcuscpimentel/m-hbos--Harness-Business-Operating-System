"""Gera os contratos das entidades (fase 2, etapa 1) a partir do MODELO LÓGICO.

Fonte única: modelo_logico/modelo_logico.py, a mesma do esquema do banco (modelo_fisico/gerar_drizzle.py).
Escreve:
  src/tipos.ts      os tipos lógicos (MODELO_LOGICO.md §2) e as listas fechadas com nome, como esquemas Zod;
  src/entidades.ts  um esquema Zod por tabela: o registro como o núcleo o lê (booleano já como true/false,
                    JSON já como objeto, cada coluna JSON validada pelo seu formato em src/json.ts).
Não editar os dois à mão: mude o modelo do motor e gere de novo (CONTRATOS.md, CT-01).

O pacote de contratos não depende do Drizzle nem de nenhum banco (D-036): por isso os esquemas saem do
modelo lógico, e não do esquema Drizzle.

Uso:  python3 gerar_entidades.py
"""
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "motor"))
import gerar_motor as G  # noqa: E402
from modelo_motor import ENUMS, JSONS, TIPOS  # noqa: E402

CAB = ["// Gerado por contratos/gerar_entidades.py a partir do modelo do motor (motor/modelo_motor.py).",
       "// NÃO EDITAR À MÃO: mude o modelo do motor e gere de novo (CONTRATOS.md, CT-01).", ""]

# Tipo lógico -> esquema Zod (CONTRATOS.md §2). Os comentários explicam o que o banco guarda e o que o contrato confere.
BASE = {
    "id": ('z.string().regex(/^[A-Za-z0-9_~-]{1,64}$/)', "Identificador. O núcleo gera UUIDv7 (L-02, BM-06); o contrato aceita qualquer id bem formado, sem espaços, até 64 caracteres (CT-03)"),
    "ref": ("Id", "Aponta para o id de outra tabela"),
    "texto": ("z.string().max(300)", "Texto curto, de uma linha (até 300 caracteres)"),
    "texto_longo": ("z.string()", "Texto sem limite prático; pode ter Markdown"),
    "inteiro": ("z.int()", "Número inteiro"),
    "decimal": ("z.number()", "Número com casas decimais"),
    "dinheiro": ("z.int()", "Valor em centavos (R$ 2.200,00 = 220000), L-03"),
    "percentual": ("z.int().min(0).max(100)", "Inteiro de 0 a 100"),
    "booleano": ("z.boolean()", "Sim ou não (no banco, 0 ou 1; o adaptador converte)"),
    "data": ("z.iso.date()", "Dia do calendário no fuso da empresa: AAAA-MM-DD (L-04)"),
    "data_hora": ("z.iso.datetime()", "Instante em UTC, ISO 8601 com Z: AAAA-MM-DDThh:mm:ss(.sss)Z (L-04)"),
    "periodo": (r'z.string().regex(/^\d{4}-(?:(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?|W(?:0[1-9]|[1-4]\d|5[0-3]))$/)',
                "Período: AAAA-MM (mês), AAAA-Www (semana ISO) ou AAAA-MM-DD (dia)"),
    "lista": ("z.string().min(1)", "Valor de uma lista aberta das Configurações; o núcleo confere se está na lista"),
    "url": ("z.url()", "Endereço web"),
    "hash": ("z.string().regex(/^[0-9a-f]{64}$/)", "Resumo SHA-256 em hexadecimal; o segredo nunca é guardado (L-18)"),
    "entidade": (r"z.string().regex(/^[a-z][a-z0-9_]*$/)", "Nome de uma tabela, do motor ou de um esquema instalado (CT-47)"),
}
NOME_BASE = {"id": "Id", "ref": "Ref", "texto": "Texto", "texto_longo": "TextoLongo", "inteiro": "Inteiro", "decimal": "Decimal",
             "dinheiro": "Dinheiro", "percentual": "Percentual", "booleano": "Booleano", "data": "Data", "data_hora": "DataHora",
             "periodo": "Periodo", "lista": "Lista", "url": "Url", "hash": "Hash", "entidade": "Entidade"}


def pascal(nome):
    return "".join(p[:1].upper() + p[1:] for p in nome.split("_"))


def s(t):
    return '"' + t.replace("\\", "\\\\").replace('"', '\\"') + '"'


def gerar_tipos(tabs):
    o = CAB + ['import * as z from "zod";', "",
               "// Mensagens de erro em português do Brasil, para você e para o Claude (CONTRATOS.md, CT-13).",
               "z.config(z.locales.ptBR());", "",
               "// ---------------------------------------------------------------- Tipos lógicos (MODELO_LOGICO.md §2)"]
    o.append(f"export const Id = {BASE['id'][0]}.describe({s(BASE['id'][1])});")
    o.append(f"export const NomeTabela = z.enum([{', '.join(s(n) for n in tabs)}]).describe({s('Nome de uma tabela do motor')});")
    for k, nome in NOME_BASE.items():
        if k == "id":
            continue
        o.append(f"export const {nome} = {BASE[k][0]}.describe({s(BASE[k][1])});")
    o += ["", "// ---------------------------------------------------------------- Listas fechadas com nome (MODELO_LOGICO.md §4)"]
    for k, (valores, desc) in ENUMS.items():
        o.append(f"export const {k} = z.enum([{', '.join(s(v.strip()) for v in valores.split(','))}]).describe({s(desc)});")
        o.append(f"export type {k} = z.infer<typeof {k}>;")
    faltando = set(TIPOS) - set(NOME_BASE) - {"enum", "catalogo", "json"}
    if faltando:
        raise SystemExit(f"tipo lógico sem esquema no contrato: {faltando}")
    return "\n".join(o) + "\n"


def coluna(c):
    t = c["tipo"]
    if t in ("enum", "catalogo"):
        z = c["enum_nome"] if c["enum_nome"] else f"z.enum([{', '.join(s(v) for v in c['valores'])}])"
    elif t == "json":
        z = f"Json.{c['json']}"
    else:
        z = NOME_BASE[t]
    if c["opcional"]:
        z += ".nullable()"
    return f"  {c['nome']}: {z}.describe({s(c['desc'])}),"


def gerar_entidades(tabs):
    nomes = {n: pascal(n) for n in tabs}
    usados = set(NOME_BASE.values()) | set(ENUMS) | {"NomeTabela", "Json", "TABELAS"}
    colide = [n for n in nomes.values() if n in usados]
    if colide:
        raise SystemExit(f"nome de tabela colide com um tipo do contrato: {colide}")
    o = CAB + ['import * as z from "zod";', "import {", "  " + ", ".join(sorted(set(NOME_BASE.values()) | set(ENUMS))) + ",",
               '} from "./tipos.ts";', 'import * as Json from "./json.ts";', ""]
    for n, t in tabs.items():
        o.append(f"/** {(t['conceitual'] or 'ligação')} ({t['tipo']}): {t['descricao'].replace('*/', '* /')} */")
        o.append(f"export const {nomes[n]} = z.object({{")
        o += [coluna(c) for c in t["cols"]]
        o.append(f"}}).describe({s(t['descricao'])});")
        o.append(f"export type {nomes[n]} = z.infer<typeof {nomes[n]}>;")
        o.append("")
    o.append("/** Todas as tabelas, pelo nome no banco. Serve para validar um registro qualquer (histórico, importação, entrada por JSON). */")
    o.append("export const TABELAS = {")
    o += [f"  {n}: {nomes[n]}," for n in tabs]
    o.append("} as const;")
    o += [""] + gerar_meta(tabs)
    return "\n".join(o) + "\n"


def exatamente_um(expr):
    """As colunas de uma regra "exatamente um entre…" (A-8), nos dois jeitos em que o modelo lógico a escreve."""
    m = re.fullmatch(r"\((\w+) IS NULL\) <> \((\w+) IS NULL\)", expr.strip())
    if m:
        return [m.group(1), m.group(2)]
    partes = re.findall(r"CASE WHEN (\w+) IS NULL THEN 0 ELSE 1 END", expr)
    if partes and re.search(r"END\)\s*=\s*1\s*$", expr):
        return partes
    return None


def gerar_meta(tabs):
    """O que as operações de cadastro e a tradução dos erros do banco precisam saber de cada tabela (CONTRATOS.md §7)."""
    o = ["/** O que as operações de cadastro precisam de cada tabela (CONTRATOS.md §7): o tipo, as colunas com valor padrão (opcionais ao",
         " * criar), as tabelas que ela compõe (sai junto na exclusão, L-08), para onde cada coluna aponta e as regras \"exatamente um\" (A-8). */",
         "export const META: Record<string, { tipo: string; padrao: readonly string[]; compoe: readonly string[]; refs: Readonly<Record<string, string>>;",
         "  exatamente_um: readonly (readonly [string, readonly string[]])[] }> = {"]
    for n, t in tabs.items():
        padrao = [c["nome"] for c in t["cols"] if c["padrao"] is not None and not c["padrao_tabela"]]
        compoe = [] if not t["compoe"] else ([t["compoe"]] if isinstance(t["compoe"], str) else list(t["compoe"]))
        refs = {c["nome"]: c["ref"] for c in t["cols"] if c["ref"] and not c["padrao_tabela"]}
        um = [[nome, cols] for nome, expr in t["regras"] if (cols := exatamente_um(expr))]
        o.append(f"  {n}: {{ tipo: {s(t['tipo'])}, padrao: {json.dumps(padrao)}, compoe: {json.dumps(compoe)}, refs: {json.dumps(refs)}, "
                 f"exatamente_um: {json.dumps(um, ensure_ascii=False)} }},")
    o.append("};")
    o += ["", "/** Cada regra, único e índice com nome do banco, com a frase dele (F-06): é assim que o erro do D1 vira uma mensagem clara. */",
          "export const REGRAS_DO_BANCO: Record<string, { tabela: string; regra: string; colunas?: readonly string[] }> = {"]
    for n, t in tabs.items():
        for nome_regra, expr in t["regras"]:
            o.append(f"  {G.abrev(n, nome_regra)}: {{ tabela: {s(n)}, regra: {s(nome_regra)} }},")
        for c in t["cols"]:
            for sufixo, _ in G.checks_coluna(c, "sqlite"):
                frase = {"valores": f"{c['nome']} só aceita: " + ", ".join(c["valores"] or []),
                         "booleano": f"{c['nome']} é sim ou não (0 ou 1)", "json": f"{c['nome']} precisa ser um JSON válido"}[sufixo]
                o.append(f"  {G.curto('ck_' + n + '__' + c['nome'] + '_' + sufixo)}: {{ tabela: {s(n)}, regra: {s(frase)} }},")
        if t["tipo"] == "ligacao" and t["unicos"]:
            cols = list(t["unicos"][0][0])
            o.append(f"  pk_{n}: {{ tabela: {s(n)}, regra: {s('a ligação já existe: ' + ', '.join(cols))}, colunas: {json.dumps(cols)} }},")
        for i in G.plano_indices(t):
            if i["unico"]:
                o.append(f"  {i['nome']}: {{ tabela: {s(n)}, regra: {s('não pode repetir: ' + ', '.join(i['cols']))}, colunas: {json.dumps(i['cols'])} }},")
    o.append("};")
    return o


def main():
    tabs = G.montar()
    if G.erros:
        raise SystemExit("ERROS no modelo lógico:\n  " + "\n  ".join(G.erros))
    usados = {c["json"] for t in tabs.values() for c in t["cols"] if c["tipo"] == "json"}
    sem = usados - set(JSONS)
    if sem:
        raise SystemExit(f"formato JSON sem descrição no modelo lógico: {sem}")
    os.makedirs(os.path.join(AQUI, "src"), exist_ok=True)
    open(os.path.join(AQUI, "src", "tipos.ts"), "w", encoding="utf-8").write(gerar_tipos(tabs))
    open(os.path.join(AQUI, "src", "entidades.ts"), "w", encoding="utf-8").write(gerar_entidades(tabs))
    print(f"tipos.ts e entidades.ts: {len(tabs)} tabelas, {sum(len(t['cols']) for t in tabs.values())} colunas, "
          f"{len(ENUMS)} listas com nome, {len(usados)} formatos JSON usados")


if __name__ == "__main__":
    main()
