import * as stylex from "@stylexjs/stylex";
import { dayOf, paths, type Skill } from "#features/catalogue";
import { interactive, text } from "#shared/design-system";
import { Glyph } from "#features/glyph";
import { clamp, color, place, duration, easing, fontFamily, fontSize, fontWeight, grid, lineHeight, media, space, transition } from "../../shared/design-system/tokens.stylex.ts";
import { rowMarker } from "./row-marker.stylex.ts";

const styles = stylex.create({
  list: { display: "flex", flexDirection: "column", borderTopWidth: space.hairline, borderColor: color.hairline },
  item: { borderBottomWidth: space.hairline, borderColor: color.hairline },
  row: {
    display: "grid",
    alignItems: { default: "start", [media.md]: "center" },
    columnGap: space.s4,
    rowGap: space.s1,
    gridTemplateColumns: { default: grid.row, [media.md]: grid.rowWide },
    paddingBlock: space.s4,
    paddingInline: space.s2,
    marginInline: space.outset2,
    borderRadius: space.s2,
    outlineStyle: "none",
    backgroundColor: {
      default: color.transparent,
      ":hover": { default: null, [media.hover]: color.raised },
      ":active": color.raised,
      ":focus-visible": color.raised,
    },
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
  },
  glyph: {
    gridRow: { default: place.firstTwoRows, [media.md]: "auto" },
    color: {
      default: color.textSecondary,
      [stylex.when.ancestor(":hover", rowMarker)]: { default: null, [media.hover]: color.accent },
      [stylex.when.ancestor(":focus-visible", rowMarker)]: color.accent,
    },
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
  },
  name: {
    fontFamily: fontFamily.mono,
    fontSize: fontSize.base,
    lineHeight: lineHeight.snug,
    fontWeight: fontWeight.medium,
    color: color.text,
    overflowWrap: "anywhere",
  },
  summary: {
    gridColumn: { default: place.afterGlyph, [media.md]: "auto" },
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: clamp.two,
    overflow: "hidden",
  },
  category: { display: { default: "none", [media.md]: "block" } },
  date: { gridColumn: { default: place.lastColumn, [media.md]: "auto" }, gridRow: { default: place.firstRow, [media.md]: "auto" }, textAlign: "end", whiteSpace: "nowrap" },
});

const dateOf = (skill: Skill): string => (skill.dates.tag === "recorded" ? dayOf(skill.dates.lastUpdated) : "");

const searchTextOf = (skill: Skill): string =>
  [skill.name, skill.description, skill.category, ...skill.tags, ...skill.keywords].join(" ").toLowerCase();

type SkillListProps = {
  readonly skills: readonly Skill[];
  readonly label: string;
};

export const SkillList = ({ skills, label }: SkillListProps) => (
  <ul aria-label={label} {...stylex.props(styles.list)}>
    {skills.map((skill) => (
      <li key={skill.name} data-search-row={skill.name} data-search-text={searchTextOf(skill)} {...stylex.props(styles.item)}>
        <a href={paths.skill(skill.name)} {...stylex.props(styles.row, interactive.focus, rowMarker)}>
          <Glyph name={skill.name} size="md" style={styles.glyph} />
          <span {...stylex.props(styles.name)}>{skill.name}</span>
          <span {...stylex.props(text.small, styles.summary)}>{skill.summary}</span>
          <span {...stylex.props(text.meta, styles.category)}>{skill.category}</span>
          <span {...stylex.props(text.meta, styles.date)}>{dateOf(skill)}</span>
        </a>
      </li>
    ))}
  </ul>
);
