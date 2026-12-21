import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { measure, media, space } from "./tokens.stylex.ts";

const styles = stylex.create({
  base: {
    width: space.full,
    maxWidth: measure.page,
    marginInline: space.auto,
    paddingInlineStart: { default: space.gutter, [media.md]: space.gutterWide },
    paddingInlineEnd: { default: space.gutterEnd, [media.md]: space.gutterWideEnd },
  },
});

type ContainerProps = {
  readonly style?: stylex.StyleXStyles;
  readonly children: ReactNode;
};

export const Container = ({ style, children }: ContainerProps) => <div {...stylex.props(styles.base, style)}>{children}</div>;
