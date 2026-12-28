import { useMemo } from "react";
import { ScrollView, View } from "react-native";

import {
  lookupMerchant,
  suggestMerchants,
  type MerchantIndex,
  type MerchantRule,
} from "@finance/core/merchant-memory";
import type { Category } from "@finance/core/types/database";

import { CategoryGlyph } from "@/components/CategoryIcon";
import { Input } from "@/components/ui/Input";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/** Enough to choose from without pushing the field off a small screen. */
const SHOWN = 4;

interface NotePanelProps {
  value: string;
  onChange: (value: string) => void;
  /** The remembered shops of the kind being entered, and only those. */
  merchants: MerchantIndex;
  categories: Category[];
  label: string;
  placeholder: string;
  onPick: (rule: MerchantRule) => void;
  onSubmit: () => void;
}

/**
 * The shop or the label. Before anything is typed it lists the shops used
 * last for this kind of money; typing narrows them. Picking one brings its
 * category, and its last amount when none is typed yet.
 */
export function NotePanel({
  value,
  onChange,
  merchants,
  categories,
  label,
  placeholder,
  onPick,
  onSubmit,
}: NotePanelProps) {
  const t = useT();
  const colors = useThemeColors();
  const formatEuro = useFormatCurrency();

  const suggestions = useMemo(() => {
    if (value.trim() === "") {
      return [...merchants.values()]
        .sort((a, b) => b.lastUsedOn.localeCompare(a.lastUsedOn))
        .slice(0, SHOWN);
    }
    return suggestMerchants(merchants, value, SHOWN);
  }, [merchants, value]);

  const known = lookupMerchant(merchants, value);
  const iconOf = (id: string) =>
    categories.find((category) => category.id === id)?.icon ?? null;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Input
        autoFocus
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        accessibilityLabel={label}
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />

      {value.trim() === "" && suggestions.length > 0 ? (
        <Text variant="muted" className="mt-3">
          {t("entry.knownShopHint")}
        </Text>
      ) : null}
      {value.trim() !== "" && !known && suggestions.length === 0 ? (
        <Text variant="muted" className="mt-3">
          {t("entry.newShop")}
        </Text>
      ) : null}

      <View className="mt-1">
        {suggestions.map((rule) => (
          <Press
            feel="row"
            key={rule.key}
            accessibilityRole="button"
            accessibilityLabel={t("formPickers.useSuggestion", {
              label: rule.label,
              category: rule.categoryName,
            })}
            onPress={() => onPick(rule)}
            className="min-h-[60px] flex-row items-center gap-3.5 py-2"
          >
            <View className="h-11 w-11 items-center justify-center rounded-full bg-well">
              <CategoryGlyph
                icon={iconOf(rule.categoryId)}
                color={colors.foreground}
                size={ICON.lg}
              />
            </View>
            <View className="min-w-0 flex-1 gap-0.5">
              <Text numberOfLines={2} className="font-medium">
                {rule.label}
              </Text>
              <Text variant="muted">
                {t("entry.lastTime", { category: rule.categoryName })}
              </Text>
            </View>
            <Text variant="amount" className="text-muted-foreground">
              {formatEuro(rule.lastAmount)}
            </Text>
          </Press>
        ))}
      </View>
    </ScrollView>
  );
}
