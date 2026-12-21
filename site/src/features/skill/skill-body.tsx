import * as stylex from "@stylexjs/stylex";
import { skillsOf, sourceUrl, type Catalogue, type Skill } from "#features/catalogue";
import { text } from "#shared/design-system";
import { Markdown, parseMarkdown } from "#features/markdown";
import { SkillList } from "#features/skill-list";
import { space } from "../../shared/design-system/tokens.stylex.ts";
import { none } from "./skill.tokens.ts";

const styles = stylex.create({
  related: { display: "flex", flexDirection: "column", gap: space.s4 },
});

type SkillBodyProps = {
  readonly skill: Skill;
};

export const SkillBody = ({ skill }: SkillBodyProps) =>
  skill.markdown.trim() === "" ? (
    <p {...stylex.props(text.body)}>This SKILL.md has no instructions beyond its description.</p>
  ) : (
    <Markdown blocks={parseMarkdown(skill.markdown)} resolve={(href) => sourceUrl(skill.folder, href)} />
  );

type RelatedSkillsProps = SkillBodyProps & {
  readonly catalogue: Catalogue;
};

export const RelatedSkills = ({ catalogue, skill }: RelatedSkillsProps) =>
  skill.related.length === none ? null : (
    <section {...stylex.props(styles.related)}>
      <h2 {...stylex.props(text.title)}>Related skills</h2>
      <SkillList skills={skillsOf(catalogue, skill.related.map((related) => related.name))} label={`Skills related to ${skill.name}`} />
    </section>
  );
