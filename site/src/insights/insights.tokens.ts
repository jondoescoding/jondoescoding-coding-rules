export const insightsAssets = { script: "/assets/insights.js", styles: "/assets/insights.css", api: "/api/insights", view: "/api/view" } as const;

export const insightsEvents = { tab: "skills:tab", mounted: "skills:insights-mounted" } as const;

export const insightsTab = "insights";

export const skeletonTheme = { dark: { base: "#232325", highlight: "#2c2c2f" }, radius: "0.25rem", animation: "shimmer" } as const;

export const sampleCounts = { none: 0, installs: 128, views: 512, daily: 4, agent: 64, agents: ["claude-code", "codex", "cursor", "opencode"] } as const;