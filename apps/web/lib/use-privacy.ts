"use client";

import { useCallback, useEffect, useState } from "react";
import { formatCurrency, type CurrencyCode } from "@finance/core/constants";
import type { Locale } from "@finance/core/i18n/locale";

export const PRIVACY_MASK = "••••";

/** Where the choice is kept; a script in the root layout reads it back
 * before the first paint. */
const STORAGE_KEY = "privacy-blur";

export function usePrivacyOn(): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      setOn(root.dataset.privacy === "on");
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-privacy"],
    });
    return () => observer.disconnect();
  }, []);

  return on;
}

/**
 * Whether the amounts are hidden, and the switch: the menu has it, and each
 * page's big figure is one, a press away.
 */
export function usePrivacy(): { hidden: boolean; toggle: () => void } {
  const hidden = usePrivacyOn();
  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next = root.dataset.privacy !== "on";
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    root.dataset.privacy = next ? "on" : "off";
  }, []);
  return { hidden, toggle };
}

export function privateEuro(
  amount: number,
  hidden: boolean,
  locale: Locale,
  currency: CurrencyCode = "EUR",
): string {
  return hidden ? PRIVACY_MASK : formatCurrency(amount, currency, locale);
}
