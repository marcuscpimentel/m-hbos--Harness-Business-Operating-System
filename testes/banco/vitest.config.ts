// Os testes que rodam dentro do ambiente da Cloudflare, com o D1 de verdade rodando aqui. Uso: npm run test:banco
import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const raiz = fileURLToPath(new URL("../../", import.meta.url));

export default defineConfig({
  root: raiz,
  plugins: [
    cloudflareTest(async () => ({
      miniflare: {
        compatibilityDate: "2026-12-01",
        d1Databases: ["DB"],
        bindings: { MIGRACOES: await readD1Migrations(`${raiz}db/migrations`) },
      },
    })),
  ],
  test: { include: ["{packages,apps,testes}/**/*.d1.ts"] },
});
