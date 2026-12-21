import { initialSearch, queryOf, transitionSearch, type SearchCommand, type SearchState } from "./search-machine.ts";

type Query = "" | "a" | "b";

let search: SearchState = initialSearch;
let previous: SearchState = initialSearch;
let command: SearchCommand = { tag: "none" };
let loads: 0 | 1 | 2 = 0;

const step = (next: { readonly state: SearchState; readonly command: SearchCommand }) => {
  previous = search;
  search = next.state;
  ({ command } = next);
  if ((command.tag === "load" || command.tag === "loadAndScan") && loads < 2) loads = loads === 0 ? 1 : 2;
};

export const focus = () => {
  step(transitionSearch(search, { tag: "focused" }));
};

export const type = (query: Query) => {
  step(transitionSearch(search, { tag: "typed", query }));
};

export const engineReady = () => {
  step(transitionSearch(search, { tag: "engineReady" }));
};

export const engineFailed = () => {
  step(transitionSearch(search, { tag: "engineFailed" }));
};

export const answer = (query: Query, found: boolean) => {
  step(transitionSearch(search, { tag: "answered", query, names: found ? ["skill"] : [] }));
};

export const engineLoadsAtMostOnce = () => loads < 2;

export const emptyQueryShowsEverything = () => queryOf(search) !== "" || search.view.tag === "all";

export const resultsBelongToTheCurrentQuery = () => search.view.tag !== "matched" || search.view.query === queryOf(search);

export const waitingAlwaysHasALookupUnderWay = () => search.view.tag !== "pending" || search.engine !== "idle";

export const commandsCarryTheCurrentQuery = () => (command.tag !== "ask" && command.tag !== "scan" && command.tag !== "loadAndScan") || command.query === queryOf(search);

export const askOnlyWhenTheEngineIsReady = () => command.tag !== "ask" || search.engine === "ready";

export const scanOnlyWhileTheEngineCannotAnswer = () => command.tag !== "scan" || search.engine === "loading" || search.engine === "unavailable";

export const everyTypedQueryGetsALookup = () => search.view.tag !== "pending" || command.tag === "ask" || command.tag === "scan" || command.tag === "loadAndScan" || previous.view.tag === "pending";

export const engineArrivalNeverMovesTheList = () => previous.engine !== "loading" || search.engine === "loading" || search.view === previous.view || command.tag !== "none";

export const settledEngineNeverGoesBack = () => (previous.engine !== "ready" && previous.engine !== "unavailable") || search.engine === previous.engine;
