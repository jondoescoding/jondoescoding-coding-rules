import { recordView, startInsightsLoader } from "#features/insights";
import { startCopyButtons } from "#features/install";
import { startSheet } from "#features/navigation";
import { startSearch } from "#features/search";
import { startTabs } from "#features/skill";

startSheet(document);
startCopyButtons(document);
startSearch(document);
startInsightsLoader(document);
startTabs(document);
recordView(document);
