import { monthShort } from "@finance/core/i18n/calendar-names";

import { BarSeries } from "@/components/charts/BarSeries";
import { usePlanMoney } from "@/components/plan/format";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import type { ClosedMonthRow } from "@/lib/queries";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useThemeColors } from "@/theme/useThemeColors";

const MAX_BARS = 12;

/**
 * « Vos mois »: what each closed month kept, as bars, the best of them lit.
 * Under them, the way into the closes' detail and settings — the reading day
 * and the allowance — which only mean anything next to the months they
 * shape.
 */
export function MonthsCard({
  history,
  onOpenDetails,
}: {
  /** Newest first, as the overview returns it. */
  history: ClosedMonthRow[];
  onOpenDetails: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const { shown } = usePlanMoney();

  const bars = history
    .filter((row) => row.kept !== null)
    .slice(0, MAX_BARS)
    .reverse()
    .map((row) => ({
      key: row.monthKey,
      label: monthShort(Number(row.monthKey.slice(5, 7)), locale),
      name: row.label,
      value: row.kept!,
    }));
  const best = bars.reduce<(typeof bars)[number] | null>(
    (top, bar) => (bar.value > (top?.value ?? 0) ? bar : top),
    null,
  );

  return (
    <Section title={t("futurePlan.monthsTitle")}>
      {bars.length > 0 ? (
        <BarSeries
          bars={bars}
          color={colors.primary}
          lit={best?.key}
          height={112}
          caption={
            best
              ? t("futurePlan.monthsBest", {
                  month: best.name,
                  amount: shown(best.value),
                })
              : undefined
          }
        />
      ) : null}
      <Button
        label={t("planPhone.closeDetails")}
        variant="secondary"
        className="self-start"
        onPress={onOpenDetails}
      />
    </Section>
  );
}
