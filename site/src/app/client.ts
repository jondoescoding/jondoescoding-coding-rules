import { recordView, startInsightsLoader } from "#insights";
import { startCopyButtons } from "#install";
import { startSheet } from "#navigation";
import { startSearch } from "#search";
import { startTabs } from "#skill";

startSheet(document);
startCopyButtons(document);
startSearch(document);
startInsightsLoader(document);
startTabs(document);
recordView(document);
