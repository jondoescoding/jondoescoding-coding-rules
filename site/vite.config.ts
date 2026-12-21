import { readFile } from "node:fs/promises";
import path from "node:path";
import stylex from "@stylexjs/unplugin";
import { defineConfig, isRunnableDevEnvironment, type Plugin } from "vite";

const appEntry = "/src/app/index.ts";
const catalogueFile = path.join(import.meta.dirname, ".build", "catalogue.json");

type App = typeof import("./src/app/index.ts");
type Catalogue = import("./src/app/index.ts").Catalogue;

const isCatalogue = (value: unknown): value is Catalogue =>
  typeof value === "object" && value !== null && "skills" in value && "topics" in value && "searchIndex" in value;

const readCatalogue = async (): Promise<Catalogue> => {
  const parsed: unknown = JSON.parse(await readFile(catalogueFile, "utf8"));
  if (!isCatalogue(parsed)) throw new TypeError("Run node scripts/catalogue.ts before the dev server");
  return parsed;
};

const devAssets = {
  tag: "linked",
  stylesheet: "/virtual:stylex.css",
  script: "/src/app/client.ts",
} as const;

const devPages = (): Plugin => ({
  name: "skills:dev-pages",
  apply: "serve",
  configureServer(server) {
    const { ssr } = server.environments;
    if (!isRunnableDevEnvironment(ssr)) return;

    const respond = async (pathname: string): Promise<string | undefined> => {
      const app = await ssr.runner.import<App>(appEntry);
      const catalogue = await readCatalogue();
      const page = app.pagesFor(catalogue).find((candidate) => candidate.path === pathname);
      return page === undefined ? undefined : app.renderPage(page, devAssets, catalogue);
    };

    server.middlewares.use((request, response, next) => {
      const { pathname } = new URL(request.url ?? "/", "http://localhost");
      void (async () => {
        try {
          const html = await respond(pathname);
          if (html === undefined) {
            next();
            return;
          }
          response.setHeader("content-type", "text/html; charset=utf-8");
          response.end(html);
        } catch (error) {
          next(error);
        }
      })();
    });
  },
});

export default defineConfig({
  appType: "custom",
  plugins: [
    stylex.vite({
      useCSSLayers: false,
      runtimeInjection: false,
      enableMediaQueryOrder: true,
      treeshakeCompensation: true,
      unstable_moduleResolution: { type: "commonJS", rootDir: import.meta.dirname },
    }),
    devPages(),
  ],
  build: {
    target: "es2022",
    modulePreload: false,
    copyPublicDir: false,
  },
});
