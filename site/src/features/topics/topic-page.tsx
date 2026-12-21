import * as stylex from "@stylexjs/stylex";
import { paths, skillCount, skillsOf, type Catalogue, type Topic } from "#features/catalogue";
import { Container, interactive, text } from "#shared/design-system";
import { SkillList } from "#features/skill-list";
import { color, fontFamily, media, space } from "../../shared/design-system/tokens.stylex.ts";
import { TopicChips } from "./topics-page.tsx";

const styles = stylex.create({
  page: { display: "flex", flexDirection: "column", gap: space.s10, paddingBlock: { default: space.s10, [media.lg]: space.s16 } },
  intro: { display: "flex", flexDirection: "column", gap: space.s3 },
  crumbs: { display: "flex", gap: space.s2 },
  slash: { color: color.textMuted },
  name: { fontFamily: fontFamily.mono },
  group: { display: "flex", flexDirection: "column", gap: space.s4 },
});

type TopicPageProps = {
  readonly catalogue: Catalogue;
  readonly topic: Topic;
};

export const TopicPage = ({ catalogue, topic }: TopicPageProps) => (
  <main>
    <Container style={styles.page}>
      <div {...stylex.props(styles.intro)}>
        <nav aria-label="Breadcrumb" {...stylex.props(text.label, styles.crumbs)}>
          <a href={paths.topics} {...stylex.props(interactive.link, interactive.focus)}>
            topics
          </a>
          <span aria-hidden="true" {...stylex.props(styles.slash)}>
            /
          </span>
          <span>{topic.kind}</span>
        </nav>
        <h1 {...stylex.props(text.display, styles.name)}>{topic.slug}</h1>
        <p {...stylex.props(text.body)}>{`${skillCount(topic.skills.length)} ${topic.kind === "category" ? "in this category" : "with this tag"}`}</p>
      </div>
      <SkillList skills={skillsOf(catalogue, topic.skills)} label={`Skills under ${topic.slug}`} />
      <section {...stylex.props(styles.group)}>
        <h2 {...stylex.props(text.title)}>Other topics</h2>
        <TopicChips topics={catalogue.topics.filter((other) => other.slug !== topic.slug)} label="Other topics" />
      </section>
    </Container>
  </main>
);

export const topicMeta = (topic: Topic) =>
  ({
    title: `${topic.slug}: jondoescoding skills`,
    description: `Agent skills ${topic.kind === "category" ? "in the category" : "tagged"} ${topic.slug}, each with a one-line install command.`,
  }) as const;
