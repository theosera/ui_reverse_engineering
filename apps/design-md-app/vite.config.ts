import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Workspace-sources so dev doesn’t require pre-building core
      "design-md-core": path.resolve(root, "../../packages/design-md-core/src/index.ts"),
      "design-md-preview": path.resolve(root, "../../packages/design-md-preview/src/index.ts"),
    },
  },
  server: {
    port: 5177,
  },
});
