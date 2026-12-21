import * as stylex from "@stylexjs/stylex";
import { color, duration, easing, fontFamily, fontSize, fontWeight, lineHeight, media, radius, shadow, space, tracking, transform, transition } from "./tokens.stylex.ts";

export const text = stylex.create({
  label: { fontFamily: fontFamily.mono, fontSize: fontSize.sm, lineHeight: lineHeight.snug, color: color.textMuted },
  meta: { fontFamily: fontFamily.mono, fontSize: fontSize.sm, lineHeight: lineHeight.snug, color: color.textSecondary, fontVariantNumeric: "tabular-nums" },
  body: { fontSize: fontSize.base, lineHeight: lineHeight.relaxed, color: color.textSecondary },
  small: { fontSize: fontSize.md, lineHeight: lineHeight.normal, color: color.textSecondary },
  title: { fontSize: fontSize.xl2, lineHeight: lineHeight.tight, letterSpacing: tracking.heading, fontWeight: fontWeight.medium, color: color.text },
  display: {
    fontSize: { default: fontSize.xl3, [media.md]: fontSize.xl5 },
    lineHeight: lineHeight.tight,
    letterSpacing: tracking.display,
    fontWeight: fontWeight.medium,
    color: color.text,
    textWrap: "balance",
  },
});

export const interactive = stylex.create({
  focus: {
    outlineStyle: "none",
    borderRadius: radius.sm,
    boxShadow: { default: null, ":focus-visible": shadow.focusRing },
  },
  link: {
    color: {
      default: color.textSecondary,
      ":hover": { default: null, [media.hover]: color.text },
      ":active": color.text,
    },
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
  },
  underlined: {
    color: color.text,
    textDecorationLine: "underline",
    textDecorationColor: {
      default: color.hairlineStrong,
      ":hover": { default: null, [media.hover]: color.accent },
      ":active": color.accent,
    },
    textUnderlineOffset: space.s1,
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
  },
  control: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: space.s2,
    minHeight: space.s11,
    minWidth: space.s11,
    borderRadius: radius.md,
    color: {
      default: color.textSecondary,
      ":hover": { default: null, [media.hover]: color.text },
    },
    backgroundColor: {
      default: color.transparent,
      ":hover": { default: null, [media.hover]: color.surface },
      ":active": color.surfaceHigh,
    },
    transform: { default: null, ":active": transform.press },
    transitionProperty: transition.press,
    transitionDuration: duration.press,
    transitionTimingFunction: easing.out,
    WebkitTouchCallout: "none",
  },
});

export const externalLink = { target: "_blank", rel: "noopener noreferrer" } as const;
