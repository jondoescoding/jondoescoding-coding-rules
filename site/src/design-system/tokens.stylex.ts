import * as stylex from "@stylexjs/stylex";

export const media = stylex.defineConsts({
  sm: "@media (min-width: 640px)",
  md: "@media (min-width: 768px)",
  lg: "@media (min-width: 1024px)",
  hover: "@media (hover: hover) and (pointer: fine)",
  reducedMotion: "@media (prefers-reduced-motion: reduce)",
});

export const space = stylex.defineConsts({
  none: "0",
  hairline: "1px",
  s05: "0.125rem",
  s1: "0.25rem",
  s2: "0.5rem",
  s3: "0.75rem",
  s4: "1rem",
  s5: "1.25rem",
  s6: "1.5rem",
  s7: "1.75rem",
  s8: "2rem",
  s9: "2.25rem",
  s10: "2.5rem",
  s11: "2.75rem",
  s12: "3rem",
  s14: "3.5rem",
  s16: "4rem",
  s20: "5rem",
  s24: "6rem",
  s30: "7.5rem",
  outsetHairline: "-1px",
  outset2: "-0.5rem",
  outset3: "-0.75rem",
  full: "100%",
  tab: "2",
  auto: "auto",
  half: "50%",
  safeTop: "env(safe-area-inset-top, 0px)",
  safeBottom: "env(safe-area-inset-bottom, 0px)",
  sheetBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))",
  gutter: "max(1rem, env(safe-area-inset-left, 0px))",
  gutterEnd: "max(1rem, env(safe-area-inset-right, 0px))",
  gutterWide: "max(2rem, env(safe-area-inset-left, 0px))",
  gutterWideEnd: "max(2rem, env(safe-area-inset-right, 0px))",
});

export const measure = stylex.defineConsts({
  page: "68rem",
  prose: "44rem",
  lead: "34rem",
  aside: "17rem",
  content: "max-content",
  minContent: "min-content",
  none: "0",
  sheet: "85dvh",
  chart: "13rem",
  island: "52rem",
  islandWide: "46.75rem",
  note: "4rem",
  noteWide: "2.75rem",
  graph: "28rem",
  glyphSheet: "25rem",
  command: "30rem",
  screen: "100svh",
});

export const fontFamily = stylex.defineConsts({
  sans: '"Geist Variable", "Geist Fallback", ui-sans-serif, system-ui, sans-serif',
  mono: '"Geist Mono Variable", "Geist Mono Fallback", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
});

export const fontSize = stylex.defineConsts({
  xs: "0.75rem",
  sm: "0.8125rem",
  md: "0.875rem",
  base: "1rem",
  lg: "1.125rem",
  xl: "1.25rem",
  xl2: "1.5rem",
  xl3: "2rem",
  xl4: "2.5rem",
  xl5: "3.25rem",
});

export const lineHeight = stylex.defineConsts({
  none: "1",
  tight: "1.15",
  snug: "1.35",
  normal: "1.5",
  relaxed: "1.65",
});

export const fontWeight = stylex.defineConsts({
  regular: "400",
  medium: "500",
  semibold: "600",
});

export const tracking = stylex.defineConsts({
  display: "-0.03em",
  heading: "-0.015em",
  none: "0",
});

export const color = stylex.defineConsts({
  ground: "#141415",
  raised: "#19191b",
  surface: "#232325",
  surfaceHigh: "#2c2c2f",
  text: "#ededee",
  textSecondary: "#a6a6ab",
  textMuted: "#8d8d93",
  hairline: "rgb(237 237 238 / 0.09)",
  hairlineStrong: "rgb(237 237 238 / 0.16)",
  accent: "#ffff00",
  accentInk: "#141415",
  accentQuiet: "rgb(255 255 0 / 0.14)",
  scrim: "rgb(10 10 11 / 0.62)",
  transparent: "transparent",
  current: "currentColor",
});

export const radius = stylex.defineConsts({
  none: "0",
  xs: "0.25rem",
  sm: "0.375rem",
  md: "0.5rem",
  lg: "0.75rem",
  xl: "1rem",
  sheet: "1.25rem 1.25rem 0 0",
  full: "9999px",
});

export const shadow = stylex.defineConsts({
  focusRing: "0 0 0 2px #141415, 0 0 0 4px #ffff00",
  none: "none",
});

export const opacity = stylex.defineConsts({
  hidden: "0",
  quiet: "0.55",
  visible: "1",
});

export const layer = stylex.defineConsts({
  base: "0",
  raised: "1",
  header: "20",
  scrim: "30",
  sheet: "40",
});

export const grid = stylex.defineConsts({
  one: "minmax(0, 1fr)",
  two: "repeat(2, minmax(0, 1fr))",
  three: "repeat(3, minmax(0, 1fr))",
  hero: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
  skill: "minmax(0, 1fr) 17rem",
  row: "2.5rem minmax(0, 1fr) auto",
  rowWide: "2.5rem minmax(0, 14rem) minmax(0, 1fr) 9rem 7rem",
  stats: "repeat(auto-fit, minmax(9rem, 1fr))",
  glyphSheet: "repeat(5, minmax(0, 1fr))",
  footer: "minmax(0, 1.4fr) repeat(3, minmax(0, 1fr))",
});

export const flex = stylex.defineConsts({
  fill: "1 1 0%",
  rigid: "0",
  grow: "1",
});

export const stroke = stylex.defineConsts({
  icon: "1.5",
  edge: "1",
  halo: "4",
});

export const duration = stylex.defineConsts({
  instant: "0s",
  press: "0.12s",
  feedback: "0.16s",
  enter: "0.22s",
  sheet: "0.5s",
});

export const easing = stylex.defineConsts({
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  sheet: "cubic-bezier(0.32, 0.72, 0, 1)",
});

export const transition = stylex.defineConsts({
  colors: "color, background-color, border-color",
  press: "color, background-color, border-color, transform",
  transform: "transform",
  opacity: "opacity",
  fade: "opacity, visibility",
  sheet: "transform, visibility",
});

export const transform = stylex.defineConsts({
  none: "none",
  press: "scale(0.97)",
  offscreenDown: "translate3d(0, 100%, 0)",
  rest: "translate3d(0, 0, 0)",
});

export const clip = stylex.defineConsts({
  hidden: "rect(0, 0, 0, 0)",
});

export const clamp = stylex.defineConsts({
  one: "1",
  two: "2",
});

export const scroll = stylex.defineConsts({
  anchorOffset: "5rem",
});

export const ratio = stylex.defineConsts({
  square: "1 / 1",
});

export const place = stylex.defineConsts({
  first: "1",
  second: "2",
  firstRow: "1",
  firstTwoRows: "1 / span 2",
  afterGlyph: "2 / -1",
  lastColumn: "3",
  wide: "1 / -1",
});

export const gradient = stylex.defineConsts({
  gridLines: "linear-gradient(to bottom, rgb(237 237 238 / 0.07) 1px, transparent 1px)",
  gridStep: "100% 25%",
});
