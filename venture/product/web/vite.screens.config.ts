// Step 22: builds each MCP App screen into one self-contained HTML file (script and styles inside), because a screen
// is served as a ui:// resource and the host's sandbox loads nothing else from us. One screen per run: SCREEN=month.
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const screen = process.env.SCREEN ?? "month";
export default defineConfig({
  root: path.resolve(import.meta.dirname, "screens", screen),
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  build: { outDir: path.resolve(import.meta.dirname, "dist-screens", screen), emptyOutDir: true, sourcemap: false },
});
