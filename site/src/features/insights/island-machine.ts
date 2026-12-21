export type IslandState = { readonly tag: "idle" } | { readonly tag: "loading" } | { readonly tag: "mounted" } | { readonly tag: "failed" };

export type IslandEvent = { readonly tag: "open" } | { readonly tag: "arrived" } | { readonly tag: "broke" } | { readonly tag: "retry" };

export const initialIsland: IslandState = { tag: "idle" };

export const transitionIsland = (state: IslandState, event: IslandEvent): IslandState => {
  switch (event.tag) {
    case "open":
      return state.tag === "idle" ? { tag: "loading" } : state;
    case "arrived":
      return state.tag === "loading" ? { tag: "mounted" } : state;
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

export const startsLoad = (before: IslandState, after: IslandState): boolean => before.tag !== "loading" && after.tag === "loading";
