import { agentsIn, parseArguments, type Invocation } from "./arguments.ts";

type Typed = {
  readonly command: "add" | "remove" | "--help" | "none";
  readonly skill: "gestures" | "Bad Name" | "none";
  readonly flag: "-a" | "--agent=codex" | "-g" | "none";
  readonly value: "claude-code" | "none";
};

const safeName = /^[a-z0-9\-]+$/v;

let argv: readonly string[] = [];
let invocation: Invocation = { tag: "help" };

export const run = ({ command, skill, flag, value }: Typed) => {
  argv = [command, skill, flag, value].filter((word) => word !== "none");
  invocation = parseArguments(argv);
};

export const nothingMeansHelp = () => argv.length > 0 || invocation.tag === "help";

export const onlyAddInstalls = () => invocation.tag !== "add" || argv[0] === "add";

export const anUnknownCommandIsRefused = () => argv.length === 0 || argv[0] === "add" || argv[0] === "--help" || invocation.tag === "invalid";

export const theSkillNameIsSafeToRun = () => invocation.tag !== "add" || (safeName.test(invocation.skill) && invocation.skill === argv[1]);

export const flagsReachTheSkillsCliUntouched = () => invocation.tag !== "add" || invocation.passthrough.join(" ") === argv.slice(2).join(" ");

export const reportedAgentsAreSafe = () => invocation.tag !== "add" || invocation.agents.every((agent) => agent === "*" || safeName.test(agent));

export const reportedAgentsWereTyped = () => invocation.tag !== "add" || invocation.agents.every((agent) => argv.some((word) => word === agent || word === `--agent=${agent}`));

export const aFlagIsNeverAnAgent = () => agentsIn(argv).every((agent) => !agent.startsWith("-"));

export const aRefusalSaysWhy = () => invocation.tag !== "invalid" || invocation.reason !== "";
