import "server-only";
import { todayIsoLocal } from "@finance/core/constants";
import { isFlagOn } from "@finance/core/flags";
import { propertyPosition } from "@finance/core/property";
import { netWorth } from "@finance/core/property-future";
import type { PropertyKind } from "@finance/core/types/database";
import type { WealthPoint } from "@finance/core/wealth-history";
import { readCurrentMonthBalance } from "@finance/data/month-balance";
import {
  getJointPropertiesFor,
  getProperties,
  type PropertyRead,
} from "@finance/data/properties";
import { getSavingsAccounts } from "@finance/data/savings-accounts";
import { readWealthHistory } from "@finance/data/wealth-history";
import { getFlags } from "@/lib/flags";
import { getLocale } from "@/lib/locale";
import { getCachedHistoricalQuotes } from "@/lib/queries/market-quotes";
import {
  getPlacementsBase,
  type PlacementsBase,
} from "@/lib/queries/placements";
import type { PropertySummary } from "@/lib/queries/properties";
import { createClient } from "@/lib/supabase/server";

/** A home as « Patrimoine » lists it. */
export interface WealthHome {
  id: string;
  name: string;
  kind: PropertyKind;
  position: PropertySummary["position"];
  loanCount: number;
  /**
   * False for a home owned through the shared space: it is counted here as
   * this person's part, and opened from « Commun », where it is kept.
   */
  own: boolean;
}

/** Everything owned less what is owed, and what it is made of. */
export interface Wealth {
  /**
   * What is on the current account, as « Mois » says it; null when no
   * balance is known, and then left out of the total.
   */
  account: number | null;
  /** Savings and investments, which are a person's: null under « Commun ». */
  placements: PlacementsBase | null;
  savingsTotal: number;
  /** Null for an account that does not keep properties. */
  homes: WealthHome[] | null;
  /** What the homes' loans still owe, this owner's part. */
  owed: number;
  net: number;
}

/**
 * `history` is what it was all worth month by month, not waited for: it
 * reads every close of every holding, and no figure needs it. One that
 * cannot be read is an empty one, which draws nothing.
 */
export async function readWealth(
  ownerId: string,
  joint: boolean,
): Promise<{ wealth: Wealth; history: Promise<WealthPoint[]> }> {
  const [db, locale, flags] = await Promise.all([
    createClient(),
    getLocale(),
    getFlags(),
  ]);
  const today = todayIsoLocal();
  const tracksProperty = isFlagOn(flags, "property.track");

  const [onAccount, placements, own, shared] = await Promise.all([
    readCurrentMonthBalance(db, ownerId, today, locale),
    joint ? null : getPlacementsBase(ownerId),
    tracksProperty
      ? getProperties(db, ownerId).then((state) => state.properties)
      : null,
    tracksProperty && !joint
      ? // A space that cannot be read costs its homes, not the page.
        getJointPropertiesFor(db, ownerId).catch((): PropertyRead[] => [])
      : [],
  ]);

  const homes =
    own
      ?.map((read) => home(read, today, true))
      .concat(shared.map((read) => home(read, today, false))) ?? null;
  const { balance } = onAccount;
  const account = balance.basis === "balance" ? balance.today : null;
  const savingsTotal =
    placements?.savings.accounts.reduce(
      (sum, one) => sum + one.balance.balance,
      0,
    ) ?? 0;
  const worth = netWorth(
    (account ?? 0) +
      savingsTotal +
      (placements?.portfolio.totalMarketValue ?? 0),
    (homes ?? []).map(({ position }) => position),
  );

  const history = (async () =>
    readWealthHistory(db, ownerId, {
      today,
      portfolio: placements?.portfolio ?? null,
      savings: placements
        ? (await getSavingsAccounts(db, ownerId)).accounts
        : [],
      homes: [...(own ?? []), ...shared],
      readCloses: getCachedHistoricalQuotes,
    }))().catch((): WealthPoint[] => []);

  return {
    wealth: {
      account,
      placements,
      savingsTotal,
      homes,
      owed: worth.owed,
      net: worth.net,
    },
    history,
  };
}

function home(
  { property, loans, market }: PropertyRead,
  today: string,
  own: boolean,
): WealthHome {
  return {
    id: property.id,
    name: property.name,
    kind: property.kind,
    position: propertyPosition(property, loans, today, market),
    loanCount: loans.length,
    own,
  };
}
