import * as stylex from "@stylexjs/stylex";
import { skillCount, type Catalogue } from "#features/catalogue";
import { Container, text } from "#shared/design-system";
import { Glyph } from "#features/glyph";
import { anySkill, CommandBox, wrapperCommand } from "#features/install";
import { color, grid, measure, media, radius, space } from "../../shared/design-system/tokens.stylex.ts";

const styles = stylex.create({
  hero: { paddingBlock: { default: space.s12, [media.lg]: space.s20 } },
  split: {
    display: "grid",
    alignItems: "center",
    gap: { default: space.s10, [media.lg]: space.s16 },
    gridTemplateColumns: { default: grid.one, [media.lg]: grid.hero },
  },
  copy: { display: "flex", flexDirection: "column", gap: space.s5 },
  lead: { maxWidth: measure.lead },
  install: { display: "flex", flexDirection: "column", gap: space.s2, maxWidth: measure.command, marginTop: space.s3 },
  sheet: {
    display: "grid",
    gridTemplateColumns: grid.glyphSheet,
    gap: { default: space.s4, [media.md]: space.s6 },
    padding: { default: space.s5, [media.md]: space.s8 },
    width: space.full,
    maxWidth: measure.glyphSheet,
    justifySelf: { default: "start", [media.lg]: "end" },
    borderRadius: radius.xl,
    borderWidth: space.hairline,
    borderColor: color.hairline,
    backgroundColor: color.raised,
    color: color.accent,
  },
});

type HeroProps = {
  readonly catalogue: Catalogue;
};

export const Hero = ({ catalogue }: HeroProps) => (
  <section {...stylex.props(styles.hero)}>
    <Container style={styles.split}>
      <div {...stylex.props(styles.copy)}>
        <h1 {...stylex.props(text.display)}>The agent skills Jon installs on every project</h1>
        <p {...stylex.props(text.body, styles.lead)}>
          {`${skillCount(catalogue.skills.length)} for motion, UI audits, design, architecture and verification. They load in Claude Code, OpenCode, Codex, Cursor and any agent the skills CLI supports.`}
        </p>
        <div {...stylex.props(styles.install)}>
          <p {...stylex.props(text.label)}>Install one</p>
          <CommandBox command={wrapperCommand(anySkill)} label="Copy the install command" tone="raised" />
        </div>
      </div>
      <div aria-hidden="true" {...stylex.props(styles.sheet)}>
        {catalogue.skills.map((skill) => (
          <Glyph key={skill.name} name={skill.name} size="fluid" />
        ))}
      </div>
    </Container>
  </section>
);
