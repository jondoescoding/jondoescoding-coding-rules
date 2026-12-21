import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { skillCount } from "#features/catalogue";
import { Icon, Keycap, text } from "#shared/design-system";
import { color, flex, fontSize, lineHeight, media, shadow, space } from "../../shared/design-system/tokens.stylex.ts";
import { searchMarker } from "./search-marker.stylex.ts";

const styles = stylex.create({
  field: {
    display: "flex",
    alignItems: "center",
    gap: space.s3,
    minHeight: space.s12,
    borderBottomWidth: space.hairline,
    borderColor: { default: color.hairlineStrong, ":focus-within": color.accent },
  },
  icon: { color: color.textMuted },
  input: {
    flex: flex.fill,
    minWidth: space.none,
    height: space.s12,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: color.text,
    outlineStyle: "none",
    boxShadow: shadow.none,
    "::placeholder": { color: color.textMuted },
  },
  keycap: { display: { default: "none", [media.hover]: "inline-flex" } },
  meta: { display: "flex", justifyContent: "space-between", paddingBlock: space.s3 },
  empty: {
    paddingBlock: space.s10,
    display: { default: "none", [stylex.when.ancestor('[data-search="empty"]', searchMarker)]: "block" },
  },
});

type SearchProps = {
  readonly total: number;
  readonly children: ReactNode;
};

export const Search = ({ total, children }: SearchProps) => (
  <div data-search="all" {...stylex.props(searchMarker)}>
    <search>
      <label {...stylex.props(styles.field)}>
        <Icon name="search" style={styles.icon} />
        <input
          type="search"
          name="q"
          placeholder="Search"
          aria-label="Search skills"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          data-search-input=""
          {...stylex.props(styles.input)}
        />
        <span {...stylex.props(styles.keycap)}>
          <Keycap>/</Keycap>
        </span>
      </label>
    </search>
    <div {...stylex.props(styles.meta)}>
      <p role="status" data-search-status="" {...stylex.props(text.label)}>
        {skillCount(total)}
      </p>
    </div>
    {children}
    <p {...stylex.props(text.body, styles.empty)}>Nothing matches. Try a broader word, or browse the topics.</p>
  </div>
);
