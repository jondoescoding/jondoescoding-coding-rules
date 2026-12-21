import { glyphGrid, glyphHash, glyphOrigin } from "./glyph.tokens.ts";

export type GlyphCell = {
  readonly x: number;
  readonly y: number;
};

const hashOf = (text: string): number => {
  let hash: number = glyphHash.offset;
  for (const character of text) {
    hash = (hash * glyphHash.prime + (character.codePointAt(glyphOrigin) ?? glyphOrigin)) % glyphHash.modulus;
  }
  return hash;
};

const mirrored = (x: number) => (x < glyphGrid.half ? x : glyphGrid.size - glyphHash.lowBit - x);

const isLit = (rowBits: number, x: number) => Math.floor(rowBits / glyphHash.base ** (mirrored(x) + glyphHash.skip)) % glyphHash.base === glyphHash.lowBit;

export const glyphCells = (name: string): readonly GlyphCell[] =>
  Array.from({ length: glyphGrid.size }, (_row, y) => {
    const rowBits = hashOf(`${String(y)}:${name}`);
    return Array.from({ length: glyphGrid.size }, (_column, x) => ({ x, y })).filter((cell) => isLit(rowBits, cell.x));
  }).flat();

export const glyphPath = (name: string): string =>
  glyphCells(name)
    .map((cell) => `M${String(cell.x)} ${String(cell.y)}h1v1h-1z`)
    .join("");

export const glyphViewBox = `0 0 ${String(glyphGrid.size)} ${String(glyphGrid.size)}`;
