import { useCallback, useEffect, useMemo, useState } from "react";
import { Skeleton, SkulletProvider } from "skullet/react";
import { dayOf } from "#features/catalogue";
import { hasInstalls, isoDayOf, parseInsightsReply, type InstallStats } from "#features/install-stats";
import { initialInsights, transitionInsights, type InsightsEvent, type InsightsState } from "./insights-machine.ts";
import { insightsAssets, sampleCounts, skeletonTheme } from "./insights.tokens.ts";
import { InstallCharts, type InstallNote } from "./install-charts.tsx";

const noStats: InstallStats = { installs: sampleCounts.none, views: sampleCounts.none, days: [], agents: [], firstInstall: null, lastInstall: null };

const sampleStats = (today: Date): InstallStats => ({
  installs: sampleCounts.installs,
  views: sampleCounts.views,
  days: [{ date: isoDayOf(today), count: sampleCounts.daily }],
  agents: sampleCounts.agents.map((agent) => ({ agent, count: sampleCounts.agent })),
  firstInstall: today.toISOString(),
  lastInstall: today.toISOString(),
});

const counted = (stats: InstallStats) =>
  `Counted from installs through the jondoescoding-skills command.${stats.firstInstall === null ? "" : ` First recorded ${dayOf(stats.firstInstall)}.`}`;

const messageOf = (state: InsightsState): string => {
  switch (state.tag) {
    case "loading":
      return "";
    case "ready":
      return counted(state.stats);
    case "empty":
      return "No installs recorded yet. Counts appear after the first install through the jondoescoding-skills command.";
    case "unconfigured":
      return "Install counting is not switched on for this site yet, so there is nothing to chart.";
    case "failed":
      return "The install counts did not load.";
  }
};

const statsOf = (state: InsightsState): InstallStats | null => {
  switch (state.tag) {
    case "loading":
      return null;
    case "ready":
    case "empty":
      return state.stats;
    case "unconfigured":
    case "failed":
      return noStats;
  }
};

const request = async (skill: string, signal: AbortSignal): Promise<InsightsEvent> => {
  const response = await fetch(`${insightsAssets.api}?skill=${encodeURIComponent(skill)}`, { signal });
  const body: unknown = response.ok ? await response.json() : undefined;
  const reply = parseInsightsReply(body);
  return reply === undefined ? { tag: "broke" } : { tag: "answered", reply, installed: reply.tag === "recorded" && hasInstalls(reply.stats) };
};

const load = async (skill: string, signal: AbortSignal, send: (event: InsightsEvent) => void) => {
  try {
    send(await request(skill, signal));
  } catch {
    if (!signal.aborted) send({ tag: "broke" });
  }
};

type InsightsIslandProps = {
  readonly skill: string;
  readonly today: Date;
};

export const InsightsIsland = ({ skill, today }: InsightsIslandProps) => {
  const [state, setState] = useState(initialInsights);
  const sample = useMemo(() => sampleStats(today), [today]);

  const send = useCallback((event: InsightsEvent) => {
    setState((current) => transitionInsights(current, event));
  }, []);

  const retry = useCallback(() => {
    send({ tag: "retry" });
  }, [send]);

  const note: InstallNote = useMemo(
    () => ({ message: state.tag === "loading" ? counted(sample) : messageOf(state), handleRetry: state.tag === "failed" ? retry : null }),
    [state, sample, retry],
  );

  useEffect(() => {
    const controller = new AbortController();
    if (state.tag === "loading") void load(skill, controller.signal, send);
    return () => {
      controller.abort();
    };
  }, [state.tag, skill, send]);

  return (
    <SkulletProvider mode="dark" theme={skeletonTheme}>
      <Skeleton data={statsOf(state)} sample={sample} label="Loading install counts">
        {(stats) => <InstallCharts stats={stats} today={today} note={note} />}
      </Skeleton>
    </SkulletProvider>
  );
};
