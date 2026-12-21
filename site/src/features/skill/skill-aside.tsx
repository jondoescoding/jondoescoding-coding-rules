import * as stylex from "@stylexjs/stylex";
import { folderUrl, paths, repository, type Skill } from "#features/catalogue";
import { chipStyle, externalLink, interactive, text } from "#shared/design-system";
import { CommandBox, plainCommand, wrapperCommand } from "#features/install";
import { none } from "./skill.tokens.ts";
import { color, duration, easing, fontSize, lineHeight, media, space, transition } from "../../shared/design-system/tokens.stylex.ts";

const styles = stylex.create({
  aside: { display: "flex", flexDirection: "column", gap: space.s8, minWidth: space.none },
  group: { display: "flex", flexDirection: "column", gap: space.s2, minWidth: space.none },
  chips: { display: "flex", flexWrap: "wrap", gap: space.s2 },
  chip: {
    color: { default: color.textSecondary, ":hover": { default: null, [media.hover]: color.text }, ":active": color.text },
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
  },
  value: { fontSize: fontSize.md, lineHeight: lineHeight.normal, color: color.text, overflowWrap: "anywhere" },
  keywords: { fontSize: fontSize.md, lineHeight: lineHeight.relaxed, color: color.textSecondary },
});

type DetailsProps = {
  readonly skill: Skill;
};

const Source = ({ skill }: DetailsProps) => (
  <div {...stylex.props(styles.group)}>
    <h2 {...stylex.props(text.label)}>Source</h2>
    <a href={folderUrl(skill.folder)} {...externalLink} {...stylex.props(styles.value, interactive.underlined, interactive.focus)}>
      {repository}
    </a>
    {skill.source === null ? null : (
      <a href={skill.source} {...externalLink} {...stylex.props(styles.value, interactive.underlined, interactive.focus)}>
        {skill.author === null ? "Upstream project" : `Upstream, by ${skill.author}`}
      </a>
    )}
    {skill.license === null ? null : <p {...stylex.props(text.small)}>{`Licence ${skill.license}`}</p>}
  </div>
);

export const SkillAside = ({ skill }: DetailsProps) => (
  <aside {...stylex.props(styles.aside)}>
    <div {...stylex.props(styles.group)}>
      <h2 {...stylex.props(text.label)}>Install</h2>
      <CommandBox command={wrapperCommand(skill.name)} label="Copy the install command" tone="raised" />
      <p {...stylex.props(text.label)}>Or with the skills CLI</p>
      <CommandBox command={plainCommand(skill.name)} label="Copy the skills CLI command" tone="quiet" />
    </div>
    <div {...stylex.props(styles.group)}>
      <h2 {...stylex.props(text.label)}>Topics</h2>
      <ul {...stylex.props(styles.chips)}>
        {[skill.category, ...skill.tags.filter((tag) => tag !== skill.category)].map((topic) => (
          <li key={topic}>
            <a href={paths.topic(topic)} {...stylex.props(chipStyle, styles.chip, interactive.focus)}>
              {topic}
            </a>
          </li>
        ))}
      </ul>
    </div>
    {skill.keywords.length === none ? null : (
      <div {...stylex.props(styles.group)}>
        <h2 {...stylex.props(text.label)}>Keywords</h2>
        <p {...stylex.props(styles.keywords)}>{skill.keywords.join(", ")}</p>
      </div>
    )}
    <Source skill={skill} />
  </aside>
);
