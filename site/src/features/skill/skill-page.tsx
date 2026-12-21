import * as stylex from "@stylexjs/stylex";
import { paths, type Catalogue, type Skill } from "#features/catalogue";
import { Container, interactive, text } from "#shared/design-system";
import { Glyph } from "#features/glyph";
import { InsightsPanel } from "#features/insights";
import { color, fontFamily, grid, measure, media, place, space } from "../../shared/design-system/tokens.stylex.ts";
import { SkillAside } from "./skill-aside.tsx";
import { RelatedSkills, SkillBody } from "./skill-body.tsx";
import { Tabs } from "./tabs.tsx";

const styles = stylex.create({
  page: { display: "flex", flexDirection: "column", gap: space.s10, paddingBlock: { default: space.s8, [media.lg]: space.s12 } },
  crumbs: { display: "flex", flexWrap: "wrap", gap: space.s2 },
  slash: { color: color.textMuted },
  head: { display: "flex", alignItems: "flex-start", gap: { default: space.s4, [media.md]: space.s6 } },
  glyph: { color: color.accent },
  titles: { display: "flex", flexDirection: "column", gap: space.s3, minWidth: space.none },
  name: { fontFamily: fontFamily.mono, overflowWrap: "anywhere" },
  lead: { maxWidth: measure.prose },
  layout: {
    display: "grid",
    gap: { default: space.s10, [media.lg]: space.s16 },
    gridTemplateColumns: { default: grid.one, [media.lg]: grid.skill },
    alignItems: "start",
  },
  main: { minWidth: space.none, order: { default: place.second, [media.lg]: place.first } },
  aside: { order: { default: place.first, [media.lg]: place.second }, minWidth: space.none },
});

type SkillPageProps = {
  readonly catalogue: Catalogue;
  readonly skill: Skill;
};

const Crumbs = ({ skill }: { readonly skill: Skill }) => (
  <nav aria-label="Breadcrumb" {...stylex.props(text.label, styles.crumbs)}>
    <a href={paths.home} {...stylex.props(interactive.link, interactive.focus)}>
      skills
    </a>
    <span aria-hidden="true" {...stylex.props(styles.slash)}>
      /
    </span>
    <a href={paths.topic(skill.category)} {...stylex.props(interactive.link, interactive.focus)}>
      {skill.category}
    </a>
    <span aria-hidden="true" {...stylex.props(styles.slash)}>
      /
    </span>
    <span>{skill.name}</span>
  </nav>
);

export const SkillPage = ({ catalogue, skill }: SkillPageProps) => (
  <main>
    <Container style={styles.page}>
      <Crumbs skill={skill} />
      <div {...stylex.props(styles.head)}>
        <Glyph name={skill.name} size="lg" style={styles.glyph} />
        <div {...stylex.props(styles.titles)}>
          <h1 {...stylex.props(text.display, styles.name)}>{skill.name}</h1>
          <p {...stylex.props(text.body, styles.lead)}>{skill.summary}</p>
        </div>
      </div>
      <div {...stylex.props(styles.layout)}>
        <div {...stylex.props(styles.main)}>
          <Tabs
            skill={<SkillBody skill={skill} />}
            insights={<InsightsPanel skill={skill} />}
          />
        </div>
        <div {...stylex.props(styles.aside)}>
          <SkillAside skill={skill} />
        </div>
      </div>
      <RelatedSkills catalogue={catalogue} skill={skill} />
    </Container>
  </main>
);

export const skillMeta = (skill: Skill) =>
  ({
    title: `${skill.name}: agent skill from jondoescoding`,
    description: skill.summary,
  }) as const;
