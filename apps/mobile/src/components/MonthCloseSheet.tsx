import { useEffect, useRef, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, { useReducedMotion, ZoomIn } from "react-native-reanimated";

import { parseTypedAmount } from "@finance/core/amount-input";
import {
  capitalised,
  formatPercentLabel,
  formatShortDate,
} from "@finance/core/constants";
import { DURATION } from "@finance/core/motion";
import {
  runwayDaysAdded,
  type MonthCloseResult,
  type RunMoment,
} from "@finance/core/month-close";

import { AnimatedAmount } from "@/components/AnimatedAmount";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import {
  EntrySheet,
  FigureInput,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import {
  deleteMonthClose,
  previewMonthCloseFor,
  recordMonthClose,
} from "@/lib/mutations";
import { readCashBalance } from "@/lib/queries";
import { toTypedAmount } from "@/lib/typed-amount";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useToast } from "@/providers/ToastProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { figureSize, figureStyle, PAGE } from "@/theme/pages";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

interface MonthCloseSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  year: number;
  month: number;
  monthLabel: string;
  /** The date whose balance the user is being asked for. */
  observeOn: string;
  isBaseline: boolean;
  /** One month of unavoidable outgoings, for the runway translation. */
  monthlyCommitted: number;
  unrecordedCap: number | null;
  /** What a normal month's unrecorded spending has been, if known yet. */
  baseline: number | null;
}

type Stage = "entering" | "checked" | "closed";

/** One line of the month's account: a name, and its figure across from it. */
function Figure({
  label,
  value,
  over = false,
}: {
  label: string;
  value: string;
  over?: boolean;
}) {
  return (
    <View className="flex-row flex-wrap items-baseline gap-x-4">
      <Text className="shrink grow">{label}</Text>
      <PrivateAmount
        numberOfLines={1}
        className={cn(
          "text-base font-semibold",
          over ? "text-destructive" : "text-foreground",
        )}
      >
        {value}
      </PrivateAmount>
    </View>
  );
}

/**
 * The only thing the app asks the user for that it cannot work out itself.
 * Mirrors the web MonthCloseSheet: enter a balance, see what it means, then
 * commit — because a reconciliation that lands as a surprise after an
 * irreversible-feeling save is a reason not to close next month.
 */
export function MonthCloseSheet({
  open,
  onOpenChange,
  year,
  month,
  monthLabel,
  observeOn,
  isBaseline,
  monthlyCommitted,
  unrecordedCap,
  baseline,
}: MonthCloseSheetProps) {
  const locale = useLocale();
  const t = useT();
  const { ownerId } = useOwner();
  const formatEuro = useFormatCurrency();
  const { toast } = useToast();
  const [balance, setBalance] = useState("");
  const [stage, setStage] = useState<Stage>("entering");
  const [result, setResult] = useState<MonthCloseResult | null>(null);
  // What the close did to the run, once recorded; null when it is not news.
  const [run, setRun] = useState<RunMoment | null>(null);
  const colors = useThemeColors();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [pending, setPending] = useState(false);
  const [fromStatement, setFromStatement] = useState(false);
  // Whether the reader has typed anything since the sheet opened, which a
  // late-arriving statement reading must never overwrite.
  const typed = useRef(false);

  /*
   * The web asks the bank for today's balance when its sheet opens. The phone
   * cannot reach the bank, but it can read the stored statement — and for the
   * reading day itself, which is the date the question is about, rather than
   * for today. Only a complete reading fills the field: a sum missing one of
   * the counted accounts is not a balance. Anything the reader has already
   * typed wins.
   */
  useEffect(() => {
    if (!open || stage !== "entering" || !ownerId) {
      return;
    }
    let live = true;
    void readCashBalance(ownerId, observeOn)
      .then((cash) => {
        if (!live || !cash?.ok || typed.current) {
          return;
        }
        setBalance(toTypedAmount(cash.total, locale, 2));
        setFromStatement(true);
      })
      .catch(() => {
        // An empty field is the ordinary way in; nothing to say.
      });
    return () => {
      live = false;
    };
  }, [open, stage, ownerId, observeOn, locale]);

  function dismiss() {
    onOpenChange(false);
    setBalance("");
    setStage("entering");
    setResult(null);
    setRun(null);
    setFromStatement(false);
    typed.current = false;
  }

  /*
   * `Number(balance.replace(",", "."))` rejected every shape the app's own
   * formatter prints over a thousand — "1 234,56" kept its space and came
   * back NaN — so the button simply never enabled. `parseTypedAmount` reads
   * either convention, and returns null so an unreadable entry can say so.
   */
  const parsed = parseTypedAmount(balance);
  const parsedBalance = parsed ?? 0;
  const balanceIsUsable = parsed !== null;
  const balanceIsUnreadable = balance.trim() !== "" && parsed === null;

  async function check() {
    setPending(true);
    const response = await previewMonthCloseFor(year, month, parsedBalance);
    setPending(false);

    if (response.error || !response.result) {
      toast(response.error ?? t("monthClose.couldNotWorkOut"), "error");
      return;
    }
    setResult(response.result);
    setStage("checked");
  }

  async function confirm() {
    setPending(true);
    const response = await recordMonthClose(
      year,
      month,
      parsedBalance,
      locale,
    );
    setPending(false);

    if (response.error || !response.result) {
      toast(response.error ?? t("monthClose.couldNotClose"), "error");
      return;
    }
    setResult(response.result);
    setRun(response.run);
    setStage("closed");
  }

  async function undo() {
    setPending(true);
    const response = await deleteMonthClose(year, month);
    setPending(false);

    if (response.error) {
      toast(response.error, "error");
      return;
    }
    toast(t("monthClose.reopened", { month: monthLabel }), "success");
    dismiss();
  }

  const days = result ? runwayDaysAdded(result.kept, monthlyCommitted) : null;
  const rateLine =
    result && result.keptRate !== null
      ? t("monthClose.keptRate", {
          rate: formatPercentLabel(result.keptRate, locale),
        })
      : t("monthClose.keptRateUnknown");
  const overCap =
    unrecordedCap !== null &&
    result?.unrecorded !== null &&
    result?.unrecorded !== undefined &&
    result.unrecorded > unrecordedCap;

  return (
    <EntrySheet
      visible={open}
      onClose={dismiss}
      title={
        stage === "entering"
          ? t("monthClose.closeMonth", { month: monthLabel })
          : capitalised(monthLabel)
      }
      closeLabel={t("monthClose.close")}
      footer={
        stage === "entering" ? (
          <SaveButton
            label={
              pending
                ? t("monthClose.working")
                : t("monthClose.seeWhatThatMeans")
            }
            disabled={pending || !balanceIsUsable}
            onPress={() => void check()}
          />
        ) : stage === "checked" ? (
          <View className="gap-2">
            <SaveButton
              label={
                pending
                  ? t("monthClose.closing")
                  : t("monthClose.closeMonth", { month: monthLabel })
              }
              disabled={pending}
              onPress={() => void confirm()}
            />
            <Button
              label={t("monthClose.changeTheBalance")}
              variant="ghost"
              disabled={pending}
              onPress={() => setStage("entering")}
            />
          </View>
        ) : (
          <View className="gap-2">
            <SaveButton label={t("monthClose.done")} onPress={dismiss} />
            <Button
              label={t("monthClose.reopenShort")}
              variant="ghost"
              disabled={pending}
              onPress={() => void undo()}
            />
          </View>
        )
      }
    >
      {stage === "entering" ? (
        <View className="gap-5">
          <FigureInput
            value={balance}
            onChange={(value) => {
              typed.current = true;
              setBalance(value);
              setFromStatement(false);
            }}
            ink={colors.foreground}
            label={t("monthClose.balanceOn", {
              date: formatShortDate(observeOn, locale),
            })}
            caption={t("monthClose.balancePrompt", {
              date: formatShortDate(observeOn, locale),
            })}
          />
          {balanceIsUnreadable ? (
            <Text
              accessibilityLiveRegion="polite"
              className="text-center text-destructive"
            >
              {t("monthClose.balanceUnreadable", {
                example: t("monthClose.balancePlaceholder"),
              })}
            </Text>
          ) : null}
          <Text variant="muted">
            {fromStatement
              ? t("planScreen.filledFromStatement", {
                  date: formatShortDate(observeOn, locale),
                })
              : isBaseline
                ? t("monthClose.baselineNote")
                : t("monthClose.sameDayNote")}
          </Text>
        </View>
      ) : null}

      {stage !== "entering" && result ? (
        <View className="gap-7">
          {stage === "closed" && result.kept !== null && result.kept > 0 ? (
            // The moment: what the month kept, counting up in the colour a
            // moment is allowed, and the run if the close extended it.
            <View className="items-center gap-1 pt-3">
              <Text variant="muted">
                {t("monthClose.keptIn", { month: monthLabel })}
              </Text>
              <AnimatedAmount
                value={result.kept}
                startFrom={0}
                format={formatEuro}
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={[
                  figureStyle(
                    figureSize(
                      formatEuro(result.kept),
                      width - PAGE.gutter * 2,
                      68,
                    ),
                  ),
                  { color: colors.primary },
                ]}
              />
              <Text variant="muted" className="text-center">
                {rateLine}
              </Text>
              {run ? (
                <Animated.View
                  // After the count has landed.
                  entering={
                    reduceMotion
                      ? undefined
                      : ZoomIn.duration(DURATION.enter).delay(DURATION.count)
                  }
                  className="mt-3 max-w-full flex-row items-center gap-2 rounded-full bg-primary/15 px-4 py-2.5"
                >
                  <Ionicons
                    name="flame"
                    size={ICON.md}
                    color={colors.primary}
                  />
                  <Text className="shrink text-sm font-medium text-primary">
                    {t(
                      run.record
                        ? "monthClose.runRecord"
                        : "monthClose.runExtended",
                      { count: run.streak },
                    )}
                  </Text>
                </Animated.View>
              ) : null}
              {days !== null ? (
                <Text variant="muted" className="mt-3 text-center">
                  {t("monthClose.runwayBought", { count: days })}
                </Text>
              ) : null}
            </View>
          ) : (
            <View className="gap-1">
              <PrivateAmount className="text-xl font-semibold">
                {result.status === "baseline"
                  ? t("monthClose.startingPointSet")
                  : result.status === "over-recorded"
                    ? t("monthClose.somethingMissing")
                    : result.kept !== null && result.kept > 0
                      ? t("monthClose.youKept", {
                          amount: formatEuro(result.kept),
                        })
                      : t("monthClose.costMoreThanItBrought", {
                          month: monthLabel,
                        })}
              </PrivateAmount>
              <PrivateAmount className="text-sm text-muted-foreground">
                {result.status === "baseline"
                  ? t("monthClose.baselineSet", {
                      amount: formatEuro(result.closingBalance),
                      date: formatShortDate(observeOn, locale),
                    })
                  : result.status === "over-recorded"
                    ? t("monthClose.unexplainedCredit", {
                        amount: formatEuro(result.unexplainedCredit ?? 0),
                      })
                    : rateLine}
              </PrivateAmount>
              {days !== null ? (
                <Text variant="muted">
                  {t("monthClose.runwayBought", { count: days })}
                </Text>
              ) : null}
            </View>
          )}

          <View className="gap-3">
            <Figure
              label={t("monthClose.cameIn")}
              value={formatEuro(result.flows.income)}
            />
            <Figure
              label={t("monthClose.recordedSpending")}
              value={formatEuro(result.flows.expenses)}
            />
            <Figure
              label={t("monthClose.setAside")}
              value={formatEuro(result.flows.savings + result.flows.transfers)}
            />
            {result.unrecorded !== null ? (
              /* Destructive when the reader's own allowance has been passed,
                 and the ordinary ink otherwise — not green. Colour names what
                 kind of money a figure is, never whether it is good, and
                 PRODUCT.md refuses to hand out a score. Being over a line the
                 reader drew names something to go and find; being under it is
                 just the ordinary case. */
              <Figure
                label={t("monthClose.neverRecorded")}
                value={formatEuro(result.unrecorded)}
                over={overCap}
              />
            ) : null}
          </View>

          {result.unrecorded !== null ? (
            <PrivateAmount className="text-sm text-muted-foreground">
              {unrecordedCap !== null
                ? overCap
                  ? t("monthClose.overAllowance", {
                      over: formatEuro(result.unrecorded - unrecordedCap),
                      cap: formatEuro(unrecordedCap),
                    })
                  : t("monthClose.insideAllowance", {
                      cap: formatEuro(unrecordedCap),
                      spare: formatEuro(unrecordedCap - result.unrecorded),
                    })
                : baseline !== null
                  ? t("monthClose.normalMonth", {
                      amount: formatEuro(baseline),
                    })
                  : t("monthClose.unrecordedBlurb")}
            </PrivateAmount>
          ) : null}
        </View>
      ) : null}
    </EntrySheet>
  );
}
