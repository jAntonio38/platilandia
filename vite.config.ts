import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Número de versión: el de la compilación en GitHub Actions (vacío en el ordenador).
const run = process.env.GITHUB_RUN_NUMBER ?? "";

// Misma estructura que JJMusik y Numilandia: app/, components/, helpers/, static/.
export default defineConfig({
  plugins: [react()],
  define: {
    __PLATI_VERSION__: JSON.stringify(run),
  },
  publicDir: "static",
  base: "./",
  build: { outDir: "dist", sourcemap: false },
});
