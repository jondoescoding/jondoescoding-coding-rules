import { spawnSync } from "node:child_process";
import { glob } from "node:fs/promises";
import path from "node:path";
import { inspect } from "node:util";
import { Data, Effect } from "effect";

class ModelCheckError extends Data.TaggedError("ModelCheckError")<{
  readonly reason: string;
  readonly cause?: unknown;
}> {}

type Command = {
  readonly file: string;
  readonly args: readonly string[];
};

const root = path.join(import.meta.dirname, "..");
const models = "src/**/*.tla.ts";
const checker = ["node_modules/tla/dist/cli.js", models, "-noTE"];
const passed = /Model checking completed\. No error has been found\./gv;
const distinctStates = /(?<count>\d+) distinct states found/gv;
const outputLimit = 16_777_216;
const smallestRealModel = 2;

const command: Command =
  process.platform === "win32"
    ? { file: "wsl.exe", args: ["--cd", root, "-e", "node", ...checker] }
    : { file: process.execPath, args: checker };

const listModels = Effect.tryPromise({
  try: async () => {
    const files = await Array.fromAsync(glob(models, { cwd: root }));
    return files.toSorted();
  },
  catch: (cause) => new ModelCheckError({ reason: "could not list the model files", cause }),
});

const check = Effect.suspend(() => {
  const result = spawnSync(command.file, [...command.args], { cwd: root, encoding: "utf8", maxBuffer: outputLimit });
  const output = `${result.stdout}\n${result.stderr}`;
  return result.status === 0
    ? Effect.succeed(output)
    : Effect.fail(new ModelCheckError({ reason: "the model checker reported a failure", cause: result.error ?? output }));
});

const stateCounts = (output: string) => [...output.matchAll(distinctStates)].map((match) => Number(match.groups?.["count"]));

const judge = (output: string, modelCount: number) => {
  const passes = [...output.matchAll(passed)].length;
  const counts = stateCounts(output);
  if (modelCount === 0) return Effect.fail(new ModelCheckError({ reason: "no model files were found" }));
  if (passes !== modelCount) {
    return Effect.fail(new ModelCheckError({ reason: `${String(passes)} of ${String(modelCount)} models passed` }));
  }
  if (counts.some((count) => count < smallestRealModel)) {
    return Effect.fail(new ModelCheckError({ reason: "a model explored fewer than two states, so it checked nothing" }));
  }
  return Effect.logInfo(`${String(modelCount)} models passed; distinct states per model: ${counts.join(", ")}`);
};

const program = Effect.gen(function* verifyModels() {
  const files = yield* listModels;
  const output = yield* check;
  yield* judge(output, files.length);
});

const outcome = await Effect.runPromise(
  Effect.catchTag(program, "ModelCheckError", (error) =>
    Effect.as(Effect.logError(error.reason, error.cause === undefined ? "" : inspect(error.cause)), false),
  ),
);

if (outcome === false) process.exitCode = 1;
