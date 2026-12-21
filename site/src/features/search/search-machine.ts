export type Engine = "idle" | "loading" | "ready" | "unavailable";

export type SearchView =
  | { readonly tag: "all" }
  | { readonly tag: "pending"; readonly query: string }
  | { readonly tag: "matched"; readonly query: string; readonly names: readonly string[] };

export type SearchState = {
  readonly engine: Engine;
  readonly view: SearchView;
};

export type SearchEvent =
  | { readonly tag: "focused" }
  | { readonly tag: "typed"; readonly query: string }
  | { readonly tag: "engineReady" }
  | { readonly tag: "engineFailed" }
  | { readonly tag: "answered"; readonly query: string; readonly names: readonly string[] };

export type SearchCommand =
  | { readonly tag: "none" }
  | { readonly tag: "load" }
  | { readonly tag: "loadAndScan"; readonly query: string }
  | { readonly tag: "ask"; readonly query: string }
  | { readonly tag: "scan"; readonly query: string };

export type SearchStep = {
  readonly state: SearchState;
  readonly command: SearchCommand;
};

export const initialSearch: SearchState = { engine: "idle", view: { tag: "all" } };

const none: SearchCommand = { tag: "none" };

const lookUp = (engine: Engine, query: string): SearchCommand => {
  switch (engine) {
    case "idle":
      return { tag: "loadAndScan", query };
    case "ready":
      return { tag: "ask", query };
    case "loading":
    case "unavailable":
      return { tag: "scan", query };
    default: {
      const exhausted: never = engine;
      return exhausted;
    }
  }
};

const typed = (state: SearchState, query: string): SearchStep => {
  if (query === "") return { state: { engine: state.engine, view: { tag: "all" } }, command: none };
  const engine = state.engine === "idle" ? "loading" : state.engine;
  return { state: { engine, view: { tag: "pending", query } }, command: lookUp(state.engine, query) };
};

const focused = (state: SearchState): SearchStep =>
  state.engine === "idle" ? { state: { engine: "loading", view: state.view }, command: { tag: "load" } } : { state, command: none };

const settled = (state: SearchState, engine: "ready" | "unavailable"): SearchStep =>
  state.engine === "loading" ? { state: { engine, view: state.view }, command: none } : { state, command: none };

const answered = (state: SearchState, query: string, names: readonly string[]): SearchStep => {
  const current = state.view.tag === "all" ? undefined : state.view.query;
  if (current !== query) return { state, command: none };
  return { state: { engine: state.engine, view: { tag: "matched", query, names } }, command: none };
};

export const transitionSearch = (state: SearchState, event: SearchEvent): SearchStep => {
  switch (event.tag) {
    case "focused":
      return focused(state);
    case "typed":
      return typed(state, event.query.trim());
    case "engineReady":
      return settled(state, "ready");
    case "engineFailed":
      return settled(state, "unavailable");
    case "answered":
      return answered(state, event.query, event.names);
    default: {
      const exhausted: never = event;
      return exhausted;
    }
  }
};

export const queryOf = (state: SearchState): string => (state.view.tag === "all" ? "" : state.view.query);
