"use client";

import {
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  WEALTH_PARTS,
  type WealthPart,
  type WealthPoint,
} from "@finance/core/wealth-history";
import { cn } from "@/lib/utils";

/** Both axes in the SVG's own units, stretched to the box. */
const SPAN = 1000;
/** Where the first and last points stand, as shares of the width: at a
 * page's edge their dot stays whole. */
const START = 0.0125;
const END = 0.975;
/** Well under the box: where the colours end, behind the cards. */
const BELOW = SPAN * 2;
/** Room above the line, and under a line that does not stand on zero. */
const PAD = 0.08;
/** As many years named over the line as there is room for. */
const MAX_YEARS = 9;

const GROUNDS: Record<WealthPart, string> = {
  savings: "ground-savings",
  property: "ground-property",
  investments: "ground-investments",
};

const percent = (share: number) => `${(share * 100).toFixed(3)}%`;

/**
 * The wealth month by month, savings, property and investments stacked
 * under one line in their cards' own colours, from the first dated fact to
 * today. The pointer, a finger or the arrow keys read a month, which the
 * page's figure and its cards then say.
 *
 * It runs the width of the page and on past the cards' rounded corners, so
 * the colours it is filled with carry on into the cards.
 */
export function WealthCurve({
  past,
  active,
  onActive,
  label,
  reading,
  className,
}: {
  past: readonly WealthPoint[];
  active: number | null;
  onActive: (index: number | null) => void;
  label: string;
  /** The month being read, in words. */
  reading: string;
  className?: string;
}) {
  const last = past.length - 1;
  const drawn = useMemo(() => {
    const at = (index: number) => START + (index / last) * (END - START);
    const x = (index: number) => at(index) * SPAN;
    // Lowest first, the way the cards lie. One worth less than nothing (a
    // home owing more than its price) has no height to fill: the line comes
    // down under the others.
    const parts = [...WEALTH_PARTS]
      .reverse()
      .filter((part) => past.some((point) => point[part] !== null));
    const stackAt = (point: WealthPoint, count: number) =>
      parts
        .slice(0, count)
        .reduce((sum, part) => sum + Math.max(0, point[part] ?? 0), 0);
    const highest = Math.max(
      1,
      ...past.map((point) =>
        Math.max(point.total, stackAt(point, parts.length)),
      ),
    );
    const lowest = Math.min(0, ...past.map((point) => point.total));
    const y = (value: number) =>
      (PAD + (1 - (value - lowest) / (highest - lowest)) * (1 - PAD)) * SPAN;

    // Highest first, each down past zero, the next one laid over it: what
    // shows of each is its own height.
    const fills = parts
      .map((part, index) => {
        // From nothing, the month before its first known one, as the line
        // rises there: a corner under it stayed empty.
        const from = Math.max(
          0,
          past.findIndex((point) => point[part] !== null) - 1,
        );
        const edge = past.slice(from).map((point, offset) => ({
          x: x(from + offset),
          y: y(stackAt(point, index + 1)),
        }));
        return {
          part,
          d: trace([
            // From one edge of the page to the other: nothing is known
            // past either end.
            { x: from === 0 ? 0 : edge[0]!.x, y: BELOW },
            { x: from === 0 ? 0 : edge[0]!.x, y: edge[0]!.y },
            ...edge,
            { x: SPAN, y: edge.at(-1)!.y },
            { x: SPAN, y: BELOW },
          ]),
        };
      })
      .reverse();
    return {
      fills,
      line: trace([
        { x: 0, y: y(past[0]!.total) },
        ...past.map((point, index) => ({ x: x(index), y: y(point.total) })),
      ]),
      at,
      y: (index: number) => y(past[index]!.total) / SPAN,
    };
  }, [past, last]);

  const shown = active ?? last;
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <YearMarks past={past} />
      <Readable
        count={past.length}
        start={START}
        active={active}
        onActive={onActive}
        label={label}
        reading={reading}
        className="min-h-0 flex-1 overflow-hidden rounded-none"
      >
        {/* Zero stands a little over the cards, so a small start shows. */}
        <div className="absolute inset-x-0 bottom-[calc(var(--shell-radius)+0.75rem)] top-0">
          <svg
            aria-hidden
            viewBox={`0 0 ${SPAN} ${SPAN}`}
            preserveAspectRatio="none"
            className="fade-in absolute inset-0 h-full w-full overflow-visible"
          >
            {drawn.fills.map(({ part, d }) => (
              <path
                key={part}
                d={d}
                className={GROUNDS[part]}
                style={{ fill: "var(--background)" }}
              />
            ))}
            <Stroke d={drawn.line} />
          </svg>
          {active !== null ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-px bg-foreground/35"
              style={{ left: percent(drawn.at(active)) }}
            />
          ) : null}
          <Dot left={drawn.at(shown)} top={drawn.y(shown)} />
        </div>
      </Readable>
    </div>
  );
}

/**
 * What one card has been worth, at the head of what it holds: one line in
 * the card's ink, on its own scale, from the first month it is known in.
 */
export function PartCurve({
  part,
  past,
  active,
  onActive,
  label,
  reading,
}: {
  part: WealthPart;
  past: readonly WealthPoint[];
  /** The point being read, counted along `past`. */
  active: number | null;
  onActive: (index: number | null) => void;
  label: string;
  /** Which month the card's figure is of, or since when it is known. */
  reading: string;
}) {
  const from = past.findIndex((point) => point[part] !== null);
  const values = from < 0 ? [] : past.slice(from).map((p) => p[part] ?? 0);
  if (values.length < 2) {
    return null;
  }
  const last = values.length - 1;
  const lowest = Math.min(...values);
  const span = Math.max(...values) - lowest;
  const x = (index: number) => (index / last) * END;
  // One that never moved runs across the middle.
  const y = (value: number) =>
    span > 0 ? PAD + (1 - (value - lowest) / span) * (1 - 2 * PAD) : 0.5;
  const at = active === null ? last : Math.max(0, active - from);

  return (
    <div className="fade-in pb-5">
      <p className="text-sm text-muted-foreground">{reading}</p>
      <Readable
        count={values.length}
        start={0}
        active={active === null ? null : at}
        onActive={(index) => onActive(index === null ? null : index + from)}
        label={label}
        reading={reading}
        className="mt-2 h-32 lg:h-40"
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${SPAN} ${SPAN}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <Stroke
            d={trace(
              values.map((value, index) => ({
                x: x(index) * SPAN,
                y: y(value) * SPAN,
              })),
            )}
          />
        </svg>
        <Dot left={x(at)} top={y(values[at]!)} />
      </Readable>
    </div>
  );
}

function trace(points: readonly { x: number; y: number }[]): string {
  return points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`,
    )
    .join(" ");
}

function Stroke({ d }: { d: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="var(--foreground)"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

/** Where the line is read, in HTML so it stays round. */
function Dot({ left, top }: { left: number; top: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
      style={{ left: percent(left), top: percent(top) }}
    />
  );
}

/**
 * The years, named over the line where each begins. On a screen with the
 * room for them; a phone reads them along the line instead.
 */
function YearMarks({ past }: { past: readonly WealthPoint[] }) {
  const last = past.length - 1;
  const januaries = past.flatMap((point, index) =>
    index > 0 && point.on.slice(5, 7) === "01"
      ? [{ year: point.on.slice(0, 4), index }]
      : [],
  );
  const every = Math.ceil(januaries.length / MAX_YEARS);
  // Counted from the latest, so the year in progress is always named.
  const shown = januaries.filter(
    (_, index) => (januaries.length - 1 - index) % every === 0,
  );
  if (shown.length < 2) {
    return null;
  }
  return (
    <div aria-hidden className="relative h-6 max-md:hidden">
      {shown.map(({ year, index }) => (
        <span
          key={year}
          className="absolute top-0 -translate-x-1/2 text-sm tabular-nums text-muted-foreground"
          style={{
            left: percent(START + (index / last) * (END - START)),
          }}
        >
          {year}
        </span>
      ))}
    </div>
  );
}

/** A box read along its width, by the pointer, a finger or the arrow keys. */
function Readable({
  count,
  start,
  active,
  onActive,
  label,
  reading,
  className,
  children,
}: {
  count: number;
  /** Where the first point stands, as a share of the width. */
  start: number;
  active: number | null;
  onActive: (index: number | null) => void;
  label: string;
  reading: string;
  className?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const last = count - 1;

  function pick(event: PointerEvent<HTMLDivElement>) {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) {
      return;
    }
    const share =
      ((event.clientX - rect.left) / rect.width - start) / (END - start);
    onActive(Math.round(Math.min(1, Math.max(0, share)) * last));
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    const at = active ?? last;
    const by = event.shiftKey ? 12 : 1;
    if (event.key === "ArrowLeft") {
      onActive(Math.max(0, at - by));
    } else if (event.key === "ArrowRight") {
      onActive(Math.min(last, at + by));
    } else if (event.key === "Home") {
      onActive(0);
    } else if (event.key === "End") {
      onActive(last);
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={active ?? last}
      aria-valuetext={reading}
      onPointerMove={pick}
      onPointerDown={pick}
      onPointerLeave={() => onActive(null)}
      onKeyDown={step}
      onBlur={() => onActive(null)}
      className={cn(
        "relative w-full touch-pan-y select-none rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {children}
    </div>
  );
}
