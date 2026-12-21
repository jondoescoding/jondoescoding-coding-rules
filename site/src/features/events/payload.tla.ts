import { parseInstall, parseSkill, type InstallEvent, type Parsed } from "./payload.ts";

type Skill = "gestures" | "unknown" | "";
type Agent = "claude-code" | "codex" | "*" | "Bad Agent" | "none";
type Second = "codex" | "none";
type Version = "0.1.0" | "latest" | "";

const known = ["gestures", "tla-ts"];
const storedAgent = /^[a-z0-9][a-z0-9\-]*$/v;
const storedVersion = /^\d+\.\d+\.\d+/v;

let result: Parsed<InstallEvent> = { tag: "invalid", reason: "none" };
let sentSkill: Skill = "";
let sentAgents: readonly string[] = [];

type Sent = {
  readonly skill: Skill;
  readonly first: Agent;
  readonly second: Second;
  readonly version: Version;
};

export const submit = ({ skill, first, second, version }: Sent) => {
  sentSkill = skill;
  sentAgents = [first, second].filter((agent) => agent !== "none");
  result = first === "none" && second === "none" ? parseInstall({ skill, version }, known) : parseInstall({ skill, agents: sentAgents, version }, known);
};

const isKnown = (skill: string) => skill === "gestures" || skill === "tla-ts";

const isReason = (reason: string) =>
  reason === "none" || reason === "skill-missing" || reason === "skill-unknown" || reason === "agents-invalid" || reason === "version-invalid";

export const onlyKnownSkillsAreCounted = () => result.tag !== "valid" || (isKnown(result.value.skill) && result.value.skill === sentSkill);

export const anInstallAlwaysNamesAnAgent = () => result.tag !== "valid" || result.value.agents.length > 0;

export const agentsAreSafeToStore = () => result.tag !== "valid" || result.value.agents.every((agent) => storedAgent.test(agent));

export const noAgentIsCountedTwice = () => result.tag !== "valid" || result.value.agents.every((agent, index, all) => all.indexOf(agent) === index);

export const aBadAgentRejectsTheWholeEvent = () => result.tag !== "valid" || !sentAgents.includes("Bad Agent");

export const everyAgentBecomesAll = () => result.tag !== "valid" || sentAgents.includes("*") === result.value.agents.includes("all");

export const noAgentsMeansUnspecified = () => result.tag !== "valid" || sentAgents.length > 0 || result.value.agents.join(",") === "unspecified";

export const theVersionIsANumberedRelease = () => result.tag !== "valid" || storedVersion.test(result.value.version);

export const aRefusalSaysWhy = () => result.tag !== "invalid" || isReason(result.reason);

export const aBodyThatIsNotAnObjectIsRefused = () => parseInstall(null, known).tag === "invalid" && parseInstall("gestures", known).tag === "invalid" && parseInstall([], known).tag === "invalid";

export const viewsCountOnlyKnownSkills = () => parseSkill({ skill: sentSkill }, known).tag === (isKnown(sentSkill) ? "valid" : "invalid");
