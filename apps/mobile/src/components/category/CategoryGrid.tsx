import { View } from "react-native";
import type { CategoryCard } from "@finance/core/category-screen";
import type { Key } from "@finance/core/i18n/t";
import type { CategoryType } from "@finance/core/types/database";

import { KIND_FILL } from "@/components/add/kind-ink";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";

/** The four groups, in the order money moves through them. */
const GROUPS: { type: CategoryType; labelKey: Key }[] = [
  { type: "expense", labelKey: "categoryScreen.groupExpense" },
  { type: "income", labelKey: "categoryScreen.groupIncome" },
  { type: "savings", labelKey: "categoryScreen.groupSavings" },
  { type: "investment", labelKey: "categoryScreen.groupInvestment" },
];

/** Every category's run at once, two to a row; pressed, one opens. */
export function CategoryGrid({
  cards,
  onOpen,
}: {
  cards: CategoryCard[];
  onOpen: (categoryId: string) => void;
}) {
  const t = useT();
  const from = firstDrawn(cards);
  return (
    <>
      {GROUPS.map(({ type, labelKey }) => {
        const group = cards.filter((card) => card.history.type === type);
        return group.length === 0 ? null : (
          <Section key={type} title={t(labelKey)}>
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {group.map((card) => (
                <CategoryTile
                  key={card.history.categoryId}
                  card={card}
                  from={from}
                  onOpen={onOpen}
                />
              ))}
              {/* An odd last tile keeps its half, so it does not stretch
                  into a different shape from the rest. */}
              {group.length % 2 === 1 ? <View style={HALF} /> : null}
            </View>
          </Section>
        );
      })}
    </>
  );
}

/** Months a tile always draws, however short the history. */
const LEAST_MONTHS = 6;

/**
 * The first month any category has something in. The ones before it are left
 * out of every tile alike, so a young account's bars fill their tile rather
 * than crowd its right-hand side.
 */
function firstDrawn(cards: CategoryCard[]): number {
  return cards.reduce((first, { drawn }) => {
    const begins = drawn.findIndex((point) => !point.empty);
    const latest = Math.max(0, drawn.length - LEAST_MONTHS);
    return Math.min(first, begins < 0 ? latest : begins, latest);
  }, Infinity);
}

/** Half the row, less the gap: two fill it and a third goes under. */
const HALF = { flexGrow: 1, flexBasis: "45%" } as const;

/**
 * One category's run, small enough that twenty fit on a screen. Scaled
 * against its own months rather than every category's, so what shows is the
 * shape of this run, not that the rent is bigger than the coffee.
 */
function CategoryTile({
  card,
  from,
  onOpen,
}: {
  card: CategoryCard;
  /** The first month to draw. */
  from: number;
  onOpen: (categoryId: string) => void;
}) {
  const t = useT();
  const formatMoney = useFormatCurrency();
  const { history, normal } = card;
  const drawn = card.drawn.slice(from);
  const peak = drawn.reduce((max, point) => Math.max(max, point.total), 0) || 1;

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={t("categoryScreen.open", { name: history.name })}
      onPress={() => onOpen(history.categoryId)}
      className="justify-between gap-3 rounded-card bg-well p-4"
      style={HALF}
    >
      <View className="gap-0.5">
        <Text
          numberOfLines={2}
          // Half a screen wide: any larger and a long word breaks in two.
          maxFontSizeMultiplier={1.15}
          className="font-medium"
        >
          {history.name}
        </Text>
        <PrivateAmount
          numberOfLines={1}
          adjustsFontSizeToFit
          className="text-sm text-muted-foreground"
        >
          {formatMoney(normal)}
        </PrivateAmount>
      </View>
      <View className="h-12 flex-row items-end" style={{ gap: 3 }}>
        {drawn.map((point) => (
          <View
            key={point.monthKey}
            className={point.empty ? "flex-1 bg-hairline-strong" : "flex-1"}
            style={{
              borderRadius: 2,
              height: point.empty
                ? 2
                : `${Math.max((point.total / peak) * 100, 5)}%`,
              backgroundColor: point.empty
                ? undefined
                : KIND_FILL[history.type],
            }}
          />
        ))}
      </View>
    </Press>
  );
}
