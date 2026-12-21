import type { GraphEdge, GraphNode, RelatedSkill, SkillGraph } from "../../src/features/catalogue/catalogue.ts";
import { dot, rounded, type Vector } from "./vectors.ts";

export type Embedded = {
  readonly name: string;
  readonly vector: Vector;
};

const relatedLimit = 4;
const neighbourLimit = 5;
const mutualRank = 3;
const innerRadius = 0.64;
const outerRadius = 0.92;
const half = 2;
const startAngle = -Math.PI / half;
const fullTurn = Math.PI * half;

const rankFor = (focus: Embedded, all: readonly Embedded[]): readonly RelatedSkill[] =>
  all
    .filter((other) => other.name !== focus.name)
    .map((other) => ({ name: other.name, similarity: rounded(dot(focus.vector, other.vector)) }))
    .toSorted((left, right) => right.similarity - left.similarity || left.name.localeCompare(right.name));

export const relatedFor = (focus: Embedded, all: readonly Embedded[]): readonly RelatedSkill[] => rankFor(focus, all).slice(0, relatedLimit);

const radiusOf = (similarity: number, neighbours: readonly RelatedSkill[]) => {
  const values = neighbours.map((neighbour) => neighbour.similarity);
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  const closeness = highest === lowest ? 1 : (similarity - lowest) / (highest - lowest);
  return outerRadius - closeness * (outerRadius - innerRadius);
};

const placed = (neighbours: readonly RelatedSkill[]): readonly GraphNode[] =>
  neighbours.map((neighbour, index) => {
    const angle = startAngle + (index / neighbours.length) * fullTurn;
    const radius = radiusOf(neighbour.similarity, neighbours);
    return { name: neighbour.name, x: rounded(Math.cos(angle) * radius), y: rounded(Math.sin(angle) * radius), focus: false };
  });

const isMutual = (left: string, right: string, all: readonly Embedded[]) => {
  const closeTo = (name: string) => {
    const focus = all.find((entry) => entry.name === name);
    return focus === undefined ? [] : rankFor(focus, all).slice(0, mutualRank).map((entry) => entry.name);
  };
  return closeTo(left).includes(right) && closeTo(right).includes(left);
};

const sideEdges = (neighbours: readonly RelatedSkill[], all: readonly Embedded[]): readonly GraphEdge[] =>
  neighbours.flatMap((left, index) =>
    neighbours.slice(index + 1).flatMap((right) => {
      const from = all.find((entry) => entry.name === left.name);
      const to = all.find((entry) => entry.name === right.name);
      if (from === undefined || to === undefined || !isMutual(left.name, right.name, all)) return [];
      return [{ from: left.name, to: right.name, similarity: rounded(dot(from.vector, to.vector)) }];
    }),
  );

export const graphFor = (focus: Embedded, all: readonly Embedded[]): SkillGraph => {
  const neighbours = rankFor(focus, all).slice(0, neighbourLimit);
  const spokes = neighbours.map((neighbour) => ({ from: focus.name, to: neighbour.name, similarity: neighbour.similarity }));
  return {
    nodes: [{ name: focus.name, x: 0, y: 0, focus: true }, ...placed(neighbours)],
    edges: [...spokes, ...sideEdges(neighbours, all)],
  };
};
