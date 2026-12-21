import { Fragment } from "react";
import * as stylex from "@stylexjs/stylex";
import { Icon, interactive, VisuallyHidden } from "#shared/design-system";
import { color, flex, fontFamily, fontSize, lineHeight, radius, space } from "../../shared/design-system/tokens.stylex.ts";
import { commandWords } from "./command-words.ts";
import { copyMarker } from "./copy-marker.stylex.ts";

const styles = stylex.create({
  box: {
    display: "flex",
    alignItems: "center",
    gap: space.s2,
    minHeight: space.s12,
    minWidth: space.none,
    maxWidth: space.full,
    paddingInlineStart: space.s4,
    paddingInlineEnd: space.s1,
    borderRadius: radius.md,
    borderWidth: space.hairline,
    borderColor: color.hairline,
    backgroundColor: color.raised,
  },
  quiet: { backgroundColor: color.transparent },
  line: {
    display: "flex",
    flex: flex.fill,
    gap: space.s2,
    minWidth: space.none,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.md,
    lineHeight: lineHeight.relaxed,
    color: color.text,
    paddingBlock: space.s3,
  },
  prompt: { flexShrink: flex.rigid, color: color.textMuted, userSelect: "none", WebkitUserSelect: "none" },
  words: { flex: flex.fill, minWidth: space.none },
  word: { display: "inline-block", maxWidth: space.full, overflowWrap: "anywhere" },
  button: { flexShrink: flex.rigid },
  copyIcon: {
    display: {
      default: "block",
      [stylex.when.ancestor('[data-copy="copied"]', copyMarker)]: "none",
    },
  },
  doneIcon: {
    color: color.accent,
    display: {
      default: "none",
      [stylex.when.ancestor('[data-copy="copied"]', copyMarker)]: "block",
    },
  },
});

type CommandBoxProps = {
  readonly command: string;
  readonly label: string;
  readonly tone: "raised" | "quiet";
};

export const CommandBox = ({ command, label, tone }: CommandBoxProps) => (
  <div data-copy="idle" data-copy-text={command} {...stylex.props(styles.box, tone === "quiet" && styles.quiet, copyMarker)}>
    <code {...stylex.props(styles.line)}>
      <span aria-hidden="true" {...stylex.props(styles.prompt)}>
        $
      </span>
      <span {...stylex.props(styles.words)}>
        {commandWords(command).map((word) => (
          <Fragment key={word.offset}>
            {word.lead}
            <span {...stylex.props(styles.word)}>{word.text}</span>
          </Fragment>
        ))}
      </span>
    </code>
    <button type="button" aria-label={label} data-copy-button="" {...stylex.props(interactive.control, interactive.focus, styles.button)}>
      <Icon name="copy" style={styles.copyIcon} />
      <Icon name="check" style={styles.doneIcon} />
    </button>
    <VisuallyHidden>
      <span role="status" data-copy-status="" />
    </VisuallyHidden>
  </div>
);
