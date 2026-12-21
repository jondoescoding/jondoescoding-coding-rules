import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { startServer } from "./static-server.ts";

type App = typeof import("../src/app/index.ts");
type Catalogue = import("../src/app/index.ts").Catalogue;
type Skill = Catalogue["skills"][number];

const root = path.join(import.meta.dirname, "..");
const workDir = path.join(root, ".build");
const outRoot = path.join(workDir, "worst");
const port = 4174;
const nameLimit = 64;
const descriptionLimit = 1024;
const tagCount = 24;
const columnCount = 12;
const codeLength = 300;
const depth = 5;
const farRight = 0.9;
const slightlyDown = 0.1;

const longName = "a-very-long-skill-name-that-reaches-the-sixty-four-character-cap".slice(0, nameLimit);
const longDescription = "Turns a deeply nested, internationalised, multi-tenant configuration surface into something a person can read without scrolling sideways, and keeps going well past the point where a description should have stopped "
  .repeat(depth)
  .slice(0, descriptionLimit);

const markdown = [
  "# A first-level heading that is long enough to wrap onto a second line on a phone",
  "",
  "See https://example.com/a/very/long/path/that/never/breaks/because/it/has/no/spaces/and/keeps/going/and/going/and/going/index.html?with=a&long=query&string=too for details.",
  "",
  "日本語のテキスト、العربية, Tiếng Việt, ไทย and emoji 👩🏽‍💻🚀 share one paragraph. <b>Raw HTML</b> stays text. **Bold**, *emphasis* and `inline_code_that_is_also_rather_long_and_unbroken_by_any_space`.",
  "",
  `| ${Array.from({ length: columnCount }, (_, index) => `Column ${String(index + 1)}`).join(" | ")} |`,
  `| ${Array.from({ length: columnCount }, () => "---").join(" | ")} |`,
  `| ${Array.from({ length: columnCount }, (_, index) => `value-${String(index + 1)}-unbroken`).join(" | ")} |`,
  "",
  "```",
  "x".repeat(codeLength),
  "```",
  "",
  ...Array.from({ length: depth }, (_, level) => `${"  ".repeat(level)}- Nested level ${String(level + 1)} with enough words to wrap when the indent has eaten the line`),
  "",
  "###### A sixth-level heading",
  "",
  "> A quote\n> across lines",
  "",
  "1. One\n2. Two",
].join("\n");

const worstOf = (real: Catalogue): Catalogue => {
  const [template] = real.skills;
  if (template === undefined) return real;
  const tags = Array.from({ length: tagCount }, (_, index) => (index === 0 ? "an-extremely-long-tag-name-nobody-should-have-written" : `tag-${String(index)}`));
  const long: Skill = { ...template, name: longName, description: longDescription, summary: longDescription, tags, markdown, keywords: tags, category: "an-extremely-long-category-name" };
  const short: Skill = {
    ...template,
    name: "x",
    description: "X.",
    summary: "X.",
    tags: [],
    keywords: [],
    related: [],
    graph: { nodes: [{ name: "x", x: 0, y: 0, focus: true }], edges: [] },
    dates: { tag: "unknown" },
    license: null,
    source: null,
    author: null,
    markdown: "",
    category: "x",
  };
  const linked: Skill = {
    ...template,
    related: [{ name: longName, similarity: 1 }, ...template.related],
    graph: { nodes: [...template.graph.nodes.slice(0, depth), { name: longName, x: farRight, y: slightlyDown, focus: false }], edges: template.graph.edges },
  };
  return {
    skills: [long, short, linked, ...real.skills.slice(1)],
    topics: [
      { slug: "an-extremely-long-category-name", kind: "category", skills: [longName] },
      { slug: "x", kind: "category", skills: ["x"] },
      ...tags.map((slug) => ({ slug, kind: "tag" as const, skills: [longName] })),
      ...real.topics,
    ],
    searchIndex: real.searchIndex,
  };
};

const oneOf = (real: Catalogue): Catalogue => {
  const [first] = real.skills;
  if (first === undefined) return real;
  const only: Skill = { ...first, related: [], graph: { nodes: first.graph.nodes.slice(0, 1), edges: [] } };
  return { skills: [only], topics: [{ slug: only.category, kind: "category", skills: [only.name] }], searchIndex: real.searchIndex };
};

const variants = {
  worst: worstOf,
  one: oneOf,
  empty: (real: Catalogue): Catalogue => ({ skills: [], topics: [], searchIndex: real.searchIndex }),
};

const isApp = (loaded: unknown): loaded is App => typeof loaded === "object" && loaded !== null && "pagesFor" in loaded && "renderPage" in loaded;

const isCatalogue = (value: unknown): value is Catalogue => typeof value === "object" && value !== null && "skills" in value && "topics" in value;

type Inputs = {
  readonly app: App;
  readonly real: Catalogue;
  readonly assets: import("../src/app/index.ts").Assets;
};

const load = async (): Promise<Inputs> => {
  const app: unknown = await import(pathToFileURL(path.join(workDir, "server", "app.js")).href);
  const real: unknown = JSON.parse(await readFile(path.join(workDir, "catalogue.json"), "utf8"));
  if (!isApp(app) || !isCatalogue(real)) throw new TypeError("Run npm run build first");
  const css = await readFile(path.join(workDir, "server", "assets", "stylex.css"), "utf8");
  const script = await readFile(path.join(workDir, "client", "client.js"), "utf8");
  return { app, real, assets: { tag: "inline", css, script: script.trim() } };
};

const writeVariant = async ({ app, assets }: Inputs, name: string, catalogue: Catalogue) => {
  await Promise.all(
    app.pagesFor(catalogue).map(async (page) => {
      const target = path.join(outRoot, name, page.file);
      const html = app.renderPage(page, assets, catalogue).replaceAll('href="/', `href="/${name}/`).replaceAll(`href="/${name}/fonts/`, 'href="/fonts/');
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, html);
    }),
  );
};

const render = async () => {
  const inputs = await load();
  await rm(outRoot, { recursive: true, force: true });
  await cp(path.join(root, "dist"), outRoot, { recursive: true, filter: (source) => !source.endsWith(".html") });
  await Promise.all(Object.entries(variants).map(async ([name, make]) => {
      await writeVariant(inputs, name, make(inputs.real));
    }));
};

const program = Effect.gen(function* worstCase() {
  yield* Effect.promise(render);
  const running = yield* Effect.promise(async () => {
    const started = await startServer({ directory: outRoot, functionsDirectory: path.join(root, ".vercel", "output", "functions", "api"), functionNames: ["install", "view", "insights"], port });
    return started;
  });
  yield* Effect.logInfo(`Worst-case pages at ${running.origin}/worst/, ${running.origin}/one/ and ${running.origin}/empty/`);
});

await Effect.runPromise(program);
