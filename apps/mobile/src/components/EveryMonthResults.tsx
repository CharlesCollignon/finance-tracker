import { useEffect, useState } from "react";
import { View } from "react-native";

import { amountSign } from "@finance/core/amount-sign";
import { formatShortDate } from "@finance/core/constants";
import { searchNeedle, searchesEveryMonth } from "@finance/core/ledger-search";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { PageHeading, PageRow, PressRow } from "@/components/pages/parts";
import { Text } from "@/components/ui/Text";
import { searchEveryMonth } from "@/lib/queries";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { PAGE } from "@/theme/pages";

/** How many rows from other months are listed before « +N ». */
const SHOWN = 20;
/** How long the typing has to pause before every month is asked. */
const PAUSE_MS = 300;

/**
 * The Journal's search beyond the month on screen, as on the web: the rows
 * of every other month the same words or amount find, newest first. Each
 * opens its month, where the search, kept, finds it again in its place.
 */
export function EveryMonthResults({
  query,
  year,
  month,
  onOpenMonth,
}: {
  query: string;
  year: number;
  month: number;
  onOpenMonth: (year: number, month: number) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { ownerId } = useOwner();
  const [found, setFound] = useState<{
    query: string;
    rows: TransactionWithCategory[];
    more: boolean;
  } | null>(null);
  const wanted = searchesEveryMonth(searchNeedle(query));

  useEffect(() => {
    if (!wanted || !ownerId) {
      return;
    }
    let current = true;
    const timer = setTimeout(() => {
      void searchEveryMonth(ownerId, query)
        .then((result) => {
          if (current) {
            setFound({ query, ...result });
          }
        })
        .catch(() => {
          // Only the month on screen, then: the other months are a bonus.
        });
    }, PAUSE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, wanted, ownerId]);

  if (!wanted || !found || found.query !== query) {
    return null;
  }
  const shownMonth = `${year}-${String(month).padStart(2, "0")}`;
  const others = found.rows.filter(
    (tx) => !tx.occurred_on.startsWith(shownMonth),
  );
  if (others.length === 0) {
    return null;
  }

  return (
    <View className="pt-4">
      <PageHeading
        surface={PHONE_PALETTE.sheet}
        label={`${t("ledger.otherMonths", { count: others.length })}${found.more ? "+" : ""}`}
      />
      {others.slice(0, SHOWN).map((tx) => {
        const name = tx.note || tx.categories.name;
        return (
          <PressRow
            key={tx.id}
            label={`${name}, ${formatShortDate(tx.occurred_on, locale)}`}
            onPress={() =>
              onOpenMonth(
                Number(tx.occurred_on.slice(0, 4)),
                Number(tx.occurred_on.slice(5, 7)),
              )
            }
          >
            <PageRow
              surface={PHONE_PALETTE.sheet}
              name={name}
              detail={`${formatShortDate(tx.occurred_on, locale)} · ${tx.categories.name}`}
              gain={tx.categories.type === "income"}
              amount={`${amountSign(tx.categories.type)}${format(Number(tx.amount))}`}
            />
          </PressRow>
        );
      })}
      {others.length > SHOWN ? (
        <Text
          variant="muted"
          className="pt-2"
          style={{ paddingHorizontal: PAGE.gutter }}
        >
          {t("ledger.otherMonthsMore", { count: others.length - SHOWN })}
        </Text>
      ) : null}
    </View>
  );
}
