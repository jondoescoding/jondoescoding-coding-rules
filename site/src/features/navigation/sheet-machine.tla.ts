import { followsFinger, initialSheet, isSheetVisible, transitionSheet, type SheetEvent, type SheetState } from "./sheet-machine.ts";

let sheet: SheetState = initialSheet;
let previous: SheetState = initialSheet;
let last: SheetEvent["tag"] | null = null;

const step = (event: SheetEvent) => {
  previous = sheet;
  sheet = transitionSheet(sheet, event);
  last = event.tag;
};

export const toggle = () => {
  step({ tag: "toggle" });
};

export const dismiss = () => {
  step({ tag: "dismiss" });
};

export const navigate = () => {
  step({ tag: "navigate" });
};

export const grab = () => {
  step({ tag: "grab" });
};

export const release = (intent: "dismiss" | "settle") => {
  step({ tag: "release", intent });
};

export const dismissingCloses = () => (last !== "dismiss" && last !== "navigate") || !isSheetVisible(sheet);

export const dragStartsOnlyFromOpen = () => !followsFinger(sheet) || previous.tag === "open" || previous.tag === "dragging";

export const closedSheetCannotBeGrabbed = () => last !== "grab" || previous.tag !== "closed" || sheet.tag === "closed";

export const releaseEndsTheDrag = () => last !== "release" || !followsFinger(sheet);

export const releaseNeverOpensAClosedSheet = () => last !== "release" || previous.tag !== "closed" || sheet.tag === "closed";

export const toggleFlipsVisibility = () => last !== "toggle" || isSheetVisible(sheet) !== (previous.tag !== "closed");
