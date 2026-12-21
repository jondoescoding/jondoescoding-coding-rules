export type RevealState = { readonly tag: "waiting" } | { readonly tag: "revealing" } | { readonly tag: "settled" };

export type RevealEvent = { readonly tag: "begin" } | { readonly tag: "finish" } | { readonly tag: "skip" };

export const initialReveal: RevealState = { tag: "waiting" };

export const transitionReveal = (state: RevealState, event: RevealEvent): RevealState => {
  switch (event.tag) {
    case "begin":
      return state.tag === "waiting" ? { tag: "revealing" } : state;
    case "finish":
      return state.tag === "revealing" ? { tag: "settled" } : state;
    case "skip":
      return { tag: "settled" };
    default: {
      const exhausted: never = event;
      return exhausted;
    }
  }
};

export const animates = (state: RevealState): boolean => state.tag === "revealing";
