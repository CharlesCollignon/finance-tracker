import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useEffect } from "react";

import { AheadPage } from "@/components/pages/AheadPage";
import { MonthPage } from "@/components/pages/MonthPage";
import { Pager } from "@/components/pages/Pager";
import { WealthPage } from "@/components/pages/WealthPage";

/** In the order of `PAGES` (`providers/PagesProvider.tsx`). */
const ORDER = [MonthPage, WealthPage, AheadPage] as const;

/**
 * The app's three pages (`docs/plans/PHONE_MIX_PLAN.md`): Mois, Patrimoine
 * and Demain, turned by the finger or by a name in the dock. Everything else
 * is a screen behind one of them.
 */
export default function PagesScreen() {
  const router = useRouter();
  // « Faire le bilan », from a notification or the attention row, was Le
  // point's: the close is on « Le mois en détail » now. Stamped, so that
  // each ask opens it.
  const { close, at } = useLocalSearchParams<{ close?: string; at?: string }>();
  useEffect(() => {
    if (close === "1") {
      router.navigate({
        pathname: "/month",
        params: { close, at: at ?? String(Date.now()) },
      } as unknown as Href);
    }
  }, [close, at, router]);

  return <Pager pages={ORDER} />;
}
