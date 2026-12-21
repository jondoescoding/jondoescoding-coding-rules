import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef } from "react";
import { measure, space } from "../../shared/design-system/tokens.stylex.ts";
import { unit } from "./dither.tokens.ts";
import { gridFor, type Ink, type Painter } from "./paint.ts";
import { animates, initialReveal, transitionReveal, type RevealEvent } from "./reveal-machine.ts";

const styles = stylex.create({
  canvas: { display: "block", width: space.full, height: measure.chart, imageRendering: "pixelated" },
});

type DitherCanvasProps = {
  readonly painter: Painter;
  readonly ink: Ink;
  readonly duration: number;
  readonly label: string;
};

type Surface = {
  readonly canvas: HTMLCanvasElement;
  readonly context: CanvasRenderingContext2D;
  readonly painter: Painter;
  readonly ink: Ink;
};

const draw = ({ canvas, context, painter, ink }: Surface, progress: number) => {
  const { cols, rows } = gridFor(canvas.clientWidth, canvas.clientHeight);
  if (canvas.width !== cols) canvas.width = cols;
  if (canvas.height !== rows) canvas.height = rows;
  const image = context.createImageData(cols, rows);
  painter({ pixels: image.data, cols, rows, ink }, progress);
  context.putImageData(image, unit.none, unit.none);
};

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const run = (surface: Surface, duration: number) => {
  let state = initialReveal;
  let frame: number = unit.none;
  let startedAt: number | null = null;

  const send = (event: RevealEvent) => {
    state = transitionReveal(state, event);
    if (!animates(state)) draw(surface, unit.one);
  };

  const tick = (now: number) => {
    startedAt ??= now;
    const progress = Math.min(unit.one, (now - startedAt) / duration);
    draw(surface, progress);
    if (progress >= unit.one) send({ tag: "finish" });
    if (animates(state)) frame = requestAnimationFrame(tick);
  };

  const observer = new ResizeObserver(() => {
    if (!animates(state)) draw(surface, unit.one);
  });
  observer.observe(surface.canvas);
  send({ tag: reducedMotion() ? "skip" : "begin" });
  if (animates(state)) frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
};

export const DitherCanvas = ({ painter, ink, duration, label }: DitherCanvasProps) => {
  const reference = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = reference.current;
    const context = canvas?.getContext("2d");
    const stop = canvas && context ? run({ canvas, context, painter, ink }, duration) : null;
    return () => {
      stop?.();
    };
  }, [painter, ink, duration]);

  return <canvas ref={reference} role="img" aria-label={label} {...stylex.props(styles.canvas)} />;
};
