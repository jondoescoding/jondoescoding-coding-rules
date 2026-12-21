export type Answer = {
  readonly query: string;
  readonly names: readonly string[];
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null;

export const parseAnswer = (detail: unknown): Answer | undefined => {
  if (!isRecord(detail)) return undefined;
  const { query, names } = detail;
  if (typeof query !== "string" || !Array.isArray(names)) return undefined;
  return { query, names: names.filter((name) => typeof name === "string") };
};

export const detailOf = (event: Event): unknown => {
  const detail: unknown = event instanceof CustomEvent ? event.detail : undefined;
  return detail;
};
