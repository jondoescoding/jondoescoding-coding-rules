import { fillDays, hasInstalls, parseInsightsReply, type DayCount } from "./install-stats.ts";

type Day = "2026-12-19" | "2026-12-20" | "2026-12-21" | "2025-01-01";

const windowDates = ["2026-12-19", "2026-12-20", "2026-12-21"];

let days: readonly DayCount[] = [];

export const record = (date: Day, count: 1 | 2 | 5) => {
  if (days.length >= 3 || days.some((day) => day.date === date)) return;
  days = [...days, { date, count }];
};

const filled = () => fillDays(days, windowDates);

const sum = (counts: readonly DayCount[]) => {
  let total = 0;
  for (const day of counts) total += day.count;
  return total;
};

const stats = () => ({ installs: sum(days), views: 0, days, agents: [], firstInstall: null, lastInstall: null });

export const everyDayOfTheWindowIsCharted = () => filled().length === windowDates.length && filled().every((day, index) => day.date === windowDates[index]);

export const nothingIsInvented = () => sum(filled()) === sum(days.filter((day) => windowDates.includes(day.date)));

export const olderDaysAreLeftOut = () => filled().every((day) => day.date !== "2025-01-01");

export const quietDaysShowZero = () => filled().every((day) => day.count === (days.find((recorded) => recorded.date === day.date)?.count ?? 0));

export const installsMeansAtLeastOne = () => hasInstalls(stats()) === days.length > 0;

export const aRecordedReplySurvivesParsing = () => {
  const reply = parseInsightsReply({ tag: "recorded", stats: stats() });
  return reply !== undefined && reply.tag === "recorded" && reply.stats.installs === sum(days) && reply.stats.days.length === days.length;
};

export const aBrokenReplyIsRefused = () => parseInsightsReply({ tag: "recorded", stats: { installs: -1, views: 0 } }) === undefined && parseInsightsReply("x") === undefined;
