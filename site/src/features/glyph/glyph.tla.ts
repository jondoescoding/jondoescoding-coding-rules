import { glyphCells, glyphPath } from "./glyph.ts";
import { glyphGrid } from "./glyph.tokens.ts";

type Name = "" | "x" | "tla-ts" | "日本語";

let name: Name = "";
let drawn = glyphPath("");

export const choose = (next: Name) => {
  name = next;
  drawn = glyphPath(next);
};

const cells = () => glyphCells(name);

export const cellsStayInsideTheGrid = () => cells().every((cell) => cell.x >= 0 && cell.x < glyphGrid.size && cell.y >= 0 && cell.y < glyphGrid.size);

export const glyphIsMirrored = () => cells().every((cell) => cells().some((twin) => twin.y === cell.y && twin.x === glyphGrid.size - 1 - cell.x));

export const noCellIsDrawnTwice = () => cells().every((cell) => cells().filter((twin) => twin.x === cell.x && twin.y === cell.y).length === 1);

export const theSameNameDrawsTheSameGlyph = () => glyphPath(name) === drawn;

export const thePathHasOneSquarePerCell = () => glyphPath(name).split("M").length - 1 === cells().length;
