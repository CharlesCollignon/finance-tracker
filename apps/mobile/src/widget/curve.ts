/** Room for the dot at the top and the foot of the drawing. */
const PAD_Y = 9;
const STROKE = 4;
const DOT = 7;

/**
 * The month's line, as Mois draws it (`components/pages/Curve.tsx`): solid as
 * far as it has happened, dotted after, and a dot on today. Written out as an
 * SVG, the one drawing the widget library takes.
 */
export function monthCurve({
  points,
  known,
  width,
  height,
  left,
  right,
  ink,
  ground,
}: {
  points: readonly number[];
  /** The last point that has happened; -1 when none has. */
  known: number;
  width: number;
  height: number;
  left: number;
  right: number;
  ink: string;
  /** Around the dot, so the line stops short of it. */
  ground: string;
}): string {
  let min = Math.min(...points);
  let max = Math.max(...points);
  // A flat line still needs a height to be drawn in.
  if (max - min < 1) {
    min -= 1;
    max += 1;
  }
  const last = points.length - 1;
  const x = (index: number) =>
    (left + (index / last) * (width - left - right)).toFixed(1);
  const y = (value: number) =>
    (PAD_Y + ((max - value) / (max - min)) * (height - 2 * PAD_Y)).toFixed(1);
  const path = (from: number, to: number) =>
    points
      .slice(from, to + 1)
      .map((value, at) => `${at === 0 ? "M" : "L"}${x(from + at)} ${y(value)}`)
      .join(" ");
  const stroke = `fill="none" stroke="${ink}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"`;
  const at = Math.min(last, Math.max(0, known));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    known < last ? `<path d="${path(at, last)}" ${stroke} stroke-dasharray="1 9"/>` : "",
    known > 0 ? `<path d="${path(0, at)}" ${stroke}/>` : "",
    known >= 0
      ? `<circle cx="${x(at)}" cy="${y(points[at]!)}" r="${DOT + 1.5}" fill="${ground}"/>` +
        `<circle cx="${x(at)}" cy="${y(points[at]!)}" r="${DOT - 1}" fill="${ink}"/>`
      : "",
    "</svg>",
  ].join("");
}
