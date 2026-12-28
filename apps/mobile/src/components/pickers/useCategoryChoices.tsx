import { useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";

import {
  formatCategoryOptionLabel,
  groupCategoriesByType,
} from "@finance/core/categories";
import type { Category, CategoryType } from "@finance/core/types/database";

import { CategoryGlyph } from "@/components/CategoryIcon";
import { ChipRow } from "@/components/ui/ChipRow";
import { Text } from "@/components/ui/Text";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";

import { matchesSearch } from "./matches-search";
import { cellWidth, PickerOptionRow } from "./PickerOptionRow";
import { PickerSearch } from "./PickerSearch";

/** How many recent categories are offered before the kinds. */
const RECENT_LIMIT = 4;

/**
 * Choosing a category: search, one chip per kind, and the kind's categories
 * two to a row with their icons — the web's `CategoryPicker`, in a sheet.
 *
 * One kind shows at a time and typing searches all of them: every category
 * at once was one tall column, scrolled past to reach the amount. It comes
 * in two parts, what stays put and what scrolls, for the two sheets that
 * ask: a form's field (`CategoryPicker`) and the review of the bank's lines
 * (`BankInboxSheet`).
 */
export function useCategoryChoices({
  categories,
  value,
  onChoose,
  excludeTypes,
  allLabel,
  recentIds = [],
  initialType,
}: {
  categories: Category[];
  value: string;
  onChoose: (categoryId: string) => void;
  excludeTypes?: CategoryType[];
  /** A first choice that means no category, with its own words. */
  allLabel?: string;
  /** Most-recently-used ids, newest first: offered above the kinds. */
  recentIds?: readonly string[];
  /** The kind it opens on while nothing is chosen, rather than expenses. */
  initialType?: CategoryType;
}): { header: ReactNode; body: ReactNode; reset: () => void } {
  const t = useT();
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<CategoryType | null>(null);

  const chosen = categories.find((category) => category.id === value) ?? null;
  const groups = useMemo(
    () => groupCategoriesByType(categories, { excludeTypes, locale }),
    [categories, excludeTypes, locale],
  );
  const recent = useMemo(
    () =>
      recentIds
        .map((id) => categories.find((category) => category.id === id))
        .filter(
          (category): category is Category =>
            category !== undefined &&
            !category.archived &&
            !(excludeTypes ?? []).includes(category.type),
        )
        .slice(0, RECENT_LIMIT),
    [recentIds, categories, excludeTypes],
  );

  // The chosen category's kind, else the one asked for, else expenses, else
  // whichever kind exists.
  const opensOn = initialType ?? "expense";
  const activeType =
    tab ??
    (chosen && groups.some((group) => group.type === chosen.type)
      ? chosen.type
      : (groups.find((group) => group.type === opensOn)?.type ??
        groups.find((group) => group.type === "expense")?.type ??
        groups[0]?.type ??
        null));

  const searching = query.trim().length > 0;
  const results = searching
    ? groups
        .map((group) => ({
          ...group,
          categories: group.categories.filter((category) =>
            matchesSearch(category.name, query),
          ),
        }))
        .filter((group) => group.categories.length > 0)
    : groups.filter((group) => group.type === activeType);

  function grid(items: Category[]) {
    return (
      <View
        accessibilityRole="radiogroup"
        className="-m-1 flex-row flex-wrap"
      >
        {items.map((category) => (
          <View
            key={category.id}
            className="p-1"
            style={{ width: cellWidth(2) }}
          >
            <PickerOptionRow
              label={formatCategoryOptionLabel(category, locale)}
              selected={category.id === value}
              onPress={() => onChoose(category.id)}
              leading={(ink) => (
                <CategoryGlyph
                  icon={category.icon}
                  color={ink}
                  size={ICON.lg}
                />
              )}
            />
          </View>
        ))}
      </View>
    );
  }

  return {
    reset: () => {
      setQuery("");
      setTab(null);
    },
    header: (
      <>
        <PickerSearch
          value={query}
          onChange={setQuery}
          placeholder={t("picker.searchCategories")}
        />
        {!searching && groups.length > 1 && activeType ? (
          <ChipRow
            label={t("picker.kindOfCategory")}
            options={groups.map((group) => ({
              value: group.type,
              label: group.label,
            }))}
            value={activeType}
            onChange={setTab}
          />
        ) : null}
      </>
    ),
    body: (
      <View className="gap-6">
        {allLabel && !searching ? (
          <View className="flex-row">
            <PickerOptionRow
              label={allLabel}
              selected={value === ""}
              onPress={() => onChoose("")}
            />
          </View>
        ) : null}

        {recent.length > 0 && !searching ? (
          <View className="gap-3">
            <Text variant="label">{t("inboxGroups.recentCategories")}</Text>
            {grid(recent)}
          </View>
        ) : null}

        {results.length === 0 ? (
          <Text variant="muted" className="text-base">
            {t("picker.noMatch", { query: query.trim() })}
          </Text>
        ) : (
          results.map((group) => (
            <View key={group.type} className="gap-3">
              {searching || recent.length > 0 ? (
                <Text variant="label">{group.label}</Text>
              ) : null}
              {grid(group.categories)}
            </View>
          ))
        )}
      </View>
    ),
  };
}
