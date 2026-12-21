import path from "node:path";
import { Effect } from "effect";
import { startServer } from "./static-server.ts";
import { functionNames, functionsDir } from "./vercel-output.ts";

const previewPort = 4173;
const directory = path.join(import.meta.dirname, "..", "dist");

const program = Effect.gen(function* preview() {
  const running = yield* Effect.promise(async () => {
    const started = await startServer({ directory, functionsDirectory: functionsDir, functionNames, port: previewPort });
    return started;
  });
  yield* Effect.logInfo(`Serving dist at ${running.origin}`);
});

await Effect.runPromise(program);
