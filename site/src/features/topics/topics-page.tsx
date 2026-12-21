import * as stylex from "@stylexjs/stylex";
import { categoriesOf, paths, tagsOf, type Catalogue, type Topic } from "#features/catalogue";
import { chipStyle, Container, interactive, text } from "#shared/design-system";
import { color, duration, easing, media, space, transition } from "../../shared/design-system/tokens.stylex.ts";

const styles = stylex.create({
  page: { display: "flex", flexDirection: "column", gap: space.s12, paddingBlock: { default: space.s10, [media.lg]: space.s16 } },
  intro: { display: "flex", flexDirection: "column", gap: space.s3 },
  group: { display: "flex", flexDirection: "column", gap: space.s4 },
  chips: { display: "flex", flexWrap: "wrap", gap: space.s2 },
  chip: {
    gap: space.s2,
    minHeight: space.s9,
    paddingInline: space.s3,
    color: { default: color.text, ":hover": { default: null, [media.hover]: color.accent }, ":active": color.accent },
    borderColor: { default: color.hairline, ":hover": { default: null, [media.hover]: color.hairlineStrong } },
    transitionProperty: transition.colors,
    transitionDuration: duration.feedback,
    transitionTimingFunction: easing.out,
  },
  count: { color: color.textMuted },
});

type TopicChipsProps = {
  readonly topics: readonly Topic[];
  readonly label: string;
};

export const TopicChips = ({ topics, label }: TopicChipsProps) => (
  <ul aria-label={label} {...stylex.props(styles.chips)}>
    {topics.map((topic) => (
      <li key={topic.slug}>
        <a href={paths.topic(topic.slug)} {...stylex.props(chipStyle, styles.chip, interactive.focus)}>
          {topic.slug}
          <span {...stylex.props(styles.count)}>{String(topic.skills.length)}</span>
        </a>
      </li>
    ))}
  </ul>
);

type TopicsPageProps = {
  readonly catalogue: Catalogue;
};

export const TopicsPage = ({ catalogue }: TopicsPageProps) => (
  <main>
    <Container style={styles.page}>
      <div {...stylex.props(styles.intro)}>
        <h1 {...stylex.props(text.display)}>Topics</h1>
        <p {...stylex.props(text.body)}>Every skill has one category and a few tags. Pick one to see the skills under it.</p>
      </div>
      <section {...stylex.props(styles.group)}>
        <h2 {...stylex.props(text.title)}>Categories</h2>
        <TopicChips topics={categoriesOf(catalogue)} label="Categories" />
      </section>
      <section {...stylex.props(styles.group)}>
        <h2 {...stylex.props(text.title)}>Tags</h2>
        <TopicChips topics={tagsOf(catalogue)} label="Tags" />
      </section>
    </Container>
  </main>
);

export const topicsMeta = {
  title: "Topics: jondoescoding skills",
  description: "Browse Jon's agent skills by category and tag: motion, UI audits, design, architecture, verification and more.",
} as const;
