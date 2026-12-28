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

const SO_NA_PRINCIPAL = "\n    if: github.event_name == 'push' && github.ref == 'refs/heads/main'\n";

/** O texto de cada trabalho de uma automação. O que vem antes do primeiro também conta. */
function trabalhos(codigo: string): string[] {
  return codigo.split(/^(?= {2}[\w-]+:$)/m);
}

/** Automação do GitHub: ação travada pelo código completo, permissão declarada e nada que rode com as chaves (AGENTS.md §7). */
export function riscosNaAutomacao(texto: string): string[] {
  const linhas = texto.split("\n").map((linha) => linha.replace(/(^|\s)#.*$/, "").trimEnd());
  const codigo = linhas.join("\n");
  const soltas = [...codigo.matchAll(/^\s*(?:-\s+)?["']?uses["']?:\s*["']?([^\s"']+)/gm)]
    .map((m) => m[1] ?? "")
    .filter((acao) => !acao.startsWith("./") && !/@[0-9a-f]{40}$/.test(acao))
    .map((acao) => `versão solta: ${acao}`);
  const riscos = [
    [/\bpull_request_target\b/, "usa pull_request_target"],
    [/\bwrite-all\b/, "pede permissão total"],
    [/\bcontinue-on-error\b/, "segue em frente mesmo com erro"],
  ] as const;
  return [
    ...soltas,
    ...riscos.filter(([padrao]) => padrao.test(codigo)).map(([, nome]) => nome),
    ...(/^permissions:/m.test(codigo) ? [] : ["não declara as permissões"]),
    ...trabalhos(codigo)
      .filter((t) => /\bsecrets\b/.test(t) && !(/^ {4}needs: conferencia$/m.test(t) && t.includes(SO_NA_PRINCIPAL)))
      .map(() => "usa chave antes de juntar ou sem a conferência verde"),
  ];
}
