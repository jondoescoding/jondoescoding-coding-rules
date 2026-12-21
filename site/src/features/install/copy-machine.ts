export type CopyState = { readonly tag: "idle" } | { readonly tag: "copying" } | { readonly tag: "copied" } | { readonly tag: "refused" };

export type CopyEvent = { readonly tag: "press" } | { readonly tag: "written" } | { readonly tag: "denied" } | { readonly tag: "expire" };

export const initialCopy: CopyState = { tag: "idle" };

export const transitionCopy = (state: CopyState, event: CopyEvent): CopyState => {
  switch (event.tag) {
    case "press":
      return state.tag === "copying" ? state : { tag: "copying" };
    case "written":
      return state.tag === "copying" ? { tag: "copied" } : state;
    case "denied":
      return state.tag === "copying" ? { tag: "refused" } : state;
    case "expire":
      return state.tag === "copied" || state.tag === "refused" ? { tag: "idle" } : state;
    default: {
      const exhausted: never = event;
      return exhausted;
    }
  }
};

export const startsWrite = (before: CopyState, after: CopyState): boolean => before.tag !== "copying" && after.tag === "copying";

export const showsOutcome = (state: CopyState): boolean => state.tag === "copied" || state.tag === "refused";

export const copyMessages = {
  idle: "",
  copying: "",
  copied: "Copied",
  refused: "Copy was blocked. Select the command instead",
} as const satisfies Record<CopyState["tag"], string>;
