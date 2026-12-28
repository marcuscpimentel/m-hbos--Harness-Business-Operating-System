// A página "mHBOS no ar" da fase 0. É a única sem pedido de acesso, porque não lê nem mostra dado nenhum.
// A API de verdade entra depois da fase 3 e pede acesso em tudo (AGENTS.md §7).

const PAGINA = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>mHBOS no ar</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f3f4f6; color: #111827; font-family: system-ui, sans-serif; }
main { margin: 24px; padding: 40px 48px; border-radius: 20px; background: #fff; text-align: center; }
h1 { margin: 0; font-size: 28px; }
</style>
</head>
<body><main><h1>mHBOS no ar</h1></main></body>
</html>
`;

const PROTECAO = {
  "cache-control": "no-store",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex",
};

function responder(texto: string | null, status: number, tipo: string, extras: Record<string, string> = {}): Response {
  return new Response(texto, {
    status,
    headers: { ...PROTECAO, "content-type": `${tipo}; charset=utf-8`, ...extras },
  });
}

export default {
  fetch(pedido: Request): Response {
    if (new URL(pedido.url).pathname !== "/") {
      return responder("Esta página não existe. Volte para o endereço inicial.", 404, "text/plain");
    }
    if (pedido.method !== "GET" && pedido.method !== "HEAD") {
      return responder("Esta página só pode ser aberta, e não recebe nada.", 405, "text/plain", { allow: "GET, HEAD" });
    }
    return responder(pedido.method === "HEAD" ? null : PAGINA, 200, "text/html");
  },
};
