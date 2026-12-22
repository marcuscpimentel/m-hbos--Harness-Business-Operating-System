// drizzle-kit só gera o SQL das migrações a partir do schema.ts; quem aplica no D1 é o Wrangler (MODELO_FISICO.md, F-03).
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./migrations",
});
