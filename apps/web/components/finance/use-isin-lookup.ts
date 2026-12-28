"use client";

import { useEffect, useEffectEvent, useState } from "react";

import { findIsinAction } from "@/lib/actions/market";

/**
 * Looks up the ISIN a holding is missing, as soon as its listing is known:
 * when the form opens on one that never had it, and when one is picked by
 * name. What was found is handed over, for the form to show before it is
 * saved; an ISIN already there is never questioned, and a listing is asked
 * about once.
 */
export function useIsinLookup({
  symbol,
  name,
  isin,
  onFound,
}: {
  /** Empty while there is no listing, or none worth looking up. */
  symbol: string;
  name: string;
  isin: string;
  onFound: (isin: string) => void;
}): "looking" | "found" | null {
  const [answer, setAnswer] = useState<{
    symbol: string;
    found: string | null;
  } | null>(null);
  const looking = symbol !== "" && isin === "" && answer?.symbol !== symbol;

  const settle = useEffectEvent((found: string | null) => {
    setAnswer({ symbol, found });
    if (found) {
      onFound(found);
    }
  });

  useEffect(() => {
    if (!looking) {
      return;
    }
    let live = true;
    void findIsinAction(symbol, name)
      .catch(() => null)
      .then((found) => {
        if (live) {
          settle(found);
        }
      });
    return () => {
      live = false;
    };
  }, [looking, symbol, name]);

  if (looking) {
    return "looking";
  }
  return answer?.symbol === symbol && answer.found && answer.found === isin
    ? "found"
    : null;
}
