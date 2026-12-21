export const status = { ok: 200, accepted: 202, badRequest: 400, notFound: 404, methodNotAllowed: 405, tooLarge: 413, tooMany: 429, serverError: 500, unavailable: 503 } as const;

export const limits = { bodyBytes: 2048, agents: 16, none: 0, next: 1, pair: 2, storageTimeout: 3000 } as const;

export const cache = { insights: "public, s-maxage=60, stale-while-revalidate=300", none: "no-store" } as const;

export type RateWindow = {
  readonly name: string;
  readonly seconds: number;
  readonly cap: number;
};

export const rate = { first: 0, commandsPerWindow: 2, expiryFactor: 2, millisecondsPerSecond: 1000, clientKeyLength: 16 } as const;

export const rateLimits = {
  install: [
    { name: "minute", seconds: 60, cap: 20 },
    { name: "day", seconds: 86_400, cap: 2000 },
  ],
  view: [
    { name: "minute", seconds: 60, cap: 120 },
    { name: "day", seconds: 86_400, cap: 20_000 },
  ],
} as const satisfies Readonly<Record<string, readonly RateWindow[]>>;

export const clientRateLimits = {
  install: [
    { name: "minute", seconds: 60, cap: 3 },
    { name: "day", seconds: 86_400, cap: 10 },
  ],
  view: [
    { name: "minute", seconds: 60, cap: 10 },
    { name: "day", seconds: 86_400, cap: 100 },
  ],
} as const satisfies Readonly<Record<keyof typeof rateLimits, readonly RateWindow[]>>;

export const unknownClient = "unknown";

export const clientHeaders = ["x-real-ip", "x-forwarded-for"] as const;

export const unspecifiedAgent = "unspecified";

export const everyAgent = "all";
