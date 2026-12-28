import { useState } from "react";
import { Linking, View } from "react-native";

import { formatShortDate } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import type { ReceiptReading } from "@finance/core/receipts";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { PrivateAmount } from "@/components/PrivateAmount";
import { ActionLine } from "@/components/ui/ActionLine";
import { Button } from "@/components/ui/Button";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { Text } from "@/components/ui/Text";
import { updateTransaction } from "@/lib/mutations";
import {
  attachReceipt,
  pickReceipt,
  readReceipt,
  receiptUrl,
  removeReceipt,
} from "@/lib/receipts";
import { useAuth } from "@/providers/AuthProvider";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * « Justificatif » (migration 079) — the web's section: the picture or the
 * PDF behind a row, attached, opened, removed, and read on the person's own
 * AI account when they ask, the three things read then applied or not.
 */
export function ReceiptRow({
  transaction,
  onApplied,
}: {
  transaction: TransactionWithCategory;
  /** The row changed from the reading: the sheet closes. */
  onApplied: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { toast } = useToast();
  const { user } = useAuth();
  const [pending, setPending] = useState(false);
  const [path, setPath] = useState<string | null>(
    transaction.receipt_path ?? null,
  );
  const [reading, setReading] = useState<ReceiptReading | null>(null);

  function say(result: { error?: string; message?: string }) {
    const text = result.error ?? result.message;
    if (text) {
      toast(resolveMessage(t, text), result.error ? "error" : "success");
    }
  }

  async function attach() {
    if (!user) {
      return;
    }
    const picked = await pickReceipt();
    if ("canceled" in picked) {
      return;
    }
    if ("error" in picked) {
      toast(resolveMessage(t, picked.error), "error");
      return;
    }
    setPending(true);
    const result = await attachReceipt(
      user.id,
      transaction.id,
      path,
      picked.bytes,
    );
    setPending(false);
    say(result);
    if (result.success) {
      setPath(transaction.receipt_path ?? "attached");
    }
  }

  async function open() {
    if (!path) {
      return;
    }
    setPending(true);
    const url = await receiptUrl(path);
    setPending(false);
    if (!url) {
      toast(t("transaction.receiptReadFailed"), "error");
      return;
    }
    await Linking.openURL(url);
  }

  async function remove() {
    if (!path) {
      return;
    }
    setPending(true);
    const result = await removeReceipt(transaction.id, path);
    setPending(false);
    say(result);
    if (result.success) {
      setPath(null);
      setReading(null);
    }
  }

  async function read() {
    if (!path) {
      return;
    }
    setPending(true);
    const result = await readReceipt(path);
    setPending(false);
    if ("error" in result) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    setReading(result.reading);
  }

  async function apply(current: ReceiptReading) {
    setPending(true);
    const result = await updateTransaction({
      id: transaction.id,
      categoryId: transaction.category_id,
      amount: current.total ?? Number(transaction.amount),
      occurredOn: current.date ?? transaction.occurred_on,
      note: current.merchant ?? transaction.note ?? undefined,
    });
    setPending(false);
    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("transaction.receiptApplied"), "success");
    onApplied();
  }

  // The path as stored is what the links need; a file just attached is
  // known by the fresh row the next load brings, so until then only the
  // actions that need no path are offered.
  const stored = path && path !== "attached" ? path : null;

  if (!stored) {
    return (
      <ActionLine
        icon="attach-outline"
        label={
          pending
            ? t("transaction.receiptAttaching")
            : path
              ? t("transaction.receiptAttached")
              : t("transaction.receiptAttach")
        }
        disabled={pending || path !== null}
        onPress={() => void attach()}
      />
    );
  }

  return (
    <View className="my-2 gap-4 rounded-card bg-well p-card">
      <View className="gap-0.5">
        <Text className="font-semibold">{t("transaction.receipt")}</Text>
        {reading ? (
          <PrivateAmount className="text-sm text-muted-foreground">
            {[
              reading.merchant,
              reading.date ? formatShortDate(reading.date, locale) : null,
              reading.total !== null ? format(reading.total) : null,
            ]
              .filter(Boolean)
              .join(", ")}
          </PrivateAmount>
        ) : (
          <Text variant="muted">{t("transaction.receiptReadHint")}</Text>
        )}
      </View>
      {reading ? (
        <Button
          label={t("transaction.receiptApply")}
          disabled={pending}
          onPress={() => void apply(reading)}
        />
      ) : (
        <View className="flex-row flex-wrap gap-2">
          <Button
            label={t("transaction.receiptView")}
            variant="secondary"
            className="grow"
            disabled={pending}
            onPress={() => void open()}
          />
          <Button
            label={
              pending
                ? t("transaction.receiptReading")
                : t("transaction.receiptRead")
            }
            variant="secondary"
            className="grow"
            disabled={pending}
            onPress={() => void read()}
          />
        </View>
      )}
      <RemoveLine
        label={t("transaction.receiptRemove")}
        disabled={pending}
        onPress={() => void remove()}
      />
    </View>
  );
}
