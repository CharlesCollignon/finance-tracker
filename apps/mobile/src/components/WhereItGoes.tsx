import { View } from "react-native";
import type { AllocationKind, RecurringRollup } from "@finance/core/recurring-rollup";
import { allocationSegments } from "@finance/core/recurring-rollup";
import type { CategoryType } from "@finance/core/types/database";

import { KIND_FILL } from "@/components/add/kind-ink";
import { usePlanMoney } from "@/components/plan/format";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { figureStyle } from "@/theme/pages";
import { COLORS, RADIUS } from "@/theme/tokens";

/** Income first, as on the web: it is what the other three are paid from. */
export const RECURRING_KINDS: readonly CategoryType[] = [
  "income",
  "expense",
  "savings",
  "investment",
];

export const RECURRING_KIND_KEYS = {
  income: "allocation.income",
  expense: "allocation.expenses",
  savings: "allocation.savings",
  investment: "allocation.investments",
} as const;

const LEFT_FILL = `${COLORS.foreground}2e`;
const fillOf = (kind: AllocationKind): string =>
  kind === "left" ? LEFT_FILL : KIND_FILL[kind];

/**
 * Where a month's income goes: one bar in its real proportions, then what
 * each kind comes to, in tiles that open its list under them. The bar's
 * colours are named by the dot on each tile; what is left is the figure at
 * the top of the screen and has none.
 */
export function WhereItGoes({
  rollup,
  value,
  onChange,
}: {
  rollup: RecurringRollup;
  value: CategoryType;
  onChange: (kind: CategoryType) => void;
}) {
  const t = useT();
  const { whole, shown } = usePlanMoney();
  const segments = allocationSegments(rollup);

  return (
    <View style={{ gap: 16 }}>
      {segments.length > 0 ? (
        // Hidden from screen readers: the tiles say the same in words.
        <View
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={{ height: 28, flexDirection: "row", gap: 3 }}
        >
          {segments.map((segment) => (
            <View
              key={segment.kind}
              style={{
                flex: segment.share,
                minWidth: 6,
                borderRadius: 8,
                backgroundColor: fillOf(segment.kind),
              }}
            />
          ))}
        </View>
      ) : null}

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("charges.kindOfCharge")}
        className="-m-1 flex-row flex-wrap"
      >
        {RECURRING_KINDS.map((kind) => {
          const selected = kind === value;
          const ink = selected ? COLORS.background : COLORS.foreground;
          return (
            <View key={kind} className="w-1/2 p-1">
              <Press
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => {
                  if (!selected) {
                    onChange(kind);
                  }
                }}
                style={{
                  minHeight: 84,
                  borderRadius: RADIUS.card,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  justifyContent: "center",
                  gap: 4,
                  backgroundColor: selected
                    ? COLORS.foreground
                    : `${COLORS.foreground}12`,
                }}
              >
                <View className="flex-row items-center gap-2">
                  <View
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 5,
                      backgroundColor: KIND_FILL[kind],
                    }}
                  />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                    maxFontSizeMultiplier={1.15}
                    className="shrink font-medium"
                    style={{ fontSize: 14, color: ink }}
                  >
                    {t(RECURRING_KIND_KEYS[kind])}
                  </Text>
                </View>
                <PrivateAmount
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                  style={[figureStyle(26), { color: ink }]}
                >
                  {whole(rollup.byType[kind])}
                </PrivateAmount>
              </Press>
            </View>
          );
        })}
      </View>

      {rollup.deployed > 0 ? (
        <Text variant="muted">
          {t("mix.boughtBesides", { amount: shown(rollup.deployed) })}
        </Text>
      ) : null}
    </View>
  );
}
