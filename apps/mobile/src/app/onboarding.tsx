import { useEffect, useMemo, useState } from "react";
import { BackHandler, View } from "react-native";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import Animated from "react-native-reanimated";

import { CURRENCIES } from "@finance/core/constants";
import { groupCategoriesByType } from "@finance/core/categories";
import {
  monthLabels,
  MONTH_STEPS,
  monthsEvery,
} from "@finance/core/recurrence";
import type { Category } from "@finance/core/types/database";

import { ConnectBankSheet } from "@/components/bank/ConnectBankSheet";
import { AiWelcomeStep } from "@/components/onboarding/AiWelcomeStep";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FADE_IN } from "@/components/motion/fade";
import { OptionPicker } from "@/components/pickers/OptionPicker";
import { Field } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Input } from "@/components/ui/Input";
import { Press } from "@/components/ui/Press";
import { Screen, ScreenBody, useHeadSurface } from "@/components/ui/Screen";
import { Text } from "@/components/ui/Text";
import { useBankState } from "@/hooks/useBankState";
import { useFlag } from "@/hooks/useFlag";
import { useRefreshable } from "@/hooks/useRefreshable";
import { shouldInvite } from "@/lib/bank-connect";
import { cn } from "@/lib/cn";
import { useOnboarding } from "@/providers/OnboardingProvider";
import { upsertRecurringTemplate } from "@/lib/mutations";
import { getCategories } from "@/lib/queries";
import { useAuth } from "@/providers/AuthProvider";
import { useCurrency } from "@/providers/CurrencyProvider";
import { useToast } from "@/providers/ToastProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

type Step = "currency" | "income" | "recurring" | "bank" | "ai";

/**
 * The bank step comes after the charges and only where connecting one is
 * possible, as on the web: after typing a charge or two by hand is when "let
 * your bank do this" means something. The AI account comes last, behind
 * `ai.account`. There is no "done" step: the last one finishes, as on the
 * web, and the meter counted a step nobody saw.
 */
function stepsFor(offerBank: boolean, offerAi: boolean): Step[] {
  return [
    "currency",
    "income",
    "recurring",
    ...(offerBank ? (["bank"] as const) : []),
    ...(offerAi ? (["ai"] as const) : []),
  ];
}

/**
 * First-run setup. Currency is required because it changes how every figure in
 * the app reads; the rest is skippable, since forcing setup is a common cause
 * of first-session abandonment and everything here is reachable later.
 *
 * The goal is a dashboard with real numbers in it by the end, rather than a
 * screen of zeros that gives a new user nothing to react to.
 */
export default function OnboardingScreen() {
  const t = useT();
  const locale = useLocale();
  const { user } = useAuth();
  const router = useRouter();
  const { currency, setCurrency } = useCurrency();
  const { toast } = useToast();
  const { markComplete } = useOnboarding();

  /*
   * The steps walked so far, so Back returns to the one before rather than
   * to a fixed predecessor, whichever way the reader came. The web keeps the same stack in
   * the browser's history; here it is state, and Android's back button walks
   * it too.
   */
  // A setup card on Le point opens on the salary or the charges (`?from=`).
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [history, setHistory] = useState<Step[]>([
    from === "income" || from === "recurring" ? from : "currency",
  ]);
  const step = history[history.length - 1]!;
  const [incomeLabel, setIncomeLabel] = useState("");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [incomeDay, setIncomeDay] = useState("1");
  // Every month unless the reader says otherwise, as on the web: « Pas tous
  // les mois ? » opens the rhythm and its first month.
  const [incomeRhythmOpen, setIncomeRhythmOpen] = useState(false);
  const [incomeStep, setIncomeStep] = useState("1");
  const [incomeFirstMonth, setIncomeFirstMonth] = useState(
    String(new Date().getMonth() + 1),
  );
  const incomeMonths = monthsEvery(
    Number(incomeStep),
    Number(incomeFirstMonth),
  );
  const [expenseName, setExpenseName] = useState<string | null>(null);
  const [expenseLabel, setExpenseLabel] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDay, setExpenseDay] = useState("1");
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(0);

  const { data } = useRefreshable(async () => {
    if (!user) {
      return { categories: [] as Category[] };
    }
    return { categories: await getCategories(user.id) };
  }, [user?.id], { reads: ["categories"] });

  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);
  const groups = useMemo(
    () => groupCategoriesByType(categories, { locale }),
    [categories, locale],
  );
  const incomeCategory = groups.find((g) => g.type === "income")?.categories[0];
  const expenseCategories =
    groups.find((g) => g.type === "expense")?.categories ?? [];

  const { bank } = useBankState();
  const offerBank = bank !== null && shouldInvite("welcome", bank);
  const offerAi = useFlag("ai.account");
  const stepOrder = stepsFor(offerBank, offerAi);
  // Connected at the bank step: setup ends on the Bank screen, where its
  // history comes in — after the AI step rather than instead of it.
  const [bankJustConnected, setBankJustConnected] = useState(false);
  const stepIndex = stepOrder.indexOf(step);

  function goTo(next: Step) {
    setHistory((walked) => [...walked, next]);
  }

  function goBack() {
    setHistory((walked) => (walked.length > 1 ? walked.slice(0, -1) : walked));
  }

  const canGoBack = history.length > 1;
  useEffect(() => {
    if (!canGoBack) {
      return;
    }
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        goBack();
        return true;
      },
    );
    return () => subscription.remove();
  }, [canGoBack]);
  const [bankOpen, setBankOpen] = useState(false);

  async function finish(to: Href = "/") {
    // Update shared state before navigating, or the navigator still reads
    // "incomplete" and sends us straight back here.
    await markComplete();
    router.replace(to);
  }

  /** What follows the charges: the bank step, the AI step, or the end. */
  function afterCharges() {
    if (offerBank) {
      goTo("bank");
    } else if (offerAi) {
      goTo("ai");
    } else {
      void finish();
    }
  }

  /** What follows the bank: the AI step where there is one. */
  function afterBank() {
    if (offerAi) {
      goTo("ai");
    } else {
      void finish();
    }
  }

  async function saveMonthly(
    categoryId: string,
    amount: string,
    dayOfMonth: string,
    description?: string,
    months: number[] | null = null,
  ): Promise<boolean> {
    const result = await upsertRecurringTemplate({
      categoryId,
      amount,
      recurrence: "monthly",
      dayOfMonth,
      ...(months ? { months } : {}),
      pricingType: "fixed",
      active: true,
      ...(description?.trim() ? { description: description.trim() } : {}),
    });
    if (result.error) {
      toast(result.error, "error");
      return false;
    }
    return true;
  }

  /** Continue from the income step, keeping an amount that was typed. */
  async function handleIncome() {
    if (!incomeCategory || !incomeAmount.trim()) {
      goTo("recurring");
      return;
    }
    setPending(true);
    const ok = await saveMonthly(
      incomeCategory.id,
      incomeAmount,
      incomeDay,
      incomeLabel,
      incomeMonths,
    );
    setPending(false);
    if (ok) {
      toast(t("onboarding.incomeAdded"), "success");
      goTo("recurring");
    }
  }

  /** Save the charge on screen, and stay here so another can be added. */
  async function handleExpense() {
    const category = expenseCategories.find((c) => c.id === expenseName);
    if (!category || !expenseAmount.trim()) {
      return;
    }
    setPending(true);
    const ok = await saveMonthly(
      category.id,
      expenseAmount,
      expenseDay,
      expenseLabel,
    );
    setPending(false);
    if (ok) {
      setAdded((count) => count + 1);
      setExpenseLabel("");
      setExpenseAmount("");
      setExpenseName(null);
      toast(
        t("onboarding.templateAdded", {
          name: expenseLabel.trim() || category.name,
        }),
        "success",
      );
    }
  }

  /**
   * Continue from the charges step, keeping a charge that was filled in but
   * never submitted with "Add this one" — as the web does. It used to be
   * dropped without a word.
   */
  async function handleRecurringContinue() {
    const category = expenseCategories.find((c) => c.id === expenseName);
    if (!category || !expenseAmount.trim()) {
      afterCharges();
      return;
    }
    setPending(true);
    const ok = await saveMonthly(
      category.id,
      expenseAmount,
      expenseDay,
      expenseLabel,
    );
    setPending(false);
    if (ok) {
      setAdded((count) => count + 1);
      toast(
        t("onboarding.templateAdded", {
          name: expenseLabel.trim() || category.name,
        }),
        "success",
      );
      afterCharges();
    }
  }

  const heads: Record<Step, { title: string; body: string }> = {
    currency: {
      title: t("onboarding.welcomeTitle"),
      body: t("mix.welcomeBody"),
    },
    income: {
      title: t("onboarding.incomeTitle"),
      body: t("onboarding.incomeBody"),
    },
    recurring: {
      title: t("onboarding.expensesTitle"),
      body: t("onboarding.expensesBody"),
    },
    bank: {
      title: t("bankConnect.inviteWelcome"),
      body: t("bankConnect.notConnectedBody"),
    },
    ai: { title: t("aiAccount.welcomeTitle"), body: t("aiAccount.welcomeBody") },
  };
  const skip = (onPress: () => void) => (
    <Button
      label={t("onboarding.skipForNow")}
      variant="secondary"
      size="lg"
      disabled={pending}
      onPress={onPress}
    />
  );

  return (
    <Screen
      title={t("common.setUp")}
      tone="month"
      menu={false}
      typed
      back={
        canGoBack && !pending
          ? { label: t("onboarding.back"), onPress: goBack }
          : undefined
      }
      under={
        <StepHead
          key={step}
          step={stepIndex}
          steps={stepOrder.length}
          title={heads[step].title}
          body={heads[step].body}
        />
      }
    >
      {/* Keyed by the step: each starts at its top. */}
      <ScreenBody key={step} gap={36}>
        {step === "currency" ? (
          <>
            <View className="gap-5">
              <View className="gap-1.5">
                <Text className="text-xl font-semibold">
                  {t("onboarding.currencyTitle")}
                </Text>
                <Text variant="muted">{t("onboarding.currencyBody")}</Text>
              </View>
              <View accessibilityRole="radiogroup" className="gap-2">
                {CURRENCIES.map((code) => (
                  <ChoiceRow
                    key={code}
                    label={t(`common.currencies.${code}`)}
                    selected={currency === code}
                    onPress={() => setCurrency(code)}
                  />
                ))}
              </View>
            </View>
            <Button
              label={t("onboarding.continue")}
              size="lg"
              onPress={() => goTo("income")}
            />
          </>
        ) : null}

        {step === "income" ? (
          <>
            <View className="gap-5">
              <Field label={t("recurring.descriptionOptional")}>
                <Input
                  accessibilityLabel={t("recurring.descriptionOptional")}
                  value={incomeLabel}
                  onChangeText={setIncomeLabel}
                  maxLength={500}
                  placeholder={t("onboarding.incomeLabelPlaceholder")}
                />
              </Field>
              <AmountAndDay
                amountLabel={
                  incomeMonths
                    ? t("onboarding.paymentAmount")
                    : t("onboarding.monthlyAmount")
                }
                amount={incomeAmount}
                onAmount={setIncomeAmount}
                day={incomeDay}
                onDay={setIncomeDay}
              />
              {incomeRhythmOpen ? (
                <>
                  <Field label={t("recurring.rhythm")}>
                    <OptionPicker
                      label={t("recurring.rhythm")}
                      options={MONTH_STEPS.map((value) => ({
                        value: String(value),
                        label: t(`recurring.rhythmEvery.${value}`),
                      }))}
                      value={incomeStep}
                      onChange={setIncomeStep}
                      columns={1}
                      searchable={false}
                    />
                  </Field>
                  {incomeMonths ? (
                    <Field label={t("recurring.firstMonth")}>
                      <OptionPicker
                        label={t("recurring.firstMonth")}
                        options={Object.entries(monthLabels(locale)).map(
                          ([value, label]) => ({ value, label }),
                        )}
                        value={incomeFirstMonth}
                        onChange={setIncomeFirstMonth}
                        columns={3}
                        searchable={false}
                      />
                    </Field>
                  ) : null}
                </>
              ) : (
                <Button
                  label={t("onboarding.otherRhythm")}
                  variant="secondary"
                  size="sm"
                  className="self-start"
                  onPress={() => setIncomeRhythmOpen(true)}
                />
              )}
            </View>
            <View className="gap-3">
              {/* Continue whatever is typed, as on the web; the label says
                  when continuing also saves. */}
              <Button
                label={
                  pending
                    ? t("onboarding.saving")
                    : incomeAmount.trim()
                      ? t("onboarding.addIncome")
                      : t("onboarding.continue")
                }
                size="lg"
                disabled={pending}
                onPress={() => void handleIncome()}
              />
              {skip(() => goTo("recurring"))}
            </View>
          </>
        ) : null}

        {step === "recurring" ? (
          <>
            <View className="gap-5">
              <Field label={t("onboarding.category")}>
                <View className="flex-row flex-wrap gap-2">
                  {expenseCategories.slice(0, 8).map((category) => {
                    const selected = expenseName === category.id;
                    return (
                      <Press
                        key={category.id}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => setExpenseName(category.id)}
                        className={cn(
                          "min-h-12 max-w-full flex-row items-center gap-2 rounded-full border-2 bg-well py-1 pl-1.5 pr-4",
                          // An edge is a state: the icon's own colour would
                          // go under a filled one.
                          selected ? "border-foreground" : "border-transparent",
                        )}
                      >
                        <CategoryIcon
                          icon={category.icon}
                          className="rounded-full"
                        />
                        <Text className="shrink text-[15px] font-medium">
                          {category.name}
                        </Text>
                      </Press>
                    );
                  })}
                </View>
              </Field>
              <Field label={t("recurring.descriptionOptional")}>
                <Input
                  accessibilityLabel={t("recurring.descriptionOptional")}
                  value={expenseLabel}
                  onChangeText={setExpenseLabel}
                  maxLength={500}
                  placeholder={t("onboarding.expenseLabelPlaceholder")}
                />
              </Field>
              <AmountAndDay
                amountLabel={t("onboarding.monthlyAmount")}
                amount={expenseAmount}
                onAmount={setExpenseAmount}
                day={expenseDay}
                onDay={setExpenseDay}
              />
              <View className="gap-2">
                <Button
                  label={
                    pending
                      ? t("onboarding.adding")
                      : t("onboarding.addThisOne")
                  }
                  variant="secondary"
                  disabled={pending || !expenseName || !expenseAmount.trim()}
                  onPress={() => void handleExpense()}
                />
                {added > 0 ? (
                  <Text variant="muted" accessibilityLiveRegion="polite">
                    {t("onboarding.addedCount", { count: added })}
                  </Text>
                ) : null}
              </View>
            </View>
            <View className="gap-3">
              <Button
                label={
                  pending
                    ? t("onboarding.saving")
                    : offerBank || offerAi
                      ? t("onboarding.continue")
                      : t("removal.onboardingFinish")
                }
                size="lg"
                disabled={pending}
                onPress={() => void handleRecurringContinue()}
              />
              {skip(afterCharges)}
            </View>
          </>
        ) : null}

        {step === "bank" ? (
          <>
            <View className="gap-2">
              <Text>{t("bankConnect.factReadOnly")}</Text>
              <Text variant="muted">{t("bankConnect.priceNote")}</Text>
            </View>
            <View className="gap-3">
              <Button
                label={t("bankConnect.sheetTitle")}
                size="lg"
                onPress={() => setBankOpen(true)}
              />
              {skip(afterBank)}
            </View>
          </>
        ) : null}

        {step === "ai" ? (
          <AiWelcomeStep
            onDone={() => {
              void finish(bankJustConnected ? ("/bank" as Href) : "/");
            }}
          />
        ) : null}
      </ScreenBody>

      {step === "bank" ? (
        <ConnectBankSheet
          open={bankOpen}
          onOpenChange={setBankOpen}
          onConnected={() => {
            toast(t("bankConnect.connected"), "success");
            // Setup ends on the Bank screen, where the history comes
            // in, rather than on a Bearing still waiting for it — after
            // the AI step, where there is one.
            if (offerAi) {
              setBankJustConnected(true);
              goTo("ai");
            } else {
              void finish("/bank" as Href);
            }
          }}
        />
      ) : null}
    </Screen>
  );
}

/** How far the setup is, then what this step is about, in the head's ink. */
function StepHead({
  step,
  steps,
  title,
  body,
}: {
  step: number;
  steps: number;
  title: string;
  body: string;
}) {
  const t = useT();
  const { ink } = useHeadSurface();
  return (
    <>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={t("onboarding.progress")}
        accessibilityValue={{ min: 1, max: steps, now: step + 1 }}
        className="flex-row gap-1.5"
      >
        {Array.from({ length: steps }, (_, index) => (
          <View
            key={index}
            className="h-1.5 flex-1 rounded-full"
            style={{ backgroundColor: index <= step ? ink : `${ink}2e` }}
          />
        ))}
      </View>
      <Animated.View entering={FADE_IN} className="gap-2 pt-2">
        <Text
          accessibilityRole="header"
          className="font-semibold"
          style={{ fontSize: 30, lineHeight: 35, color: ink }}
          maxFontSizeMultiplier={1.2}
        >
          {title}
        </Text>
        <Text style={{ color: ink }}>{body}</Text>
      </Animated.View>
    </>
  );
}

/** What comes or goes each month, and the day it does, side by side. */
function AmountAndDay({
  amountLabel,
  amount,
  onAmount,
  day,
  onDay,
}: {
  amountLabel: string;
  amount: string;
  onAmount: (value: string) => void;
  day: string;
  onDay: (value: string) => void;
}) {
  const t = useT();
  return (
    <View className="flex-row gap-3">
      <Field label={amountLabel} className="min-w-0 flex-1 justify-end">
        <Input
          accessibilityLabel={amountLabel}
          value={amount}
          onChangeText={onAmount}
          keyboardType="decimal-pad"
          placeholder="0"
        />
      </Field>
      <Field
        label={t("onboarding.dayOfMonth")}
        className="min-w-0 flex-1 justify-end"
      >
        <Input
          accessibilityLabel={t("onboarding.dayOfMonth")}
          value={day}
          onChangeText={onDay}
          keyboardType="number-pad"
          placeholder="1"
        />
      </Field>
    </View>
  );
}
