import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const webDir = fileURLToPath(new URL(".", import.meta.url));
const rootDir = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  root: webDir,
  plugins: [react()],
  // Vite's cache of pre-bundled packages goes in node_modules (like SCP), not web/.vite, which the
  // React plugin would run Babel over (the "[BABEL] Note: … exceeds the max of 500KB" message).
  cacheDir: `${rootDir}node_modules/.vite`,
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
