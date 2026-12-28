import { View } from "react-native";
import { formatDayMonth } from "@finance/core/constants";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { PageRow } from "@/components/pages/parts";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import type { HomeMonth } from "@/lib/home-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

const SHEET = PHONE_PALETTE.sheet;

/**
 * What the month's line is made of, in the order it happens: where it
 * started, what is still to come in and to go out, where it ends, and the
 * day it is tightest. Then what it is read from, and with several current
 * accounts, what each of them holds.
 */
export function MonthFigures({ data }: { data: HomeMonth }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { balance, source, upcoming, accounts } = data;
  const { period, lowest } = balance;
  const net = balance.basis === "net";

  // Only for a balance. A month's running net dips below zero every month
  // before payday, and calling that the account's lowest point would be an
  // alarm about a figure that is not a balance at all.
  const tight =
    !net &&
    lowest !== null &&
    period !== "past" &&
    lowest.value < Math.min(balance.end, balance.today ?? balance.start);

  const rows: { name: string; detail?: string; amount: string }[] = [];
  if (!net) {
    rows.push({
      name: t(
        period === "future"
          ? "bearingMonth.expectedStart"
          : "bearingMonth.startedWith",
      ),
      amount: format(balance.start),
    });
  }
  if (upcoming && upcoming.arriving > 0) {
    rows.push({
      name: t("mix.toComeIn"),
      amount: `+${format(upcoming.arriving)}`,
    });
  }
  if (upcoming && upcoming.leaving > 0) {
    rows.push({
      name: t("mix.toGoOut"),
      amount: `−${format(upcoming.leaving)}`,
    });
  }
  // The head says the end already for a month that is not this one.
  if (period === "current") {
    rows.push({
      name: t(net ? "bearingMonth.netByEnd" : "bearingMonth.expectedEnd"),
      amount: format(balance.end),
    });
  } else if (period === "past" && !net) {
    const change = balance.end - balance.start;
    rows.push({
      name: t("bearingMonth.netMonth"),
      amount: `${change < 0 ? "−" : "+"}${format(Math.abs(change))}`,
    });
  }
  if (tight && lowest) {
    rows.push({
      name: t("mix.lowest"),
      detail: formatDayMonth(lowest.date, locale),
      amount: format(lowest.value),
    });
  }

  const from =
    period === "future"
      ? t("bearingMonth.plannedOnly")
      : net
        ? t("bearingMonth.netCaption")
        : source === "bank"
          ? t("bearingMonth.fromBank")
          : source === "reading"
            ? t("bearingMonth.fromReading")
            : t("bearingMonth.fromClose");

  return (
    <>
      <View style={{ gap: 6 }}>
        {rows.map((row) => (
          <PageRow key={row.name} surface={SHEET} {...row} />
        ))}
        <Text variant="muted">{from}</Text>
      </View>
      {accounts && period !== "future" ? (
        <Section
          title={t(
            period === "past"
              ? "bearingMonth.byAccountEnd"
              : "bearingMonth.byAccount",
          )}
          gap={4}
        >
          <View>
            {accounts.map((account) => (
              <PageRow
                key={account.name}
                surface={SHEET}
                name={account.name}
                amount={format(account.amount)}
              />
            ))}
          </View>
        </Section>
      ) : null}
    </>
  );
}
