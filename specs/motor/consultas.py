"""As consultas do dia a dia que o motor responde, com a operação que usa cada uma e a pergunta da 1.73 que ela substitui.
São a referência para o adaptador do banco na fase 3. Todas usam índice; a prova confere (conferencia/prova_perguntas.py)."""
NOME = "coalesce(json_extract(p.congelado,'$.nome'),'avulsa') AS processo"
CONSULTAS = {
 "tenho_para_hoje": ("P01", "resumo_do_dia", "O que está aberto para hoje, com o que atrasou", f"""
SELECT 'etapa' AS tipo, e.nome AS o_que, {NOME}, e.prazo, e.quem, e.prazo < :hoje AS atrasada FROM etapa e LEFT JOIN processo_aplicado p ON p.id=e.processo_id
WHERE e.estado IN ('pronta','em_andamento','esperando') AND e.prazo<=:hoje AND e.excluido_em IS NULL
UNION ALL SELECT 'ponto', pt.nome, json_extract(p.congelado,'$.nome'), pt.prazo_validacao, 'pessoa', coalesce(pt.prazo_validacao<:hoje,0) FROM ponto_ancoragem pt JOIN processo_aplicado p ON p.id=pt.processo_id
WHERE pt.estado='aguardando_validacao' AND pt.excluido_em IS NULL ORDER BY 6 DESC, 4 LIMIT :quantidade"""),
 "fila_do_agente": ("P02", "listar_etapas_prontas", "O que está pronto para o agente, na ordem", f"""
SELECT e.id, e.nome, {NOME}, e.prazo, e.prioridade FROM etapa e LEFT JOIN processo_aplicado p ON p.id=e.processo_id
WHERE e.estado='pronta' AND e.quem='agente' AND e.excluido_em IS NULL ORDER BY coalesce(p.tipo_prazo,'')<>'rigido', e.prioridade IS NULL, e.prioridade, e.prazo IS NULL, e.prazo, e.criado_em LIMIT :quantidade"""),
 "pontos_em_aberto": ("P03 e P30", "listar_pontos_pendentes", "As decisões que esperam você, as vencidas primeiro, com o que falta e o preparo", """
SELECT pt.id, pt.nome, json_extract(p.congelado,'$.nome') AS processo, pt.estado, pt.prazo_validacao, coalesce(pt.prazo_validacao<:hoje,0) AS vencido, json_extract(pt.preparo,'$.recomendacao') AS recomendacao,
(SELECT count(*) FROM item_validacao i WHERE i.ponto_id=pt.id) AS itens, (SELECT count(*) FROM item_validacao i WHERE i.ponto_id=pt.id AND i.cumprido=1) AS cumpridos
FROM ponto_ancoragem pt JOIN processo_aplicado p ON p.id=pt.processo_id WHERE pt.estado IN ('aguardando_validacao','parado') AND pt.excluido_em IS NULL ORDER BY vencido DESC, pt.prazo_validacao IS NULL, pt.prazo_validacao LIMIT :quantidade"""),
 "atrasados": ("P10", "listar_pendencias", "O que está atrasado, prazo rígido primeiro", f"""
SELECT e.nome, {NOME}, e.prazo, p.tipo_prazo, CAST(julianday(:hoje)-julianday(e.prazo) AS INT) AS dias FROM etapa e LEFT JOIN processo_aplicado p ON p.id=e.processo_id
WHERE e.estado IN ('pronta','em_andamento','esperando','bloqueada') AND e.prazo<:hoje AND e.excluido_em IS NULL ORDER BY coalesce(p.tipo_prazo,'')<>'rigido', dias DESC LIMIT :quantidade"""),
 "quem_fez_cada_etapa": ("P11", "obter_processo", "Quem fez cada etapa e cada decisão, e quando", """
SELECT * FROM (SELECT h.momento, a.nome AS quem, h.origem, e.nome AS o_que, json_extract(h.diferenca,'$.estado') AS mudanca FROM etapa e JOIN evento_historico h ON h.entidade='etapa' AND h.entidade_id=e.id JOIN ator a ON a.id=h.ator_id WHERE e.processo_id=:processo AND json_extract(h.diferenca,'$.estado') IS NOT NULL
UNION ALL SELECT h.momento, a.nome, h.origem, pt.nome, json_extract(h.diferenca,'$.estado') FROM ponto_ancoragem pt JOIN evento_historico h ON h.entidade='ponto_ancoragem' AND h.entidade_id=pt.id JOIN ator a ON a.id=h.ator_id WHERE pt.processo_id=:processo AND json_extract(h.diferenca,'$.estado') IS NOT NULL) ORDER BY momento LIMIT :quantidade"""),
 "o_que_mudou_desde": ("P12", "o_que_mudou_desde", "O que mudou depois de um momento, por tipo e por autor", """
SELECT h.entidade, h.acao, a.nome AS quem, count(*) AS vezes, max(h.momento) AS ultima FROM evento_historico h CROSS JOIN ator a WHERE h.momento>:desde AND a.id=h.ator_id GROUP BY 1,2,3 ORDER BY ultima DESC LIMIT :quantidade"""),
 "sem_data": ("P13", "listar_pendencias", "O trabalho sem data marcada, pela prioridade", """
SELECT json_extract(p.congelado,'$.nome') AS processo, s.nome AS setor, p.prioridade, p.data_meta FROM processo_aplicado p LEFT JOIN setor s ON s.id=p.setor_id WHERE p.ancora='nenhuma' AND p.estado='planejado' AND p.excluido_em IS NULL ORDER BY p.prioridade LIMIT :quantidade"""),
 "trabalho_do_registro": ("P14, a parte do motor", "obter_registro", "Todo o trabalho sobre um registro, como um cliente. O resto da ficha vem dos esquemas ligados", """
SELECT id, json_extract(congelado,'$.nome') AS processo, estado, resultado, criado_em FROM processo_aplicado WHERE assunto_entidade=:tabela AND assunto_id=:registro AND excluido_em IS NULL ORDER BY criado_em DESC LIMIT :quantidade"""),
 "onde_o_agente_falhou": ("P15", "listar_pendencias", "Onde o agente falhou, o motivo e com quem ficou", f"""
SELECT x.inicio, e.nome, {NOME}, x.motivo_falha, e.quem AS agora_com, e.estado FROM execucao x JOIN ator a ON a.id=x.ator_id AND a.tipo='agente' JOIN etapa e ON e.id=x.etapa_id LEFT JOIN processo_aplicado p ON p.id=e.processo_id WHERE x.resultado='falhou' AND x.inicio>=:desde ORDER BY x.inicio DESC LIMIT :quantidade"""),
 "avisos_depois_de": ("P16", "listar_eventos", "Os avisos depois do último visto", "SELECT ordem, tipo, entidade, entidade_id, dados, criado_em FROM evento_sistema WHERE ordem>:ordem ORDER BY ordem LIMIT :quantidade"),
 "sugestoes_pendentes": ("P17", "listar_pendencias", "As sugestões que esperam você, com o que cada uma mudaria", """
SELECT s.id, s.titulo, s.estado, count(i.id) AS itens, group_concat(json_extract(i.operacao,'$.op'),', ') AS o_que_mudaria FROM item_sugestao i JOIN sugestao s ON s.id=i.sugestao_id WHERE i.estado='pendente' AND i.excluido_em IS NULL GROUP BY s.id ORDER BY s.criado_em DESC LIMIT :quantidade"""),
 "quem_usa": ("P18", "arquivar_peca", "Quem usa uma etapa, um processo, uma função, uma tabela ou uma conexão, na versão que vale", """
SELECT u.dona_entidade, coalesce(mp.nome,fl.nome,me.nome,fn.nome) AS quem_usa, u.onde, coalesce(vp.numero,vf.numero,ve.numero,vn.numero) AS versao FROM uso_peca u
LEFT JOIN versao_modelo_processo vp ON u.dona_entidade='versao_modelo_processo' AND vp.id=u.dona_id LEFT JOIN modelo_processo mp ON mp.id=vp.modelo_id LEFT JOIN versao_fluxo vf ON u.dona_entidade='versao_fluxo' AND vf.id=u.dona_id LEFT JOIN fluxo fl ON fl.id=vf.fluxo_id
LEFT JOIN versao_modelo_etapa ve ON u.dona_entidade='versao_modelo_etapa' AND ve.id=u.dona_id LEFT JOIN modelo_etapa me ON me.id=ve.modelo_id LEFT JOIN versao_funcao vn ON u.dona_entidade='versao_funcao' AND vn.id=u.dona_id LEFT JOIN funcao fn ON fn.id=vn.funcao_id
WHERE u.peca=:peca AND u.peca_nome=:nome AND coalesce(vp.numero=mp.versao_atual,vf.numero=fl.versao_atual,ve.numero=me.versao_atual,vn.numero=fn.versao_atual) LIMIT :quantidade"""),
 "aberto_por_setor": ("P21", "resumo_do_dia", "O que está em aberto, por setor. O corte por serviço vem do esquema da empresa", """
SELECT coalesce(s.nome,'sem setor') AS setor, count(*) AS processos, sum(p.tipo_prazo='rigido') AS com_prazo_rigido FROM processo_aplicado p LEFT JOIN setor s ON s.id=p.setor_id WHERE p.estado IN ('planejado','em_andamento') AND p.excluido_em IS NULL GROUP BY p.setor_id ORDER BY 2 DESC LIMIT :quantidade"""),
 "testes_dos_pontos": ("P27", "obter_ponto", "Que testes rodaram num ponto e o que deu", "SELECT hook, tentativa, passou, motivo, etapas_devolvidas FROM resultado_teste WHERE ponto_id=:ponto ORDER BY criado_em LIMIT :quantidade"),
 "ligacoes_que_podem_comecar": ("P31", "passar_o_tempo", "As ligações que só esperavam a data", "SELECT fluxo_aplicado_id, ligacao, para_lugar, ramo, comeca_em FROM ligacao_aplicada WHERE estado='esperando_data' AND comeca_em<=:hoje AND excluido_em IS NULL ORDER BY comeca_em LIMIT :quantidade"),
}
