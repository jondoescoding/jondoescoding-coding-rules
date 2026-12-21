import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { clip, space } from "./tokens.stylex.ts";

const styles = stylex.create({
  base: {
    position: "absolute",
    width: space.hairline,
    height: space.hairline,
    padding: space.none,
    margin: space.outsetHairline,
    overflow: "hidden",
    clip: clip.hidden,
    whiteSpace: "nowrap",
    borderWidth: space.none,
  },
});

type VisuallyHiddenProps = {
  readonly children: ReactNode;
};

export const VisuallyHidden = ({ children }: VisuallyHiddenProps) => <span {...stylex.props(styles.base)}>{children}</span>;
