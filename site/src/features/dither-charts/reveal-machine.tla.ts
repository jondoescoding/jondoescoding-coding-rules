import { animates, initialReveal, transitionReveal, type RevealEvent, type RevealState } from "./reveal-machine.ts";

let current: RevealState = initialReveal;
let previous: RevealState = initialReveal;
let last: RevealEvent["tag"] | null = null;

export const send = (event: RevealEvent) => {
  previous = current;
  current = transitionReveal(current, event);
  last = event.tag;
};

export const settledIsFinal = () => previous.tag !== "settled" || current.tag === "settled";

export const skipAlwaysSettles = () => last !== "skip" || current.tag === "settled";

export const finishNeedsAReveal = () => last !== "finish" || previous.tag === "revealing" || current.tag === previous.tag;

export const framesOnlyWhileRevealing = () => !animates(current) || current.tag === "revealing";

export const neverWaitsAgain = () => previous.tag === "waiting" || current.tag !== "waiting";
