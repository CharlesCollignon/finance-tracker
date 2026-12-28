import { View } from "react-native";
import { categoryTypeLabels } from "@finance/core/category-styles";
import {
  LEDGER_TYPE_FILTERS,
  type LedgerOrder,
  type LedgerTypeFilter,
} from "@finance/core/ledger-view";

import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ChipRow, type ChipOption } from "@/components/ui/ChipRow";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * Everything that narrows or orders the list, in one sheet, and what is done
 * to many rows at once. The list changes behind it as it is used, and its
 * button says how many rows are left.
 */
export function FiltersSheet({
  open,
  onClose,
  count,
  type,
  onType,
  categories,
  category,
  onCategory,
  accounts,
  account,
  onAccount,
  order,
  onOrder,
  onSelect,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  /** How many rows the filters leave. */
  count: number;
  type: LedgerTypeFilter;
  onType: (type: LedgerTypeFilter) => void;
  categories: readonly ChipOption<string>[];
  category: string;
  onCategory: (id: string) => void;
  /** None for someone with a single current account. */
  accounts: readonly ChipOption<string>[];
  account: string;
  onAccount: (id: string) => void;
  /** Null where the order is not the reader's to choose: what is to come. */
  order: LedgerOrder | null;
  onOrder: (order: LedgerOrder) => void;
  /** Null when there is nothing to pick. */
  onSelect: (() => void) | null;
  onImport: () => void;
}) {
  const t = useT();
  const labels = categoryTypeLabels(useLocale());
  return (
    <EntrySheet
      visible={open}
      onClose={onClose}
      title={t("ledger.optionsToggle")}
      closeLabel={t("common.close")}
      footer={
        <SaveButton label={t("mix.showEntries", { count })} onPress={onClose} />
      }
    >
      <View className="gap-6 pt-2">
        <Field label={t("mix.filterType")}>
          <ChipRow
            label={t("ledger.filterTransactions")}
            options={LEDGER_TYPE_FILTERS.map((value) => ({
              value,
              label: value === "all" ? t("ledger.allTypes") : labels[value],
            }))}
            value={type}
            onChange={onType}
          />
        </Field>
        {categories.length > 2 ? (
          <Field label={t("mix.filterCategory")}>
            <ChipRow
              label={t("ledger.filterByCategory")}
              options={categories}
              value={category}
              onChange={onCategory}
            />
          </Field>
        ) : null}
        {accounts.length > 0 ? (
          <Field label={t("mix.filterAccount")}>
            <ChipRow
              label={t("ledger.filterByAccount")}
              options={accounts}
              value={account}
              onChange={onAccount}
            />
          </Field>
        ) : null}
        {order ? (
          <Field label={t("mix.filterOrder")}>
            <SegmentedControl
              label={t("mix.filterOrder")}
              value={order}
              onChange={onOrder}
              segments={[
                { value: "newest", label: t("ledger.sortNewest") },
                { value: "oldest", label: t("ledger.sortOldest") },
              ]}
            />
          </Field>
        ) : null}
        <View className="flex-row flex-wrap gap-2">
          {onSelect ? (
            <Button
              label={t("mix.pickSeveral")}
              variant="secondary"
              onPress={onSelect}
            />
          ) : null}
          <Button
            label={t("statements.heading")}
            variant="secondary"
            onPress={onImport}
          />
        </View>
      </View>
    </EntrySheet>
  );
}
