import { View } from "react-native";

import type { DecidedFeedGroup } from "@finance/core/bank-decided-groups";
import { formatShortDate } from "@finance/core/constants";

import { AskCard } from "@/components/AskCard";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import type { DecidedFeedRow } from "@/lib/review-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

interface RecentlyDecidedProps {
  groups: DecidedFeedGroup<DecidedFeedRow>[];
  pending: boolean;
  onChangeCategory: (group: DecidedFeedGroup<DecidedFeedRow>) => void;
  onUndo: (group: DecidedFeedGroup<DecidedFeedRow>) => void;
}

/**
 * What the review decided lately, so a decision can be taken back.
 *
 * Read from the database rather than remembered by the sheet, which is the
 * difference from the phone's earlier "decided just now" list: closing the
 * sheet, or the app, no longer closes the door on a card payment filed in
 * the wrong place. One line per decision — a shop filed with one answer
 * comes back with one press.
 */
export function RecentlyDecided({
  groups,
  pending,
  onChangeCategory,
  onUndo,
}: RecentlyDecidedProps) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();

  if (groups.length === 0) {
    return null;
  }

  return (
    <Section title={t("inbox.recentlyDecided")} detail={t("inbox.putOneBack")}>
      <View className="gap-2">
        {groups.map((group) => {
          const leftOut =
            group.count === 1
              ? t("inbox.leftOut")
              : t("inboxGroups.leftOut", { count: group.count });
          const outcome =
            group.status === "ignored"
              ? leftOut
              : [
                  group.count > 1
                    ? t("inboxGroups.entries", { count: group.count })
                    : null,
                  group.rows[0]!.categoryName ?? t("inbox.inYourLedger"),
                ]
                  .filter(Boolean)
                  .join(", ");
          return (
            <AskCard
              key={group.key}
              name={group.name}
              amount={`${group.direction === "in" ? "+" : "−"}${formatEuro(group.total)}`}
              income={group.direction === "in"}
              details={[
                outcome.charAt(0).toLocaleUpperCase(locale) + outcome.slice(1),
                formatShortDate(group.lastOn, locale),
              ]}
              answers={
                <>
                  {group.status === "imported" ? (
                    <Button
                      label={t("inbox.changeCategory")}
                      accessibilityLabel={`${t("inbox.changeCategory")}, ${group.name}`}
                      variant="secondary"
                      size="sm"
                      disabled={pending}
                      onPress={() => onChangeCategory(group)}
                    />
                  ) : null}
                  <Button
                    label={t("inbox.undo")}
                    accessibilityLabel={`${t("inbox.undo")}, ${group.name}`}
                    variant="secondary"
                    size="sm"
                    disabled={pending}
                    onPress={() => onUndo(group)}
                  />
                </>
              }
            />
          );
        })}
      </View>
    </Section>
  );
}
