import { useState } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { parseTypedAmount } from "@finance/core/amount-input";
import { resolveMessage } from "@finance/core/i18n/t";
import type { Category, Transaction } from "@finance/core/types/database";
import { SPLIT_PARTS_MAX } from "@finance/core/validations/splits";

import { CategoryPicker } from "@/components/pickers/CategoryPicker";
import { PrivateAmount } from "@/components/PrivateAmount";
import { ActionLine } from "@/components/ui/ActionLine";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { splitTransaction, unsplitTransaction } from "@/lib/mutations";
import { toTypedAmount } from "@/lib/typed-amount";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

interface Part {
  amount: string;
  categoryId: string;
}

/** To the cent. */
function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * One payment in several parts (migration 079) — the web's editor: the
 * row's amount placed into two or more parts, each with its category, the
 * remainder shown as the parts are typed. A row already part of a split
 * offers to put the parts back together instead.
 */
export function PartsEditor({
  transaction,
  categories,
  onDone,
}: {
  transaction: Transaction;
  categories: Category[];
  /** The sheet closes: the row on screen is not this row any more. */
  onDone: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const colors = useThemeColors();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const total = Number(transaction.amount);
  const [parts, setParts] = useState<Part[]>(() => [
    { amount: "", categoryId: transaction.category_id },
    { amount: "", categoryId: transaction.category_id },
  ]);

  const placed = parts.reduce(
    (sum, part) => sum + (parseTypedAmount(part.amount) ?? 0),
    0,
  );
  const remainder = roundMoney(total - placed);
  const complete =
    Math.abs(remainder) < 0.005 &&
    parts.every(
      (part) => (parseTypedAmount(part.amount) ?? 0) > 0 && part.categoryId,
    );

  function setPart(index: number, change: Partial<Part>) {
    setParts((current) =>
      current.map((part, at) => (at === index ? { ...part, ...change } : part)),
    );
  }

  async function save() {
    setPending(true);
    const result = await splitTransaction({
      id: transaction.id,
      parts: parts.map((part) => ({
        amount: parseTypedAmount(part.amount) ?? 0,
        categoryId: part.categoryId,
      })),
    });
    setPending(false);
    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("transaction.splitDone"), "success");
    onDone();
  }

  async function unsplit() {
    setPending(true);
    const result = await unsplitTransaction(transaction.id);
    setPending(false);
    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("transaction.unsplitDone"), "success");
    onDone();
  }

  if (transaction.split_group) {
    return (
      <ActionLine
        icon="git-merge-outline"
        label={t("transaction.unsplit")}
        disabled={pending}
        onPress={() => void unsplit()}
      />
    );
  }

  if (!open) {
    return (
      <ActionLine
        icon="git-branch-outline"
        label={t("transaction.split")}
        expanded={false}
        onPress={() => setOpen(true)}
      />
    );
  }

  return (
    <View className="my-2 gap-5 rounded-card bg-well p-card">
      <View className="gap-0.5">
        <Text className="font-semibold">{t("transaction.splitTitle")}</Text>
        <Text variant="muted">{t("transaction.splitHint")}</Text>
      </View>
      {parts.map((part, index) => {
        const name = t("transaction.splitPart", { index: index + 1 });
        return (
          <View key={index} className="gap-2">
            <View className="flex-row items-center justify-between">
              <Text variant="label">{name}</Text>
              {parts.length > 2 ? (
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={t("transaction.splitRemovePart")}
                  hitSlop={12}
                  onPress={() =>
                    setParts((current) =>
                      current.filter((_, at) => at !== index),
                    )
                  }
                >
                  <Ionicons
                    name="close"
                    size={ICON.lg}
                    color={colors.mutedForeground}
                  />
                </Press>
              ) : null}
            </View>
            {/* Side by side where a category's name has room, one under the
                other where it has not. */}
            <View className="flex-row flex-wrap gap-2">
              <View className="min-w-0 grow" style={{ flexBasis: 100 }}>
                <Input
                  value={part.amount}
                  onChangeText={(amount) => setPart(index, { amount })}
                  keyboardType="decimal-pad"
                  placeholder={toTypedAmount(0, locale)}
                  accessibilityLabel={name}
                />
              </View>
              <View className="min-w-0 grow" style={{ flexBasis: 190 }}>
                <CategoryPicker
                  label={name}
                  categories={categories}
                  value={part.categoryId}
                  onChange={(categoryId) => setPart(index, { categoryId })}
                />
              </View>
            </View>
          </View>
        );
      })}
      {parts.length < SPLIT_PARTS_MAX ? (
        <ActionLine
          icon="add"
          label={t("transaction.splitAddPart")}
          onPress={() =>
            setParts((current) => [
              ...current,
              {
                amount: remainder > 0 ? toTypedAmount(remainder, locale) : "",
                categoryId: transaction.category_id,
              },
            ])
          }
        />
      ) : null}
      <PrivateAmount
        className={cn(
          "text-base",
          remainder < -0.005 ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {remainder < -0.005
          ? t("transaction.splitOver", { amount: format(-remainder) })
          : t("transaction.splitRemainder", { amount: format(remainder) })}
      </PrivateAmount>
      <View className="flex-row flex-wrap gap-2">
        <Button
          label={
            pending ? t("transaction.splitSaving") : t("transaction.splitSave")
          }
          className="grow"
          disabled={pending || !complete}
          onPress={() => void save()}
        />
        <Button
          label={t("transaction.cancel")}
          variant="secondary"
          className="grow"
          disabled={pending}
          onPress={() => setOpen(false)}
        />
      </View>
    </View>
  );
}
