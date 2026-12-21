import { countsFrom, verdictOf, type Verdict } from "./rate-limit.ts";

const windows = [
  { name: "minute", seconds: 60, cap: 2 },
  { name: "day", seconds: 86_400, cap: 4 },
];

let minuteHits = 0;
let dayHits = 0;
let countedThisMinute = 0;
let countedToday = 0;
let last: Verdict = { tag: "admitted" };

export const request = () => {
  if (minuteHits >= 4 || dayHits >= 7) return;
  minuteHits += 1;
  dayHits += 1;
  last = verdictOf(countsFrom([minuteHits, 1, dayHits, 1]), windows);
  if (last.tag !== "admitted") return;
  countedThisMinute += 1;
  countedToday += 1;
};

export const nextMinute = () => {
  if (minuteHits === 0) return;
  minuteHits = 0;
  countedThisMinute = 0;
  last = { tag: "admitted" };
};

export const nextDay = () => {
  if (dayHits === 0) return;
  minuteHits = 0;
  dayHits = 0;
  countedThisMinute = 0;
  countedToday = 0;
  last = { tag: "admitted" };
};

export const neverCountsPastTheMinuteCap = () => countedThisMinute <= 2;

export const neverCountsPastTheDayCap = () => countedToday <= 4;

export const admitsEverythingUnderBothCaps = () => last.tag === "admitted" || minuteHits > 2 || dayHits > 4;

export const aRefusalNamesItsWindow = () => last.tag !== "limited" || last.window === "minute" || last.window === "day";

export const theMinuteWindowIsCheckedFirst = () => last.tag !== "limited" || minuteHits <= 2 || last.window === "minute";

export const aMissingCountAdmits = () => verdictOf(countsFrom([]), windows).tag === "admitted";
