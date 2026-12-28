"use client";

import { useEffect, useState } from "react";

/**
 * A promise's value without suspending: `done` turns true when it settles,
 * and a rejection reads as null. For a page that shows its shape meanwhile
 * rather than handing the whole of itself to a fallback.
 */
export function useSettled<T>(promise: Promise<T | null>): {
  done: boolean;
  value: T | null;
} {
  const [settled, setSettled] = useState<{
    promise: Promise<T | null>;
    value: T | null;
  } | null>(null);

  useEffect(() => {
    let live = true;
    promise.then(
      (value) => live && setSettled({ promise, value }),
      () => live && setSettled({ promise, value: null }),
    );
    return () => {
      live = false;
    };
  }, [promise]);

  return settled?.promise === promise
    ? { done: true, value: settled.value }
    : { done: false, value: null };
}
