import { copyFile, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { inspect } from "node:util";
import { Data, Effect } from "effect";
import { build } from "vite";
import { buildCatalogue } from "./catalogue/build-catalogue.ts";
import { writeVercelOutput } from "./vercel-output.ts";

class BuildError extends Data.TaggedError("BuildError")<{
  readonly step: string;
  readonly cause: unknown;
}> {}

type App = typeof import("../src/app/index.ts");
type Catalogue = import("../src/app/index.ts").Catalogue;
type Assets = import("../src/app/index.ts").Assets;

const root = path.join(import.meta.dirname, "..");
const workDir = path.join(root, ".build");
const clientDir = path.join(workDir, "client");
const serverDir = path.join(workDir, "server");
const islandDir = path.join(workDir, "island");
const outDir = path.join(root, "dist");
const assetsDir = path.join(outDir, "assets");
const require = createRequire(import.meta.url);
const inspectDepth = 6;

const step = <A>(name: string, run: () => Promise<A>) =>
  Effect.tryPromise({ try: run, catch: (cause) => new BuildError({ step: name, cause }) }).pipe(Effect.withLogSpan(name));

const clean = step("clean", async () => {
  await Promise.all([rm(workDir, { recursive: true, force: true }), rm(outDir, { recursive: true, force: true })]);
  await mkdir(assetsDir, { recursive: true });
});

const bundleScript = (name: string, entry: string, directory: string) =>
  step(`bundle ${name}`, async () => {
    await build({
      logLevel: "warn",
      build: {
        outDir: directory,
        emptyOutDir: true,
        rolldownOptions: {
          input: path.join(root, entry),
          output: { entryFileNames: `${name}.js`, format: "es", codeSplitting: false },
        },
      },
    });
  });

const bundleServer = step("bundle server", async () => {
  await build({
    logLevel: "warn",
    build: {
      ssr: path.join(root, "src/app/index.ts"),
      outDir: serverDir,
      emptyOutDir: true,
      rolldownOptions: { output: { entryFileNames: "app.js", format: "es" } },
    },
  });
});

const isApp = (loaded: unknown): loaded is App =>
  typeof loaded === "object" && loaded !== null && "pagesFor" in loaded && "renderPage" in loaded;

const loadApp = step("load app", async (): Promise<App> => {
  const loaded: unknown = await import(pathToFileURL(path.join(serverDir, "app.js")).href);
  if (!isApp(loaded)) throw new TypeError("The server bundle does not export pagesFor and renderPage");
  return loaded;
});

const read = (file: string) =>
  step(`read ${path.basename(file)}`, async () => {
    const text = await readFile(file, "utf8");
    return text;
  });

const write = (file: string, content: string) =>
  step(`write ${file}`, async () => {
    const target = path.join(outDir, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content);
  });

const copyStatic = (app: App) =>
  step("copy static files", async () => {
    await cp(path.join(root, "public"), outDir, { recursive: true });
    await Promise.all(
      Object.values(app.fontFiles).map(async (font) => {
        const target = path.join(outDir, font.href);
        await mkdir(path.dirname(target), { recursive: true });
        await copyFile(require.resolve(font.source), target);
      }),
    );
    await copyFile(path.join(workDir, "search", "search-engine.js"), path.join(assetsDir, "search-engine.js"));
    await copyFile(path.join(islandDir, "insights.js"), path.join(assetsDir, "insights.js"));
    await copyFile(path.join(islandDir, "assets", "stylex.css"), path.join(assetsDir, "insights.css"));
  });

const sitemapOf = (app: App, catalogue: Catalogue) => {
  const urls = app
    .pagesFor(catalogue)
    .filter((page) => page.indexed)
    .map((page) => `<url><loc>${app.siteOrigin}${page.path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
};

const writePages = (app: App, catalogue: Catalogue, assets: Assets) =>
  Effect.all(
    app.pagesFor(catalogue).map((page) => write(page.file, app.renderPage(page, assets, catalogue))),
    { concurrency: "unbounded" },
  );

const writeData = (app: App, catalogue: Catalogue) =>
  Effect.all([
    write(app.searchAssets.index.replace(/^\//v, ""), catalogue.searchIndex),
    write("favicon.svg", app.renderFavicon()),
    step("write catalogue", async () => {
      await writeFile(path.join(workDir, "catalogue.json"), JSON.stringify(catalogue));
    }),
    write("sitemap.xml", sitemapOf(app, catalogue)),
    write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${app.siteOrigin}/sitemap.xml\n`),
  ]);

const bundleEverything = Effect.all(
  [
    bundleScript("client", "src/app/client.ts", clientDir),
    bundleScript("search-engine", "src/search/engine.entry.ts", path.join(workDir, "search")),
    bundleScript("insights", "src/insights/island.entry.tsx", islandDir),
    bundleServer,
  ],
  { concurrency: 1 },
);

const readAssets = Effect.gen(function* readAssets() {
  const css = yield* read(path.join(serverDir, "assets", "stylex.css"));
  const script = yield* read(path.join(clientDir, "client.js"));
  yield* Effect.logInfo(`inline css ${String(css.length)} bytes, inline script ${String(script.length)} bytes`);
  const assets: Assets = { tag: "inline", css, script: script.trim() };
  return assets;
});

const program = Effect.gen(function* buildSite() {
  yield* clean;
  const catalogue = yield* buildCatalogue;
  yield* bundleEverything;
  const app = yield* loadApp;
  yield* copyStatic(app);
  const pages = yield* writePages(app, catalogue, yield* readAssets);
  yield* writeData(app, catalogue);
  yield* writeVercelOutput(catalogue, app.pagesFor(catalogue));
  yield* Effect.logInfo(`${String(pages.length)} pages written`);
  return true;
});

const outcome = await Effect.runPromise(
  Effect.matchEffect(program, {
    onSuccess: (done) => Effect.succeed(done),
    onFailure: (failure) => Effect.as(Effect.logError(inspect(failure, { depth: inspectDepth })), false),
  }),
);
if (!outcome) process.exitCode = 1;
