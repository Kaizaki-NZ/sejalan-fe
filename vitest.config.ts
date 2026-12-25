import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      // komponen dan halaman diuji di browser lewat `e2e/`, jadi yang dihitung di sini hanya kode datanya
      include: ["src/data/**/*.ts", "src/lib/**/*.ts", "src/app/lapor/**/*.ts"],
      reporter: ["text"],
      thresholds: { statements: 68, branches: 66, functions: 60, lines: 68 },
    },
  },
});
