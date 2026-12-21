import * as stylex from "@stylexjs/stylex";
import { paths, type GraphEdge, type GraphNode, type SkillGraph } from "#features/catalogue";
import { glyphPath } from "#features/glyph";
import { color, fontFamily, fontSize, measure, space, stroke } from "../../shared/design-system/tokens.stylex.ts";
import { graphEdge, graphFrame, graphLabel, graphNode, graphSide } from "./graph.tokens.ts";

const styles = stylex.create({
  frame: { width: space.full, maxWidth: measure.graph, height: space.auto, overflow: "visible" },
  edge: { stroke: color.textMuted, strokeWidth: stroke.edge },
  node: { fill: color.textSecondary },
  focus: { fill: color.accent },
  label: {
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    fill: color.textSecondary,
    stroke: color.ground,
    strokeWidth: stroke.halo,
    paintOrder: "stroke",
  },
  focusLabel: { fill: color.text },
});

const viewBox = `0 0 ${String(graphFrame.size)} ${String(graphFrame.size)}`;

const place = (value: number) => graphFrame.centre + value * graphFrame.reach;

const sizeOf = (node: GraphNode) => (node.focus ? graphNode.focus : graphNode.neighbour);

const anchorOf = (node: GraphNode): "start" | "middle" | "end" => {
  if (node.x < graphSide.left) return "start";
  return node.x > graphSide.right ? "end" : "middle";
};

const labelX = (node: GraphNode) => {
  const half = sizeOf(node) / graphNode.half;
  if (node.x < graphSide.left) return place(node.x) - half;
  return node.x > graphSide.right ? place(node.x) + half : place(node.x);
};

const glyphTransform = (node: GraphNode) => {
  const size = sizeOf(node);
  const origin = (value: number) => place(value) - size / graphNode.half;
  return `translate(${String(origin(node.x))} ${String(origin(node.y))}) scale(${String(size / graphNode.grid)})`;
};

type EdgeProps = {
  readonly edge: GraphEdge;
  readonly nodes: readonly GraphNode[];
};

const Edge = ({ edge, nodes }: EdgeProps) => {
  const from = nodes.find((node) => node.name === edge.from);
  const to = nodes.find((node) => node.name === edge.to);
  if (!from || !to) return null;
  return (
    <line
      x1={place(from.x)}
      y1={place(from.y)}
      x2={place(to.x)}
      y2={place(to.y)}
      strokeOpacity={graphEdge.faint + edge.similarity * graphEdge.gain}
      {...stylex.props(styles.edge)}
    />
  );
};

type NodeProps = {
  readonly node: GraphNode;
  readonly index: number;
};

const labelY = (node: GraphNode, index: number) => {
  const below = place(node.y) + sizeOf(node) / graphNode.half + graphNode.labelGap;
  return index % graphLabel.stagger === graphLabel.stagger - graphEdge.step && !node.focus ? below + graphLabel.line : below;
};

const Node = ({ node, index }: NodeProps) => {
  const mark = (
    <>
      <path d={glyphPath(node.name)} transform={glyphTransform(node)} {...stylex.props(styles.node, node.focus && styles.focus)} />
      <text
        x={labelX(node)}
        y={labelY(node, index)}
        textAnchor={anchorOf(node)}
        {...stylex.props(styles.label, node.focus && styles.focusLabel)}
      >
        {node.name}
      </text>
    </>
  );
  return node.focus ? <g>{mark}</g> : <a href={paths.skill(node.name)}>{mark}</a>;
};

type RelatedGraphProps = {
  readonly graph: SkillGraph;
  readonly label: string;
};

export const RelatedGraph = ({ graph, label }: RelatedGraphProps) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} role="img" aria-label={label} {...stylex.props(styles.frame)}>
    {graph.edges.map((edge) => (
      <Edge key={`${edge.from}:${edge.to}`} edge={edge} nodes={graph.nodes} />
    ))}
    {graph.nodes.map((node, index) => (
      <Node key={node.name} node={node} index={index} />
    ))}
  </svg>
);
