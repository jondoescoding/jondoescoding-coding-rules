import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { Effect } from "effect";
import type { InsightsReply } from "#features/install-stats";
import { addressOf, clientKeyOf } from "./client-key.ts";
import { cache, clientHeaders, limits, status, unknownClient } from "./events.tokens.ts";
import { parseInstall, parseSkill } from "./payload.ts";
import { readStats, recordInstall, recordView, storageFrom, type Recorded, type Storage } from "./storage.ts";
import { writeWideEvent, type WideEvent } from "./wide-event.ts";

type Fields = Pick<WideEvent, "skill" | "agents" | "wrapperVersion" | "detail">;

type Reply = {
  readonly status: number;
  readonly outcome: string;
  readonly body: unknown;
  readonly cache: string;
  readonly fields: Fields;
};

type Input = {
  readonly body: unknown;
  readonly query: URLSearchParams;
  readonly storage: Storage;
  readonly known: readonly string[];
  readonly client: string;
  readonly now: Date;
};

type Route = {
  readonly name: string;
  readonly method: "GET" | "POST";
  readonly answer: (input: Input) => Effect.Effect<Reply>;
};

export type Handler = (request: IncomingMessage, response: ServerResponse) => void;

type Outcome = readonly [code: number, outcome: string];

const reply = ([code, outcome]: Outcome, body: unknown, fields: Fields = {}): Reply => ({ status: code, outcome, body, cache: cache.none, fields });

const rejected = (reason: string) => reply([reason === "skill-unknown" ? status.notFound : status.badRequest, reason], { recorded: false, reason });

const stored = <Failure extends { readonly detail: string }>(write: Effect.Effect<Recorded, Failure>, fields: Fields) =>
  Effect.match(write, {
    onSuccess: (outcome) =>
      outcome === "recorded" ? reply([status.ok, outcome], { recorded: true }, fields) : reply([status.tooMany, outcome], { recorded: false, reason: outcome }, fields),
    onFailure: (failure) => reply([status.accepted, "storage-failed"], { recorded: false, reason: "storage-failed" }, { ...fields, detail: failure.detail }),
  });

const install: Route = {
  name: "install",
  method: "POST",
  answer: ({ body, storage, known, client, now }) => {
    const parsed = parseInstall(body, known);
    if (parsed.tag === "invalid") return Effect.succeed(rejected(parsed.reason));
    const fields = { skill: parsed.value.skill, agents: parsed.value.agents, wrapperVersion: parsed.value.version };
    if (storage.tag === "unconfigured") return Effect.succeed(reply([status.accepted, "storage-unconfigured"], { recorded: false, reason: "storage-unconfigured" }, fields));
    return stored(recordInstall(storage, parsed.value, { client, now }), fields);
  },
};

const view: Route = {
  name: "view",
  method: "POST",
  answer: ({ body, storage, known, client, now }) => {
    const parsed = parseSkill(body, known);
    if (parsed.tag === "invalid") return Effect.succeed(reply([status.accepted, parsed.reason], { recorded: false, reason: parsed.reason }));
    const fields = { skill: parsed.value };
    if (storage.tag === "unconfigured") return Effect.succeed(reply([status.accepted, "storage-unconfigured"], { recorded: false, reason: "storage-unconfigured" }, fields));
    return stored(recordView(storage, parsed.value, { client, now }), fields);
  },
};

const insights: Route = {
  name: "insights",
  method: "GET",
  answer: ({ query, storage, known }) => {
    const parsed = parseSkill({ skill: query.get("skill") }, known);
    if (parsed.tag === "invalid") return Effect.succeed(rejected(parsed.reason));
    const fields = { skill: parsed.value };
    const unconfigured: InsightsReply = { tag: "unconfigured" };
    if (storage.tag === "unconfigured") return Effect.succeed(reply([status.ok, "storage-unconfigured"], unconfigured, fields));
    return Effect.match(readStats(storage, parsed.value), {
      onSuccess: (stats): Reply => {
        const recorded: InsightsReply = { tag: "recorded", stats };
        return { ...reply([status.ok, "read"], recorded, fields), cache: cache.insights };
      },
      onFailure: (failure) => reply([status.unavailable, "storage-failed"], { reason: "storage-failed" }, { ...fields, detail: failure.detail }),
    });
  },
};

const readBody = (request: IncomingMessage) =>
  Effect.tryPromise({
    try: async (): Promise<unknown> => {
      const chunks: Buffer[] = [];
      let size = limits.none;
      for await (const chunk of request) {
        const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
        size += part.length;
        if (size > limits.bodyBytes) throw new RangeError("body-too-large");
        chunks.push(part);
      }
      const text = Buffer.concat(chunks).toString("utf8");
      const parsed: unknown = text === "" ? undefined : JSON.parse(text);
      return parsed;
    },
    catch: (cause) => (cause instanceof RangeError ? "body-too-large" : "body-invalid"),
  });

const clientOf = (request: IncomingMessage, storage: Storage, now: Date): string => {
  if (storage.tag === "unconfigured") return unknownClient;
  const header = clientHeaders.map((name) => request.headers[name]).find((value) => value !== undefined);
  return clientKeyOf(addressOf(header), storage.token, now);
};

const answerFor = (route: Route, request: IncomingMessage, known: readonly string[]): Effect.Effect<Reply> => {
  if (request.method !== route.method) return Effect.succeed(reply([status.methodNotAllowed, "method-not-allowed"], { reason: "method-not-allowed" }));
  const { searchParams } = new URL(request.url ?? "/", "http://localhost");
  const storage = storageFrom(process.env);
  const now = new Date();
  const input = (body?: unknown): Input => ({ body, query: searchParams, storage, known, client: clientOf(request, storage, now), now });
  if (route.method === "GET") return route.answer(input());
  return Effect.matchEffect(readBody(request), {
    onSuccess: (body) => route.answer(input(body)),
    onFailure: (reason) => Effect.succeed(reply([reason === "body-too-large" ? status.tooLarge : status.badRequest, reason], { recorded: false, reason })),
  });
};

const requestIdOf = (request: IncomingMessage): string => {
  const header = request.headers["x-vercel-id"];
  return typeof header === "string" && header !== "" ? header : randomUUID();
};

const serve =
  (route: Route) =>
  (known: readonly string[]): Handler =>
  (request, response) => {
    const started = performance.now();
    const requestId = requestIdOf(request);
    const program = Effect.map(answerFor(route, request, known), (answer) => {
      response.writeHead(answer.status, { "content-type": "application/json; charset=utf-8", "cache-control": answer.cache, "x-request-id": requestId });
      response.end(JSON.stringify(answer.body));
      writeWideEvent(
        {
          route: route.name,
          method: request.method ?? "",
          status: answer.status,
          outcome: answer.outcome,
          durationMs: Math.round(performance.now() - started),
          requestId,
          storage: storageFrom(process.env).tag,
          ...answer.fields,
        },
        new Date(),
      );
    });
    Effect.runFork(program);
  };

export const installHandler = serve(install);

export const viewHandler = serve(view);

export const insightsHandler = serve(insights);
