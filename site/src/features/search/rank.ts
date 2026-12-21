import { rank, tier } from "./search.tokens.ts";

export type Candidate = {
  readonly name: string;
  readonly score: number;
};

const separator = /[^a-z0-9]+/v;

export const termsOf = (text: string): readonly string[] =>
  text
    .toLowerCase()
    .split(separator)
    .filter((term) => term !== "");

export const tierOf = (name: string, terms: readonly string[]): number => {
  const words = termsOf(name);
  const hits = terms.filter((term) => words.some((word) => word.startsWith(term))).length;
  if (hits === rank.first) return tier.other;
  return hits === terms.length ? tier.name : tier.partial;
};

export const rankMatches = (candidates: readonly Candidate[], query: string): readonly string[] => {
  const terms = termsOf(query);
  return candidates
    .map((candidate) => ({ candidate, level: tierOf(candidate.name, terms) }))
    .toSorted((left, right) => left.level - right.level || right.candidate.score - left.candidate.score)
    .map((entry) => entry.candidate.name);
};

export const matchesText = (text: string, terms: readonly string[]): boolean => terms.length > rank.first && terms.every((term) => text.includes(term));
