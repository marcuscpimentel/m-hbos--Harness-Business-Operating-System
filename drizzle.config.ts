// O drizzle-kit só escreve o SQL das migrações. Quem aplica no D1 é o Wrangler (specs/BANCO.md, F-03).
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./packages/adapters/d1/src/schema.ts",
  out: "./db/migrations",
});
