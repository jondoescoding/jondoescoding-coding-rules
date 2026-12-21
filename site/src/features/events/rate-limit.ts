import { rate, rateLimits, type RateWindow } from "./events.tokens.ts";
import { countOf } from "./tally.ts";

export type LimitedRoute = keyof typeof rateLimits;

export type Verdict = { readonly tag: "admitted" } | { readonly tag: "limited"; readonly window: string };

export type Admission = {
  readonly route: LimitedRoute;
  readonly skill: string;
  readonly now: Date;
};

export const bucketOf = (now: Date, seconds: number): number => Math.floor(now.getTime() / (seconds * rate.millisecondsPerSecond));

export const rateKey = ({ route, skill, now }: Admission, window: RateWindow): string =>
  `rate:${route}:${skill}:${window.name}:${String(bucketOf(now, window.seconds))}`;

export const admissionCommands = (admission: Admission): readonly (readonly string[])[] =>
  rateLimits[admission.route].flatMap((window) => {
    const key = rateKey(admission, window);
    return [
      ["INCR", key],
      ["EXPIRE", key, String(window.seconds * rate.expiryFactor)],
    ];
  });

export const countsFrom = (results: readonly unknown[]): readonly number[] =>
  results.filter((_result, index) => index % rate.commandsPerWindow === rate.first).map((result) => countOf(result));

export const verdictOf = (counts: readonly number[], windows: readonly RateWindow[]): Verdict => {
  const over = windows.find((window, index) => (counts[index] ?? rate.first) > window.cap);
  return over === undefined ? { tag: "admitted" } : { tag: "limited", window: over.name };
};
