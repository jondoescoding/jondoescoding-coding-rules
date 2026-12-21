import { tabIndex } from "#shared/design-system";
import { insightsEvents } from "#features/insights";
import { initialTabs, isTab, transitionTabs, type TabsEvent } from "./tabs-machine.ts";

const keyEvents: Readonly<Record<string, TabsEvent>> = {
  ArrowRight: { tag: "step", direction: "next" },
  ArrowLeft: { tag: "step", direction: "previous" },
  Home: { tag: "edge", edge: "first" },
  End: { tag: "edge", edge: "last" },
};

export const startTabs = (root: Document) => {
  const host = root.querySelector<HTMLElement>("[data-tabs]");
  if (!host) return;
  const buttons = [...host.querySelectorAll<HTMLElement>("[data-tab]")];
  let state = initialTabs;

  const send = (event: TabsEvent, moveFocus: boolean) => {
    state = transitionTabs(state, event);
    host.dataset["tabs"] = state.tag;
    for (const button of buttons) {
      const selected = button.dataset["tab"] === state.tag;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? tabIndex.inOrder : tabIndex.programmatic;
      if (selected && moveFocus) button.focus();
    }
    root.dispatchEvent(new CustomEvent(insightsEvents.tab, { detail: state.tag }));
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const { tab } = button.dataset;
      if (!isTab(tab)) return;
      send({ tag: "select", tab }, false);
      history.replaceState(null, "", tab === initialTabs.tag ? location.pathname : `#${tab}`);
    });
    button.addEventListener("keydown", (event) => {
      const mapped = keyEvents[event.key];
      if (!mapped) return;
      event.preventDefault();
      send(mapped, true);
    });
  }

  const fromHash = location.hash.replace("#", "");
  if (isTab(fromHash)) send({ tag: "select", tab: fromHash }, false);
};
