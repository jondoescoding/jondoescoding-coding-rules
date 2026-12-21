export type SheetState = { readonly tag: "closed" } | { readonly tag: "open" } | { readonly tag: "dragging" };

export type SheetEvent =
  | { readonly tag: "toggle" }
  | { readonly tag: "dismiss" }
  | { readonly tag: "navigate" }
  | { readonly tag: "grab" }
  | { readonly tag: "release"; readonly intent: "dismiss" | "settle" };

export const initialSheet: SheetState = { tag: "closed" };

const closed: SheetState = { tag: "closed" };
const open: SheetState = { tag: "open" };

export const transitionSheet = (state: SheetState, event: SheetEvent): SheetState => {
  switch (event.tag) {
    case "toggle":
      return state.tag === "closed" ? open : closed;
    case "dismiss":
    case "navigate":
      return closed;
    case "grab":
      return state.tag === "open" ? { tag: "dragging" } : state;
    case "release":
      if (state.tag !== "dragging") return state;
      return event.intent === "dismiss" ? closed : open;
    default: {
      const exhausted: never = event;
      return exhausted;
    }
  }
};

export const isSheetVisible = (state: SheetState): boolean => state.tag !== "closed";

export const followsFinger = (state: SheetState): boolean => state.tag === "dragging";
