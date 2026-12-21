import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { interactive, tabIndex } from "#shared/design-system";
import { color, duration, easing, fontFamily, fontSize, lineHeight, media, space, transition } from "../../shared/design-system/tokens.stylex.ts";
import { tabsMarker } from "./tabs-marker.stylex.ts";

const styles = stylex.create({
  list: { display: "flex", gap: space.s6, borderBottomWidth: space.hairline, borderColor: color.hairline },
  tab: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: space.s11,
    marginBottom: space.outsetHairline,
    borderBottomWidth: space.s05,
    borderColor: color.transparent,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.md,
    lineHeight: lineHeight.none,
    color: { default: color.textMuted, ":hover": { default: null, [media.hover]: color.text }, ":active": color.text },
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
    WebkitTouchCallout: "none",
  },
  skillTab: {
    color: { default: null, [stylex.when.ancestor('[data-tabs="skill"]', tabsMarker)]: color.text },
    borderBottomStyle: "solid",
    borderColor: { default: color.transparent, [stylex.when.ancestor('[data-tabs="skill"]', tabsMarker)]: color.accent },
  },
  insightsTab: {
    color: { default: null, [stylex.when.ancestor('[data-tabs="insights"]', tabsMarker)]: color.text },
    borderColor: { default: color.transparent, [stylex.when.ancestor('[data-tabs="insights"]', tabsMarker)]: color.accent },
  },
  panel: { paddingTop: space.s8, outlineStyle: "none", minWidth: space.none },
  skillPanel: { display: { default: "none", [stylex.when.ancestor('[data-tabs="skill"]', tabsMarker)]: "block" } },
  insightsPanel: { display: { default: "none", [stylex.when.ancestor('[data-tabs="insights"]', tabsMarker)]: "block" } },
});

type TabsProps = {
  readonly skill: ReactNode;
  readonly insights: ReactNode;
};

export const Tabs = ({ skill, insights }: TabsProps) => (
  <div data-tabs="skill" {...stylex.props(tabsMarker)}>
    <div role="tablist" aria-label="Skill sections" {...stylex.props(styles.list)}>
      <button
        type="button"
        role="tab"
        id="tab-skill"
        aria-selected="true"
        aria-controls="panel-skill"
        data-tab="skill"
        {...stylex.props(styles.tab, styles.skillTab, interactive.focus)}
      >
        SKILL.md
      </button>
      <button
        type="button"
        role="tab"
        id="tab-insights"
        aria-selected="false"
        aria-controls="panel-insights"
        data-tab="insights"
        tabIndex={tabIndex.programmatic}
        {...stylex.props(styles.tab, styles.insightsTab, interactive.focus)}
      >
        Insights
      </button>
    </div>
    <div role="tabpanel" id="panel-skill" aria-labelledby="tab-skill" {...stylex.props(styles.panel, styles.skillPanel)}>
      {skill}
    </div>
    <div role="tabpanel" id="panel-insights" aria-labelledby="tab-insights" {...stylex.props(styles.panel, styles.insightsPanel)}>
      {insights}
    </div>
  </div>
);
