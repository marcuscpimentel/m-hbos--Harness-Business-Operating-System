// Mede o processamento dentro do ambiente da Cloudflare rodando aqui. Uso: npm run medir
import { fileURLToPath } from "node:url";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  root: fileURLToPath(new URL("../../", import.meta.url)),
  plugins: [cloudflareTest({ miniflare: { compatibilityDate: "2026-12-01" } })],
  test: { include: ["testes/medicao/*.medida.ts"], fileParallelism: false },
});
