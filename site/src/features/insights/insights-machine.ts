import type { InsightsReply, InstallStats } from "#features/install-stats";

export type InsightsState =
  | { readonly tag: "loading" }
  | { readonly tag: "unconfigured" }
  | { readonly tag: "empty"; readonly stats: InstallStats }
  | { readonly tag: "ready"; readonly stats: InstallStats }
  | { readonly tag: "failed" };

export type InsightsEvent = { readonly tag: "answered"; readonly reply: InsightsReply; readonly installed: boolean } | { readonly tag: "broke" } | { readonly tag: "retry" };

export const initialInsights: InsightsState = { tag: "loading" };

const answered = (reply: InsightsReply, installed: boolean): InsightsState => {
  if (reply.tag === "unconfigured") return { tag: "unconfigured" };
  return installed ? { tag: "ready", stats: reply.stats } : { tag: "empty", stats: reply.stats };
};

export const transitionInsights = (state: InsightsState, event: InsightsEvent): InsightsState => {
  switch (event.tag) {
    case "answered":
      return state.tag === "loading" ? answered(event.reply, event.installed) : state;
    case "broke":
      return state.tag === "loading" ? { tag: "failed" } : state;
    case "retry":
      return state.tag === "failed" ? { tag: "loading" } : state;
    default: {
      const exhausted: never = event;
      return exhausted;
    }
  }
};

export const fetches = (state: InsightsState): boolean => state.tag === "loading";
