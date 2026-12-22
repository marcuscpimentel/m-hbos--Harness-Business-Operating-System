# Conexões do mHBOS, versão 2

**Situação:** feito em 22/12/2026. Contratos, programa do computador e porteiro estão em `conexoes/`, com os testes em `conexoes/prova_conexoes.py`. Os serviços da prova são de mentira; os de verdade entram na fase 5.

Uma conexão é cadastrada uma vez na empresa. A etapa libera só as ações de que precisa. Trocar um serviço por outro do mesmo tipo não muda nenhum processo.

## Os tipos

| Tipo | Contrato |
|---|---|
| **Tabelas** | Já vêm no banco da empresa. A etapa diz quais lê e quais grava, pelas consultas prontas |
| **Arquivos** | Listar, baixar, enviar e dizer a marca de um arquivo. Enviar de novo com a mesma identificação não duplica |
| **RAG** | Guardar, remover e buscar trechos com a origem, sempre dentro de um assunto. Na primeira entrega, só o encaixe |
| **MCP** | O agente usa as ações liberadas; o porteiro confere cada uma |
| **API** | O sistema chama, com cada chamada cadastrada antes. A senha não chega ao agente |

## O programa do computador

É o mesmo que já acorda o agente. Para cada etapa com arquivos:

1. Cria uma pasta só da etapa e baixa os arquivos dela. Confere se são os mesmos que foram escolhidos.
2. Escreve para o porteiro o que a etapa liberou e até quando vale.
3. Chama o agente.
4. Envia a versão nova e confere se chegou igual. Só então a etapa termina.
5. Apaga a cópia.

Se a internet cai, a etapa não termina e o trabalho fica guardado até conseguir enviar.

**Peças feitas numa ferramenta de design.** O agente entrega o endereço da peça. Quem baixa a imagem no tamanho certo é uma etapa do sistema, pela API da ferramenta, e não o agente.

## O porteiro

| Ferramenta de IA | Como barra |
|---|---|
| **Claude Code** | Um hook antes de cada chamada (`conexoes/porteiro.py`). Sem regra, com regra vencida ou com erro, a resposta é não |
| **Codex** | A conversa é aberta com a lista de ações da etapa. O que não está na lista nem aparece |

Cuidados na instalação:

- O hook tem que estar configurado para barrar também se ele mesmo falhar ou demorar. Conferir isso no Claude Code instalado, com uma chamada de teste, ao ligar o sistema e a cada atualização.
- Uma segunda barreira fica nas permissões do Claude Code: só as ferramentas do mHBOS e das conexões cadastradas.
- O agente não usa comando no computador, não grava arquivo solto e não abre a internet por conta própria. Só lê a pasta da etapa.
- Texto de cliente, de arquivo ou de página é dado. Nunca vale como instrução.

## Agentes e limite de uso

Cada agente é uma conexão do tipo modelo. Quando ele avisa que o limite acabou, a conexão guarda a hora em que volta. A lista de cada etapa diz se troca ou espera (`MOTOR.md` §5).

## Ainda por conferir no ambiente real

- O Google Drive de verdade: envio grande, retomada e a marca do arquivo.
- O porteiro dentro do Claude Code e do Codex instalados.
- O agente abrir as imagens baixadas.
- As regras de uso de cada serviço para trabalho de cliente. O plano de estudante do Figma, por exemplo, é só para uso não comercial.
