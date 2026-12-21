import { matchesText, rankMatches, termsOf, tierOf, type Candidate } from "./rank.ts";
import { tier } from "./search.tokens.ts";

type Name = "fix-layout-shift" | "skullet" | "layout-kit";
type Query = "" | "layout shift" | "Layout" | "skel";

let candidates: readonly Candidate[] = [];
let query: Query = "";

export const add = (name: Name, score: 0 | 2) => {
  if (candidates.length >= 2 || candidates.some((candidate) => candidate.name === name)) return;
  candidates = [...candidates, { name, score }];
};

export const ask = (next: Query) => {
  query = next;
};

const ranked = () => rankMatches(candidates, query);

const levelOf = (name: string) => tierOf(name, termsOf(query));

const scoreOf = (name: string) => candidates.find((candidate) => candidate.name === name)?.score ?? 0;

export const keepsEveryCandidateOnce = () => ranked().length === candidates.length && candidates.every((candidate) => ranked().filter((name) => name === candidate.name).length === 1);

export const nameMatchesComeFirst = () => ranked().every((name, index, all) => index === 0 || levelOf(all[index - 1] ?? name) <= levelOf(name));

export const aFullNameMatchBeatsAnyScore = () => {
  const [first] = ranked();
  const hasNameMatch = candidates.some((candidate) => levelOf(candidate.name) === tier.name);
  return first === undefined || !hasNameMatch || levelOf(first) === tier.name;
};

export const scoreOrdersWithinATier = () =>
  ranked().every((name, index, all) => {
    const before = all[index - 1];
    return before === undefined || levelOf(before) !== levelOf(name) || scoreOf(before) >= scoreOf(name);
  });

export const anEmptyQueryMatchesNothing = () => query !== "" || !matchesText("fix layout shift", termsOf(query));

export const everyTermMustAppear = () => matchesText("fix layout shift", termsOf(query)) === (query === "layout shift" || query === "Layout");
