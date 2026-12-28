import "server-only";

import { sampleTrajectory } from "@/components/marketing/plan-sample";

/** One horizon of « Demain »: where it ends, and the way there. */
export interface AheadHorizon {
  years: number;
  low: number;
  middle: number;
  high: number;
  /** `POINTS` of the way, today first, each as low, middle, high. */
  way: [number, number, number][];
}

/** Enough for a curve, few enough to send. */
const POINTS = 40;
const HORIZONS = [1, 5, 10, 20, 30];

let worked: AheadHorizon[] | null = null;

/**
 * The sample person's Plan at the five horizons the landing offers, worked
 * out by the app's own replay. On the server and once: the page sends the
 * five answers, not fifty-five years of markets.
 */
export function sampleAhead(): AheadHorizon[] {
  worked ??= HORIZONS.map((years) => {
    const { result, today } = sampleTrajectory(years);
    const last = result.months;
    return {
      years,
      low: Math.round(result.end.p10),
      middle: Math.round(result.end.p50),
      high: Math.round(result.end.p90),
      way: Array.from({ length: POINTS + 1 }, (_, index) => {
        const at = (index / POINTS) * last;
        const read = (track: readonly number[]) => {
          const value = (month: number) =>
            month === 0 ? today : track[month - 1]!;
          const month = Math.floor(at);
          const next = Math.min(last, month + 1);
          return Math.round(
            value(month) + (value(next) - value(month)) * (at - month),
          );
        };
        return [
          read(result.band.p10),
          read(result.band.p50),
          read(result.band.p90),
        ];
      }),
    };
  });
  return worked;
}
