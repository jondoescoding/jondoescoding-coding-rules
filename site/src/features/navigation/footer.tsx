import * as stylex from "@stylexjs/stylex";
import { categoriesOf, noticesUrl, paths, type Catalogue } from "#features/catalogue";
import { Container, externalLink, interactive, text } from "#shared/design-system";
import { color, fontSize, grid, lineHeight, measure, media, space, place } from "../../shared/design-system/tokens.stylex.ts";
import { browseLinks, headerLinks, type NavigationLink } from "./links.ts";

const styles = stylex.create({
  footer: { marginTop: space.s24, borderTopWidth: space.hairline, borderColor: color.hairline, paddingBlock: space.s12, paddingBottom: space.sheetBottom },
  columns: { display: "grid", gap: space.s10, gridTemplateColumns: { default: grid.two, [media.md]: grid.footer } },
  about: { gridColumn: { default: place.wide, [media.md]: "auto" }, display: "flex", flexDirection: "column", gap: space.s3, maxWidth: measure.aside },
  heading: { marginBottom: space.s2 },
  list: { display: "flex", flexDirection: "column" },
  link: { display: "inline-flex", alignItems: "center", minHeight: space.s9, fontSize: fontSize.md, lineHeight: lineHeight.snug },
});

type ColumnProps = {
  readonly title: string;
  readonly links: readonly NavigationLink[];
};

const Column = ({ title, links }: ColumnProps) => (
  <div>
    <h2 {...stylex.props(text.label, styles.heading)}>{title}</h2>
    <ul {...stylex.props(styles.list)}>
      {links.map((item) => (
        <li key={item.href}>
          <a href={item.href} {...(item.external ? externalLink : {})} {...stylex.props(styles.link, interactive.link, interactive.focus)}>
            {item.title}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

type FooterProps = {
  readonly catalogue: Catalogue;
};

export const Footer = ({ catalogue }: FooterProps) => (
  <footer {...stylex.props(styles.footer)}>
    <Container style={styles.columns}>
      <div {...stylex.props(styles.about)}>
        <p {...stylex.props(text.small)}>Skills Jon uses with coding agents. Some are other people&apos;s work, kept here with their licence.</p>
        <a href={noticesUrl} {...externalLink} {...stylex.props(styles.link, interactive.underlined, interactive.focus)}>
          Credits and licences
        </a>
      </div>
      <Column title="Browse" links={browseLinks} />
      <Column
        title="Topics"
        links={categoriesOf(catalogue).map((topic) => ({ title: topic.slug, href: paths.topic(topic.slug), external: false }))}
      />
      <Column title="Elsewhere" links={headerLinks.filter((item) => item.external)} />
    </Container>
  </footer>
);
