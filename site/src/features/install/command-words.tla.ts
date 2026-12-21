import { commandOf, commandWords, type CommandWord } from "./command-words.ts";

type Word = "npx" | "jondoescoding-skills" | "add" | "fix-layout-shift";

let command = "";
let words: readonly CommandWord[] = [];

export const append = (word: Word) => {
  if (words.length >= 3) return;
  command = command === "" ? word : `${command} ${word}`;
  words = commandWords(command);
};

export const theWordsRebuildTheCommand = () => commandOf(words) === command;

export const noWordHoldsASpace = () => words.every((word) => word.text !== "" && !word.text.includes(" "));

export const onlyTheFirstWordHasNoLead = () => words.every((word, index) => (word.lead === "") === (index === 0));

export const everyWordHasItsOwnOffset = () => words.every((word, index, all) => all.findIndex((other) => other.offset === word.offset) === index);