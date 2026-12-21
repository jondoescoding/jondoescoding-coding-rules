import * as stylex from "@stylexjs/stylex";
import { text } from "#shared/design-system";
import { space } from "../../shared/design-system/tokens.stylex.ts";
import { CommandBox } from "./command-box.tsx";
import { plainCommand, wrapperCommand } from "./commands.ts";

const styles = stylex.create({
  panel: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: space.s2, minWidth: space.none },
  other: { marginTop: space.s2 },
});

type InstallPanelProps = {
  readonly skill: string;
};

export const InstallPanel = ({ skill }: InstallPanelProps) => (
  <section aria-labelledby="install-heading" {...stylex.props(styles.panel)}>
    <h2 id="install-heading" {...stylex.props(text.label)}>
      Install
    </h2>
    <CommandBox command={wrapperCommand(skill)} label="Copy the install command" tone="raised" />
    <p {...stylex.props(text.label, styles.other)}>Or with the skills CLI</p>
    <CommandBox command={plainCommand(skill)} label="Copy the skills CLI command" tone="quiet" />
  </section>
);