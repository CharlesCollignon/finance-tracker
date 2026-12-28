import { useState } from "react";
import { useWindowDimensions, View } from "react-native";

import { formatSignedPercentOf } from "@finance/core/constants";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { quarterLabel } from "@finance/core/property";
import type { PriceHistory } from "@finance/core/property-history";

import { Curve } from "@/components/pages/Curve";
import { PageRow } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Bleed, Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useLocale, useT } from "@/providers/LocaleProvider";

const { sheet, property } = PHONE_PALETTE;
const CURVE = 150;

/**
 * A property's price history — the web's `PriceHistoryCard`, from the same
 * core reading: what its area's prices have done to its purchase price,
 * quarter by quarter. One figure, the move since the purchase, over the line
 * that makes it, then what was paid, what that is at today's prices, and the
 * estimated value when it comes from somewhere else.
 *
 * The figure is not coloured: it is a fact about the area, not a result.
 */
export function PriceHistorySection({ history }: { history: PriceHistory }) {
  const t = useT();
  const locale = useLocale();
  const { width } = useWindowDimensions();
  const { whole, shown } = usePlanMoney();
  const [active, setActive] = useState<number | null>(null);
  const { points } = history;
  const first = points[0]!;
  const last = points.at(-1)!;
  const read = active === null ? last : (points[active] ?? last);
  const change = formatSignedPercentOf(history.change, locale);
  const since = t("property.historySince", {
    quarter: quarterLabel(first.quarter, locale),
  });

  return (
    <Section title={t("property.historyTitle")} detail={since}>
      <View className="flex-row items-end justify-between gap-4">
        <Text variant="figure">{change}</Text>
        {/* What the finger is on; today's point while it is nowhere. */}
        <View className="items-end" accessibilityLiveRegion="polite">
          <PrivateAmount className="text-lg font-semibold">
            {whole(read.value)}
          </PrivateAmount>
          <Text variant="muted">{quarterLabel(read.quarter, locale)}</Text>
        </View>
      </View>

      <Bleed style={{ height: CURVE }}>
        <Curve
          values={points.map((point) => point.value)}
          known={points.length - 1}
          width={width}
          height={CURVE}
          ink={property.ground}
          active={active}
          onActive={setActive}
          label={`${t("property.historyChartLabel")}. ${since}. ${change}`}
          reading={`${quarterLabel(read.quarter, locale)}. ${shown(read.value)}`}
        />
      </Bleed>

      <View>
        <PageRow
          surface={sheet}
          name={t("property.historyPaid")}
          amount={whole(history.paid)}
        />
        <PageRow
          surface={sheet}
          name={t("property.historyCarried", {
            quarter: quarterLabel(last.quarter, locale),
          })}
          amount={whole(history.carried)}
        />
        {history.estimate ? (
          <PageRow
            surface={sheet}
            name={t(
              history.estimate.kind === "market"
                ? "property.historyEstimateMarket"
                : "property.historyEstimateOwn",
            )}
            amount={whole(history.estimate.value)}
          />
        ) : null}
        {history.peak ? (
          <PageRow
            surface={sheet}
            name={t("property.historyPeak")}
            detail={quarterLabel(history.peak.quarter, locale)}
            amount={whole(history.peak.value)}
          />
        ) : null}
      </View>

      <Text variant="muted">
        {history.startsLate
          ? `${t("property.historyStartsLate", { quarter: quarterLabel(first.quarter, locale) })} `
          : ""}
        {t("property.historyLead")} {t("property.historyNote")}
      </Text>
    </Section>
  );
}
