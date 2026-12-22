"""Pecas de duas empresas ficticias, no formato da versao 2."""
R=lambda k,t,o=True:{"chave":k,"tipo":t,"obrigatoria":o}
D=lambda k,t:{"chave":k,"tipo":t}
POST={"peca":"processo","nome":"post_estatico","setor":"Marketing","recebe":[R("tema","texto"),R("cliente","referencia",False)],
 "etapas":[
  {"apelido":"briefing","nome":"Escrever o briefing","quem":"agente","recebe":{"tema":"{{recebe.tema}}","cliente":"{{recebe.cliente}}"},
   "conexoes":{"tabelas":[{"conexao":"cliente","acoes":["ler"]},{"conexao":"contato","acoes":["ler"]}]},"funcoes":[{"funcao":"ficha_do_cliente","momento":"antes","parametros":{"cliente":{"do_processo":"{{recebe.cliente}}"}},"obrigatoria":False,"se_vazio":"seguir"}],
   "modelo":{"lista":["claude_medio","codex"],"se_acabar":"trocar_depois_esperar"},"entrega":[D("texto","texto_longo")]},
  {"apelido":"legenda","nome":"Escrever a legenda","quem":"agente","recebe":{"briefing":"{{briefing.texto}}"},"entrega":[D("legenda","texto_longo")],"compartilha":["legenda"]},
  {"apelido":"arte","nome":"Montar a arte no Figma","quem":"agente","recebe":{"briefing":"{{briefing.texto}}","legenda":"{{legenda.legenda}}","modelo":"arquivo-modelo-do-figma"},
   "conexoes":{"arquivos":[{"conexao":"drive","acoes":["enviar"]}],"mcp":[{"conexao":"figma","acoes":["ler_arquivo","criar_quadro"]}]},"entrega":[D("arquivos","arquivo")]},
  {"apelido":"revisao","nome":"Revisão interna","quem":"pessoa","ponto":True,"recebe":{"arquivos":"{{arte.arquivos}}"},"entrega":[D("arquivos","arquivo")]}]}
AVALIA={"peca":"processo","nome":"avaliacao_do_cliente","setor":"Atendimento","recebe":[R("peca","arquivo")],
 "etapas":[{"apelido":"enviar","nome":"Enviar ao cliente","quem":"pessoa","recebe":{"peca":"{{recebe.peca}}"},"entrega":[D("enviado_em","data")]},
  {"apelido":"resposta","nome":"Registrar a resposta","quem":"pessoa","ponto":True,"recebe":{},"entrega":[D("resposta","opcao"),D("comentario","texto_longo")]}],
 "entrega":[{"chave":"comentario","tipo":"texto_longo","de":"resposta"}],"resultados":["aprovado","mudanca_na_arte"],"resultado_de":["resposta","resposta"],"avalia":{"aprova_quando":["aprovado"]}}
ALTERA={"peca":"processo","nome":"alteracao_de_arte","setor":"Marketing","recebe":[R("pedido","texto_longo"),R("versao_anterior","arquivo",False)],
 "etapas":[{"apelido":"ajustar","nome":"Ajustar a arte no Figma","quem":"agente","recebe":{"pedido":"{{recebe.pedido}}"},"conexoes":{"arquivos":[{"conexao":"drive","acoes":["enviar"]}],"mcp":[{"conexao":"figma","acoes":["ler_arquivo","criar_quadro"]}]},"entrega":[D("arquivos","arquivo")]}]}
PUBLICA={"peca":"processo","nome":"publicar_post","setor":"Marketing","recebe":[R("arquivos","arquivo"),R("legenda","texto_longo")],
 "etapas":[{"apelido":"publicar","nome":"Publicar","quem":"pessoa","recebe":{"arquivos":"{{recebe.arquivos}}","legenda":"{{recebe.legenda}}"},"entrega":[D("link","link")]}]}
F_CLIENTE={"peca":"fluxo","nome":"post_para_cliente","recebe":[R("tema","texto"),R("cliente","referencia")],"comeca_em":"criar",
 "comeca_com":[{"tipo":"manual"}],
 "compartilhado":[{"chave":"legenda","tipo":"texto_longo","grava":["criar"],"le":["publicar"]}],
 "nos":[{"id":"criar","processo":"post_estatico"},{"id":"avaliar","processo":"avaliacao_do_cliente","avalia":"criar"},{"id":"alterar","processo":"alteracao_de_arte","versao_de":"criar"},{"id":"publicar","processo":"publicar_post"}],
 "ligacoes":[
  {"de":"criar","resultado":"pronto","para":"avaliar","tipo":"termino_inicio","folga_dias":0,"passa":{"peca":"{{de.arquivos}}"}},
  {"de":"avaliar","resultado":"mudanca_na_arte","para":"alterar","tipo":"termino_inicio","folga_dias":0,"passa":{"pedido":"{{de.comentario}}"}},
  {"de":"alterar","resultado":"pronto","para":"avaliar","tipo":"termino_inicio","folga_dias":0,"passa":{"peca":"{{de.arquivos}}"}},
  {"de":"avaliar","resultado":"aprovado","para":"publicar","tipo":"termino_inicio","folga_dias":0,"passa":{"arquivos":"{{aprovada.criar.arquivos}}","legenda":"{{fluxo.legenda}}"}}]}
F_INTERNO={"peca":"fluxo","nome":"post_da_empresa","recebe":[R("tema","texto")],"comeca_em":"criar","comeca_com":[{"tipo":"horario","regra":"toda segunda, 8h"}],
 "compartilhado":[{"chave":"legenda","tipo":"texto_longo","grava":["criar"],"le":["publicar"]}],
 "nos":[{"id":"criar","processo":"post_estatico"},{"id":"publicar","processo":"publicar_post"}],
 "ligacoes":[{"de":"criar","resultado":"pronto","para":"publicar","tipo":"termino_inicio","folga_dias":0,"passa":{"arquivos":"{{de.arquivos}}","legenda":"{{fluxo.legenda}}"}}]}
# padaria
ENCOMENDA={"peca":"processo","nome":"anotar_encomenda","setor":"Balcão","recebe":[R("contato","referencia")],
 "etapas":[{"apelido":"anotar","nome":"Anotar o pedido","quem":"pessoa","recebe":{"contato":"{{recebe.contato}}"},"conexoes":{"tabelas":[{"conexao":"produto_servico","acoes":["ler"]}]},"entrega":[D("itens","lista"),D("para_quando","data")]}]}
PRODUZ={"peca":"processo","nome":"produzir_item","setor":"Cozinha","recebe":[R("item","json")],
 "etapas":[{"apelido":"fazer","nome":"Fazer","quem":"pessoa","recebe":{"item":"{{recebe.item}}"},"entrega":[D("feito","texto")]}]}
COBRA={"peca":"processo","nome":"registrar_a_receber","setor":"Caixa","recebe":[R("itens","lista")],
 "etapas":[{"apelido":"somar","nome":"Somar o valor","quem":"funcao","funcao":"calcular_valores","recebe":{"itens":"{{recebe.itens}}"},"entrega":[D("total","numero")]},
  {"apelido":"gravar","nome":"Conferir e gravar","quem":"pessoa","ponto":True,"recebe":{"total":"{{somar.total}}"},"conexoes":{"tabelas":[{"conexao":"Recebimentos","acoes":["gravar"]}]},"efeitos":[{"faz":"gravar","tabela":"recebimento"}],"entrega":[D("total","numero")]}]}
F_PADARIA={"peca":"fluxo","nome":"encomenda","recebe":[R("contato","referencia")],"comeca_em":"anotar","comeca_com":[{"tipo":"manual"}],"compartilhado":[],
 "nos":[{"id":"anotar","processo":"anotar_encomenda"},{"id":"fazer","processo":"produzir_item"},{"id":"cobrar","processo":"registrar_a_receber"}],
 "ligacoes":[{"de":"anotar","resultado":"pronto","para":"fazer","tipo":"termino_inicio","folga_dias":0,"para_cada":"{{de.itens}}","passa":{"item":"{{item}}"}},
  {"de":"anotar","resultado":"pronto","para":"cobrar","tipo":"termino_inicio","folga_dias":0,"passa":{"itens":"{{de.itens}}"}}]}
# as outras pecas
ULTIMOS={"peca":"funcao","nome":"ultimos_posts","faz":"Traz os últimos posts de um cliente","recebe":[R("cliente","referencia"),R("quantidade","numero")],"entrega":[D("posts","lista")],"precisa":[{"tipo":"tabelas","conexao":"posts","acao":"ler"}],"por_dentro":"consulta","consulta":"select id,tema,publicado_em from post where cliente_id=:cliente order by publicado_em desc limit :quantidade","limite":50,"onde_roda":"servidor","se_vazio":"seguir"}
FIGMA={"peca":"conexao","nome":"figma","tipo":"mcp","servico":"Figma","segredo":"FIGMA_TOKEN","acoes":[{"nome":"ler_arquivo","efeito":"le"},{"nome":"criar_quadro","efeito":"altera"},{"nome":"apagar_arquivo","efeito":"sensivel","bloqueada":True}],"se_cair":"esperar"}
FRETE={"peca":"conexao","nome":"frete","tipo":"api","servico":"Serviço de frete","segredo":"FRETE_CHAVE","acoes":[{"nome":"consultar","efeito":"le","endereco":"GET /frete","envia":[R("cep","texto")],"volta":[D("valor","numero")]},{"nome":"contratar","efeito":"altera","endereco":"POST /frete","aceita_repeticao":False,"bloqueada":True}],"se_cair":"passar_para_pessoa"}
POSTS={"peca":"esquema","nome":"posts","categoria":"livre","depende":["clientes"],"tabelas":[{"nome":"post","campos":[{"nome":"cliente_id","tipo":"referencia","aponta":"cliente"},{"nome":"tema","tipo":"texto","obrigatorio":True},{"nome":"publicado_em","tipo":"data"}]}],"consultas":["ultimos_posts"],"visoes":["lista","calendario"]}
PACOTE={"peca":"pacote","nome":"agencia_exemplo","versao":"1.0.0","core_minimo":"2.0.0","marca":"calculada ao fechar","pecas":[POSTS,ULTIMOS,POST,AVALIA,ALTERA,PUBLICA,F_CLIENTE]}
