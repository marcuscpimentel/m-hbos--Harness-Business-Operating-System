// As regras de organização do AGENTS.md que dá para conferir por código.
// Cada função recebe o texto e devolve o que está errado. Lista vazia quer dizer que está certo.

const IMPORTA = /(?:from\s+|import\s+|import\(\s*|require\(\s*)["']([^"']+)["']/g;
const SQL =
  /\b(?:select\s[\s\S]+?\sfrom\s+\w|insert\s+(?:or\s+\w+\s+)?into\s+\w|update\s+\w+\s+set\s|delete\s+from\s+\w|(?:create|alter|drop)\s+table\s)/i;
const NEGOCIO =
  /(?<![a-z])(?:clientes?|contatos?|leads?|propostas?|parcelas?|vendas?|posts?|figma|canva|instagram|telegram|cloudflare|claude|codex)(?![a-z])/gi;

/** O núcleo só importa os próprios arquivos e os contratos. */
export function importacoesProibidasNoNucleo(codigo: string): string[] {
  return [...codigo.matchAll(IMPORTA)]
    .map((m) => m[1] ?? "")
    .filter((alvo) => alvo !== "@mhbos/contracts" && !(alvo.startsWith("./") || alvo.startsWith("../")));
}

/** O núcleo não cita nenhum negócio nem fornecedor. */
export function palavrasDeNegocio(codigo: string): string[] {
  const separado = codigo.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ");
  return [...new Set([...separado.matchAll(NEGOCIO)].map((m) => m[0].toLowerCase()))];
}

/** Só o adaptador do banco escreve SQL. */
export function temSql(codigo: string): boolean {
  return SQL.test(codigo);
}

/** Toda dependência tem a versão exata. Pacote do próprio repositório usa "*". */
export function versoesSoltas(pacote: Record<string, unknown>): string[] {
  const grupos = ["dependencies", "devDependencies", "optionalDependencies"];
  return grupos.flatMap((grupo) =>
    Object.entries((pacote[grupo] ?? {}) as Record<string, string>)
      .filter(([nome, versao]) => (nome.startsWith("@mhbos/") ? versao !== "*" : !/^\d+\.\d+\.\d+$/.test(versao)))
      .map(([nome, versao]) => `${nome}@${versao}`),
  );
}
