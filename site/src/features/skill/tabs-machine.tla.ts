import { initialTabs, isTab, transitionTabs, type Tab, type TabsEvent, type TabsState } from "./tabs-machine.ts";

let current: TabsState = initialTabs;
let previous: TabsState = initialTabs;
let last: TabsEvent["tag"] | null = null;
let chosen: Tab | null = null;

const step = (event: TabsEvent) => {
  previous = current;
  current = transitionTabs(current, event);
  last = event.tag;
  chosen = event.tag === "select" ? event.tab : null;
};

export const select = (tab: Tab) => {
  step({ tag: "select", tab });
};

export const move = (direction: "next" | "previous") => {
  step({ tag: "step", direction });
};

export const jump = (edge: "first" | "last") => {
  step({ tag: "edge", edge });
};

export const exactlyOneKnownTabIsOpen = () => isTab(current.tag);

export const selectingOpensThatTab = () => last !== "select" || current.tag === chosen;

export const arrowKeysAlwaysMove = () => last !== "step" || current.tag !== previous.tag;

export const twoStepsReturn = () => last !== "step" || transitionTabs(current, { tag: "step", direction: "next" }).tag === previous.tag;
