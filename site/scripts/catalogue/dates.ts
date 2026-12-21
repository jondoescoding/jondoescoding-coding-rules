import { spawnSync } from "node:child_process";
import type { SkillDates } from "../../src/features/catalogue/catalogue.ts";
import { repositoryRoot } from "../skill-files.ts";

const git = (args: readonly string[]): string => {
  const result = spawnSync("git", [...args], { cwd: repositoryRoot, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : "";
};

const isShallow = () => git(["rev-parse", "--is-shallow-repository"]) !== "false";

export const ensureHistory = (): boolean => {
  if (!isShallow()) return true;
  git(["fetch", "--unshallow", "--quiet"]);
  return !isShallow();
};

export const datesFor = (folder: string, historyIsComplete: boolean): SkillDates => {
  if (!historyIsComplete) return { tag: "unknown" };
  const commits = git(["log", "--format=%aI", "--", folder]).split("\n").filter((line) => line !== "");
  const lastUpdated = commits.at(0);
  const firstSeen = commits.at(-1);
  return lastUpdated === undefined || firstSeen === undefined ? { tag: "unknown" } : { tag: "recorded", firstSeen, lastUpdated };
};
