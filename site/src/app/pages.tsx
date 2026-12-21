import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { paths, type Catalogue } from "#features/catalogue";
import { Container, interactive, text } from "#shared/design-system";
import { HomePage, homeMeta } from "#features/home";
import { SkillPage, skillMeta } from "#features/skill";
import { TopicPage, topicMeta, TopicsPage, topicsMeta } from "#features/topics";
import { space } from "../shared/design-system/tokens.stylex.ts";

export type PageMeta = {
  readonly title: string;
  readonly description: string;
};

export type Page = {
  readonly path: string;
  readonly file: string;
  readonly indexed: boolean;
  readonly meta: PageMeta;
  readonly content: () => ReactNode;
};

const styles = stylex.create({
  missing: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: space.s4, paddingBlock: space.s24 },
});

const NotFound = () => (
  <main>
    <Container style={styles.missing}>
      <h1 {...stylex.props(text.display)}>No page here</h1>
      <p {...stylex.props(text.body)}>The address may be mistyped, or the skill was renamed.</p>
      <a href={paths.home} {...stylex.props(interactive.underlined, interactive.focus)}>
        See all skills
      </a>
    </Container>
  </main>
);

const fileOf = (path: string) => `${path.replace(/^\//v, "")}.html`;

export const pagesFor = (catalogue: Catalogue): readonly Page[] => [
  { path: paths.home, file: "index.html", indexed: true, meta: homeMeta, content: () => <HomePage catalogue={catalogue} /> },
  { path: paths.topics, file: fileOf(paths.topics), indexed: true, meta: topicsMeta, content: () => <TopicsPage catalogue={catalogue} /> },
  ...catalogue.topics.map((topic) => ({
    path: paths.topic(topic.slug),
    file: fileOf(paths.topic(topic.slug)),
    indexed: true,
    meta: topicMeta(topic),
    content: () => <TopicPage catalogue={catalogue} topic={topic} />,
  })),
  ...catalogue.skills.map((skill) => ({
    path: paths.skill(skill.name),
    file: fileOf(paths.skill(skill.name)),
    indexed: true,
    meta: skillMeta(skill),
    content: () => <SkillPage catalogue={catalogue} skill={skill} />,
  })),
  {
    path: "/404",
    file: "404.html",
    indexed: false,
    meta: { title: "Page not found: jondoescoding skills", description: "This page does not exist." },
    content: () => <NotFound />,
  },
];
