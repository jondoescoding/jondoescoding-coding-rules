import { Effect } from "effect";
import { isoDayOf, pair, type AgentCount, type DayCount, type InstallStats } from "#features/install-stats";
import { limits } from "./events.tokens.ts";
import type { InstallEvent } from "./payload.ts";

export type StorageFailure = {
  readonly tag: "storage-failed";
  readonly detail: string;
};

export type Storage =
  | { readonly tag: "unconfigured" }
  | { readonly tag: "upstash"; readonly url: string; readonly token: string };

type Command = readonly string[];

type Environment = Readonly<Record<string, string | undefined>>;

export const storageFrom = (environment: Environment): Storage => {
  const url = environment["UPSTASH_REDIS_REST_URL"] ?? environment["KV_REST_API_URL"];
  const token = environment["UPSTASH_REDIS_REST_TOKEN"] ?? environment["KV_REST_API_TOKEN"];
  return url === undefined || token === undefined || url === "" || token === "" ? { tag: "unconfigured" } : { tag: "upstash", url, token };
};

const failure = (detail: string): StorageFailure => ({ tag: "storage-failed", detail });

const resultsOf = (value: unknown): readonly unknown[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const results = value.map((entry: unknown) => (typeof entry === "object" && entry !== null && "result" in entry ? entry.result : undefined));
  return value.some((entry: unknown) => typeof entry === "object" && entry !== null && "error" in entry) ? undefined : results;
};

const pipeline = (storage: Extract<Storage, { tag: "upstash" }>, commands: readonly Command[]) =>
  Effect.tryPromise({
    try: async () => {
      const response = await fetch(`${storage.url}/pipeline`, {
        method: "POST",
        headers: { authorization: `Bearer ${storage.token}`, "content-type": "application/json" },
        body: JSON.stringify(commands),
        signal: AbortSignal.timeout(limits.storageTimeout),
      });
      const results = response.ok ? resultsOf(await response.json()) : undefined;
      if (results === undefined) throw new TypeError(`storage answered ${String(response.status)}`);
      return results;
    },
    catch: (cause) => failure(cause instanceof Error ? cause.name : "unknown"),
  });

const key = (skill: string, name: string) => `skill:${skill}:${name}`;

export const recordInstall = (storage: Extract<Storage, { tag: "upstash" }>, event: InstallEvent, now: Date) =>
  pipeline(storage, [
    ["HINCRBY", key(event.skill, "installs:days"), isoDayOf(now), "1"],
    ["INCR", key(event.skill, "installs:total")],
    ...event.agents.map((agent) => ["HINCRBY", key(event.skill, "installs:agents"), agent, "1"]),
    ["HINCRBY", key(event.skill, "installs:versions"), event.version, "1"],
    ["SET", key(event.skill, "installs:first"), now.toISOString(), "NX"],
    ["SET", key(event.skill, "installs:last"), now.toISOString()],
  ]);

export const recordView = (storage: Extract<Storage, { tag: "upstash" }>, skill: string, now: Date) =>
  pipeline(storage, [
    ["HINCRBY", key(skill, "views:days"), isoDayOf(now), "1"],
    ["INCR", key(skill, "views:total")],
  ]);

const countOf = (value: unknown): number => {
  const count = typeof value === "number" ? value : Number.parseInt(typeof value === "string" ? value : "", limits.radix);
  return Number.isInteger(count) && count > limits.none ? count : limits.none;
};

const pairsOf = (value: unknown): readonly (readonly [string, number])[] => {
  const flat = Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : [];
  return flat.flatMap((name, index) => (index % pair === limits.none ? [[name, countOf(flat[index + limits.next])] as const] : []));
};

const stampOf = (value: unknown): string | null => (typeof value === "string" ? value : null);

export const readStats = (storage: Extract<Storage, { tag: "upstash" }>, skill: string) =>
  Effect.map(
    pipeline(storage, [
      ["HGETALL", key(skill, "installs:days")],
      ["HGETALL", key(skill, "installs:agents")],
      ["GET", key(skill, "installs:total")],
      ["GET", key(skill, "views:total")],
      ["GET", key(skill, "installs:first")],
      ["GET", key(skill, "installs:last")],
    ]),
    ([days, agents, installs, views, first, last]): InstallStats => ({
      installs: countOf(installs),
      views: countOf(views),
      days: pairsOf(days)
        .map(([date, count]): DayCount => ({ date, count }))
        .toSorted((left, right) => left.date.localeCompare(right.date)),
      agents: pairsOf(agents)
        .map(([agent, count]): AgentCount => ({ agent, count }))
        .toSorted((left, right) => right.count - left.count || left.agent.localeCompare(right.agent)),
      firstInstall: stampOf(first),
      lastInstall: stampOf(last),
    }),
  );
