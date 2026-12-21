import * as stylex from "@stylexjs/stylex";
import { flex, ratio, space } from "../../shared/design-system/tokens.stylex.ts";
import { glyphPath, glyphViewBox } from "./glyph.ts";

const styles = stylex.create({
  base: { fill: "currentColor", flexShrink: flex.rigid, aspectRatio: ratio.square, shapeRendering: "crispEdges" },
  sm: { width: space.s5, height: space.s5 },
  md: { width: space.s7, height: space.s7 },
  lg: { width: space.s16, height: space.s16 },
  fluid: { width: space.full, height: space.auto },
});

type GlyphProps = {
  readonly name: string;
  readonly size: "sm" | "md" | "lg" | "fluid";
  readonly style?: stylex.StyleXStyles;
};

export const Glyph = ({ name, size, style }: GlyphProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox={glyphViewBox} aria-hidden="true" {...stylex.props(styles.base, styles[size], style)}>
    <path d={glyphPath(name)} />
  </svg>
);
