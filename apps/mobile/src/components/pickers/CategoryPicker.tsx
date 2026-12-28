import { useState } from "react";

import { formatCategoryOptionLabel } from "@finance/core/categories";
import type { Category, CategoryType } from "@finance/core/types/database";

import { CategoryGlyph } from "@/components/CategoryIcon";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { COLORS, ICON } from "@/theme/tokens";

import { PickerSheet } from "./PickerSheet";
import { PickerTrigger } from "./PickerTrigger";
import { useCategoryChoices } from "./useCategoryChoices";

interface CategoryPickerProps {
  /** The field's name, read out with the choice: "Catégorie : Courses". */
  label: string;
  categories: Category[];
  value: string;
  onChange: (categoryId: string) => void;
  excludeTypes?: CategoryType[];
  /** Shown while nothing is chosen, in place of "Choisir une catégorie". */
  placeholder?: string;
  /**
   * A first choice that means no category, with its own words: "Toutes les
   * dépenses" for a cap. Its value is "".
   */
  allLabel?: string;
  /** Most-recently-used ids, newest first: offered above the kinds. */
  recentIds?: readonly string[];
  disabled?: boolean;
  className?: string;
  /** The kind it opens on while nothing is chosen, rather than expenses. */
  initialType?: CategoryType;
}

/**
 * A field that holds a category, and the sheet it is chosen in
 * (`useCategoryChoices`).
 */
export function CategoryPicker({
  label,
  categories,
  value,
  onChange,
  excludeTypes,
  placeholder,
  allLabel,
  recentIds,
  disabled,
  className,
  initialType,
}: CategoryPickerProps) {
  const t = useT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  const chosen = categories.find((category) => category.id === value) ?? null;
  const choices = useCategoryChoices({
    categories,
    value,
    onChoose: (next) => {
      onChange(next);
      close();
    },
    excludeTypes,
    allLabel,
    recentIds,
    initialType,
  });

  const display = chosen
    ? formatCategoryOptionLabel(chosen, locale)
    : value === "" && allLabel
      ? allLabel
      : null;

  function close() {
    setOpen(false);
    choices.reset();
  }

  return (
    <>
      <PickerTrigger
        label={label}
        value={display}
        placeholder={placeholder ?? t("transaction.selectCategory")}
        leading={
          chosen ? (
            <CategoryGlyph
              icon={chosen.icon}
              color={COLORS.foreground}
              size={ICON.lg}
            />
          ) : null
        }
        open={open}
        onPress={() => setOpen(true)}
        disabled={disabled}
        className={className}
      />
      <PickerSheet
        open={open}
        title={t("picker.chooseCategory")}
        onClose={close}
        header={choices.header}
      >
        {choices.body}
      </PickerSheet>
    </>
  );
}
