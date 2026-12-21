export const iconViewBox = "0 0 24 24";

export const iconPaths = {
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  close: ["M18 6 6 18", "m6 6 12 12"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.3-4.3"],
  copy: ["M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z", "M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"],
  check: ["m5 12 5 5 9-10"],
  arrowUpRight: ["M7 17 17 7", "M8 7h9v9"],
  arrowRight: ["M5 12h14", "m13 6 6 6-6 6"],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof iconPaths;
