import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { Data, Effect } from "effect";
import { build } from "vite";

class OutputError extends Data.TaggedError("OutputError")<{
  readonly step: string;
  readonly cause: unknown;
}> {}

type Catalogue = import("../src/app/index.ts").Catalogue;
type Pages = readonly import("../src/app/index.ts").Page[];

const root = path.join(import.meta.dirname, "..");
const distDir = path.join(root, "dist");
const sourceDir = path.join(root, ".build", "functions");
export const outputDir = path.join(root, ".vercel", "output");
export const functionsDir = path.join(outputDir, "functions", "api");
export const functionNames = ["install", "view", "insights"] as const;

const outputVersion = 3;
const notFound = 404;

const runtime = { runtime: "nodejs24.x", handler: "index.mjs", launcherType: "Nodejs", shouldAddHelpers: false, supportsResponseStreaming: false };

const securityHeaders = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

const step = <A>(name: string, run: () => Promise<A>) => Effect.tryPromise({ try: run, catch: (cause) => new OutputError({ step: name, cause }) });

const entryOf = (name: string, skills: readonly string[]) =>
  `import { ${name}Handler } from ${JSON.stringify(path.join(root, "src/features/events/index.ts").replaceAll("\\", "/"))};\nexport default ${name}Handler(${JSON.stringify(skills)});\n`;

const bundleFunction = (name: string, skills: readonly string[]) =>
  step(`bundle function ${name}`, async () => {
    const entry = path.join(sourceDir, `${name}.ts`);
    const target = path.join(functionsDir, `${name}.func`);
    await mkdir(sourceDir, { recursive: true });
    await writeFile(entry, entryOf(name, skills));
    await build({
      logLevel: "warn",
      ssr: { noExternal: true },
      build: {
        ssr: entry,
        outDir: target,
        emptyOutDir: true,
        rolldownOptions: { output: { entryFileNames: "index.mjs", format: "es", codeSplitting: false } },
      },
    });
    await rm(path.join(target, "assets"), { recursive: true, force: true });
    await rm(path.join(target, ".vite"), { recursive: true, force: true });
    await writeFile(path.join(target, ".vc-config.json"), JSON.stringify(runtime));
  });

const configOf = (pages: Pages) => ({
  version: outputVersion,
  routes: [
    { src: "/(.*)", headers: securityHeaders, continue: true },
    { src: "/fonts/(.*)", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
    { src: "/assets/(.*)", headers: { "cache-control": "public, max-age=300, stale-while-revalidate=86400" }, continue: true },
    { handle: "filesystem" },
    { src: "/(.*)", status: notFound, dest: "/404.html" },
  ],
  overrides: Object.fromEntries(
    pages.filter((page) => page.file !== "index.html").map((page) => [page.file, { path: page.file.replace(/\.html$/v, "") }]),
  ),
});

const writeStatic = (pages: Pages) =>
  step("write vercel output", async () => {
    await cp(distDir, path.join(outputDir, "static"), { recursive: true });
    await writeFile(path.join(outputDir, "config.json"), JSON.stringify(configOf(pages)));
  });

export const writeVercelOutput = (catalogue: Catalogue, pages: Pages) => {
  const skills = catalogue.skills.map((skill) => skill.name);
  const clear = step("clear vercel output", async () => {
    await rm(outputDir, { recursive: true, force: true });
  });
  const functions = Effect.all(
    functionNames.map((name) => bundleFunction(name, skills)),
    { concurrency: 1 },
  );
  return Effect.andThen(clear, Effect.andThen(functions, writeStatic(pages)));
};
