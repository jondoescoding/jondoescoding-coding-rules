import { initialIsland, startsLoad, transitionIsland, type IslandEvent, type IslandState } from "./island-machine.ts";

let island: IslandState = initialIsland;
let previous: IslandState = initialIsland;
let last: IslandEvent["tag"] | null = null;

export const send = (event: IslandEvent) => {
  previous = island;
  island = transitionIsland(island, event);
  last = event.tag;
};

export const mountedIsFinal = () => previous.tag !== "mounted" || island.tag === "mounted";

export const loadStartsOnlyFromIdleOrFailed = () => !startsLoad(previous, island) || previous.tag === "idle" || previous.tag === "failed";

export const openingTwiceLoadsOnce = () => last !== "open" || previous.tag === "idle" || island.tag === previous.tag;

export const resultsNeedALoad = () => (last !== "arrived" && last !== "broke") || previous.tag === "loading" || island.tag === previous.tag;

export const retryOnlyAfterFailure = () => last !== "retry" || previous.tag === "failed" || island.tag === previous.tag;

export const neverIdleAgain = () => previous.tag === "idle" || island.tag !== "idle";
