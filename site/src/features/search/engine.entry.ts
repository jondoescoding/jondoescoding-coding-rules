import MiniSearch from "minisearch";
import { rankMatches } from "./rank.ts";
import { searchAssets, searchEvents } from "./search.tokens.ts";
import { searchBoost, searchFields, searchFuzziness, type SearchDocument } from "./search-options.tokens.ts";

const announce = (name: string, detail?: unknown) => {
  document.dispatchEvent(new CustomEvent(name, { detail }));
};

const start = async () => {
  const response = await fetch(searchAssets.index);
  if (!response.ok) throw new TypeError("The search index did not load");
  const index = MiniSearch.loadJSON<SearchDocument>(await response.text(), { fields: [...searchFields] });

  document.addEventListener(searchEvents.ask, (event) => {
    const query: unknown = event instanceof CustomEvent ? event.detail : undefined;
    if (typeof query !== "string") return;
    const found = index.search(query, { prefix: true, fuzzy: searchFuzziness, boost: searchBoost }).map((result) => ({ name: String(result.id), score: result.score }));
    announce(searchEvents.answer, { query, names: rankMatches(found, query) });
  });

  announce(searchEvents.ready);
};

try {
  await start();
} catch {
  announce(searchEvents.failed);
}
