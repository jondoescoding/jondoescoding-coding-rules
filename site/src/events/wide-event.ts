import { status } from "./events.tokens.ts";

export type WideEvent = {
  readonly route: string;
  readonly method: string;
  readonly status: number;
  readonly outcome: string;
  readonly durationMs: number;
  readonly requestId: string;
  readonly storage: string;
  readonly skill?: string;
  readonly agents?: readonly string[];
  readonly wrapperVersion?: string;
  readonly detail?: string;
};

export const writeWideEvent = (event: WideEvent, now: Date) => {
  const line = { timestamp: now.toISOString(), level: event.status >= status.serverError ? "error" : "info", ...event };
  process.stdout.write(`${JSON.stringify(line)}\n`);
};
