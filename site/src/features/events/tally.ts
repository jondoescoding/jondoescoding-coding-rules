import type { AgentCount, DayCount } from "#features/install-stats";
import { limits } from "./events.tokens.ts";

const wholeNumber = /^\d{1,15}$/v;

export const countOf = (value: unknown): number => {
  if (typeof value === "number") return Number.isInteger(value) && value > limits.none ? value : limits.none;
  return typeof value === "string" && wholeNumber.test(value) ? Number(value) : limits.none;
};

const pairsOf = (value: unknown): readonly (readonly [string, number])[] => {
  const flat = Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : [];
  return flat.flatMap((name, index) => (index % limits.pair === limits.none ? [[name, countOf(flat[index + limits.next])] as const] : []));
};

const byText = (left: string, right: string): number => {
  if (left === right) return limits.none;
  return left < right ? -limits.next : limits.next;
};

export const daysFrom = (value: unknown): readonly DayCount[] =>
  pairsOf(value)
    .map(([date, count]): DayCount => ({ date, count }))
    .toSorted((left, right) => byText(left.date, right.date));

export const agentsFrom = (value: unknown): readonly AgentCount[] =>
  pairsOf(value)
    .map(([agent, count]): AgentCount => ({ agent, count }))
    .toSorted((left, right) => right.count - left.count || byText(left.agent, right.agent));
