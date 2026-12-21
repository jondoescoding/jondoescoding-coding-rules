export const status = { ok: 200, accepted: 202, badRequest: 400, notFound: 404, methodNotAllowed: 405, tooLarge: 413, serverError: 500, unavailable: 503 } as const;

export const limits = { bodyBytes: 2048, agents: 16, none: 0, next: 1, radix: 10, storageTimeout: 3000 } as const;

export const cache = { insights: "public, s-maxage=60, stale-while-revalidate=300", none: "no-store" } as const;

export const unspecifiedAgent = "unspecified";

export const everyAgent = "all";
