import { scaleBand, scaleLinear } from "d3-scale";
import { bars, reveal, unit } from "./dither.tokens.ts";
import { clampUnit, easeInOutCubic, easeOutCubic, paintColumn, resample, type Painter } from "./paint.ts";

const heightScale = (values: readonly number[], rows: number) =>
  scaleLinear()
    .domain([unit.none, Math.max(unit.one, ...values)])
    .range([rows - unit.one, unit.one]);

export const areaPainter = (values: readonly number[]): Painter => {
  let cached: { readonly cols: number; readonly rows: number; readonly tops: readonly number[] } | null = null;
  return (plot, progress) => {
    if (cached?.cols !== plot.cols || cached.rows !== plot.rows) {
      const y = heightScale(values, plot.rows);
      const heights = values.map((value) => y(value));
      cached = { cols: plot.cols, rows: plot.rows, tops: resample(heights, plot.cols) };
    }
    const shown = Math.round(plot.cols * easeInOutCubic(clampUnit(progress)));
    for (let x = unit.none; x < shown; x += unit.one) paintColumn(plot, { x, top: cached.tops[x] ?? plot.rows, floor: plot.rows });
  };
};

const growthOf = (index: number, count: number, progress: number): number => {
  const start = (index / Math.max(count, unit.one)) * reveal.stagger;
  return easeOutCubic(clampUnit((progress - start) / (unit.one - reveal.stagger)));
};

export const barPainter =
  (values: readonly number[]): Painter =>
  (plot, progress) => {
    const y = heightScale(values, plot.rows);
    const band = scaleBand<number>()
      .domain(values.map((_, index) => index))
      .range([unit.none, plot.cols])
      .paddingInner(bars.innerPadding)
      .paddingOuter(bars.outerPadding);
    const width = Math.max(unit.one, Math.round(band.bandwidth()));
    for (const [index, value] of values.entries()) {
      const left = Math.round(band(index) ?? unit.none);
      const top = plot.rows - (plot.rows - y(value)) * growthOf(index, values.length, progress);
      for (let offset = unit.none; offset < width; offset += unit.one) paintColumn(plot, { x: left + offset, top, floor: plot.rows });
    }
  };
