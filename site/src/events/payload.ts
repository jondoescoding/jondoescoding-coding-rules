import { everyAgent, limits, unspecifiedAgent } from "./events.tokens.ts";

export type InstallEvent = {
  readonly skill: string;
  readonly agents: readonly string[];
  readonly version: string;
};

export type Parsed<Value> = { readonly tag: "valid"; readonly value: Value } | { readonly tag: "invalid"; readonly reason: string };

type Raw = Readonly<Record<string, unknown>>;

const agentPattern = /^[a-z0-9][a-z0-9\-]{0,31}$/v;
const versionPattern = /^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9a-z.]{1,24})?$/iv;

const isRaw = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);

const invalid = (reason: string): Parsed<never> => ({ tag: "invalid", reason });

const agentsOf = (value: unknown): readonly string[] | undefined => {
  if (value === undefined) return [unspecifiedAgent];
  if (!Array.isArray(value) || value.length > limits.agents) return undefined;
  const entries: readonly unknown[] = value;
  const names = entries.map((agent) => (agent === "*" ? everyAgent : agent)).filter((agent) => typeof agent === "string");
  if (names.length !== entries.length || names.some((agent) => !agentPattern.test(agent))) return undefined;
  const unique = [...new Set(names)];
  return unique.length === limits.none ? [unspecifiedAgent] : unique;
};

export const parseSkill = (body: unknown, known: readonly string[]): Parsed<string> => {
  const skill = isRaw(body) ? body["skill"] : undefined;
  if (typeof skill !== "string") return invalid("skill-missing");
  return known.includes(skill) ? { tag: "valid", value: skill } : invalid("skill-unknown");
};

export const parseInstall = (body: unknown, known: readonly string[]): Parsed<InstallEvent> => {
  const skill = parseSkill(body, known);
  if (skill.tag === "invalid") return skill;
  const agents = isRaw(body) ? agentsOf(body["agents"]) : undefined;
  const version = isRaw(body) ? body["version"] : undefined;
  if (agents === undefined) return invalid("agents-invalid");
  if (typeof version !== "string" || !versionPattern.test(version)) return invalid("version-invalid");
  return { tag: "valid", value: { skill: skill.value, agents, version } };
};
