import { SplitLine } from '../types/canvas.interface';

/** Splits a heading into lines, words and letters, numbering the letters across the whole heading. */
export function splitText(lines: readonly string[]): SplitLine[] {
  let index = 0;
  return lines.map((line) => ({
    words: line.split(' ').map((word) => ({ chars: [...word].map((char) => ({ char, index: index++ })) })),
  }));
}
