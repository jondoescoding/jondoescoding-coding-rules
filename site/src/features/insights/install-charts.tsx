import * as stylex from "@stylexjs/stylex";
import { dayOf } from "#features/catalogue";
import { interactive, text } from "#shared/design-system";
import { AreaChart, BarChart, topPoints, type Point } from "#features/dither-charts";
import { empty, recentDays, type InstallStats } from "#features/install-stats";
import { color, fontFamily, fontSize, grid, lineHeight, measure, media, space } from "../../shared/design-system/tokens.stylex.ts";

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", gap: space.s8, minWidth: space.none },
  facts: { display: "grid", gap: space.s4, gridTemplateColumns: { default: grid.two, [media.md]: grid.three } },
  fact: { display: "flex", flexDirection: "column", gap: space.s1 },
  value: { fontFamily: fontFamily.mono, fontSize: fontSize.xl, lineHeight: lineHeight.snug, color: color.text, fontVariantNumeric: "tabular-nums" },
  section: { display: "flex", flexDirection: "column", gap: space.s3, minWidth: space.none },
  note: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-start",
    justifyContent: "space-between",
    columnGap: space.s4,
    rowGap: space.s2,
    minHeight: { default: measure.note, [media.md]: measure.noteWide },
  },
  message: { maxWidth: measure.lead },
  retry: { paddingInline: space.s4, borderWidth: space.hairline, borderColor: color.hairlineStrong, color: color.text },
  heading: { fontSize: fontSize.lg, lineHeight: lineHeight.snug, color: color.text },
});

type FactProps = {
  readonly label: string;
  readonly value: string;
};

const Fact = ({ label, value }: FactProps) => (
  <div {...stylex.props(styles.fact)}>
    <dt {...stylex.props(text.label)}>{label}</dt>
    <dd {...stylex.props(styles.value)}>{value}</dd>
  </div>
);

const count = new Intl.NumberFormat("en", { notation: "compact" });

const dayPoints = (stats: InstallStats, today: Date): readonly Point[] => recentDays(stats.days, today).map((day) => ({ label: day.date, value: day.count }));

const agentPoints = (stats: InstallStats): readonly Point[] =>
  topPoints(
    stats.agents.map((agent) => ({ label: agent.agent, value: agent.count })),
    "other",
  );

const areaLabel = (stats: InstallStats) =>
  stats.installs === empty ? "Installs per day over the last 30 days: none recorded" : `Installs per day over the last 30 days. ${String(stats.installs)} installs in total`;

const barLabel = (points: readonly Point[]) =>
  points.length === empty ? "Installs by agent: none recorded" : `Installs by agent: ${points.map((point) => `${point.label} ${String(point.value)}`).join(", ")}`;

export type InstallNote = {
  readonly message: string;
  readonly handleRetry: (() => void) | null;
};

type InstallChartsProps = {
  readonly stats: InstallStats;
  readonly today: Date;
  readonly note: InstallNote;
};

const Note = ({ note }: { readonly note: InstallNote }) => (
  <div role="status" {...stylex.props(styles.note)}>
    <p {...stylex.props(text.small, styles.message)}>{note.message}</p>
    {note.handleRetry === null ? null : (
      <button type="button" onClick={note.handleRetry} {...stylex.props(interactive.control, interactive.focus, styles.retry)}>
        Try again
      </button>
    )}
  </div>
);

export const InstallCharts = ({ stats, today, note }: InstallChartsProps) => {
  const agents = agentPoints(stats);
  return (
    <div {...stylex.props(styles.root)}>
      <dl {...stylex.props(styles.facts)}>
        <Fact label="Installs" value={count.format(stats.installs)} />
        <Fact label="Page views" value={count.format(stats.views)} />
        <Fact label="Last install" value={stats.lastInstall === null ? "None yet" : dayOf(stats.lastInstall)} />
      </dl>
      <Note note={note} />
      <section {...stylex.props(styles.section)}>
        <h3 {...stylex.props(styles.heading)}>Installs over time</h3>
        <AreaChart points={dayPoints(stats, today)} label={areaLabel(stats)} />
      </section>
      <section {...stylex.props(styles.section)}>
        <h3 {...stylex.props(styles.heading)}>Installs by agent</h3>
        <BarChart points={agents} label={barLabel(agents)} />
      </section>
    </div>
  );
};
