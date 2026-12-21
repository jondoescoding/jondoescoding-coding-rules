import { sheetGesture } from "./sheet.tokens.ts";
import { followsFinger, initialSheet, isSheetVisible, transitionSheet, type SheetEvent, type SheetState } from "./sheet-machine.ts";

type Sample = {
  readonly y: number;
  readonly time: number;
};

type Track = {
  readonly origin: Sample;
  readonly earlier: Sample;
  readonly latest: Sample;
};

type Parts = {
  readonly host: HTMLElement;
  readonly toggle: HTMLElement;
  readonly panel: HTMLElement;
  readonly scrim: HTMLElement;
  readonly handle: HTMLElement;
};

type Sheet = {
  readonly parts: Parts;
  readonly current: () => SheetState;
  readonly send: (event: SheetEvent) => void;
};

const partsOf = (root: Document): Parts | undefined => {
  const host = root.querySelector<HTMLElement>("[data-sheet]");
  const toggle = host?.querySelector<HTMLElement>("[data-sheet-toggle]");
  const panel = host?.querySelector<HTMLElement>("[data-sheet-panel]");
  const scrim = host?.querySelector<HTMLElement>("[data-sheet-scrim]");
  const handle = host?.querySelector<HTMLElement>("[data-sheet-handle]");
  return host && toggle && panel && scrim && handle ? { host, toggle, panel, scrim, handle } : undefined;
};

const sampleOf = (event: PointerEvent): Sample => ({ y: event.clientY, time: event.timeStamp });

const trackFrom = (sample: Sample): Track => ({ origin: sample, earlier: sample, latest: sample });

const advance = (track: Track, sample: Sample): Track => ({
  origin: track.origin,
  earlier: sample.time - track.latest.time > sheetGesture.sampleWindow ? track.latest : track.earlier,
  latest: sample,
});

const resisted = (distance: number) => (distance >= sheetGesture.rest ? distance : distance * sheetGesture.rubberBand);

const speedBetween = (from: Sample, to: Sample) => (to.time === from.time ? sheetGesture.rest : (to.y - from.y) / (to.time - from.time));

const follow = ({ panel, scrim }: Parts, track: Track) => {
  const offset = resisted(track.latest.y - track.origin.y);
  const progress = Math.min(sheetGesture.full, Math.max(sheetGesture.rest, offset / panel.offsetHeight));
  panel.style.transform = `translate3d(0, ${String(offset)}px, 0)`;
  scrim.style.opacity = String(sheetGesture.full - progress);
};

const intentOf = (panel: HTMLElement, track: Track): "dismiss" | "settle" => {
  const travelled = (track.latest.y - track.origin.y) / panel.offsetHeight;
  const flung = speedBetween(track.earlier, track.latest) > sheetGesture.dismissVelocity;
  return travelled > sheetGesture.dismissDistance || flung ? "dismiss" : "settle";
};

const show = ({ host, toggle, panel, scrim }: Parts, state: SheetState) => {
  host.dataset["sheet"] = state.tag;
  toggle.setAttribute("aria-expanded", String(isSheetVisible(state)));
  panel.inert = !isSheetVisible(state);
  if (followsFinger(state)) return;
  panel.style.removeProperty("transform");
  scrim.style.removeProperty("opacity");
};

const moveFocus = ({ toggle, panel }: Parts, wasVisible: boolean, isVisible: boolean) => {
  if (!wasVisible && isVisible) panel.focus({ preventScroll: true });
  if (wasVisible && !isVisible) toggle.focus({ preventScroll: true });
};

const bindDrag = ({ parts, current, send }: Sheet) => {
  const { handle, panel } = parts;
  let track = trackFrom({ y: sheetGesture.rest, time: sheetGesture.rest });

  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== sheetGesture.primaryButton) return;
    handle.setPointerCapture(event.pointerId);
    track = trackFrom(sampleOf(event));
    send({ tag: "grab" });
  });

  handle.addEventListener("pointermove", (event) => {
    if (!followsFinger(current())) return;
    track = advance(track, sampleOf(event));
    follow(parts, track);
  });

  const release = (event: PointerEvent) => {
    if (!followsFinger(current())) return;
    track = advance(track, sampleOf(event));
    send({ tag: "release", intent: intentOf(panel, track) });
  };

  handle.addEventListener("pointerup", release);
  handle.addEventListener("pointercancel", release);
};

const bindControls = (root: Document, { parts, current, send }: Sheet) => {
  parts.toggle.addEventListener("click", () => {
    send({ tag: "toggle" });
  });

  parts.scrim.addEventListener("click", () => {
    send({ tag: "dismiss" });
  });

  parts.panel.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) send({ tag: "navigate" });
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isSheetVisible(current())) send({ tag: "dismiss" });
  });
};

export const startSheet = (root: Document) => {
  const parts = partsOf(root);
  if (!parts) return;
  let state = initialSheet;

  const send = (event: SheetEvent) => {
    const wasVisible = isSheetVisible(state);
    state = transitionSheet(state, event);
    show(parts, state);
    if (event.tag !== "navigate") moveFocus(parts, wasVisible, isSheetVisible(state));
  };

  const sheet: Sheet = { parts, current: () => state, send };
  bindControls(root, sheet);
  bindDrag(sheet);
};
