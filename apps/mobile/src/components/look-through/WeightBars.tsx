import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { formatWeightShare } from "@finance/core/look-through";
import Ionicons from "@expo/vector-icons/Ionicons";

import { type Locale } from "@finance/core/i18n/locale";

import { KIND_FILL, withAlpha } from "@/components/add/kind-ink";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useLocale } from "@/providers/LocaleProvider";
import { COLORS, ICON } from "@/theme/tokens";

export interface WeightBarRow {
  id: string;
  label: string;
  /** Share of the whole, 0–1. */
  weight: number;
  /** Drawn before the label — a flag, for a country. */
  mark?: string | null;
}

interface WeightBarsProps {
  rows: WeightBarRow[];
  /** How many rows get their own line before the rest are pooled. */
  limit?: number;
  /** Words for the pooled remainder — "4 more countries". */
  restLabel: (count: number) => string;
  showRestLabel: string;
  hideRestLabel: string;
}

/**
 * A weighting, as a list of bars — the web's `WeightBars`, on a phone.
 *
 * One colour, because every row carries its own name; the longest bar is the
 * full width rather than the bar being a share of 100%, so a portfolio that is
 * 12% Japan at most is not a column of slivers. Everything past `limit` pools
 * into one row that unfolds the names behind it in place.
 */
export function WeightBars({
  rows,
  limit = 6,
  restLabel,
  showRestLabel,
  hideRestLabel,
}: WeightBarsProps) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  if (rows.length === 0) {
    return null;
  }

  const sorted = [...rows].sort((left, right) => right.weight - left.weight);
  const head = sorted.slice(0, limit);
  const rest = sorted.slice(limit);
  const restWeight = rest.reduce((sum, row) => sum + row.weight, 0);
  const pooled = restWeight > 0.001;

  const largest = Math.max(
    ...head.map((row) => row.weight),
    pooled ? restWeight : 0,
    0.0001,
  );

  return (
    <View className="gap-1.5">
      {head.map((row) => (
        <Row key={row.id} row={row} largest={largest} locale={locale} />
      ))}
      {pooled ? (
        <>
          <Press
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            accessibilityHint={open ? hideRestLabel : showRestLabel}
            onPress={() => setOpen((was) => !was)}
          >
            <Row
              row={{
                id: "rest",
                label: restLabel(rest.length),
                weight: restWeight,
              }}
              largest={largest}
              locale={locale}
              mark={
                <Ionicons
                  name={open ? "chevron-up" : "chevron-down"}
                  size={ICON.sm}
                  color={COLORS.mutedForeground}
                />
              }
            />
          </Press>
          {open
            ? rest.map((row) => (
                <Row key={row.id} row={row} largest={largest} locale={locale} />
              ))
            : null}
        </>
      ) : null}
    </View>
  );
}

/** One share: a bar as long as it is, its name and its figure on it. */
function Row({
  row,
  largest,
  locale,
  mark,
}: {
  row: WeightBarRow;
  largest: number;
  locale: Locale;
  /** After the name: whether the rest is unfolded. */
  mark?: ReactNode;
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${row.label}, ${formatWeightShare(row.weight, locale)}`}
      className="min-h-[52px] flex-row items-center gap-3 overflow-hidden rounded-control bg-well px-4 py-2"
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${Math.min(100, (row.weight / largest) * 100)}%`,
          backgroundColor: withAlpha(KIND_FILL.investment, 0.55),
        }}
      />
      {row.mark ? <Text className="text-lg">{row.mark}</Text> : null}
      <Text className="min-w-0 shrink font-medium">{row.label}</Text>
      {mark}
      <Text className="ml-auto pl-2 font-semibold tabular-nums">
        {formatWeightShare(row.weight, locale)}
      </Text>
    </View>
  );
}
