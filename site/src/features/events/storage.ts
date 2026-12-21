import { Effect } from "effect";
import { isoDayOf, type InstallStats } from "#features/install-stats";
import { clientRateLimits, limits, rateLimits, type RateWindow } from "./events.tokens.ts";
import type { InstallEvent } from "./payload.ts";
import { admissionCommands, clientSubject, countsFrom, verdictOf, type Admission, type LimitedRoute } from "./rate-limit.ts";
import { agentsFrom, countOf, daysFrom } from "./tally.ts";

export type StorageFailure = {
  readonly tag: "storage-failed";
  readonly detail: string;
};

export type Storage =
  | { readonly tag: "unconfigured" }
  | { readonly tag: "upstash"; readonly url: string; readonly token: string };

export type Recorded = "recorded" | "rate-limited";

type Upstash = Extract<Storage, { tag: "upstash" }>;

type Command = readonly string[];

type Environment = Readonly<Record<string, string | undefined>>;

export type Caller = {
  readonly client: string;
  readonly now: Date;
};

type Write = {
  readonly storage: Upstash;
  readonly route: LimitedRoute;
  readonly skill: string;
  readonly caller: Caller;
  readonly commands: readonly Command[];
};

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

const pipeline = (storage: Upstash, commands: readonly Command[]) =>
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

const admit = (storage: Upstash, admission: Admission, windows: readonly RateWindow[]) =>
  Effect.map(pipeline(storage, admissionCommands(admission, windows)), (results) => verdictOf(countsFrom(results), windows));

const limited: Recorded = "rate-limited";

const recorded: Recorded = "recorded";

const guardedBySkill = ({ storage, route, skill, caller, commands }: Write) =>
  Effect.flatMap(admit(storage, { route, subject: skill, now: caller.now }, rateLimits[route]), (verdict) =>
    verdict.tag === "limited" ? Effect.succeed(limited) : Effect.as(pipeline(storage, commands), recorded),
  );

const guarded = (write: Write) => {
  const { storage, route, skill, caller } = write;
  return Effect.flatMap(admit(storage, { route, subject: clientSubject(caller.client, skill), now: caller.now }, clientRateLimits[route]), (verdict) =>
    verdict.tag === "limited" ? Effect.succeed(limited) : guardedBySkill(write),
  );
};

export const recordInstall = (storage: Upstash, event: InstallEvent, caller: Caller) => {
  const { now } = caller;
  return guarded({
    storage,
    route: "install",
    skill: event.skill,
    caller,
    commands: [
      ["HINCRBY", key(event.skill, "installs:days"), isoDayOf(now), "1"],
      ["INCR", key(event.skill, "installs:total")],
      ...event.agents.map((agent) => ["HINCRBY", key(event.skill, "installs:agents"), agent, "1"]),
      ["HINCRBY", key(event.skill, "installs:versions"), event.version, "1"],
      ["SET", key(event.skill, "installs:first"), now.toISOString(), "NX"],
      ["SET", key(event.skill, "installs:last"), now.toISOString()],
    ],
  });
};

export const recordView = (storage: Upstash, skill: string, caller: Caller) =>
  guarded({
    storage,
    route: "view",
    skill,
    caller,
    commands: [
      ["HINCRBY", key(skill, "views:days"), isoDayOf(caller.now), "1"],
      ["INCR", key(skill, "views:total")],
    ],
  });

const stampOf = (value: unknown): string | null => (typeof value === "string" ? value : null);

export const readStats = (storage: Upstash, skill: string) =>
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
      days: daysFrom(days),
      agents: agentsFrom(agents),
      firstInstall: stampOf(first),
      lastInstall: stampOf(last),
    }),
  );
