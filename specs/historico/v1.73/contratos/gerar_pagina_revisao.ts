// Fase 2, etapa 4: a página de revisão da fase 2, em português simples (a porta da fase 2, METODO_IMPLEMENTACAO.md §3).
// Os números e a lista de ações saem do próprio catálogo e das conferências; o texto explica cada parte com um exemplo.
// Rodar depois de gerar_portas.ts. Uso: node gerar_pagina_revisao.ts  ->  ../visualizacao/revisao_fase2.html
import { readFileSync, writeFileSync } from "node:fs";
import * as Json from "./src/json.ts";
import { TABELAS } from "./src/entidades.ts";
import { DADOS_POR_TIPO } from "./src/eventos.ts";
import { OPERACOES } from "./src/catalogo.ts";
import { OPERACOES_CADASTRO } from "./src/operacoes_cadastro.ts";
import { CodigoErro } from "./src/operacoes.ts";
import { AVISOS_DO_CANAL } from "./src/portas.ts";

const AQUI = new URL(".", import.meta.url).pathname;
const versao = /\*\*Versão:\*\* ([0-9.]+)/.exec(readFileSync(AQUI + "../00_LEIA_PRIMEIRO.md", "utf8"))?.[1] ?? "?";
const val = JSON.parse(readFileSync(AQUI + "resultado_validacao.json", "utf8"));
const portas = JSON.parse(readFileSync(AQUI + "portas/conferencia.json", "utf8"));
const contratos = readFileSync(AQUI + "../CONTRATOS.md", "utf8");
const E = (t: unknown) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const nTabelas = Object.keys(TABELAS).length;
const nFormatos = Object.keys(Json.FORMATOS).length;
const nOps = Object.keys(OPERACOES).length;
const nCad = Object.keys(OPERACOES_CADASTRO).length;
const nAvisos = Object.keys(DADOS_POR_TIPO).length;
const op = val.operacoes;

// ---------------------------------------------------------------- a lista de ações, em palavras
const PORTA: Record<string, string> = { tela: "você", mcp: "agente", json: "JSON colado", efeito: "efeito de tarefa", sistema: "sistema", portal: "área do cliente" };
const quem = (o: (typeof OPERACOES)[string]) => o.portas.map((p) => PORTA[p]).join(", ");
const agente = (o: (typeof OPERACOES)[string]) => o.agente === "nunca" ? (o.portas.includes("tela") ? "não faz (é sua)" : "do sistema")
  : !o.portas.includes("mcp") ? "não usa" : o.leitura ? "só lê" : o.agente === "direto" ? "faz na hora" : "vira sugestão";
const nomeLegivel = (n: string) => n.replace(/_/g, " ");
const acoes = Object.entries(OPERACOES).map(([n, o]) => ({ n, nome: nomeLegivel(n), grupo: o.grupo, desc: o.descricao, quem: quem(o), agente: agente(o) }));
const contaAgente = (a: string) => acoes.filter((x) => x.agente === a).length;

// ---------------------------------------------------------------- as decisões técnicas (só para consulta)
const cts = [...contratos.matchAll(/^\| (CT-\d+) \| \*\*([^*]+)\*\*/gm)].map((m) => ({ id: m[1], t: m[2].replace(/`/g, "").replace(/\s*\(.*?\)\s*$/, "") }));

// ---------------------------------------------------------------- seções
const card = (titulo: string, corpo: string, marca = "") => `<article class="card">${marca ? `<span class="marca ${marca === "Novo nesta versão" ? "nova" : ""}">${E(marca)}</span>` : ""}<h3>${E(titulo)}</h3>${corpo}</article>`;
const ex = (t: string) => `<p class="ex"><b>Exemplo.</b> ${t}</p>`;
const secoes: { id: string; titulo: string; html: string }[] = [
  {
    id: "aprovar", titulo: "O que você está aprovando",
    html: card("Os contratos: o combinado entre as partes do sistema", `<p>Um contrato diz, para cada coisa que entra ou sai do sistema, que formato ela tem e o que é barrado. A tela, o agente, o JSON que você cola e os processos usam os mesmos contratos. Se um dado chega errado, ele é barrado com uma frase em português, antes de chegar ao banco.</p>${ex("Uma parcela marcada como paga sem a data do pagamento é barrada com a frase \"parcela: paga tem a data do pagamento\". Isso vale venha ela da tela, do agente ou de um JSON.")}<p>A fase 2 teve quatro etapas. As três primeiras você já recebeu. A quarta, desta versão, é como o sistema conversa com o mundo de fora: a tela, o agente e o aviso que acorda o agente.</p>`)
      + card("Depois de aprovar", `<p>Os contratos passam a valer para a construção. Uma mudança depois vira uma decisão nova, registrada, como já acontece com o banco. O próximo passo é a fase 0: criar o repositório, a conta da Cloudflare e os bancos. Essa parte depende de você criar as contas.</p>`),
  },
  {
    id: "fichas", titulo: "As fichas",
    html: card(`${nTabelas} fichas, uma por tabela`, `<p>Cada tabela do banco tem uma ficha com o que cada campo aceita: texto, data, número, uma lista fechada de valores. O que o banco já barrava (por exemplo, um contrato sem cliente) agora também é barrado antes, com a mesma frase.</p>${ex("A ficha do contato aceita só o Instagram, para um lead que ainda não tem nome. Um contrato precisa do cliente, do início e da situação.")}`, "Feito nas etapas 1 a 3"),
  },
  {
    id: "formatos", titulo: "Os campos livres",
    html: card(`${nFormatos} formatos para os campos que guardam uma estrutura`, `<p>Alguns campos guardam uma estrutura inteira, como as condições comerciais de uma proposta ou as perguntas de um formulário. Cada um ganhou um formato, e todos os valores do protótipo foram conferidos (${val.json_conferidos} valores).</p>${ex("As condições comerciais dizem a forma de pagamento, as parcelas e o reajuste. Uma parcela com valor em reais quebrados (250,50) é barrada: o dinheiro é guardado em centavos.")}`, "Feito na etapa 1"),
  },
  {
    id: "processos", titulo: "Processos e tarefas",
    html: card("O formato dos Modelos de Processo e de Tarefa", `<p>Um Modelo de Processo diz as tarefas, a ordem, os pontos de checagem e de onde vem cada entrada. Antes de salvar, o sistema confere se tudo se liga: se uma tarefa usa um resultado que ninguém produz, o Modelo é barrado e diz onde.</p>${ex(`A tarefa "Gerar legenda" usa a pauta da tarefa anterior. Se alguém apaga a tarefa da pauta, salvar o Modelo dá erro: "a legenda usa t1.saidas.pauta, que não existe". No protótipo, ${val.ligacoes_erradas} ligações erradas de propósito foram todas barradas.`)}`, "Feito na etapa 2"),
  },
  {
    id: "acoes", titulo: "As ações do sistema",
    html: card(`${nOps} ações, numa lista só`, `<p>Tudo o que o sistema faz é uma ação com nome: aprovar um ponto, marcar uma parcela como paga, criar um contato. São ${nOps - nCad} ações com nome próprio e ${nCad} de cadastro (criar, alterar e excluir de cada tabela de cadastro). Cada ação diz quem pode chamar, o que recebe, o que devolve e os erros.</p>${ex("\"Aprovar ponto\" é a mesma ação quando você aprova pelo celular ou pela tela do computador. O agente não tem essa ação: se tentar, recebe \"o agente não faz aprovar_ponto: é sua\".")}`, "Feito na etapa 3")
      + `<article class="card lista"><h3>A lista completa</h3><p class="mut">Procure pelo nome ou filtre pelo que o agente pode fazer.</p>
<div class="filtros" role="group" aria-label="Filtro">${[["todas", "Todas"], ["só lê", "Só leem"], ["faz na hora", "Agente faz na hora"], ["vira sugestão", "Agente sugere"], ["não faz (é sua)", "Só você"], ["do sistema", "Do sistema"], ["não usa", "O agente não usa"]].map(([v, t], i) => `<button type="button" class="pilula${i ? "" : " ativa"}" data-f="${E(v)}" aria-pressed="${i ? "false" : "true"}">${E(t)}</button>`).join("")}</div>
<label class="busca"><span>Procurar</span><input id="busca" type="search" placeholder="Ex.: parcela, ponto, contato" autocomplete="off"></label>
<p class="mut" id="conta"></p><div id="acoes" class="acoes"></div></article>`,
  },
  {
    id: "agente", titulo: "O que o agente pode fazer",
    html: card("O agente propõe, você aprova", `<div class="tres"><div><b>${contaAgente("só lê") + contaAgente("faz na hora")}</b><span>ele faz na hora: ler, cuidar da fila da IA, preparar os pontos, escrever proposta em rascunho, anotar</span></div><div><b>${contaAgente("vira sugestão")}</b><span>viram sugestão para você aprovar: aplicar processo, criar tarefa, cadastros, exclusões</span></div><div><b>${contaAgente("não faz (é sua)")}</b><span>são só suas: aprovar ponto, decidir sugestão, configurações, pagamento, estado de contrato</span></div></div><p>Entre "faz na hora" e "vira sugestão", você pode mudar o padrão de cada ação nas Configurações. O que é só seu não muda.</p>${ex("O agente acha que um processo de onboarding deve começar para a Clínica X. Ele chama \"aplicar processo\", e a resposta é \"virou sugestão\". O processo só começa quando você aprova a sugestão.")}`, "Feito na etapa 3"),
  },
  {
    id: "portas", titulo: "As três portas",
    html: card("1. A tela (a API)", `<p>Cada ação que você faz tem um endereço próprio, que a tela chama. São ${portas.api.rotas} endereços, montados da lista de ações: uma ação nova ganha o endereço sozinha. O documento com todos eles segue o padrão de mercado (OpenAPI) e foi conferido por um validador independente.</p>${ex("Você exclui um contato na tela, e a tela chama o endereço de excluir contato. Se o contato tem um contrato vigente, a resposta diz o que ainda está aberto, e nada é apagado.")}<p>Toda ação que grava leva uma chave de repetição. Se a internet do celular cai no meio e a tela manda de novo, a mesma ação não acontece duas vezes.</p>`, "Novo nesta versão")
      + card("2. O agente (as ferramentas do MCP)", `<p>O agente enxerga ${portas.mcp.ferramentas} ferramentas, cada uma com uma descrição em português dizendo o que faz e se faz na hora ou vira sugestão. As ${nCad} ações de cadastro entram por duas ferramentas de apoio: uma mostra os cadastros, a outra faz a ação. Assim o agente não carrega mais de cem ferramentas, o que o confundiria e gastaria cota à toa. As ações que são só suas nem aparecem para ele.</p>${ex("Para anotar \"Dra. Ana responde melhor por áudio\" na ficha da Clínica X, o agente usa a ferramenta de cadastro com \"criar nota\". Nota ele faz na hora. Para criar um compromisso, a mesma ferramenta devolve \"virou sugestão\".")}`, "Novo nesta versão")
      + card("3. O canal (o aviso que acorda o agente)", `<p>No seu computador, das 9h às 17h, o canal pergunta ao sistema a cada 30 segundos se há aviso novo. Isso não gasta cota. Dos ${nAvisos} tipos de aviso, só ${Object.values(AVISOS_DO_CANAL).filter((c) => c.vai !== false).length} acordam o agente, porque cada aviso que chega ao agente gasta cota: tarefa da IA pronta, ponto esperando você (ele prepara), ponto aprovado (ele segue) e tarefa da IA que falhou e voltou para a fila. Os outros servem aos lembretes e às mensagens para você.</p><p>O aviso leva só o tipo e o número do registro, com uma frase fixa. Nenhum texto de cliente vai junto: o agente busca o conteúdo pelas ferramentas. Assim, ninguém consegue mandar uma instrução para o agente escondida num formulário ou numa mensagem.</p><p><b>Claude Code ou Codex, pelo botão.</b> Nas Configurações, o botão "ferramenta preferida" escolhe quem é acordado, numa lista de ferramentas que você mesmo edita. No Claude Code, o canal avisa a janela aberta. No Codex, um programa no mesmo computador, o iniciador, abre o Codex com o mesmo aviso, e ele trabalha pelas mesmas ferramentas, com as mesmas regras. Os dois funcionam como conectores: o núcleo do sistema só publica os avisos, e trocar ou desligar um não mexe nele. As rotinas das 7h e das 19h, o botão "Aprovar e continuar" e o "Iniciar reunião" também vão para a ferramenta escolhida.</p><p><b>Avisos para você, como o SNS.</b> O sistema solta cada aviso uma vez, e cada canal ligado recebe a sua cópia: hoje Telegram e e-mail; WhatsApp ou uma chamada a outro sistema entram como conector novo, sem mexer no núcleo.</p>${ex(`No protótipo, dos ${portas.canal.avisos_no_prototipo} avisos, ${portas.canal.vao_ao_agente} acordariam o agente.`)}`, "Novo nesta versão"),
  },
  {
    id: "erros", titulo: "Quando dá errado",
    html: card(`${CodigoErro.options.length} tipos de erro, sempre com uma frase em português`, `<p>Todo erro diz o que aconteceu e o que ajuda a resolver. Os três mais comuns:</p><ul><li><b>Alguém mudou antes de você.</b> Você e o agente editam o mesmo contato ao mesmo tempo: quem salva por último recebe "isto mudou enquanto você editava", com a versão atual. Nada é gravado por cima.</li><li><b>Ainda tem coisa aberta.</b> Excluir a Clínica X volta com a lista: o contrato vigente, 2 projetos, 3 entregáveis e 2 processos.</li><li><b>Uma regra barrou.</b> A parcela paga sem a data volta com a frase da regra.</li></ul>`, "Feito na etapa 3"),
  },
  {
    id: "conferido", titulo: "Como foi conferido",
    html: card("Tudo conferido com o mês de teste", `<ul class="conf"><li><b>${val.registros}</b> registros do protótipo passam nos contratos, sem erro.</li><li><b>${val.errados + val.ligacoes_erradas + op.chamadas_erradas}</b> exemplos errados de propósito, todos barrados pelo motivo certo.</li><li><b>${val.bons + val.ligacoes_boas + op.chamadas_boas}</b> exemplos certos, todos aceitos.</li><li><b>${op.erros_do_banco_traduzidos.length}</b> erros de verdade do banco viram a frase certa.</li><li><b>${portas.api.rotas}</b> endereços da tela num documento válido, e as ${portas.mcp.ferramentas} ferramentas do agente com formatos válidos.</li></ul><p class="mut">A conferência completa do pacote está em TESTES_CONFORMIDADE.md.</p>`),
  },
  {
    id: "decidir", titulo: "O que é seu decidir",
    html: card("Aprovar a fase 2", `<p>É a única decisão desta página. Aprovar quer dizer: os contratos ficam valendo para a construção, e mudar algum depois vira uma decisão nova.</p><p>Para aprovar, responda no chat: <b>"Aprovo a fase 2"</b>. Se algo não fizer sentido, diga o quê, e eu ajusto antes.</p>`)
      + card("Perguntas que continuam abertas", `<p>Estas não impedem a aprovação, porque o banco e os contratos já estão preparados para qualquer resposta:</p><ul><li>Claude Code e Codex (Q-090): você já decidiu que o botão escolhe a ferramenta, numa lista que você edita. Continuam em aberto a máquina na nuvem, o que fazer quando a ferramenta escolhida chega no limite de uso e como o Codex faz as rotinas, os botões e as mensagens.</li><li>Anexos fixos de uma tarefa (Q-089).</li><li>Os valores padrão das Configurações, como o horário dos lembretes (Q-004 e outras).</li></ul>`)
      + `<details class="card"><summary>Lista técnica das decisões da fase 2, só para consulta (${cts.length})</summary><ul class="cts">${cts.map((c) => `<li><b>${E(c.id)}</b> ${E(c.t)}</li>`).join("")}</ul></details>`,
  },
];

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Revisão da fase 2 — mHBOS</title>
<meta name="claude:search" content="Página de revisão da fase 2 (contratos) de um sistema de mapeamento de processos com pontos de checagem: explica em português simples as fichas, os formatos, os processos, a lista de ações, o que o agente de IA pode fazer, a API, as ferramentas do agente e o canal de avisos, com exemplos e uma lista de ações com busca e filtros. Cartões brancos sobre fundo cinza, menu lateral no computador.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#eef0f3,#141518);--card:light-dark(#ffffff,#1f2125);--ink:light-dark(#15171a,#eceef1);--mut:light-dark(#5b6170,#a3a9b5);--line:light-dark(#dde1e7,#30333a);--azul:light-dark(#2563eb,#6b9bff);--azul-ink:#ffffff;--azul-suave:light-dark(#e3ecfd,#1d2a44);--verde:light-dark(#e3f4e8,#1b3324);--verde-ink:light-dark(#17643a,#8fdcad)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;scroll-behavior:auto!important}}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}
h1,h2,h3{line-height:1.15;margin:0;font-weight:650}
a{color:var(--azul)}
.casca{display:grid;grid-template-columns:minmax(0,1fr);max-width:1240px;margin:0 auto;padding:0 16px 48px}
header{padding:28px 0 8px}
header h1{font-size:clamp(28px,4.5vw,42px)}
header p{margin:6px 0 0;color:var(--mut)}
.status{display:inline-block;margin-top:12px;background:var(--azul-suave);color:var(--azul);font-weight:600;font-size:14px;padding:6px 14px;border-radius:999px}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:20px 0 4px}
.nums div{background:var(--card);border-radius:16px;padding:14px 16px;display:flex;flex-direction:column}
.nums b{font-size:30px;line-height:1.1}
.nums span{color:var(--mut);font-size:14px}
nav.menu{display:flex;gap:8px;overflow-x:auto;padding:12px 0;position:sticky;top:0;background:var(--bg);z-index:2}
nav.menu a{flex:none;text-decoration:none;color:var(--ink);background:var(--card);border-radius:999px;padding:10px 16px;font-size:15px;min-height:44px;display:flex;align-items:center}
nav.menu a:hover,nav.menu a:focus-visible{background:var(--azul-suave);color:var(--azul);outline:none}
section{padding-top:22px}
section>h2{font-size:22px;margin:0 0 12px}
.card{background:var(--card);border-radius:18px;padding:20px 22px;margin:0 0 14px;position:relative}
.card h3{font-size:18px;margin:0 0 8px;padding-right:0}
.card p{margin:8px 0;max-width:72ch}
.card ul{margin:8px 0;padding-left:1.2em;max-width:72ch}
.card li{margin:6px 0}
.marca{display:inline-block;font-size:13px;font-weight:600;border-radius:999px;padding:3px 10px;margin-bottom:8px;background:var(--bg);color:var(--mut)}
.marca.nova{background:var(--verde);color:var(--verde-ink)}
.ex{background:var(--bg);border-radius:12px;padding:10px 14px}
.mut{color:var(--mut)}
.tres{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:6px 0 10px}
.tres div{background:var(--bg);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}
.tres b{font-size:28px;line-height:1.1;color:var(--azul)}
.filtros{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.pilula{font:inherit;font-size:15px;border:0;border-radius:999px;padding:10px 16px;min-height:44px;background:var(--bg);color:var(--ink);cursor:pointer}
.pilula.ativa{background:var(--azul);color:var(--azul-ink)}
.pilula:focus-visible,.busca input:focus-visible{outline:3px solid var(--azul-suave);outline-offset:2px}
.busca{display:flex;flex-direction:column;gap:4px;max-width:420px}
.busca span{font-size:14px;color:var(--mut)}
.busca input{font:inherit;font-size:16px;padding:11px 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);min-height:44px}
.acoes{display:grid;gap:8px;margin-top:8px}
.acao{border:1px solid var(--line);border-radius:14px;padding:10px 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px}
.acao b{font-weight:600}
.acao .tag{grid-row:span 2;align-self:center;font-size:13px;border-radius:999px;padding:4px 10px;background:var(--bg);white-space:nowrap}
.acao .tag.sua{background:var(--azul-suave);color:var(--azul)}
.acao small{color:var(--mut);font-size:14px}
.conf b{color:var(--azul)}
details.card summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
.cts{columns:2 320px;font-size:14px}
.cts li{break-inside:avoid}
footer{color:var(--mut);font-size:14px;padding-top:12px}
@media(min-width:900px){
 .casca{grid-template-columns:230px minmax(0,1fr);gap:0 32px;padding-top:0}
 header{grid-column:1/-1}
 nav.menu{flex-direction:column;align-self:start;position:sticky;top:16px;overflow:visible;padding:22px 0}
 nav.menu a{border-radius:12px}
 main{grid-column:2}
 footer{grid-column:2}
}
@media(max-width:600px){.card{padding:16px}.acao{grid-template-columns:minmax(0,1fr)}.acao .tag{grid-row:auto;justify-self:start}}
</style>
</head>
<body>
<div class="casca">
<header>
 <h1>Revisão da fase 2: os contratos</h1>
 <p>mHBOS · versão ${E(versao)} · gerada de <code>contratos/gerar_pagina_revisao.ts</code></p>
 <span class="status">Esperando sua revisão</span>
 <div class="nums"><div><b>${nTabelas}</b><span>fichas de tabela</span></div><div><b>${nFormatos}</b><span>formatos de campo</span></div><div><b>${nOps}</b><span>ações do sistema</span></div><div><b>${portas.mcp.ferramentas}</b><span>ferramentas do agente</span></div></div>
</header>
<nav class="menu" aria-label="Seções">${secoes.map((s) => `<a href="#${s.id}">${E(s.titulo)}</a>`).join("")}</nav>
<main>
${secoes.map((s) => `<section id="${s.id}"><h2>${E(s.titulo)}</h2>${s.html}</section>`).join("\n")}
</main>
<footer>As fichas, os formatos, a lista de ações e as portas saem do pacote: o código está em <code>contratos/</code> e as decisões em CONTRATOS.md.</footer>
</div>
<script>
{
const ACOES = ${JSON.stringify(acoes.map((a) => [a.nome, a.grupo, a.desc, a.quem, a.agente]))};
const lista = document.getElementById("acoes"), conta = document.getElementById("conta"), busca = document.getElementById("busca");
let filtro = "todas";
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const visiveis = () => { const q = busca.value.trim().toLowerCase(); return ACOES.filter((a) => (filtro === "todas" || a[4] === filtro) && (!q || (a[0] + " " + a[1] + " " + a[2]).toLowerCase().includes(q))); };
function desenha() {
  const v = visiveis();
  conta.textContent = v.length + (v.length === 1 ? " ação" : " ações");
  lista.innerHTML = v.map((a) => '<div class="acao"><b>' + esc(a[0]) + '</b><span class="tag' + (a[4] === "não faz (é sua)" ? " sua" : "") + '">agente: ' + esc(a[4]) + '</span><small>' + esc(a[2]) + ' · quem chama: ' + esc(a[3]) + '</small></div>').join("");
}
document.querySelectorAll(".pilula").forEach((b) => b.addEventListener("click", () => {
  filtro = b.dataset.f;
  document.querySelectorAll(".pilula").forEach((x) => { x.classList.toggle("ativa", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  desenha();
}));
busca.addEventListener("input", desenha);
addEventListener("claude:export", (e) => e.detail.setRows("#acoes", ACOES.map((a) => ({ "Ação": a[0], "Grupo": a[1], "O que faz": a[2], "Quem chama": a[3], "Agente": a[4] }))));
desenha();
}
</script>
<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>
</body>
</html>
`;
writeFileSync(AQUI + "../visualizacao/revisao_fase2.html", html);
console.log(`visualizacao/revisao_fase2.html: ${secoes.length} seções, ${acoes.length} ações, ${cts.length} decisões`);
