import { single } from "./count.tokens.ts";
import { isoDay } from "./date.tokens.ts";

export const repository = "jondoescoding/jondoescoding-coding-rules";

export const repositoryUrl = `https://github.com/${repository}`;

export const wrapperPackage = "jondoescoding-skills";

export const siteOrigin = "https://jondoescoding-skills.vercel.app";

export const paths = {
  home: "/",
  topics: "/topics",
  skill: (name: string) => `/skills/${name}`,
  topic: (slug: string) => `/topics/${slug}`,
} as const;

export const sourceUrl = (folder: string, file: string) => `${repositoryUrl}/blob/main/${folder}/${file}`;

export const folderUrl = (folder: string) => `${repositoryUrl}/tree/main/${folder}`;

export const noticesUrl = `${repositoryUrl}/blob/main/THIRD_PARTY_NOTICES.md`;

export const dayOf = (iso: string): string => iso.slice(isoDay.start, isoDay.end);

export const skillCount = (count: number): string => (count === single ? "1 skill" : `${String(count)} skills`);
