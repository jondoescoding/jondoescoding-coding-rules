import * as stylex from "@stylexjs/stylex";
import { externalLink, headingLevels, headingShift, interactive, tabIndex } from "#shared/design-system";
import { color, fontFamily, fontSize, fontWeight, lineHeight, measure, radius, space, tracking } from "../../shared/design-system/tokens.stylex.ts";
import type { Block, Inline } from "./parse.ts";

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", gap: space.s4, maxWidth: measure.prose, minWidth: space.none, overflowWrap: "break-word" },
  h2: { fontSize: fontSize.xl2, lineHeight: lineHeight.tight, letterSpacing: tracking.heading, fontWeight: fontWeight.medium, color: color.text },
  h3: { fontSize: fontSize.xl, lineHeight: lineHeight.snug, fontWeight: fontWeight.medium, color: color.text, marginTop: space.s6 },
  h4: { fontSize: fontSize.lg, lineHeight: lineHeight.snug, fontWeight: fontWeight.medium, color: color.text, marginTop: space.s4 },
  h5: { fontSize: fontSize.base, lineHeight: lineHeight.snug, fontWeight: fontWeight.medium, color: color.text, marginTop: space.s2 },
  paragraph: { fontSize: fontSize.base, lineHeight: lineHeight.relaxed, color: color.textSecondary },
  strong: { fontWeight: fontWeight.medium, color: color.text },
  emphasis: { fontStyle: "normal", color: color.text },
  code: {
    fontFamily: fontFamily.mono,
    fontSize: fontSize.md,
    color: color.text,
    backgroundColor: color.surface,
    borderRadius: radius.xs,
    paddingInline: space.s1,
    paddingBlock: space.s05,
    overflowWrap: "anywhere",
  },
  pre: {
    overflowX: "auto",
    padding: space.s4,
    borderRadius: radius.md,
    borderWidth: space.hairline,
    borderColor: color.hairline,
    backgroundColor: color.raised,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.md,
    lineHeight: lineHeight.relaxed,
    color: color.text,
    outlineStyle: "none",
    borderStyle: "solid",
    tabSize: space.tab,
  },
  preFocus: { borderColor: { default: color.hairline, ":focus-visible": color.accent } },
  quote: { display: "flex", flexDirection: "column", gap: space.s3, paddingInlineStart: space.s4, borderInlineStartWidth: space.s05, borderColor: color.hairlineStrong },
  list: { display: "flex", flexDirection: "column", gap: space.s2, paddingInlineStart: space.s5, color: color.textSecondary },
  bullets: { listStyleType: "disc" },
  numbers: { listStyleType: "decimal" },
  item: { fontSize: fontSize.base, lineHeight: lineHeight.relaxed, paddingInlineStart: space.s1 },
  itemBody: { display: "flex", flexDirection: "column", gap: space.s2 },
  tableWrap: { overflowX: "auto", borderRadius: radius.md, borderWidth: space.hairline, borderColor: color.hairline, outlineStyle: "none" },
  table: { width: space.full, fontSize: fontSize.md, lineHeight: lineHeight.normal },
  th: {
    textAlign: "start",
    fontWeight: fontWeight.medium,
    color: color.text,
    padding: space.s3,
    backgroundColor: color.raised,
    borderBottomWidth: space.hairline,
    borderColor: color.hairline,
    whiteSpace: "nowrap",
  },
  td: { verticalAlign: "top", color: color.textSecondary, padding: space.s3, borderTopWidth: space.hairline, borderColor: color.hairline, minWidth: space.s30 },
  rule: { borderTopWidth: space.hairline, borderColor: color.hairline, marginBlock: space.s4 },
});

const isAbsolute = (href: string) => /^(?:[a-z]+:|#|\/\/)/iv.test(href);

type Context = {
  readonly resolve: (href: string) => string;
};

type InlinesProps = Context & {
  readonly nodes: readonly Inline[];
};

type InlineProps = Context & {
  readonly node: Inline;
};

type BlocksProps = Context & {
  readonly blocks: readonly Block[];
};

type BlockProps = Context & {
  readonly block: Block;
};

const keyOf = (node: unknown, index: number) => `${String(index)}:${String(JSON.stringify(node).length)}`;

const InlineNode = ({ node, resolve }: InlineProps) => {
  switch (node.tag) {
    case "text":
      return node.text;
    case "strong":
      return (
        <strong {...stylex.props(styles.strong)}>
          <Inlines nodes={node.children} resolve={resolve} />
        </strong>
      );
    case "emphasis":
      return (
        <em {...stylex.props(styles.emphasis)}>
          <Inlines nodes={node.children} resolve={resolve} />
        </em>
      );
    case "code":
      return <code {...stylex.props(styles.code)}>{node.text}</code>;
    case "link":
      return (
        <a href={isAbsolute(node.href) ? node.href : resolve(node.href)} {...externalLink} {...stylex.props(interactive.underlined, interactive.focus)}>
          <Inlines nodes={node.children} resolve={resolve} />
        </a>
      );
    case "break":
      return <br />;
  }
};

const Inlines = ({ nodes, resolve }: InlinesProps) => nodes.map((node, index) => <InlineNode key={keyOf(node, index)} node={node} resolve={resolve} />);

type HeadingProps = Context & {
  readonly depth: number;
  readonly nodes: readonly Inline[];
};

const Heading = ({ depth, nodes, resolve }: HeadingProps) => {
  const level = Math.min(headingLevels.highest, Math.max(headingLevels.lowest, depth + headingShift));
  const content = <Inlines nodes={nodes} resolve={resolve} />;
  if (level === headingLevels.lowest) return <h2 {...stylex.props(styles.h2)}>{content}</h2>;
  if (level === headingLevels.lowest + headingShift) return <h3 {...stylex.props(styles.h3)}>{content}</h3>;
  if (level === headingLevels.lowest + headingShift + headingShift) return <h4 {...stylex.props(styles.h4)}>{content}</h4>;
  return <h5 {...stylex.props(styles.h5)}>{content}</h5>;
};

type ListProps = Context & {
  readonly list: Extract<Block, { tag: "list" }>;
};

const List = ({ list, resolve }: ListProps) => {
  const items = list.items.map((item, index) => (
    <li key={keyOf(item, index)} {...stylex.props(styles.item)}>
      <div {...stylex.props(styles.itemBody)}>
        <Blocks blocks={item} resolve={resolve} />
      </div>
    </li>
  ));
  return list.ordered ? <ol {...stylex.props(styles.list, styles.numbers)}>{items}</ol> : <ul {...stylex.props(styles.list, styles.bullets)}>{items}</ul>;
};

type TableProps = Context & {
  readonly table: Extract<Block, { tag: "table" }>;
};

const TableRows = ({ table, resolve }: TableProps) =>
  table.rows.map((row, rowIndex) => (
    <tr key={keyOf(row, rowIndex)}>
      {row.map((cell, cellIndex) => (
        <td key={keyOf(cell, cellIndex)} {...stylex.props(styles.td)}>
          <Inlines nodes={cell} resolve={resolve} />
        </td>
      ))}
    </tr>
  ));

const Table = ({ table, resolve }: TableProps) => (
  <div tabIndex={tabIndex.inOrder} role="region" aria-label="Table" {...stylex.props(styles.tableWrap, styles.preFocus)}>
    <table {...stylex.props(styles.table)}>
      <thead>
        <tr>
          {table.header.map((cell, cellIndex) => (
            <th key={keyOf(cell, cellIndex)} scope="col" {...stylex.props(styles.th)}>
              <Inlines nodes={cell} resolve={resolve} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <TableRows table={table} resolve={resolve} />
      </tbody>
    </table>
  </div>
);

const BlockNode = ({ block, resolve }: BlockProps) => {
  switch (block.tag) {
    case "heading":
      return <Heading depth={block.depth} nodes={block.children} resolve={resolve} />;
    case "paragraph":
      return (
        <p {...stylex.props(styles.paragraph)}>
          <Inlines nodes={block.children} resolve={resolve} />
        </p>
      );
    case "code":
      return (
        <pre tabIndex={tabIndex.inOrder} role="region" aria-label="Code sample" {...stylex.props(styles.pre, styles.preFocus)}>
          <code>{block.text}</code>
        </pre>
      );
    case "quote":
      return (
        <blockquote {...stylex.props(styles.quote)}>
          <Blocks blocks={block.children} resolve={resolve} />
        </blockquote>
      );
    case "list":
      return <List list={block} resolve={resolve} />;
    case "table":
      return <Table table={block} resolve={resolve} />;
    case "rule":
      return <hr {...stylex.props(styles.rule)} />;
  }
};

const Blocks = ({ blocks, resolve }: BlocksProps) => blocks.map((block, index) => <BlockNode key={keyOf(block, index)} block={block} resolve={resolve} />);

export const Markdown = ({ blocks, resolve }: BlocksProps) => (
  <div {...stylex.props(styles.root)}>
    <Blocks blocks={blocks} resolve={resolve} />
  </div>
);