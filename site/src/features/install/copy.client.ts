import { copyOutcomeDuration } from "./copy.tokens.ts";
import { copyMessages, initialCopy, startsWrite, transitionCopy, type CopyEvent } from "./copy-machine.ts";

const copy = async (command: string): Promise<CopyEvent> => {
  try {
    await navigator.clipboard.writeText(command);
    return { tag: "written" };
  } catch {
    return { tag: "denied" };
  }
};

const startOne = (host: HTMLElement) => {
  const button = host.querySelector<HTMLElement>("[data-copy-button]");
  const status = host.querySelector<HTMLElement>("[data-copy-status]");
  const command = host.dataset["copyText"];
  if (!button || !status || command === undefined) return;

  let state = initialCopy;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const send = (event: CopyEvent) => {
    const before = state;
    state = transitionCopy(state, event);
    host.dataset["copy"] = state.tag;
    status.textContent = copyMessages[state.tag];
    if (!startsWrite(before, state)) return;
    if (timer !== null) clearTimeout(timer);
    void (async () => {
      send(await copy(command));
      timer = setTimeout(() => {
        send({ tag: "expire" });
      }, copyOutcomeDuration);
    })();
  };

  button.addEventListener("click", () => {
    send({ tag: "press" });
  });
};

export const startCopyButtons = (root: Document) => {
  for (const host of root.querySelectorAll<HTMLElement>("[data-copy]")) startOne(host);
};
