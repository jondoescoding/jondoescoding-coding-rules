import MiniSearch from "minisearch";
import type { Skill } from "../../src/features/catalogue/catalogue.ts";
import { searchFields, type SearchDocument } from "../../src/features/search/search-options.tokens.ts";

export const searchIndexOf = (skills: readonly Skill[]): string => {
  const index = new MiniSearch<SearchDocument>({ fields: [...searchFields] });
  index.addAll(
    skills.map((skill) => ({
      id: skill.name,
      name: skill.name,
      description: skill.description,
      category: skill.category,
      tags: skill.tags.join(" "),
      keywords: skill.keywords.join(" "),
    })),
  );
  return JSON.stringify(index);
};
