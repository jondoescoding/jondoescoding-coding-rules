export const tabs = ["skill", "insights"] as const;

export type Tab = (typeof tabs)[number];

export type TabsState = { readonly tag: Tab };

export type TabsEvent =
  | { readonly tag: "select"; readonly tab: Tab }
  | { readonly tag: "step"; readonly direction: "next" | "previous" }
  | { readonly tag: "edge"; readonly edge: "first" | "last" };

export const initialTabs: TabsState = { tag: "skill" };

const other = (tab: Tab): Tab => (tab === "skill" ? "insights" : "skill");

export const transitionTabs = (state: TabsState, event: TabsEvent): TabsState => {
  switch (event.tag) {
    case "select":
      return { tag: event.tab };
    case "step":
      return { tag: other(state.tag) };
    case "edge":
      return { tag: event.edge === "first" ? "skill" : "insights" };
    default: {
      const exhausted: never = event;
      return exhausted;
    }
  }
};

export const isTab = (value: unknown): value is Tab => value === "skill" || value === "insights";
