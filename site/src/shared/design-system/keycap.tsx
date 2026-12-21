import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { color, fontFamily, fontSize, lineHeight, radius, space } from "./tokens.stylex.ts";

const styles = stylex.create({
  keycap: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: space.s6,
    height: space.s6,
    paddingInline: space.s1,
    borderRadius: radius.xs,
    borderWidth: space.hairline,
    borderColor: color.hairlineStrong,
    backgroundColor: color.raised,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.none,
    color: color.textSecondary,
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: space.s7,
    paddingInline: space.s2,
    borderRadius: radius.sm,
    borderWidth: space.hairline,
    borderColor: color.hairline,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.snug,
    color: color.textSecondary,
    paddingBlock: space.s1,
    maxWidth: space.full,
    overflowWrap: "anywhere",
  },
});

type Props = {
  readonly children: ReactNode;
};

export const Keycap = ({ children }: Props) => (
  <kbd aria-hidden="true" {...stylex.props(styles.keycap)}>
    {children}
  </kbd>
);

export const chipStyle = styles.chip;
