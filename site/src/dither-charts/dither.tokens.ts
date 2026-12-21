export const bayerMatrix = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

export const bayer = { size: 4, offset: 0.5, levels: 16 } as const;

export const backing = { cell: 2, maxCols: 520, maxRows: 200, least: 8 } as const;

export const alpha = { border: 0.72, feather: 0.5, offTier: 0.4, floor: 0.3, range: 0.7 } as const;

export const unit = { none: 0, one: 1, two: 2, half: 0.5 } as const;

export const reveal = { areaMs: 900, barMs: 800, stagger: 0.55 } as const;

export const cubic = { power: 3, gain: 4, slope: -2 } as const;

export const bars = { most: 6, innerPadding: 0.4, outerPadding: 0.2 } as const;

export const ink = { accent: [255, 255, 0], quiet: [141, 141, 147] } as const;

export const channel = { count: 4, green: 1, blue: 2, alpha: 3, full: 255 } as const;
