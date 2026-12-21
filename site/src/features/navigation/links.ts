import { paths, repositoryUrl } from "#features/catalogue";

export type NavigationLink = {
  readonly title: string;
  readonly href: string;
  readonly external: boolean;
};

export const headerLinks: readonly NavigationLink[] = [
  { title: "My Prompts", href: "https://www.promptbank.club/jondoescoding/vaults", external: true },
  { title: "Official", href: "https://www.promptbank.club", external: true },
  { title: "Business", href: "https://nightshadeai.app", external: true },
  { title: "Topics", href: paths.topics, external: false },
  { title: "Docs", href: "https://docs.promptbank.club/", external: true },
];

export const browseLinks: readonly NavigationLink[] = [
  { title: "All skills", href: paths.home, external: false },
  { title: "Topics", href: paths.topics, external: false },
  { title: "Repository", href: repositoryUrl, external: true },
];
