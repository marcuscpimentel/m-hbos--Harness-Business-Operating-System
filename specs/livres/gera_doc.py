from livres import *
o=["# Esquemas livres do mHBOS, versão 2\n\n**Situação:** passo 8, feito em 22/12/2026. A fonte é `livres/livres.py`; os testes, `livres/prova_livres.py`. Este documento é gerado por `livres/gera_doc.py`.\n",
f"Ficam **fora da primeira entrega**. São {len(LIVRES)} prontos para instalar e {len(FICHAS)} só com a ficha. Cada um é um pacote separado (`INSTALACAO.md`), e nenhum essencial depende deles.\n","## Prontos\n\n| Esquema | Para que serve | Precisa de |\n|---|---|---|"]
R=lambda s:s.replace("_"," ").capitalize()
o+=[f"| **{R(n)}** | {x['para_que']} | {', '.join(R(d) for d in x['pecas'][0]['depende']) or 'nada'} |" for n,x in LIVRES.items()]
for n,x in LIVRES.items():
    o.append(f"\n### {R(n)}\n")
    for t in x["pecas"][0]["tabelas"]:
        o.append(f"**{t['rotulo']}** (`{t['nome']}`)\n\n| Campo | Tipo | O que é |\n|---|---|---|"); o+=[f"| `{c['nome']}`{' *' if c.get('obrigatorio') else ''} | {c['tipo']}{' de '+c['aponta'] if c.get('aponta') else ''}{': '+', '.join(c['opcoes']) if c.get('opcoes') else ''} | {c['ajuda']} |" for c in t["campos"]]
        if t["regras"]: o.append("\nRegras: "+"; ".join(f"`{r['regra']}` em {', '.join(str(z) for z in F.campos_da_regra(r))}{' (travada)' if r.get('travada') else ''}" for r in t["regras"])+".")
        o.append("")
    ps=x["pecas"][1:]; o.append("Vem com: "+"; ".join(f"`{p['nome']}` ({p.get('faz') or p['descricao'].split('.')[0]})" for p in ps)+".")
o.append("\n`*` obrigatório.\n\n## Só com a ficha\n\n| Esquema | Guarda | Quando usar |\n|---|---|---|"); o+=[f"| **{k}** | {a} | {b} |" for k,(a,b) in FICHAS.items()]
o.append("""
## Para onde foi cada operação da 1.73

| Operação | Agora |
|---|---|
| Criar o contrato da proposta, ativar | Etapas que gravam em `contrato`; `o_que_falta_no_contrato` confere antes de ativar |
| Pausar, retomar, finalizar, cancelar contrato | Mudança do campo `estado`, com as regras travadas; a decisão é um processo de renovação ou saída |
| Criar os projetos do contrato | Etapa que grava em `projeto`, um por item |
| Fechar medição | Processo com um ponto que decide diferença por diferença |
| Planejar, mudar a situação e registrar entrega | Cadastro de `entregavel`, com as regras dele |
| Aplicar os processos dos serviços | Fluxo que abre um caminho por serviço |
| Abrir reunião, registrar ata | Processo com `perguntas_abertas`, `ultima_reuniao` e uma etapa de ata |
| Fechar mês, refazer fechamento | Processo `fechar_mes`, que vem com Metas e indicadores |

## Para onde foi cada configuração

| Configuração | Agora |
|---|---|
| Métricas do Instagram | Livre em `publicacao.metricas`: a empresa escolhe quais |
| Motivos de extra | Lista editável `motivos_extra` |
| Confirmar aprovação depois de tantos dias | Instrução ou parâmetro do processo de publicar |
| Dia do fechamento | A rotina que começa `fechar_mes` |
| Indicadores ligados | `indicador.ligado` |
| Tipos que viram publicação | Tabela `tipo_que_publica` |
| Redes sociais da empresa e dos clientes, ligadas ou não | `perfil_social.ativo`, por marca |
| Aviso de contrato perto do fim e de medição pronta | Consultas `contratos_perto_do_fim` e `medicoes_prontas`, usadas por um lembrete |

## O que ainda não foi provado

- Avisos e lembretes disparados por data ou por evento, usados por Contratos, Entregas e Medição. A regra está escrita, sem teste no motor.
- A área em que o cliente entra. Aqui estão só os dados; a forma de entrar continua em aberto (Q-060).
""")
open(os.path.join(os.path.dirname(AQUI),"LIVRES.md"),"w").write("\n".join(o)); print(len(o))
