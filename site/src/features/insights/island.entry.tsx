import { createRoot } from "react-dom/client";
import { InsightsIsland } from "./insights-island.tsx";
import { insightsEvents } from "./insights.tokens.ts";

const host = document.querySelector<HTMLElement>("[data-island]");
const mount = host?.querySelector<HTMLElement>("[data-island-root]");
const skill = host?.dataset["skill"];

if (mount && skill !== undefined) {
  if (!mount.hasChildNodes()) createRoot(mount).render(<InsightsIsland skill={skill} today={new Date()} />);
  document.dispatchEvent(new CustomEvent(insightsEvents.mounted));
}
