# Onde paramos

**Atualizado em:** 30/12/2026 · **Pacote:** versão 2.3: a 2.2, aprovada pelo usuário em 29/12/2026, às 19h25, mais uma regra que ele decidiu às 22h01 (D-149).

Leia esta página antes de continuar.

---

## 1. Onde paramos

- **As fases 1 (banco) e 2 (contratos) foram refeitas na versão 2** e aprovadas em 22/12/2026.
- **A fase 0 (fundação) foi feita em 27/12/2026** (D-135): conferência automática, versão principal travada, banco de teste e publicação automática. O painel e as fichas estão em `controle/`, na raiz do repositório.
- **A versão 2.2 (29/12/2026)** troca o nome do fluxo para bloco e põe no motor o context e o centralizador de cada assunto, com receitas, prazos, ligação entre assuntos e conferência (`MOTOR.md` §11, D-137 a D-148). Depois, duas rodadas de testes de uso acertaram o motor (D-148). Os testes usaram processos de exemplo da agência do usuário; os cenários com esses dados ficam fora do pacote. O plano de desenvolvimento não muda.
- **A versão 2.3 (30/12/2026)** acrescenta uma regra só: um bloco pode dizer que os outros esperam por ele. Se o pedido tem um item desse bloco, os outros itens do pedido que precisam do fato dele esperam, mesmo com alternativa (`MOTOR.md` §11.11, D-149). O banco não muda. O plano de desenvolvimento também não.
- **A fase 3 não começou.**
- **Decisões:** D-001 a D-149 (`DECISOES.md`). As da versão 2 estão no Bloco I; as da 2.2, no Bloco J; a da 2.3, no Bloco K.
- **Fase 1:** o motor (`MOTOR.md`, `BANCO.md`), os essenciais (`ESSENCIAIS.md`), a fábrica de tabelas e os pacotes (`INSTALACAO.md`), as funções e as conexões.
- **Fase 2:** `CONTRATOS.md`, com as decisões CT-01 a CT-53 (CT-49 a CT-52 são da 2.2; CT-53, da 2.3).
- **Peças prontas, fora do motor:** 18 esquemas livres (`LIVRES.md`) e os modelos gerais (`MODELOS.md`).
- **A 1.73 inteira** está em `historico/v1.73/`. O plano e o inventário da refatoração, em `historico/refatoracao_v2/`.

**O código em Python que está no pacote é prova do desenho.** Não é o sistema, e não é a fase 3.

## 2. Próximo passo

1. ~~A porta das fases 1 e 2~~ **Aprovada em 22/12/2026, às 15h35** (D-134). Os contratos, CT-01 a CT-48, estão validados.
2. ~~Subir a 2.0 para o GitHub~~ **Feito em 22/12/2026.**
3. ~~Fase 0, fundação~~ **Feita em 27/12/2026** (D-135).
4. **A versão 2.2.** ~~Aprovação~~ **Aprovada em 29/12/2026, às 19h25**, com as duas propostas (D-146, D-147). ~~Duas rodadas de testes de uso~~ **Feitas em 29/12** (D-148). ~~Subir para o GitHub~~ **Feito em 29/12** (pull request 11).
5. **A versão 2.3.** A regra decidida às 22h01 (D-149). Falta subir para o GitHub, com os tipos em `packages/contracts`.
6. **Fase 3, o núcleo.** Só quando o usuário mandar. O código crítico passa pela revisão do ChatGPT (D-136). Depois, as fases 4 a 7 (`METODO_IMPLEMENTACAO.md` §11).

**Uma fase só começa quando o usuário mandar.**

**Os processos de cada empresa não ficam neste pacote (D-133).** Os da agência do usuário são dele e entram na fase 7, dentro da instalação dela. Não perguntar de novo quem avalia, quantos contatos fazer ou quantas ferramentas usar: isso se decide dentro de cada processo, por quem o monta.

**Perguntas que esperam a hora certa:** `PERGUNTAS_ABERTAS.md`. Nenhuma impede o próximo passo.

**Páginas do usuário no claude.ai:** registro de decisões da versão 2, plano da refatoração e catálogo geral de modelos, esquemas e funções. As páginas da 1.73 (validação do modelo, modelo lógico e revisão da fase 2) ficam como histórico.

## 3. Como trabalhar com o usuário

Regras dadas pelo usuário ao longo das conversas. Valem sempre.

- **Português do Brasil, direto, claro e curto.** Sem jargão. O usuário já reclamou: "Vc é muito confuso e muito verboso."
- **Toda pergunta se explica sozinha.** Diga o que é cada item; nunca cite só o número ou o código. Frase do usuário: "fala o que é de 6, o que é de 8… Tu não sabe conversar."
- **Pergunte de verdade, não liste coisas.** Frase do usuário: "você não tá perguntando nada, você só tá listando coisas."
- **Antes de registrar algo como validado, pergunte.** O que o usuário aprova com todas as letras pode ser registrado, com a frase dele.
- **Modo debate não tem ação:** só conversa, até o usuário mandar fazer.
- **Antes de dizer que algo falta ou não está documentado, leia o pacote inteiro.** Em 18/12 o usuário reclamou de lacunas apontadas que já estavam nas specs: "Então leia as especificações de novo, cara. Sério, lê, entende? Lá é para estar tudo."
- **O usuário não abre documentos.** Transcreva na conversa o que ele precisa ler, dizendo de onde é, e peça a aprovação ali. Ao pedir uma ação num site, dê o link e os passos.
- **Só mHBOS.** É um molde para qualquer empresa. O que é da agência do usuário fica na instalação dela.
- **Tudo documentado no pacote.** Nada importante fica só no chat.
- **Toda versão nova vem com o pedido para subir, depois da conversa.** Ao entregar uma versão nova do pacote, primeiro converse com o usuário sobre ela; o pedido pronto para o Antigravity subir a versão para o GitHub (modelo no `METODO_IMPLEMENTACAO.md` §12.10) vem só quando ele aprovar. Frase do usuário (21/12/2026): "precisamos conversar e decidir as coisas antes de vc já sair trazendo prompt do antigravity. o prompt do antigravity é só quando a versão tiver pronta."
- **Nas fases de código, o usuário não gerencia a parte técnica:** ele faz o trabalho braçal e as aprovações, e acompanha pelo painel e pelas fichas em linguagem simples (`METODO_IMPLEMENTACAO.md` §12, D-056).
- **Compatibilizar, não só anotar:** quando algo muda, corrija todos os documentos afetados.
- **Não ir além do que foi pedido.** Uma fase não puxa a outra. Em 22/12 o usuário parou o trabalho porque o plano já falava de telas: "não ir adiante ainda".
- **Não automatizar nem acrescentar tarefas sem ele pedir.**
- **Dar status** em trabalho longo: em que etapa está e quando cada uma termina.
- **Validar o raciocínio dele,** e não só escrever: dizer quando algo não fecha.
- As regras do negócio são configuradas por cada empresa. Só fica fixo o que o sistema precisa para funcionar (P11, P13).
- **Google Drive:** sem o aplicativo de desktop do Windows; API e conector, sim.
- **Modelos:** só existe a versão atual; as anteriores são histórico; o que já está rodando nunca muda (Q-088).

## 4. Como gastar menos (o limite de uso do plano Pro)

Em 17/12/2026, um ajuste pequeno gastou 28% de uma janela de 5 horas, por causa da conversa longa e das conferências completas a cada mudança. Por isso:

- **Uma conversa nova por etapa.** Anexe o pacote e peça: "Leia `00_LEIA_PRIMEIRO.md` e `ONDE_PARAMOS.md` e siga para o próximo passo."
- **Conferência na medida do ajuste:** mudança pequena, só a prova da parte mexida; `python3 testes/bateria.py --rapido` no fim; a completa, no fim de cada fase.
- **Pacote e páginas só no fim de cada etapa**, não a cada ajuste.
- **Ler só o trecho necessário**, não arquivos inteiros.

**Para preparar o ambiente numa conversa nova:** Python 3.11 com `jsonschema`, Node 22.18; `cd contratos && npm ci` e `cd motor/d1 && npm ci`.
