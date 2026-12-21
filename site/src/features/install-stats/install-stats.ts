import { dayLength, empty, statsWindow } from "./stats.tokens.ts";

export type DayCount = {
  readonly date: string;
  readonly count: number;
};

export type AgentCount = {
  readonly agent: string;
  readonly count: number;
};

export type InstallStats = {
  readonly installs: number;
  readonly views: number;
  readonly days: readonly DayCount[];
  readonly agents: readonly AgentCount[];
  readonly firstInstall: string | null;
  readonly lastInstall: string | null;
};

export type InsightsReply = { readonly tag: "unconfigured" } | { readonly tag: "recorded"; readonly stats: InstallStats };

type Raw = Readonly<Record<string, unknown>>;

const isRaw = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);

const countOf = (value: unknown): number | undefined => (typeof value === "number" && Number.isInteger(value) && value >= empty ? value : undefined);

const stamp = (value: unknown): string | null => (typeof value === "string" ? value : null);

const listOf = <Item>(value: unknown, parse: (entry: Raw) => Item | undefined): readonly Item[] =>
  Array.isArray(value) ? value.flatMap((entry) => (isRaw(entry) ? [parse(entry)] : [])).filter((entry) => entry !== undefined) : [];

const dayOf = (entry: Raw): DayCount | undefined => {
  const count = countOf(entry["count"]);
  return typeof entry["date"] === "string" && count !== undefined ? { date: entry["date"], count } : undefined;
};

const agentOf = (entry: Raw): AgentCount | undefined => {
  const count = countOf(entry["count"]);
  return typeof entry["agent"] === "string" && count !== undefined ? { agent: entry["agent"], count } : undefined;
};

const statsOf = (value: unknown): InstallStats | undefined => {
  if (!isRaw(value)) return undefined;
  const installs = countOf(value["installs"]);
  const views = countOf(value["views"]);
  if (installs === undefined || views === undefined) return undefined;
  return {
    installs,
    views,
    days: listOf(value["days"], dayOf),
    agents: listOf(value["agents"], agentOf),
    firstInstall: stamp(value["firstInstall"]),
    lastInstall: stamp(value["lastInstall"]),
  };
};

export const parseInsightsReply = (value: unknown): InsightsReply | undefined => {
  if (!isRaw(value)) return undefined;
  if (value["tag"] === "unconfigured") return { tag: "unconfigured" };
  const stats = value["tag"] === "recorded" ? statsOf(value["stats"]) : undefined;
  return stats === undefined ? undefined : { tag: "recorded", stats };
};

export const isoDayOf = (date: Date): string => date.toISOString().slice(dayLength.isoStart, dayLength.isoEnd);

export const windowDates = (today: Date): readonly string[] =>
  Array.from({ length: statsWindow.days }, (_, index) => {
    const offset = statsWindow.days - statsWindow.lastOffset - index;
    return isoDayOf(new Date(today.getTime() - offset * dayLength.milliseconds));
  });

export const fillDays = (days: readonly DayCount[], dates: readonly string[]): readonly DayCount[] =>
  dates.map((date) => ({ date, count: days.find((day) => day.date === date)?.count ?? empty }));

export const recentDays = (days: readonly DayCount[], today: Date): readonly DayCount[] => fillDays(days, windowDates(today));

export const hasInstalls = (stats: InstallStats): boolean => stats.installs > empty;
