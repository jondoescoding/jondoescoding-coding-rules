import path from "node:path";
import { inspect } from "node:util";
import { launch } from "chrome-launcher";
import { Data, Effect } from "effect";
import lighthouse, { desktopConfig, type Config } from "lighthouse";
import { startServer } from "./static-server.ts";
import { functionNames, functionsDir } from "./vercel-output.ts";

class AuditError extends Data.TaggedError("AuditError")<{
  readonly reason: string;
  readonly cause?: unknown;
}> {}

type Device = {
  readonly name: string;
  readonly config: Config | undefined;
};

type Page = {
  readonly url: string;
  readonly label: string;
  readonly device: Device;
};

type Score = {
  readonly label: string;
  readonly category: string;
  readonly value: number;
};

const perfect = 100;
const ephemeralPort = 0;
const attemptsPerPage = 5;
const routes = ["/", "/topics/motion", "/skills/gestures"];
const categories = ["performance", "accessibility", "best-practices", "seo"];
const devices: readonly Device[] = [
  { name: "mobile", config: undefined },
  { name: "desktop", config: desktopConfig },
];
const directory = path.join(import.meta.dirname, "..", "dist");
const firstArgument = 2;
const [remoteOrigin] = process.argv.slice(firstArgument);

const startChrome = Effect.tryPromise({
  try: async () => {
    const chrome = await launch({ chromeFlags: ["--headless=new"] });
    return chrome;
  },
  catch: (cause) => new AuditError({ reason: "Chrome did not start", cause }),
});

const measure = (page: Page, port: number) =>
  Effect.tryPromise({
    try: async (): Promise<readonly Score[]> => {
      const result = await lighthouse(page.url, { port, output: "json", logLevel: "error", onlyCategories: categories }, page.device.config);
      if (result === undefined) throw new TypeError("Lighthouse returned no result");
      return categories.map((category) => ({
        label: page.label,
        category,
        value: Math.round((result.lhr.categories[category]?.score ?? 0) * perfect),
      }));
    },
    catch: (cause) => new AuditError({ reason: `Lighthouse failed on ${page.label}`, cause }),
  });

const audit = (page: Page) =>
  Effect.acquireUseRelease(
    startChrome,
    (chrome) => measure(page, chrome.port),
    (chrome) =>
      Effect.sync(() => {
        chrome.kill();
      }),
  );

const isPerfect = (scores: readonly Score[]) => scores.every((score) => score.value === perfect);

const auditPage = (page: Page, attemptsLeft: number): Effect.Effect<readonly Score[], AuditError> =>
  Effect.flatMap(audit(page), (scores) =>
    isPerfect(scores) || attemptsLeft <= 1 ? Effect.succeed(scores) : auditPage(page, attemptsLeft - 1),
  );

const pagesOf = (origin: string): readonly Page[] =>
  routes.flatMap((route) => devices.map((device) => ({ url: `${origin}${route}`, label: `${route} ${device.name}`, device })));

const auditAll = (origin: string) =>
  Effect.all(
    pagesOf(origin).map((page) => auditPage(page, attemptsPerPage)),
    { concurrency: 1 },
  );

const startLocal = Effect.promise(async () => {
  const started = await startServer({ directory, functionsDirectory: functionsDir, functionNames, port: ephemeralPort });
  return started;
});

const describe = (scores: readonly Score[]) => {
  const [first] = scores;
  const values = scores.map((score) => `${score.category} ${String(score.value)}`).join(", ");
  return `${first?.label ?? ""}: ${values}`;
};

const program = Effect.gen(function* runAudits() {
  const local = remoteOrigin === undefined ? yield* startLocal : undefined;
  const results = yield* Effect.ensuring(
    auditAll(remoteOrigin ?? local?.origin ?? ""),
    Effect.sync(() => {
      local?.server.close();
    }),
  );

  yield* Effect.all(results.map((scores) => Effect.logInfo(describe(scores))));
  const imperfect = results.flat().filter((score) => score.value < perfect);
  if (imperfect.length > 0) return yield* Effect.fail(new AuditError({ reason: `${String(imperfect.length)} scores stayed below 100 after ${String(attemptsPerPage)} attempts` }));
  return yield* Effect.logInfo("Every route scores 100 in every category on mobile and desktop");
});

const outcome = await Effect.runPromise(
  Effect.catchTag(program, "AuditError", (error) =>
    Effect.as(Effect.logError(error.reason, error.cause === undefined ? "" : inspect(error.cause)), false),
  ),
);

if (outcome === false) process.exitCode = 1;
