# Plano de refatoração do mHBOS para a versão 2

> **Terminado em 22/12/2026.** Fica como registro. O que vale está nos documentos da raiz. Os passos 9 a 11 foram feitos no mesmo dia: contratos, conferência com a 1.73 e documentos.

**Data:** 22/12/2026 · **Parte de:** versão 1.73 · **Chega em:** versão 2.0

## Como ler este plano

A versão 2 é desenhada a partir das peças novas: processos, fluxos, funções, conexões e esquemas. A 1.73 não é o molde. Ela entra como fonte do que ainda serve, e o Anexo E diz o destino de cada parte.

| Parte | O que traz |
|---|---|
| Passos 0 a 11 | O que fazer, em que ordem e como saber que terminou |
| Anexo A | As 37 decisões e as 34 propostas aprovadas |
| Anexo B | O formato de cada peça, com exemplos que rodaram |
| Anexo C | Os 11 esquemas essenciais, campo a campo |
| Anexo D | Funções e consultas da primeira entrega |
| Anexo E | O destino das 71 tabelas, 58 decisões e 185 operações |
| Anexo F | Os testes |

**Se dois documentos discordarem,** vale nesta ordem: o que o usuário disser, o Anexo A, os outros anexos, a 1.73.

## Regras que valem em todos os passos

1. **O motor não conhece negócio.** Nenhuma tabela, operação, tela ou texto do motor cita cliente, post, proposta, contrato ou parecido.
2. **Nada some sem destino escrito.** O que sair fica no histórico, com o motivo.
3. **Tudo é configurado pelo usuário.** O sistema não inventa caminho nem automatiza o que ele não pediu.
4. **Cada passo só começa quando o anterior cumpre o seu "terminou quando".**
5. **Status ao começar e ao terminar cada passo,** em linguagem simples.
6. **Continuidade:** `specs/REFATORACAO_V2.md` guarda o passo atual, o que está pronto, o que falta e o próximo passo exato.
7. **Nada vai para o GitHub antes da aprovação da versão.** O pedido para o Antigravity é escrito só no fim.
8. **O pacote geral não leva dados reais** nem nada de uma empresa específica.

## Visão geral

| Passo | O que sai dele | Conversa com o usuário |
|---|---|---|
| 0. Preparar | 1.73 guardada e inventário completo | |
| 1. Decisões | Decisões novas registradas, antigas ajustadas | |
| 2. Formato das peças | O padrão de cada peça, fechado | **Sim** |
| 3. Motor | O modelo do motor e as regras de execução | |
| 4. Esquemas essenciais | Os 11 esquemas, campo a campo | **Sim** |
| 5. Funções e consultas | O catálogo básico, testado | |
| 6. Conexões | Drive, MCP, agentes e o encaixe do RAG | |
| 7. Instalação e peças adicionais | Como uma empresa nasce e se adapta | |
| 8. Peças prontas da 1.73 | Esquemas livres e modelos gerais, fora do core | |
| 9. Contratos | O que cada operação, API e ferramenta do agente faz | |
| 10. Conferir | Tudo o que a 1.73 tinha está na 2.0 ou tem o motivo de sair | |
| 11. Fechar | Versão 2.0 completa e conferida | **Sim, a aprovação** |

---

## Passo 0. Preparar

**Feito em 22/12/2026.**

**Fazer**
- Guardar a 1.73 inteira em `specs/historico/v1.73/`, sem mudar nada.
- Rodar a bateria de testes da 1.73 e guardar o resultado como comparação.
- Criar `specs/REFATORACAO_V2.md` e `specs/INVENTARIO_V2.md`. O inventário começa com o Anexo E e ganha uma linha para cada decisão técnica (L, F e CT), regra, lembrete, configuração, aviso, tela e documento.

**Terminou quando** cada linha do inventário tem um destino e um passo responsável. Nenhuma linha fica "a ver".

## Passo 1. Registrar as decisões

**Feito em 22/12/2026.**

**Fazer**
- Escrever as 37 decisões e as 34 propostas do Anexo A no `DECISOES.md`, a partir da D-059, com data e motivo.
- Marcar as antigas conforme o Anexo E2: continua, muda em parte, vira esquema, refeita ou sem efeito.
- Registrar o que foi descartado, para não voltar por engano.
- Atualizar o glossário: fluxo, entrega, resultado, função, conexão, esquema, informação compartilhada, porteiro, pacote.
- Atualizar a lista do que não fazer: sai o que virou esquema livre; entram "regra de negócio no motor" e "ligação gravada dentro do processo".
- Responder a Q-089 e a parte da Q-090 que foi decidida.

**Terminou quando** nenhuma decisão válida contradiz o Anexo A.

## Passo 2. Fechar o formato das peças · com o usuário

**Andamento (22/12/2026).** Processo: fechado, com quatro partes (recebe, etapas, entrega, resultados). Cache: fechado, só no fluxo. Etapa: fechada, com a lista do usuário: quem faz, o que recebe, o que entrega, como fazer, modelo de IA, conexões (tabelas, arquivos, RAG, MCP e API) e funções. Fluxo, função, conexão, esquema e pacote: escritos, testados e validados pelo usuário.

**Fazer**
- Conversar sobre o Anexo B, uma peça por vez, com o exemplo do post e o da padaria.
- Ajustar os formatos e rodar de novo os testes do Anexo F.
- Escrever os formatos finais como contratos conferidos por código, no lugar dos formatos de processo da 1.73.
- Escrever a tabela de tradução do formato antigo para o novo: `entradas` vira `recebe`, `saidas` vira `entrega`, `parametros` do processo vira `recebe`, `processos_ligados` vai para o fluxo.

**Terminou quando** os dois exemplos passam, os exemplos errados são recusados com uma mensagem clara e o usuário entende cada peça sem explicação técnica.

## Passo 3. O motor

**Feito em 22/12/2026.** Regras em `MOTOR.md`, tabelas e provas em `motor/`. São 45 tabelas, com duas novas a mais que o previsto: uso de peças e pedidos a serviços de fora.

**Fazer**
- Desenhar o modelo do motor: as tabelas que continuam, com os ajustes, e as novas (Anexo E1).
- Escrever as regras de execução: etapas em ordem, pontos, refazer só antes da entrega, resultado, ligações com os quatro tipos e a folga, espera por todos, um processo para cada item (cada item com as suas versões e a sua informação compartilhada, sem se misturar), versões da entrega, informação compartilhada.
- Tirar o nível, o limite de profundidade, o dono obrigatório e o projeto do processo.
- Escrever a ordem de gravação: arquivo primeiro, depois a conclusão, os efeitos e o histórico juntos.
- Escrever a fila do agente com a lista de substitutos e a espera.
- Rever as 28 decisões L e as 13 F.
- Gerar os modelos lógico e físico e medir de novo as leituras com três anos de histórico.

**Terminou quando** a busca por palavras de negócio no motor não acha nada, o motor roda sem nenhum esquema ligado e o uso diário continua folgado no plano gratuito.

## Passo 4. Os 11 esquemas essenciais · com o usuário

**Andamento (22/12/2026).** Pessoas fechado com o usuário; o lead vira cliente à mão ou quando a proposta é aceita. Venda fechado; as parcelas da proposta aceita passam pela conferência do usuário. Organização fechado. **Passo concluído.**

**Fazer**
- Conversar sobre o Anexo C, um esquema por vez: o que falta, o que sobra, que nome faz mais sentido.
- Conferir cada coluna da 1.73 que vai para um essencial: ou está no esquema novo, ou tem o motivo de sair.
- Separar as regras que podem ser mudadas das travadas, principalmente as de dinheiro.
- Escrever o caminho de lead para cliente, de proposta aceita para recebimentos e de fornecedor que também é cliente.
- Definir as visões que já vêm prontas: funil em quadro, compromissos em calendário, o resto em lista e ficha.
- Testar ligar e desligar cada um, sozinho e combinado.

**Terminou quando** os 11 viram tabelas no mesmo banco, cada dado tem um lugar só e desligar qualquer um não derruba os outros.

## Passo 5. Funções e consultas

**Feito em 22/12/2026.** Catálogo e testador em `FUNCOES.md`. Os processos reais do usuário serviram de teste de cobertura: deles vieram decidir item a item, esperar dias entre etapas e quatro funções novas.

**Fazer**
- Escrever a ficha das 12 funções básicas (Anexo D). Para cada uma, procurar primeiro o que já existe.
- Escrever as consultas prontas dos essenciais e testar cada uma.
- Escrever como a IA ajuda a criar uma consulta ao montar a etapa, e os testes automáticos antes de aprovar.
- Separar as 28 perguntas do protótipo: as que são do motor e as que são de um esquema.
- Definir o que cada função faz quando vem vazia ou falha.

**Terminou quando** toda função tem testes, nenhuma consulta fica sem limite e uma consulta que mistura clientes é recusada.

## Passo 6. Conexões

**Feito em 22/12/2026.** Regras em `CONEXOES.md`, código e testes em `conexoes/`.

**Fazer**
- **Arquivos:** o conector do Drive e o programa do computador, que baixa, envia e apaga a cópia. É o mesmo que já acorda o agente.
- **MCP:** o catálogo de conexões, a liberação por etapa e o porteiro. Conferir como fazer o bloqueio no Claude Code e no Codex.
- **Agentes e modelos:** a lista de substitutos e o aviso de limite.
- **RAG:** só o encaixe, escrito e vazio.
- **Avisos:** continuam como na 1.73.
- **Segurança:** segredos fora do banco, leitura só na pasta de trabalho, texto de cliente nunca tratado como instrução.

**Terminou quando** cada conector tem o seu contrato, e trocar um por outro do mesmo tipo não muda nenhum processo.

## Passo 7. Instalação e peças adicionais

**Feito em 22/12/2026.** Regras em `INSTALACAO.md`, código e testes em `instalacao/`.

**Fazer**
- Escrever como nasce uma empresa: instalação virgem, banco próprio, dados da empresa, essenciais ligados ou desligados.
- Escrever o formato do pacote e como instalar, atualizar e desligar uma peça.
- Escrever a fábrica de tabelas: descrever, conferir, mostrar o efeito, confirmar, criar.
- Escrever como uma melhoria do core chega às empresas já adaptadas.

**Terminou quando** dá para instalar uma peça livre sem mudar nada no core e atualizar o core sem perder a adaptação.

## Passo 8. Guardar o que já foi desenhado como peças adicionais

**Feito em 22/12/2026.** Esquemas em `LIVRES.md` e `livres/`. Modelos em `MODELOS.md` e `modelos/`.

Fica **fora** da primeira entrega, mas nada se perde.

**Fazer**
- Transformar em esquemas livres prontos o que a 1.73 já detalhou: Contratos, Medição, Marcas, Projetos, Entregas, Redes sociais, Formulários e briefings, Área do cliente, Reuniões e decisões, Metas e indicadores.
- Escrever uma ficha curta para os outros 33 livres: para que serve e quando usar.
- Escrever modelos gerais de processo e de etapa, usando como inspiração os processos que o usuário mostrou. Os processos dele são da empresa dele e não entram no mHBOS (D-133).

**Terminou quando** cada tabela e cada regra de negócio da 1.73 está num esquema livre ou tem o motivo de sair.

## Passo 9. Contratos

A 1.73 tinha feito os contratos na fase 2 e eles ainda descrevem o desenho antigo. Este passo refaz só isso.

**Fazer**
- Refazer o catálogo de operações: as 41 que continuam no motor, as 16 novas e as genéricas dos esquemas.
- Refazer a API, as ferramentas do MCP e o canal. O número de ferramentas do agente não cresce com o número de esquemas.
- Rever as 45 decisões CT.

**Não entra:** desenhar telas. É a fase 4 do método, e só começa quando o usuário pedir.

**Terminou quando** toda operação tem quem pode chamar, o que o agente faz e os erros, e nenhuma ferramenta do agente cita negócio.

## Passo 10. Conferir contra a 1.73

**Fazer**
- Conferir o inventário linha por linha: tudo o que a 1.73 tinha está na 2.0 ou tem o motivo de sair.
- Comparar as respostas das perguntas do protótipo com as da 1.73.
- Separar o que é da refatoração do que é das fases seguintes, para nada das fases 0, 3, 4, 5, 6 e 7 parecer feito. O código em Python que existe no pacote é prova do desenho, e não o sistema.

**Não entra:** rodar um mês em duas empresas no ambiente real. Fica para as fases com código.

**Terminou quando** nenhuma linha do inventário está sem resposta.

## Passo 11. Fechar a versão 2.0 · com o usuário

**Fazer**
- Reescrever cada documento do pacote. Os que perderam o sentido vão para o histórico.
- Fazer três revisões separadas: contradições entre documentos, palavras de negócio no motor e a leitura de quem nunca viu o projeto.
- Conferir o inventário linha por linha.
- Escrever o `CHANGELOG.md`, o `ONDE_PARAMOS.md` e o resumo de uma página para o usuário.
- Só depois da aprovação dele, escrever o pedido para o Antigravity subir a versão.

**Terminou quando** o inventário está todo resolvido e o usuário aprovou a versão.

---

## O que pode dar errado

| Risco | Como o plano trata |
|---|---|
| O sistema virar uma plataforma que nunca fica pronta | A primeira entrega é só o core e os essenciais; o resto é peça adicional |
| O core voltar a conhecer negócio aos poucos | Teste automático de palavras em todo passo |
| Algo da 1.73 se perder | Inventário com destino para cada linha, conferido no começo e no fim |
| O bloqueio de ações do MCP não funcionar em alguma ferramenta | Prova no passo 6; se falhar, a ferramenta não recebe ações sensíveis |
| O agente não abrir bem os arquivos do Drive | Prova no passo 6, antes de construir por cima |
| O trabalho parar no meio | Arquivo de continuidade, e cada passo termina com o pacote coerente |


---

# Anexo A. O registro de decisões aprovado

Cópia do documento aprovado pelo usuário em 22/12/2026, às 11h16. Em conflito, ele vale mais que o resto deste plano.

## mHBOS versão 2: registro de decisões

Dec 22, 2026 · @Marcus

**Aprovado por você em 22/12/2026, às 11h16.** Este é o único registro que vale para a versão 2. Reúne as conversas de 21 e 22/12/2026 e parte da versão 1.73. As especificações e o GitHub ainda não mudaram.

Cada decisão sua diz se é **novo**, **alteração** da 1.73 ou **como já está**. O que eu proponho está separado, mais abaixo.

### A versão 2 em poucas linhas

O mHBOS é um motor que executa o que você configurou e não conhece nenhum negócio. Em volta dele ficam os catálogos: processos, esquemas, funções e conectores. Você pega as peças, monta os fluxos, e o motor segue.

> **Post para cliente:** Post estático → Avaliação do cliente → Alteração de arte → Avaliação do cliente → Publicar post

### O que você decidiu

#### O motor

- **V2-01. O motor não conhece o negócio.** Ele só sabe de processos, etapas, pontos de ancoragem, testes, fluxos e de onde vêm os dados de cada etapa. *Alteração: leva a D-058 até o fim.*
- **V2-02. Serve para qualquer empresa.** O mHBOS é o molde. A agência e a Ética são projetos separados, e os dados nunca se misturam. *Como já está, agora escrito como regra.*
- **V2-03. Tudo é configurado antes, por você.** O motor não inventa caminho nem decide nada. *Como já está, reforçado.*
- **V2-04. Tudo é configurável e ajustável,** como um lego. *Como já está, reforçado.*

#### Processos e fluxos

- **V2-05. Todo processo tem uma entrega.** Por padrão, é a da última etapa. No Post estático, é o arquivo do post. *Novo.*
- **V2-06. Alteração é um processo novo.** Cada processo gera uma versão; versão nova pede processo novo. *Novo.*
- **V2-07. A avaliação do cliente é um processo à parte.** É um exemplo seu, e não uma regra para todos: cada processo é personalizado. *Alteração: hoje é um ponto dentro de seis processos.*
- **V2-08. Publicar é sempre um processo próprio.** *Como já está em Publicar e registrar; passa a valer para todos.*
- **V2-09. A ligação fica fora do processo, no fluxo.** O processo não sabe quem vem antes nem depois. *Alteração da D-049.*
- **V2-10. O resultado indica qual ligação seguir,** sempre entre as que você deixou prontas. Resultado sem ligação não começa nada. *Novo.*
- **V2-11. Não há limite** de processos, de corrente nem de níveis. *Alteração: a regra da camada rasa (D-048, item 3) sai.*
- **V2-12. Processos que administram processos são parte do sistema.** O setor estratégico funciona assim. *Alteração: a 1.73 limitava isso.*
- **V2-13. O setor estratégico só faz o que você autorizou.** As tarefas são definidas antes, sem mais poder do que ele precisa. Pode ser gatilho de outro processo, se você configurou. *Como já está, reforçado.*
- **V2-14. As decisões críticas são suas, uma a uma.** Nada de aprovar em lote: cada cliente é diferente. *Como já está.*
- **V2-15. Regra complexa é processo com etapas,** e não código dentro do motor. *Novo.*
- **V2-16. Cada fila de referências é um processo.** Elas não se misturam, e a IA não escolhe referência por projeto. *Novo.*

#### Dados

- **V2-17. Três tipos de fonte:** tabelas, arquivos e busca por sentido (RAG). *Novo.*
- **V2-18. O sistema funciona inteiro sem RAG.** Ele é um conector que se liga se um dia fizer falta. *Novo.*
- **V2-19. A etapa recebe só o que precisa.** Os parâmetros que filtram os dados ficam guardados na etapa. *Alteração: hoje a etapa aponta para um campo ou uma ficha.*
- **V2-20. As consultas ficam prontas antes, fora do motor.** A IA ajuda a escrever. O cliente entra como parâmetro. *Novo.*
- **V2-21. Tabelas se criam pela configuração,** sem programar, e várias etapas e processos usam a mesma. *Novo.*

#### Arquivos

- **V2-22. Os arquivos ficam no Drive.** Na hora de usar, são baixados para o computador. *Como já está, com a transferência como novidade.*

#### Esquemas

- **V2-23. Duas categorias.** Os **essenciais** são os que quase toda empresa usa, vêm com o sistema e têm botão de ligar e desligar. Os **livres** cada empresa escolhe e adapta. *Novo.*
- **V2-24. Clientes, leads e fornecedores são separados.** *Alteração: hoje são um cadastro só, o contato.*
- **V2-25. O comercial entra nos essenciais,** com botão, e precisa ser mais bem trabalhado. *Alteração.*
- **V2-26. Contratos e recebimentos são assuntos diferentes.** Um cliente pode ter vários contratos. *Alteração do catálogo.*
- **V2-27. O que tinha saído do sistema só volta como esquema livre,** desligado até você querer: referências, financeiro completo, satisfação. *Alteração da D-040 e da D-041.*
- **V2-28. Áreas diferentes merecem esquemas diferentes.** Não forçar um padrão único de conhecimento. *Novo.*

#### Funções e agentes

- **V2-29. Existe um catálogo de funções,** e cada etapa usa as que precisar, como as ferramentas de um agente. *Novo.*
- **V2-30. Primeiro se usa o que já existe,** inclusive funções de IA. Só se constrói o que não dá para conseguir pronto. *Novo.*
- **V2-31. Quando acaba o limite de uso,** você deixa configurado: trocar o agente ou o modelo, esperar, ou esperar só se a troca não der certo. *Novo: responde uma parte aberta da Q-090.*

#### Primeira entrega e panorama (22/12, 11h)

- **V2-32. A primeira entrega é só o core, com os esquemas essenciais.** É uma versão geral, que não é de nenhuma empresa e pode ser replicada para qualquer uma. O resto é peça adicional. *Alteração: a D-026 punha no MVP tudo o que foi especificado.*
- **V2-33. Tudo segue um padrão de item, na linha do n8n.** Cada item tem entrada, saída, parâmetros e conexões com dados e com modelos. O processo reúne etapas, e cada etapa tem as suas conexões. *Alteração: as peças já existem na 1.73, mas sem um formato único.*
- **V2-34. Cada empresa nasce de uma instalação virgem,** com o seu próprio banco. Os esquemas viram tabelas dentro desse banco. *Novo.*
- **V2-35. Os arquivos entram por um conector.** Por enquanto, só o Google Drive. S3, Blob Storage e parecidos podem vir depois; agora fica só o espaço aberto. *Como já está, reforçado.*
- **V2-36. Algumas informações precisam durar mais que uma etapa:** no processo inteiro ou entre processos. Só o estritamente essencial e bem configurado. *Novo; o desenho está na P-27.*

* **V2-37. Ferramenta diferente, processo diferente.** Trabalhar com o Figma é um processo; com o Canva, outro. *Novo.*

### O que eu proponho para completar

Propostas minhas, aprovadas por você junto com o documento em 22/12/2026.

#### Processos e fluxos

- **P-01. Refazer dentro do processo continua existindo,** mas só antes da entrega. Na revisão interna, você manda refazer. Depois que a versão saiu, é processo novo.
- **P-02. A alteração não começa do zero.** Recebe a versão anterior, o comentário do cliente e o que já estava bom.
- **P-03. A entrega pode apontar outra etapa,** quando a última não produz o que interessa.
- **P-04. O processo diz só o que precisa receber,** sem dizer de quem. É como o aparelho que diz “110V”. O sistema confere se combina antes de salvar o fluxo.
- **P-05. Os quatro tipos de ligação e a folga em dias continuam,** agora no fluxo. São os que você aprovou no padrão do MS Project.
- **P-06. Fluxo que se repete sem parar** gera um aviso ao salvar, e não um bloqueio.
- **P-07. O processo pode rodar sem cliente.** Vazio quer dizer que é da própria empresa.
- **P-08. O que já está rodando não muda** quando você altera um processo ou um fluxo.
- **P-09. Enviar junto, responder separado.** Os seus processos pedem mandar vários posts de uma vez ao cliente. A mensagem pode levar vários, mas cada post tem a sua avaliação e a sua resposta.

#### Consultas e funções

- **P-10. Consulta e função viram um catálogo só.** A etapa chama, por exemplo, “últimos posts”, com o cliente e a quantidade. Por dentro pode ser uma consulta, um código, um serviço ou uma IA.
- **P-11. As consultas nascem ao montar a etapa.** Você vê o resultado com dados reais e quantos tokens ele ocupa, e aprova.
- **P-12. O sistema testa cada consulta sozinho:** só lê, tem limite, respeita o cliente e não gasta demais do banco. Se a tabela mudar, testa de novo.
- **P-13. Cada função diz o que fazer quando não acha nada:** seguir, avisar ou esperar.
- **P-14. O agente só usa as funções liberadas naquela etapa,** e nunca troca o cliente nem o limite.
- **P-15. Material fixo é um parâmetro fixo da etapa.** Exemplo: o mesmo arquivo-modelo do Figma em todo post. Responde a Q-089, que estava aberta na 1.73.

#### Arquivos

- **P-16. Quem baixa e envia é o programa que já acorda o agente** no seu computador. Ele baixa só os arquivos daquela etapa, sobe a versão nova e apaga a cópia.
- **P-17. Etapa com arquivo só roda com o computador ligado.** As rotinas das 7h e das 19h, na nuvem, não abrem arquivos.
- **P-18. A entrega é a peça inteira.** Um carrossel de 8 imagens é uma versão só, e você aprova o conjunto.
- **P-19. A aprovação vale para aquela versão.** Se o arquivo mudar depois, o sistema percebe e avisa.
- **P-20. A peça lembra de onde veio:** modelo, foto, tema e resultado. Assim dá para saber o que funciona.

#### Esquemas

- **P-21. Clientes, leads e fornecedores dividem uma base comum,** Contatos, com nome e telefone. A mesma pessoa pode ser lead em janeiro e cliente em março sem duplicar.
- **P-22. O comercial se divide em três:** Leads, Negociações e Propostas. O próximo passo aparece na negociação, e as conversas com cada pessoa ficam num lugar só.
- **P-23. Um livre pode apontar para um essencial, nunca o contrário.** Assim, desligar um livre não quebra um essencial.
- **P-24. Desligar não apaga.** Antes, o sistema mostra quais processos e fluxos vão parar.
- **P-25. Regras de dinheiro ficam travadas,** mesmo num esquema livre, como Contratos.
- **P-26. O sistema aprende com as suas correções.** O motivo de uma reprovação pode virar regra, se você aprovar.

#### Informação compartilhada, conectores e instalação

- **P-27. Informação compartilhada, em vez de cache.** Você declara cada item: o nome, quem grava e quem pode ler. Vale só no fluxo (ajustado com você em 22/12, às 11h34), porque dentro do processo as etapas já leem o que as anteriores entregaram. Quando o fluxo termina, ela deixa de valer e fica só no histórico. Guarda o endereço do dado, e não uma cópia, para não ficar velha; textos curtos, como a legenda, podem ir inteiros.
- **P-28. Adaptar uma empresa nunca mexe no core.** Só entram configurações e peças. Assim, uma melhoria no core pode ir para todas as empresas.
- **P-29. A primeira entrega é provada com duas empresas fictícias diferentes,** por exemplo uma padaria e uma agência, com o mesmo core.
- **P-30. Todo conector tem um contrato curto.** O de arquivos: listar, baixar, enviar e conferir a versão. Trocar de serviço é trocar o conector, sem mexer nos processos.

* **P-31. O conector de RAG liga a um serviço de busca pronto.** O contrato é: enviar ou atualizar um documento, remover, e buscar trechos com a origem. Os documentos continuam no Drive. Nada é construído na primeira entrega.
* **P-32. Conexões MCP são geridas em três níveis.** O **catálogo** da empresa diz que conexões existem e o que cada ação faz: só lê, altera ou é sensível. A **etapa** libera as ações de que precisa. O **porteiro** confere cada chamada na hora. Ação nova que aparecer num serviço começa bloqueada.

- **P-33. O que entra na primeira entrega:** o motor com processos e fluxos, os 11 esquemas essenciais, a informação compartilhada, as funções básicas e as consultas prontas, o conector do Drive, o porteiro das conexões MCP e o mecanismo de instalar uma peça adicional. Sem esse mecanismo, a versão geral não se adapta a nenhuma empresa. RAG e outros conectores de arquivo ficam só com o encaixe.
- **P-34. Um usuário só no começo,** como a 1.73 já diz. Mas cada etapa já guarda qual pessoa é a responsável, para uma empresa com equipe não exigir refazer isso.

### Lista de esquemas

Você leu a lista de 54 e disse que, no geral, está boa. Com as suas mudanças, são 58.

**Essenciais (11), todos com botão**

- **Pessoas:** Contatos (base comum), Clientes, Leads, Fornecedores, Equipe
- **Venda:** Produtos e serviços, Negociações, Propostas, Recebimentos
- **Organização:** Compromissos, Documentos

**Livres (47)**

- **Base e vendas:** Marcas, Projetos, Entregas, Prospecção, Objeções, Pedidos, Contratos, Medição
- **Marketing:** Público, Ofertas e mensagens, Redes sociais, Campanhas e anúncios, Site e blog, Listas e envios, Experimentos
- **Design e mídia:** Acervo visual, Sistemas visuais, Mídia e gravações
- **Atendimento:** Formulários e briefings, Atendimento, Satisfação, Agendamentos, Área do cliente
- **Operação:** Estoque, Compras, Equipamentos, Vistorias e campo
- **Conhecimento:** Linguagem, Casos e provas, Normas, Guias e consulta
- **Tecnologia:** Sistemas e versões, Requisitos e testes, Biblioteca de código, Erros resolvidos, Arquitetura, Integrações
- **Estratégia:** Metas e indicadores, Apostas de crescimento, Mercado e concorrentes, Riscos, Reuniões e decisões
- **Administração e pessoas:** Financeiro, Obrigações e vencimentos, Contas e acessos, Recrutamento, Treinamento

### O que foi descartado

Fica registrado para não voltar por engano.

- Guardar os arquivos dentro do sistema
- Decidir vários pontos de uma vez
- Voltar a uma etapa antiga depois da entrega
- Gravar a ligação dentro do processo, em quem entrega ou em quem recebe
- Qualquer limite de níveis ou de corrente entre processos
- Uma função para apagar os dados de uma pessoa
- RAG como parte obrigatória
- O agente cortar ou converter arquivos por conta própria: a sessão dele não tem esse acesso

### O que muda na versão 1.73

| Parte | O que acontece |
| --- | --- |
| Etapas em ordem, pontos, estados, histórico, erros, avisos | Continua |
| Claude Code ou Codex pelo botão | Continua, e ganha a lista de substitutos |
| Arquivos no Drive, pela API | Continua, e ganha a transferência para o computador |
| Ligação entre processos (D-049) | Sai do modelo do processo e vai para o fluxo |
| Camada rasa (D-048, item 3) | Sai, com a configuração e a coluna de nível |
| Dono obrigatório do processo (D-037) | Vira opcional |
| Cadastro único de contato (D-031) | Vira base comum mais Clientes, Leads e Fornecedores |
| Fronteira do sistema (D-040, D-041) | O que ficou fora continua fora do motor; pode existir como esquema livre |
| Tabelas de negócio | Saem do núcleo e viram esquemas |
| Operações, contratos e telas | Precisam ser refeitos para acompanhar |
| Agente sem acesso direto ao banco | Continua proibido |

Na sua lista de 47 processos, seis têm a aprovação do cliente como um ponto próprio e precisam ser divididos: Post estático, Post carrossel, Story, Peça gráfica avulsa, Landing page e Site institucional. Em mais três, o acordo do cliente aparece dentro de outro ponto: Identidade visual, Preparação para vídeo e Estratégia de conteúdo.

### O que ainda está em aberto

**Nada que impeça a refatoração.** O registro está aprovado.

O resto da Q-090 continua como estava na 1.73, sem impedir a versão 2: a máquina na nuvem e como o Codex faz as rotinas.

### O que só a prática prova

- A qualidade do que o agente produz
- Quanto trabalho cabe no seu plano
- O agente abrir bem as imagens baixadas do Drive

### Próximos passos

1. Você lê e corrige este registro.
2. Você aprova, ou diz os números que quer mudar.
3. Eu atualizo a arquitetura e os catálogos de esquemas e de funções, e faço uma conferência geral.
4. Só então escrevo o prompt da refatoração para a versão 2.


---

# Anexo B. O formato das peças


Processo, etapa e informação compartilhada fechados com o usuário em 22/12/2026. As outras peças foram escritas a partir das decisões dele e validadas por ele no mesmo dia. O arquivo `formatos/formatos.schema.json` confere cada peça por código.

## A forma única

Toda peça tem a mesma cara: **nome**, **o que recebe**, **o que entrega**, **parâmetros** e **conexões**. Muda só o que há dentro.

| Peça | Recebe | Entrega | Dentro dela |
|---|---|---|---|
| Etapa | Valores de etapas anteriores, do processo ou do fluxo | Itens com nome e tipo | Quem faz, instruções, funções, conexões |
| Processo | O que precisa para começar | A entrega e um resultado | Etapas e pontos, em ordem |
| Fluxo | O que precisa para começar | O que o último processo entregou | Processos e ligações |
| Função | Parâmetros | Uma resposta | Consulta, código, serviço ou IA |

**De onde vem um valor:** `{{recebe.x}}` (o que o processo recebeu), `{{etapa.x}}` (o que uma etapa anterior entregou), `{{empresa.x}}` (dados da empresa) ou um valor fixo. Só o **fluxo** usa mais quatro, ao passar algo de um processo para outro: `{{de.x}}` (o que o processo anterior entregou), `{{fluxo.x}}` (informação compartilhada), `{{entrega.lugar.x}}` (a última versão da peça que nasceu naquele lugar) e `{{aprovada.lugar.x}}` (a última versão aprovada). O processo não enxerga o fluxo.

**Dentro do processo,** toda etapa lê o que qualquer etapa anterior entregou. Para reaproveitar uma busca, a etapa que buscou entrega o resultado.

**Tipos de valor:** os nove da 1.73 (`texto`, `texto_longo`, `link`, `arquivo`, `data`, `numero`, `lista`, `json`, `referencia`) e mais dois: `opcao` e `sim_nao`. `arquivo` pode ser um conjunto.

## Processo

| Campo | O que é |
|---|---|
| `nome`, `setor`, `versao` | Identificação. A versão sobe a cada mudança; o que roda não muda |
| `recebe` | Cada item tem chave, tipo e se é obrigatório. `assunto` marca o item que diz sobre quem é o trabalho |
| `etapas` | Em ordem. Um ponto de ancoragem é uma etapa com `ponto: true` |
| `agendamento` | Âncora, direção e tipo de prazo padrão |
| `entrega` | Vazia, vale a da última etapa. Pode apontar outra |
| `resultados` | Como ele pode terminar. Padrão: `pronto` |
| `resultado_de` | A etapa e o item que dizem qual foi o resultado |
| `avalia` | Só para quem avalia uma peça: que resultados aprovam a versão |

## Etapa

| Campo | O que é |
|---|---|
| `apelido`, `nome` | Identificação dentro do processo |
| `quem` | `pessoa`, `agente` ou `funcao` |
| `responsavel` | Que pessoa, quando a etapa é de pessoa |
| `depois_de_dias` | Começa tantos dias depois da etapa anterior, como um segundo contato |
| `decide_por_item` | Só no ponto: uma decisão para cada item de uma lista, com as opções e quais exigem motivo |
| `ponto` | É um ponto de ancoragem; mantém itens de validação, foco, prazo e testes da 1.73 |
| `recebe` | De onde vem cada valor |
| `funcoes` | O trabalho pronto que a etapa pode chamar. Uma função pode usar uma conexão, mas só se a etapa a liberou. De cada uma: momento (`antes`, `durante`, `conferencia`), parâmetros com origem, obrigatória ou não, máximo de chamadas, o que fazer se vier vazio, e que processo produz o que falta (`quem_produz`) |
| `conexoes` | O que a etapa pode acessar, em cinco grupos: `tabelas` (banco tabular), `arquivos` (banco de objetos), `rag`, `mcp` e `api`. Em cada uma, as ações liberadas e se é opcional |
| `modelo` | Lista de agentes e modelos, na ordem, e o que fazer quando acabam: `esperar`, `trocar` ou `trocar_depois_esperar` |
| `objetivo`, `instrucoes`, `passos`, `criterios`, `skill` | Como fazer. O passo a passo e os critérios de qualidade são os da 1.73 |
| `duracao_dias`, `contexto`, `tentativas` | Quanto dura, conversa nova ou continuação, e quantas vezes o agente pode tentar |
| `entrega` | Itens com chave e tipo |
| `compartilha` | Que itens entregues o fluxo pode guardar. Sem fluxo, não faz nada |
| `efeitos` | O que o sistema grava ou começa quando a etapa termina |

**Origem de cada parâmetro de função:** `fixo`, `do_processo` ou `do_agente` (só entre as opções dadas). Cliente, campos e limite nunca são do agente.

## Fluxo

| Campo | O que é |
|---|---|
| `recebe` | O que precisa para começar |
| `comeca_com` | Manual, horário ou evento; pode ter mais de um |
| `nos` | Cada processo usado, com um nome próprio. O mesmo processo pode aparecer duas vezes. `espera`: `todos` aguarda um de cada lado; `todos_os_itens` aguarda todos os itens de uma lista. `versao_de` diz de que peça ele faz a versão nova. `avalia` diz que peça ele avalia |
| `comeca_em` | O primeiro |
| `ligacoes` | De quem, em que resultado, para quem, tipo, folga em dias, o que passa e `para_cada` item de uma lista |
| `compartilhado` | Cada item: chave, tipo, quem grava e quem lê. Vale até o fim do fluxo. Quando o fluxo cuida de vários itens ao mesmo tempo, cada um tem o seu valor e as suas versões |

**Conferido ao salvar:** o resultado existe; quem recebe tem tudo o que é obrigatório; os tipos combinam; quem lê ou grava informação compartilhada está autorizado. Uma volta sem decisão de pessoa só gera aviso.

**Tipos de ligação:** `termino_inicio`, `inicio_inicio`, `termino_termino` e `inicio_termino`. O resultado só se aplica quando a ligação parte do término.

## Entrega

| Campo | O que é |
|---|---|
| `peca`, `versao` | O lugar onde a peça nasceu, e 1, 2, 3… |
| `processo` | O processo que a produziu |
| `itens` | Os valores entregues |
| `arquivos` | Todos os arquivos da peça, com o id no Drive e a marca de conferência |
| `situacao` | `pronta`, `aprovada`, `mudanca_pedida` ou `substituida` |
| `veio_de` | Modelo, foto, tema e versão anterior |

## Função

| Campo | O que é |
|---|---|
| `nome`, `faz`, `versao` | Identificação |
| `recebe`, `entrega` | Com tipos |
| `precisa` | As conexões e ações que usa. Vazio quando não usa nenhuma |
| `por_dentro` | `consulta`, `codigo`, `servico` ou `ia` |
| `age_fora` | Se muda algo em outro serviço. Se muda, leva chave de repetição |
| `onde_roda` | `servidor`, `servico` ou `computador` |
| `custo` | Gratuita, ou com limite de gasto |
| `se_vazio` | `seguir`, `avisar` ou `esperar` |

**Teste de uma consulta antes de aprovar:** só lê; só as tabelas declaradas; tem limite; não lê campo sigiloso; o resultado não muda quando os dados de outros clientes mudam; não passa do teto de linhas lidas. O usuário vê o resultado com dados reais e o tamanho em tokens.

## Conexão

| Campo | O que é |
|---|---|
| `nome`, `servico` | Por exemplo, `figma` |
| `tipo` | Na etapa: `tabelas`, `arquivos`, `rag`, `mcp` ou `api`. No sistema: `modelo` e `aviso` |
| `segredo` | O nome do segredo guardado; nunca o valor |
| `acoes` | Cada uma: `le`, `altera` ou `sensivel`. Ação nova começa bloqueada |
| `estado` | Funcionando ou não, e quando foi testada |
| `se_cair` | Tentar outra, esperar ou passar para uma pessoa |

| Tipo | O que o conector precisa saber fazer |
|---|---|
| `tabelas` | Ler e gravar nas tabelas dos esquemas ligados, com os filtros guardados na etapa |
| `arquivos` | Listar, baixar, enviar, conferir a versão |
| `rag` | Enviar ou atualizar documento, remover, buscar trechos com a origem |
| `mcp` | Listar ações; cada chamada passa pelo porteiro |
| `api` | Chamar um serviço de fora. Cada chamada é cadastrada antes: endereço, o que envia, o que volta e se lê, altera ou é sensível. Quem chama é o sistema; a senha não chega ao agente. Se altera algo, leva chave de repetição; se o serviço não aceita (`aceita_repeticao: false`), o sistema não repete sozinho e avisa |
| `modelo` | Começar uma etapa, receber o resultado, avisar que o limite acabou |
| `aviso` | Enviar uma mensagem, uma vez só |

## Esquema

| Campo | O que é |
|---|---|
| `nome`, `categoria`, `versao` | `essencial` ou `livre` |
| `depende` | Esquemas obrigatórios. Um essencial nunca depende de um livre |
| `tabelas` | Campos, regras e o que não repete. Regra `travada` não pode ser tirada |
| `consultas` | As que já vêm prontas |
| `visoes` | Lista, ficha, quadro, calendário, galeria |
| `ligado` | O botão |

**Mudança num esquema em uso:** acrescentar é livre; tirar um campo só esconde; trocar o tipo cria um campo novo. Antes de desligar, o sistema mostra que processos e fluxos param.

## Pacote

O que se instala por cima do core: esquemas livres, funções, conexões, processos e fluxos, cada um com a sua versão. Não leva dados, segredos nem mudança no core. Cada peça vai inteira dentro dele. Diz a versão mínima do core (`core_minimo`) e tem uma marca que mostra se foi alterado depois de fechado. Como instalar e atualizar: `INSTALACAO.md`.

## Do formato da 1.73 para o novo

| Na 1.73 | Na versão 2 |
|---|---|
| Modelo de Tarefa, dentro da sequência | Etapa |
| `entradas` | `recebe` da etapa |
| `saidas` | `entrega` da etapa |
| `parametros` do processo | `recebe` do processo |
| `{{t1.saidas.x}}` | `{{apelido.x}}` |
| `{{parametros.x}}` | `{{recebe.x}}` |
| `{{fonte.caminho}}` | Uma função, com os parâmetros guardados na etapa |
| `modo_padrao` (`manual`, `ia`) | `quem` (`pessoa`, `agente`, `funcao`) |
| `modelo_ia` | `modelo`, com a lista e o que fazer quando acaba |
| `ferramentas` | `conexoes` |
| Item da sequência com `"tipo": "ponto"` | Etapa com `ponto: true` |
| `processos_ligados` | Ligações do fluxo |
| `dono`, `projeto` | Saem; se precisar, o processo recebe um cliente |


## Exemplo completo: post para cliente

Estes são os arquivos que rodaram na prova. Os nomes são de uma empresa fictícia.

### Processo Post estático

```json
{
 "peca": "processo",
 "nome": "post_estatico",
 "setor": "Marketing",
 "recebe": [
  {
   "chave": "tema",
   "tipo": "texto",
   "obrigatoria": true
  },
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": false
  }
 ],
 "etapas": [
  {
   "apelido": "briefing",
   "nome": "Escrever o briefing",
   "quem": "agente",
   "recebe": {
    "tema": "{{recebe.tema}}",
    "cliente": "{{recebe.cliente}}"
   },
   "conexoes": {
    "tabelas": [
     {
      "conexao": "cliente",
      "acoes": [
       "ler"
      ]
     },
     {
      "conexao": "contato",
      "acoes": [
       "ler"
      ]
     }
    ]
   },
   "funcoes": [
    {
     "funcao": "ficha_do_cliente",
     "momento": "antes",
     "parametros": {
      "cliente": {
       "do_processo": "{{recebe.cliente}}"
      }
     },
     "obrigatoria": false,
     "se_vazio": "seguir"
    }
   ],
   "modelo": {
    "lista": [
     "claude_medio",
     "codex"
    ],
    "se_acabar": "trocar_depois_esperar"
   },
   "entrega": [
    {
     "chave": "texto",
     "tipo": "texto_longo"
    }
   ]
  },
  {
   "apelido": "legenda",
   "nome": "Escrever a legenda",
   "quem": "agente",
   "recebe": {
    "briefing": "{{briefing.texto}}"
   },
   "entrega": [
    {
     "chave": "legenda",
     "tipo": "texto_longo"
    }
   ],
   "compartilha": [
    "legenda"
   ]
  },
  {
   "apelido": "arte",
   "nome": "Montar a arte no Figma",
   "quem": "agente",
   "recebe": {
    "briefing": "{{briefing.texto}}",
    "legenda": "{{legenda.legenda}}",
    "modelo": "arquivo-modelo-do-figma"
   },
   "conexoes": {
    "arquivos": [
     {
      "conexao": "drive",
      "acoes": [
       "enviar"
      ]
     }
    ],
    "mcp": [
     {
      "conexao": "figma",
      "acoes": [
       "ler_arquivo",
       "criar_quadro"
      ]
     }
    ]
   },
   "entrega": [
    {
     "chave": "arquivos",
     "tipo": "arquivo"
    }
   ]
  },
  {
   "apelido": "revisao",
   "nome": "Revisão interna",
   "quem": "pessoa",
   "ponto": true,
   "recebe": {
    "arquivos": "{{arte.arquivos}}"
   },
   "entrega": [
    {
     "chave": "arquivos",
     "tipo": "arquivo"
    }
   ]
  }
 ]
}
```

### Processo Avaliação do cliente

```json
{
 "peca": "processo",
 "nome": "avaliacao_do_cliente",
 "setor": "Atendimento",
 "recebe": [
  {
   "chave": "peca",
   "tipo": "arquivo",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "enviar",
   "nome": "Enviar ao cliente",
   "quem": "pessoa",
   "recebe": {
    "peca": "{{recebe.peca}}"
   },
   "entrega": [
    {
     "chave": "enviado_em",
     "tipo": "data"
    }
   ]
  },
  {
   "apelido": "resposta",
   "nome": "Registrar a resposta",
   "quem": "pessoa",
   "ponto": true,
   "recebe": {},
   "entrega": [
    {
     "chave": "resposta",
     "tipo": "opcao"
    },
    {
     "chave": "comentario",
     "tipo": "texto_longo"
    }
   ]
  }
 ],
 "entrega": [
  {
   "chave": "comentario",
   "tipo": "texto_longo",
   "de": "resposta"
  }
 ],
 "resultados": [
  "aprovado",
  "mudanca_na_arte"
 ],
 "resultado_de": [
  "resposta",
  "resposta"
 ],
 "avalia": {
  "aprova_quando": [
   "aprovado"
  ]
 }
}
```

### Processo Alteração de arte

```json
{
 "peca": "processo",
 "nome": "alteracao_de_arte",
 "setor": "Marketing",
 "recebe": [
  {
   "chave": "pedido",
   "tipo": "texto_longo",
   "obrigatoria": true
  },
  {
   "chave": "versao_anterior",
   "tipo": "arquivo",
   "obrigatoria": false
  }
 ],
 "etapas": [
  {
   "apelido": "ajustar",
   "nome": "Ajustar a arte no Figma",
   "quem": "agente",
   "recebe": {
    "pedido": "{{recebe.pedido}}"
   },
   "conexoes": {
    "arquivos": [
     {
      "conexao": "drive",
      "acoes": [
       "enviar"
      ]
     }
    ],
    "mcp": [
     {
      "conexao": "figma",
      "acoes": [
       "ler_arquivo",
       "criar_quadro"
      ]
     }
    ]
   },
   "entrega": [
    {
     "chave": "arquivos",
     "tipo": "arquivo"
    }
   ]
  }
 ]
}
```

### Processo Publicar post

```json
{
 "peca": "processo",
 "nome": "publicar_post",
 "setor": "Marketing",
 "recebe": [
  {
   "chave": "arquivos",
   "tipo": "arquivo",
   "obrigatoria": true
  },
  {
   "chave": "legenda",
   "tipo": "texto_longo",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "publicar",
   "nome": "Publicar",
   "quem": "pessoa",
   "recebe": {
    "arquivos": "{{recebe.arquivos}}",
    "legenda": "{{recebe.legenda}}"
   },
   "entrega": [
    {
     "chave": "link",
     "tipo": "link"
    }
   ]
  }
 ]
}
```

### Fluxo Post para cliente

```json
{
 "peca": "fluxo",
 "nome": "post_para_cliente",
 "recebe": [
  {
   "chave": "tema",
   "tipo": "texto",
   "obrigatoria": true
  },
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "comeca_em": "criar",
 "comeca_com": [
  {
   "tipo": "manual"
  }
 ],
 "compartilhado": [
  {
   "chave": "legenda",
   "tipo": "texto_longo",
   "grava": [
    "criar"
   ],
   "le": [
    "publicar"
   ]
  }
 ],
 "nos": [
  {
   "id": "criar",
   "processo": "post_estatico"
  },
  {
   "id": "avaliar",
   "processo": "avaliacao_do_cliente",
   "avalia": "criar"
  },
  {
   "id": "alterar",
   "processo": "alteracao_de_arte",
   "versao_de": "criar"
  },
  {
   "id": "publicar",
   "processo": "publicar_post"
  }
 ],
 "ligacoes": [
  {
   "de": "criar",
   "resultado": "pronto",
   "para": "avaliar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "peca": "{{de.arquivos}}"
   }
  },
  {
   "de": "avaliar",
   "resultado": "mudanca_na_arte",
   "para": "alterar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "pedido": "{{de.comentario}}"
   }
  },
  {
   "de": "alterar",
   "resultado": "pronto",
   "para": "avaliar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "peca": "{{de.arquivos}}"
   }
  },
  {
   "de": "avaliar",
   "resultado": "aprovado",
   "para": "publicar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "arquivos": "{{aprovada.criar.arquivos}}",
    "legenda": "{{fluxo.legenda}}"
   }
  }
 ]
}
```

### Fluxo Post da empresa

```json
{
 "peca": "fluxo",
 "nome": "post_da_empresa",
 "recebe": [
  {
   "chave": "tema",
   "tipo": "texto",
   "obrigatoria": true
  }
 ],
 "comeca_em": "criar",
 "comeca_com": [
  {
   "tipo": "horario",
   "regra": "toda segunda, 8h"
  }
 ],
 "compartilhado": [
  {
   "chave": "legenda",
   "tipo": "texto_longo",
   "grava": [
    "criar"
   ],
   "le": [
    "publicar"
   ]
  }
 ],
 "nos": [
  {
   "id": "criar",
   "processo": "post_estatico"
  },
  {
   "id": "publicar",
   "processo": "publicar_post"
  }
 ],
 "ligacoes": [
  {
   "de": "criar",
   "resultado": "pronto",
   "para": "publicar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "arquivos": "{{de.arquivos}}",
    "legenda": "{{fluxo.legenda}}"
   }
  }
 ]
}
```

## Segundo exemplo: encomenda de uma padaria

O mesmo motor, sem nenhuma mudança.

### Processo Anotar encomenda

```json
{
 "peca": "processo",
 "nome": "anotar_encomenda",
 "setor": "Balcão",
 "recebe": [
  {
   "chave": "contato",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "anotar",
   "nome": "Anotar o pedido",
   "quem": "pessoa",
   "recebe": {
    "contato": "{{recebe.contato}}"
   },
   "conexoes": {
    "tabelas": [
     {
      "conexao": "produto_servico",
      "acoes": [
       "ler"
      ]
     }
    ]
   },
   "entrega": [
    {
     "chave": "itens",
     "tipo": "lista"
    },
    {
     "chave": "para_quando",
     "tipo": "data"
    }
   ]
  }
 ]
}
```

### Processo Produzir item

```json
{
 "peca": "processo",
 "nome": "produzir_item",
 "setor": "Cozinha",
 "recebe": [
  {
   "chave": "item",
   "tipo": "json",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "fazer",
   "nome": "Fazer",
   "quem": "pessoa",
   "recebe": {
    "item": "{{recebe.item}}"
   },
   "entrega": [
    {
     "chave": "feito",
     "tipo": "texto"
    }
   ]
  }
 ]
}
```

### Processo Registrar a receber

```json
{
 "peca": "processo",
 "nome": "registrar_a_receber",
 "setor": "Caixa",
 "recebe": [
  {
   "chave": "itens",
   "tipo": "lista",
   "obrigatoria": true
  }
 ],
 "etapas": [
  {
   "apelido": "somar",
   "nome": "Somar o valor",
   "quem": "funcao",
   "funcao": "calcular_valores",
   "recebe": {
    "itens": "{{recebe.itens}}"
   },
   "entrega": [
    {
     "chave": "total",
     "tipo": "numero"
    }
   ]
  },
  {
   "apelido": "gravar",
   "nome": "Conferir e gravar",
   "quem": "pessoa",
   "ponto": true,
   "recebe": {
    "total": "{{somar.total}}"
   },
   "conexoes": {
    "tabelas": [
     {
      "conexao": "Recebimentos",
      "acoes": [
       "gravar"
      ]
     }
    ]
   },
   "efeitos": [
    {
     "faz": "gravar",
     "tabela": "recebimento"
    }
   ],
   "entrega": [
    {
     "chave": "total",
     "tipo": "numero"
    }
   ]
  }
 ]
}
```

### Fluxo Encomenda

```json
{
 "peca": "fluxo",
 "nome": "encomenda",
 "recebe": [
  {
   "chave": "contato",
   "tipo": "referencia",
   "obrigatoria": true
  }
 ],
 "comeca_em": "anotar",
 "comeca_com": [
  {
   "tipo": "manual"
  }
 ],
 "compartilhado": [],
 "nos": [
  {
   "id": "anotar",
   "processo": "anotar_encomenda"
  },
  {
   "id": "fazer",
   "processo": "produzir_item"
  },
  {
   "id": "cobrar",
   "processo": "registrar_a_receber"
  }
 ],
 "ligacoes": [
  {
   "de": "anotar",
   "resultado": "pronto",
   "para": "fazer",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "para_cada": "{{de.itens}}",
   "passa": {
    "item": "{{item}}"
   }
  },
  {
   "de": "anotar",
   "resultado": "pronto",
   "para": "cobrar",
   "tipo": "termino_inicio",
   "folga_dias": 0,
   "passa": {
    "itens": "{{de.itens}}"
   }
  }
 ]
}
```

## Exemplos das outras peças

### Função Últimos posts

```json
{
 "peca": "funcao",
 "nome": "ultimos_posts",
 "faz": "Traz os últimos posts de um cliente",
 "recebe": [
  {
   "chave": "cliente",
   "tipo": "referencia",
   "obrigatoria": true
  },
  {
   "chave": "quantidade",
   "tipo": "numero",
   "obrigatoria": true
  }
 ],
 "entrega": [
  {
   "chave": "posts",
   "tipo": "lista"
  }
 ],
 "precisa": [
  {
   "tipo": "tabelas",
   "conexao": "posts",
   "acao": "ler"
  }
 ],
 "por_dentro": "consulta",
 "consulta": "select id,tema,publicado_em from post where cliente_id=:cliente order by publicado_em desc limit :quantidade",
 "limite": 50,
 "onde_roda": "servidor",
 "se_vazio": "seguir"
}
```

### Conexão por MCP

```json
{
 "peca": "conexao",
 "nome": "figma",
 "tipo": "mcp",
 "servico": "Figma",
 "segredo": "FIGMA_TOKEN",
 "acoes": [
  {
   "nome": "ler_arquivo",
   "efeito": "le"
  },
  {
   "nome": "criar_quadro",
   "efeito": "altera"
  },
  {
   "nome": "apagar_arquivo",
   "efeito": "sensivel",
   "bloqueada": true
  }
 ],
 "se_cair": "esperar"
}
```

### Conexão por API

```json
{
 "peca": "conexao",
 "nome": "frete",
 "tipo": "api",
 "servico": "Serviço de frete",
 "segredo": "FRETE_CHAVE",
 "acoes": [
  {
   "nome": "consultar",
   "efeito": "le",
   "endereco": "GET /frete",
   "envia": [
    {
     "chave": "cep",
     "tipo": "texto",
     "obrigatoria": true
    }
   ],
   "volta": [
    {
     "chave": "valor",
     "tipo": "numero"
    }
   ]
  },
  {
   "nome": "contratar",
   "efeito": "altera",
   "endereco": "POST /frete",
   "aceita_repeticao": false,
   "bloqueada": true
  }
 ],
 "se_cair": "passar_para_pessoa"
}
```

### Esquema Posts

```json
{
 "peca": "esquema",
 "nome": "posts",
 "categoria": "livre",
 "depende": [
  "clientes"
 ],
 "tabelas": [
  {
   "nome": "post",
   "campos": [
    {
     "nome": "cliente_id",
     "tipo": "referencia",
     "aponta": "cliente"
    },
    {
     "nome": "tema",
     "tipo": "texto",
     "obrigatorio": true
    },
    {
     "nome": "publicado_em",
     "tipo": "data"
    }
   ]
  }
 ],
 "consultas": [
  "ultimos_posts"
 ],
 "visoes": [
  "lista",
  "calendario"
 ]
}
```

### Pacote

```json
{
 "peca": "pacote",
 "nome": "agencia_exemplo",
 "versao": "1.0.0",
 "core_minimo": "2.0.0",
 "marca": "calculada ao fechar",
 "pecas": [
  {
   "peca": "esquema",
   "nome": "posts",
   "categoria": "livre",
   "depende": [
    "clientes"
   ],
   "tabelas": [
    {
     "nome": "post",
     "campos": [
      {
       "nome": "cliente_id",
       "tipo": "referencia",
       "aponta": "cliente"
      },
      {
       "nome": "tema",
       "tipo": "texto",
       "obrigatorio": true
      },
      {
       "nome": "publicado_em",
       "tipo": "data"
      }
     ]
    }
   ],
   "consultas": [
    "ultimos_posts"
   ],
   "visoes": [
    "lista",
    "calendario"
   ]
  },
  {
   "peca": "funcao",
   "nome": "ultimos_posts",
   "faz": "Traz os últimos posts de um cliente",
   "recebe": [
    {
     "chave": "cliente",
     "tipo": "referencia",
     "obrigatoria": true
    },
    {
     "chave": "quantidade",
     "tipo": "numero",
     "obrigatoria": true
    }
   ],
   "entrega": [
    {
     "chave": "posts",
     "tipo": "lista"
    }
   ],
   "precisa": [
    {
     "tipo": "tabelas",
     "conexao": "posts",
     "acao": "ler"
    }
   ],
   "por_dentro": "consulta",
   "consulta": "select id,tema,publicado_em from post where cliente_id=:cliente order by publicado_em desc limit :quantidade",
   "limite": 50,
   "onde_roda": "servidor",
   "se_vazio": "seguir"
  },
  {
   "peca": "processo",
   "nome": "post_estatico",
   "setor": "Marketing",
   "recebe": [
    {
     "chave": "tema",
     "tipo": "texto",
     "obrigatoria": true
    },
    {
     "chave": "cliente",
     "tipo": "referencia",
     "obrigatoria": false
    }
   ],
   "etapas": [
    {
     "apelido": "briefing",
     "nome": "Escrever o briefing",
     "quem": "agente",
     "recebe": {
      "tema": "{{recebe.tema}}",
      "cliente": "{{recebe.cliente}}"
     },
     "conexoes": {
      "tabelas": [
       {
        "conexao": "cliente",
        "acoes": [
         "ler"
        ]
       },
       {
        "conexao": "contato",
        "acoes": [
         "ler"
        ]
       }
      ]
     },
     "funcoes": [
      {
       "funcao": "ficha_do_cliente",
       "momento": "antes",
       "parametros": {
        "cliente": {
         "do_processo": "{{recebe.cliente}}"
        }
       },
       "obrigatoria": false,
       "se_vazio": "seguir"
      }
     ],
     "modelo": {
      "lista": [
       "claude_medio",
       "codex"
      ],
      "se_acabar": "trocar_depois_esperar"
     },
     "entrega": [
      {
       "chave": "texto",
       "tipo": "texto_longo"
      }
     ]
    },
    {
     "apelido": "legenda",
     "nome": "Escrever a legenda",
     "quem": "agente",
     "recebe": {
      "briefing": "{{briefing.texto}}"
     },
     "entrega": [
      {
       "chave": "legenda",
       "tipo": "texto_longo"
      }
     ],
     "compartilha": [
      "legenda"
     ]
    },
    {
     "apelido": "arte",
     "nome": "Montar a arte no Figma",
     "quem": "agente",
     "recebe": {
      "briefing": "{{briefing.texto}}",
      "legenda": "{{legenda.legenda}}",
      "modelo": "arquivo-modelo-do-figma"
     },
     "conexoes": {
      "arquivos": [
       {
        "conexao": "drive",
        "acoes": [
         "enviar"
        ]
       }
      ],
      "mcp": [
       {
        "conexao": "figma",
        "acoes": [
         "ler_arquivo",
         "criar_quadro"
        ]
       }
      ]
     },
     "entrega": [
      {
       "chave": "arquivos",
       "tipo": "arquivo"
      }
     ]
    },
    {
     "apelido": "revisao",
     "nome": "Revisão interna",
     "quem": "pessoa",
     "ponto": true,
     "recebe": {
      "arquivos": "{{arte.arquivos}}"
     },
     "entrega": [
      {
       "chave": "arquivos",
       "tipo": "arquivo"
      }
     ]
    }
   ]
  },
  {
   "peca": "processo",
   "nome": "avaliacao_do_cliente",
   "setor": "Atendimento",
   "recebe": [
    {
     "chave": "peca",
     "tipo": "arquivo",
     "obrigatoria": true
    }
   ],
   "etapas": [
    {
     "apelido": "enviar",
     "nome": "Enviar ao cliente",
     "quem": "pessoa",
     "recebe": {
      "peca": "{{recebe.peca}}"
     },
     "entrega": [
      {
       "chave": "enviado_em",
       "tipo": "data"
      }
     ]
    },
    {
     "apelido": "resposta",
     "nome": "Registrar a resposta",
     "quem": "pessoa",
     "ponto": true,
     "recebe": {},
     "entrega": [
      {
       "chave": "resposta",
       "tipo": "opcao"
      },
      {
       "chave": "comentario",
       "tipo": "texto_longo"
      }
     ]
    }
   ],
   "entrega": [
    {
     "chave": "comentario",
     "tipo": "texto_longo",
     "de": "resposta"
    }
   ],
   "resultados": [
    "aprovado",
    "mudanca_na_arte"
   ],
   "resultado_de": [
    "resposta",
    "resposta"
   ],
   "avalia": {
    "aprova_quando": [
     "aprovado"
    ]
   }
  },
  {
   "peca": "processo",
   "nome": "alteracao_de_arte",
   "setor": "Marketing",
   "recebe": [
    {
     "chave": "pedido",
     "tipo": "texto_longo",
     "obrigatoria": true
    },
    {
     "chave": "versao_anterior",
     "tipo": "arquivo",
     "obrigatoria": false
    }
   ],
   "etapas": [
    {
     "apelido": "ajustar",
     "nome": "Ajustar a arte no Figma",
     "quem": "agente",
     "recebe": {
      "pedido": "{{recebe.pedido}}"
     },
     "conexoes": {
      "arquivos": [
       {
        "conexao": "drive",
        "acoes": [
         "enviar"
        ]
       }
      ],
      "mcp": [
       {
        "conexao": "figma",
        "acoes": [
         "ler_arquivo",
         "criar_quadro"
        ]
       }
      ]
     },
     "entrega": [
      {
       "chave": "arquivos",
       "tipo": "arquivo"
      }
     ]
    }
   ]
  },
  {
   "peca": "processo",
   "nome": "publicar_post",
   "setor": "Marketing",
   "recebe": [
    {
     "chave": "arquivos",
     "tipo": "arquivo",
     "obrigatoria": true
    },
    {
     "chave": "legenda",
     "tipo": "texto_longo",
     "obrigatoria": true
    }
   ],
   "etapas": [
    {
     "apelido": "publicar",
     "nome": "Publicar",
     "quem": "pessoa",
     "recebe": {
      "arquivos": "{{recebe.arquivos}}",
      "legenda": "{{recebe.legenda}}"
     },
     "entrega": [
      {
       "chave": "link",
       "tipo": "link"
      }
     ]
    }
   ]
  },
  {
   "peca": "fluxo",
   "nome": "post_para_cliente",
   "recebe": [
    {
     "chave": "tema",
     "tipo": "texto",
     "obrigatoria": true
    },
    {
     "chave": "cliente",
     "tipo": "referencia",
     "obrigatoria": true
    }
   ],
   "comeca_em": "criar",
   "comeca_com": [
    {
     "tipo": "manual"
    }
   ],
   "compartilhado": [
    {
     "chave": "legenda",
     "tipo": "texto_longo",
     "grava": [
      "criar"
     ],
     "le": [
      "publicar"
     ]
    }
   ],
   "nos": [
    {
     "id": "criar",
     "processo": "post_estatico"
    },
    {
     "id": "avaliar",
     "processo": "avaliacao_do_cliente",
     "avalia": "criar"
    },
    {
     "id": "alterar",
     "processo": "alteracao_de_arte",
     "versao_de": "criar"
    },
    {
     "id": "publicar",
     "processo": "publicar_post"
    }
   ],
   "ligacoes": [
    {
     "de": "criar",
     "resultado": "pronto",
     "para": "avaliar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "peca": "{{de.arquivos}}"
     }
    },
    {
     "de": "avaliar",
     "resultado": "mudanca_na_arte",
     "para": "alterar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "pedido": "{{de.comentario}}"
     }
    },
    {
     "de": "alterar",
     "resultado": "pronto",
     "para": "avaliar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "peca": "{{de.arquivos}}"
     }
    },
    {
     "de": "avaliar",
     "resultado": "aprovado",
     "para": "publicar",
     "tipo": "termino_inicio",
     "folga_dias": 0,
     "passa": {
      "arquivos": "{{aprovada.criar.arquivos}}",
      "legenda": "{{fluxo.legenda}}"
     }
    }
   ]
  }
 ]
}
```


---

# Anexo C. Os 11 esquemas essenciais

São 20 tabelas e 142 campos, além das colunas padrão do modelo lógico (id, quem criou, quando, versão, exclusão lógica). Rascunho para conversar com o usuário no passo 4: os campos vieram da 1.73 e do que ele pediu.


## 1. Contatos

A base comum de pessoas e empresas. Não depende de nenhum outro.


### `contato`

Uma pessoa ou empresa, uma vez só.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `tipo` | opção: pessoa, empresa | sim | Pessoa ou empresa |
| `nome` | texto |  | Nome |
| `empresa` | texto |  | Nome da empresa, quando ela não tem cadastro próprio |
| `trabalha_em` | → `contato` |  | A empresa onde a pessoa trabalha, quando ela tem cadastro. Uma clínica pode ter a dona e a recepcionista |
| `documento` | texto |  | CPF ou CNPJ. Sigiloso: não vai para o agente |
| `endereco` | texto longo |  | Endereço, para entrega, visita ou contrato |
| `telefone` | texto |  | Telefone |
| `email` | texto |  | E-mail |
| `instagram` | texto |  | Perfil |
| `observacoes` | texto longo |  | Observações |

**Regras:** Precisa de ao menos um identificador: nome, empresa, telefone, e-mail ou Instagram; Ninguém trabalha em si mesmo; Telefone, e-mail ou documento repetido gera aviso, e não bloqueio: uma família pode dividir o telefone.

### `contato_etiqueta`

Etiquetas livres.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | O contato |
| `etiqueta` | texto | sim | A etiqueta |

**Não repete:** contato+etiqueta.

### `conversa`

Toda conversa com a pessoa, num lugar só.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Com quem |
| `quando` | data hora | sim | Quando |
| `meio` | opção: ligacao, mensagem, reuniao, email, outro | sim | Por onde |
| `resumo` | texto longo | sim | O que foi dito |
| `origem` | qualquer registro |  | Sobre o quê: uma negociação, uma proposta… |

## 2. Clientes

Quem compra. Depende de Contatos.


### `cliente`

O papel de cliente de um contato.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `situacao` | opção: ativo, ex_cliente | sim | Situação |
| `desde` | data |  | Cliente desde |
| `ficha` | texto longo |  | O que os processos precisam saber dele |

**Não repete:** contato.

## 3. Leads

Quem pode vir a comprar. Depende de Contatos.


### `lead`

O papel de lead de um contato.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `origem` | uma opção da lista origens lead |  | De onde veio, de uma lista que a empresa edita |
| `indicado_por` | → `contato` |  | Quem indicou |
| `interesse` | texto longo |  | O que procura |
| `situacao` | opção: novo, em_conversa, convertido, descartado | sim | Situação |
| `motivo_descarte` | texto longo |  | Por que saiu |
| `convertido_em` | data |  | Quando virou cliente |

**Regras:** Descartado exige o motivo; Convertido exige a data.

**Não repete:** contato, entre os não encerrados.

## 4. Fornecedores

De quem a empresa compra. Depende de Contatos.


### `fornecedor`

O papel de fornecedor de um contato.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `fornece` | texto longo |  | O que fornece |
| `condicoes` | texto longo |  | Prazo, forma de pagamento |
| `situacao` | opção: ativo, inativo | sim | Situação |

**Não repete:** contato.

## 5. Equipe

Quem trabalha na empresa. Depende de Contatos.


### `pessoa_equipe`

Uma pessoa da equipe.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Quem é |
| `funcao` | texto |  | O que faz |
| `setor` | → motor `setor` |  | Em que setor |
| `ator` | → motor `ator` |  | O usuário dela no sistema, se tiver |
| `inicio` | data |  | Desde quando |
| `fim` | data |  | Até quando. Vazio: trabalha hoje |

**Regras:** Fim não pode ser antes do início.

**Não repete:** contato, entre quem trabalha hoje.

## 6. Produtos e serviços

O que a empresa vende. Não depende de nenhum outro.


### `produto_servico`

Um item do catálogo.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome |
| `tipo` | opção: produto, servico | sim | Produto ou serviço |
| `descricao` | texto longo |  | Descrição |
| `preco` | dinheiro |  | Preço de referência |
| `unidade` | texto |  | Unidade: peça, kg, hora, mês |
| `categoria` | uma opção da lista categorias produto |  | Para agrupar o catálogo |
| `fluxo_padrao` | → motor `fluxo` |  | O fluxo que começa quando é vendido |
| `ativo` | sim ou não | sim | Está no catálogo |

**Regras:** Preço não pode ser negativo; Desativar não mexe no que já foi vendido.

**Não repete:** nome, entre os ativos.

## 7. Negociações

O funil de vendas. Depende de Contatos.


### `funil`

Um funil.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome |
| `ordem` | inteiro | sim | Posição |
| `ativo` | sim ou não | sim | Aparece na tela |

### `etapa_funil`

Uma coluna do funil.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `funil` | → `funil` | sim | O funil |
| `nome` | texto | sim | Nome da coluna |
| `ordem` | inteiro | sim | Posição |
| `probabilidade` | inteiro |  | Chance de fechar, de 0 a 100 |
| `dias_ate_parado` | inteiro |  | Dias sem atividade até destacar |

**Regras:** Probabilidade de 0 a 100.

**Não repete:** funil+nome.

### `negociacao`

Uma venda em andamento.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Com quem |
| `funil` | → `funil` | sim | Em que funil |
| `etapa` | → `etapa_funil` |  | Em que coluna, só enquanto aberta |
| `titulo` | texto | sim | Resumo |
| `produto_servico` | → `produto_servico` |  | O que a pessoa quer, se for do catálogo |
| `responsavel` | → motor `ator` |  | Quem cuida |
| `valor_estimado` | dinheiro |  | Valor esperado |
| `situacao` | opção: aberta, ganha, perdida | sim | Situação |
| `motivo_perda` | uma opção da lista motivos perda |  | Por que perdeu, de uma lista que a empresa edita |
| `perda_detalhe` | texto longo |  | Explicação da perda |
| `fechada_em` | data hora |  | Quando ganhou ou perdeu |
| `ultima_atividade_em` | data hora |  | Para destacar as paradas |
| `proximo_passo` | texto |  | O que falta fazer |
| `proximo_passo_em` | data |  | Para quando |

**Regras:** Aberta está numa etapa; fechada, não; A etapa é do mesmo funil; Fechada exige a data; Perdida exige o motivo.

## 8. Propostas

O que foi oferecido. Depende de Contatos.


### `modelo_condicoes`

Condições prontas para reusar.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome, como 50/50 |
| `conteudo` | json | sim | Itens e parcelas |

### `proposta`

Uma versão de proposta.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` | sim | Para quem |
| `negociacao` | → `negociacao` |  | De que negociação, se houver |
| `grupo` | texto | sim | Junta as versões da mesma proposta |
| `versao` | inteiro | sim | Número da versão |
| `estado` | opção: rascunho, enviada, aceita, recusada, substituida | sim | Situação |
| `titulo` | texto | sim | Título |
| `escopo` | texto longo |  | O que está incluso |
| `prazo_entrega` | texto |  | Prazo, em texto |
| `desconto` | dinheiro |  | Desconto no total |
| `mostrar_valores_por_item` | sim ou não | sim | Mostra o valor de cada item |
| `condicoes` | → `modelo_condicoes` |  | Condições usadas |
| `validade` | data |  | Até quando vale |
| `enviada_em` | data hora |  | Quando foi enviada |
| `aceita_em` | data hora |  | Quando foi aceita |
| `aceita_como` | texto |  | Quem aceitou e como |

**Regras:** Aceita exige a data; Enviada exige a data; Só a última versão enviada pode ser aceita; Proposta enviada não muda; mudança é versão nova; Vencida pode ser aceita, mas o sistema avisa antes; Se a soma das parcelas não bate com a dos itens, o sistema avisa antes de enviar.

**Não repete:** grupo+versao; grupo, entre as aceitas.

### `item_proposta`

Um item da proposta.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `proposta` | → `proposta` | sim | A proposta |
| `ordem` | inteiro | sim | Posição |
| `produto_servico` | → `produto_servico` |  | Do catálogo, se houver |
| `descricao` | texto | sim | O que é |
| `quantidade` | decimal | sim | Quantidade |
| `valor_unitario` | dinheiro |  | Valor de cada um |
| `valor` | dinheiro | sim | Valor da linha |
| `periodicidade` | texto |  | Por mês, por exemplo; só informa |

**Regras:** Quantidade maior que zero; Com valor unitário, a linha é a quantidade vezes o valor (travada).

### `parcela_proposta`

Uma parcela oferecida.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `proposta` | → `proposta` | sim | A proposta |
| `ordem` | inteiro | sim | Posição |
| `descricao` | texto | sim | Entrada, saldo… |
| `valor` | dinheiro | sim | Valor |
| `prazo` | data |  | Vencimento |

### `abertura_proposta`

Cada vez que o cliente abriu.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `proposta` | → `proposta` | sim | A proposta |
| `quando` | data hora | sim | Quando |
| `dispositivo` | texto |  | Celular, computador… |

## 9. Recebimentos

O que tem a receber e o que entrou. Não depende de nenhum outro.


### `recebimento`

Um valor a receber.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `contato` | → `contato` |  | De quem |
| `origem` | qualquer registro |  | De onde veio: proposta, contrato, pedido |
| `ordem` | inteiro |  | Posição entre as parcelas |
| `descricao` | texto | sim | Entrada, mensalidade, encomenda |
| `valor` | dinheiro | sim | Valor |
| `vence_em` | data |  | Vencimento; vazio enquanto espera algo |
| `situacao` | opção: aberto, recebido, cancelado | sim | Situação. Vencido é calculado pela data |
| `recebido_em` | data |  | Quando entrou |
| `forma` | uma opção da lista formas recebimento |  | Pix, cartão, dinheiro |
| `motivo_cancelamento` | texto longo |  | Por que não será cobrado |

**Regras:** Recebido exige a data (travada); Só você marca como recebido (travada); Valor não pode ser negativo (travada); Cancelado exige o motivo (travada); Pagou só uma parte: o recebimento se divide em dois, e a soma não muda (travada).

## 10. Compromissos

Reuniões, visitas e prazos. Não depende de nenhum outro.


### `compromisso`

Um compromisso.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `titulo` | texto | sim | Título |
| `situacao` | opção: marcado, realizado, cancelado, faltou | sim | Situação. Faltou = a pessoa não veio |
| `descricao` | texto longo |  | Descrição |
| `inicio` | data hora | sim | Início |
| `fim` | data hora |  | Fim |
| `dia_inteiro` | sim ou não | sim | Dia inteiro |
| `fuso` | texto | sim | Fuso |
| `recorrencia` | texto |  | Regra de repetição, a mesma do Google Agenda |
| `lembretes` | json |  | Lembretes |
| `participantes` | json |  | Participantes |
| `local_ou_link` | texto |  | Local ou link |
| `contato` | → `contato` |  | Com quem |
| `responsavel` | → motor `ator` |  | Quem da empresa vai |
| `origem` | qualquer registro |  | Sobre o quê: um processo, uma negociação… |
| `excecao_de` | → `compromisso` |  | Quando só um dia de uma série mudou: a série |
| `dia_original` | data |  | O dia da série que este substitui |
| `id_externo` | texto |  | Id na agenda externa |

**Regras:** Fim não pode ser antes do início; A exceção diz a série e o dia, e não se repete; Dois compromissos no mesmo horário só geram aviso; Prazo de etapa não é compromisso: o calendário mostra os dois, cada um no seu lugar.

**Não repete:** id_externo; série+dia.

## 11. Documentos

Papéis, pastas e links da empresa. Não depende de nenhum outro.


### `documento`

Um documento, pasta ou link.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `titulo` | texto | sim | Título |
| `tipo` | opção: documento, pasta, design, outro | sim | Que tipo |
| `categoria` | uma opção da lista categorias documento |  | Alvará, contrato, nota…, de uma lista que a empresa edita |
| `descricao` | texto |  | Descrição |
| `arquivo` | → motor `arquivo` |  | O arquivo no Drive |
| `endereco` | link |  | Ou um link |
| `contato` | → `contato` |  | De quem |
| `origem` | qualquer registro |  | De que registro |
| `vence_em` | data |  | Vencimento, como o de um alvará |
| `substitui` | → `documento` |  | O documento antigo que este renova |
| `sigiloso` | sim ou não | sim | Não vai para o agente |
| `principal` | sim ou não | sim | O principal do tipo |

**Regras:** Precisa do arquivo ou do link; Renovado não vence mais: vale o novo.

**Não repete:** substitui.

### `modelo_pastas`

Uma estrutura de pastas pronta.

| Campo | Tipo | Obrigatório | O que é |
|---|---|---|---|
| `nome` | texto | sim | Nome |
| `arvore` | json | sim | As pastas, com marcadores como {contato}, {ano} e {mes}. Quem cria é uma etapa de um processo |

**Ligações que atravessam esquemas.** Propostas usa Negociações e Produtos e serviços só se estiverem ligados. Recebimentos, Compromissos e Documentos usam Contatos só se estiver ligado. O campo fica vazio quando o outro está desligado.


## O que um essencial faz com o outro

Cada reação aparece na tela do esquema e pode ser desligada.

- **Quando a proposta é aceita, o contato vira cliente e o lead aberto fica como convertido.** Precisa de: Propostas, Clientes.
- **Quando a proposta é aceita, a negociação dela fica como ganha.** Precisa de: Propostas, Negociações.

---

# Anexo D. Funções e consultas da primeira entrega

## Funções básicas (16)

| Função | O que faz | Parâmetros | De onde vem |
|---|---|---|---|
| `consultar` | Lê uma tabela com filtro, ordem e limite | tabela, campos, filtros, ordem, limite | Construir |
| `gravar` | Cria ou altera um registro, como efeito da etapa | tabela, campos | Construir |
| `agenda` | Os compromissos de um período, com as séries abertas | de, até | Biblioteca de datas |
| `calcular_datas` | Soma dias corridos ou úteis | data, dias, úteis, feriados | Construída e testada |
| `calcular_valores` | Soma, maior, menor e quantos; divide sem perder centavo | itens, conta, campo | Construída e testada |
| `comparar_listas` | O que faltou e o que sobrou entre o previsto e o realizado | duas listas, por qual campo | Construída e testada |
| `agrupar_e_somar` | Totais por grupo | itens, por, campo | Construída e testada |
| `achar_repetidos` | Separa quem é novo de quem já existe | novos, conhecidos, por quais campos | Construída e testada |
| `o_que_falta` | Que campos de um registro estão vazios | registro, campos | Construída e testada |
| `preencher_modelo` | Preenche um texto pronto e recusa se faltar um dado | modelo, dados | Construída e testada |
| `conferir_texto` | Tamanho, palavras proibidas e obrigatórias | texto, máximo, mínimo, palavras | Construída e testada |
| `importar_planilha` | Linhas soltas viram registros; as com erro ficam separadas | arquivo, colunas, obrigatórias | Construída e testada |
| `baixar_arquivos` | Traz os arquivos da etapa para o computador | quais | API do serviço de arquivos |
| `enviar_arquivos` | Leva a versão nova e registra a marca de cada arquivo | arquivos, pasta | API do serviço de arquivos |
| `conferir_arquivo` | Se o arquivo mudou desde a aprovação | arquivo | API do serviço de arquivos |
| `criar_pastas` | Cria uma estrutura de pastas | modelo, destino | API do serviço de arquivos |

## Consultas prontas dos essenciais (18)

Todas rodaram na prova. A SQL fica no adaptador do banco, e não no motor.

| Consulta | O que traz | Parâmetros | Se vier vazia |
|---|---|---|---|
| `ficha_do_cliente` | A ficha de um cliente | cliente | esperar |
| `ficha_do_contato` | Os dados de um contato | contato | esperar |
| `conversas_com` | As últimas conversas com uma pessoa | contato, quantidade | seguir |
| `leads_abertos` | Leads que ainda não viraram cliente | quantidade | seguir |
| `pessoas_da_empresa` | Quem trabalha numa empresa cadastrada | contato, quantidade | seguir |
| `ja_e_conhecido` | Se o contato já é cliente, lead ou fornecedor | contato | seguir |
| `quadro_do_funil` | As negociações abertas de um funil, por etapa | funil, quantidade | seguir |
| `negociacoes_paradas` | Negociações sem atividade além do prazo da etapa | hoje, quantidade, fuso | seguir |
| `por_que_perdemos` | Quantas negociações se perderam por cada motivo, num período | de, ate, fuso, quantidade | seguir |
| `proposta_atual` | A última versão de uma proposta | grupo | esperar |
| `itens_da_proposta` | Os itens de uma versão | proposta, quantidade | esperar |
| `a_receber` | O que está em aberto, do mais antigo ao mais novo | quantidade | seguir |
| `vencidos` | O que venceu e não entrou | hoje, quantidade | seguir |
| `recebido_no_periodo` | Quanto entrou num período | de, ate | seguir |
| `agenda_do_periodo` | Os compromissos de um período, com as séries que podem cair nele. A função `agenda` calcula os dias de cada série | de, ate, quantidade | seguir |
| `documentos_vencendo` | Documentos que vencem até uma data | ate, quantidade | seguir |
| `catalogo_ativo` | O que a empresa vende hoje | quantidade | avisar |
| `equipe_do_setor` | Quem trabalha num setor | setor, quantidade | seguir |

<details><summary>SQL de cada consulta</summary>

- `ficha_do_cliente`: `select c.id, k.nome, k.empresa, c.situacao, c.ficha from cliente c join contato k on k.id=c.contato_id where c.id=:cliente and c.excluido_em is null limit 1`
- `ficha_do_contato`: `select id, tipo, nome, empresa, telefone, email, instagram, observacoes from contato where id=:contato and excluido_em is null limit 1`
- `conversas_com`: `select quando, meio, resumo from conversa where contato_id=:contato and excluido_em is null order by quando desc limit :quantidade`
- `leads_abertos`: `select l.id, coalesce(k.nome,k.instagram,k.telefone,k.email) nome, k.empresa, l.origem, l.interesse, l.situacao from lead l join contato k on k.id=l.contato_id where l.situacao in ('novo','em_conversa') and l.excluido_em is null order by l.rowid limit :quantidade`
- `pessoas_da_empresa`: `select id, nome, telefone, email from contato where trabalha_em_id=:contato and excluido_em is null order by nome limit :quantidade`
- `ja_e_conhecido`: `select 'cliente' papel, id from cliente where contato_id=:contato and excluido_em is null union all select 'lead', id from lead where contato_id=:contato and excluido_em is null union all select 'fornecedor', id from fornecedor where contato_id=:contato and excluido_em is null limit 10`
- `quadro_do_funil`: `select e.nome etapa, n.titulo, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, n.valor_estimado, n.proximo_passo, n.proximo_passo_em from negociacao n join etapa_funil e on e.id=n.etapa_id join contato k on k.id=n.contato_id where n.funil_id=:funil and n.situacao='aberta' and n.excluido_em is null order by e.ordem, n.proximo_passo_em limit :quantidade`
- `negociacoes_paradas`: `select n.titulo, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, e.nome etapa, n.ultima_atividade_em from negociacao n join etapa_funil e on e.id=n.etapa_id join contato k on k.id=n.contato_id where n.situacao='aberta' and n.excluido_em is null and e.dias_ate_parado is not null and julianday(:hoje)-julianday(date(n.ultima_atividade_em,:fuso))>e.dias_ate_parado limit :quantidade`
- `por_que_perdemos`: `select motivo_perda, count(*) quantas, coalesce(sum(valor_estimado),0) valor from negociacao where situacao='perdida' and date(fechada_em,case when length(fechada_em)>10 then :fuso else '+0 hours' end) between :de and :ate and excluido_em is null group by motivo_perda order by quantas desc limit :quantidade`
- `proposta_atual`: `select id, versao, estado, titulo, escopo, validade from proposta where grupo=:grupo and excluido_em is null order by versao desc limit 1`
- `itens_da_proposta`: `select i.ordem, i.descricao, i.quantidade, i.valor, p.nome catalogo from item_proposta i left join produto_servico p on p.id=i.produto_servico_id where i.proposta_id=:proposta and i.excluido_em is null order by i.ordem limit :quantidade`
- `a_receber`: `select r.descricao, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, r.valor, r.vence_em from recebimento r left join contato k on k.id=r.contato_id where r.situacao='aberto' and r.excluido_em is null order by r.vence_em is null, r.vence_em limit :quantidade`
- `vencidos`: `select r.id, r.descricao, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, r.valor, r.vence_em from recebimento r left join contato k on k.id=r.contato_id where r.situacao='aberto' and r.vence_em<:hoje and r.excluido_em is null order by r.vence_em limit :quantidade`
- `recebido_no_periodo`: `select count(*) quantos, coalesce(sum(valor),0) total from recebimento where situacao='recebido' and excluido_em is null and recebido_em between :de and :ate limit 1`
- `agenda_do_periodo`: `select c.id, c.inicio, c.titulo, coalesce(k.empresa,k.nome,k.instagram,k.telefone,k.email) nome, c.local_ou_link, c.recorrencia, c.excecao_de_id, c.dia_original, c.situacao from compromisso c left join contato k on k.id=c.contato_id where c.excluido_em is null and c.inicio<:ate and (c.inicio>=:de or c.recorrencia is not null or c.dia_original>=substr(:de,1,10)) order by c.inicio limit :quantidade`
- `documentos_vencendo`: `select titulo, tipo, vence_em from documento where vence_em is not null and vence_em<=:ate and excluido_em is null and id not in (select substitui_id from documento where substitui_id is not null) order by vence_em limit :quantidade`
- `catalogo_ativo`: `select id, nome, tipo, preco, unidade from produto_servico where ativo=1 and excluido_em is null order by nome limit :quantidade`
- `equipe_do_setor`: `select k.nome, p.funcao from pessoa_equipe p join contato k on k.id=p.contato_id where p.setor_id=:setor and p.fim is null and p.excluido_em is null limit :quantidade`

</details>


## O que acontece com o catálogo anterior (5 + 29)

- **Viram básicas:** `consultar`, `gravar`, `abrir_arquivo` (agora `baixar_arquivos`), `guardar_arquivo` (agora `enviar_arquivos`), `comparar_listas`, `calcular_valores`, `calcular_datas`, `preencher_modelo`, `conferir_texto`, `importar_planilha`, `conferir_arquivo`, `criar_pastas`.
- **Absorvidas:** `trazer_arquivo` e `entregar_arquivo`, por baixar e enviar.
- **Só o encaixe:** `buscar_por_sentido`, no conector de RAG.
- **Peças adicionais (19):** `distribuir_no_calendario`, `achar_repetidos`, `gerar_previa`, `extrair_texto`, `adaptar_imagem`, `montar_peca`, `gerar_documento`, `comparar_versoes`, `montar_pacote`, `transcrever`, `cortar_silencios`, `legendar`, `exportar_video`, `capturar_pagina`, `testar_pagina`, `trazer_dados`, `criar_evento`, `enviar_mensagem`, `publicar_conteudo`. Antes de construir qualquer uma, procurar um serviço ou uma IA que já faça (V2-30).


---

# Anexo E. O destino de tudo o que existe na 1.73

## E1. As 71 tabelas


**Continuam no motor (27)**

| Tabela | Destino |
|---|---|
| `ator` | Continua. O tipo `cliente_externo` vira `externo` |
| `credencial_acesso` | Continua |
| `evento_historico` | Continua |
| `evento_sistema` | Continua; eventos passam a ser genéricos |
| `configuracao` | Continua; ganha os dados da própria empresa e a lista de substitutos do agente |
| `sugestao` | Continua |
| `item_sugestao` | Continua |
| `regra_lembrete` | Continua; vale para qualquer campo de data |
| `notificacao` | Continua |
| `modelo_tarefa` | Vira o modelo de etapa |
| `versao_modelo_tarefa` | Continua; ganha funções, conexões, responsável e modelo de IA com substitutos |
| `modelo_processo` | Continua; ganha o que recebe, o que entrega e os resultados |
| `versao_modelo_processo` | Continua; perde os processos ligados |
| `versao_processo_sequencia` | Continua |
| `skill` | Continua |
| `area_interna` | Vira `setor` |
| `gatilho_evento` | Continua; pode começar um processo ou um fluxo |
| `processo_aplicado` | Continua; perde dono e projeto obrigatórios e o nível; ganha o fluxo e o lugar nele |
| `ajuste` | Continua; vale também para o fluxo em uso |
| `tarefa` | Vira a etapa em uso; ganha a pessoa responsável |
| `ponto_ancoragem` | Continua |
| `item_validacao` | Continua |
| `execucao` | Continua; registra também funções chamadas e arquivos usados |
| `resultado_teste` | Continua |
| `sessao_agente` | Continua |
| `rotina` | Continua; pode começar um fluxo |
| `ocorrencia` | Continua |

**São substituídas por peças novas (8)**

| Tabela | Destino |
|---|---|
| `versao_tarefa_skill` | Uso de peças (`uso_peca`) |
| `ligacao_processo` | Ligação do fluxo |
| `versao_processo_fonte` | Funções declaradas na etapa |
| `versao_tarefa_ferramenta` | Conexões e ações liberadas na etapa |
| `ferramenta` | Conexão e ação da conexão |
| `fonte_dados` | Conexão, consultas prontas e funções |
| `definicao_campo_personalizado` | Definição de campo do esquema |
| `nota` | Anotação vira `conversa`; aprendizado vira `aprendizado`, no motor |

**Vão para os essenciais (14)**

| Tabela | Destino |
|---|---|
| `contato` | Contatos, Clientes e Leads. O contato interno vira os dados da empresa |
| `contato_etiqueta` | Contatos |
| `servico` | Produtos e serviços |
| `compromisso` | Compromissos |
| `funil` | Negociações |
| `etapa_funil` | Negociações |
| `oportunidade` | Negociações (`negociacao`) |
| `proposta` | Propostas |
| `item_comercial` | Propostas (`item_proposta`); os itens de contrato vão para Contratos |
| `abertura_proposta` | Propostas |
| `modelo_condicoes_comerciais` | Propostas (`modelo_condicoes`) |
| `parcela` | Propostas (`parcela_proposta`) e Recebimentos (`recebimento`) |
| `link` | Documentos |
| `modelo_estrutura_pastas` | Documentos (`modelo_pastas`) |

**Vão para esquemas livres já prontos (22)**

| Tabela | Destino |
|---|---|
| `contrato` | Contratos |
| `previsao_entregaveis` | Medição |
| `medicao` | Medição |
| `medicao_entregavel` | Medição |
| `ajuste_medicao` | Medição |
| `entregavel_pacote` | Medição |
| `marca` | Marcas |
| `projeto` | Projetos |
| `entregavel` | Entregas. As versões e os arquivos da peça ficam no motor (`entrega`) |
| `tipo_entregavel` | Entregas |
| `tipo_conteudo` | Redes sociais |
| `pilar` | Redes sociais |
| `regra_alternancia` | Redes sociais |
| `publicacao` | Redes sociais |
| `formulario` | Formulários e briefings |
| `resposta_formulario` | Formulários e briefings |
| `modelo_pagina` | Área do cliente |
| `comentario` | Área do cliente |
| `reuniao` | Reuniões e decisões |
| `decisao` | Reuniões e decisões |
| `pergunta_aberta` | Reuniões e decisões |
| `indicador_mensal` | Metas e indicadores |

**Tabelas novas do motor (18).** O desenho final é do passo 3.

| Tabela | Guarda |
|---|---|
| `uso_peca` | Que peça usa que peça: o que para se algo for desligado |
| `chamada` | Cada pedido a um serviço de fora, para nunca repetir |
| `fluxo` | O mapa das ligações |
| `versao_fluxo` | Cada versão do fluxo, congelada |
| `fluxo_aplicado` | Um fluxo em uso, com o que recebeu |
| `ligacao_aplicada` | As ligações que ainda esperam uma condição |
| `entrega` | Cada versão de uma peça: itens, situação, de onde veio |
| `arquivo` | O arquivo no Drive: id, nome, papel e marca de conferência |
| `informacao_compartilhada` | O valor de cada item compartilhado de um fluxo em uso |
| `funcao` | O catálogo de funções e consultas prontas |
| `versao_funcao` | Cada versão, com o resultado dos testes |
| `conexao` | Cada conexão da empresa e se está funcionando |
| `acao_conexao` | As ações de cada conexão: só lê, altera ou é sensível |
| `esquema_instalado` | Que esquemas existem e quais estão ligados |
| `definicao_tabela` | As tabelas criadas por esquema |
| `definicao_campo` | Os campos de cada tabela |
| `aprendizado` | Uma lição aprovada e onde ela vale |
| `peca_instalada` | De que pacote veio cada peça e em que versão |

## E2. As 58 decisões

**Continuam (19):** D-002, D-003, D-004, D-005, D-007, D-008, D-009, D-011, D-012, D-015, D-020, D-021, D-022, D-028, D-035, D-042, D-053, D-054, D-056. Corrigir só exemplos e nomes de tabelas que mudaram.

**Mudam em parte (30):** cinco delas (D-006, D-023, D-025, D-032 e D-057) entraram na releitura do passo 1.

| Decisão | O que muda |
|---|---|
| D-001 | O escopo é o motor geral, com os essenciais. A agência é só um exemplo |
| D-010 | A reunião assistida vira processo, com o esquema livre Reuniões e decisões |
| D-013 | Refazer só vale antes da entrega; depois, é processo novo (V2-06, P-01) |
| D-014 | O vocabulário ganha fluxo, entrega, resultado, conexão, função e esquema |
| D-016 | O contrato da tarefa segue o formato único de item (V2-33) |
| D-017 | Interno e externo deixam de depender de um cliente cadastrado (P-07) |
| D-018 | Material fixo vira parâmetro fixo da etapa (P-15) |
| D-019 | Conectores ganham catálogo, liberação na etapa e porteiro (P-32) |
| D-024 | Efeitos e eventos ficam genéricos, para qualquer tabela |
| D-026 | A primeira entrega é só o core com os essenciais (V2-32) |
| D-027 | O modo ganha `funcao`. Arquivos continuam no Drive |
| D-029 | Quem executa: pessoa, agente ou função |
| D-031 | Contatos vira base; Clientes, Leads e Fornecedores se separam; o comercial se divide |
| D-033 | O prazo rígido vem da configuração do processo ou do fluxo, e não do dono |
| D-036 | Continua inteira; ganha as portas de função, conexão e transferência de arquivo |
| D-037 | O dono vira opcional (P-07). O resto continua |
| D-040 | Referências podem voltar como esquema livre, com uma fila por processo (V2-16, V2-27) |
| D-041 | O que ficou fora continua fora do motor; pode ser esquema livre (V2-27) |
| D-048 | Sai o item 3, a camada rasa (V2-11, V2-12). Os outros ficam |
| D-049 | As ligações vão para o fluxo; os quatro tipos e a folga continuam (V2-09, P-05) |
| D-050 | Continua; o setor estratégico só faz o que foi configurado (V2-13) |
| D-051 | Continua; a etapa também declara funções, conexões e parâmetros |
| D-052 | Fica resolvida em parte pela lista de substitutos (V2-31) |
| D-055 | As colunas do harness continuam, menos o nível |
| D-058 | É levada até o fim: contatos, marcas, projetos e entregáveis também saem do núcleo |
| D-006 | As ferramentas do agente passam a depender do que a etapa libera (P-14), e as chamadas a outros serviços passam pelo porteiro (P-32) |
| D-023 | O programa que acorda o agente também baixa e envia arquivos (P-16). As rotinas das 7h e das 19h não abrem arquivos (P-17) |
| D-025 | Saem da lista a profundidade máxima e o que é de um esquema; entram os substitutos do agente e os dados da empresa |
| D-032 | A Skill vale para etapa feita por pessoa ou agente; etapa que é só função não precisa (V2-29). Os arquivos vêm pela API (P-16) |
| D-057 | O botão continua, como o primeiro da lista. Se ele não puder trabalhar, segue a regra de troca que você deixou (V2-31) |

**Passam a descrever um esquema livre (5):** D-030 (Redes sociais); D-034 (Área do cliente); D-038 (Entregas e Medição); D-043 (Contratos e Medição; as regras de pagamento vão para Recebimentos); D-046 (Metas e indicadores; o fechamento vira processo com função).

**São refeitas (3):** D-044 (Modelo lógico); D-045 (Modelo físico); D-047 (Contratos dos formatos).

**Sem efeito (1):** D-039, já substituída.


## E3. As 185 operações

**As 67 com nome:**

| Destino | Operações |
|---|---|
| Continua no motor (41) | `resumo_do_dia`, `listar_pendencias`, `o_que_mudou_desde`, `listar_eventos`, `obter_registro`, `listar_registros`, `obter_processo`, `iniciar_sessao`, `encerrar_sessao`, `listar_tarefas_prontas_para_ia`, `assumir_tarefa`, `obter_contexto_da_tarefa`, `entregar_resultado`, `reportar_falha`, `criar_tarefa_avulsa`, `iniciar_tarefa`, `concluir_tarefa`, `dispensar_tarefa`, `listar_pontos_pendentes`, `obter_ponto`, `preparar_ponto`, `aprovar_ponto`, `reprovar_ponto`, `liberar_ponto`, `aplicar_processo`, `ajustar_processo`, `alterar_prazo`, `dispensar_processo`, `publicar_versao_modelo_tarefa`, `publicar_versao_modelo_processo`, `sugerir_alteracoes`, `sugerir_processo`, `sugerir_ajustes_processo`, `decidir_sugestao`, `alterar_configuracao`, `criar_credencial`, `revogar_credencial`, `gerar_ocorrencias`, `disparar_gatilhos`, `varrer_pontos_em_aberto`, `enviar_notificacoes` |
| Vira consulta pronta de Contatos (1) | `obter_contato` |
| Sai; a ligação é feita no fluxo (1) | `ligar_processos` |
| Vai para Propostas (5) | `criar_proposta`, `nova_versao_proposta`, `enviar_proposta`, `registrar_aceite`, `recusar_proposta` |
| Vai para Negociações (1) | `fechar_oportunidade` |
| Vai para o esquema livre Contratos (7) | `criar_contrato_da_proposta`, `ativar_contrato`, `pausar_contrato`, `retomar_contrato`, `finalizar_contrato`, `cancelar_contrato`, `criar_projetos_do_contrato` |
| Vai para Recebimentos (1) | `marcar_parcela_paga` |
| Vai para o esquema livre Medição (1) | `fechar_medicao` |
| Vai para o esquema livre Entregas (3) | `planejar_entregavel`, `mudar_situacao_entregavel`, `registrar_entrega` |
| Vira função básica (1) | `criar_pastas` |
| Vira um fluxo (1) | `aplicar_processos_dos_servicos` |
| Vai para o esquema livre Reuniões e decisões, com um processo (2) | `abrir_reuniao`, `registrar_ata` |
| Vai para o esquema livre Metas e indicadores, com um processo (2) | `fechar_mes`, `refazer_fechamento` |

**As 118 de cadastro (criar, alterar, excluir de 41 cadastros)** seguem o destino da tabela em E1. Passam a ser montadas da definição de cada esquema, e não escritas uma a uma.

**Operações novas do motor (16):** `publicar_fluxo`, `aplicar_fluxo`, `ajustar_fluxo`, `publicar_funcao`, `testar_funcao`, `cadastrar_conexao`, `testar_conexao`, `liberar_acao`, `autorizar_acao`, `registrar_transferencia`, `instalar_esquema`, `ligar_esquema`, `desligar_esquema`, `alterar_esquema`, `instalar_peca`, `exportar_pacote`.


## E4. O resto do pacote

| O que | Quantos | Onde é tratado |
|---|---|---|
| Decisões do modelo lógico (L) | 28 | Passo 3, uma a uma |
| Decisões do modelo físico (F) | 13 | Passo 3, uma a uma |
| Decisões dos contratos (CT) | 45 | Passo 9, uma a uma |
| Perguntas do dia a dia do protótipo | 28 | Passos 4 e 10: viram consultas prontas ou consultas do motor |
| Regras testadas no protótipo | todas | Passos 3 e 4: cada uma aponta para a tabela ou o esquema novo |
| Perguntas abertas (Q) | 91 | Passo 1. A Q-089 e parte da Q-090 ficam respondidas; as outras continuam |
| Regras do Marco 01 (I) | 41 | Passo 1, pela matriz que já existe |
| Indicadores do fechamento | 13 | Passo 8, no esquema livre Metas e indicadores |
| Avisos, lembretes e configurações | todos | Passos 3 e 6 |
| Documentos do pacote | 20 | Passo 11, um a um |
| Processos da agência | 47 | Não entram no mHBOS (D-133). Só inspiraram modelos, esquemas e funções gerais |


---

# Anexo F. Testes de aceite

**Já passaram na prova dos formatos (244).** Os do motor rodaram sobre o banco de verdade, em SQLite, e o fluxo principal também no D1 local. Refazer no sistema final.

1. Os 11 esquemas viram 20 tabelas num banco so.
2. Toda ligacao dos essenciais aponta para essencial ou para o motor.
3. Lead vira cliente sem duplicar a pessoa.
4. Contato sem identificador e recusado.
5. Recebido sem data e recusado.
6. Negociacao perdida sem motivo e recusada.
7. As consultas prontas rodam, com limite e so com os parametros declarados.
8. Uma empresa cliente pode ter várias pessoas.
9. Ninguem trabalha em si mesmo.
10. A mesma pessoa pode ser cliente, fornecedora e da equipe, sem repetir o cadastro.
11. Quem saiu da equipe pode voltar, mas nao fica duas vezes ao mesmo tempo.
12. Lead descartado pode voltar como lead novo.
13. Nenhuma consulta pronta mostra dado sigiloso.
14. So a ultima versao enviada pode ser aceita.
15. Aceitou a proposta: vira cliente, o lead fecha e a negociacao fica ganha, uma vez so.
16. Marcar a mao funciona sem proposta, e ex-cliente volta com a data antiga.
17. Com a reacao desligada, aceitar nao cria cliente.
18. Conta errada na linha da proposta e recusada.
19. Pagou uma parte: divide em dois e a soma continua a mesma.
20. Cancelar cobranca exige o motivo.
21. Aceitar nao lanca dinheiro sozinho; voce confere, muda a data e confirma, uma vez so.
22. Reuniao semanal aparece meses depois; um dia mudado e um cancelado nao mexem na serie.
23. Documento renovado para de avisar que vai vencer.
24. As 15 pecas de exemplo passam no formato final.
25. As 14 pecas erradas de proposito sao recusadas.
26. Datas: dias úteis pulam fim de semana e feriado, para a frente e para trás.
27. Dinheiro só em centavos inteiros, e dividir não perde centavo.
28. Previsto e entregue: mostra o que faltou e o que sobrou.
29. Agrupar e somar.
30. Tira quem já existe, mesmo com acento e maiúscula diferentes.
31. Diz só o que falta preencher.
32. Mensagem pronta: preenche, e recusa se falta um dado.
33. Confere tamanho e palavras do texto.
34. Confere a medida da imagem.
35. Dá para ler? preto no branco é 21; cinza claro no branco reprova.
36. Planilha: separa as linhas com erro, em vez de perder.
37. Distribui no mês sem dois no mesmo dia e sem repetir o tipo em seguida.
38. Consulta certa passa.
39. Consulta que mistura clientes é recusada.
40. Consulta que muda dados é recusada.
41. Consulta sem limite é recusada.
42. Consulta que mostra CPF é recusada.
43. Consulta que lê tabela não declarada é recusada.
44. Consulta com parâmetro a mais é recusada.
45. As 18 consultas prontas dos essenciais passam no testador.
46. DiscoA: baixa, entrega e apaga a cópia, sem mudar nada na etapa.
47. DiscoB: baixa, entrega e apaga a cópia, sem mudar nada na etapa.
48. Internet caiu no envio: a etapa não termina, a arte fica guardada e depois sobe.
49. A resposta do envio se perdeu duas vezes: o arquivo não duplica.
50. Arquivo trocado entre a escolha e o uso é percebido.
51. Arquivo grande demais é recusado antes de baixar.
52. Porteiro: a ação liberada passa.
53. Porteiro: ação não liberada e ação nova do serviço são barradas.
54. Porteiro: ação sensível espera a sua autorização.
55. Porteiro: comando no computador, escrita solta e internet são barrados.
56. Porteiro: lê só a pasta da etapa, mesmo com caminho disfarçado ou atalho.
57. Porteiro: na dúvida, não. Sem arquivo, com a reserva vencida ou com pedido estragado, barra.
58. No Codex, a conversa só enxerga as ações da etapa; a sensível entra depois de autorizada.
59. RAG: a mesma etapa roda sem ele; com ele, traz a origem e não mistura clientes.
60. Post para cliente chega ao fim com três versões.
61. Publicar recebe a versão aprovada e a legenda guardada no fluxo.
62. Uma peça de 8 arquivos é uma versão só.
63. Cada alteração foi um processo novo.
64. Dá para achar todo o trabalho de um registro.
65. Nada incoerente no banco.
66. O mesmo processo serve num fluxo sem cliente.
67. Um processo roda sozinho, sem fluxo, e deixa a entrega.
68. A padaria roda no mesmo motor: 3 itens feitos e R$ 160 a receber.
69. Quatro posts num fluxo, com respostas fora de ordem: cada um publica a sua arte e a sua legenda.
70. O relatório espera os quatro, sai uma vez só e vem na ordem da agenda.
71. Agenda vazia não trava: o fluxo termina.
72. Um encontro espera os dois lados e junta o que cada um trouxe.
73. Se os dois lados chegam duas vezes, formam pares, e a ordem não muda o resultado.
74. Término com início, folga de 2 dias: começa no dia certo.
75. Início com início, folga de 1 dia: começa com o outro ainda aberto.
76. Término com término: só pode terminar depois do outro.
77. Início com término, folga de 3 dias: libera o fim no dia certo.
78. Folga negativa: começa 2 dias antes do fim previsto do outro.
79. Refazer antes da entrega não cria versão, e vale o arquivo novo.
80. Depois da entrega não se reabre.
81. Mudar um processo de um jeito que quebra o fluxo é percebido ao salvar o fluxo.
82. O que já está rodando não muda quando você altera o processo.
83. O agente falha: tenta de novo até o limite e depois passa para você.
84. Acabou o limite: troca de agente e registra a troca.
85. Esperar: não troca e volta sozinho quando o limite renova.
86. Troca e, se nenhum pode, espera.
87. Só trocar, e nenhum pode: fica com você, com aviso.
88. Dois agentes não pegam a mesma etapa; reserva vencida volta para a fila.
89. Entrega fora do formato é recusada e nada é gravado.
90. Entregar duas vezes a mesma coisa não duplica.
91. Pedido repetido ao serviço de fora não é feito duas vezes.
92. Ação que não está no cadastro é barrada e fica registrada.
93. Ação liberada na empresa mas não na etapa é barrada.
94. Ação nova começa bloqueada.
95. O serviço não respondeu e não aceita repetição: não repete sozinho e chama você.
96. Se o serviço aceita repetição, repete com a mesma identificação.
97. Ação sensível espera a sua autorização.
98. Esquema desligado: a etapa espera; ligou, continua.
99. Antes de desligar, dá para saber o que para.
100. Um esquema essencial não pode depender de um livre.
101. Função: avisa se falta instalar, recusa se não foi aprovada ou se a etapa não liberou o que ela usa.
102. Conexão opcional desligada não segura a etapa; a obrigatória segura e depois libera.
103. Arquivo trocado depois da aprovação é percebido.
104. Resultado sem ligação não começa nada.
105. Uma etapa pode esperar 3 dias depois da anterior, contados do dia em que ela terminou.
106. Num ponto com lista, você decide item por item; só os aprovados seguem, e a recusa pede o motivo.
107. Com ou sem foto gerada: caminhos diferentes por processos encadeados, sem pular etapa.
108. Se um lado do encontro foi dispensado, o fluxo não trava calado: avisa.
109. E você pode mandar seguir com o que chegou.
110. 12 fluxos montados errado são recusados, cada um com o seu motivo.
111. O processo não enxerga o fluxo.
112. Volta sem decisão de pessoa só avisa.
113. Uma corrente de 60 processos vai até o fim: não há limite.
114. Rotina semanal: uma vez por semana, mesmo com o relógio rodando várias vezes.
115. Nenhuma palavra de negócio no motor.
116. 1200 fluxos de desenho sorteado, com 5169 quedas: todos terminam ou avisam que pararam (343), sem diferença com o caminho sem quedas.
117. Duas gravações ao mesmo tempo: a segunda não passa por cima da primeira.
118. Duas listas no mesmo fluxo, e a mesma lista feita duas vezes, não misturam textos nem versões.
119. 300 meses sorteados com 3226 quedas do servidor: o resultado é igual ao de quando nada cai, sem duplicar nem perder.
120. Empresa nova nasce com os 11 essenciais e sem nenhum dado, processo, conexão ou setor.
121. Cada empresa escolhe o que liga, no seu próprio banco.
122. O que foi criado é lido de volta igual ao desenho.
123. Não desliga o que outro esquema usa; e avisa quem depende.
124. Criar um esquema mostra antes o que vai acontecer, sem mexer em nada.
125. A tabela criada confere obrigatório, opção, regra e repetição.
126. Nome do motor, de outro esquema, reservado ou perigoso é recusado.
127. Tipo que não existe, referência para o nada e regra desconhecida são recusados.
128. Um texto com aspas numa opção ou regra não vira comando.
129. Mudar uma tabela com dados diz quantos registros antigos são afetados.
130. A mudança não perde dado; o antigo pode ser corrigido aos poucos e o novo segue a regra nova.
131. Campo e tabela não são apagados, e o tipo não muda.
132. Não repetir um campo que já tem repetição é recusado antes, e nada muda.
133. Campo que aponta para um esquema ausente espera e nasce junto com ele.
134. A empresa acrescenta campo num essencial, mas não tira uma regra travada.
135. Conferir um pacote mostra tudo o que ele traz e não muda nada.
136. O pacote entra inteiro, num passo só, e o fluxo dele roda.
137. Conexão chega desligada, sem senha e com as ações fechadas; função chega para conferir.
138. A etapa que usa a função do pacote espera você conferir, e anda sozinha depois.
139. Se algo falha no meio, nada fica pela metade.
140. Pacote alterado depois de fechado, que pede core mais novo ou que traz programa é recusado.
141. Exportar um fluxo leva junto tudo de que ele precisa.
142. O pacote exportado não leva dado da empresa.
143. Exportar avisa quando há contato ou endereço escrito dentro de uma instrução.
144. O que saiu de uma empresa entra em outra e fica igual.
145. Instalar o mesmo pacote outra vez não muda nada.
146. A atualização soma: ficam a etapa e o nome da empresa, e entram as melhorias do pacote.
147. Na tabela também: campo e opção da empresa ficam, os novos entram, e o que o pacote tirou só some da tela.
148. O que já está rodando segue na versão em que começou.
149. Os dois mudaram o mesmo lugar: fica o da empresa, o resto entra, e aparece a pergunta.
150. A pergunta fica guardada até a escolha: manter o seu ou usar o do pacote.
151. Mudança do pacote que quebraria um fluxo da empresa não entra, e o motivo aparece.
152. Voltar para uma versão mais velha é recusado.
153. Nome que já existe na empresa: ela escolhe manter o seu ou trocar.
154. Ação de conexão que mudou por dentro volta a ficar fechada; as outras continuam.
155. Desligar um esquema diz que processos usam, e guarda os dados.
156. O core novo chega às três empresas: a adaptação fica, os dados ficam, e o que era novo entra.
157. Aplicar a mesma versão do core outra vez não muda nada.
158. A mudança do core não toca em tabela da empresa, não apaga e não ocupa um nome livre.
159. No fim, os bancos estão inteiros.
160. 4.000 atualizações sorteadas: nada da empresa se perde, tudo do pacote entra e só pergunta onde os dois mexeram.
161. As 142 colunas das 22 tabelas da 1.73 têm lugar ou motivo de sair.
162. Cada esquema livre entra sozinho, só com os que ele precisa.
163. Sem o que precisa, o pacote diz o que instalar antes.
164. Nenhum esquema livre fala de uma empresa ou de um ramo.
165. As 39 consultas dos livres passam no testador: só leem, têm limite e não misturam clientes ou marcas.
166. Nada excluído aparece numa consulta dos livres.
167. Nenhuma consulta volta vazia onde há dado para mostrar.
168. Como está o pacote de janeiro: previsto, entregue, extra e o que falta, por tipo.
169. Como dezembro foi fechado, com a decisão tomada.
170. Que parcela espera medição, e quantas entregas faltam.
171. Entregou o que faltava: a medição aparece como pronta para fechar.
172. Que posts seguidos repetem o tipo, contra a regra da marca.
173. Entregas de um cliente no mês, e o que está na reserva.
174. Contrato que termina em 30 dias, e o que falta para um valer.
175. Projeto pausado não ocupa o calendário.
176. Os 13 indicadores do mês saem certos.
177. O que foi entregue às 22h30 do último dia conta no mês certo.
178. Meses fechados, com a meta ao lado.
179. A imagem nunca usada aparece primeiro, e as filas de referência não se misturam.
180. Regras de dinheiro e de medição: extra sem motivo, cobrança sem parcela e mês fechado duas vezes são recusados.
181. Mês escrito errado, contrato com fim antes do início e dois números para o mesmo mês são recusados.
182. A regra de dinheiro fica travada, mesmo num esquema livre.
183. Desligar Redes sociais não apaga posts nem afeta Entregas.
184. Fechar o mês: o sistema calcula, você confere e os números ficam guardados.
185. Os 47 livres da lista têm esquema pronto ou ficha, e mais 4 vieram dos seus processos.
186. Nenhum modelo fala de uma empresa, de um ramo ou de uma marca de ferramenta.
187. Os 26 modelos de processo passam no formato.
188. Empresa nova não nasce com nenhum modelo instalado: ela copia o que quiser.
189. Cada modelo, copiado como está, roda do começo ao fim.
190. Dois processos saem do mesmo modelo, cada um com os seus contatos e dias, e o modelo não muda.
191. Todo modelo diz para que serve e o que a empresa ajusta.
192. Resumo do dia: separa feito, aberto e amanhã, sem repetir nada.
193. O que foi feito às 22h30 no Brasil conta no dia certo.
194. Histórico da etapa: vezes, refeitas e falhas certas.
195. Falhas e tentativas do período, com o último motivo.
196. As três passam no testador, só leem e têm limite.
197. Nascem com o sistema, já aprovadas, mesmo sem nenhum esquema ligado.
198. 297 registros de negócio do protótipo entraram em 31 tabelas da 2.0, com todas as regras ligadas.
199. P04 funil: as mesmas negociações abertas, o mesmo valor e as mesmas paradas, com o nome de quem é.
200. P08 pacote de janeiro: previsto, o que veio de dezembro, entregue, extra e o que falta.
201. P09 a mesma quebra na alternância dos posts.
202. P19 os mesmos 15 entregáveis da Clínica Y em janeiro, com a reserva.
203. P20 a mesma reserva, com a mesma validade.
204. P22 o fechamento de dezembro: as mesmas decisões, com a entrega e a cobrança que nasceram delas.
205. P23 o mesmo a receber até fevereiro e o mesmo recebido em janeiro.
206. P24 o mesmo vencido, do mesmo cliente.
207. P25 o mesmo contrato perto do fim.
208. P26 a mesma parcela esperando medição, e quantas entregas faltam.
209. P28 os mesmos meses fechados, nos 13 indicadores.
210. P29 o mês em andamento: os mesmos 10 números de comercial, dinheiro e produção.
211. Nada excluído aparece nas consultas dos essenciais.
212. R05 só uma versão aceita por proposta.
213. R08 um item sempre pertence a uma proposta.
214. R08 e o do contrato, a um contrato.
215. R15 todo extra tem um motivo.
216. R16 um entregável tem no máximo uma publicação.
217. R17 um mês de um pacote tem um só fechamento.
218. R18 o extra cobrado aponta para a cobrança.
219. R19 o que foi recebido tem a data.
220. R20 um mês fechado tem um número só por indicador.
221. R12 nada se apaga de verdade: toda tabela da empresa tem a data de exclusão.
222. P02 a fila do agente mostra o que está pronto para ele.
223. P15 onde o agente falhou, com o motivo e com quem ficou.
224. P10 uma etapa que passou do prazo aparece com os dias.
225. P03 e P30 as decisões que esperam você.
226. A vencida vem primeiro e já traz a recomendação do agente.
227. P01 e P10 o que tenho para hoje, com o atrasado em cima.
228. P11 quem fez cada etapa, e quando.
229. P12 o que mudou desde a última reunião.
230. P13 o trabalho sem data, com setor e prioridade.
231. P14 todo o trabalho de um cliente, sem o motor saber o que é um cliente.
232. P16 os avisos depois do segundo.
233. P17 as sugestões que esperam você.
234. P18 quem usa um processo, e em que versão.
235. P21 o que está em aberto, por setor.
236. P27 que testes rodaram num ponto.
237. P31 as ligações que já podem começar.
238. R01 uma rotina nunca roda duas vezes no mesmo período.
239. R12 nada se apaga de verdade no motor.
240. R13 toda etapa criada está no histórico.
241. R14 etapa do agente em andamento está sempre reservada.
242. As 15 consultas do motor acham pelo índice, sem ler a tabela inteira.
243. Cada uma das 16 perguntas do motor tem a sua consulta e a operação que a usa.
244. Criar, mudar com dados, instalar, atualizar e receber core novo dá o mesmo resultado no D1.

**Ainda a provar, porque dependem do ambiente real:**

245. O agente abre e descreve uma imagem baixada do Drive para a pasta de trabalho.
246. O programa do computador baixa só os arquivos da etapa, envia a versão nova e apaga a cópia.
247. Se o envio ao Drive falha, a etapa não termina e nada se perde.
248. O porteiro barra uma ação de MCP não liberada, no Claude Code e no Codex.
249. Uma consulta que mistura clientes é recusada pelo teste automático.
250. Uma consulta cara demais é recusada antes de ser usada.
251. Criar uma tabela por esquema funciona no D1, a partir do Worker.
252. Uma melhoria do core é instalada numa empresa adaptada sem quebrar a adaptação.
253. Término a término, início a início e início a término, com folga em dias.
254. Conclusão da etapa, efeitos e histórico são gravados juntos, ou nada é gravado.
255. Uma chamada repetida não duplica.
256. As perguntas do protótipo dão as mesmas respostas da 1.73.