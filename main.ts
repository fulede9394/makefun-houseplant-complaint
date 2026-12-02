// The Houseplant's Complaint, One Line
// A thirsty houseplant texts its owner after a week without water.
// The entry is a single deadpan line; this program just delivers it.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// Everything about the entry lives in one place so the checks below
// can be reasoned about without hunting through the file.
const entryConfig = {
  // The plant's text, as it would appear on the owner's phone.
  message:
    "I've already written my will. The succulents inherit the windowsill. You inherit the guilt.",
  limits: {
    maxWords: 20,
    minChars: 1,
    maxChars: 140,
  },
  // Where the grader expects the text. The first CLI argument wins.
  fallbackPath: "/output/entry.txt",
};

// Count words the way a reader would: split on whitespace, drop empties.
function countWords(text: string): number {
  return text.split(/\s+/).filter((piece) => piece.length > 0).length;
}

// Refuse to write anything that would fail the sealed gate, and say why.
function validate(text: string): void {
  const { maxWords, minChars, maxChars } = entryConfig.limits;
  const words = countWords(text);
  if (words > maxWords) {
    throw new Error(`entry has ${words} words, over the ${maxWords} limit`);
  }
  if (text.length < minChars || text.length > maxChars) {
    throw new Error(
      `entry is ${text.length} chars, outside the ${minChars}-${maxChars} range`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // One line means one line: no newline may sneak into the text.
  if (/\r|\n/.test(text)) {
    throw new Error("entry must be a single line");
  }
}

function resolveTarget(): string {
  const given = process.argv[2];
  return given ? resolve(given) : entryConfig.fallbackPath;
}

function deliver(): void {
  const { message } = entryConfig;
  validate(message);
  const target = resolveTarget();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, message, "utf8");
  console.log(`wrote ${message.length} chars to ${target}`);
}

deliver();
