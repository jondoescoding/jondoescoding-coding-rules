import { defineConfig } from "vite";

export default defineConfig({
  ssr: { noExternal: true },
  build: {
    ssr: "src/cli.ts",
    outDir: "bin",
    emptyOutDir: true,
    target: "node20",
    minify: false,
    rolldownOptions: {
      output: { entryFileNames: "jondoescoding-skills.js", format: "es", codeSplitting: false, banner: "#!/usr/bin/env node" },
    },
  },
});
