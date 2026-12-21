export type Invocation =
  | { readonly tag: "add"; readonly skill: string; readonly passthrough: readonly string[]; readonly agents: readonly string[] }
  | { readonly tag: "help" }
  | { readonly tag: "version" }
  | { readonly tag: "invalid"; readonly reason: string };

const skillPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/v;
const agentPattern = /^(?:\*|[a-z0-9][a-z0-9\-]{0,31})$/v;
const agentFlags = new Set(["-a", "--agent"]);
const agentAssignment = "--agent=";
const agentLimit = 16;

const isFlag = (value: string) => value.startsWith("-");

const valuesAfter = (rest: readonly string[], index: number): readonly string[] => {
  const following = rest.slice(index + 1);
  const end = following.findIndex((value) => isFlag(value));
  return end === -1 ? following : following.slice(0, end);
};

export const agentsIn = (rest: readonly string[]): readonly string[] => {
  const named = rest.flatMap((value, index) => {
    if (agentFlags.has(value)) return valuesAfter(rest, index);
    return value.startsWith(agentAssignment) ? [value.slice(agentAssignment.length)] : [];
  });
  return [...new Set(named.filter((agent) => agentPattern.test(agent)))].slice(0, agentLimit);
};

export const parseArguments = (argv: readonly string[]): Invocation => {
  const [command, skill, ...rest] = argv;
  if (command === undefined || command === "--help" || command === "-h" || command === "help") return { tag: "help" };
  if (command === "--version" || command === "-v") return { tag: "version" };
  if (command !== "add") return { tag: "invalid", reason: `"${command}" is not a command. The only command is add` };
  if (skill === undefined || isFlag(skill)) return { tag: "invalid", reason: "add needs the name of a skill" };
  if (!skillPattern.test(skill)) return { tag: "invalid", reason: `"${skill}" is not a skill name. Names are lowercase words joined by hyphens` };
  return { tag: "add", skill, passthrough: rest, agents: agentsIn(rest) };
};
