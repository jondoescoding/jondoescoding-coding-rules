export type RelatedSkill = {
  readonly name: string;
  readonly similarity: number;
};

export type GraphNode = {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly focus: boolean;
};

export type GraphEdge = {
  readonly from: string;
  readonly to: string;
  readonly similarity: number;
};

export type SkillGraph = {
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
};

export type SkillDates =
  | { readonly tag: "recorded"; readonly firstSeen: string; readonly lastUpdated: string }
  | { readonly tag: "unknown" };

export type Skill = {
  readonly name: string;
  readonly category: string;
  readonly tags: readonly string[];
  readonly description: string;
  readonly summary: string;
  readonly source: string | null;
  readonly author: string | null;
  readonly license: string | null;
  readonly folder: string;
  readonly markdown: string;
  readonly keywords: readonly string[];
  readonly related: readonly RelatedSkill[];
  readonly graph: SkillGraph;
  readonly dates: SkillDates;
};

export type Topic = {
  readonly slug: string;
  readonly kind: "category" | "tag";
  readonly skills: readonly string[];
};

export type Catalogue = {
  readonly skills: readonly Skill[];
  readonly topics: readonly Topic[];
  readonly searchIndex: string;
};

export const findSkill = (catalogue: Catalogue, name: string): Skill | undefined =>
  catalogue.skills.find((skill) => skill.name === name);

export const skillsOf = (catalogue: Catalogue, names: readonly string[]): readonly Skill[] =>
  names.map((name) => findSkill(catalogue, name)).filter((skill) => skill !== undefined);

export const categoriesOf = (catalogue: Catalogue): readonly Topic[] => catalogue.topics.filter((topic) => topic.kind === "category");

export const tagsOf = (catalogue: Catalogue): readonly Topic[] => catalogue.topics.filter((topic) => topic.kind === "tag");
