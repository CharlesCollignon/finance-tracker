import AsyncStorage from "@react-native-async-storage/async-storage";
import { todayIsoLocal } from "@finance/core/constants";
import { isFlagOn } from "@finance/core/flags";
import { DEFAULT_LOCALE, type Locale } from "@finance/core/i18n/locale";
import { propertyPosition } from "@finance/core/property";
import { netWorth } from "@finance/core/property-future";
import {
  parseWidgetMonth,
  parseWidgetWealth,
  type WidgetMonthRead,
  type WidgetSetting,
  type WidgetWealthRead,
} from "@finance/core/widget-faces";
import { readLeftToSpend } from "@finance/data/left-to-spend";
import { readMonthBalance } from "@finance/data/month-balance";

import { loadCurrency } from "@/lib/currency";
import { getFlags } from "@/lib/flags";
import { loadLocale } from "@/lib/locale";
import { getPlacementsData, keptAccounts } from "@/lib/placements-data";
import { loadPrivacyHidden } from "@/lib/privacy";
import { getJointPropertiesFor, getProperties } from "@/lib/properties";
import {
  getFulfilledKeys,
  getMonthCloseOverview,
  getRecurringTemplates,
  hasBankFeed,
} from "@/lib/queries";
import { supabase } from "@/lib/supabase";

/**
 * The figures of the Android widgets (`@finance/core/widget-faces`): read,
 * and kept on the phone.
 *
 * A widget is drawn with no screen of the app open — by the app on its way
 * to the background, or by Android every half hour — so everything it needs
 * is in the phone's storage: the figures as last read, the privacy blur, the
 * language and the currency.
 */

/**
 * The two reads there are. The month's serves « Il vous reste » and Mois, and
 * gives Patrimoine what is on the account.
 */
export type WidgetRead = "month" | "wealth";

const STORAGE_KEY: Record<WidgetRead, string> = {
  // The one widget's own key, until December 2026: what it kept is refused
  // when read back, and written over.
  month: "widget-figure",
  wealth: "widget-wealth",
};

/** Long enough for a phone on a slow network, short of Android giving up. */
const READ_TIMEOUT_MS = 12_000;

/** The month in progress and what is left of it, as Mois reads them. */
async function readMonth(
  userId: string,
  today: string,
  locale: Locale,
): Promise<WidgetMonthRead> {
  const [templates, fulfilledKeys, closes, bankFed] = await Promise.all([
    getRecurringTemplates(userId),
    getFulfilledKeys(userId),
    getMonthCloseOverview(userId, today, locale),
    hasBankFeed(userId),
  ]);
  const { balance, upcoming } = await readMonthBalance(supabase, userId, {
    year: Number(today.slice(0, 4)),
    month: Number(today.slice(5, 7)),
    today,
    templates,
    fulfilledKeys,
    closes,
    bankFed,
  });
  const left = await readLeftToSpend(supabase, userId, {
    today,
    read: { balance, upcoming },
    templates,
    fulfilledKeys,
    closes,
    bankFed,
  });
  return {
    readOn: today,
    left: left && {
      amount: left.amount,
      payDay: left.payDay,
      perDay: left.perDay,
      card: left.card ?? null,
    },
    month: {
      basis: balance.basis,
      today: balance.today ?? balance.end,
      end: balance.end,
      lastDay: balance.points.at(-1)?.date ?? today,
      points: balance.points.map((point) => point.value),
      known: balance.points.reduce(
        (last, point, index) => (point.planned ? last : index),
        -1,
      ),
    },
  };
}

/**
 * Everything owned less what is owed, added up as Patrimoine adds it
 * (`components/pages/WealthPage.tsx`), and each part there is.
 */
async function readWealth(
  userId: string,
  today: string,
  locale: Locale,
  account: number | null,
): Promise<WidgetWealthRead> {
  const [data, flags] = await Promise.all([
    getPlacementsData(userId, locale),
    getFlags(),
  ]);
  const { savingsTotal, keptPortfolio } = keptAccounts(data);
  const invested = data.portfolio.totalMarketValue;
  const homes = isFlagOn(flags, "property.track")
    ? (
        await Promise.all([
          getProperties(userId).then((own) => own.properties),
          getJointPropertiesFor(userId).catch(() => []),
        ])
      ).flat()
    : [];
  const positions = homes.map((home) =>
    propertyPosition(home.property, home.loans, today, home.market),
  );
  return {
    readOn: today,
    net: netWorth((account ?? 0) + savingsTotal + invested, positions).net,
    account,
    savings: data.savings.accounts.length > 0 ? savingsTotal : null,
    property:
      positions.length > 0
        ? positions.reduce((sum, { netValue }) => sum + netValue, 0)
        : null,
    investments: keptPortfolio.columns.some((column) => column.items.length > 0)
      ? invested
      : null,
  };
}

async function keep(read: WidgetRead, value: unknown): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY[read], JSON.stringify(value));
}

async function signedIn(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/** One read, kept once it has answered. */
async function readAndKeep(read: WidgetRead, userId: string): Promise<void> {
  const today = todayIsoLocal();
  const locale = (await loadLocale()) ?? DEFAULT_LOCALE;
  let value: WidgetMonthRead | WidgetWealthRead;
  if (read === "month") {
    value = await readMonth(userId, today, locale);
  } else {
    await once("month", userId);
    const month = (await keptMonth())?.month;
    value = await readWealth(
      userId,
      today,
      locale,
      month?.basis === "balance" ? month.today : null,
    );
  }
  // Signed out meanwhile: what was forgotten is not written back.
  if ((await signedIn()) === userId) {
    await keep(read, value);
  }
}

/** The reads under way: Android wakes every widget at once. */
const underWay = new Map<string, Promise<void>>();

function once(read: WidgetRead, userId: string): Promise<void> {
  const key = `${read}:${userId}`;
  let asked = underWay.get(key);
  if (!asked) {
    asked = readAndKeep(read, userId).finally(() => underWay.delete(key));
    underWay.set(key, asked);
  }
  return asked;
}

/**
 * Read the figures again for whoever is signed in on this phone, and keep
 * them; nobody signed in, and they are forgotten. A read that fails or takes
 * too long keeps the figure already there — a widget shows it only on the
 * day it was read — and answers false.
 */
export async function rereadFigures(
  reads: readonly WidgetRead[],
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const userId = await signedIn();
    if (userId === null) {
      await Promise.all(
        Object.values(STORAGE_KEY).map((key) => AsyncStorage.removeItem(key)),
      );
      return true;
    }
    await Promise.race([
      Promise.all(reads.map((read) => once(read, userId))),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), READ_TIMEOUT_MS);
      }),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function kept(read: WidgetRead): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEY[read]).catch(() => null);
}

export async function keptMonth(): Promise<WidgetMonthRead | null> {
  return parseWidgetMonth(await kept("month"));
}

export async function keptWealth(): Promise<WidgetWealthRead | null> {
  return parseWidgetWealth(await kept("wealth"));
}

/** How the widgets are to be drawn now, from what the phone keeps. */
export async function widgetSetting(reading: boolean): Promise<WidgetSetting> {
  const [hidden, locale, currency] = await Promise.all([
    loadPrivacyHidden(),
    loadLocale(),
    loadCurrency(),
  ]);
  return {
    today: todayIsoLocal(),
    hidden,
    reading,
    locale: locale ?? DEFAULT_LOCALE,
    currency,
  };
}
