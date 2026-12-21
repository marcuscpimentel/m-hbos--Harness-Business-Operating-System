"""As perguntas do dia a dia e as regras, feitas ao banco de teste.

Uso: python3 perguntas.py <banco.db> <saida.json>
Cada pergunta tem a consulta e uma conferência automática do que a resposta precisa conter.
Cada regra é testada tentando quebrá-la de verdade (e desfazendo depois).
"""
import json
import re
import sqlite3
import sys

HOJE, AGORA = "2027-01-20", "2027-01-20T10:30:00Z"
from indicadores import sql_mes_em_andamento  # noqa: E402  (D-046)


def cols(con, t):
    return {r[1] for r in con.execute(f"PRAGMA table_info({t})")}


# Contexto de cada trabalho: dono, projeto, área, se é externo e o tipo de prazo (o da regra de agendamento,
# ou, para a tarefa avulsa, o padrão do dono: externo = rígido, interno = flexível)
CONTEXTO_TAREFA = """
  SELECT t.id, t.estado, t.modo, t.prazo, t.processo_id,
         coalesce(t.dono_id, p.dono_id) AS dono_id,
         coalesce(t.projeto_id, p.projeto_id) AS projeto_id,
         coalesce(p.tipo_prazo,
                  CASE c.tipo WHEN 'externo' THEN 'rigido' ELSE 'flexivel' END) AS tipo_prazo,
         c.tipo AS contexto, coalesce(c.empresa, c.instagram) AS dono,
         m.nome AS tarefa, mp.nome AS processo
  FROM tarefa t
  JOIN versao_modelo_tarefa v ON v.id = t.versao_modelo_id JOIN modelo_tarefa m ON m.id = v.modelo_id
  LEFT JOIN processo_aplicado p ON p.id = t.processo_id
  LEFT JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id LEFT JOIN modelo_processo mp ON mp.id = vp.modelo_id
  JOIN contato c ON c.id = coalesce(t.dono_id, p.dono_id)
"""

PERGUNTAS = [
    {"id": "P01", "pergunta": "O que eu tenho para hoje?",
     "sql": f"""
WITH ctx AS ({CONTEXTO_TAREFA})
SELECT 'Tarefa' AS tipo, ctx.tarefa || coalesce(' — ' || ctx.processo, '') AS o_que, ctx.dono AS de_quem,
       ctx.prazo AS quando, CASE WHEN ctx.prazo < '{HOJE}' THEN 'atrasada' ELSE 'hoje' END AS situacao,
       CASE ctx.modo WHEN 'ia' THEN 'agente' ELSE 'você' END AS quem_faz
FROM ctx LEFT JOIN projeto pj ON pj.id = ctx.projeto_id
WHERE ctx.estado IN ('pronta','em_andamento','aguardando_entrada') AND ctx.prazo <= '{HOJE}'
  AND (pj.estado IS NULL OR pj.estado NOT IN ('pausado','finalizado'))
UNION ALL
SELECT 'Ponto de ancoragem', {{PONTO_NOME}}, coalesce(c.empresa, c.instagram), pt.prazo_validacao,
       CASE WHEN pt.prazo_validacao < '{HOJE}' THEN 'atrasado' ELSE 'esperando você' END, 'você'
FROM ponto_ancoragem pt JOIN processo_aplicado p ON p.id = pt.processo_id JOIN contato c ON c.id = p.dono_id
JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id JOIN modelo_processo mp ON mp.id = vp.modelo_id
WHERE pt.estado = 'aguardando_validacao'
UNION ALL
SELECT 'Compromisso', k.titulo, coalesce(c.empresa, '—'), substr(k.inicio, 12, 5), 'hoje', 'você'
FROM compromisso k LEFT JOIN contato c ON c.id = k.contato_id
WHERE k.inicio >= '{HOJE}' AND k.inicio < date('{HOJE}', '+1 day') AND k.recorrencia IS NULL
ORDER BY 5 DESC, 4""",
     "deve_ter": ["Follow-up", "Contatar prospects", "Pesquisar referências", "Responder mensagens", "Publicar e registrar", "Gerar legenda",
                  "Layout do logo", "Apresentação do layout", "Gravação", "Conversa com a Bem Viver"],
     "nao_deve_ter": ["Wireframe do site"],
     "nota": "A tarefa do projeto pausado (wireframe da Bem Viver, vencida em 18/01) não aparece, como manda o Marco 01 (I-35); a conversa com a Bem Viver aparece, porque compromissos não somem com o status do projeto. "
             "**Limite encontrado:** a \"Reunião diária com o Claude\" é recorrente e não aparece: o SQL não expande recorrências. Isso fica no núcleo (achado A-5)."},
    {"id": "P02", "pergunta": "O que está na fila do agente agora?",
     "sql": f"""
WITH ctx AS ({CONTEXTO_TAREFA})
SELECT ctx.tarefa, ctx.processo, ctx.dono, ctx.prazo, ctx.contexto, ctx.tipo_prazo,
       CASE WHEN t.reservada_ate IS NOT NULL THEN 'reserva venceu às ' || substr(t.reservada_ate, 12, 5) ELSE 'livre' END AS reserva
FROM ctx JOIN tarefa t ON t.id = ctx.id
WHERE ctx.estado = 'pronta' AND ctx.modo = 'ia' AND (t.reservada_ate IS NULL OR t.reservada_ate < '{AGORA}')
ORDER BY (ctx.contexto = 'externo' AND ctx.tipo_prazo = 'rigido') DESC, ctx.prazo""",
     "deve_ter": ["Planejar agenda do mês", "Gerar legenda"], "n_linhas": 2,
     "nota": "A agenda de fevereiro da Clínica Y voltou para a fila porque a reserva do Claude venceu às 09:50. A legenda do post de 25/01, que o Claude está fazendo agora (reserva até 10:40), não aparece. "
             "A ordem segue a regra do D-033 (externo e rígido primeiro). O tipo de prazo, que estava dentro do JSON de agendamento (achado A-4), virou coluna no modelo lógico (L-10)."},
    {"id": "P03", "pergunta": "Que pontos de ancoragem esperam a minha validação?",
     "sql": f"""
SELECT {{PONTO_NOME}} AS ponto, coalesce(c.empresa, c.instagram) AS de_quem, pt.prazo_validacao AS prazo,
       coalesce(sum(iv.cumprido), 0) || ' de ' || count(iv.id) AS itens_ok,
       group_concat(CASE WHEN iv.cumprido IS NOT 1 THEN iv.texto || CASE iv.origem WHEN 'cliente' THEN ' (cliente)' ELSE '' END END, '; ') AS falta,
       CASE WHEN pt.prazo_validacao < '{HOJE}' THEN 'atrasado' ELSE 'no prazo' END AS situacao
FROM ponto_ancoragem pt JOIN processo_aplicado p ON p.id = pt.processo_id JOIN contato c ON c.id = p.dono_id
JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id JOIN modelo_processo mp ON mp.id = vp.modelo_id
LEFT JOIN item_validacao iv ON iv.ponto_id = pt.id
WHERE pt.estado = 'aguardando_validacao' GROUP BY pt.id ORDER BY pt.prazo_validacao""",
     "deve_ter": ["Layout do logo", "Clínica X", "atrasado", "Aprovação do cliente (cliente)", "Revisão do post", "Clínica Y"], "n_linhas": 2,
     "nota": "O item \"Aprovação do cliente\" tem origem `cliente`: é o lugar onde a Área do cliente vai responder no futuro, sem liberar o ponto sozinha."},
    {"id": "P04", "pergunta": "Como estão os funis de vendas e de parcerias? (abertas agora, fechadas neste mês e a taxa dos 3 últimos meses fechados)",
     "sql": f"""
WITH meses AS (
  SELECT recorte_id AS funil_id,
         sum(CASE indicador WHEN 'negociacoes_ganhas' THEN valor ELSE 0 END) AS ganhas,
         sum(CASE indicador WHEN 'negociacoes_perdidas' THEN valor ELSE 0 END) AS perdidas
  FROM indicador_mensal
  WHERE indicador IN ('negociacoes_ganhas', 'negociacoes_perdidas') AND periodo >= '2026-10' AND recorte = 'funil' AND excluido_em IS NULL
  GROUP BY recorte_id),
o AS (
  SELECT * FROM oportunidade WHERE situacao = 'aberta'
  UNION ALL
  SELECT * FROM oportunidade WHERE situacao IN ('ganha', 'perdida') AND fechada_em >= '2027-01-01')
SELECT f.nome AS funil,
       sum(o.situacao = 'aberta') AS abertas, coalesce(sum(CASE WHEN o.situacao = 'aberta' THEN o.valor_estimado END), 0) / 100 AS valor_em_aberto,
       sum(o.situacao = 'ganha') AS ganhas_no_mes, sum(o.situacao = 'perdida') AS perdidas_no_mes,
       CASE WHEN coalesce(max(m.ganhas), 0) + coalesce(max(m.perdidas), 0) > 0
            THEN CAST(round(100.0 * max(m.ganhas) / (max(m.ganhas) + max(m.perdidas))) AS INT) || '%' END AS taxa_3_meses_fechados,
       group_concat(CASE WHEN o.situacao = 'aberta' AND julianday('{HOJE}') - julianday(date(o.ultima_atividade_em, '-3 hours')) > e.dias_ate_parado
                         THEN coalesce(c.empresa, c.instagram) || ' (' || CAST(julianday('{HOJE}') - julianday(date(o.ultima_atividade_em, '-3 hours')) AS INT) || ' dias em ' || e.nome || ')' END, '; ') AS paradas
FROM funil f JOIN o ON o.funil_id = f.id JOIN contato c ON c.id = o.contato_id LEFT JOIN etapa_funil e ON e.id = o.etapa_id
LEFT JOIN meses m ON m.funil_id = f.id
GROUP BY f.id ORDER BY f.ordem""",
     "deve_ter": ["Vendas", "Parcerias", "67%", "Odonto Prime", "Derma Sul"], "n_linhas": 2,
     "nota": "As colunas do quadro são só as etapas em andamento; ganhas e perdidas ficam fora delas (Q-062). \"Paradas\" usa os dias configurados em cada etapa, contados em dias do calendário no fuso da empresa (o instante gravado em UTC vira o dia de Brasília, L-04). "
             "Os meses passados vêm do fechamento mensal (D-046): a taxa dos 3 últimos meses fechados é lida da tabela de indicadores, sem refazer contas "
             "sobre as negociações de todos os tempos; o mês em andamento é calculado na hora, só com o mês."},
    {"id": "P08", "pergunta": "Como está o pacote da Clínica Y em janeiro?",
     "sql": """
SELECT te.nome AS tipo, pv.quantidade AS previsto_no_pacote,
  (SELECT count(*) FROM entregavel_pacote ep JOIN entregavel e ON e.id = ep.entregavel_id WHERE ep.item_comercial_id = pv.item_comercial_id AND ep.periodo = '2027-01' AND e.tipo_entregavel_id = pv.tipo_entregavel_id AND ep.ajuste_origem_id IS NOT NULL) AS veio_de_dezembro,
  (SELECT count(*) FROM entregavel_pacote ep JOIN entregavel e ON e.id = ep.entregavel_id WHERE ep.item_comercial_id = pv.item_comercial_id AND ep.periodo = '2027-01' AND e.tipo_entregavel_id = pv.tipo_entregavel_id AND ep.relacao_pacote = 'do_pacote' AND e.situacao = 'entregue') AS entregue,
  (SELECT count(*) FROM entregavel_pacote ep JOIN entregavel e ON e.id = ep.entregavel_id WHERE ep.item_comercial_id = pv.item_comercial_id AND ep.periodo = '2027-01' AND e.tipo_entregavel_id = pv.tipo_entregavel_id AND ep.relacao_pacote = 'extra') AS extras,
  pv.quantidade
  + (SELECT count(*) FROM entregavel_pacote ep JOIN entregavel e ON e.id = ep.entregavel_id WHERE ep.item_comercial_id = pv.item_comercial_id AND ep.periodo = '2027-01' AND e.tipo_entregavel_id = pv.tipo_entregavel_id AND ep.ajuste_origem_id IS NOT NULL)
  - (SELECT count(*) FROM entregavel_pacote ep JOIN entregavel e ON e.id = ep.entregavel_id WHERE ep.item_comercial_id = pv.item_comercial_id AND ep.periodo = '2027-01' AND e.tipo_entregavel_id = pv.tipo_entregavel_id AND ep.relacao_pacote = 'do_pacote' AND e.situacao = 'entregue') AS ainda_faltam
FROM previsao_entregaveis pv JOIN tipo_entregavel te ON te.id = pv.tipo_entregavel_id
WHERE pv.item_comercial_id = 'ctr_y_i1' ORDER BY te.nome""",
     "deve_ter": ['"Imagem", 6, 1, 4, 0, 3', '"Carrossel", 4, 0, 2, 0, 2', '"Vídeo", 2, 0, 1, 1, 1'], "n_linhas": 3,
     "nota": "Refeita para a D-038. O pacote prevê 6 imagens, 4 carrosséis e 2 vídeos por mês. Janeiro tem uma imagem a mais, que veio do fechamento de dezembro, e um vídeo extra de cortesia, que aparece à parte e não conta no pacote."},
    {"id": "P09", "pergunta": "Que posts de janeiro quebram a regra de alternância de tipos?",
     "sql": """
WITH seq AS (
  SELECT e.id, e.marca_id, mc.nome AS marca, e.data_prevista, tc.nome AS tipo,
         lag(tc.nome) OVER (PARTITION BY e.marca_id ORDER BY e.data_prevista) AS tipo_anterior,
         lag(e.data_prevista) OVER (PARTITION BY e.marca_id ORDER BY e.data_prevista) AS data_anterior
  FROM entregavel e JOIN publicacao pb ON pb.entregavel_id = e.id JOIN marca mc ON mc.id = e.marca_id JOIN tipo_conteudo tc ON tc.id = pb.tipo_conteudo_id
  WHERE e.situacao IN ('previsto', 'em_producao', 'pronto', 'entregue') AND e.data_prevista >= '2027-01-01' AND e.data_prevista < '2027-02-01')
SELECT s.marca, s.data_anterior || ' e ' || s.data_prevista AS posts, s.tipo AS tipo_repetido, ra.tipo_regra AS regra
FROM seq s JOIN regra_alternancia ra ON ra.marca_id = s.marca_id AND ra.ativa = 1
WHERE ra.tipo_regra = 'nao_repetir_tipo_seguido' AND s.tipo = s.tipo_anterior""",
     "deve_ter": ["Agência Exemplo", "2027-01-12 e 2027-01-14", "Educativo"], "n_linhas": 1,
     "nota": "O sistema avisa; quem decide trocar o tipo é você (ou o Claude sugere). Os posts da reserva, que não têm data, só entram nessa conferência quando ganham uma. "
             "A conferência é por mês (o mês que se está planejando), não sobre todos os posts de todos os tempos (etapa 3)."},
    {"id": "P10", "pergunta": "O que está atrasado? (externo com prazo rígido primeiro)",
     "sql": f"""
WITH ctx AS ({CONTEXTO_TAREFA})
SELECT * FROM (
SELECT 'Tarefa' AS tipo, ctx.tarefa AS o_que, ctx.dono AS de_quem, ctx.prazo, ctx.contexto, ctx.tipo_prazo,
       CAST(julianday('{HOJE}') - julianday(ctx.prazo) AS INT) AS dias_de_atraso
FROM ctx LEFT JOIN projeto pj ON pj.id = ctx.projeto_id
WHERE ctx.estado IN ('pronta','em_andamento','aguardando_entrada','bloqueada') AND ctx.prazo < '{HOJE}'
  AND (pj.estado IS NULL OR pj.estado NOT IN ('pausado','finalizado'))
UNION ALL
SELECT 'Ponto', {{PONTO_NOME}}, coalesce(c.empresa, c.instagram), pt.prazo_validacao, c.tipo,
       coalesce(p.tipo_prazo, 'rigido'), CAST(julianday('{HOJE}') - julianday(pt.prazo_validacao) AS INT)
FROM ponto_ancoragem pt JOIN processo_aplicado p ON p.id = pt.processo_id JOIN contato c ON c.id = p.dono_id
JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id JOIN modelo_processo mp ON mp.id = vp.modelo_id
WHERE pt.estado = 'aguardando_validacao' AND pt.prazo_validacao < '{HOJE}')
ORDER BY (contexto = 'externo' AND tipo_prazo = 'rigido') DESC, dias_de_atraso DESC""",
     "deve_ter": ["Layout do logo", "Follow-up", "Pesquisar referências", "Contatar prospects"], "primeira_linha_tem": "rigido",
     "nota": "As referências da Vita estão atrasadas há 7 dias, mas vêm depois do layout porque a parceria tem prazo flexível (ajuste registrado). "
             "Os follow-ups não têm processo; o tipo de prazo deles vem do dono (externo = rígido), regra do D-033 aplicada à tarefa avulsa (achado A-9)."},
    {"id": "P11", "pergunta": "Quem fez cada etapa da identidade visual da Clínica X, e quando?",
     "sql": """
WITH alvo AS (
  SELECT 'tarefa' AS entidade, id FROM tarefa WHERE processo_id = 'pa_x_iv'
  UNION ALL SELECT 'ponto_ancoragem', id FROM ponto_ancoragem WHERE processo_id = 'pa_x_iv')
SELECT h.momento, a.nome AS quem, h.origem AS por_onde,
       coalesce(mt.nome, 'Ponto ' || pt.apelido) AS etapa,
       json_extract(h.antes, '$.estado') || ' → ' || json_extract(h.depois, '$.estado') AS mudanca
FROM alvo CROSS JOIN evento_historico h ON h.entidade = alvo.entidade AND h.entidade_id = alvo.id JOIN ator a ON a.id = h.ator_id
LEFT JOIN tarefa t ON h.entidade = 'tarefa' AND t.id = h.entidade_id
LEFT JOIN versao_modelo_tarefa v ON v.id = t.versao_modelo_id LEFT JOIN modelo_tarefa mt ON mt.id = v.modelo_id
LEFT JOIN ponto_ancoragem pt ON h.entidade = 'ponto_ancoragem' AND pt.id = h.entidade_id
WHERE h.acao = 'alterar' AND json_extract(h.depois, '$.estado') IS NOT NULL ORDER BY h.momento""",
     "deve_ter": ["Claude", "Marcos", "Sistema", "concluida_por_ia", "aprovado", "aguardando_validacao"], "n_linhas": 9,
     "nota": "É o objetivo central do D-001: em qualquer ponto de um processo, saber qual etapa foi feita, por quem e quando. "
             "A consulta parte das tarefas e dos pontos do processo e busca o histórico de cada um pelo índice, em vez de percorrer o histórico inteiro; "
             "o CROSS JOIN fixa essa ordem, para o planejador do SQLite não escolher outra (etapa 3, F-09)."},
    {"id": "P12", "pergunta": "O que mudou desde a última reunião?",
     "sql": """
WITH ultima AS (SELECT max(momento) AS m FROM reuniao WHERE estado = 'encerrada')
SELECT h.entidade, h.acao, a.nome AS quem, count(*) AS vezes, min(h.momento) AS primeira, max(h.momento) AS ultima
FROM ultima CROSS JOIN evento_historico h CROSS JOIN ator a
WHERE h.momento > ultima.m AND a.id = h.ator_id GROUP BY h.entidade, h.acao, a.nome ORDER BY ultima DESC""",
     "deve_ter": ["sugestao", "Claude", "execucao", "tarefa"],
     "nota": "A última reunião encerrada foi em 19/01, às 18h. A lista mostra o que aconteceu depois: a sessão do Claude, as legendas, a sugestão dele e as tarefas do dia. "
             "O CROSS JOIN fixa a ordem: primeiro o histórico desde a reunião (pelo índice do momento), depois quem fez. "
             "Sem isso, com as estatísticas do PRAGMA optimize, o planejador lia o histórico inteiro de cada ator (etapa 3, F-09)."},
    {"id": "P13", "pergunta": "O que está no backlog interno?",
     "sql": """
SELECT mp.nome AS processo, ar.nome AS area, p.prioridade, coalesce(p.data_meta, 'sem data-meta') AS data_meta
FROM processo_aplicado p JOIN contato c ON c.id = p.dono_id AND c.tipo = 'interno'
JOIN area_interna ar ON ar.id = p.area_id
JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id JOIN modelo_processo mp ON mp.id = vp.modelo_id
WHERE p.ancora = 'nenhuma' AND p.estado = 'planejado'
ORDER BY p.prioridade""",
     "deve_ter": ["Administrativo", "Marketing", "2027-02-15", "sem data-meta"], "n_linhas": 2,
     "nota": "Processos sem âncora ficam fora do calendário, com prioridade e data-meta opcional (D-033)."},
    {"id": "P14", "pergunta": "Tudo sobre a Clínica X, numa tela",
     "sql": f"""
SELECT * FROM (
SELECT 'Oportunidade' AS o_que, o.titulo AS nome, o.situacao AS situacao FROM oportunidade o WHERE o.contato_id = 'ct_x'
UNION ALL SELECT 'Proposta v' || CAST(pr.versao AS INT), pr.nome_exibido, pr.estado FROM proposta pr JOIN oportunidade o ON o.id = pr.oportunidade_id WHERE o.contato_id = 'ct_x'
UNION ALL SELECT 'Contrato', titulo, estado FROM contrato WHERE contato_id = 'ct_x'
UNION ALL SELECT 'Projeto', nome, estado FROM projeto WHERE contato_id = 'ct_x'
UNION ALL SELECT 'Processo', mp.nome || coalesce(' (projeto ' || pj.nome || ')', ' (sem projeto)'), p.estado
  FROM processo_aplicado p JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id JOIN modelo_processo mp ON mp.id = vp.modelo_id
  LEFT JOIN projeto pj ON pj.id = p.projeto_id WHERE p.dono_id = 'ct_x'
) UNION ALL SELECT * FROM (
SELECT 'Parcela', pa.descricao || ' (R$ ' || CAST(pa.valor / 100 AS INT) || ')', coalesce(pa.prazo, 'sem data') || ' · ' || CASE pa.paga WHEN 1 THEN 'paga' ELSE 'a receber' END
  FROM parcela pa JOIN contrato ct ON ct.id = pa.contrato_id WHERE ct.contato_id = 'ct_x'
UNION ALL SELECT 'Compromisso', titulo, substr(inicio, 1, 16) FROM compromisso WHERE contato_id = 'ct_x' AND inicio >= '{HOJE}'
UNION ALL SELECT 'Entregável', e.titulo || coalesce(' (' || te.nome || ')', ''), e.situacao || ' · previsto para ' || coalesce(e.data_prevista, 'sem data')
  FROM entregavel e LEFT JOIN tipo_entregavel te ON te.id = e.tipo_entregavel_id WHERE e.dono_id = 'ct_x'
UNION ALL SELECT 'Nota', texto, tipo FROM nota WHERE contato_id = 'ct_x'
)""",
     "deve_ter": ["Onboarding de cliente (sem projeto)", "Identidade visual (projeto Identidade visual)", "substituida", "aceita", "sem data", "Apresentação do layout", "Logo (Logo)", "Manual da marca", "Site institucional (Site)"],
     "nota": "O onboarding aparece ligado direto à Clínica X, sem projeto, e os outros processos dentro dos projetos: é a regra do dono (P-1) funcionando. "
             "A consulta vem em dois grupos porque o D1 aceita no máximo 5 SELECTs ligados por UNION (achado da etapa 3, F-08); no sistema, a tela do cliente faz uma consulta por seção, num só lote."},
    {"id": "P15", "pergunta": "Onde o agente falhou, e para onde a tarefa voltou?",
     "sql": """
SELECT e.inicio, coalesce(c.empresa, c.instagram) AS de_quem, mt.nome AS tarefa, e.motivo_falha, t.modo AS modo_agora, t.estado AS estado_agora
FROM execucao e JOIN ator a ON a.id = e.ator_id AND a.tipo = 'agente' JOIN tarefa t ON t.id = e.tarefa_id
JOIN versao_modelo_tarefa v ON v.id = t.versao_modelo_id JOIN modelo_tarefa mt ON mt.id = v.modelo_id
LEFT JOIN processo_aplicado p ON p.id = t.processo_id JOIN contato c ON c.id = coalesce(t.dono_id, p.dono_id)
WHERE e.resultado = 'falhou'""",
     "deve_ter": ["Laboratório Vita", "Pesquisar referências", "manual", "pronta", "Selecionar pauta", "concluida_por_ia"], "n_linhas": 2,
     "nota": "É a evidência para decidir o que automatizar (D-018): cada falha fica registrada com o motivo. Desde a D-054 (20/12/2026), a tarefa volta para a fila em modo IA "
             "até esgotar as tentativas e depois segue em modo manual: a Vita tinha 1 tentativa e foi para você; a pauta do post de 22/01 tinha 2, falhou na 1ª e o Claude a fez na 2ª."},
    {"id": "P16", "pergunta": "O que o agente recebe a partir do aviso nº 2?",
     "sql": "SELECT ordem, tipo, entidade_id AS id, criado_em AS momento FROM evento_sistema WHERE ordem > 2 ORDER BY ordem",
     "deve_ter": ["tarefa_pronta", "ponto_aprovado", "processo_iniciado", "processo_concluido", "tarefa_falhou"], "n_linhas": 9,
     "nota": "Cada aviso traz só o tipo e o identificador (D-023). O Claude busca o conteúdo pelo MCP. Desde 20/12/2026, o canal também recebe o começo e o fim dos processos e as falhas de tarefa (D-049, D-054)."},
    {"id": "P17", "pergunta": "Que sugestões esperam a minha aprovação?",
     "sql": """
SELECT s.titulo, s.origem, s.estado AS estado_da_sugestao, count(i.id) AS itens_pendentes,
       group_concat(json_extract(i.operacao, '$.op'), ', ') AS o_que_mudaria
FROM sugestao s JOIN item_sugestao i ON i.sugestao_id = s.id AND i.estado = 'pendente'
GROUP BY s.id ORDER BY s.criado_em DESC""",
     "deve_ter": ["Remanejar a semana", "alterar_prazo"], "n_linhas": 1,
     "nota": "Só a sugestão de 20/01 espera você. A da reunião de 19/01 já foi decidida: dois itens aplicados e um rejeitado, por isso está parcialmente aprovada."},
    {"id": "P18", "pergunta": "Que processos usam a tarefa \"Gerar legenda\", e em que versão?",
     "sql": """
SELECT mt.nome AS modelo, v.numero AS versao_usada, mt.versao_atual AS versao_atual, p.estado, count(*) AS processos
FROM tarefa t JOIN versao_modelo_tarefa v ON v.id = t.versao_modelo_id JOIN modelo_tarefa mt ON mt.id = v.modelo_id
JOIN processo_aplicado p ON p.id = t.processo_id
WHERE mt.id = 'mt_legenda' GROUP BY v.numero, p.estado ORDER BY p.estado""",
     "deve_ter": ["concluido", "em_andamento", "planejado"],
     "nota": "A tarefa ganhou a versão 2 em 15/01, que passou a ser a atual: vale para os processos aplicados daí em diante. Os que já existiam continuam na versão 1, guardada na cópia congelada de cada um (BM-03, Q-088)."},
]


PERGUNTAS += [
    {"id": "P19", "pergunta": "Tela de entregáveis filtrada: Clínica Y, janeiro",
     "sql": """
WITH e AS (
  SELECT * FROM entregavel WHERE dono_id = 'ct_y' AND entregue_em IS NULL AND data_prevista >= '2027-01-01' AND data_prevista < '2027-02-01'
  UNION ALL SELECT * FROM entregavel WHERE dono_id = 'ct_y' AND entregue_em >= '2027-01-01' AND entregue_em < '2027-02-01'
  UNION ALL SELECT * FROM entregavel WHERE dono_id = 'ct_y' AND entregue_em IS NULL AND data_prevista IS NULL AND situacao = 'pronto')
SELECT coalesce(e.data_prevista, 'sem data') AS data, e.titulo, coalesce(te.nome, '—') AS tipo, sv.nome AS servico, e.situacao,
       CASE ep.relacao_pacote WHEN 'do_pacote' THEN 'do pacote' WHEN 'extra' THEN 'extra: ' || ep.motivo_extra ELSE 'reserva' END AS relacao,
       CASE WHEN e.valido_ate IS NOT NULL THEN 'válido até ' || e.valido_ate END AS validade
FROM e LEFT JOIN entregavel_pacote ep ON ep.entregavel_id = e.id
LEFT JOIN tipo_entregavel te ON te.id = e.tipo_entregavel_id LEFT JOIN servico sv ON sv.id = e.servico_id
ORDER BY e.data_prevista IS NULL, e.data_prevista""",
     "deve_ter": ["Vídeo de bastidores (cortesia)", "extra: cortesia", "Post de 30/01 (veio de dezembro)", "Dica de cuidados no verão", "válido até 2027-03-31", "entregue", "em_producao", "pronto", "previsto"],
     "n_linhas": 15,
     "nota": "É a tela única de entregáveis (D-038) aberta a partir da página do cliente, com o filtro de cliente e mês. Aparecem os 13 do pacote (incluindo a imagem que veio de dezembro), o extra de cortesia e, no fim, a reserva. "
             "O filtro do mês é um intervalo de datas (entregue no mês, ou previsto no mês e ainda não entregue), para usar os índices (etapa 3)."},
    {"id": "P20", "pergunta": "O que está na reserva (pronto, sem data)?",
     "sql": f"""
SELECT coalesce(c.empresa, c.instagram) AS de_quem, CASE c.tipo WHEN 'interno' THEN 'interno' ELSE 'cliente' END AS contexto, e.titulo, te.nome AS tipo,
       CAST(julianday('{HOJE}') - julianday(date(e.criado_em, '-3 hours')) AS INT) AS dias_parado, coalesce(e.valido_ate, 'atemporal') AS validade
FROM entregavel e JOIN contato c ON c.id = e.dono_id LEFT JOIN tipo_entregavel te ON te.id = e.tipo_entregavel_id
WHERE e.situacao = 'pronto' AND e.data_prevista IS NULL ORDER BY dias_parado DESC""",
     "deve_ter": ["Agência Exemplo", "5 sinais de que a clínica precisa de nova identidade", "Bastidores: como nasce um post", "atemporal", "Clínica Y", "2027-03-31"], "n_linhas": 3,
     "nota": "Os dois posts atemporais da empresa (o seu caso real) e um post de reserva da Clínica Y, que só vale até março."},
    {"id": "P21", "pergunta": "Visão geral: o que está em aberto, por serviço, interno × externo",
     "sql": """
SELECT CASE c.tipo WHEN 'interno' THEN 'interno' ELSE 'externo' END AS contexto, sv.nome AS servico,
       sum(e.situacao = 'previsto') AS previstos, sum(e.situacao = 'em_producao') AS em_producao,
       sum(e.situacao = 'pronto' AND e.data_prevista IS NOT NULL) AS prontos_com_data, sum(e.situacao = 'pronto' AND e.data_prevista IS NULL) AS na_reserva
FROM entregavel e JOIN contato c ON c.id = e.dono_id JOIN servico sv ON sv.id = e.servico_id
WHERE e.situacao IN ('previsto', 'em_producao', 'pronto')
GROUP BY contexto, sv.nome ORDER BY contexto, sv.nome""",
     "deve_ter": ['"externo", "Identidade visual", 1, 2', '"externo", "Sites e landing pages", 1, 1', '"externo", "Social media"', '"interno", "Social media"'], "n_linhas": 4,
     "nota": "Todos os serviços no mesmo nível: identidade, sites e social media lado a lado, para clientes e para a empresa. "
             "Pede os estados em aberto pelo nome (IN), e não \"tudo menos entregue e cancelado\" (NOT IN), para usar o índice parcial dos abertos "
             "e não ler os entregues de todos os tempos (etapa 3)."},
    {"id": "P22", "pergunta": "Como foi fechado dezembro no pacote da Clínica Y?",
     "sql": """
SELECT m.periodo, m.situacao, te.nome AS tipo, a.quantidade, a.decisao, a.justificativa,
       coalesce((SELECT 'virou "' || e.titulo || '", previsto para ' || e.data_prevista FROM entregavel_pacote ep JOIN entregavel e ON e.id = ep.entregavel_id WHERE ep.ajuste_origem_id = a.id),
                (SELECT 'parcela "' || pa.descricao || '" de R$ ' || CAST(pa.valor / 100 AS INT) || ', prazo ' || pa.prazo FROM parcela pa WHERE pa.ajuste_origem_id = a.id)) AS consequencia
FROM medicao m JOIN ajuste_medicao a ON a.medicao_id = m.id LEFT JOIN tipo_entregavel te ON te.id = a.tipo_entregavel_id
WHERE m.id = 'md_y_2026_12' ORDER BY a.criado_em""",
     "deve_ter": ["fechada", "passa", "Post de 30/01 (veio de dezembro)", "cobra", "R$ 250", "2027-02-10"], "n_linhas": 2,
     "nota": "As decisões foram suas, no fechamento: a imagem que faltou foi para janeiro, e o vídeo extra cobrado virou uma parcela que você adicionou por JSON, ligada ao ajuste (Q-079, D-043)."},
    {"id": "P23", "pergunta": "O que tenho a receber, e o que já foi pago em janeiro?",
     "sql": f"""
WITH pa AS (
  SELECT * FROM parcela WHERE contrato_id IS NOT NULL AND paga = 1 AND paga_em BETWEEN '2027-01-01' AND '2027-01-31'
  UNION ALL SELECT * FROM parcela WHERE contrato_id IS NOT NULL AND paga = 0 AND prazo IS NULL
  UNION ALL SELECT * FROM parcela WHERE contrato_id IS NOT NULL AND paga = 0 AND prazo <= '2027-02-28')
SELECT coalesce(c.empresa, c.instagram) AS cliente, pa.descricao AS parcela, pa.valor / 100 AS valor, coalesce(pa.prazo, 'sem data') AS prazo,
       CASE pa.paga WHEN 1 THEN 'paga em ' || pa.paga_em ELSE 'a receber' END AS situacao
FROM pa JOIN contrato ct ON ct.id = pa.contrato_id JOIN contato c ON c.id = ct.contato_id
ORDER BY pa.paga DESC, pa.prazo""",
     "deve_ter": ["Entrada", "paga em 2027-01-05", "Mensalidade jan/27", "paga em 2027-01-11", "Mensalidade fev/27", "a receber", "sem data"],
     "nao_deve_ter": ["Mensalidade mar/27"],
     "nota": "Todo o financeiro da D-041: cada parcela do contrato, com prazo e a marcação de paga. A parcela \"depois da entrega do logo\" aparece sem data: ela espera a medição (D-043). "
             "Só as parcelas de contrato: as da proposta nunca são cobradas e se acumulam a cada versão (etapa 3)."},
    {"id": "P24", "pergunta": "Que parcelas venceram e não foram pagas?",
     "sql": f"""
SELECT coalesce(c.empresa, c.instagram) AS cliente, ct.titulo AS contrato, pa.descricao AS parcela, pa.valor / 100 AS valor, pa.prazo,
       CAST(julianday('{HOJE}') - julianday(pa.prazo) AS INT) AS dias_de_atraso
FROM parcela pa JOIN contrato ct ON ct.id = pa.contrato_id JOIN contato c ON c.id = ct.contato_id
WHERE pa.contrato_id IS NOT NULL AND pa.paga = 0 AND pa.prazo < '{HOJE}' ORDER BY pa.prazo""",
     "deve_ter": ["Campanha de verão", "1500", "2027-01-15", "5"], "n_linhas": 1,
     "nota": "Só a parcela da campanha de verão, que venceu em 15/01. As mensalidades pagas e as que ainda não venceram não aparecem."},
    {"id": "P25", "pergunta": "Que contratos terminam nos próximos 30 dias?",
     "sql": f"""
SELECT coalesce(c.empresa, c.instagram) AS cliente, ct.titulo AS contrato, ct.estado, ct.fim,
       CAST(julianday(ct.fim) - julianday('{HOJE}') AS INT) AS dias_ate_o_fim
FROM contrato ct JOIN contato c ON c.id = ct.contato_id
WHERE ct.estado IN ('vigente','pausado') AND ct.fim BETWEEN '{HOJE}' AND date('{HOJE}', '+30 days') ORDER BY ct.fim""",
     "deve_ter": ["campanha de verão", "2027-01-31", "11"], "nao_deve_ter": ["social media 2027"], "n_linhas": 1,
     "nota": "É o que alimenta o aviso de fim de vigência (D-041): uma regra de lembrete sobre o fim do contrato. A antecedência de 30 dias está na Q-080 (configurável). Renovação e reajuste são manuais."},
    {"id": "P26", "pergunta": "Que parcelas esperam uma medição, e o que falta entregar?",
     "sql": f"""
SELECT coalesce(c.empresa, c.instagram) AS cliente, pa.descricao AS parcela, pa.valor / 100 AS valor, m.quando, m.situacao AS medicao,
       group_concat(e.titulo || ' (' || e.situacao || ')', ', ') AS espera_a_entrega_de
FROM parcela pa JOIN medicao m ON m.id = pa.medicao_id JOIN contrato ct ON ct.id = pa.contrato_id JOIN contato c ON c.id = ct.contato_id
LEFT JOIN medicao_entregavel me ON me.medicao_id = m.id LEFT JOIN entregavel e ON e.id = me.entregavel_id
WHERE pa.contrato_id IS NOT NULL AND pa.paga = 0 AND pa.medicao_id IS NOT NULL GROUP BY pa.id""",
     "deve_ter": ["Depois da entrega do logo", "3300", "apos_entrega", "aberta", "Logo (em_producao)"], "n_linhas": 1,
     "nota": "Contrato sem recorrência (D-043): a parcela vence depois da medição, e a medição espera a entrega do logo. Quando o logo for entregue, o sistema avisa; quem fecha a medição é você, e o prazo da parcela vira a data do fechamento (Q-084)."},
    {"id": "P27", "pergunta": "Em que pontos os testes automáticos rodaram, e o que aconteceu?",
     "sql": f"""
SELECT p.id AS ponto, r.hook, r.tentativa, CASE r.passou WHEN 1 THEN 'passou' ELSE 'falhou' END AS resultado, coalesce(r.motivo, '') AS motivo,
       p.estado, a.tipo AS liberado_por
FROM resultado_teste r JOIN ponto_ancoragem p ON p.id = r.ponto_id LEFT JOIN ator a ON a.id = p.liberado_por_id
ORDER BY r.criado_em""",
     "deve_ter": ["Legenda dentro das regras", "falhou", "2.431 caracteres", "passou", "sistema"], "n_linhas": 2,
     "nota": "Os testes vêm desligados; só este ponto tem, porque foi configurado (D-042). O hook devolveu a legenda, o Claude corrigiu, o hook passou, e o sistema liberou o ponto, que não tem itens manuais."},
    {"id": "P28", "pergunta": "Como foram os meses fechados? (do fechamento mensal)",
     "sql": """
SELECT periodo, indicador, valor FROM indicador_mensal
WHERE periodo >= '2026-11' AND excluido_em IS NULL AND recorte = 'total' ORDER BY periodo, indicador""",
     "deve_ter": ['"2026-12", "entregues", 12', '"2026-12", "recebido_centavos", 220000', '"2026-12", "negociacoes_perdidas", 1',
                  '"2026-12", "tarefas_concluidas_agente", 4', '"2026-11", "valor_ganho_centavos", 2640000'],
     "n_linhas": 26,
     "nota": "O sistema fechou novembro em 01/12 e dezembro em 01/01 (D-046). A tela de indicadores lê só desta tabela: são 13 números por mês, mais os recortes. "
             "Produção conta pela data da entrega; financeiro, pela data em que o dinheiro chegou."},
    {"id": "P29", "pergunta": "Como está o mês em andamento? (calculado na hora)",
     "sql": sql_mes_em_andamento("2027-01", HOJE),
     "deve_ter": ['[[4, 2, 2, 0, 0, 660000, 150000, 13, 13, 1, 10, 5, 2]]'], "n_linhas": 1,
     "nota": "As mesmas contas do fechamento, só com o mês de janeiro até hoje. O atraso conta o que venceu até hoje e não foi pago: a parcela da campanha de verão (R$ 1.500). "
             "No dia 1º de fevereiro, o sistema grava estes números na tabela de indicadores."},
    # Arquitetura do harness (D-048 a D-054), aprovada item a item pelo usuário em 20/12/2026 (COMPATIBILIZACAO.md, item 14)
    {"id": "P30", "pergunta": "Todos os pontos em aberto, com o preparo, os vencidos primeiro",
     "sql": f"""
SELECT {{PONTO_NOME}} AS ponto, coalesce(c.empresa, c.instagram) AS de_quem, pt.estado, coalesce(pt.prazo_validacao, 'sem prazo') AS prazo,
       CASE WHEN pt.prazo_validacao < '{HOJE}' THEN 'vencido' WHEN pt.prazo_validacao IS NULL THEN 'sem prazo' ELSE 'no prazo' END AS situacao,
       coalesce(json_extract(pt.preparo, '$.recomendacao') || ': ' || json_extract(pt.preparo, '$.motivo'), 'ainda sem preparo') AS recomendacao,
       pt.preparado_em
FROM ponto_ancoragem pt JOIN processo_aplicado p ON p.id = pt.processo_id JOIN contato c ON c.id = p.dono_id
JOIN versao_modelo_processo vp ON vp.id = p.versao_modelo_id JOIN modelo_processo mp ON mp.id = vp.modelo_id
WHERE pt.estado IN ('aguardando_validacao', 'parado') AND pt.excluido_em IS NULL
ORDER BY (pt.prazo_validacao < '{HOJE}') DESC, pt.prazo_validacao IS NULL, pt.prazo_validacao""",
     "deve_ter": ["Layout do logo", "vencido", "Aprovar: Os dois itens do ponto", "Revisão do post", "no prazo"], "n_linhas": 2,
     "primeira_linha_tem": "Layout do logo",
     "nota": "D-053: todo ponto em aberto é uma pendência, com ou sem prazo, até você decidir; nada se decide sozinho. O preparo do Layout do logo foi gravado pela rotina das 7h; "
             "o da Revisão do post, pelo agente na mesma sessão em que fechou o trecho, antes de parar no ponto. A varredura (sem modelo) usa esta mesma consulta."},
    {"id": "P31", "pergunta": "Que processos ligados estão prontos para começar?",
     "sql": f"""
WITH comeco AS (SELECT entidade_id AS processo_id, min(criado_em) AS em FROM evento_sistema WHERE tipo = 'processo_iniciado' GROUP BY entidade_id),
     fim AS (SELECT entidade_id AS processo_id, max(criado_em) AS em FROM evento_sistema WHERE tipo = 'processo_concluido' GROUP BY entidade_id)
SELECT mpb.nome AS processo, coalesce(cb.empresa, cb.instagram) AS de_quem, mpa.nome AS depende_de, l.tipo, l.folga_dias,
       date(CASE l.tipo WHEN 'termino_inicio' THEN fim.em ELSE comeco.em END, l.folga_dias || ' days') AS pode_comecar_em
FROM ligacao_processo l
JOIN processo_aplicado a ON a.id = l.processo_anterior_id JOIN processo_aplicado b ON b.id = l.processo_seguinte_id
JOIN versao_modelo_processo va ON va.id = a.versao_modelo_id JOIN modelo_processo mpa ON mpa.id = va.modelo_id
JOIN versao_modelo_processo vb ON vb.id = b.versao_modelo_id JOIN modelo_processo mpb ON mpb.id = vb.modelo_id
JOIN contato cb ON cb.id = b.dono_id
LEFT JOIN comeco ON comeco.processo_id = a.id LEFT JOIN fim ON fim.processo_id = a.id
WHERE l.tipo IN ('termino_inicio', 'inicio_inicio') AND l.cumprida_em IS NULL AND l.excluido_em IS NULL AND b.estado = 'planejado'
  AND ((l.tipo = 'termino_inicio' AND a.estado = 'concluido') OR (l.tipo = 'inicio_inicio' AND a.estado IN ('em_andamento', 'concluido')))
  AND date(CASE l.tipo WHEN 'termino_inicio' THEN fim.em ELSE comeco.em END, l.folga_dias || ' days') <= '{HOJE}'
ORDER BY pode_comecar_em""",
     "deve_ter": ["Estruturar processo novo", "Agência Exemplo", "Onboarding de cliente", "termino_inicio", "2027-01-11"],
     "nao_deve_ter": ["Site institucional"], "n_linhas": 1,
     "nota": "D-049: o onboarding da Clínica X terminou em 08/01; com a folga de 3 dias, \"Estruturar processo novo\" pode começar desde 11/01. "
             "O site da Clínica X não aparece: ele espera a identidade visual terminar (término → início, +2 dias). "
             "A ligação do onboarding com \"Preparar pastas e acessos internos\" (início → início) já se cumpriu no dia 05/01. "
             "No sistema, quem começa o processo é a regra do núcleo, que grava quando a ligação se cumpriu."},
]


def rodar_pergunta(con, q):
    usa_v1 = "precisa_coluna" in q and q["precisa_coluna"][1] not in cols(con, q["precisa_coluna"][0])
    sql = q["sql_v1"] if usa_v1 else q["sql"]
    sql = sql.replace("{PONTO_NOME}", "mp.nome || ' — ' || pt.nome" if "nome" in cols(con, "ponto_ancoragem") else "mp.nome || ' — ' || pt.apelido")
    cur = con.execute(sql)
    cab = [d[0] for d in cur.description]
    linhas = [list(r) for r in cur.fetchall()]
    texto = json.dumps(linhas, ensure_ascii=False, default=str)
    falhas = [f"falta '{x}'" for x in q.get("deve_ter", []) if x not in texto]
    falhas += [f"não devia ter '{x}'" for x in q.get("nao_deve_ter", []) if x in texto]
    if "n_linhas" in q and len(linhas) != q["n_linhas"]:
        falhas.append(f"{len(linhas)} linhas (esperado {q['n_linhas']})")
    if "primeira_linha_tem" in q and (not linhas or q["primeira_linha_tem"] not in json.dumps(linhas[0], ensure_ascii=False)):
        falhas.append("ordem errada")
    ok = not falhas and not usa_v1
    tabelas = sorted(set(re.findall(r"\b(?:FROM|JOIN)\s+([a-z_]+)", sql)) - {"ctx", "seq", "ultima", "json_each"})
    return {"id": q["id"], "pergunta": q["pergunta"], "sql": sql.strip(), "colunas": cab, "linhas": linhas, "tabelas": tabelas,
            "ok": ok, "falhas": falhas, "nota": q.get("nota_v1") if usa_v1 else q.get("nota")}


def tentar(con, sql, params=()):
    """Tenta uma escrita que uma regra deveria barrar. Devolve (barrou, mensagem). Desfaz sempre."""
    con.execute("SAVEPOINT t")
    try:
        con.execute(sql, params)
        return False, "o banco aceitou"
    except sqlite3.DatabaseError as e:
        return True, str(e)
    finally:
        con.execute("ROLLBACK TO t")
        con.execute("RELEASE t")


def tentar_motivo(con, sql, esperado):
    """Como tentar(), mas só conta se a escrita foi barrada pela regra que se quer testar (achado C-1)."""
    barrou, msg = tentar(con, sql)
    return barrou and esperado in msg, msg


AGORA_T = "'2027-01-20T10:30:00Z', 'at_marcos'"


def contar(con, sql):
    return con.execute(sql).fetchone()[0]


def regras(con):
    R = []

    def add(id_, regra, como, ok, detalhe, quem, nota=""):
        R.append({"id": id_, "regra": regra, "como": como, "ok": ok, "detalhe": detalhe, "quem_garante": quem, "nota": nota})
    tabelas_ = {x for (x,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}

    barrou, msg = tentar_motivo(con, "INSERT INTO ocorrencia (id, rotina_id, periodo, processo_id, criado_em, criado_por_id) "
                                     f"VALUES ('oc_dup', 'rt_prosp', '2027-W03', 'pa_estrut_onb', {AGORA_T})", "ocorrencia.rotina_id, ocorrencia.periodo")
    add("R01", "Uma rotina nunca gera duas ocorrências no mesmo período", "Tentei criar uma 2ª ocorrência da prospecção na semana 3", barrou, msg, "banco (chave única)")
    if "evento_origem_id" in cols(con, "processo_aplicado"):
        barrou, msg = tentar_motivo(con, "INSERT INTO processo_aplicado (id, versao_modelo_id, snapshot, dono_id, estado, ancora, direcao, tipo_prazo, origem, "
                                         "gatilho_id, evento_origem_id, criado_em, criado_por_id) VALUES ('pa_dup', 'mpv_onb_1', '[]', 'ct_x', 'planejado', "
                                         f"'inicio', 'para_frente', 'rigido', 'gatilho', 'gt_onboarding', 'es_0002', {AGORA_T})", "processo_aplicado.gatilho_id")
        add("R02", "O mesmo evento nunca aplica o mesmo gatilho duas vezes", "Tentei aplicar o onboarding de novo para o mesmo pagamento", barrou, msg, "banco (chave única)")
    else:
        barrou, msg = tentar(con, "INSERT INTO processo_aplicado (id, versao_modelo_id, dono_id, estado, gatilho_id) VALUES ('pa_dup', 'mpv_onb_1', 'ct_x', 'planejado', 'gt_onboarding')")
        add("R02", "O mesmo evento nunca aplica o mesmo gatilho duas vezes", "Tentei aplicar o onboarding de novo para o mesmo pagamento", barrou, msg, "—",
            "O processo aplicado não guarda de que evento veio (só dentro de um JSON), então nada impede a duplicata (achado A-2).")
    n = contar(con, "SELECT count(*) FROM processo_aplicado p JOIN projeto pj ON pj.id = p.projeto_id WHERE p.dono_id <> pj.contato_id")
    add("R03", "Processo dentro de um projeto tem o mesmo dono do projeto", "Procurei processos com dono diferente do dono do projeto", n == 0, f"{n} encontrados", "núcleo (caso de uso)",
        "O banco sozinho não consegue garantir isso sem trigger (rejeitado no BM-02). Vira teste do núcleo na fase 3.")
    n = contar(con, "SELECT (SELECT count(*) FROM processo_aplicado p JOIN contato c ON c.id = p.dono_id WHERE c.tipo = 'interno' AND p.area_id IS NULL)"
                    " + (SELECT count(*) FROM tarefa t JOIN contato c ON c.id = t.dono_id WHERE c.tipo = 'interno' AND t.area_id IS NULL)"
                    " + (SELECT count(*) FROM rotina r JOIN contato c ON c.id = r.dono_id WHERE c.tipo = 'interno' AND r.area_id IS NULL)"
                    + (" + (SELECT count(*) FROM entregavel e JOIN contato c ON c.id = e.dono_id WHERE c.tipo = 'interno' AND e.area_id IS NULL)" if "entregavel" in {x for (x,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'")} else ""))
    add("R04", "Trabalho da empresa sempre tem área", "Procurei processos, tarefas e rotinas da empresa sem área", n == 0, f"{n} encontrados", "núcleo (caso de uso)")
    barrou, msg = tentar_motivo(con, "UPDATE proposta SET estado = 'aceita', aceita_em = '2026-12-06T10:00:00' WHERE id = 'pr_x1'", "proposta.oportunidade_id")
    add("R05", "Só uma proposta aceita por oportunidade", "Tentei marcar a versão 1 da Clínica X como aceita também", barrou, msg, "banco (chave única parcial)")
    barrou, msg = tentar_motivo(con, f"INSERT INTO contato (id, tipo, empresa, criado_em, criado_por_id) VALUES ('ct_dup', 'interno', 'Outra empresa', {AGORA_T})", "contato.tipo")
    add("R06", "Existe uma única empresa (contato interno)", "Tentei criar um segundo contato interno", barrou, msg, "banco (chave única parcial)")
    if "lancamento" in {x for (x,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}:
        barrou, msg = tentar(con, "INSERT INTO lancamento (id, tipo, valor, recorrencia_id, periodo) VALUES ('lc_dup', 'receber', 2200, 'rf_y', '2027-01')")
        add("R07", "A mensalidade de um mês nunca é lançada duas vezes", "Tentei lançar de novo a mensalidade de janeiro da Clínica Y", barrou, msg, "banco (chave única)")
    barrou, msg = tentar_motivo(con, f"INSERT INTO item_comercial (id, ordem, descricao, valor, criado_em, criado_por_id) VALUES ('ic_orfao', 1, 'sem dono', 1000, {AGORA_T})",
                                "ck_item_comercial__exatamente_um")
    add("R08", "Item comercial pertence a uma proposta ou a um contrato (exatamente um)", "Tentei criar um item sem proposta e sem contrato", barrou, msg,
        "banco (CHECK)" if barrou else "a decidir na etapa 2",
        "Resolvido com uma restrição CHECK por tabela (item, parcela, link, ocorrência, rotina, nota): é a recomendação para a etapa 2 (achado A-8)." if barrou else
        "O protótipo não tinha a regra \"exatamente um\". Vale também para parcela, link, ocorrência, rotina e nota (achado A-8).")
    barrou, msg = tentar_motivo(con, f"INSERT INTO tarefa (id, versao_modelo_id, estado, modo, criado_em, criado_por_id) VALUES ('tf_orfa', 'mtv_ajuste_1', 'pronta', 'manual', {AGORA_T})",
                                "ck_tarefa__dentro_de_um_processo")
    add("R09", "Tarefa avulsa sempre tem dono", "Tentei criar uma tarefa sem processo e sem dono", barrou, msg,
        "banco (CHECK)" if barrou else "a decidir na etapa 2",
        "Resolvido com a mesma restrição CHECK do R08 (achado A-8)." if barrou else "Mesma situação do R08: \"processo ou dono\" precisa de uma restrição (achado A-8).")
    barrou, msg = tentar(con, "INSERT INTO credencial_acesso (id, tipo, alvo_entidade, alvo_id, segredo_hash, criado_em, criado_por_id) "
                              f"VALUES ('cr_link_teste', 'link_proposta', 'proposta', 'pr_dermasul', 'h_teste', {AGORA_T})")
    add("R10", "Um lead sem conta pode receber o link da proposta", "Tentei criar o link da proposta da Derma Sul, que ainda não tem conta", not barrou,
        msg if barrou else "o banco aceitou", "banco",
        "" if not barrou else "A credencial exigia um ator, e um lead não tem conta: o link da proposta era impossível (achado A-3).")
    sql_r11 = """SELECT count(*) FROM ponto_ancoragem pt JOIN ator a ON a.id = pt.liberado_por_id
WHERE pt.estado IN ('aprovado','liberado_forcado') AND a.tipo <> 'pessoa'"""
    if "acompanhamento_testes" in cols(con, "ponto_ancoragem"):  # D-042: a exceção do sistema, só com testes configurados
        sql_r11 += """ AND NOT (a.tipo = 'sistema' AND pt.estado = 'aprovado'
  AND NOT EXISTS (SELECT 1 FROM item_validacao iv WHERE iv.ponto_id = pt.id)
  AND (EXISTS (SELECT 1 FROM ajuste aj WHERE aj.processo_id = pt.processo_id AND aj.operacao = 'alterar_testes' AND aj.alvo = pt.apelido
               AND json_extract(aj.valor, '$.testes.liberar_sozinho') = 1)
       OR EXISTS (SELECT 1 FROM processo_aplicado pa, json_each(pa.snapshot) sq WHERE pa.id = pt.processo_id
               AND json_extract(sq.value, '$.apelido') = pt.apelido AND json_extract(sq.value, '$.testes.liberar_sozinho') = 1))
  AND pt.acompanhamento_testes IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM json_each(pt.acompanhamento_testes) h WHERE json_extract(h.value, '$.passou') IS NOT 1))"""
    n = contar(con, sql_r11)
    add("R11", "Só uma pessoa libera ponto, ou o sistema num ponto com testes configurados", "Procurei pontos liberados por quem não é pessoa sem testes ligados, com itens manuais ou com algum hook falhando", n == 0, f"{n} encontrados", "núcleo (caso de uso)",
        "Q-016 com a exceção da D-042: os testes vêm desligados e só valem se você configurar no ponto.")
    import os as _os
    _lg = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "modelo_logico", "modelo_logico.json")
    tipos_tab = {t["nome"]: t["tipo"] for t in json.load(open(_lg, encoding="utf-8"))["tabelas"]} if _os.path.exists(_lg) else {}
    todas = [t for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'")]
    sem = [t for t in todas if tipos_tab.get(t, "registro") == "registro" and "excluido_em" not in cols(con, t)]
    so_inclusao = sorted(t for t in todas if tipos_tab.get(t) in ("inclusao", "historico"))
    add("R12", "Nada se apaga de verdade", "Conferi se toda tabela de registro tem 'excluído em' (as outras são só de inclusão: nunca mudam)",
        not sem, f"sem a coluna: {sem}" if sem else f"todas têm; só de inclusão: {len(so_inclusao)}", "banco (estrutura)")
    n = contar(con, "SELECT count(*) FROM tarefa t WHERE NOT EXISTS (SELECT 1 FROM evento_historico h WHERE h.entidade = 'tarefa' AND h.entidade_id = t.id AND h.acao = 'criar')")
    add("R13", "Toda criação fica no histórico", "Procurei tarefas sem o evento de criação", n == 0, f"{n} encontradas", "núcleo (mesma transação)")
    n = contar(con, "SELECT count(*) FROM tarefa WHERE modo = 'ia' AND estado = 'em_andamento' AND (reservada_por_id IS NULL OR reservada_ate IS NULL)")
    add("R14", "Tarefa do agente em andamento está sempre reservada", "Procurei tarefas de IA em andamento sem reserva", n == 0, f"{n} encontradas", "núcleo (escrita condicional, BM-07)")
    tabelas = {x for (x,) in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    if "entregavel" in tabelas:
        barrou, msg = tentar_motivo(con, "INSERT INTO entregavel_pacote (id, entregavel_id, item_comercial_id, relacao_pacote, criado_em, criado_por_id) "
                                         f"VALUES ('ep_teste', 'eg_y_estetica_0118', 'ctr_y_i1', 'extra', {AGORA_T})",
                                    "ck_entregavel_pacote__extra_tem_motivo")
        add("R15", "Todo extra tem um motivo", "Tentei registrar um extra sem motivo", barrou, msg, "banco (CHECK)")
        barrou, msg = tentar_motivo(con, f"INSERT INTO publicacao (id, entregavel_id, rede, criado_em, criado_por_id) VALUES ('pb_teste', 'eg_y_estetica_0118', 'instagram', {AGORA_T})",
                                    "publicacao.entregavel_id")
        add("R16", "Um entregável tem no máximo um complemento de publicação", "Tentei criar uma 2ª publicação para o post de 18/01", barrou, msg, "banco (chave única)")
        barrou, msg = tentar_motivo(con, "INSERT INTO medicao (id, item_comercial_id, tipo, periodo, situacao, criado_em, criado_por_id) "
                                         f"VALUES ('md_teste', 'ctr_y_i1', 'periodo', '2027-01', 'aberta', {AGORA_T})", "medicao.item_comercial_id")
        add("R17", "Um período de um pacote tem um só fechamento", "Tentei abrir uma 2ª medição de janeiro para o pacote da Clínica Y", barrou, msg, "banco (chave única)")
        if "lancamento" in tabelas:
            n = contar(con, "SELECT count(*) FROM ajuste_medicao a WHERE a.decisao = 'cobra' AND NOT EXISTS (SELECT 1 FROM lancamento l WHERE l.ajuste_medicao_id = a.id)")
            add("R18", "Todo extra cobrado no fechamento virou um lançamento", "Procurei ajustes \"cobra\" sem lançamento", n == 0, f"{n} encontrados", "núcleo (mesma transação)")
    if "indicador_mensal" in tabelas:
        barrou, msg = tentar_motivo(con, "INSERT INTO indicador_mensal (id, periodo, indicador, recorte, valor, criado_em, criado_por_id) "
                                         f"VALUES ('im_dup', '2026-12', 'entregues', 'total', 99, {AGORA_T})", "indicador_mensal.periodo, indicador_mensal.indicador")
        add("R20", "Um mês fechado tem um número só por indicador", "Tentei gravar de novo o total de entregues de dezembro", barrou, msg, "banco (chave única parcial)")
    if "paga" in cols(con, "parcela"):
        barrou, msg = tentar_motivo(con, "UPDATE parcela SET paga = 1, paga_em = NULL WHERE id = 'ctr_y_p3'", "ck_parcela__paga_tem_a_data")
        add("R19", "Parcela paga sempre tem a data do pagamento", "Tentei marcar a mensalidade de fevereiro como paga sem data", barrou, msg, "banco (CHECK)")
    if "ligacao_processo" in tabelas_:  # arquitetura do harness (D-048, D-049, D-054), aprovada em 20/12/2026
        barrou, msg = tentar_motivo(con, "INSERT INTO ligacao_processo (id, processo_anterior_id, processo_seguinte_id, tipo, folga_dias, origem, criado_em, criado_por_id, versao_registro) "
                                         f"VALUES ('lp_teste', 'pa_x_iv', 'pa_x_iv', 'termino_inicio', 0, 'ajuste', {AGORA_T}, 1)", "ck_ligacao_processo__um_processo_nao_se_liga")
        n = contar(con, """WITH RECURSIVE cadeia(inicio, atual) AS (
  SELECT processo_anterior_id, processo_seguinte_id FROM ligacao_processo WHERE excluido_em IS NULL
  UNION SELECT c.inicio, l.processo_seguinte_id FROM cadeia c JOIN ligacao_processo l ON l.processo_anterior_id = c.atual AND l.excluido_em IS NULL)
SELECT count(*) FROM cadeia WHERE inicio = atual""")
        add("R21", "Uma ligação entre processos nunca liga um processo a ele mesmo nem forma um ciclo", "Tentei ligar a identidade visual a ela mesma e procurei ciclos nas ligações",
            barrou and n == 0, f"{msg[:80]} · {n} ciclos", "banco (CHECK) e núcleo (sem ciclo)", "D-049: o ciclo depende de várias linhas; o núcleo confere antes de gravar a ligação.")
        barrou, msg = tentar_motivo(con, "UPDATE processo_aplicado SET nivel = -1 WHERE id = 'pa_x_iv'", "ck_processo_aplicado__nivel_nao_negativo")
        n = contar(con, """SELECT count(*) FROM processo_aplicado p
LEFT JOIN tarefa t ON t.id = p.tarefa_origem_id LEFT JOIN processo_aplicado pt ON pt.id = t.processo_id
LEFT JOIN ligacao_processo l ON l.id = p.ligacao_origem_id LEFT JOIN processo_aplicado pl ON pl.id = l.processo_anterior_id
WHERE p.nivel > (SELECT json_extract(valor, '$') FROM configuracao WHERE chave = 'profundidade_max_processos')
   OR (p.origem = 'efeito_de_tarefa' AND p.nivel <> pt.nivel + 1) OR (p.origem = 'ligacao' AND p.nivel <> pl.nivel + 1)
   OR (p.origem NOT IN ('efeito_de_tarefa', 'ligacao') AND p.nivel <> 0)""")
        add("R22", "Camada rasa: quem nasce de efeito ou ligação sobe um nível, até o máximo das Configurações", "Tentei gravar um nível negativo e procurei processos fora da regra do nível",
            barrou and n == 0, f"{msg[:80]} · {n} fora da regra", "banco (CHECK) e núcleo", "D-048: o máximo (profundidade_max_processos, padrão 2) é configuração, por isso não é CHECK (L-24).")
        n = contar(con, """SELECT count(*) FROM tarefa t
LEFT JOIN (SELECT e.tarefa_id, count(*) AS falhas FROM execucao e JOIN ator a ON a.id = e.ator_id AND a.tipo = 'agente'
           WHERE e.resultado = 'falhou' GROUP BY e.tarefa_id) f ON f.tarefa_id = t.id
WHERE coalesce(f.falhas, 0) <> t.tentativas_ia_usadas
   OR (t.tentativas_ia_usadas >= t.tentativas_ia AND t.tentativas_ia_usadas > 0 AND t.modo <> 'manual')
   OR (t.tentativas_ia_usadas > 0 AND t.tentativas_ia_usadas < t.tentativas_ia AND t.modo <> 'ia')""")
        add("R23", "Tarefa que falha volta para a fila em modo IA até esgotar as tentativas, e depois segue em modo manual",
            "Comparei as falhas da IA de cada tarefa com as tentativas usadas e o modo", n == 0, f"{n} fora da regra", "núcleo (caso de uso)",
            "D-054: a Vita falhou na única tentativa e seguiu em modo manual; a pauta do post de 22/01 tinha 2 tentativas, falhou na 1ª e voltou para a fila em modo IA.")

    return R


if __name__ == "__main__":
    con = sqlite3.connect(sys.argv[1])
    con.execute("PRAGMA foreign_keys = ON")
    res = {"perguntas": [rodar_pergunta(con, q) for q in PERGUNTAS], "regras": regras(con)}
    json.dump(res, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1, default=str)
    for q in res["perguntas"]:
        print(("OK  " if q["ok"] else "FALHA ") + q["id"], q["pergunta"], "|", "; ".join(q["falhas"]))
    for r in res["regras"]:
        print(("OK  " if r["ok"] else "FALHA ") + r["id"], r["regra"], "|", r["detalhe"][:90])
