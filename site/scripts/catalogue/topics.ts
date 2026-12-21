import type { Topic } from "../../src/features/catalogue/catalogue.ts";
import type { SkillFile } from "../skill-files.ts";

const separators = /[^a-z0-9]+/gv;
const edges = /^-+|-+$/gv;

export const slugOf = (label: string): string => label.toLowerCase().replaceAll(separators, "-").replaceAll(edges, "");

export const tagsOf = (skill: SkillFile): readonly string[] => {
  const tags = (skill.metadata["tags"] ?? "").split(",").map((tag) => slugOf(tag));
  return [...new Set(tags.filter((tag) => tag !== ""))];
};

const namesWith = (skills: readonly SkillFile[], matches: (skill: SkillFile) => boolean): readonly string[] =>
  skills.filter((skill) => matches(skill)).map((skill) => skill.name);

export const topicsOf = (skills: readonly SkillFile[]): readonly Topic[] => {
  const categories = [...new Set(skills.map((skill) => slugOf(skill.category)))].toSorted();
  const tags = [...new Set(skills.flatMap((skill) => tagsOf(skill)))].filter((tag) => !categories.includes(tag)).toSorted();
  return [
    ...categories.map((slug): Topic => ({
      slug,
      kind: "category",
      skills: namesWith(skills, (skill) => slugOf(skill.category) === slug || tagsOf(skill).includes(slug)),
    })),
    ...tags.map((slug): Topic => ({ slug, kind: "tag", skills: namesWith(skills, (skill) => tagsOf(skill).includes(slug)) })),
  ];
};
