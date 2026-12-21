import { insightsAssets, insightsEvents, insightsTab } from "./insights.tokens.ts";
import { initialIsland, startsLoad, transitionIsland, type IslandEvent } from "./island-machine.ts";

const inject = (root: Document, onError: () => void) => {
  if (!root.querySelector(`link[href="${insightsAssets.styles}"]`)) {
    const styles = root.createElement("link");
    styles.rel = "stylesheet";
    styles.href = insightsAssets.styles;
    root.head.append(styles);
  }
  const script = root.createElement("script");
  script.type = "module";
  script.src = `${insightsAssets.script}?attempt=${String(root.scripts.length)}`;
  script.addEventListener("error", onError);
  root.head.append(script);
};

export const startInsightsLoader = (root: Document) => {
  const host = root.querySelector<HTMLElement>("[data-island]");
  if (!host) return;
  let state = initialIsland;

  const send = (event: IslandEvent) => {
    const before = state;
    state = transitionIsland(state, event);
    host.dataset["island"] = state.tag;
    if (startsLoad(before, state)) {
      inject(root, () => {
        send({ tag: "broke" });
      });
    }
  };

  root.addEventListener(insightsEvents.tab, (event) => {
    if (event instanceof CustomEvent && event.detail === insightsTab) send({ tag: "open" });
  });

  root.addEventListener(insightsEvents.mounted, () => {
    send({ tag: "arrived" });
  });

  host.querySelector("[data-island-retry]")?.addEventListener("click", () => {
    send({ tag: "retry" });
  });
};

export const recordView = (root: Document) => {
  const skill = root.querySelector<HTMLElement>("[data-island]")?.dataset["skill"];
  if (skill === undefined || navigator.doNotTrack === "1") return;
  navigator.sendBeacon(insightsAssets.view, JSON.stringify({ skill }));
};
