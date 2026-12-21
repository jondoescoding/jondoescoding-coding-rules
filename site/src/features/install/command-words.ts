import { firstWord } from "./commands.tokens.ts";

const separator = " ";

export type CommandWord = {
  readonly text: string;
  readonly offset: number;
  readonly lead: string;
};

export const commandWords = (command: string): readonly CommandWord[] => {
  const texts = command.split(separator).filter((text) => text !== "");
  return texts.map((text, index) => ({
    text,
    offset: texts.slice(firstWord, index).join(separator).length,
    lead: index === firstWord ? "" : separator,
  }));
};

export const commandOf = (words: readonly CommandWord[]): string => words.map((word) => `${word.lead}${word.text}`).join("");