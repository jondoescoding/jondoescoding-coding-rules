import { agentsFrom, countOf, daysFrom } from "./tally.ts";

type Field = "2026-12-20" | "2026-12-21" | "codex";
type Stored = "12" | "x" | "-4";

let reply: readonly string[] = [];

export const store = (field: Field, count: Stored) => {
  if (reply.length >= 4 || reply.some((entry, index) => index % 2 === 0 && entry === field)) return;
  reply = [...reply, field, count];
};

export const dropTheLastValue = () => {
  if (reply.length % 2 !== 0 || reply.length === 0) return;
  reply = reply.slice(0, -1);
};

const fields = () => reply.filter((_entry, index) => index % 2 === 0);

export const everyFieldIsReported = () => daysFrom(reply).length === fields().length && agentsFrom(reply).length === fields().length;

export const countsAreNeverNegative = () => daysFrom(reply).every((day) => day.count >= 0) && agentsFrom(reply).every((agent) => agent.count >= 0);

export const junkCountsAsZero = () => countOf("x") === 0 && countOf("-4") === 0 && countOf("") === 0 && countOf(null) === 0 && countOf(-4) === 0;

export const storedNumbersAreRead = () => countOf("12") === 12 && countOf(12) === 12;

export const daysRunOldestFirst = () => daysFrom(reply).every((day, index, all) => index === 0 || (all[index - 1]?.date ?? "") <= day.date);

export const agentsRunBusiestFirst = () => agentsFrom(reply).every((agent, index, all) => index === 0 || (all[index - 1]?.count ?? 0) >= agent.count);

export const aMissingValueCountsAsZero = () => reply.length % 2 === 0 || (daysFrom(reply).find((day) => day.date === reply.at(-1))?.count ?? -1) === 0;
