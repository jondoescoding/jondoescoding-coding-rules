import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { inspect } from "node:util";
import { Effect } from "effect";
import { buildCatalogue } from "./catalogue/build-catalogue.ts";

const directory = path.join(import.meta.dirname, "..", ".build");

const program = Effect.gen(function* writeCatalogue() {
  const catalogue = yield* buildCatalogue;
  yield* Effect.promise(async () => {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "catalogue.json"), JSON.stringify(catalogue));
  });
  return true;
});

const outcome = await Effect.runPromise(
  Effect.matchEffect(program, { onSuccess: (done) => Effect.succeed(done), onFailure: (failure) => Effect.as(Effect.logError(inspect(failure)), false) }),
);
if (!outcome) process.exitCode = 1;
