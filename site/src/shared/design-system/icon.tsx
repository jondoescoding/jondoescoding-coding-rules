import * as stylex from "@stylexjs/stylex";
import { iconPaths, iconViewBox, type IconName } from "./icon-paths.ts";
import { flex, space, stroke } from "./tokens.stylex.ts";

const styles = stylex.create({
  base: {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke.icon,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    flexShrink: flex.rigid,
    width: space.s4,
    height: space.s4,
    pointerEvents: "none",
  },
});

type IconProps = {
  readonly name: IconName;
  readonly style?: stylex.StyleXStyles;
};

export const Icon = ({ name, style }: IconProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox={iconViewBox} aria-hidden="true" {...stylex.props(styles.base, style)}>
    {iconPaths[name].map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);
