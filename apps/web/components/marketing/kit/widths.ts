/**
 * How wide the condensed cut sets each letter, in em, near enough to size a
 * name by: its narrow letters, its wide ones, and the rest.
 */
const WIDTHS: readonly [letters: string, em: number][] = [
  [" .", 0.13],
  ["ijlI’'", 0.2],
  ["frtJ", 0.28],
  ["s", 0.33],
  ["mwMW", 0.65],
  ["ABCDGHKNOQRSTUVXYZÀ", 0.47],
];

export function widthOf(text: string): number {
  return [...text].reduce(
    (sum, letter) =>
      sum + (WIDTHS.find(([letters]) => letters.includes(letter))?.[1] ?? 0.42),
    0,
  );
}
