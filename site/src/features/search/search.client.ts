import { skillCount } from "#features/catalogue";
import { detailOf, parseAnswer } from "./answer.ts";
import { matchesText, rankMatches, termsOf } from "./rank.ts";
import { rank, searchAssets, searchEvents } from "./search.tokens.ts";
import { initialSearch, transitionSearch, type SearchCommand, type SearchEvent, type SearchState } from "./search-machine.ts";

type Parts = {
  readonly host: HTMLElement;
  readonly input: HTMLInputElement;
  readonly status: HTMLElement;
  readonly rows: readonly HTMLElement[];
};

const partsOf = (root: Document): Parts | undefined => {
  const host = root.querySelector<HTMLElement>("[data-search]");
  const input = host?.querySelector<HTMLInputElement>("[data-search-input]");
  const status = host?.querySelector<HTMLElement>("[data-search-status]");
  if (!host || !input || !status) return undefined;
  return { host, input, status, rows: [...host.querySelectorAll<HTMLElement>("[data-search-row]")] };
};

const statusOf = (state: SearchState, total: number): string => {
  switch (state.view.tag) {
    case "all":
      return skillCount(total);
    case "pending":
      return "Searching";
    case "matched":
      return state.view.names.length === rank.first ? `No skills match ${state.view.query}` : `${String(state.view.names.length)} of ${skillCount(total)}`;
  }
};

const scan = (rows: readonly HTMLElement[], query: string): readonly string[] => {
  const terms = termsOf(query);
  const found = rows.filter((row) => matchesText(row.dataset["searchText"] ?? "", terms)).map((row) => ({ name: row.dataset["searchRow"] ?? "", score: rank.first }));
  return rankMatches(found, query);
};

const render = ({ host, status, rows }: Parts, state: SearchState) => {
  host.dataset["search"] = state.view.tag === "matched" && state.view.names.length === rank.first ? "empty" : state.view.tag;
  status.textContent = statusOf(state, rows.length);
  if (state.view.tag === "pending") return;
  const names = state.view.tag === "matched" ? state.view.names : undefined;
  for (const row of rows) {
    const position = names?.indexOf(row.dataset["searchRow"] ?? "") ?? rank.first;
    row.hidden = position < rank.first;
    row.style.order = String(Math.max(rank.first, position));
  }
};

const loadEngine = (root: Document, onError: () => void) => {
  const script = root.createElement("script");
  script.type = "module";
  script.src = searchAssets.engine;
  script.addEventListener("error", onError);
  root.head.append(script);
};

type Wiring = {
  readonly root: Document;
  readonly parts: Parts;
};

type Send = (event: SearchEvent) => void;

const perform = ({ root, parts }: Wiring, command: SearchCommand, send: Send) => {
  switch (command.tag) {
    case "none":
      return;
    case "load":
      loadEngine(root, () => {
        send({ tag: "engineFailed" });
      });
      return;
    case "loadAndScan":
      perform({ root, parts }, { tag: "load" }, send);
      perform({ root, parts }, { tag: "scan", query: command.query }, send);
      return;
    case "ask":
      root.dispatchEvent(new CustomEvent(searchEvents.ask, { detail: command.query }));
      return;
    case "scan":
      send({ tag: "answered", query: command.query, names: scan(parts.rows, command.query) });
  }
};

const bindEngine = (root: Document, send: Send) => {
  root.addEventListener(searchEvents.ready, () => {
    send({ tag: "engineReady" });
  });

  root.addEventListener(searchEvents.failed, () => {
    send({ tag: "engineFailed" });
  });

  root.addEventListener(searchEvents.answer, (event) => {
    const answer = parseAnswer(detailOf(event));
    if (answer) send({ tag: "answered", ...answer });
  });
};

const bindInput = ({ root, parts }: Wiring, send: Send) => {
  const { input } = parts;

  input.addEventListener("focus", () => {
    send({ tag: "focused" });
  });

  input.addEventListener("input", () => {
    send({ tag: "typed", query: input.value });
  });

  root.addEventListener("keydown", (event) => {
    const typing = event.target instanceof HTMLInputElement;
    if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      input.focus();
    }
    if (event.key === "Escape" && event.target === input) {
      input.value = "";
      send({ tag: "typed", query: "" });
    }
  });
};

export const startSearch = (root: Document) => {
  const parts = partsOf(root);
  if (!parts) return;
  const wiring: Wiring = { root, parts };
  let state = initialSearch;

  const send: Send = (event) => {
    const step = transitionSearch(state, event);
    ({ state } = step);
    render(parts, state);
    perform(wiring, step.command, send);
  };

  bindEngine(root, send);
  bindInput(wiring, send);
  if (parts.input.value !== "") send({ tag: "typed", query: parts.input.value });
};