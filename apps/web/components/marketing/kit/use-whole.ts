"use client";

import { useCallback } from "react";
import { useFormatCurrency } from "@/lib/use-currency";

/** Whole units, as the app says its big figures. */
export function useWholeCurrency(): (value: number) => string {
  const format = useFormatCurrency();
  return useCallback((value: number) => format(Math.round(value)), [format]);
}
