# Onde paramos

**Pausa em:** 17/12/2026 (com a arquitetura do harness acrescentada em 18/12/2026 e levada para o banco e os contratos em 20/12/2026) · **Volta prevista:** 18/01/2027 · **Pacote:** versão 1.73

Leia esta página antes de continuar. Ela diz onde o trabalho parou, qual é o próximo passo e como trabalhar com o usuário.

---

## 1. Onde paramos

- **Especificação e decisões:** D-001 a D-058 (`DECISOES.md`).
- **Acoplamento fraco (21/12/2026, D-058):** tudo são processos na mesma estrutura, agrupados por setores que a empresa cria; o núcleo não aponta para nenhuma parte específica (a ligação fica do lado dela, como no entregável do pacote); o agente e os canais de aviso são listas que o usuário edita, e os avisos saem uma vez para todos os canais ligados; rotinas e botões seguem o agente escolhido; nomes de fornecedor saíram do núcleo.
- **Claude Code ou Codex (21/12/2026, D-057):** o agente é o que estiver no botão "ferramenta preferida"; o Claude Code é acordado pelo canal e o Codex por um iniciador, dois conectores fora do núcleo. Continuam em estudo, na Q-090, a máquina na nuvem e o que fazer no limite de uso.
- **Fluxo de trabalho nas fases de código (21/12/2026, D-056):** quem faz o quê quando o Claude, o Antigravity e o ChatGPT trabalham juntos e o usuário acompanha pelo celular (`METODO_IMPLEMENTACAO.md` §12). Validado inteiro pelo usuário.
- **Arquitetura do harness (18/12/2026):** validada item a item (D-048 a D-051, D-053, D-054), com o documento `ARQUITETURA_HARNESS.md`. Em estudo: Claude Code e Codex (D-052, **Q-090**); até a resposta, vale a regra atual (D-007, D-023).
- **Fase 1, modelagem do banco:** completa e validada. Modelo conceitual, lógico (D-044) e físico (D-045), com o fechamento mensal de indicadores (D-046).
- **Passo 0 feito (20/12/2026, D-055):** a arquitetura do harness entrou no banco e nos contratos. O usuário revisou e aprovou cada coluna, item a item, antes de entrar. Entraram a tabela de ligações entre processos, o nível de cada processo, o contexto, o modelo e as tentativas de cada tarefa, o preparo dos pontos, a ferramenta, o modelo e o consumo de cada execução, os avisos novos do canal e as configurações novas. O banco já está preparado para Claude Code e Codex; quem escolhe a ferramenta continua na Q-090.
- **Fase 2, contratos:** as 4 etapas feitas, em proposta (D-047, `CONTRATOS.md`, decisões CT-01 a CT-45; os formatos da arquitetura do harness, CT-27 a CT-31, em 20/12):
  - etapa 1: os formatos de tudo o que entra e sai e os avisos do canal;
  - etapa 2: Processos e Tarefas, com a conferência das ligações;
  - etapa 3 (21/12/2026): o catálogo de operações, com quem pode chamar cada uma, o que o agente faz, os efeitos, a tarefa refeita e os erros (`CONTRATOS.md` §7, CT-32 a CT-39);
  - etapa 4 (21/12/2026): as portas, montadas do catálogo (a API, as ferramentas do MCP e o canal), e a página de revisão em português simples (`CONTRATOS.md` §8, CT-40 a CT-43).
- **Q-088 respondida:** cada modelo tem uma versão que vale, a atual. O que já está rodando nunca muda.
- **Última conferência completa:** 26 de 27 testes automáticos (`TESTES_CONFORMIDADE.md`), na versão 1.73 (depois do acoplamento fraco, D-058), com tudo gerado de novo. O 27º (as páginas abertas num navegador, no computador e no celular) não rodou no ambiente desta conversa, que não tinha navegador; o código das cinco páginas foi conferido sem erro de sintaxe. Na próxima conversa com navegador, rodar `python3 testes/bateria.py --rapido`.

## 2. Próximo passo

0. ~~Levar a arquitetura do harness para o banco e os contratos~~ **Feito em 20/12/2026** (D-055, versão 1.65).
1. ~~Fase 2, etapa 3, o catálogo de operações~~ **Feito em 21/12/2026** (`CONTRATOS.md` §7, versão 1.69).
2. ~~Fase 2, etapa 4, as portas e a página de revisão~~ **Feito em 21/12/2026** (`CONTRATOS.md` §8, versão 1.71).
3. **Próximo: a porta da fase 2.** O usuário revisa a página "Revisão da fase 2" e diz se aprova ("Aprovo a fase 2"). Aprovada, a D-047 e as decisões CT-01 a CT-45 passam a validadas.
4. **Fase 0, fundação** (GitHub, Cloudflare, os três bancos, conferência automática do código), antes da fase 3. Depende do usuário: criar as contas e passar os acessos.
5. Depois: fase 3 (núcleo), fase 4 (telas), fase 5 (fatias), fase 6 (no ar), fase 7 (casos reais). Detalhes em `METODO_IMPLEMENTACAO.md` §11.

**Os processos reais não ficam neste pacote.** Os Modelos de Processo e de Tarefa dos serviços que cada empresa cadastrar (no exemplo da Agência Exemplo, os 5 de design: identidade visual, social media, sites e landing pages, vídeos, papelaria digital) e os processos internos (Scrum, oportunidades, retrospectiva) são **conteúdo**, cadastrado no sistema pelo usuário. O pacote só traz o formato e exemplos (`MODELO_PROCESSOS_E_TAREFAS.md`, `ARQUITETURA_HARNESS.md`). Eles entram na fase 7, com os casos reais. Não é algo que falta.

**Perguntas que esperam o usuário:** Q-090 (Claude Code e Codex: o botão já escolhe a ferramenta, D-057, numa lista que o usuário edita, D-058; faltam a máquina na nuvem, o que fazer no limite de uso e como o Codex faz as rotinas, os botões e as mensagens), Q-089 (anexos fixos de uma tarefa). Sem pressa: os valores padrão das configurações (Q-004, Q-025, Q-032, Q-048), Q-076, Q-007, Q-008 (itens a e b), Q-010 e Q-028. As decisões de tela V-A a V-E ficam para a fase 4. Ver `PERGUNTAS_ABERTAS.md`.

**Páginas do usuário** (artefatos no claude.ai; o código-fonte está no pacote). Para atualizar uma página, use o mesmo slug, sem criar outra:
- Validação do modelo: `f4536fed-6af6-40d9-865a-eadefca706ad` (fonte: `prototipo_validacao/validacao.html`).
- Modelo lógico: `b5b11bf1-9a06-4df0-92ea-249c0f5a3635` (fonte: `visualizacao/modelo_logico.html`).
- Revisão da fase 2: `eb73a593-bf6a-4f08-b1e8-c9cf5569b1aa` (fonte: `visualizacao/revisao_fase2.html`).

## 3. Como trabalhar com o usuário

Regras dadas pelo usuário ao longo das conversas. Valem sempre.

- **Português do Brasil, direto, claro e curto.** Sem jargão. O usuário já reclamou: "Vc é muito confuso e muito verboso."
- **Toda pergunta se explica sozinha.** Diga o que é cada item; nunca cite só o número ou o código. Frase do usuário: "fala o que é de 6, o que é de 8… Tu não sabe conversar."
- **Pergunte de verdade, não liste coisas.** Frase do usuário: "você não tá perguntando nada, você só tá listando coisas."
- **Antes de registrar algo como validado, pergunte.** O que o usuário aprova com todas as letras pode ser registrado, com a frase dele.
- **Modo debate não tem ação:** só conversa, até o usuário mandar fazer.
- **Antes de dizer que algo falta ou não está documentado, leia o pacote inteiro.** Em 18/12 o usuário reclamou de lacunas apontadas que já estavam nas specs: "Então leia as especificações de novo, cara. Sério, lê, entende? Lá é para estar tudo."
- **Só mHBOS.** É um sistema para qualquer empresa; a agência é o exemplo usado nas specs.
- **Tudo documentado no pacote.** Nada importante fica só no chat.
- **Toda versão nova vem com o pedido para subir, depois da conversa.** Ao entregar uma versão nova do pacote, primeiro converse com o usuário sobre ela; o pedido pronto para o Antigravity subir a versão para o GitHub (modelo no `METODO_IMPLEMENTACAO.md` §12.10) vem só quando ele aprovar. Frase do usuário (21/12/2026): "precisamos conversar e decidir as coisas antes de vc já sair trazendo prompt do antigravity. o prompt do antigravity é só quando a versão tiver pronta."
- **Nas fases de código, o usuário não gerencia a parte técnica:** ele faz o trabalho braçal e as aprovações, e acompanha pelo painel e pelas fichas em linguagem simples (`METODO_IMPLEMENTACAO.md` §12, D-056).
- **Compatibilizar, não só anotar:** quando algo muda, corrija todos os documentos afetados (`COMPATIBILIZACAO.md`).
- As regras do negócio são configuradas por cada empresa. Só fica fixo o que o sistema precisa para funcionar (P11, P13).
- **Google Drive:** sem o aplicativo de desktop do Windows; API e conector, sim.
- **Modelos:** só existe a versão atual; as anteriores são histórico; o que já está rodando nunca muda (Q-088).

## 4. Como gastar menos (o limite de uso do plano Pro)

Em 17/12/2026, um ajuste pequeno gastou 28% de uma janela de 5 horas, por causa da conversa longa e das conferências completas a cada mudança. Por isso:

- **Uma conversa nova por etapa.** Anexe o pacote e peça: "Leia `00_LEIA_PRIMEIRO.md` e `ONDE_PARAMOS.md` e siga para o próximo passo."
- **Conferência na medida do ajuste:**
  - mudança pequena: só as conferências rápidas. Contratos: `cd contratos && node validar_prototipo.ts`. Documentos: `python3 testes/bateria.py --rapido`;
  - conferência completa (`modelo_fisico/rodar_tudo.sh` e `python3 testes/bateria.py`) só no fim de cada etapa ou quando o usuário pedir.
- **Pacote e páginas só no fim de cada etapa**, não a cada ajuste.
- **Ler só o trecho necessário**, não arquivos inteiros.

**Para preparar o ambiente numa conversa nova:** Python 3.11+, Node 22.18+; `cd modelo_fisico/projeto && npm ci` e `cd contratos && npm ci`. O pacote não leva `node_modules` nem o banco de volume, que o `rodar_tudo.sh` refaz.
