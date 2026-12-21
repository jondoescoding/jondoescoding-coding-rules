import { Effect } from "effect";
import type { Catalogue, Skill } from "../../src/features/catalogue/catalogue.ts";
import { loadSkillFiles, type SkillFile } from "../skill-files.ts";
import { datesFor, ensureHistory } from "./dates.ts";
import { loadEmbedder, type Embed } from "./embed.ts";
import { keywordsFor } from "./keywords.ts";
import { graphFor, relatedFor, type Embedded } from "./relations.ts";
import { searchIndexOf } from "./search-index.ts";
import { slugOf, tagsOf, topicsOf } from "./topics.ts";
import { weightedMean } from "./vectors.ts";

const chunkLength = 900;
const chunkLimit = 12;
const descriptionWeight = 3;
const summaryLimit = 220;
const sentenceEnd = /(?<=[.!?])\s/v;

const chunksOf = (body: string): readonly string[] =>
  Array.from({ length: Math.min(chunkLimit, Math.ceil(body.length / chunkLength)) }, (_, index) =>
    body.slice(index * chunkLength, (index + 1) * chunkLength),
  );

const embedSkill = (skill: SkillFile, embed: Embed) => {
  const texts = [`${skill.name}. ${skill.description}`, ...chunksOf(skill.body)];
  const weights = texts.map((_, index) => (index === 0 ? descriptionWeight : 1));
  return Effect.map(embed(texts), (vectors): Embedded => ({ name: skill.name, vector: weightedMean(vectors, weights) }));
};

const summaryOf = (description: string): string => {
  const sentence = description.split(sentenceEnd).at(0) ?? description;
  if (sentence.length <= summaryLimit) return sentence;
  const cut = sentence.slice(0, summaryLimit);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 1))}…`;
};

type Sources = {
  readonly embedded: readonly Embedded[];
  readonly embed: Embed;
  readonly historyIsComplete: boolean;
};

const describeSkill = (skill: SkillFile, { embedded, embed, historyIsComplete }: Sources) => {
  const own = embedded.find((entry) => entry.name === skill.name) ?? { name: skill.name, vector: [] };
  return Effect.map(keywordsFor(skill, own.vector, embed), (keywords): Skill => ({
    name: skill.name,
    category: slugOf(skill.category),
    tags: tagsOf(skill),
    description: skill.description,
    summary: summaryOf(skill.description),
    source: skill.metadata["source"] ?? null,
    author: skill.metadata["author"] ?? null,
    license: skill.license,
    folder: skill.folder,
    markdown: skill.body,
    keywords,
    related: relatedFor(own, embedded),
    graph: graphFor(own, embedded),
    dates: datesFor(skill.folder, historyIsComplete),
  }));
};

export const buildCatalogue = Effect.gen(function* buildCatalogue() {
  const files = yield* loadSkillFiles;
  const embed = yield* loadEmbedder;
  const embedded = yield* Effect.all(files.map((file) => embedSkill(file, embed)), { concurrency: 1 });
  const historyIsComplete = ensureHistory();
  if (!historyIsComplete) yield* Effect.logWarning("git history is shallow, so first seen and last updated dates are left out");
  const skills = yield* Effect.all(files.map((file) => describeSkill(file, { embedded, embed, historyIsComplete })), { concurrency: 1 });
  const catalogue: Catalogue = { skills, topics: topicsOf(files), searchIndex: searchIndexOf(skills) };
  yield* Effect.logInfo(`catalogue: ${String(skills.length)} skills, ${String(catalogue.topics.length)} topics`);
  return catalogue;
});
