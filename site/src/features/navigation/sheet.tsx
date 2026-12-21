import * as stylex from "@stylexjs/stylex";
import { externalLink, Icon, interactive, tabIndex } from "#shared/design-system";
import { color, duration, easing, flex, fontSize, layer, lineHeight, measure, media, opacity, radius, space, transform, transition } from "../../shared/design-system/tokens.stylex.ts";
import { headerLinks } from "./links.ts";
import { sheetMarker } from "./sheet-marker.stylex.ts";

const styles = stylex.create({
  scrim: {
    display: { default: "block", [media.lg]: "none" },
    position: "fixed",
    inset: space.none,
    zIndex: layer.scrim,
    backgroundColor: color.scrim,
    touchAction: "none",
    pointerEvents: {
      default: "none",
      [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: "auto",
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: "auto",
    },
    opacity: {
      default: opacity.hidden,
      [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: opacity.visible,
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: opacity.visible,
    },
    visibility: {
      default: "hidden",
      [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: "visible",
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: "visible",
    },
    transitionProperty: transition.fade,
    transitionTimingFunction: easing.sheet,
    transitionDuration: {
      default: duration.sheet,
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: duration.instant,
      [media.reducedMotion]: duration.instant,
    },
  },
  panel: {
    display: { default: "flex", [media.lg]: "none" },
    flexDirection: "column",
    position: "fixed",
    insetInline: space.none,
    bottom: space.none,
    zIndex: layer.sheet,
    maxHeight: measure.sheet,
    backgroundColor: color.raised,
    borderRadius: radius.sheet,
    borderTopWidth: space.hairline,
    borderColor: color.hairlineStrong,
    paddingBottom: space.sheetBottom,
    outlineStyle: "none",
    transform: {
      default: transform.offscreenDown,
      [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: transform.rest,
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: transform.rest,
    },
    visibility: {
      default: "hidden",
      [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: "visible",
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: "visible",
    },
    transitionProperty: transition.sheet,
    transitionTimingFunction: easing.sheet,
    transitionDuration: {
      default: duration.sheet,
      [stylex.when.ancestor('[data-sheet="dragging"]', sheetMarker)]: duration.instant,
      [media.reducedMotion]: duration.instant,
    },
  },
  handle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: space.s11,
    touchAction: "none",
    cursor: "grab",
    userSelect: "none",
    WebkitUserSelect: "none",
  },
  grip: { width: space.s10, height: space.s1, borderRadius: radius.full, backgroundColor: color.hairlineStrong },
  list: {
    display: "flex",
    flexDirection: "column",
    paddingInline: space.s4,
    overflowY: "auto",
    overscrollBehavior: "contain",
  },
  link: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: space.s12,
    paddingInline: space.s3,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.snug,
    color: color.text,
    borderRadius: radius.md,
    backgroundColor: { default: color.transparent, ":active": color.surface },
    userSelect: "none",
    WebkitUserSelect: "none",
    WebkitTouchCallout: "none",
  },
  arrow: { color: color.textMuted, flexShrink: flex.rigid },
});

export const Sheet = () => (
  <>
    <div data-sheet-scrim="" aria-hidden="true" {...stylex.props(styles.scrim)} />
    <div id="site-menu" data-sheet-panel="" role="dialog" aria-label="Site menu" tabIndex={tabIndex.programmatic} inert {...stylex.props(styles.panel)}>
      <div data-sheet-handle="" {...stylex.props(styles.handle)}>
        <span {...stylex.props(styles.grip)} />
      </div>
      <nav aria-label="Mobile">
        <ul {...stylex.props(styles.list)}>
          {headerLinks.map((item) => (
            <li key={item.href}>
              <a href={item.href} {...(item.external ? externalLink : {})} {...stylex.props(styles.link, interactive.focus)}>
                {item.title}
                {item.external ? <Icon name="arrowUpRight" style={styles.arrow} /> : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </>
);
