import * as stylex from "@stylexjs/stylex";
import { useMemo } from "react";
import { color, fontFamily, fontSize, gradient, grid, lineHeight, space } from "../../shared/design-system/tokens.stylex.ts";
import { DitherCanvas } from "./dither-canvas.tsx";
import { bars, ink, reveal, unit } from "./dither.tokens.ts";
import { areaPainter, barPainter } from "./painters.ts";

const styles = stylex.create({
  chart: { display: "flex", flexDirection: "column", gap: space.s2, minWidth: space.none },
  plot: {
    position: "relative",
    borderBottomWidth: space.hairline,
    borderColor: color.hairlineStrong,
    backgroundImage: gradient.gridLines,
    backgroundSize: gradient.gridStep,
  },
  vacant: {
    position: "absolute",
    inset: space.none,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: fontFamily.mono,
    fontSize: fontSize.sm,
    color: color.textMuted,
  },
  axis: {
    display: "flex",
    justifyContent: "space-between",
    gap: space.s3,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.snug,
    color: color.textMuted,
    fontVariantNumeric: "tabular-nums",
  },
  bands: {
    display: "grid",
    gridAutoFlow: "column",
    gridAutoColumns: grid.one,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.snug,
    color: color.textMuted,
    minHeight: space.s9,
  },
  band: { display: "flex", flexDirection: "column", alignItems: "center", minWidth: space.none, paddingInline: space.s1 },
  bandName: { maxWidth: space.full, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  bandCount: { color: color.text, fontVariantNumeric: "tabular-nums" },
});

export type Point = {
  readonly label: string;
  readonly value: number;
};

type ChartProps = {
  readonly points: readonly Point[];
  readonly label: string;
};

const compact = new Intl.NumberFormat("en", { notation: "compact" });

const total = (points: readonly Point[]): number => {
  let sum: number = unit.none;
  for (const point of points) sum += point.value;
  return sum;
};

const inkOf = (points: readonly Point[]) => (total(points) > unit.none ? ink.accent : ink.quiet);

const Vacant = ({ points }: { readonly points: readonly Point[] }) =>
  total(points) > unit.none ? null : (
    <p aria-hidden="true" {...stylex.props(styles.vacant)}>
      No installs yet
    </p>
  );

export const AreaChart = ({ points, label }: ChartProps) => {
  const painter = useMemo(() => areaPainter(points.map((point) => point.value)), [points]);
  return (
    <div {...stylex.props(styles.chart)}>
      <div {...stylex.props(styles.plot)}>
        <DitherCanvas painter={painter} ink={inkOf(points)} duration={reveal.areaMs} label={label} />
        <Vacant points={points} />
      </div>
      <div aria-hidden="true" {...stylex.props(styles.axis)}>
        <span>{points.at(unit.none)?.label}</span>
        <span>{points.at(-unit.one)?.label}</span>
      </div>
    </div>
  );
};

export const topPoints = (points: readonly Point[], otherLabel: string): readonly Point[] => {
  if (points.length <= bars.most) return points;
  const kept = points.slice(unit.none, bars.most - unit.one);
  return [...kept, { label: otherLabel, value: total(points.slice(bars.most - unit.one)) }];
};

export const BarChart = ({ points, label }: ChartProps) => {
  const painter = useMemo(() => barPainter(points.map((point) => point.value)), [points]);
  return (
    <div {...stylex.props(styles.chart)}>
      <div {...stylex.props(styles.plot)}>
        <DitherCanvas painter={painter} ink={inkOf(points)} duration={reveal.barMs} label={label} />
        <Vacant points={points} />
      </div>
      <ul {...stylex.props(styles.bands)}>
        {points.map((point) => (
          <li key={point.label} title={point.label} {...stylex.props(styles.band)}>
            <span {...stylex.props(styles.bandCount)}>{compact.format(point.value)}</span>
            <span {...stylex.props(styles.bandName)}>{point.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
