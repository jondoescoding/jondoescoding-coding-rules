export type Vector = readonly number[];

const precision = 1000;

export const dot = (left: Vector, right: Vector): number => left.reduce((sum, value, index) => sum + value * (right[index] ?? 0), 0);

export const normalise = (vector: Vector): Vector => {
  const length = Math.sqrt(dot(vector, vector));
  return length === 0 ? vector : vector.map((value) => value / length);
};

export const weightedMean = (vectors: readonly Vector[], weights: readonly number[]): Vector => {
  const [first = []] = vectors;
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return normalise(first.map((_, column) => vectors.reduce((sum, vector, row) => sum + (vector[column] ?? 0) * (weights[row] ?? 0), 0) / total));
};

export const rounded = (value: number): number => Math.round(value * precision) / precision;
