import { pipeline } from "@huggingface/transformers";
import { Data, Effect } from "effect";
import type { Vector } from "./vectors.ts";

export class EmbeddingError extends Data.TaggedError("EmbeddingError")<{
  readonly reason: string;
  readonly cause?: unknown;
}> {}

export type Embed = (texts: readonly string[]) => Effect.Effect<readonly Vector[], EmbeddingError>;

const model = "Xenova/all-MiniLM-L6-v2";
const batchSize = 16;

const isVectors = (value: unknown): value is readonly Vector[] =>
  Array.isArray(value) && value.every((row) => Array.isArray(row) && row.every((cell) => typeof cell === "number"));

const batchesOf = (texts: readonly string[]): readonly (readonly string[])[] =>
  Array.from({ length: Math.ceil(texts.length / batchSize) }, (_, index) => texts.slice(index * batchSize, (index + 1) * batchSize));

export const loadEmbedder = Effect.tryPromise({
  try: async (): Promise<Embed> => {
    const extractor = await pipeline("feature-extraction", model, { dtype: "q8" });
    const embedBatch = (texts: readonly string[]) =>
      Effect.tryPromise({
        try: async () => {
          const output = await extractor([...texts], { pooling: "mean", normalize: true });
          const rows: unknown = output.tolist();
          if (!isVectors(rows)) throw new TypeError("The model did not return one vector per text");
          return rows;
        },
        catch: (cause) => new EmbeddingError({ reason: "the embedding model failed on a batch", cause }),
      });
    return (texts) =>
      Effect.map(Effect.all(batchesOf(texts).map((batch) => embedBatch(batch)), { concurrency: 1 }), (batches) => batches.flat());
  },
  catch: (cause) => new EmbeddingError({ reason: `could not load the embedding model ${model}`, cause }),
});
