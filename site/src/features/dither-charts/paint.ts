import { alpha, backing, bayer, bayerMatrix, channel, cubic, unit } from "./dither.tokens.ts";

export type Grid = {
  readonly cols: number;
  readonly rows: number;
};

export type Ink = readonly [red: number, green: number, blue: number];

export type Plot = Grid & {
  readonly pixels: Uint8ClampedArray;
  readonly ink: Ink;
};

export type Column = {
  readonly x: number;
  readonly top: number;
  readonly floor: number;
};

export type Painter = (plot: Plot, progress: number) => void;

export const clampUnit = (value: number): number => Math.min(unit.one, Math.max(unit.none, value));

export const easeInOutCubic = (value: number): number =>
  value < unit.half ? cubic.gain * value ** cubic.power : unit.one - (cubic.slope * value + unit.two) ** cubic.power / unit.two;

export const easeOutCubic = (value: number): number => unit.one - (unit.one - value) ** cubic.power;

const thresholdAt = (x: number, y: number): number => ((bayerMatrix[y % bayer.size]?.[x % bayer.size] ?? unit.none) + bayer.offset) / bayer.levels;

const cellAt = ({ cols, rows }: Plot, x: number, y: number): number =>
  x < unit.none || x >= cols || y < unit.none || y >= rows ? Number.NaN : (y * cols + x) * channel.count;

const dot = ({ pixels, ink }: Plot, at: number, opacity: number) => {
  if (Number.isNaN(at)) return;
  const [red, green, blue] = ink;
  pixels[at] = red;
  pixels[at + channel.green] = green;
  pixels[at + channel.blue] = blue;
  pixels[at + channel.alpha] = Math.round(clampUnit(opacity) * channel.full);
};

export const paintColumn = (plot: Plot, { x, top, floor }: Column) => {
  const first = Math.round(top);
  const depth = Math.round(floor) - first;
  for (let index = unit.none; index < depth; index += unit.one) {
    const y = first + index;
    const density = index / depth;
    const strength = alpha.floor + density * alpha.range;
    dot(plot, cellAt(plot, x, y), density > thresholdAt(x, y) ? strength : strength * alpha.offTier);
  }
  dot(plot, cellAt(plot, x, first), alpha.border);
  if (depth > unit.one) dot(plot, cellAt(plot, x, first + unit.one), alpha.border * alpha.feather);
};

export const resample = (source: readonly number[], cols: number): readonly number[] => {
  const last = Math.max(source.length - unit.one, unit.one);
  return Array.from({ length: cols }, (_, column) => {
    const position = (column / Math.max(cols - unit.one, unit.one)) * last;
    const index = Math.floor(position);
    const from = source[index] ?? unit.none;
    const to = source[Math.min(index + unit.one, source.length - unit.one)] ?? from;
    return from + (to - from) * (position - index);
  });
};

export const gridFor = (width: number, height: number): Grid => ({
  cols: Math.min(backing.maxCols, Math.max(backing.least, Math.round(width / backing.cell))),
  rows: Math.min(backing.maxRows, Math.max(backing.least, Math.round(height / backing.cell))),
});
