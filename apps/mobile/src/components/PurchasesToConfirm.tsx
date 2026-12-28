import { useState } from "react";
import { View } from "react-native";

import { amountSign } from "@finance/core/amount-sign";
import { formatShortDate } from "@finance/core/constants";
import type { PurchaseToConfirm } from "@finance/core/purchases-to-confirm";

import { AskCard } from "@/components/AskCard";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import {
  recordPurchaseInsideWallet,
  skipPlannedOccurrence,
} from "@/lib/mutations";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useToast } from "@/providers/ToastProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * "Did this purchase go through?" — for a DCA PEA, a DCA CTO, with a bank
 * feeding the ledger. The web twin carries the reasoning: the bank never sees
 * money move inside a broker, so from its day the purchase is asked about
 * here. A yes records it on its day and grows its position, a no skips it,
 * and no answer records nothing. « Un autre jour » records one bought by
 * hand later, on a day picked from the days since.
 */
export function PurchasesToConfirm({
  purchases,
}: {
  purchases: PurchaseToConfirm[];
}) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const formatEuro = useFormatCurrency();
  const [pending, setPending] = useState(false);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  // The purchase whose later days are showing, one at a time.
  const [choosing, setChoosing] = useState<string | null>(null);

  // An answer only hides its purchase until the screen's next read says it is
  // gone, so one put back somewhere else is asked about again.
  const [offered, setOffered] = useState(purchases);
  if (offered !== purchases) {
    setOffered(purchases);
    const present = new Set(purchases.map((purchase) => purchase.key));
    setAnswered((current) => {
      const kept = [...current].filter((key) => present.has(key));
      return kept.length === current.size ? current : new Set(kept);
    });
  }

  const waiting = purchases.filter((purchase) => !answered.has(purchase.key));

  if (waiting.length === 0) {
    return null;
  }

  function answer(
    purchase: PurchaseToConfirm,
    work: () => Promise<{ error?: string; message?: string }>,
    done: string,
  ) {
    if (pending) {
      return;
    }
    setAnswered((current) => new Set(current).add(purchase.key));
    setPending(true);

    void (async () => {
      const result = await work();
      setPending(false);

      if (result.error) {
        setAnswered((current) => {
          const next = new Set(current);
          next.delete(purchase.key);
          return next;
        });
        toast(result.error, "error");
        return;
      }

      toast(result.message ?? done, "success");
    })();
  }

  return (
    <View className="mt-7">
      <Section
        title={t("fulfilment.purchaseTitle", { count: waiting.length })}
        detail={t("fulfilment.purchaseWhy")}
      >
        <View className="gap-2">
          {waiting.map((purchase) => {
            const date = formatShortDate(purchase.occurredOn, locale);
            const record = (day?: string) =>
              answer(
                purchase,
                () =>
                  recordPurchaseInsideWallet(
                    purchase.templateId,
                    purchase.occurredOn,
                    day,
                  ),
                t("fulfilment.done"),
              );
            return (
              <AskCard
                key={purchase.key}
                name={purchase.label}
                amount={`${amountSign("investment")}${formatEuro(purchase.amount)}`}
                income={false}
                details={[t("fulfilment.purchaseDue", { date })]}
                answers={
                  choosing === purchase.key ? (
                    <>
                      <Text className="w-full">
                        {t("fulfilment.purchaseLaterWhich")}
                      </Text>
                      {purchase.laterDays.map((day) => {
                        const on = formatShortDate(day, locale);
                        return (
                          <Button
                            key={day}
                            size="sm"
                            variant="secondary"
                            label={on}
                            accessibilityLabel={`${t("fulfilment.purchaseLaterOn", { date: on })}, ${purchase.label}`}
                            disabled={pending}
                            onPress={() => record(day)}
                          />
                        );
                      })}
                      <Button
                        size="sm"
                        variant="ghost"
                        label={t("common.cancel")}
                        onPress={() => setChoosing(null)}
                      />
                    </>
                  ) : (
                    <>
                      <Button
                        className="grow"
                        size="sm"
                        label={t("fulfilment.purchaseYes")}
                        accessibilityLabel={`${t("fulfilment.purchaseYes")}, ${purchase.label}`}
                        disabled={pending}
                        onPress={() => record()}
                      />
                      <Button
                        className="grow"
                        size="sm"
                        variant="secondary"
                        label={t("fulfilment.purchaseNo")}
                        accessibilityLabel={`${t("fulfilment.purchaseNo")}, ${purchase.label}`}
                        disabled={pending}
                        onPress={() =>
                          answer(
                            purchase,
                            () =>
                              skipPlannedOccurrence(
                                purchase.templateId,
                                purchase.occurredOn,
                              ),
                            t("planned.skipped", { date }),
                          )
                        }
                      />
                      {purchase.laterDays.length > 0 ? (
                        <Button
                          className="grow"
                          size="sm"
                          variant="secondary"
                          label={t("fulfilment.purchaseLater")}
                          accessibilityLabel={`${t("fulfilment.purchaseLater")}, ${purchase.label}`}
                          disabled={pending}
                          onPress={() => setChoosing(purchase.key)}
                        />
                      ) : null}
                    </>
                  )
                }
              />
            );
          })}
        </View>
      </Section>
    </View>
  );
}
