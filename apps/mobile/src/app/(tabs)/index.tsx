import {
  useLocalSearchParams,
  useNavigation,
  useRouter,
  type Href,
} from "expo-router";
import { useEffect } from "react";

import { AheadPage } from "@/components/pages/AheadPage";
import { MonthPage } from "@/components/pages/MonthPage";
import { Pager } from "@/components/pages/Pager";
import { WealthPage } from "@/components/pages/WealthPage";
import { PAGES, usePages } from "@/providers/PagesProvider";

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

  // « ?page=wealth », from a home-screen widget (`+native-intent.ts`): turned
  // to, then taken off the address, so the next tap asks again.
  const { page } = useLocalSearchParams<{ page?: string }>();
  const { goTo } = usePages();
  const navigation = useNavigation();
  useEffect(() => {
    if (page === undefined) {
      return;
    }
    const index = PAGES.findIndex((name) => name === page);
    if (index >= 0) {
      goTo(index);
    }
    // This screen's own, not the router's: on a cold start it is not ready yet.
    navigation.setParams({ page: undefined } as never);
  }, [page, goTo, navigation]);

  return <Pager pages={ORDER} />;
}
