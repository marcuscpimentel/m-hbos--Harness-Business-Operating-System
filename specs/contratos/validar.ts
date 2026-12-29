// A prova dos contratos. Antes: python3 exportar_casos.py (roda o motor de prova e grava numa pasta temporária). Uso: node validar.ts
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import * as z from "zod";
import * as C from "./src/index.ts";
import * as P from "./src/portas.ts";
import * as Pe from "./src/pecas.ts";
import { FORMATOS } from "./src/json.ts";
import { DE_PARA } from "./de_para.ts";
const CT = tmpdir() + "/mhbos_contratos";
let ok = 0, tot = 0;
const t = (n: string, c: unknown, det?: unknown) => { tot++; if (c) ok++; console.log(c ? "PASSOU" : "FALHOU", n); if (!c && det !== undefined) console.log("   ", JSON.stringify(det).slice(0, 900)); };
const ler = (f: string) => JSON.parse(readFileSync(`${CT}/${f}.json`, "utf8")), pecas = ler("pecas"), { casos, processos } = ler("casos");
const TAB: Record<string, Pe.TabelaEsquema> = Object.fromEntries(pecas.esquemas.flatMap((e: any) => e.tabelas.map((x: any) => [x.nome, x])));
const ESSENCIAIS = pecas.esquemas.filter((e: any) => e.categoria === "essencial").map((e: any) => e.nome), emp = { tabelas: TAB, ligados: pecas.esquemas.map((e: any) => e.nome) as string[] };
const como = (n: string, q: C.Porta, d: any = {}, x: any = emp) => { const r = C.comoTratar(n, q, d, x); return r.trata === "barrada" ? r.erro.codigo : r.trata; };
// ---------------------------------------------------------------- registros
{ const db = new DatabaseSync(`${CT}/banco.db`, { readOnly: true }); let n = 0; const ruim: string[] = [], vistas = new Set<string>();
  for (const [nome, esq] of Object.entries(C.TABELAS)) for (const r of db.prepare(`SELECT * FROM ${nome}`).all() as any[]) {
    const o: any = {}; for (const [k, s] of Object.entries((esq as any).shape)) { const j = JSON.stringify(z.toJSONSchema(s as any, { unrepresentable: "any" })), v = r[k]; o[k] = v === null ? null : /"type":"boolean"/.test(j) && typeof v === "number" ? !!v : v; }
    let p = (esq as any).safeParse(o); if (!p.success) { for (const i of p.error.issues) { const k = i.path[0]; if (typeof o[k] === "string") try { o[k] = JSON.parse(o[k]); } catch { /* fica texto */ } } p = (esq as any).safeParse(o); }
    n++; vistas.add(nome); if (!p.success) ruim.push(`${nome}: ${p.error.issues[0].path.join(".")} ${p.error.issues[0].message}`);
  }
  t(`${n} registros de ${vistas.size} tabelas, gravados pelo motor, passam nos contratos`, !ruim.length && n > 500, [...new Set(ruim)].slice(0, 8));
  const av = (db.prepare("SELECT * FROM evento_sistema").all() as any[]).map((e) => C.Aviso.safeParse({ ...e, dados: e.dados && JSON.parse(e.dados) })); t(`os ${av.length} avisos do motor têm só ids, datas e palavras do sistema`, av.every((x) => x.success), av.find((x) => !x.success)?.error?.issues);
  const f = db.prepare("SELECT congelado c FROM bloco_aplicado").all() as any[]; t("o mapa guardado de cada bloco em uso passa no contrato", f.length > 0 && f.every((x) => FORMATOS.BlocoCongelado.safeParse(JSON.parse(x.c)).success)); }
// ---------------------------------------------------------------- peças
{ let igual = 0, mais = 0; const dif: any[] = [], frouxo: any[] = [], regra = new Map<string, number>(), funcoes = Object.fromEntries(pecas.funcoes.map((f: any) => [f.nome, { estado: "aprovada", definicao: f }]));
  for (const c of casos) {
    const s = c.peca.peca === "processo" ? Pe.Processo : c.peca.peca === "bloco" ? Pe.Bloco : null, r = s?.safeParse(c.peca);
    if (!c.formato) { if (r?.success) frouxo.push(c.peca.nome); continue; }
    if (!r!.success) { mais++; const m = r!.error!.issues[0].message; regra.set(m, (regra.get(m) ?? 0) + 1); continue; }
    let resp: any; try { resp = { avisos: c.peca.peca === "processo" ? C.conferirProcesso(c.peca, funcoes as any) : C.conferirBloco(c.peca, processos) }; } catch (e) { resp = { erro: (e as Error).message }; }
    if (JSON.stringify(resp) === JSON.stringify(c.erro ? { erro: c.erro } : { avisos: c.avisos })) igual++; else dif.push([c.peca.nome, resp, c.erro ?? c.avisos]);
  }
  t(`${igual} peças, certas e estragadas de propósito, recebem do contrato a mesma resposta do motor`, !dif.length && igual > 2000, dif.slice(0, 3));
  t("nenhuma peça que o formato recusa passa no contrato", !frouxo.length, frouxo.slice(0, 5)); console.log(`   o contrato ainda barra ${mais} que o formato deixava passar: ${[...regra].sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]).join("; ")}`);
  const e = [...pecas.esquemas.map((x: any) => Pe.Esquema.safeParse(x)), ...pecas.funcoes.map((x: any) => Pe.Funcao.safeParse(x)), ...pecas.pacotes.map((x: any) => Pe.Pacote.safeParse(x)), ...pecas.conexoes.map((x: any) => Pe.Conexao.safeParse(x))]; t(`os ${pecas.esquemas.length} esquemas, as ${pecas.funcoes.length} funções e os ${pecas.pacotes.length} pacotes passam no contrato`, e.every((x) => x.success), e.find((x) => !x.success)?.error?.issues?.slice(0, 3)); }
// ---------------------------------------------------------------- quem pode o quê
const agente = Object.entries(C.OPERACOES).filter(([, o]) => o.portas.includes("mcp") && o.agente !== "nunca").map(([n]) => n);
const DE_VOCE = ["aprovar_ponto", "reprovar_ponto", "liberar_ponto", "decidir_sugestao", "alterar_configuracao", "criar_credencial", "revogar_credencial", "dispensar_etapa", "dispensar_processo", "dispensar_bloco", "dispensar_item", "aprovar_funcao", "cadastrar_conexao", "ligar_conexao", "liberar_acao", "autorizar_chamada", "alterar_esquema", "ligar_esquema", "instalar_pacote", "decidir_aprendizado", "copiar_modelo"];
t("aprovar, dispensar, dar acesso, liberar ação, mudar esquema e configurar são só seus, mesmo se a autonomia mandar o contrário", DE_VOCE.every((n) => n in C.OPERACOES && como(n, "mcp", {}, { ...emp, autonomia: { [n]: "direto" } }) === "sem_permissao"));
t("o agente não aceita proposta, não marca dinheiro como recebido e não confirma parcela, nem como sugestão", ["aceitar_proposta", "marcar_recebido", "confirmar_parcelas", "cancelar_recebimento", "recusar_proposta"].every((a) => como("executar_acao", "mcp", { acao: a, dados: {} }) === "sem_permissao"));
const alt = (tabela: string, dados: any, q: C.Porta = "mcp", x: any = emp, quando?: string) => como("alterar_registro", q, { tabela, id: "x", dados, quando }, x);
t("nem por fora: o estado da proposta e do recebimento só muda pela ação, para todo mundo; o do contrato, só por você", alt("proposta", { estado: "aceita" }) === "sem_permissao" && alt("proposta", { estado: "aceita" }, "tela") === "sem_permissao" && alt("recebimento", { situacao: "recebido" }, "tela") === "sem_permissao" && alt("contrato", { estado: "vigente" }) === "sem_permissao" && alt("contrato", { estado: "vigente" }, "tela") === "direto");
t("o que a tabela libera o agente grava na hora; o resto vira sugestão; excluir é sempre sugestão", alt("entregavel", { data_prevista: "2027-01-05" }) === "direto" && alt("entregavel", { data_prevista: "2027-01-05", titulo: "x" }) === "vira_sugestao" && alt("contato", { nome: "x" }) === "vira_sugestao" && como("excluir_registro", "mcp", { tabela: "conversa", id: "x", versao_registro: 1 }) === "vira_sugestao" && como("criar_registro", "mcp", { tabela: "conversa", dados: { contato_id: "a", quando: "2027-01-05T10:00:00Z", meio: "email", resumo: "x" } }) === "direto");
t("você pode mudar a autonomia de uma tabela, menos no que é só seu", alt("contato", { nome: "x" }, "mcp", { ...emp, autonomia: { "alterar_registro:contato": "direto" } }) === "direto" && alt("contrato", { estado: "vigente" }, "mcp", { ...emp, autonomia: { "alterar_registro:contrato": "direto" } }) === "sem_permissao");
t("dado errado é barrado com o motivo: campo que não existe, opção inválida, data torta e valor em reais", [{ nada: 1 }, { situacao: "talvez" }, { data_prevista: "05/01/2027" }].every((d) => alt("entregavel", d, "tela") === "formato_invalido") && como("criar_registro", "tela", { tabela: "parcela_proposta", dados: { proposta_id: "a", ordem: 1, descricao: "x", valor: 10.5 } }) === "formato_invalido");
t("tabela ou ação de um esquema desligado não existe para ninguém", como("criar_registro", "tela", { tabela: "marca", dados: { nome: "x" } }, { tabelas: {}, ligados: [] }) === "esquema_desligado" && como("executar_acao", "tela", { acao: "confirmar_parcelas", dados: { proposta_id: "a", parcelas: [{ descricao: "x", valor: 1, vence_em: null }] } }, { ...emp, ligados: ["propostas"] }) === "esquema_desligado");
t("o que entra por JSON colado sempre vira sugestão", ["criar_registro", "publicar_processo", "alterar_configuracao"].every((n) => como(n, "json", { tabela: "contato", dados: { tipo: "pessoa", nome: "x" } }) === "vira_sugestao"));
t("efeito que mexe com dinheiro só roda depois do ponto", C.conferirEfeito({ op: "criar_registro", dados: { tabela: "recebimento", dados: { descricao: "x", valor: 1 } } }, "", emp).length > 0 && C.conferirEfeito({ op: "criar_registro", dados: { tabela: "recebimento", dados: { descricao: "x", valor: "{{etapa.valor}}" } }, quando: "depois_do_ponto" }, "", emp).length === 0 && C.conferirEfeito({ op: "aprovar_ponto", dados: {} }).length > 0);
t("o porteiro e o programa do computador só fazem o que é deles", como("conferir_acao", "programa") === "direto" && como("aprovar_ponto", "programa") === "sem_permissao" && como("criar_registro", "programa", { tabela: "contato", dados: {} }) === "sem_permissao" && como("registrar_arquivo", "mcp") === "sem_permissao");
t("os campos sigilosos não chegam ao agente", !("documento" in C.limparParaOAgente(TAB.contato, { nome: "x", documento: "1" })));
// ---------------------------------------------------------------- excluir, erro, repetição
{ const reg = { cliente: [{ id: "k", contato_id: "a", situacao: "ex_cliente" }], negociacao: [{ id: "n", contato_id: "a", titulo: "Site", situacao: "aberta" }], proposta: [{ id: "p", contato_id: "a", titulo: "V1", estado: "recusada" }], item_proposta: [{ id: "i", proposta_id: "p" }], conversa: [{ id: "c", contato_id: "a" }], processo_aplicado: [{ id: "z", assunto_entidade: "contato", assunto_id: "a", estado: "em_andamento" }] };
  t("excluir mostra só o que ainda está aberto, e as partes saem junto", JSON.stringify(C.pendenciasDaExclusao("contato", "a", TAB, reg).map((x) => x.id)) === '["n","z"]' && JSON.stringify(C.partesDaExclusao("proposta", "p", TAB, reg).map((x) => x.id)) === '["i"]'); }
t("erro do banco vira frase", C.traduzirErroDoBanco("CHECK constraint failed: ck_processo_aplicado__dispensado_tem_motivo")?.mensagem.includes("dispensado tem motivo") && C.traduzirErroDoBanco("UNIQUE constraint failed: bloco.nome") !== undefined);
t("todo erro com nome traz o que ajuda a resolver", !C.ErroOperacao.safeParse({ codigo: "exclusao_bloqueada", mensagem: "x" }).success && !C.ErroOperacao.safeParse({ codigo: "precisa_confirmar", mensagem: "x" }).success && C.ErroOperacao.safeParse({ codigo: "editado_por_outro", mensagem: "x", versao_atual: 3 }).success);
t("a etapa refeita usa a mesma chave, e o efeito não se repete", C.chaveDoEfeito({ processo_id: "p", etapa_id: "e1", apelido: "a", posicao: 0 }) === C.chaveDoEfeito({ processo_id: "p", etapa_id: "e2", apelido: "a", posicao: 0 }));
// ---------------------------------------------------------------- portas
const api = P.documentoOpenApi("2.0"), mcp = P.ferramentasMcp(), nomes = new Set(mcp.map((x) => x.name)), rotas = Object.values(api.paths).flatMap((x: any) => Object.values(x)).map((x: any) => x.operationId);
t("cada operação sua e do programa tem um endereço, uma vez só", rotas.length === new Set(rotas).size && Object.entries(C.OPERACOES).every(([n, o]) => rotas.includes(n) === (o.portas.includes("tela") || o.portas.includes("programa"))));
t("nenhuma operação que é só sua vira ferramenta do agente", mcp.every((f) => !f.operacao || C.OPERACOES[f.operacao].agente !== "nunca") && DE_VOCE.every((n) => !nomes.has(n)));
t("com mais 18 esquemas instalados, o agente continua com as mesmas ferramentas", !mcp.some((f) => Object.keys(TAB).some((x) => new RegExp(`(^|_)${x}(_|$)`).test(f.name) && !Object.keys(C.TABELAS).includes(x))));
const NEGOCIO = /\b(clientes?|contatos?|leads?|propostas?|contratos?|parcelas?|vendas?|posts?|marcas?|ag[êe]ncia|cl[íi]nica|figma|canva|instagram)\b/i, ops = Object.entries(C.OPERACOES).filter(([n, o]) => NEGOCIO.test(n.replaceAll("_", " ")) || NEGOCIO.test(o.descricao));
t("nenhuma operação do motor fala de um negócio (fora o exemplo de executar_acao)", ops.every(([n]) => n === "executar_acao"), ops.map((x) => x[0]));
const txt = P.INSTRUCOES_MCP + JSON.stringify(P.AVISOS_DO_CANAL) + mcp.map((f) => f.description).join(" "), cit = [...txt.matchAll(/\b([a-z]+_[a-z_]+)\b/g)].map((m) => m[1]).filter((x) => /^(listar|assumir|obter|entregar|reportar|preparar|criar|alterar|excluir|executar|consultar|ver|operar|sugerir)_/.test(x) && x.length > 8);
t("toda ferramenta citada nas instruções e nos avisos existe", cit.every((x) => nomes.has(x) || x.endsWith("_")), [...new Set(cit.filter((x) => !nomes.has(x)))]);
t("todo contrato vira JSON Schema, inclusive o de cada tabela e de cada ação", Object.values(TAB).every((x) => P.contratoPublicado(x).criar.type === "object") && Object.keys(P.acoesPublicadas()).length === Object.keys(C.ACOES).length);
t("toda ação é de um essencial que existe", Object.values(C.ACOES).every((a) => [a.esquema, ...(a.precisa ?? [])].every((x) => ESSENCIAIS.includes(x))));
const n = P.notificacaoDoCanal({ ordem: 4, tipo: "etapa_pronta", entidade: "etapa", entidade_id: "e1", dados: { quem: "agente" } } as any); t("o aviso acorda o agente só quando o trabalho é dele, com texto fixo", n?.params.content.includes("assumir_etapa") && P.notificacaoDoCanal({ ordem: 5, tipo: "etapa_pronta", entidade: "etapa", entidade_id: "e", dados: { quem: "pessoa" } } as any) === null);
// ---------------------------------------------------------------- nada se perdeu
{ const fn = new Set([...pecas.funcoes.map((f: any) => f.nome), "criar_pastas"]), pr = new Set([...Object.keys(processos), "fechar_mes"]), falta = Object.entries(DE_PARA).filter(([, d]) => { const [k, v] = d.split(":"); return !(k === "op" ? v in C.OPERACOES : k === "acao" ? v in C.ACOES : k === "funcao" ? fn.has(v) : k === "processo" ? pr.has(v) : TAB[v.split(".")[0]]?.campos.some((c) => c.nome === v.split(".")[1])); });
  t(`as ${Object.keys(DE_PARA).length} operações com nome da 1.73 têm um lugar que existe`, Object.keys(DE_PARA).length === 67 && !falta.length, falta); }
console.log(`${ok} de ${tot}`); console.log(`   ${Object.keys(C.OPERACOES).length} operações, ${Object.keys(C.ACOES).length} ações, ${rotas.length} rotas, ${mcp.length} ferramentas (${Math.round(JSON.stringify(mcp).length / 1000)} mil letras)`); if (ok !== tot) process.exit(1);
