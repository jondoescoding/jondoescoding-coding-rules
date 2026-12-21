import * as stylex from "@stylexjs/stylex";
import type { Catalogue } from "#features/catalogue";
import { Container, text } from "#shared/design-system";
import { Search } from "#features/search";
import { SkillList } from "#features/skill-list";
import { space } from "../../shared/design-system/tokens.stylex.ts";
import { Hero } from "./hero.tsx";

const styles = stylex.create({
  section: { display: "flex", flexDirection: "column", gap: space.s4 },
});

type HomePageProps = {
  readonly catalogue: Catalogue;
};

export const HomePage = ({ catalogue }: HomePageProps) => (
  <main>
    <Hero catalogue={catalogue} />
    <Container style={styles.section}>
      <h2 {...stylex.props(text.title)}>Skills</h2>
      <Search total={catalogue.skills.length}>
        <SkillList skills={catalogue.skills} label="Skills" />
      </Search>
    </Container>
  </main>
);

export const homeMeta = {
  title: "jondoescoding skills: agent skills with one install command",
  description:
    "The agent skills Jon uses with coding agents: motion, UI audits, design, architecture and verification. Install any of them with one command.",
} as const;
