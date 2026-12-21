import * as stylex from "@stylexjs/stylex";
import { dayOf, type Skill } from "#features/catalogue";
import { interactive, text } from "#shared/design-system";
import { RelatedGraph } from "#features/related-graph";
import { color, fontFamily, fontSize, grid, lineHeight, measure, media, radius, space } from "../../shared/design-system/tokens.stylex.ts";
import { islandMarker } from "./island-marker.stylex.ts";

const styles = stylex.create({
  panel: { display: "flex", flexDirection: "column", gap: space.s10 },
  section: { display: "flex", flexDirection: "column", gap: space.s4 },
  facts: { display: "grid", gap: space.s4, gridTemplateColumns: grid.stats },
  fact: { display: "flex", flexDirection: "column", gap: space.s1 },
  value: { fontFamily: fontFamily.mono, fontSize: fontSize.xl, lineHeight: lineHeight.snug, color: color.text, fontVariantNumeric: "tabular-nums" },
  island: { minHeight: { default: measure.island, [media.md]: measure.islandWide } },
  failure: {
    display: { default: "none", [stylex.when.ancestor('[data-island="failed"]', islandMarker)]: "flex" },
    flexDirection: "column",
    alignItems: "flex-start",
    gap: space.s3,
    padding: space.s5,
    borderRadius: radius.lg,
    borderWidth: space.hairline,
    borderColor: color.hairline,
  },
  retry: { paddingInline: space.s4, borderWidth: space.hairline, borderColor: color.hairlineStrong, color: color.text },
  caption: { maxWidth: measure.lead },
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

type InsightsPanelProps = {
  readonly skill: Skill;
};

export const InsightsPanel = ({ skill }: InsightsPanelProps) => (
  <div {...stylex.props(styles.panel)}>
    <dl {...stylex.props(styles.facts)}>
      <Fact label="First seen" value={skill.dates.tag === "recorded" ? dayOf(skill.dates.firstSeen) : "Not recorded"} />
      <Fact label="Last updated" value={skill.dates.tag === "recorded" ? dayOf(skill.dates.lastUpdated) : "Not recorded"} />
    </dl>
    <section data-island="idle" data-skill={skill.name} aria-label="Installs" {...stylex.props(styles.section, styles.island, islandMarker)}>
      <div data-island-root="" />
      <div {...stylex.props(styles.failure)}>
        <p {...stylex.props(text.body)}>The install charts did not load.</p>
        <button type="button" data-island-retry="" {...stylex.props(interactive.control, interactive.focus, styles.retry)}>
          Try again
        </button>
      </div>
    </section>
    <section {...stylex.props(styles.section)}>
      <h2 {...stylex.props(text.title)}>Related-skill graph</h2>
      <p {...stylex.props(text.small, styles.caption)}>
        Closer means more alike. Distances come from sentence embeddings of each SKILL.md, computed when the site is built.
      </p>
      <RelatedGraph graph={skill.graph} label={`Skills related to ${skill.name}: ${skill.related.map((related) => related.name).join(", ")}`} />
    </section>
  </div>
);
