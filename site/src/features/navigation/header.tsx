import * as stylex from "@stylexjs/stylex";
import { paths } from "#features/catalogue";
import { Container, externalLink, Icon, interactive } from "#shared/design-system";
import { Glyph } from "#features/glyph";
import { color, fontFamily, fontSize, fontWeight, lineHeight, media, space } from "../../shared/design-system/tokens.stylex.ts";
import { headerLinks } from "./links.ts";
import { sheetMarker } from "./sheet-marker.stylex.ts";
import { Sheet } from "./sheet.tsx";

const styles = stylex.create({
  header: { paddingTop: space.safeTop, borderBottomWidth: space.hairline, borderColor: color.hairline },
  bar: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: space.s4, minHeight: space.s14 },
  brand: {
    display: "inline-flex",
    alignItems: "center",
    gap: space.s2,
    minHeight: space.s11,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.md,
    lineHeight: lineHeight.none,
    fontWeight: fontWeight.medium,
    color: color.text,
  },
  mark: { color: color.accent },
  slash: { color: color.textMuted },
  nav: { display: { default: "none", [media.lg]: "block" } },
  items: { display: "flex", alignItems: "center", gap: space.s6 },
  link: { display: "inline-flex", alignItems: "center", minHeight: space.s11, fontSize: fontSize.md, lineHeight: lineHeight.none },
  toggle: { display: { default: "inline-flex", [media.lg]: "none" }, marginInlineEnd: space.outset3 },
  openIcon: { display: { default: "block", [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: "none" } },
  closeIcon: { display: { default: "none", [stylex.when.ancestor('[data-sheet="open"]', sheetMarker)]: "block" } },
});

export const Header = () => (
  <header data-sheet="closed" {...stylex.props(styles.header, sheetMarker)}>
    <Container style={styles.bar}>
      <a href={paths.home} aria-label="jondoescoding skills, home" {...stylex.props(styles.brand, interactive.focus)}>
        <Glyph name="jondoescoding" size="sm" style={styles.mark} />
        <span>jondoescoding</span>
        <span {...stylex.props(styles.slash)}>/</span>
        <span>skills</span>
      </a>
      <nav aria-label="Main" {...stylex.props(styles.nav)}>
        <ul {...stylex.props(styles.items)}>
          {headerLinks.map((item) => (
            <li key={item.href}>
              <a href={item.href} {...(item.external ? externalLink : {})} {...stylex.props(styles.link, interactive.link, interactive.focus)}>
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        aria-label="Menu"
        aria-expanded="false"
        aria-controls="site-menu"
        data-sheet-toggle=""
        {...stylex.props(interactive.control, interactive.focus, styles.toggle)}
      >
        <Icon name="menu" style={styles.openIcon} />
        <Icon name="close" style={styles.closeIcon} />
      </button>
    </Container>
    <Sheet />
  </header>
);
