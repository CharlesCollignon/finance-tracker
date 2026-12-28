import { useRouter } from "expo-router";
import { View } from "react-native";

import type { CategoryFacts } from "@finance/core/category-facts";
import type { CategoryRead as CategoryReadValue } from "@finance/core/category-read";
import type {
  CategoryCard,
  PanelTransaction,
} from "@finance/core/category-screen";
import { capitalised, formatDayMonth } from "@finance/core/constants";
import type { Locale } from "@finance/core/i18n/locale";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { KIND_FILL } from "@/components/add/kind-ink";
import { BarSeries } from "@/components/charts/BarSeries";
import { PageRow } from "@/components/pages/parts";
import { EntrySheet, FigureValue } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useScreenMonth } from "@/providers/MonthProvider";
import { useThemeColors } from "@/theme/useThemeColors";

import { CategoryRead } from "./CategoryRead";

/**
 * One category, opened in a sheet — the web's `CategoryPanel`. Holds every
 * finding for this category rather than only the one that reached the band,
 * because the band is a shortlist and this is the whole answer.
 */
export function CategoryPanel({
  card,
  behind,
  behindMonthKey,
  behindMonthLabel,
  onClose,
  read,
  readFacts,
  readLocale,
  readThin,
  readWritesLeft,
  readWritable,
  readAccount,
  readWriterBrand,
  readModel,
}: {
  card: CategoryCard;
  behind: PanelTransaction[];
  /** The month `behind` belongs to, as `YYYY-MM`: where the Ledger opens. */
  behindMonthKey: string;
  behindMonthLabel: string;
  onClose: () => void;
  read: CategoryReadValue | null;
  readFacts: CategoryFacts | null;
  readLocale: Locale;
  readThin: boolean;
  readWritesLeft: number;
  readWritable: boolean;
  readAccount: boolean;
  readWriterBrand: string;
  readModel: string | null;
}) {
  const t = useT();
  const locale = useLocale();
  const formatMoney = useFormatCurrency();
  const colors = useThemeColors();
  const router = useRouter();
  const { setMonth } = useScreenMonth();
  const { history, normal, drawn, findings } = card;

  return (
    <EntrySheet
      onClose={onClose}
      title={history.name}
      closeLabel={t("categoryScreen.close")}
    >
      <FigureValue
        value={formatMoney(normal)}
        ink={colors.foreground}
        caption={t(
          history.periodShifted ? "mix.normalPeriod" : "mix.normalMonth",
        )}
      />

      <View className="gap-8 pt-5">
        <BarSeries
          color={KIND_FILL[history.type]}
          bars={drawn.map((point) => ({
            key: point.monthKey,
            label: point.shortLabel,
            value: point.total,
            empty: point.empty,
          }))}
        />

        {findings.length > 0 || history.periodShifted ? (
          <View className="gap-2">
            {findings.map((finding) => (
              <Text key={finding.id}>
                {capitalised(t(finding.messageKey, finding.params))}
              </Text>
            ))}
            {history.periodShifted ? (
              <Text variant="muted">{t("categoryScreen.periodShifted")}</Text>
            ) : null}
          </View>
        ) : null}

        {behind.length > 0 || behindMonthKey ? (
          <Section
            title={capitalised(behindMonthLabel)}
            gap={4}
            action={
              // The Journal opens on the month this explains.
              behindMonthKey ? (
                <Button
                  label={t("nav.ledger")}
                  variant="secondary"
                  size="sm"
                  accessibilityLabel={t("categoryScreen.seeInLedger")}
                  onPress={() => {
                    const [year, month] = behindMonthKey.split("-").map(Number);
                    onClose();
                    setMonth(year!, month!);
                    router.push("/transactions");
                  }}
                />
              ) : undefined
            }
          >
            {behind.map((entry) => (
              <PageRow
                key={entry.id}
                surface={PHONE_PALETTE.sheet}
                name={entry.note ?? history.name}
                detail={formatDayMonth(entry.occurredOn, locale)}
                amount={formatMoney(entry.amount)}
              />
            ))}
          </Section>
        ) : null}

        <CategoryRead
          categoryId={history.categoryId}
          categoryName={history.name}
          read={read}
          readFacts={readFacts}
          readLocale={readLocale}
          thin={readThin}
          writesLeft={readWritesLeft}
          writable={readWritable}
          account={readAccount}
          writerBrand={readWriterBrand}
          readModel={readModel}
        />
      </View>
    </EntrySheet>
  );
}
