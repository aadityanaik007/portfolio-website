/** Approximate width of one character of the 11.5px monospace sublabel and edge label text. */
export const MONO_CHAR = 6.9;

/** Line height of diagram sublabels and edge labels. */
export const LINE = 14;

/** How many sublabel characters fit on one line in a box of the given width. */
export function charsPerLine(boxWidth: number): number {
  return Math.max(8, Math.floor((boxWidth - 20) / MONO_CHAR));
}

/** Splits on "\n", then wraps each line at word boundaries to fit `maxChars`. */
export function wrap(text: string, maxChars: number): string[] {
  return text.split("\n").flatMap((line) => {
    if (line.length <= maxChars) return [line];
    const lines: string[] = [];
    let current = "";
    for (const word of line.split(" ")) {
      if (!current) current = word;
      else if (`${current} ${word}`.length <= maxChars) current = `${current} ${word}`;
      else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  });
}
