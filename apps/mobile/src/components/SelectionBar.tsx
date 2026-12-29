import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { groupCategoriesByType } from "@finance/core/categories";
import {
  describeSelectionDeletion,
  describeSelectionMove,
  type MoveEffect,
  type SelectionSummary,
} from "@finance/core/selection";
import type { Category } from "@finance/core/types/database";

import { CategoryGlyph } from "@/components/CategoryIcon";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { DOCK_HEIGHT } from "@/theme/chrome";
import { useThemeColors } from "@/theme/useThemeColors";
import { ICON } from "@/theme/tokens";
import { useLocale, useT } from "@/providers/LocaleProvider";

/** Tall enough to browse, short enough to leave the warning on screen. */
const PICKER_MAX_HEIGHT = 220;

interface SelectionBarProps {
  summary: SelectionSummary;
  pending: boolean;
  onCancel: () => void;
  onDelete: () => void;
  categories: Category[];
  planMove: (categoryId: string) => MoveEffect | null;
  onMove: (categoryId: string) => void;
}

/**
 * The bar that appears once rows are selected.
 *
 * Floats above the dock rather than sitting in the list, because the
 * selection is made by scrolling and the action has to stay reachable from
 * wherever the user stopped. Deleting is behind a second press: it cannot be
 * undone, and on a list of checkboxes a stray tap is easy.
 *
 * Moving is not behind one, for the reason the web twin gives: a move is
 * undone by moving back. The exception is a move that changes the category
 * type, which rewrites the totals of every past month it touches.
 *
 * The picker is a list inside the bar rather than a sheet, which is the one
 * place this departs from the house pattern. A sheet would cover the sentence
 * saying which merchants the move will not teach, and that sentence is the
 * reason the picker has a warning at all.
 */
export function SelectionBar({
  summary,
  pending,
  onCancel,
  onDelete,
  categories,
  planMove,
  onMove,
}: SelectionBarProps) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const [confirming, setConfirming] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [target, setTarget] = useState("");

  if (summary.count === 0) {
    return null;
  }

  const groups = groupCategoriesByType(categories, { locale });
  const effect = target ? planMove(target) : null;
  const moveNote = effect
    ? describeSelectionMove(
        effect,
        summary,
        categories.find((category) => category.id === target)?.name ?? "",
        locale,
      )
    : null;
  const needsConfirm = (effect?.typeChanges ?? 0) > 0;

  function close() {
    setChoosing(false);
    setTarget("");
  }

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        bottom: DOCK_HEIGHT + insets.bottom + 12,
      }}
    >
      <View
        accessibilityRole="summary"
        accessibilityLabel={t("selectionBar.regionMobile", {
          count: summary.count,
        })}
        // No shadow, as everywhere: a lighter ground lifts it off the rows.
        className="gap-4 rounded-card bg-secondary p-card"
      >
        {confirming ? (
          <>
            <Text>{describeSelectionDeletion(summary, locale)}</Text>
            <View className="flex-row flex-wrap gap-2">
              <Button
                label={
                  pending
                    ? t("selectionBar.deleting")
                    : t("selectionBar.confirmDelete")
                }
                variant="danger"
                className="grow"
                disabled={pending}
                onPress={onDelete}
              />
              <Button
                label={t("selectionBar.cancel")}
                variant="secondary"
                className="grow"
                disabled={pending}
                onPress={() => setConfirming(false)}
              />
            </View>
          </>
        ) : choosing ? (
          <>
            <Text className="text-lg font-semibold">
              {t("selectionBar.moveTo", { count: summary.count })}
            </Text>

            <ScrollView
              style={{ maxHeight: PICKER_MAX_HEIGHT }}
              keyboardShouldPersistTaps="handled"
            >
              {groups.map((group) => (
                <View key={group.type}>
                  <Text variant="label" className="pb-1 pt-3">
                    {group.label}
                  </Text>
                  {group.categories.map((category) => {
                    const chosen = target === category.id;
                    return (
                      <Press
                        key={category.id}
                        feel="row"
                        accessibilityRole="button"
                        accessibilityState={{ selected: chosen }}
                        disabled={pending}
                        onPress={() => setTarget(category.id)}
                        className="min-h-12 flex-row items-center gap-3"
                      >
                        <CategoryGlyph
                          icon={category.icon}
                          color={colors.foreground}
                          size={ICON.md}
                        />
                        <Text
                          className={cn(
                            "min-w-0 flex-1",
                            chosen && "font-semibold",
                          )}
                        >
                          {category.name}
                        </Text>
                        {chosen ? (
                          <Ionicons
                            name="checkmark"
                            size={ICON.lg}
                            color={colors.foreground}
                          />
                        ) : null}
                      </Press>
                    );
                  })}
                </View>
              ))}
            </ScrollView>

            {moveNote ? <Text variant="muted">{moveNote}</Text> : null}

            <View className="flex-row flex-wrap gap-2">
              <Button
                label={
                  pending
                    ? t("selectionBar.moving")
                    : needsConfirm
                      ? t("selectionBar.confirmMove")
                      : t("selectionBar.move")
                }
                className="grow"
                disabled={pending || !target}
                onPress={() => {
                  onMove(target);
                  close();
                }}
              />
              <Button
                label={t("selectionBar.cancel")}
                variant="secondary"
                className="grow"
                disabled={pending}
                onPress={close}
              />
            </View>
          </>
        ) : (
          <>
            <View className="flex-row items-start gap-3">
              <View className="min-w-0 flex-1 gap-0.5">
                <View className="flex-row flex-wrap items-baseline gap-x-3">
                  <Text className="text-lg font-semibold">
                    {t("selectionBar.countSelected", { count: summary.count })}
                  </Text>
                  {summary.total > 0 ? (
                    <PrivateAmount
                      numberOfLines={1}
                      className="text-base text-muted-foreground"
                    >
                      {formatEuro(summary.total)}
                    </PrivateAmount>
                  ) : null}
                </View>
                {summary.recurringCount > 0 ? (
                  <Text variant="muted">
                    {t("selectionBar.fromRecurring", {
                      count: summary.recurringCount,
                    })}
                  </Text>
                ) : null}
              </View>
              <Press
                accessibilityRole="button"
                accessibilityLabel={t("selectionBar.clear")}
                hitSlop={12}
                disabled={pending}
                onPress={onCancel}
              >
                <Ionicons
                  name="close"
                  size={ICON.xl}
                  color={colors.foreground}
                />
              </Press>
            </View>
            <View className="flex-row flex-wrap gap-2">
              <Button
                label={t("selectionBar.move")}
                variant="secondary"
                className="grow"
                disabled={pending}
                onPress={() => setChoosing(true)}
              />
              <Button
                label={t("selectionBar.delete")}
                variant="danger"
                className="grow"
                disabled={pending}
                onPress={() => setConfirming(true)}
              />
            </View>
          </>
        )}
      </View>
    </View>
  );
}

/** A tap target sized checkbox, used on each selectable row. */
export function RowCheckbox({
  checked,
  label,
  onPress,
}: {
  checked: boolean;
  label: string;
  onPress: () => void;
}) {
  const colors = useThemeColors();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      className={cn(
        "h-6 w-6 items-center justify-center rounded-lg",
        checked ? "bg-primary" : "bg-foreground/15",
      )}
    >
      {checked ? (
        <Ionicons
          name="checkmark"
          size={ICON.md}
          color={colors.primaryForeground}
        />
      ) : null}
    </Pressable>
  );
}
