import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { View } from "react-native";
import { isCryptoCategoryName } from "@finance/core/crypto-holdings";
import { todayIsoLocal } from "@finance/core/constants";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { distinctNote, formatRecurrenceSchedule } from "@finance/core/recurrence";
import { formatSharesLabel } from "@finance/core/recurring-shares";
import type { RecurringTemplateWithCategory } from "@finance/core/types/database";

import { PageRow } from "@/components/pages/parts";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { COLORS, ICON } from "@/theme/tokens";

/**
 * One recurring entry: its name, when it falls and what it is, its amount,
 * and a button to pause it. Pressing the line opens it. Two things can stand
 * under it, each its own press: whether the transfer to the broker pays for
 * it, and the property it belongs to.
 */
export function RecurringRow({
  item,
  funded,
  property,
  onEdit,
  onToggle,
}: {
  item: RecurringTemplateWithCategory;
  /** For a DCA the transfer can pay for: whether it does. */
  funded?: { on: boolean; onPress: () => void };
  property?: { name: string; onPress: () => void };
  onEdit: () => void;
  onToggle: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const category = item.categories.name;
  const note = distinctNote(item.description, category);
  const shares =
    item.pricing_type === "shares" ? formatSharesLabel(item) : null;
  const details = [
    note,
    shares && item.instrument_symbol
      ? `${shares}, ${item.instrument_symbol}`
      : shares,
    isCryptoCategoryName(category) ? t("charges.fixedToBitcoin") : null,
    formatRecurrenceSchedule(item, locale, todayIsoLocal()),
    item.active ? null : t("mix.paused"),
  ].filter(Boolean);

  return (
    <View>
      <View className="flex-row items-center gap-2">
        <Press
          feel="row"
          accessibilityRole="button"
          accessibilityLabel={t("charges.editNamed", {
            name: note ?? category,
          })}
          onPress={onEdit}
          className="min-w-0 flex-1"
        >
          <PageRow
            surface={PHONE_PALETTE.sheet}
            name={category}
            detail={details.join("\n")}
            amount={`${item.pricing_type === "shares" ? "≈ " : ""}${formatEuro(
              Number(item.amount),
            )}`}
            gain={item.active && item.categories.type === "income"}
            faint={!item.active}
          />
        </Press>
        <Press
          accessibilityRole="button"
          accessibilityState={{ selected: item.active }}
          accessibilityLabel={t("charges.toggleFor", {
            action: item.active
              ? t("charges.deactivate")
              : t("charges.activate"),
            name: note ?? category,
          })}
          onPress={onToggle}
          className="-mr-2.5 h-11 w-11 items-center justify-center rounded-full"
        >
          <Ionicons
            name={item.active ? "pause" : "play"}
            size={ICON.lg}
            color={item.active ? COLORS.mutedForeground : COLORS.foreground}
          />
        </Press>
      </View>
      {funded || property ? (
        <View className="flex-row flex-wrap gap-2 pb-3 pt-0.5">
          {funded ? (
            <RowChip
              icon={funded.on ? "checkmark-circle" : "ellipse-outline"}
              label={t("dcaTransfer.funded")}
              spoken={t("dcaTransfer.fundedFor", { name: note ?? category })}
              checked={funded.on}
              onPress={funded.onPress}
            />
          ) : null}
          {property ? (
            <RowChip
              icon="home-outline"
              label={property.name}
              onPress={property.onPress}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function RowChip({
  icon,
  label,
  spoken,
  checked,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  spoken?: string;
  /** Something ticked or not; left out, it goes somewhere. */
  checked?: boolean;
  onPress: () => void;
}) {
  return (
    <Press
      accessibilityRole={checked === undefined ? "link" : "checkbox"}
      accessibilityState={checked === undefined ? undefined : { checked }}
      accessibilityLabel={spoken ?? label}
      hitSlop={4}
      onPress={onPress}
      className={cn(
        "min-h-10 max-w-full flex-row items-center gap-2 rounded-full py-1.5 pl-3 pr-4",
        checked ? "bg-foreground/20" : "bg-well",
      )}
    >
      <Ionicons
        name={icon}
        size={ICON.md}
        color={checked === false ? COLORS.mutedForeground : COLORS.foreground}
      />
      <Text className="shrink text-sm font-medium">{label}</Text>
    </Press>
  );
}
