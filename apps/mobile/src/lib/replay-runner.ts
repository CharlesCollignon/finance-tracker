import {
  startReplay,
  type ReplayInput,
  type ReplayResult,
  type ReplayRun,
} from "@finance/core/history/replay";
import { useEffect, useMemo, useSyncExternalStore } from "react";

/**
 * The market replay, worked through in the gaps.
 *
 * Demain and the Plan draw every start since 1970, which is half a second or
 * more of a phone's one JavaScript thread. Done in a render, it froze every
 * press while it ran, and it ran behind Mois after each entry written, since
 * a write reads the Plan's figures again. Here it takes a few milliseconds,
 * lets whatever is waiting through, and carries on.
 *
 * What was worked out is kept under what it was worked out from, so figures
 * read again and found the same cost nothing, and the Plan opens on what
 * Demain has already done. Nothing read from the ledger is kept here
 * (`docs/decisions/0025-no-client-cache.md`): only sums over the figures a
 * screen has just read.
 */

/** How long one turn may take, in ms: half a frame at sixty a second. */
const TURN_MS = 8;
/** Starts between two looks at the clock. */
const PIECES = 2;
/** The horizons of one person's accounts, and their milestones. */
const KEPT = 8;

type Outcome = { result: ReplayResult } | { error: unknown };

interface Job {
  /** What to replay, written out: two that read the same are one job. */
  key: string;
  /** Begun on its first turn. */
  run: ReplayRun | null;
  /** How many screens wait for it; with none left it is dropped. */
  waiting: number;
}

const outcomes = new Map<string, Outcome>();
const jobs = new Map<string, Job>();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;

function settle(job: Job, outcome: Outcome): void {
  jobs.delete(job.key);
  outcomes.set(job.key, outcome);
  for (const key of outcomes.keys()) {
    if (outcomes.size <= KEPT) {
      break;
    }
    outcomes.delete(key);
  }
  for (const listener of listeners) {
    listener();
  }
}

/** One turn: the job asked for first, until the time is up. */
function turn(): void {
  timer = null;
  const [job] = jobs.values();
  if (!job) {
    return;
  }
  const until = performance.now() + TURN_MS;
  try {
    job.run ??= startReplay(JSON.parse(job.key) as ReplayInput);
    let done = false;
    while (!done && performance.now() < until) {
      done = job.run.advance(PIECES);
    }
    if (done) {
      settle(job, { result: job.run.result() });
    }
  } catch (error) {
    settle(job, { error });
  }
  schedule();
}

function schedule(): void {
  if (timer === null && jobs.size > 0) {
    timer = setTimeout(turn, 0);
  }
}

/** Ask for a replay; what it returns stops asking. */
function ask(key: string): () => void {
  if (outcomes.has(key)) {
    return () => {};
  }
  const job = jobs.get(key) ?? { key, run: null, waiting: 0 };
  job.waiting += 1;
  jobs.set(key, job);
  schedule();
  return () => {
    job.waiting -= 1;
    if (job.waiting === 0 && jobs.get(key) === job) {
      jobs.delete(key);
    }
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The replay of `input`, or null until it is worked out. */
export function useReplay(input: ReplayInput): ReplayResult | null {
  const key = useMemo(() => JSON.stringify(input), [input]);
  const outcome = useSyncExternalStore(
    subscribe,
    () => outcomes.get(key) ?? null,
  );
  useEffect(() => ask(key), [key]);
  if (outcome && "error" in outcome) {
    // Drawn by the screen's own boundary, as when it was done in the render.
    throw outcome.error;
  }
  return outcome?.result ?? null;
}
