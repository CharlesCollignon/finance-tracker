import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import type { FeedGroup } from "@finance/core/bank-inbox-groups";
import { formatDayMonth, formatShortDate } from "@finance/core/constants";
import type { Category } from "@finance/core/types/database";

import { AskCard, AskLine } from "@/components/AskCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { cn } from "@/lib/cn";
import type { PendingFeedRow } from "@/lib/queries";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

type Group = FeedGroup<PendingFeedRow>;

interface ReviewGroupCardProps {
  group: Group;
  categories: Category[];
  /** The category chosen for the group, or for one of its rows, by key. */
  choices: Record<string, string>;
  expanded: boolean;
  onToggle: () => void;
  /** Open the category list for the group (`key` = group key) or a row. */
  onChoose: (key: string, title: string) => void;
  onFile: () => void;
  onLeaveOut: () => void;
  onFileRow: (row: PendingFeedRow) => void;
  onLeaveOutRow: (row: PendingFeedRow) => void;
  /**
   * « Toujours ranger ici »: whether filing the group also writes a rule
   * with these words (migration 077), and the words it would hold. Absent
   * for a mixed group, whose rows disagree on what the shop is.
   */
  always?: { on: boolean; words: string; onToggle: () => void };
}

/** The button that shows, and opens, the category a decision will use. */
function CategoryButton({
  category,
  label,
  onPress,
}: {
  category: Category | undefined;
  label: string;
  onPress: () => void;
}) {
  const t = useT();
  const colors = useThemeColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={category?.name}
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 rounded-control bg-well px-3 py-2"
    >
      {category ? <CategoryIcon icon={category.icon} /> : null}
      <Text
        className={cn(
          "min-w-0 flex-1",
          category ? "font-medium" : "pl-1 text-muted-foreground",
        )}
      >
        {category?.name ?? t("inboxGroups.whichCategory")}
      </Text>
      <Ionicons
        name="chevron-down"
        size={ICON.md}
        color={colors.mutedForeground}
      />
    </Press>
  );
}

/**
 * One shop's waiting rows, answered together — the web review's group, at
 * phone width. A shop already filed more than one way opens row by row,
 * because one answer for all of it would be a guess.
 */
export function ReviewGroupCard({
  group,
  categories,
  choices,
  expanded,
  onToggle,
  onChoose,
  onFile,
  onLeaveOut,
  onFileRow,
  onLeaveOutRow,
  always,
}: ReviewGroupCardProps) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const single = group.count === 1;
  const only = group.rows[0]!;
  const entries = t("inboxGroups.entries", { count: group.count });
  const chosen = choices[group.key] ?? group.suggestedCategoryId ?? "";
  const category = categories.find((option) => option.id === chosen);
  const range =
    group.firstOn === group.lastOn
      ? formatDayMonth(group.firstOn, locale)
      : `${formatDayMonth(group.firstOn, locale)} – ${formatDayMonth(group.lastOn, locale)}`;

  const signed = (direction: "in" | "out", amount: number) =>
    `${direction === "in" ? "+" : "−"}${formatEuro(amount)}`;

  return (
    <AskCard
      label={t("inboxGroups.groupLabel", {
        name: group.name,
        entries,
        amount: formatEuro(group.total),
      })}
      name={group.name}
      amount={signed(group.direction, group.total)}
      income={group.direction === "in"}
      details={
        single
          ? [formatShortDate(only.occurredOn, locale), only.why]
          : [
              `${entries}, ${range}`,
              group.mixed ? t("inboxGroups.mixed") : null,
            ]
      }
      answers={
        <>
          <Button
            label={single ? t("inbox.add") : t("inboxGroups.fileAll")}
            className="grow"
            disabled={!chosen}
            onPress={onFile}
          />
          <Button
            label={single ? t("inbox.leaveOut") : t("inboxGroups.leaveOutAll")}
            variant="secondary"
            className="grow"
            onPress={onLeaveOut}
          />
        </>
      }
      under={
        <>
          {always ? (
            <ToggleRow
              label={t("rules.always")}
              hint={t("rules.alwaysHint", { words: always.words })}
              value={always.on}
              onChange={always.onToggle}
            />
          ) : null}
          {single ? null : (
            <Button
              label={
                expanded ? t("inboxGroups.hideRows") : t("inboxGroups.showRows")
              }
              variant="secondary"
              size="sm"
              className="self-start"
              accessibilityState={{ expanded }}
              onPress={onToggle}
            />
          )}
          {expanded && !single
            ? group.rows.map((row) => {
                const rowChoice = choices[row.id] ?? "";
                const name = row.counterparty?.trim() || row.note;
                return (
                  <View key={row.id} className="gap-3 pt-3">
                    <AskLine
                      name={name}
                      amount={signed(row.direction, row.amount)}
                      income={row.direction === "in"}
                      details={[
                        formatShortDate(row.occurredOn, locale),
                        row.why,
                      ]}
                    />
                    <CategoryButton
                      category={categories.find(
                        (option) => option.id === rowChoice,
                      )}
                      label={t("inboxGroups.whichCategory")}
                      onPress={() => onChoose(row.id, name)}
                    />
                    <View className="flex-row flex-wrap gap-2">
                      <Button
                        label={t("inbox.add")}
                        size="sm"
                        className="grow"
                        disabled={!rowChoice}
                        onPress={() => onFileRow(row)}
                      />
                      <Button
                        label={t("inbox.leaveOut")}
                        variant="secondary"
                        size="sm"
                        className="grow"
                        onPress={() => onLeaveOutRow(row)}
                      />
                    </View>
                  </View>
                );
              })
            : null}
        </>
      }
    >
      <CategoryButton
        category={category}
        label={t("inboxGroups.whichCategory")}
        onPress={() => onChoose(group.key, group.name)}
      />
    </AskCard>
  );
}
