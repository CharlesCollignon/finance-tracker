import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { View } from "react-native";

import { CLOSE_WAIT_REASON_KEYS } from "@finance/core/bank-balance";
import {
  capitalised,
  formatShortDate,
  lastDayIsoOfMonth,
} from "@finance/core/constants";
import { closeInvitation, type CloseableMonth } from "@finance/core/month-close";

import { MonthsCard } from "@/components/bearing/MonthsCard";
import { MonthCloseHistorySheet } from "@/components/MonthCloseHistorySheet";
import { MonthCloseSheet } from "@/components/MonthCloseSheet";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import type { HomeMonth } from "@/lib/home-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * One close, and every figure the sheet reads while it is open. Assembled
 * from live data to render the trigger, and frozen the moment it is pressed:
 * recording a close rewrites the very figures the open sheet is showing —
 * the month due usually empties, and the baseline is a median the new close
 * is one of — and driving the mounted sheet off them would tear it away,
 * reveal and undo included, the instant the refresh landed.
 */
interface ClosePrompt {
  month: CloseableMonth;
  monthlyCommitted: number;
  unrecordedCap: number | null;
  baseline: number | null;
}

/* ------------------------------------------------------------ the run */

/**
 * What the month is adding up to beyond itself: the run of months closed
 * under the allowance, the close that keeps it going, and « Vos mois ».
 *
 * The month close lives here since October 2026, when it left the Plan: a
 * month is closed where the month is read. The closes' detail and settings
 * open in a sheet from « Vos mois ». The web's card is its twin.
 */
export function MomentumCard({
  data,
  askedAt,
}: {
  data: HomeMonth;
  /**
   * The stamp of an ask to open the close — the attention row's « Faire le
   * bilan » — so that every ask opens it again on a tab that stays mounted.
   */
  askedAt?: string;
}) {
  const t = useT();
  const colors = useThemeColors();
  const close = data.close;
  const overview = close?.overview ?? null;
  const next = overview?.next ?? null;

  const [closing, setClosing] = useState<ClosePrompt | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const prompt: ClosePrompt | null =
    close && overview && next
      ? {
          month: next,
          monthlyCommitted: close.monthlyCommitted,
          unrecordedCap: overview.settings.unrecordedCap,
          baseline: overview.summary.baseline,
        }
      : null;
  const sheet = closing ?? prompt;

  // A new ask opens the close once, adjusted while rendering.
  const [answered, setAnswered] = useState<string | undefined>(undefined);
  if (askedAt && askedAt !== answered && prompt) {
    setAnswered(askedAt);
    setClosing(prompt);
    setSheetOpen(true);
  }

  const run = data.run;
  const running = run !== null && run.streak > 0;

  return (
    <>
      {run || next ? (
        <Section title={t("removal.momentumTitle")}>
          {run ? (
            <View className="flex-row items-center gap-4">
              <View
                className={
                  running
                    ? "h-14 w-14 items-center justify-center rounded-full bg-primary"
                    : "h-14 w-14 items-center justify-center rounded-full bg-well"
                }
              >
                <Ionicons
                  name="flame"
                  size={ICON.xl}
                  color={
                    running ? colors.primaryForeground : colors.mutedForeground
                  }
                />
              </View>
              <View className="min-w-0 flex-1 gap-0.5">
                <Text className="text-lg font-semibold">
                  {running
                    ? t("bearingMonth.run", { count: run.streak })
                    : t("bearingMonth.noRunYet")}
                </Text>
                <Text variant="muted">
                  {t("bearingMonth.runBody")}
                  {run.best > run.streak
                    ? ` ${t("bearingMonth.bestRun", { count: run.best })}.`
                    : ""}
                </Text>
              </View>
            </View>
          ) : null}

          {next && overview ? (
            <CloseDue
              next={next}
              overview={overview}
              wait={close?.wait ?? []}
              streak={run?.streak ?? 0}
              onOpen={() => {
                if (prompt) {
                  setClosing(prompt);
                  setSheetOpen(true);
                }
              }}
            />
          ) : null}
        </Section>
      ) : null}

      {overview && overview.history.length > 0 ? (
        <>
          <MonthsCard
            history={overview.history}
            onOpenDetails={() => setDetailsOpen(true)}
          />
          <MonthCloseHistorySheet
            open={detailsOpen}
            onClose={() => setDetailsOpen(false)}
            history={overview.history}
            summary={overview.summary}
            unrecordedCap={overview.settings.unrecordedCap}
            closeDay={overview.settings.closeDay}
          />
        </>
      ) : null}

      {sheet ? (
        <MonthCloseSheet
          open={sheetOpen}
          onOpenChange={(value) => {
            if (!value) {
              setSheetOpen(false);
            }
          }}
          year={sheet.month.year}
          month={sheet.month.month}
          monthLabel={sheet.month.label}
          observeOn={sheet.month.observeOn}
          isBaseline={sheet.month.isBaseline}
          monthlyCommitted={sheet.monthlyCommitted}
          unrecordedCap={sheet.unrecordedCap}
          baseline={sheet.baseline}
        />
      ) : null}
    </>
  );
}

/**
 * The month due: what closing it will compare against, why the bank has not
 * closed it yet when it should have, and the way in.
 */
function CloseDue({
  next,
  overview,
  wait,
  streak,
  onOpen,
}: {
  next: CloseableMonth;
  overview: NonNullable<HomeMonth["close"]>["overview"];
  wait: NonNullable<HomeMonth["close"]>["wait"];
  streak: number;
  onOpen: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const invitation = closeInvitation({
    isBaseline: next.isBaseline,
    unrecordedCap: overview.settings.unrecordedCap,
    baseline: overview.summary.baseline,
  });
  const detail =
    invitation.kind === "baseline"
      ? t("monthClose.inviteBaseline")
      : invitation.kind === "allowance"
        ? t("monthClose.inviteAllowance", { cap: format(invitation.cap) })
        : invitation.kind === "normal"
          ? t("monthClose.inviteNormal", {
              amount: format(invitation.baseline),
            })
          : t("monthClose.inviteBare");

  return (
    <View className="gap-5 rounded-card bg-well p-card">
      <View className="gap-1">
        {streak > 0 ? (
          <Text className="font-semibold">
            {t("futurePlan.runKeep", { month: next.label })}
          </Text>
        ) : null}
        <PrivateAmount className="text-base text-muted-foreground">
          {detail}
        </PrivateAmount>
      </View>
      {/* Why the bank has not closed it: named, so the fix — renewing one
          bank's consent, as a rule — is obvious. */}
      {wait.length > 0 ? (
        <View className="gap-3">
          <Text variant="muted">
            {t("monthClose.waitBody", {
              month: capitalised(next.label),
              date: formatShortDate(
                lastDayIsoOfMonth(next.year, next.month),
                locale,
              ),
            })}
          </Text>
          {wait.map((account) => (
            <View key={account.name}>
              <Text className="font-medium">
                {account.name.replace(" · ", ", ")}
              </Text>
              <Text variant="muted">
                {capitalised(t(CLOSE_WAIT_REASON_KEYS[account.reason]))}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      <Button
        label={
          next.isBaseline
            ? t("monthClose.setStartingBalance")
            : t("monthClose.closeTheMonth")
        }
        icon="arrow-forward"
        className="self-start"
        onPress={onOpen}
      />
    </View>
  );
}
