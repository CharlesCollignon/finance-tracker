import { useState } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";

import type { Category, CategoryType } from "@finance/core/types/database";

import { KIND_INK } from "@/components/add/kind-ink";
import { KindSwitch } from "@/components/add/KindSwitch";
import { CATEGORY_ICONS, CategoryGlyph } from "@/components/CategoryIcon";
import {
  DangerAction,
  EntrySheet,
  Field,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { useDeletedToast } from "@/hooks/useDeletedToast";
import {
  deleteCategory,
  setCategoryArchived,
  upsertCategory,
} from "@/lib/mutations";
import { useToast } from "@/providers/ToastProvider";
import { useT } from "@/providers/LocaleProvider";
import { PAGE } from "@/theme/pages";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

interface CategoryFormSheetProps {
  open: boolean;
  category: Category | null;
  onClose: () => void;
}

const ICON_KEYS = Object.keys(CATEGORY_ICONS);

/** What each icon shows, for a screen reader: the keys are code names. */
const ICON_LABEL = {
  wallet: "formPickers.iconWallet",
  lightning: "formPickers.iconLightning",
  wifi: "formPickers.iconWifi",
  buildings: "formPickers.iconBuildings",
  house: "formPickers.iconHouse",
  bank: "formPickers.iconBank",
  "credit-card": "formPickers.iconCreditCard",
  shield: "formPickers.iconShield",
  "shopping-cart": "formPickers.iconShoppingCart",
  barbell: "formPickers.iconBarbell",
  car: "formPickers.iconCar",
  television: "formPickers.iconTelevision",
  "dots-three": "formPickers.iconDotsThree",
  "piggy-bank": "formPickers.iconPiggyBank",
  "chart-line": "formPickers.iconChartLine",
  "currency-btc": "formPickers.iconCurrencyBtc",
  "trend-up": "formPickers.iconTrendUp",
} as const satisfies Record<string, string>;

function iconLabelKey(key: string) {
  return key in ICON_LABEL
    ? ICON_LABEL[key as keyof typeof ICON_LABEL]
    : "formPickers.iconDotsThree";
}

/** What unticking "counts" means, which depends on the kind of money. */
const COUNTS_HINT = {
  income: "categories.countsHintIncome",
  expense: "categories.countsHintExpense",
  savings: "categories.countsHintSavings",
  investment: "categories.countsHintInvestment",
} as const satisfies Record<CategoryType, string>;

/**
 * Create or rename a category, pick its type, icon and summary behaviour;
 * one that exists is put away or deleted from here too.
 */
export function CategoryFormSheet({
  open,
  category,
  onClose,
}: CategoryFormSheetProps) {
  const t = useT();
  const { toast } = useToast();
  const toastDeleted = useDeletedToast();
  const colors = useThemeColors();
  const { width } = useWindowDimensions();
  const isEditing = category !== null;
  const [name, setName] = useState(category?.name ?? "");
  const [type, setType] = useState<CategoryType>(category?.type ?? "expense");
  const [icon, setIcon] = useState<string | null>(category?.icon ?? null);
  const [countsToward, setCountsToward] = useState(
    category?.counts_toward_summary ?? true,
  );
  const [pending, setPending] = useState(false);

  async function handleSave() {
    setPending(true);
    const result = await upsertCategory({
      id: category?.id,
      name,
      type,
      icon,
      countsTowardSummary: countsToward,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(
      isEditing ? t("categories.updated") : t("categories.added"),
      "success",
    );
    onClose();
  }

  async function handleArchive(current: Category) {
    setPending(true);
    const result = await setCategoryArchived(current.id, !current.archived);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(
      t(
        current.archived
          ? "categories.restoredToast"
          : "categories.archivedToast",
      ),
    );
    onClose();
  }

  async function handleDelete(current: Category) {
    setPending(true);
    const result = await deleteCategory(current.id);
    setPending(false);
    if (!result.success) {
      toast(result.error, "error");
      return;
    }
    toastDeleted(t("categories.deleted"), result.undo);
    onClose();
  }

  const ink = KIND_INK[type];
  // Six to a line, to the sheet's own margins.
  const iconSize = Math.floor((width - PAGE.gutter * 2 - 5 * 8) / 6);

  return (
    <EntrySheet
      visible={open}
      onClose={onClose}
      title={
        isEditing ? t("categories.editCategory") : t("categories.newCategory")
      }
      closeLabel={t("categories.close")}
      footer={
        <SaveButton
          label={
            pending
              ? t("categories.saving")
              : name.trim()
                ? t("categories.saveCategory")
                : t("entry.gap.name")
          }
          disabled={pending || !name.trim()}
          onPress={() => void handleSave()}
        />
      }
    >
      {/* What the category will look like wherever it is listed, as it is
          being made: its glyph on a disc in its kind's colour, its name. */}
      <View className="items-center gap-3 pt-3">
        <View
          className="h-16 w-16 items-center justify-center rounded-[22px]"
          style={{ backgroundColor: ink }}
        >
          <CategoryGlyph icon={icon} color={colors.background} size={ICON.hero} />
        </View>
        <Text
          className={
            name.trim()
              ? "text-center font-semibold"
              : "text-center font-semibold text-muted-foreground"
          }
          style={{ fontSize: 20, lineHeight: 26 }}
        >
          {name.trim() || t("categories.namePlaceholder")}
        </Text>
      </View>

      <View className="gap-6 pb-2 pt-4">
        <Field label={t("categories.name")}>
          <Input
            value={name}
            onChangeText={setName}
            placeholder={t("categories.namePlaceholder")}
          />
        </Field>

        <Field label={t("categories.type")}>
          <KindSwitch value={type} onChange={setType} />
        </Field>

        <Field label={t("categories.icon")}>
          <View className="flex-row flex-wrap gap-2">
            {ICON_KEYS.map((key) => {
              const selected = icon === key;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="radio"
                  accessibilityLabel={t(iconLabelKey(key))}
                  accessibilityState={{ selected }}
                  onPress={() => setIcon(selected ? null : key)}
                  style={{
                    width: iconSize,
                    height: iconSize,
                    backgroundColor: selected ? ink : `${colors.foreground}0f`,
                  }}
                  className="items-center justify-center rounded-control active:opacity-70"
                >
                  <CategoryGlyph
                    icon={key}
                    color={selected ? colors.background : colors.foreground}
                  />
                </Pressable>
              );
            })}
          </View>
        </Field>

        <ToggleRow
          label={t("categories.countsTowardBudget")}
          hint={t(COUNTS_HINT[type])}
          value={countsToward}
          onChange={setCountsToward}
          ink={ink}
        />

        {category ? (
          <View className="gap-4">
            <Button
              label={t(
                category.archived
                  ? "categories.restoreNamed"
                  : "categories.archiveNamed",
                { name: category.name },
              )}
              variant="secondary"
              disabled={pending}
              onPress={() => void handleArchive(category)}
            />
            <DangerAction
              label={t("categories.deleteNamed", { name: category.name })}
              explanation={t("categories.deleteWarning")}
              confirmLabel={t("categories.confirmDelete")}
              cancelLabel={t("common.cancel")}
              pending={pending}
              onConfirm={() => void handleDelete(category)}
            />
          </View>
        ) : null}
      </View>
    </EntrySheet>
  );
}
