import { useState } from "react";
import { View } from "react-native";

import { parseTypedAmount } from "@finance/core/amount-input";
import { capitalised } from "@finance/core/constants";
import {
  MIN_CLOSES_FOR_CAP,
  suggestUnrecordedCap,
  type CloseHistorySummary,
} from "@finance/core/month-close";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { PageRow } from "@/components/pages/parts";
import { PrivateAmount } from "@/components/PrivateAmount";
import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Section } from "@/components/ui/Section";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Text } from "@/components/ui/Text";
import { MASK } from "@/lib/blur-text";
import { updateCloseDay, updateUnrecordedCap } from "@/lib/mutations";
import type { ClosedMonthRow } from "@/lib/queries";
import { toTypedAmount } from "@/lib/typed-amount";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useToast } from "@/providers/ToastProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

interface MonthCloseHistorySheetProps {
  open: boolean;
  onClose: () => void;
  history: ClosedMonthRow[];
  summary: CloseHistorySummary;
  unrecordedCap: number | null;
  closeDay: number;
}

const READING_DAYS = [1, 3, 5, 10, 15];

/**
 * What closing months has added up to, and the two settings that only mean
 * anything next to it. The allowance in particular: a cap picked out of the
 * air is a number to fail against, while one shown beside the user's own last
 * few months is a decision.
 */
export function MonthCloseHistorySheet({
  open,
  onClose,
  history,
  summary,
  unrecordedCap,
  closeDay,
}: MonthCloseHistorySheetProps) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const { hidden } = usePrivacy();
  const { toast } = useToast();
  const [capDraft, setCapDraft] = useState(() =>
    unrecordedCap === null ? "" : toTypedAmount(unrecordedCap, locale),
  );
  const [pending, setPending] = useState(false);

  const suggested = suggestUnrecordedCap(summary);
  // « 1 200 » and « 1 200,50 » as well as "1200": the shapes the app's
  // own figures are printed in.
  const parsedCap = parseTypedAmount(capDraft);
  const capIsUsable = parsedCap !== null;

  async function saveCap(value: number | null) {
    setPending(true);
    const response = await updateUnrecordedCap(value);
    setPending(false);
    if (response.error) {
      toast(response.error, "error");
      return;
    }
    setCapDraft(value === null ? "" : toTypedAmount(value, locale));
    toast(response.message ?? t("monthCloseHistory.saved"), "success");
  }

  async function saveCloseDay(day: number) {
    setPending(true);
    const response = await updateCloseDay(day);
    setPending(false);
    if (response.error) {
      toast(response.error, "error");
      return;
    }
    toast(response.message ?? t("monthCloseHistory.saved"), "success");
  }

  return (
    <EntrySheet
      visible={open}
      onClose={onClose}
      title={t("monthCloseHistory.title")}
      closeLabel={t("common.close")}
    >
      <View className="gap-9">
        <PrivateAmount className="text-base text-muted-foreground">
          {summary.baseline !== null
            ? t("monthCloseHistory.normalMonthCost", {
                amount: formatEuro(summary.baseline),
              })
            : history.length > 0
              ? t("monthCloseHistory.oneMoreForBaseline")
              : t("monthCloseHistory.closeFromSurface", {
                  surface: t("nav.plan"),
                })}
        </PrivateAmount>

        {history.length > 0 ? (
          <View>
            {history.map((row) => (
              <PageRow
                key={row.monthKey}
                surface={PHONE_PALETTE.sheet}
                name={capitalised(row.label)}
                detail={
                  row.status === "baseline"
                    ? t("monthCloseHistory.startingPoint")
                    : row.status === "over-recorded"
                      ? t("monthCloseHistory.needsLook")
                      : t("monthCloseHistory.neverRecordedAmount", {
                          amount: hidden ? MASK : formatEuro(row.unrecorded ?? 0),
                        })
                }
                amount={row.kept === null ? undefined : formatEuro(row.kept)}
                under={
                  row.keptRate === null
                    ? null
                    : t("monthCloseHistory.keptPercent", {
                        rate: Math.round(row.keptRate),
                      })
                }
              />
            ))}
          </View>
        ) : null}

        <Section
          title={t("monthCloseHistory.readingDayHeading")}
          detail={t("monthCloseHistory.readingDayHint")}
        >
          <SegmentedControl
            label={t("monthCloseHistory.readingDayHeading")}
            segments={READING_DAYS.map((day) => ({
              value: String(day),
              label: String(day),
              disabled: pending,
            }))}
            value={String(closeDay)}
            onChange={(day) => void saveCloseDay(Number(day))}
          />
        </Section>

        {history.length > 0 || unrecordedCap !== null ? (
          <Section
            title={t("common.unrecordedAllowance")}
            detail={t("monthCloseHistory.allowanceHint")}
          >
            <Input
              keyboardType="decimal-pad"
              placeholder="180"
              value={capDraft}
              onChangeText={setCapDraft}
              accessibilityLabel={t("common.unrecordedAllowance")}
            />
            <View className="flex-row flex-wrap items-center gap-2">
              <Button
                label={t("common.save")}
                disabled={pending || !capIsUsable}
                onPress={() => {
                  if (parsedCap !== null) {
                    void saveCap(parsedCap);
                  }
                }}
              />
              {suggested !== null && suggested !== unrecordedCap ? (
                <Button
                  label={t("monthCloseHistory.useSuggested", {
                    amount: formatEuro(suggested),
                  })}
                  variant="secondary"
                  disabled={pending}
                  onPress={() => void saveCap(suggested)}
                />
              ) : null}
              {unrecordedCap !== null ? (
                <Button
                  label={t("common.remove")}
                  variant="ghost"
                  disabled={pending}
                  onPress={() => void saveCap(null)}
                />
              ) : null}
            </View>
            {suggested === null && summary.sample < MIN_CLOSES_FOR_CAP ? (
              <Text variant="muted">
                {t("monthCloseHistory.needMoreForSuggestion")}
              </Text>
            ) : null}
          </Section>
        ) : null}
      </View>
    </EntrySheet>
  );
}
