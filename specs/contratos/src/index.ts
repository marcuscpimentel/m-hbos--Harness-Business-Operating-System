// Pacote de contratos (fase 2). No monorepo: packages/contracts (METODO_IMPLEMENTACAO.md §2).
// Fonte única dos formatos: API, MCP, interface, canal e entrada por JSON usam estes esquemas (CONTRATOS.md).
export * from "./tipos.ts";
export * as Json from "./json.ts";
export * from "./entidades.ts";
export * from "./eventos.ts";
export * from "./regras.ts";
export * from "./processos.ts";
export * from "./conferir_processo.ts";
export * from "./operacoes.ts";
export * from "./operacoes_cadastro.ts";
export * from "./catalogo.ts";
