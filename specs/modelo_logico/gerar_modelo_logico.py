"""Gera tudo o que sai do modelo lógico e confere a coerência com o modelo conceitual.

Uso:  python3 gerar_modelo_logico.py
Escreve:
  ../MODELO_LOGICO.md                 dicionário de dados e decisões (não editar à mão)
  modelo_logico.json                  o modelo inteiro, legível por máquina
  esquema_sqlite.sql                  esquema de teste (SQLite, o motor do D1), usado pelo protótipo
  esquema_postgres.sql                o mesmo modelo num Postgres: prova de que o banco é trocável (D-036)
  ../visualizacao/modelo_logico.html  página navegável
Para com erro se o modelo lógico e o conceitual não baterem.
"""
import html
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI)
sys.path.insert(0, os.path.join(RAIZ, "visualizacao"))
from modelo_logico import (CONSULTAS_CHAVE, ENUMS, JSONS, LIGACOES_SEM_TABELA, LISTAS, TABELAS, TIPOS,  # noqa: E402
                           TIPOS_TABELA)
from modelo_dados import MUITOS_PARA_MUITOS, parse  # noqa: E402

COL_RE = re.compile(r"^(?P<nome>\w+):\s*(?P<tipo>\w+)(?:\((?P<arg>[^)]*)\))?(?P<opc>\?)?"
                    r"(?:\s*=\s*(?P<padrao>[^|<]+?))?(?:\s*<-\s*(?P<de>[^|]+?))?\s*\|\s*(?P<desc>.*)$")
PALAVRAS_SQL = {"is", "not", "null", "or", "and", "in", "case", "when", "then", "else", "end", "coalesce", "between"}
erros, avisos = [], []


def coluna(s, tabela):
    m = COL_RE.match(s)
    if not m:
        raise SystemExit(f"coluna mal escrita em {tabela}: {s}")
    c = {k: (v.strip() if isinstance(v, str) else v) for k, v in m.groupdict().items()}
    c["opcional"] = bool(c.pop("opc"))
    c["de"] = [x.strip() for x in c["de"].split(",")] if c["de"] else []
    t, arg = c["tipo"], c["arg"]
    if t not in TIPOS:
        erros.append(f"{tabela}.{c['nome']}: tipo desconhecido {t}")
    c["ref"] = arg if t == "ref" else None
    c["valores"], c["enum_nome"], c["json"], c["lista"] = None, None, None, None
    if t in ("enum", "catalogo"):
        if arg in ENUMS:
            c["enum_nome"], c["valores"] = arg, [v.strip() for v in ENUMS[arg][0].split(",")]
        else:
            c["valores"] = [v.strip() for v in arg.split(",")]
    if t == "json":
        c["json"] = arg
        if arg not in JSONS:
            erros.append(f"{tabela}.{c['nome']}: esquema JSON sem descrição: {arg}")
    if t == "lista":
        c["lista"] = arg
        if arg not in LISTAS:
            erros.append(f"{tabela}.{c['nome']}: lista das Configurações desconhecida: {arg}")
    p = c["padrao"]
    if p is not None and t in ("enum", "catalogo") and p.strip("'") not in c["valores"]:
        erros.append(f"{tabela}.{c['nome']}: padrão {p} fora da lista")
    c["padrao_bruto"] = s
    return c


def montar():
    nomes = [t["nome"] for t in TABELAS]
    if len(set(nomes)) != len(nomes):
        erros.append("tabelas com nome repetido")
    tabs = {}
    for t in TABELAS:
        padrao = [coluna(s, t["nome"]) for s in TIPOS_TABELA[t["tipo"]][1]]
        for c in padrao:
            c["padrao_tabela"] = True
        proprias = [coluna(s, t["nome"]) for s in t["colunas"]]
        for c in proprias:
            c["padrao_tabela"] = False
        cols = padrao[:1] + proprias + padrao[1:]
        vistos = [c["nome"] for c in cols]
        if len(set(vistos)) != len(vistos):
            erros.append(f"{t['nome']}: colunas repetidas")
        tabs[t["nome"]] = {**t, "cols": cols, "por_nome": {c["nome"]: c for c in cols}}
    for t in tabs.values():
        for c in t["cols"]:
            if c["ref"] and c["ref"] not in tabs:
                erros.append(f"{t['nome']}.{c['nome']}: aponta para tabela inexistente {c['ref']}")
        for cols, cond, _ in t["unicos"]:
            for x in cols:
                if x not in t["por_nome"]:
                    erros.append(f"{t['nome']}: único com coluna inexistente {x}")
        for ix in t["indices"]:
            for x in ix[0]:
                if x not in t["por_nome"]:
                    erros.append(f"{t['nome']}: índice com coluna inexistente {x}")
        for donos in ([t["compoe"]] if isinstance(t["compoe"], str) else (t["compoe"] or [])):
            if donos not in tabs:
                erros.append(f"{t['nome']}: compõe tabela inexistente {donos}")
        for nome_regra, expr in t["regras"] + [(f"único {u[0]}", u[1]) for u in t["unicos"] if u[1]] + \
                [(f"índice {ix[0]}", ix[2]) for ix in t["indices"] if len(ix) > 2 and ix[2]]:
            limpo = re.sub(r"'[^']*'", "", expr)
            for ident in re.findall(r"[A-Za-z_][A-Za-z0-9_]*", limpo):
                if ident.lower() not in PALAVRAS_SQL and not ident.isdigit() and ident not in t["por_nome"]:
                    erros.append(f"{t['nome']}: a regra \"{nome_regra}\" usa {ident}, que não é coluna")
    return tabs


def conferir_conceitual(tabs):
    ents, rels = parse()
    por_coisa = {}
    for t in tabs.values():
        if t["conceitual"]:
            if t["conceitual"] not in ents:
                erros.append(f"{t['nome']}: a coisa conceitual \"{t['conceitual']}\" não existe")
            por_coisa.setdefault(t["conceitual"], []).append(t)
    for e in ents:
        if len(por_coisa.get(e, [])) != 1:
            erros.append(f"a coisa conceitual \"{e}\" precisa de exatamente uma tabela (tem {len(por_coisa.get(e, []))})")
    realiza_campo = {t["origem_conceitual"]: t["nome"] for t in tabs.values() if t["origem_conceitual"]}
    usadas, rastros = set(), []
    for e, info in ents.items():
        if e not in por_coisa:
            continue
        t = por_coisa[e][0]
        for f in info["campos"]:
            for parte in [p.strip() for p in f["campo"].split(",")]:
                achou = []
                if f["alvo"]:
                    achou = [c for c in t["cols"] if c["nome"] == parte + "_id" or parte in c["de"]]
                    for c in achou:
                        alvo_t = por_coisa.get(f["alvo"], [{}])[0].get("nome")
                        if c["ref"] != alvo_t:
                            erros.append(f"{t['nome']}.{c['nome']}: devia apontar para {alvo_t}")
                        if c["opcional"] != f["opcional"]:
                            avisos.append(f"{t['nome']}.{c['nome']}: obrigatoriedade diferente do conceitual")
                        if f["unico"] and not any(u[0] == [c["nome"]] for u in t["unicos"]):
                            erros.append(f"{t['nome']}.{c['nome']}: um para um no conceitual, mas sem único")
                else:
                    achou = [c for c in t["cols"] if c["nome"] == parte or parte in c["de"]]
                    if not achou and parte in t["mapa"]:
                        achou = [t["por_nome"][t["mapa"][parte]]]
                if not achou and (e, parte) in realiza_campo:
                    rastros.append((e, parte, f"tabela {realiza_campo[(e, parte)]}"))
                    continue
                if not achou:
                    erros.append(f"campo conceitual sem coluna: {e}.{parte}")
                    continue
                for c in achou:
                    usadas.add((t["nome"], c["nome"]))
                nomes = ", ".join(c["nome"] for c in achou)
                if nomes not in (parte, parte + "_id"):
                    rastros.append((e, parte, nomes))
    novas = [(t["nome"], c["nome"], c["desc"]) for t in tabs.values() if t["conceitual"] for c in t["cols"]
             if not c["padrao_tabela"] and (t["nome"], c["nome"]) not in usadas]
    for a, b, _ in MUITOS_PARA_MUITOS:
        if (a, b) not in realiza_campo and (a, b) not in LIGACOES_SEM_TABELA:
            erros.append(f"ligação de muitos para muitos sem realização: {a} — {b}")
    return ents, rastros, novas


# ------------------------------------------------------------------ SQL
def sql_padrao(c, banco):
    p = c["padrao"]
    if p is None:
        return ""
    if c["tipo"] == "booleano":
        v = ("1" if p == "true" else "0") if banco == "sqlite" else p
    elif c["tipo"] in ("inteiro", "decimal", "percentual", "dinheiro"):
        v = p
    elif p.startswith("'"):
        v = p
    else:
        v = f"'{p}'"
    return f" DEFAULT {v}"


def regra_sql(expr, banco):
    if banco == "sqlite":
        return expr
    return expr


def checks_coluna(c, banco):
    """Regras de uma coluna só: lista fechada, booleano 0/1 e JSON válido. Devolve [(sufixo do nome, expressão)].
    Usado pelo esquema de teste (inline) e pelo esquema Drizzle da etapa 3 (com nome)."""
    out = []
    if c["valores"] and c["tipo"] == "enum":
        out.append(("valores", f"{c['nome']} IN ({', '.join(repr(v).replace(chr(34), chr(39)) for v in c['valores'])})"))
    if c["tipo"] == "booleano" and banco == "sqlite":
        out.append(("booleano", f"{c['nome']} IN (0, 1)"))
    if c["tipo"] == "json" and banco == "sqlite":
        out.append(("json", f"json_valid({c['nome']})"))
    return out


def plano_indices(t):
    """Únicos e índices de uma tabela: [{nome, unico, cols, onde}]. Os únicos das tabelas de registro valem só entre os
    não excluídos (L-07); toda chave estrangeira tem índice, exceto quem criou e quem alterou (L-17)."""
    out, cobertos = [], set()  # chaves estrangeiras já cobertas por um índice que não é parcial
    for i, (cols, cond, _) in enumerate(t["unicos"]):
        if t["tipo"] != "registro" and not cond:
            cobertos.add(cols[0])
        if t["tipo"] == "ligacao" and i == 0:
            continue
        onde = (["excluido_em IS NULL"] if t["tipo"] == "registro" else []) + ([cond] if cond else [])
        out.append({"nome": curto("uq_" + t["nome"] + "__" + "_".join(cols)), "unico": True, "cols": list(cols), "onde": " AND ".join(onde)})
    for ix in t["indices"]:
        cols, cond = ix[0], (ix[2] if len(ix) > 2 else None)
        if not cond:  # um índice parcial não serve para buscar por chave estrangeira em todas as linhas
            cobertos.add(cols[0])
        out.append({"nome": curto("ix_" + t["nome"] + "__" + "_".join(cols) + ("_parcial" if cond else "")), "unico": False,
                    "cols": list(cols), "onde": cond or ""})
    for c in t["cols"]:
        if c["ref"] and c["nome"] not in cobertos and c["nome"] not in ("criado_por_id", "alterado_por_id"):
            out.append({"nome": curto("ix_" + t["nome"] + "__" + c["nome"]), "unico": False, "cols": [c["nome"]], "onde": ""})
    return out


def ddl(tabs, banco):
    tipo_map = {k: (v[1] if banco == "sqlite" else v[2]) for k, v in TIPOS.items()}
    tipo_map.update({"enum": "text", "booleano": "INTEGER" if banco == "sqlite" else "boolean", "json": "TEXT" if banco == "sqlite" else "jsonb"})
    if banco == "sqlite":
        tipo_map = {k: ("INTEGER" if k in ("inteiro", "dinheiro", "percentual", "booleano") else "REAL" if k == "decimal" else "TEXT") for k in TIPOS}
    out = [f"-- Gerado por modelo_logico/gerar_modelo_logico.py a partir de modelo_logico.py. Não editar à mão.",
           f"-- Esquema {'de teste (SQLite, o motor do D1)' if banco == 'sqlite' else 'Postgres (prova de que o banco é trocável, D-036)'}."
           " O modelo físico definitivo é a etapa 3.", ""]
    if banco == "sqlite":
        out.append("PRAGMA foreign_keys = ON;\n")
    idx, fks = [], []
    for t in tabs.values():
        linhas = []
        for c in t["cols"]:
            tp = tipo_map[c["tipo"]]
            ln = f"  {c['nome']} {tp}"
            if c["nome"] == "id" and t["tipo"] != "ligacao":
                ln += " PRIMARY KEY"
            elif not c["opcional"]:
                ln += " NOT NULL"
            ln += sql_padrao(c, banco)
            if c["ref"] and banco == "sqlite":
                ln += f" REFERENCES {c['ref']}(id)"
            elif c["ref"]:  # no Postgres, as chaves estrangeiras entram depois de todas as tabelas (há ciclos, como ator ↔ contato)
                fks.append(f"ALTER TABLE {t['nome']} ADD CONSTRAINT {curto('fk_' + t['nome'] + '__' + c['nome'])} FOREIGN KEY ({c['nome']}) REFERENCES {c['ref']}(id);")
            for _, expr in checks_coluna(c, banco):
                ln += f" CHECK ({expr})"
            linhas.append(ln)
        if t["tipo"] == "ligacao":
            pk = t["unicos"][0][0]
            linhas.append(f"  PRIMARY KEY ({', '.join(pk)})")
        for nome_regra, expr in t["regras"]:
            linhas.append(f"  CONSTRAINT {abrev(t['nome'], nome_regra)} CHECK ({regra_sql(expr, banco)})")
        out.append(f"-- {t['conceitual'] or 'ligação'}: {t['descricao']}")
        out.append(f"CREATE TABLE {t['nome']} (\n" + ",\n".join(linhas) + "\n);\n")
        for i in plano_indices(t):
            idx.append(f"CREATE {'UNIQUE ' if i['unico'] else ''}INDEX {i['nome']} ON {t['nome']} ({', '.join(i['cols'])})"
                       + (f" WHERE {i['onde']}" if i["onde"] else "") + ";")
    if fks:
        out.append("-- Chaves estrangeiras")
        out += fks + [""]
    out.append("-- Únicos (entre os não excluídos) e índices: os das consultas-chave e um por chave estrangeira")
    out += idx
    return "\n".join(out) + "\n"


def curto(nome):
    """Nomes de restrição e de índice com até 60 caracteres (o Postgres corta em 63)."""
    if len(nome) <= 60:
        return nome
    import hashlib
    return nome[:53] + "_" + hashlib.sha1(nome.encode()).hexdigest()[:6]


def abrev(tabela, nome_regra):
    s = re.sub(r"[^a-z0-9]+", "_", _sem_acento(nome_regra.lower())).strip("_")
    return curto(f"ck_{tabela}__{s}")


def _sem_acento(s):
    import unicodedata
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()


# ------------------------------------------------------------------ Markdown
def tipo_legivel(c):
    t = c["tipo"]
    if t == "ref":
        return f"→ `{c['ref']}`"
    if t == "catalogo":
        return f"catálogo do código `{c['enum_nome']}` (sem regra no banco)"
    if t == "enum":
        return f"lista `{c['enum_nome']}`" if c["enum_nome"] else "um de: " + ", ".join(f"`{v}`" for v in c["valores"])
    if t == "json":
        return f"json `{c['json']}`"
    if t == "lista":
        return f"lista das Configurações `{c['lista']}`"
    return t


def md_tabela(t):
    o = [f"#### `{t['nome']}` — {t['conceitual'] or 'tabela de ligação'}", "", t["descricao"], "",
         f"*Tipo:* {TIPOS_TABELA[t['tipo']][0].split(':')[0].lower()}."
         + (f" *Compõe:* {', '.join(f'`{x}`' for x in ([t['compoe']] if isinstance(t['compoe'], str) else t['compoe']))} (excluído junto)." if t["compoe"] else ""),
         "", "| Coluna | Tipo | Obrigatória | Padrão | O que é |", "|---|---|---|---|---|"]
    for c in t["cols"]:
        nome = f"`{c['nome']}`" if not c["padrao_tabela"] else f"<sub>`{c['nome']}`</sub>"
        o.append(f"| {nome} | {tipo_legivel(c)} | {'' if c['opcional'] else 'sim'} | {c['padrao'] or ''} | {c['desc']} |")
    if t["regras"]:
        o += ["", "**Regras (o banco garante):**"] + [f"- {n}: `{e}`" for n, e in t["regras"]]
    if t["unicos"]:
        o += ["", "**Únicos" + (" (entre os não excluídos)" if t["tipo"] == "registro" else "") + ":**"]
        o += [f"- ({', '.join(cols)}){' quando ' + cond if cond else ''}: {m}" for cols, cond, m in t["unicos"]]
    if t["indices"]:
        o += ["", "**Índices das consultas-chave:**"] + [f"- ({', '.join(ix[0])}){' só onde ' + ix[2] if len(ix) > 2 and ix[2] else ''}: {ix[1]}"
                                                        for ix in t["indices"]]
    if t["regras_nucleo"]:
        o += ["", "**Regras do núcleo** (dependem de outras tabelas; fase 3):"] + [f"- {r}" for r in t["regras_nucleo"]]
    return "\n".join(o) + "\n"


DECISOES_L = [
    ("L-01", "Nomes", "Tabelas e colunas em `snake_case`, português sem acento, no singular. Chave estrangeira = papel + `_id` (`dono_id`, `tarefa_origem_id`). Os nomes do protótipo foram mantidos, com uma correção: `pergunta_aberto` virou `pergunta_aberta`.", "Continuidade com o protótipo e leitura fácil para agentes."),
    ("L-02", "Tipos lógicos", "Cada coluna tem um tipo lógico (§2), independente de banco, com a tradução para o D1 e para um Postgres.", "D-036: trocar de banco sem mexer no modelo."),
    ("L-03", "Dinheiro", "Em centavos inteiros (R$ 2.200,00 = 220000). Só reais: sem coluna de moeda.", "Inteiros não têm erro de arredondamento."),
    ("L-04", "Datas e fuso", "Dia do calendário (`data`) no fuso da empresa; instante (`data_hora`) em UTC. O fuso da empresa fica nas Configurações (America/Sao_Paulo).", "Prazos são dias; registros de quando algo aconteceu são instantes."),
    ("L-05", "Colunas padrão por tipo de tabela", "Registro comum: quem e quando criou e alterou, exclusão lógica e versão do registro. Só de inclusão (versões, ajustes, aberturas, resultados de teste, eventos do sistema): só quem e quando criou. Histórico: as colunas dele. Ligação: só as pontas.", "§1 do conceitual; o que nunca muda não precisa de \"alterado\"."),
    ("L-06", "Edições que se cruzam", "Cada registro tem `versao_registro`. Quem grava diz qual versão leu. Se o registro mudou nesse meio-tempo, a gravação não passa por cima: a tela avisa \"isto mudou enquanto você editava\", mostra as duas versões e você escolhe qual fica, sem perder o que digitou. Pelo MCP, o Claude recebe o mesmo aviso e relê antes de refazer. Nas tarefas isso não acontece, porque o processo define quem faz cada uma (você ou o Claude; o padrão vem do Modelo e você pode mudar). Sobram casos raros: você no celular e no computador ao mesmo tempo, o sistema recalculando um prazo, o Claude aplicando uma sugestão que você aprovou. É o mesmo mecanismo que torna segura a reserva da fila do Claude.", "Sem isso, a última gravação apaga a outra sem avisar. O D1 não tem transação interativa (BM-07)."),
    ("L-07", "Exclusão lógica", "Toda tabela de registro tem `excluido_em`. Os únicos valem só entre os não excluídos. Toda consulta filtra os excluídos.", "§11: nada se apaga."),
    ("L-08", "Excluir algo com coisas ligadas", "Excluir nunca apaga de verdade (L-07); a questão é o que acontece com o que está ligado. O banco nunca exclui em cascata. Se houver coisas ligadas ainda ativas, a exclusão é bloqueada com um aviso do que falta (ex.: \"Clínica X tem 1 contrato vigente e 1 processo em andamento. Finalize-os antes.\"). As partes que compõem o registro (itens, parcelas, etapas, itens de validação…) saem juntas no mesmo lote, cada uma com o seu histórico (ex.: excluir uma proposta em rascunho leva os itens e as parcelas dela).", "Excluir em cascata levaria contratos, processos e tarefas junto com o cliente."),
    ("L-09", "\"Um ou outro\"", "Regra da própria tabela (CHECK), como testado no protótipo.", "Achado A-8."),
    ("L-10", "Agendamento em colunas", "No processo aplicado, âncora, origem da âncora, direção, tipo de prazo e data da âncora são colunas. O padrão do molde continua em JSON, porque não é consultado.", "Achado A-4: o tipo de prazo ordena a fila e os atrasos."),
    ("L-11", "\"De onde veio\" em colunas", "O processo aplicado guarda a origem (manual, rotina, gatilho, efeito de tarefa, sugestão) e aponta para o gatilho, o evento, a tarefa ou o registro que o originou.", "Consultável e com regras (R02)."),
    ("L-12", "Ocorrência", "Tabela própria, com rotina + período único.", "Funcionou no protótipo e garante R01."),
    ("L-13", "JSON ou tabela", "JSON quando o dado é lido e gravado inteiro junto com o dono e nunca filtrado sozinho (snapshot, passos, parâmetros, resultado, métricas, campos extras). Tabela quando é filtrado, contado ou apontado: sequência das versões (para consulta), Skills, ferramentas, fontes, entregáveis esperados pela medição e etiquetas do contato.", "§6 do conceitual."),
    ("L-14", "Registros que apontam para qualquer tabela", "Par `entidade` + `entidade_id` (histórico, eventos, notificações, item da sugestão, credencial, registro de origem). Sem chave estrangeira; o núcleo confere.", "Nome igual ao da especificação §11."),
    ("L-15", "Listas fechadas e abertas", "Estados e tipos são listas fechadas, no código. Etiquetas, motivos de extra, redes e origens do lead são listas abertas, nas Configurações.", "D-025: o que varia com a operação não fica no código."),
    ("L-16", "Dispensa com motivo", "Processo aplicado e tarefa têm `motivo_dispensa`, obrigatório quando dispensados.", "A D-037 exige motivo; a coluna faltava e entrou também no conceitual."),
    ("L-17", "Índices", "Toda chave estrangeira tem índice, mais os índices compostos das consultas-chave (§7).", "Leituras pagas por linha no D1."),
    ("L-18", "Segredos", "Só o resumo (hash) do token. O token é aleatório, nunca UUIDv7.", "BM-06."),
    ("L-19", "Estados da sugestão", "`pendente`, `aprovado`, `parcialmente_aprovado`, `rejeitado`, como na especificação §6. O esquema conceitual e o protótipo usavam o feminino.", "Compatibilização."),
    ("L-20", "Recorrência de compromisso", "Regra RRULE (RFC 5545), a mesma do Google Agenda. A das rotinas continua em JSON próprio.", "Sincronizar com o Google Agenda sem tradução."),
    ("L-21", "Momento dos eventos", "Em eventos do sistema, aberturas de proposta e resultados de teste, o momento é o `criado_em`.", "Não guardar a mesma data duas vezes."),
    ("L-22", "Valor do item comercial", "`valor` é o total da linha; a quantidade é informativa.", "É como a proposta mostra os valores."),
    ("L-23", "Ligação entre processos", "Tabela própria (`ligacao_processo`): A, B, tipo (TI, II, TT, IT), folga em dias (padrão 0), origem e quando a condição se cumpriu. A diferente de B (CHECK); uma por par e tipo. Sem ciclo e camada rasa são regras do núcleo. O processo criado por ligação aponta para ela (`ligacao_origem_id`), e a âncora pode vir dela (`origem_ancora = ligacao`).", "D-049. É filtrada e apontada (L-13): \"o que segura este processo\" e \"o que está pronto para começar\"."),
    ("L-24", "Camada rasa", "Coluna `nivel` no processo aplicado (0 = trabalho; +1 quando nasce de efeito ou ligação de outro processo). O máximo fica nas Configurações (`profundidade_max_processos`, padrão 2); o banco só garante que não é negativo.", "D-048. O máximo é configuração (D-025), por isso não é CHECK."),
    ("L-25", "Contexto, modelo e tentativas por tarefa", "Na versão do Modelo de Tarefa: `contexto_padrao` (novo ou continua), `modelo_ia` (lista aberta `modelos_ia`) e `tentativas_ia` (padrão 1). Na tarefa em uso, os valores efetivos, mais `tentativas_ia_usadas`. Cada tarefa do Modelo de Processo pode mudar os três (na sequência) e um ajuste também.", "D-051 e D-054."),
    ("L-26", "Ferramenta, modelo e consumo da execução", "Na execução: `ferramenta` (`claude_code` ou `codex`, só quando foi o agente), `modelo` (coluna própria, que saiu de dentro de `ferramenta_e_prompt`) e `consumo` (opcional; nenhuma regra depende dele). A sessão virou `sessao_agente`, com a `ferramenta`. Quem escolhe a ferramenta de cada tarefa continua em aberto (Q-090).", "D-051 e D-052. Aprovado pelo usuário em 20/12/2026: \"eu quero já deixar preparado para usar tanto codex quanto claude code\"."),
    ("L-27", "Preparo do ponto", "Colunas `preparo` (resumo, opções, recomendação e motivo) e `preparado_em`, sempre juntas (CHECK). \"Vencido\" é derivado do prazo, sem coluna. O prazo de validação continua opcional.", "D-053."),
    ("L-28", "O núcleo não aponta para as partes específicas", "Nenhuma coluna de uma tabela do núcleo aponta para Comercial, Contratos e pagamentos, Social media, Reuniões ou Área do cliente. "
     "O lado do pacote do entregável foi para `entregavel_pacote`; o projeto e a rotina do pacote, para `item_comercial` (`projeto_id`, `rotina_id`); "
     "a origem da tarefa avulsa, do compromisso, da nota e do link virou tabela e registro (`registro_origem_entidade`, `registro_origem_id`, como na L-14). "
     "A ferramenta de IA e os canais de aviso são listas das Configurações (`ferramentas_ia`, `canais_aviso`); os tipos de aviso e os indicadores são catálogo do código, sem regra no banco.", "D-058."),
]


def gerar_md(tabs, rastros, novas, verif):
    n_cols = sum(len(t["cols"]) for t in tabs.values())
    o = ["# Modelo lógico de dados — mHBOS", "",
         "**Status:** [VALIDADO, D-044] fase 1, etapa 2 · proposta de 17/12/2026 (Claude) · validada pelo usuário em 17/12/2026 (Q-085: \"Concordo com tudo.\"). "
         "Os índices marcados \"etapa 3\" vieram da medida no D1 e foram validados com a D-045 (§9). "
         "Atualizado em 20/12/2026 com a arquitetura do harness (D-048 a D-054, decisões L-23 a L-27), com as colunas novas aprovadas pelo usuário item a item.",
         "**Gerado** por `modelo_logico/gerar_modelo_logico.py` a partir de `modelo_logico/modelo_logico.py`. Não editar à mão: mude a fonte e gere de novo.",
         "",
         f"**O que é:** cada tabela, cada coluna com o tipo, se é obrigatória, o valor padrão e o que significa, as regras que o banco garante, os únicos e os índices. São **{len(tabs)} tabelas** e **{n_cols} colunas**. "
         "Sai do `MODELO_CONCEITUAL.md`, e o gerador confere que nada do conceitual ficou de fora.",
         "**O que não é:** o modelo físico. Como isso vira SQL no D1 (Drizzle, migrações) é a etapa 3. O modelo lógico é **independente de banco** (D-036): "
         "o mesmo gerador escreve um esquema SQLite (o motor do D1) e um Postgres.",
         ("**Prova:** o banco de teste do protótipo agora é gerado daqui, e as " + (f"{verif['n_perguntas']} perguntas e {verif['n_regras']} regras passam" if verif else "perguntas e regras passam")
          + " (§7). No D1 e com três anos de histórico: `MODELO_FISICO.md`."), "",
         "**Arquivos:** `modelo_logico/modelo_logico.py` (fonte) · `modelo_logico/modelo_logico.json` · `modelo_logico/esquema_sqlite.sql` · `modelo_logico/esquema_postgres.sql` · página `visualizacao/modelo_logico.html`.",
         "", "---", "", "## 1. Convenções", ""]
    o += ["| Regra | Como fica |", "|---|---|"]
    for k, (desc, cols) in TIPOS_TABELA.items():
        o.append(f"| Tabela do tipo **{k}** | {desc}." + (f" Colunas padrão: {', '.join('`' + c.split(':')[0] + '`' for c in cols)}." if cols else "") + " |")
    o += ["| Regras e regras do núcleo | O que depende só da própria linha vira regra do banco (CHECK). O que depende de outras tabelas fica no núcleo (fase 3), listado em cada tabela. |",
          "| Chaves estrangeiras | Sem cascata no banco (L-08). Toda chave estrangeira tem índice (L-17). |", "",
          "## 2. Tipos lógicos", "", "| Tipo | O que é | No D1 (SQLite) | Num Postgres |", "|---|---|---|---|"]
    o += [f"| `{k}` | {v[0]} | {v[1]} | {v[2]} |" for k, v in TIPOS.items()]
    o += ["", "## 3. Decisões da etapa 2 [VALIDADO, D-044]", "", "Respondem ao §6 do `MODELO_CONCEITUAL.md` (\"o que fica para a etapa 2\") e ao que apareceu no caminho. "
          "L-23 a L-27 levam a arquitetura do harness (D-048 a D-054) para o banco; as colunas foram revisadas e aprovadas pelo usuário, item a item, em 20/12/2026 (\"Sim, aprovo\").", "",
          "| # | Assunto | Decisão | Por quê |", "|---|---|---|---|"]
    o += [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in DECISOES_L]
    o += ["", "## 4. Listas", "", "**Listas fechadas com nome** (no código):", "", "| Lista | Valores | Para quê |", "|---|---|---|"]
    o += [f"| `{k}` | {', '.join(f'`{x.strip()}`' for x in v.split(','))} | {d} |" for k, (v, d) in ENUMS.items()]
    o += ["", "**Listas abertas** (nas Configurações, você edita):", "", "| Lista | Para quê |", "|---|---|"]
    o += [f"| `{k}` | {d} |" for k, d in LISTAS.items()]
    o += ["", "## 5. Esquemas JSON", "", "Aqui fica o que cada um guarda. O formato exato de cada um está nos contratos (fase 2): `CONTRATOS.md` §5 e §5b.", "", "| Esquema | O que guarda |", "|---|---|"]
    o += [f"| `{k}` | {d} |" for k, d in JSONS.items()]
    o += ["", "## 6. Tabelas, bloco por bloco", "", "Colunas padrão em letra menor. \"Obrigatória\" vazia = pode ficar vazia.", ""]
    blocos = []
    for t in tabs.values():
        if t["bloco"] not in blocos:
            blocos.append(t["bloco"])
            o += [f"### 6.{len(blocos)} {t['bloco']}", ""]
        o.append(md_tabela(t))
    o += ["## 7. Índices e consultas-chave", "",
          "As consultas que o sistema mais faz, as perguntas do protótipo que as testam e os índices que as atendem:", "",
          "| Consulta | Perguntas | Índices |", "|---|---|---|"]
    o += [f"| {a} | {b} | {', '.join(f'`{x}`' for x in c)} |" for a, b, c in CONSULTAS_CHAVE]
    if verif:
        o += ["", f"**Conferência no banco de teste ({verif['data']}):** as {verif['n_perguntas']} perguntas e {verif['n_regras']} regras do protótipo rodaram sobre o esquema gerado daqui: "
              f"**{verif['ok']} de {verif['n']}** passaram. O plano de cada consulta (EXPLAIN QUERY PLAN) foi conferido: "
              f"{verif['com_indice']} de {verif['n_perguntas']} perguntas usam índice nas tabelas grandes. "
              "É indicativo: o banco de teste é pequeno. A medida real, no D1 e com três anos de histórico, está no `MODELO_FISICO.md` §5.", ""]
        if verif.get("varreduras"):
            o += ["Varreduras completas que restaram em tabelas grandes:", ""] + [f"- {x}" for x in verif["varreduras"]] + [""]
    o += ["", "## 8. Do conceitual ao lógico", "",
          "**Campos que mudaram de nome, viraram várias colunas ou viraram tabela:**", "", "| Coisa | Campo conceitual | No modelo lógico |", "|---|---|---|"]
    o += [f"| {e} | `{p}` | {', '.join('`' + x.strip() + '`' if not x.startswith('tabela') else x for x in n.split(','))} |" for e, p, n in rastros]
    if novas:
        o += ["", "**Colunas novas** (não estavam no conceitual):", "", "| Tabela | Coluna | Por quê |", "|---|---|---|"]
        o += [f"| `{t}` | `{c}` | {d} |" for t, c, d in novas]
    else:
        o += ["", "**Colunas novas:** nenhuma. As que faltavam (motivo da dispensa no processo e na tarefa, nome da regra de lembrete) entraram também no modelo conceitual."]
    o += ["", "**Tabelas novas:** " + ", ".join(f"`{t['nome']}`" for t in tabs.values() if not t["conceitual"]) + " (ligações, L-13).", "",
          "**Ligações do conceitual sem tabela própria:**", ""]
    o += [f"- {a} — {b}: {d}" for (a, b), d in LIGACOES_SEM_TABELA.items()]
    o += ["", "## 9. Etapa 3 (modelo físico)", "",
          "Feita em 17/12/2026 no `MODELO_FISICO.md` (D-045, validada em 17/12): o esquema Drizzle gerado deste modelo, as migrações do D1, "
          "a conferência de que o D1 criado pelas migrações é igual a este modelo e a medida das consultas-chave com três anos de histórico.",
          "- **Índices novos que vieram da medida** (marcados \"etapa 3\" nas tabelas): `oportunidade(situacao, fechada_em)`, `entregavel(dono_id, entregue_em)`, "
          "`entregavel(situacao)` só dos abertos, e os de `parcela` passaram a valer só para parcelas de contrato. Validados com a D-045.",
          "- Colunas geradas para campos personalizados muito filtrados (BM-05): nenhuma por enquanto; entram por migração quando um campo for muito filtrado.",
          "- A validação de JSON: `json_valid` no banco (já aqui) e o formato de cada esquema nos contratos (fase 2, `CONTRATOS.md`).",
          "- Os testes de contrato dos repositórios passam para a fase 3: dependem das portas, que se definem na fase 2.", "",
          "## 10. Validação", "",
          "Validado em 17/12/2026 na Q-085 (\"Concordo com tudo.\"). As decisões que você sente no uso foram explicadas uma a uma antes:",
          "- **L-06:** se a mesma ficha mudou enquanto você editava, a tela avisa, mostra as duas versões e você escolhe, sem perder o que digitou;",
          "- **L-08:** excluir algo com coisas ligadas ativas é bloqueado com aviso; as partes que o compõem saem juntas;",
          "- **L-15:** estados e tipos fixos no sistema; etiquetas, motivos de extra, redes e origens do lead editáveis nas Configurações;",
          "- **L-16:** dispensar processo ou tarefa pede motivo (já era regra da D-037);",
          "- **L-22:** o valor do item é o total da linha.",
          "As outras 17 (L-01 a L-05, L-07, L-09 a L-14, L-17 a L-21) são técnicas e foram validadas em bloco.",
          "- **L-23 a L-27** (20/12/2026): o usuário revisou e aprovou cada coluna nova, item a item, antes de entrarem (`COMPATIBILIZACAO.md`, \"Arquitetura do harness\").", ""]
    return "\n".join(o)


# ------------------------------------------------------------------ Página
def gerar_html(tabs, verif):
    dados = [{"nome": t["nome"], "conceitual": t["conceitual"], "bloco": t["bloco"], "descricao": t["descricao"], "tipo": t["tipo"],
              "compoe": t["compoe"], "regras": t["regras"], "unicos": [[u[0], u[1], u[2]] for u in t["unicos"]],
              "indices": t["indices"], "nucleo": t["regras_nucleo"],
              "cols": [{"n": c["nome"], "t": tipo_legivel(c).replace("`", ""), "o": not c["opcional"], "p": c["padrao"], "d": c["desc"], "s": c["padrao_tabela"],
                        "r": c["ref"]} for c in t["cols"]]} for t in tabs.values()]
    decis = [{"id": a, "assunto": b, "decisao": c, "porque": d} for a, b, c, d in DECISOES_L]
    tipos = [{"t": k, "d": v[0], "d1": v[1], "pg": v[2]} for k, v in TIPOS.items()]
    with open(os.path.join(AQUI, "pagina_modelo.html"), encoding="utf-8") as f:
        molde = f.read()
    n_cols = sum(len(t["cols"]) for t in tabs.values())
    return (molde.replace("__DADOS__", json.dumps(dados, ensure_ascii=False))
            .replace("__DECISOES__", json.dumps(decis, ensure_ascii=False))
            .replace("__TIPOS__", json.dumps(tipos, ensure_ascii=False))
            .replace("__VERIF__", json.dumps(verif or {}, ensure_ascii=False))
            .replace("__NTAB__", str(len(tabs))).replace("__NCOL__", str(n_cols)))


def main():
    tabs = montar()
    ents, rastros, novas = conferir_conceitual(tabs)
    if erros:
        raise SystemExit("ERROS:\n  " + "\n  ".join(erros))
    verif_path = os.path.join(AQUI, "verificacao.json")
    verif = json.load(open(verif_path, encoding="utf-8")) if os.path.exists(verif_path) else None
    escreve = lambda p, s: open(p, "w", encoding="utf-8").write(s)
    escreve(os.path.join(RAIZ, "MODELO_LOGICO.md"), gerar_md(tabs, rastros, novas, verif))
    escreve(os.path.join(AQUI, "esquema_sqlite.sql"), ddl(tabs, "sqlite"))
    escreve(os.path.join(AQUI, "esquema_postgres.sql"), ddl(tabs, "postgres"))
    limpo = [{k: v for k, v in t.items() if k not in ("por_nome",)} for t in tabs.values()]
    escreve(os.path.join(AQUI, "modelo_logico.json"), json.dumps({"tipos": TIPOS, "enums": ENUMS, "listas": LISTAS, "jsons": JSONS,
                                                                   "tabelas": limpo}, ensure_ascii=False, indent=1))
    if os.path.exists(os.path.join(AQUI, "pagina_modelo.html")):
        escreve(os.path.join(RAIZ, "visualizacao", "modelo_logico.html"), gerar_html(tabs, verif))
    n_cols = sum(len(t["cols"]) for t in tabs.values())
    print(f"{len(tabs)} tabelas, {n_cols} colunas · {len(rastros)} campos renomeados ou divididos · {len(novas)} colunas novas · "
          f"{len(avisos)} avisos")
    for a in avisos:
        print("  aviso:", a)


if __name__ == "__main__":
    main()
