import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { Effect } from "effect";
import { addressOf, clientKeyOf } from "../src/features/events/client-key.ts";
import { readStats, recordInstall, recordView, type Storage } from "../src/features/events/storage.ts";

type Upstash = Extract<Storage, { tag: "upstash" }>;

type Redis = {
  readonly strings: Map<string, string>;
  readonly hashes: Map<string, Map<string, number>>;
  readonly expiries: Map<string, number>;
};

const installsPerMinute = 20;
const installsPerDay = 2000;
const viewsPerMinute = 120;
const clientInstallsPerMinute = 3;
const clientInstallsPerDay = 10;
const clientViewsPerMinute = 10;
const clientKeyLength = 16;
const day = 86_400_000;
const minute = 60_000;
const minuteSeconds = 60;
const daySeconds = 86_400;
const expiryFactor = 2;
const radix = 10;
const start = Date.parse("2026-12-21T09:00:00Z");
const storage: Upstash = { tag: "upstash", url: "https://fake.upstash.test", token: "test-token" };

const emptyRedis = (): Redis => ({ strings: new Map(), hashes: new Map(), expiries: new Map() });

const increment = (redis: Redis, key: string): number => {
  const next = Number.parseInt(redis.strings.get(key) ?? "0", radix) + 1;
  redis.strings.set(key, String(next));
  return next;
};

const incrementField = (redis: Redis, key: string, field: string): number => {
  const hash = redis.hashes.get(key) ?? new Map<string, number>();
  const next = (hash.get(field) ?? 0) + 1;
  hash.set(field, next);
  redis.hashes.set(key, hash);
  return next;
};

const setValue = (redis: Redis, [key = "", value = "", flag]: readonly string[]): string | null => {
  if (flag === "NX" && redis.strings.has(key)) return null;
  redis.strings.set(key, value);
  return "OK";
};

const run = (redis: Redis, [name = "", key = "", ...rest]: readonly string[]): unknown => {
  const [first = ""] = rest;
  switch (name) {
    case "INCR":
      return increment(redis, key);
    case "EXPIRE":
      redis.expiries.set(key, Number.parseInt(first, radix));
      return 1;
    case "HINCRBY":
      return incrementField(redis, key, first);
    case "SET":
      return setValue(redis, [key, ...rest]);
    case "GET":
      return redis.strings.get(key) ?? null;
    case "HGETALL":
      return [...(redis.hashes.get(key) ?? [])].flatMap(([field, count]) => [field, String(count)]);
    default:
      throw new TypeError(`the fake Redis has no ${name}`);
  }
};

const isCommands = (value: unknown): value is readonly (readonly string[])[] =>
  Array.isArray(value) && value.every((command: unknown) => Array.isArray(command) && command.every((part: unknown) => typeof part === "string"));

const fakeRedis = (): Redis => {
  const redis = emptyRedis();
  mock.method(globalThis, "fetch", async (_url: unknown, init?: RequestInit) => {
    const commands: unknown = JSON.parse(typeof init?.body === "string" ? init.body : "[]");
    assert.equal(init?.headers !== undefined && "authorization" in init.headers, true);
    if (!isCommands(commands)) throw new TypeError("the pipeline body must be a list of commands");
    const response = await Promise.resolve(Response.json(commands.map((command) => ({ result: run(redis, command) }))));
    return response;
  });
  return redis;
};

type Client = () => string;

const crowd = (): Client => {
  const seen: string[] = [];
  return () => {
    seen.push(`visitor-${String(seen.length)}`);
    return seen.at(-1) ?? "";
  };
};

const one = (name: string): Client => () => name;

const everyone = crowd();

const install = (skill: string, at: number, client: Client = everyone) => async () => {
  const caller = { client: client(), now: new Date(at) };
  const outcome = await Effect.runPromise(recordInstall(storage, { skill, agents: ["claude-code"], version: "0.1.0" }, caller));
  return outcome;
};

const view = (skill: string, at: number, client: Client = everyone) => async () => {
  const outcome = await Effect.runPromise(recordView(storage, skill, { client: client(), now: new Date(at) }));
  return outcome;
};

const repeat = async (times: number, action: () => Promise<string>): Promise<readonly string[]> => {
  if (times === 0) return [];
  const outcome = await action();
  return [outcome, ...(await repeat(times - 1, action))];
};

const tally = (outcomes: readonly string[], wanted: string) => outcomes.filter((outcome) => outcome === wanted).length;

await test("installs past the per-minute cap are refused and not counted", async () => {
  const redis = fakeRedis();
  const outcomes = await repeat(installsPerMinute + 1, install("gestures", start));
  assert.equal(tally(outcomes, "recorded"), installsPerMinute);
  assert.equal(outcomes.at(-1), "rate-limited");
  assert.equal(redis.strings.get("skill:gestures:installs:total"), String(installsPerMinute));
  const stats = await Effect.runPromise(readStats(storage, "gestures"));
  assert.equal(stats.installs, installsPerMinute);
  assert.deepEqual(stats.agents, [{ agent: "claude-code", count: installsPerMinute }]);
  mock.restoreAll();
});

await test("the cap is per skill and a new minute admits again", async () => {
  fakeRedis();
  await repeat(installsPerMinute + 1, install("gestures", start));
  assert.equal(await install("tla-ts", start)(), "recorded");
  assert.equal(await install("gestures", start)(), "rate-limited");
  assert.equal(await install("gestures", start + minute)(), "recorded");
  mock.restoreAll();
});

await test("installs past the per-day cap are refused even in a fresh minute", async () => {
  const redis = fakeRedis();
  const minutes = installsPerDay / installsPerMinute;
  const batches = await repeat(minutes, async () => {
    const at = start + Number(redis.strings.get("skill:gestures:installs:total") ?? "0") / installsPerMinute * minute;
    const outcomes = await repeat(installsPerMinute, install("gestures", at));
    return String(tally(outcomes, "recorded"));
  });
  assert.equal(batches.every((count) => count === String(installsPerMinute)), true);
  assert.equal(await install("gestures", start + minutes * minute)(), "rate-limited");
  assert.equal(redis.strings.get("skill:gestures:installs:total"), String(installsPerDay));
  mock.restoreAll();
});

await test("page views have their own cap", async () => {
  const redis = fakeRedis();
  const outcomes = await repeat(viewsPerMinute + 1, view("gestures", start));
  assert.equal(tally(outcomes, "recorded"), viewsPerMinute);
  assert.equal(outcomes.at(-1), "rate-limited");
  assert.equal(redis.strings.get("skill:gestures:views:total"), String(viewsPerMinute));
  assert.equal(await install("gestures", start)(), "recorded");
  mock.restoreAll();
});

await test("one caller is refused past its own per-minute cap while others still count", async () => {
  const redis = fakeRedis();
  const outcomes = await repeat(clientInstallsPerMinute + 1, install("gestures", start, one("caller-a")));
  assert.equal(tally(outcomes, "recorded"), clientInstallsPerMinute);
  assert.equal(outcomes.at(-1), "rate-limited");
  assert.equal(await install("gestures", start, one("caller-b"))(), "recorded");
  assert.equal(await install("tla-ts", start, one("caller-a"))(), "recorded");
  assert.equal(await install("gestures", start + minute, one("caller-a"))(), "recorded");
  assert.equal(redis.strings.get("skill:gestures:installs:total"), String(clientInstallsPerMinute + 1 + 1));
  mock.restoreAll();
});

await test("one caller is refused past its own per-day cap in a fresh minute", async () => {
  const redis = fakeRedis();
  const outcomes = await repeat(clientInstallsPerDay + 1, async () => {
    const at = start + Number(redis.strings.get("skill:gestures:installs:total") ?? "0") * minute;
    const outcome = await install("gestures", at, one("caller-a"))();
    return outcome;
  });
  assert.equal(tally(outcomes, "recorded"), clientInstallsPerDay);
  assert.equal(outcomes.at(-1), "rate-limited");
  assert.equal(await install("gestures", start + day, one("caller-a"))(), "recorded");
  mock.restoreAll();
});

await test("a refused caller does not use up the cap of the skill", async () => {
  const redis = fakeRedis();
  await repeat(clientViewsPerMinute + viewsPerMinute, view("gestures", start, one("caller-a")));
  assert.equal(redis.strings.get("skill:gestures:views:total"), String(clientViewsPerMinute));
  assert.equal(await view("gestures", start, one("caller-b"))(), "recorded");
  mock.restoreAll();
});

await test("the caller address is the first one in the header", () => {
  assert.equal(addressOf("203.0.113.7, 10.0.0.1"), "203.0.113.7");
  assert.equal(addressOf(["198.51.100.4", "10.0.0.1"]), "198.51.100.4");
  assert.equal(addressOf([]), "unknown");
  assert.equal(addressOf(" "), "unknown");
});

await test("the caller key is a keyed hash that changes every day and never holds the address", () => {
  const address = "203.0.113.7";
  const today = clientKeyOf(address, "secret-a", new Date(start));
  assert.match(today, /^[0-9a-f]+$/v);
  assert.equal(today.length, clientKeyLength);
  assert.equal(clientKeyOf(address, "secret-a", new Date(start + minute)), today);
  assert.notEqual(clientKeyOf(address, "secret-a", new Date(start + day)), today);
  assert.notEqual(clientKeyOf(address, "secret-b", new Date(start)), today);
  assert.notEqual(clientKeyOf("203.0.113.8", "secret-a", new Date(start)), today);
});

const address = "203.0.113.7";

const visit = async (): Promise<Redis> => {
  const redis = fakeRedis();
  const caller = one(clientKeyOf(address, storage.token, new Date(start)));
  await install("gestures", start, caller)();
  await view("gestures", start, caller)();
  return redis;
};

await test("stored keys hold only the hashed caller", async () => {
  const redis = await visit();
  const keys = [...redis.strings.keys(), ...redis.hashes.keys()];
  const shape = /^(?:skill:gestures:[a-z:]+|rate:(?:install|view):(?:client:[0-9a-f]{16}:)?gestures:(?:minute|day):\d+)$/v;
  assert.equal(keys.every((name) => shape.test(name)), true);
  assert.equal(keys.some((name) => name.includes(address)), false);
  assert.equal([...redis.strings.values()].some((value) => value.includes(address)), false);
  mock.restoreAll();
});

await test("every rate key expires", async () => {
  const redis = await visit();
  const rateKeys = [...redis.strings.keys()].filter((name) => name.startsWith("rate:"));
  assert.equal(rateKeys.filter((name) => name.includes(":client:")).length, rateKeys.length / expiryFactor);
  assert.deepEqual(rateKeys.toSorted(), [...redis.expiries.keys()].toSorted());
  assert.deepEqual([...new Set(redis.expiries.values())].toSorted((left, right) => left - right), [minuteSeconds * expiryFactor, daySeconds * expiryFactor]);
  mock.restoreAll();
});
