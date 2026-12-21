import { Effect } from "effect";
import type { SkillFile } from "../skill-files.ts";
import type { Embed } from "./embed.ts";
import { dot, type Vector } from "./vectors.ts";

const stopWords = new Set(
  "about above after again all also and any are because been before being below between both but can cannot could did does doing down during each every few for from further had has have having here how into its itself just like more most much must never not now off once one only other otherwise our out over own same should some such than that the their them then there these they this those through too under until use used uses using very was were what when where which while who will with without would you your yours it's don't that's isn't doesn't can't want need needs make makes made get gets got put keep keeps kept let lets say says said see way ways thing things means still even first two three per via"
    .split(" "),
);

const fencedCode = /```[\s\S]*?```/gv;
const inlineCode = /`[^`]*`/gv;
const links = /\]\([^\)]*\)/gv;
const sentenceBreak = /[.!?:;,\n\|\(\)\[\]]+/v;
const word = /[a-z][a-z0-9'\-]*[a-z0-9]/gv;
const minimumWordLength = 3;
const minimumCount = 2;
const candidateLimit = 48;
const keywordLimit = 8;
const phraseBonus = 1.5;

const proseOf = (skill: SkillFile): string =>
  `${skill.description}\n${skill.body}`.replaceAll(fencedCode, "\n").replaceAll(inlineCode, " ").replaceAll(links, "]").toLowerCase();

const wordsOf = (fragment: string): readonly string[] => [...fragment.matchAll(word)].map((match) => match[0]);

const isContent = (token: string) => token.length >= minimumWordLength && !stopWords.has(token);

const phrasesOf = (fragment: string): readonly string[] => {
  const tokens = wordsOf(fragment);
  const single = tokens.filter((token) => isContent(token));
  const pairs = tokens.flatMap((token, index) => {
    const next = tokens[index + 1];
    return next !== undefined && isContent(token) && isContent(next) ? [`${token} ${next}`] : [];
  });
  return [...single, ...pairs];
};

const countPhrases = (phrases: readonly string[]): ReadonlyMap<string, number> => {
  const counts = new Map<string, number>();
  for (const phrase of phrases) counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
  return counts;
};

const weightOf = (phrase: string) => (phrase.includes(" ") ? phraseBonus : 1);

const candidatesOf = (skill: SkillFile): readonly string[] => {
  const excluded = new Set([skill.name, ...skill.name.split("-")]);
  const counts = countPhrases(proseOf(skill).split(sentenceBreak).flatMap((fragment) => phrasesOf(fragment)));
  return [...counts.entries()]
    .filter(([phrase, count]) => count >= minimumCount && !excluded.has(phrase))
    .toSorted(([leftPhrase, left], [rightPhrase, right]) => right * weightOf(rightPhrase) - left * weightOf(leftPhrase))
    .slice(0, candidateLimit)
    .map(([phrase]) => phrase);
};

const overlaps = (phrase: string, chosen: readonly string[]) => {
  const parts = new Set(phrase.split(" "));
  return chosen.some((other) => other.split(" ").some((part) => parts.has(part)));
};

const pickDiverse = (ranked: readonly string[]): readonly string[] => {
  const chosen: string[] = [];
  for (const phrase of ranked) {
    if (chosen.length < keywordLimit && !overlaps(phrase, chosen)) chosen.push(phrase);
  }
  return chosen;
};

export const keywordsFor = (skill: SkillFile, document: Vector, embed: Embed) => {
  const candidates = candidatesOf(skill);
  return Effect.map(embed(candidates), (vectors) => {
    const scored = candidates.map((phrase, index) => ({ phrase, score: dot(vectors[index] ?? [], document) }));
    return pickDiverse(scored.toSorted((left, right) => right.score - left.score).map((entry) => entry.phrase));
  });
};
