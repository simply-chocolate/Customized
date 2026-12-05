import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const webDir = fileURLToPath(new URL(".", import.meta.url));
const rootDir = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  root: webDir,
  plugins: [react()],
  server: {
    port: 5173,
    // Forward API calls to the Oak backend (`deno task dev`), so the browser only talks to one origin.
    proxy: { "/api": "http://localhost:8000" },
    // Allow importing ../shared and the root node_modules, which sit outside web/.
    fs: { allow: [rootDir] },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
