"""Cada coluna das 22 tabelas da 1.73: onde está agora, ou por que saiu. O que tem o mesmo nome na tabela nova não aparece aqui."""
ONDE = dict(contrato="contrato", previsao_entregaveis="previsao_entrega", medicao="medicao", medicao_entregavel="medicao_espera", ajuste_medicao="ajuste_medicao", entregavel_pacote="entrega_do_pacote", marca="marca", projeto="projeto", entregavel="entregavel", tipo_entregavel="tipo_entrega", tipo_conteudo="tipo_conteudo", pilar="pilar", regra_alternancia="regra_alternancia", publicacao="publicacao", formulario="formulario", resposta_formulario="resposta_formulario", modelo_pagina="modelo_pagina", comentario="comentario", reuniao="reuniao", decisao="decisao", pergunta_aberta="pergunta_aberta", indicador_mensal="indicador_mensal")
_motor = "SAI: o motor já aponta para o registro, pelo assunto do processo"
DEPARA = {
 "contrato.contato_id": "cliente", "contrato.documento_link": "documento", "contrato.campos_extra": "SAI: a empresa acrescenta campos de verdade ao esquema",
 "previsao_entregaveis.item_comercial_id": "item_contrato", "previsao_entregaveis.tipo_entregavel_id": "tipo", "medicao.item_comercial_id": "item_contrato", "ajuste_medicao.tipo_entregavel_id": "tipo", "entregavel_pacote.item_comercial_id": "item_contrato", "entregavel_pacote.relacao_pacote": "relacao",
 "marca.contato_id": "cliente", "projeto.contato_id": "cliente", "projeto.servico_id": "produto_servico", "tipo_entregavel.servico_padrao_id": "produto_servico",
 "entregavel.dono_id": "cliente", "entregavel.area_id": "setor", "entregavel.servico_id": "produto_servico", "entregavel.tipo_entregavel_id": "tipo", "entregavel.ocorrencia_id": _motor, "entregavel.processo_id": _motor, "entregavel.tarefa_id": _motor, "entregavel.ponto_id": _motor,
 "regra_alternancia.tipo_regra": "regra", "formulario.servico_id": "produto_servico", "modelo_pagina.servico_id": "produto_servico",
 "decisao.contato_id": "sobre", "decisao.projeto_id": "sobre", "decisao.modelo_processo_id": "sobre", "indicador_mensal.recorte_id": "recorte_registro",
}
