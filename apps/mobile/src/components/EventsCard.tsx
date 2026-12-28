import { useMemo } from "react";
import { View } from "react-native";

import { formatSigned } from "@finance/core/amount-sign";
import { ENVELOPE_SHORT_KEYS } from "@finance/core/future-plan";
import {
  summariseEvents,
  type InvestmentEvent,
} from "@finance/core/investment-events";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { PageRow } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";

const SHEET = PHONE_PALETTE.sheet;

/**
 * « Dividendes et plus-values réalisées » — the web's card: what the
 * wallets' operations add up to, by year and wrapper. Each sale against
 * the oldest purchases of the same line still held (first in, first out,
 * as the tax office reads a PEA or a CTO), the dividends received, the
 * fees taken; a sale whose purchases are not all recorded says so.
 */
export function EventsCard({ events }: { events: InvestmentEvent[] }) {
  const t = useT();
  const formatEuro = useFormatCurrency();
  const { shown } = usePlanMoney();
  const summary = useMemo(() => summariseEvents(events), [events]);

  return (
    <Section title={t("events.cardTitle")}>
      {summary.years.map((year) => {
        const gains = summary.gains.filter((row) => row.year === year);
        const dividends = summary.dividends.filter((row) => row.year === year);
        const fees = summary.fees.filter((row) => row.year === year);
        const uncovered = gains.reduce(
          (sum, row) => sum + row.uncoveredSells,
          0,
        );
        return (
          <View key={year}>
            <Text className="pb-1 font-semibold">{String(year)}</Text>
            {gains.map((row) => (
              <PageRow
                key={`gain-${row.wallet}`}
                surface={SHEET}
                name={t("events.gains")}
                detail={t("mix.soldFor", {
                  wallet: t(ENVELOPE_SHORT_KEYS[row.wallet]),
                  proceeds: shown(row.proceeds),
                  basis: shown(row.basis),
                })}
                amount={formatSigned(row.gain, formatEuro)}
                gain={row.gain > 0}
              />
            ))}
            {dividends.map((row) => (
              <PageRow
                key={`dividend-${row.wallet}`}
                surface={SHEET}
                name={t("events.dividends")}
                detail={t(ENVELOPE_SHORT_KEYS[row.wallet])}
                amount={formatSigned(row.amount, formatEuro)}
                gain
              />
            ))}
            {fees.map((row) => (
              <PageRow
                key={`fee-${row.wallet}`}
                surface={SHEET}
                name={t("events.fees")}
                detail={t(ENVELOPE_SHORT_KEYS[row.wallet])}
                amount={formatSigned(-row.amount, formatEuro)}
              />
            ))}
            {uncovered > 0 ? (
              <Text variant="muted">
                {t("events.uncovered", { count: uncovered })}
              </Text>
            ) : null}
          </View>
        );
      })}
      <Text variant="muted">
        {summary.years.length === 0
          ? t("events.cardEmpty")
          : t("events.cardBody")}
      </Text>
    </Section>
  );
}
