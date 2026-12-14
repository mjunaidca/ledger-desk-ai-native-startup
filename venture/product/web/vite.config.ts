// The sign-in screens: a React app built to static files that the same Worker serves (the founder's pick G = c,
// 14 December 2026). Every call goes to the Worker on the same address, so sign-in cookies stay first-party.
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  build: { outDir: "dist", emptyOutDir: true, sourcemap: false },
});
