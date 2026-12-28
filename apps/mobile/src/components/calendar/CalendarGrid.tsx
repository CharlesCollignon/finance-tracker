import { Pressable, View } from "react-native";

import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import {
  computeDayTotals,
  formatShortAmount,
  plannedTotals,
  type CalendarDay,
} from "@finance/core/calendar";
import { formatLongDate } from "@finance/core/constants";
import { weekdayShortMondayFirst } from "@finance/core/i18n/calendar-names";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/providers/LocaleProvider";

interface CalendarGridProps {
  weeks: CalendarDay[][];
  byDate: Map<string, TransactionWithCategory[]>;
  plannedByDate: Map<string, PlannedOccurrence[]>;
  selectedDate: string;
  /** The day a finger is on in the strip above, lit as it would be here. */
  litDate?: string | null;
  /**
   * The wallets the bank debits from the account (Bitstack): their buys are
   * money out, where a DCA bought at the broker's is not.
   */
  debited?: ReadonlySet<string>;
  onSelect: (date: string) => void;
}

/** Small enough for seven to a row; shrinks rather than wraps or clips. */
const CELL_AMOUNT = { fontSize: 12, lineHeight: 15 } as const;

function CellAmount({
  sign,
  amount,
  className,
}: {
  sign: "+" | "−";
  amount: number;
  className: string;
}) {
  const locale = useLocale();
  return (
    <PrivateAmount
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.7}
      maxFontSizeMultiplier={1.1}
      className={cn("font-medium", className)}
      style={CELL_AMOUNT}
    >
      {`${sign}${formatShortAmount(amount, locale)}`}
    </PrivateAmount>
  );
}

/**
 * The month as a grid of days, each saying what came in and went out — the
 * web's calendar at phone width.
 *
 * It used to mark a day with a dot, which said that something happened and
 * nothing about what: the day of the rent and the day of a coffee looked the
 * same. The amounts are the web's short form ("+1,2 k", "−84"), without the
 * currency symbol: seven columns leave about forty points a day, and the
 * selected day's detail below carries the full figures. A day with nothing
 * recorded shows what is planned for it, muted — what the day is expected to
 * hold, not what it did.
 *
 * Today's number is on a disc and the day being read is on a ground, so
 * both can be true at once and neither spends the accent on a grid that
 * repeats it forty-two times.
 */
export function CalendarGrid({
  weeks,
  byDate,
  plannedByDate,
  selectedDate,
  litDate = null,
  debited,
  onSelect,
}: CalendarGridProps) {
  const t = useT();
  const locale = useLocale();

  return (
    // Edge to edge and without a rule: the space between the days divides
    // them, and only the day being read has a ground.
    <View className="-mx-2">
      <View className="flex-row">
        {weekdayShortMondayFirst(locale).map((name, index) => (
          <Text
            key={`${name}-${index}`}
            numberOfLines={1}
            className="flex-1 pb-2 text-center text-xs font-medium text-muted-foreground"
          >
            {/* The initial, as the web's grid shows at this width. */}
            {name.charAt(0).toUpperCase()}
          </Text>
        ))}
      </View>

      {weeks.map((week, weekIndex) => (
        <View
          key={weekIndex}
          className="flex-row"
        >
          {week.map((day, dayIndex) => {
            const totals = computeDayTotals(
              byDate.get(day.date) ?? [],
              debited,
            );
            const planned =
              totals.count === 0 && day.isCurrentMonth
                ? plannedTotals(plannedByDate.get(day.date) ?? [], debited)
                : null;
            const selected = day.date === selectedDate;

            return (
              <Pressable
                key={day.date}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={t("calendarView.dayLabel", {
                  day: formatLongDate(day.date, locale),
                  entries:
                    totals.count > 0
                      ? t("ledger.entryCount", { count: totals.count })
                      : planned
                        ? t("ledger.planned")
                        : t("calendarView.noTransactions"),
                })}
                onPress={() => onSelect(day.date)}
                className={cn(
                  "min-h-[70px] flex-1 items-center rounded-control px-0.5 pb-1.5 pt-1",
                  selected && "bg-secondary",
                  // Lit from the strip above, as the finger would.
                  !selected && day.date === litDate && "bg-well",
                )}
              >
                <View
                  className={cn(
                    "h-8 min-w-8 items-center justify-center rounded-full px-1",
                    day.isToday && "bg-foreground",
                  )}
                >
                  <Text
                    maxFontSizeMultiplier={1.2}
                    className={cn(
                      "text-base font-medium",
                      day.isToday
                        ? "text-background"
                        : !day.isCurrentMonth && "text-muted-foreground",
                    )}
                  >
                    {String(day.day)}
                  </Text>
                </View>
                <View className="mt-auto items-center self-stretch">
                  {totals.income > 0 ? (
                    <CellAmount
                      sign="+"
                      amount={totals.income}
                      className="text-success"
                    />
                  ) : null}
                  {totals.outflow > 0 ? (
                    <CellAmount
                      sign="−"
                      amount={totals.outflow}
                      className="text-foreground"
                    />
                  ) : null}
                  {planned && planned.income > 0 ? (
                    <CellAmount
                      sign="+"
                      amount={planned.income}
                      className="text-muted-foreground"
                    />
                  ) : null}
                  {planned && planned.outflow > 0 ? (
                    <CellAmount
                      sign="−"
                      amount={planned.outflow}
                      className="text-muted-foreground"
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
