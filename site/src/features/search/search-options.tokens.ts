export type SearchDocument = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly tags: string;
  readonly keywords: string;
};

export const searchFields = ["name", "description", "category", "tags", "keywords"] as const;

export const searchBoost = { name: 4, tags: 2, keywords: 2, category: 2 } as const;

export const searchFuzziness = 0.2;
