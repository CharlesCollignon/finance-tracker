/** The SVG paths the site's curves are drawn with, in a 1000 × 1000 box. */

export const SPAN = 1000;

export type Point = readonly [x: number, y: number];

const at = ([x, y]: Point) => `${x.toFixed(1)},${y.toFixed(1)}`;

export function line(points: readonly Point[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${at(p)}`).join(" ");
}

/** What is between two edges read the same way. */
export function between(
  above: readonly Point[],
  below: readonly Point[],
): string {
  return `${line([...above, ...[...below].reverse()])} Z`;
}

/** A value's place in the box, `low` at its foot and `high` at its top. */
export function heightOf(low: number, high: number, pad = 0) {
  return (value: number) =>
    SPAN * (1 - pad - ((value - low) / (high - low)) * (1 - 2 * pad));
}
