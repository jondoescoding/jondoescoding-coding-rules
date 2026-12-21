export const searchAssets = { engine: "/assets/search-engine.js", index: "/search-index.json" } as const;

export const searchEvents = { ask: "skills:ask", answer: "skills:answer", ready: "skills:engine-ready", failed: "skills:engine-failed" } as const;

export const rank = { first: 0, step: 1 } as const;

export const tier = { name: 0, partial: 1, other: 2 } as const;
