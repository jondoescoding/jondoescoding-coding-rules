import type { InstallStats } from "#features/install-stats";
import { fetches, initialInsights, transitionInsights, type InsightsEvent, type InsightsState } from "./insights-machine.ts";

const none: InstallStats = { installs: 0, views: 0, days: [], agents: [], firstInstall: null, lastInstall: null };
const some: InstallStats = { installs: 1, views: 0, days: [], agents: [], firstInstall: null, lastInstall: null };

let current: InsightsState = initialInsights;
let previous: InsightsState = initialInsights;
let last: InsightsEvent["tag"] | null = null;

const step = (event: InsightsEvent) => {
  previous = current;
  current = transitionInsights(current, event);
  last = event.tag;
};

export const answerUnconfigured = () => {
  step({ tag: "answered", reply: { tag: "unconfigured" }, installed: false });
};

export const answerWithoutInstalls = () => {
  step({ tag: "answered", reply: { tag: "recorded", stats: none }, installed: false });
};

export const answerWithInstalls = () => {
  step({ tag: "answered", reply: { tag: "recorded", stats: some }, installed: true });
};

export const breakRequest = () => {
  step({ tag: "broke" });
};

export const retry = () => {
  step({ tag: "retry" });
};

export const answersOnlyLandWhileLoading = () => (last !== "answered" && last !== "broke") || previous.tag === "loading" || current.tag === previous.tag;

export const retryOnlyAfterFailure = () => last !== "retry" || previous.tag === "failed" || current.tag === previous.tag;

export const aSettledAnswerStays = () => previous.tag === "loading" || previous.tag === "failed" || current.tag === previous.tag;

export const fetchesExactlyWhileLoading = () => fetches(current) === (current.tag === "loading");

export const readyAlwaysHasInstalls = () => current.tag !== "ready" || current.stats.installs > 0;
