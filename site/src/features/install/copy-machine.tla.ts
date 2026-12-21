import { initialCopy, showsOutcome, startsWrite, transitionCopy, type CopyEvent, type CopyState } from "./copy-machine.ts";

let copy: CopyState = initialCopy;
let previous: CopyState = initialCopy;
let last: CopyEvent["tag"] | null = null;

export const send = (event: CopyEvent) => {
  previous = copy;
  copy = transitionCopy(copy, event);
  last = event.tag;
};

export const outcomeOnlyAfterAWrite = () => !showsOutcome(copy) || showsOutcome(previous) || previous.tag === "copying";

export const pressWhileCopyingStartsNoSecondWrite = () => previous.tag !== "copying" || !startsWrite(previous, copy);

export const pressAlwaysEndsCopying = () => last !== "press" || copy.tag === "copying";

export const expireClearsTheOutcome = () => last !== "expire" || !showsOutcome(copy);

export const expireNeverCancelsAWrite = () => last !== "expire" || previous.tag !== "copying" || copy.tag === "copying";

export const lateResultIsIgnored = () => (last !== "written" && last !== "denied") || previous.tag === "copying" || copy.tag === previous.tag;
