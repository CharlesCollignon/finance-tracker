"use client";

import {
  useId,
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type {
  DayOutflows,
  MonthBalancePoint,
} from "@finance/core/month-balance";
import { formatShortDate } from "@finance/core/constants";
import { PANEL_GROUND } from "@/lib/surface";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/locale-context";

interface BalanceCurveProps {
  points: MonthBalancePoint[];
  /**
   * What left the account, or is set to, each day: a small marker on the
   * line — full where it happened, hollow where it is planned — and the
   * day's outflows, named, under the crosshair's reading.
   */
  outflows?: readonly DayOutflows[];
  /** Today, when it falls in the month: where the line stops being recorded. */
  today: string | null;
  format: (value: number) => string;
  /** What the line is, for the chart's accessible name. */
  label: string;
  /** The day being read, by its place in `points`; the page's figure and
   * line say it. */
  active: number | null;
  onActive: (index: number | null) => void;
  /** Sizes the block; the plot takes what its key leaves. */
  className?: string;
}

/** Room above and below the line, as a share of the height, so the end dot
 * and a low point are not cut. */
const PAD = 0.07;
/** Both axes in the SVG's own units, stretched to the box. */
const SPAN = 1000;

/**
 * The month's balance, one point a day: solid where it has happened, dashed
 * where it is only the charges' arithmetic.
 *
 * One line in the ground's own ink, and two dots at most: today and the
 * month's end, the two places a reader looks. The rest is read by moving
 * along it, with the pointer or the arrow keys: the page's figure becomes
 * that day's, and what left the account that day is named beside the line.
 *
 * Drawn in relative units and stretched to its box, with the strokes kept at
 * their width by `non-scaling-stroke` and the dots placed in HTML, so the
 * line is in the server's HTML and there when the page appears rather than
 * after a measurement.
 */
export function BalanceCurve({
  points,
  outflows = [],
  today,
  format,
  label,
  active,
  onActive: setActive,
  className,
}: BalanceCurveProps) {
  const t = useT();
  const locale = useLocale();
  const titleId = useId();
  const frameRef = useRef<HTMLDivElement>(null);

  const geometry = useMemo(() => {
    if (points.length === 0) {
      return null;
    }
    const values = points.map((point) => point.value);
    let min = Math.min(...values, 0);
    let max = Math.max(...values, 0);
    // A flat month still needs a height to draw in.
    if (max - min < 1) {
      max += 1;
      min -= 1;
    }
    const last = Math.max(1, points.length - 1);
    // Each as a fraction of the box.
    const x = (index: number) => index / last;
    const y = (value: number) =>
      PAD + ((max - value) / (max - min)) * (1 - PAD * 2);

    const todayIndex = today
      ? points.findIndex((point) => point.date === today)
      : -1;
    const lastRecorded =
      todayIndex >= 0
        ? todayIndex
        : points.every((point) => point.planned)
          ? -1
          : points.length - 1;

    const path = (from: number, to: number) =>
      points
        .slice(from, to + 1)
        .map(
          (point, offset) =>
            `${offset === 0 ? "M" : "L"}${(x(from + offset) * SPAN).toFixed(1)},${(y(point.value) * SPAN).toFixed(1)}`,
        )
        .join(" ");

    return {
      x,
      y,
      solid: lastRecorded >= 0 ? path(0, lastRecorded) : "",
      dashed:
        lastRecorded < points.length - 1
          ? path(Math.max(0, lastRecorded), points.length - 1)
          : "",
      area: `${path(0, points.length - 1)} L${SPAN},${(y(min) * SPAN).toFixed(1)} L0,${(y(min) * SPAN).toFixed(1)} Z`,
      zeroY: min < 0 && max > 0 ? y(0) * SPAN : null,
      todayIndex,
    };
  }, [points, today]);

  function nearest(clientX: number): number {
    const frame = frameRef.current;
    if (!frame || points.length === 0) {
      return 0;
    }
    const rect = frame.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    return Math.min(
      points.length - 1,
      Math.max(0, Math.round(ratio * (points.length - 1))),
    );
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    const start = active ?? Math.max(0, geometry?.todayIndex ?? 0);
    setActive(
      Math.min(
        points.length - 1,
        Math.max(0, start + (event.key === "ArrowRight" ? 1 : -1)),
      ),
    );
  }

  const lastIndex = points.length - 1;
  const endPoint = points[lastIndex];
  const shown = active !== null ? points[active] : null;
  const outflowsOn = new Map(outflows.map((day) => [day.date, day]));
  const shownOutflows = shown ? outflowsOn.get(shown.date) : undefined;
  const percent = (fraction: number) => `${(fraction * 100).toFixed(3)}%`;

  return (
    <div className={cn("relative flex flex-col", className)}>
      <div
        ref={frameRef}
        role="img"
        aria-labelledby={titleId}
        tabIndex={0}
        onPointerMove={(event: PointerEvent<HTMLDivElement>) =>
          setActive(nearest(event.clientX))
        }
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={handleKey}
        className={cn(
          "relative min-h-0 w-full flex-1 touch-pan-y select-none rounded-control outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
      >
        <span id={titleId} className="sr-only">
          {label}
        </span>

        {geometry ? (
          <>
            <svg
              viewBox={`0 0 ${SPAN} ${SPAN}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden
            >
              <defs>
                <linearGradient
                  id={`${titleId}-wash`}
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--primary)"
                    stopOpacity="0.16"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--primary)"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {geometry.zeroY !== null ? (
                <line
                  x1={0}
                  x2={SPAN}
                  y1={geometry.zeroY}
                  y2={geometry.zeroY}
                  stroke="var(--hairline-strong)"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}

              <path
                d={geometry.area}
                fill={`url(#${titleId}-wash)`}
                className="fade-in"
              />
              {geometry.solid ? (
                <path
                  d={geometry.solid}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className="fade-in"
                />
              ) : null}
              {geometry.dashed ? (
                <path
                  d={geometry.dashed}
                  fill="none"
                  stroke="var(--primary)"
                  strokeOpacity={0.75}
                  strokeWidth={4.5}
                  strokeDasharray="1 10"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className="fade-in"
                />
              ) : null}
            </svg>

            {/* A marker on each day money left, or is set to: small, full
                where it happened and hollow where it is planned, under the
                day dots so they keep the top. */}
            {points.map((point, index) =>
              outflowsOn.has(point.date) ? (
                <Dot
                  key={point.date}
                  left={percent(geometry.x(index))}
                  top={percent(geometry.y(point.value))}
                  className={cn(
                    "fade-in size-2.5",
                    point.planned
                      ? "border border-primary/80 bg-background"
                      : "bg-primary",
                  )}
                />
              ) : null,
            )}

            {/* Today, and where the month ends: the two places a reader
                looks, each a dot with a ring of the card behind it. In HTML
                rather than the stretched SVG, so they stay round. */}
            {geometry.todayIndex >= 0 ? (
              <Dot
                left={percent(geometry.x(geometry.todayIndex))}
                top={percent(geometry.y(points[geometry.todayIndex]!.value))}
                className="balance-curve-today size-5 bg-primary"
              />
            ) : null}
            {endPoint && lastIndex !== geometry.todayIndex ? (
              <Dot
                left={percent(geometry.x(lastIndex))}
                top={percent(geometry.y(endPoint.value))}
                className={cn(
                  "fade-in size-4 border-[3px] border-primary",
                  endPoint.planned ? "bg-background" : "bg-primary",
                )}
              />
            ) : null}

            {active !== null && shown ? (
              <>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-1 w-px bg-hairline-strong"
                  style={{ left: percent(geometry.x(active)) }}
                />
                <Dot
                  left={percent(geometry.x(active))}
                  top={percent(geometry.y(shown.value))}
                  className="size-5 bg-foreground"
                />
                {shownOutflows ? (
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute top-0 z-10 rounded-control px-4 py-3",
                      PANEL_GROUND,
                      // Kept inside the plot at either edge.
                      geometry.x(active) < 0.2
                        ? "translate-x-0"
                        : geometry.x(active) > 0.8
                          ? "-translate-x-full"
                          : "-translate-x-1/2",
                    )}
                    style={{ left: percent(geometry.x(active)) }}
                  >
                    <ul className="privacy-sensitive flex flex-col gap-1 whitespace-nowrap text-sm">
                      {shownOutflows.items.map((item, index) => (
                        <li key={index} className="flex justify-between gap-5">
                          <span className="max-w-44 truncate">{item.name}</span>
                          <span className="tabular-nums text-muted-foreground">
                            −{format(item.amount)}
                          </span>
                        </li>
                      ))}
                      {shownOutflows.more > 0 ? (
                        <li className="text-muted-foreground">
                          {t("bearingMonth.moreOutflows", {
                            count: shownOutflows.more,
                          })}
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : null}
          </>
        ) : null}
      </div>

      {/* What left that day, for anyone not seeing it named by the line. */}
      <p className="sr-only" aria-live="polite">
        {shownOutflows
          ? shownOutflows.items
              .map((item) => `${item.name} ${format(item.amount)}`)
              .join(", ")
          : ""}
      </p>

      <div className="mt-3 flex shrink-0 items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{points[0] ? formatShortDate(points[0].date, locale) : ""}</span>
        <span className="flex items-center gap-3">
          {points.some((point) => !point.planned) ? (
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-1 w-5 rounded-full bg-primary" />
              {t("bearingMonth.recorded")}
            </span>
          ) : null}
          {points.some((point) => point.planned) ? (
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="h-0 w-5 border-t-[3px] border-dotted border-primary/75"
              />
              {t("ledger.planned")}
            </span>
          ) : null}
        </span>
        <span>{endPoint ? formatShortDate(endPoint.date, locale) : ""}</span>
      </div>
    </div>
  );
}

/** A round marker centred on a point of the line, ringed in the card. */
function Dot({
  left,
  top,
  className,
}: {
  left: string;
  top: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background",
        className,
      )}
      style={{ left, top }}
    />
  );
}
