import { useState } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";

import { categoryTypeLabels } from "@finance/core/category-styles";
import { groupCategoriesByType } from "@finance/core/categories";
import type { Category, CategoryType } from "@finance/core/types/database";
import type { Key } from "@finance/core/i18n/t";

import { CategoryFormSheet } from "@/components/CategoryFormSheet";
import { CategoryGlyph } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { ScreenError } from "@/components/ScreenError";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getCategories } from "@/lib/queries";
import { useThemeColors } from "@/theme/useThemeColors";
import { ICON } from "@/theme/tokens";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";

/**
 * What a category that does not count is, by its kind — the web's badge.
 * Income that does not count is money coming back, savings that do not count
 * is money coming out, an investment that does not count is only tracked.
 */
function notCountingKey(category: {
  type: CategoryType;
  counts_toward_summary: boolean;
}): Key | null {
  if (category.counts_toward_summary !== false) {
    return null;
  }
  switch (category.type) {
    case "investment":
      return "categories.notCountingInvestment";
    case "savings":
      return "categories.notCountingSavings";
    case "income":
      return "categories.notCountingIncome";
    default:
      return "categories.excludedFromTotals";
  }
}

/**
 * Category management: a sentence on what categories are for, one Add, then
 * each kind with its categories. A press opens one, and everything that can
 * be done to it is in there: its name, its icon, putting it away, deleting
 * it.
 */
export default function CategoriesScreen() {
  const t = useT();
  const locale = useLocale();
  const { ownerId } = useOwner();
  const router = useRouter();
  const colors = useThemeColors();
  /** The one being changed, `"new"` for one being added. */
  const [editing, setEditing] = useState<Category | "new" | null>(null);

  const { data, loading, refreshing, onRefreshAll, onRefresh, error } =
    useRefreshable(async () => {
      if (!ownerId) {
        return { categories: [] as Category[] };
      }
      const categories = await getCategories(ownerId, {
        includeArchived: true,
      });
      return { categories };
    }, [ownerId], { reads: ["categories"] });

  const categories = data?.categories ?? [];
  const groups = groupCategoriesByType(categories, { locale });

  return (
    <Screen
      title={t("pages.categories")}
      back={{ label: t("categories.back"), onPress: () => router.back() }}
    >
      <ScreenBody gap={40} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {loading && categories.length === 0 ? (
          <ScreenSkeleton rows={6} />
        ) : error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : categories.length === 0 ? (
          <EmptyState
            title={t("categories.emptyTitle")}
            description={t("categories.emptyBody")}
          >
            <Button
              label={t("categories.newCategory")}
              size="lg"
              icon="add"
              onPress={() => setEditing("new")}
            />
          </EmptyState>
        ) : (
          <>
            <View className="gap-5">
              <Text variant="muted" className="text-base">
                {t("categories.blurb")}
              </Text>
              <Button
                label={t("categories.addCategory")}
                size="lg"
                icon="add"
                onPress={() => setEditing("new")}
              />
              {/* The rules a person writes for filing a line (077): the
                  words they decided, and where they go. */}
              <TileRow
                name={t("rules.link")}
                details={[t("rules.linkHint")]}
                onPress={() => router.push("/rules" as Href)}
              />
            </View>
            {groups.map((group) => (
              <Section
                key={group.type}
                title={categoryTypeLabels(locale)[group.type]}
              >
                <View className="gap-2">
                  {group.categories.map((category) => {
                    const notCounting = notCountingKey(category);
                    return (
                      <TileRow
                        key={category.id}
                        name={category.name}
                        details={[
                          notCounting ? t(notCounting) : null,
                          category.archived ? t("categories.archived") : null,
                        ].filter((part): part is string => part !== null)}
                        leading={
                          <CategoryGlyph
                            icon={category.icon}
                            size={ICON.lg}
                            color={
                              category.archived
                                ? colors.mutedForeground
                                : colors.foreground
                            }
                          />
                        }
                        faint={category.archived}
                        label={t("categories.editNamed", {
                          name: category.name,
                        })}
                        onPress={() => setEditing(category)}
                      />
                    );
                  })}
                </View>
              </Section>
            ))}
          </>
        )}
      </ScreenBody>

      {editing ? (
        <CategoryFormSheet
          open
          category={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Screen>
  );
}
