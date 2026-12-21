export type RevealState = { readonly tag: "waiting" } | { readonly tag: "revealing" } | { readonly tag: "settled" };

export type RevealEvent = "begin" | "finish" | "skip";

export const initialReveal: RevealState = { tag: "waiting" };

export const transitionReveal = (state: RevealState, event: RevealEvent): RevealState => {
  switch (event) {
    case "begin":
      return state.tag === "waiting" ? { tag: "revealing" } : state;
    case "finish":
      return state.tag === "revealing" ? { tag: "settled" } : state;
    case "skip":
      return { tag: "settled" };
  }
};

export const animates = (state: RevealState): boolean => state.tag === "revealing";
