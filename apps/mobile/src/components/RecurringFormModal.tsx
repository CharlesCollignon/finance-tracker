import { useMemo, useState } from "react";
import { View } from "react-native";

import { parseTypedAmount } from "@finance/core/amount-input";
import {
  formatOccurrenceDates,
  scheduleDatesBefore,
} from "@finance/core/apply-recurring";
import { isPurchaseInsideWallet } from "@finance/core/categories";
import { getCurrentMonth, todayIsoLocal } from "@finance/core/constants";
import {
  dayOfWeekLabels,
  monthLabels,
  MONTH_STEPS,
  monthsEvery,
  normaliseMonths,
  rhythmOfMonths,
  type MonthRhythm,
} from "@finance/core/recurrence";
import { monthShort } from "@finance/core/i18n/calendar-names";
import type {
  Category,
  Recurrence,
  RecurringTemplateWithCategory,
} from "@finance/core/types/database";

import { PrivateAmount } from "@/components/PrivateAmount";
import { CategoryPicker } from "@/components/pickers/CategoryPicker";
import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import { OptionPicker } from "@/components/pickers/OptionPicker";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { DateField } from "@/components/ui/DateField";
import { Input } from "@/components/ui/Input";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { KIND_INK } from "@/components/add/kind-ink";
import {
  DangerAction,
  EntrySheet,
  Field,
  FigureInput,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { amountSign } from "@finance/core/amount-sign";
import { useToast } from "@/providers/ToastProvider";
import {
  deleteRecurringTemplate,
  upsertRecurringTemplate,
} from "@/lib/mutations";
import { cn } from "@/lib/cn";
import { toTypedAmount } from "@/lib/typed-amount";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { resolveMessage } from "@finance/core/i18n/t";
import {
  offersPropertyLink,
  type PropertyChoice,
} from "@finance/core/rental";

interface RecurringFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  template?: RecurringTemplateWithCategory | null;
  /**
   * The days this charge has been recorded on this month, today included.
   * When there are any, saving an edit asks whether they change too.
   */
  recordedThisMonth?: string[];
  /**
   * The user's properties, which a charge can belong to. With none, the
   * field is not drawn and not sent, so saving leaves the charge's property
   * as it was.
   */
  properties?: PropertyChoice[];
}

/** A charge that comes back, set up or edited, in a sheet of its own. */
export function RecurringFormModal({
  open,
  onClose,
  categories,
  template = null,
  recordedThisMonth = [],
  properties = [],
}: RecurringFormModalProps) {
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const t = useT();
  const { toast } = useToast();
  const isEditing = template !== null;
  const [categoryId, setCategoryId] = useState(template?.category_id ?? "");
  // In the reader's own shape — "12,5" in French — so the field reads back
  // exactly what it was given.
  const [amount, setAmount] = useState(() =>
    template ? toTypedAmount(Number(template.amount), locale) : "",
  );
  // A charge priced in shares keeps its pricing when edited here: the share
  // count is editable, the fund is shown, and nothing is quietly turned into
  // a fixed amount. A fixed amount that tracks a fund keeps its fund too.
  // Choosing a different fund is done on the web, which has the search.
  const sharePriced = template?.pricing_type === "shares";
  const [shareCount, setShareCount] = useState(
    template?.share_count ? String(template.share_count) : "",
  );
  const [description, setDescription] = useState(template?.description ?? "");
  const [propertyId, setPropertyId] = useState(template?.property_id ?? "");
  const [recurrence, setRecurrence] = useState<Recurrence>(
    template?.recurrence ?? "monthly",
  );
  const [dayOfMonth, setDayOfMonth] = useState(
    String(template?.day_of_month ?? 1),
  );
  const [dayOfWeek, setDayOfWeek] = useState(
    String(template?.day_of_week ?? 1),
  );
  const [monthOfYear, setMonthOfYear] = useState(
    String(template?.month_of_year ?? 10),
  );
  const selectedCategory = categories.find(
    (category) => category.id === categoryId,
  );
  // A yearly charge counts a twelfth each month in what the month leaves:
  // said under the schedule, as the web does.
  const isYearlyExpense =
    recurrence === "yearly" && selectedCategory?.type === "expense";
  // « Bien » only where a property can matter, as on the web: not for a
  // DCA, nor a salary when nothing is let.
  const offerProperty = offersPropertyLink(
    selectedCategory?.type,
    properties,
    template?.property_id,
  );
  // The app's transfer to the broker, kept from the ticked DCAs, as on the
  // web: opened here through a link, it says so and keeps its pricing.
  const follows = template?.pricing_type === "purchases";
  // How often a monthly one comes round: every month, every 2, 3 or 6 from
  // a first month, or the months picked one by one (migration 084).
  const initialRhythm = rhythmOfMonths(template?.months ?? null);
  const [rhythm, setRhythm] = useState<MonthRhythm>(initialRhythm.rhythm);
  const [firstMonth, setFirstMonth] = useState(String(initialRhythm.first));
  const [pickedMonths, setPickedMonths] = useState<number[]>(
    template?.months ?? [],
  );
  // A transfer that follows the DCAs goes every month, so it has no rhythm.
  const offersRhythm = recurrence === "monthly" && !follows;
  const months = !offersRhythm
    ? null
    : rhythm === "some"
      ? normaliseMonths(pickedMonths)
      : monthsEvery(rhythm, Number(firstMonth));
  const isSpreadMonthlyExpense =
    months !== null && selectedCategory?.type === "expense";
  const rhythmOptions = useMemo(
    () =>
      [...MONTH_STEPS, "some" as const].map((value) => ({
        value: String(value),
        label: t(`recurring.rhythmEvery.${value}`),
      })),
    [t],
  );

  function chooseRhythm(value: string) {
    const next: MonthRhythm =
      value === "some" ? "some" : (Number(value) as MonthRhythm);
    if (next === "some" && pickedMonths.length === 0) {
      // Open on what was showing, so « Certains mois » starts from the
      // months already chosen rather than from none.
      setPickedMonths(
        rhythm === "some" || rhythm === 1
          ? [Number(firstMonth)]
          : (monthsEvery(rhythm, Number(firstMonth)) ?? []),
      );
    }
    setRhythm(next);
  }

  function togglePickedMonth(month: number) {
    setPickedMonths((current) =>
      current.includes(month)
        ? current.length > 1
          ? current.filter((m) => m !== month)
          : current
        : [...current, month],
    );
  }

  const [amountVaries, setAmountVaries] = useState(
    template?.amount_varies ?? false,
  );
  // « Avec un acompte », for a new monthly pay, as on the web.
  const [withAdvance, setWithAdvance] = useState(false);
  const [advanceDay, setAdvanceDay] = useState("15");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const offersAdvance =
    !isEditing &&
    recurrence === "monthly" &&
    !sharePriced &&
    !follows &&
    selectedCategory?.type === "income";
  const [startsOn, setStartsOn] = useState(template?.starts_on ?? "");
  const [endsOn, setEndsOn] = useState(template?.ends_on ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Both default to leaving this month alone: what was recorded at the old
  // amount was paid at the old amount, and a charge set up today did not
  // happen on the 5th unless the user says it did.
  const [applyToThisMonth, setApplyToThisMonth] = useState(false);
  const [startThisMonth, setStartThisMonth] = useState(false);

  /*
   * The days the schedule on screen falls on this month that are already
   * behind today — what "include this month" would record. Recomputed as the
   * fields change, so the choice only appears when it means something and
   * names the days it means.
   */
  const pastThisMonth = useMemo(() => {
    if (isEditing) {
      return [];
    }
    const day = Number(dayOfMonth);
    const weekday = Number(dayOfWeek);
    const monthNumber = Number(monthOfYear);
    const valid =
      recurrence === "weekly"
        ? Number.isInteger(weekday) && weekday >= 1 && weekday <= 7
        : Number.isInteger(day) &&
          day >= 1 &&
          day <= 31 &&
          (recurrence !== "yearly" ||
            (Number.isInteger(monthNumber) &&
              monthNumber >= 1 &&
              monthNumber <= 12));
    if (!valid) {
      return [];
    }
    const { year, month } = getCurrentMonth();
    return scheduleDatesBefore(
      {
        recurrence,
        day_of_month: recurrence === "weekly" ? null : day,
        day_of_week: recurrence === "weekly" ? weekday : null,
        month_of_year: recurrence === "yearly" ? monthNumber : null,
        months,
        starts_on: startsOn.trim() || null,
        ends_on: endsOn.trim() || null,
      },
      year,
      month,
      todayIsoLocal(),
    );
  }, [
    isEditing,
    recurrence,
    dayOfMonth,
    dayOfWeek,
    monthOfYear,
    months,
    startsOn,
    endsOn,
  ]);
  const askApplyTo = isEditing && recordedThisMonth.length > 0;
  const askStart = !isEditing && pastThisMonth.length > 0;

  // Chosen from the language's own names rather than typed as "1 = Monday"
  // or "a month from 1 to 12", which the fields used to ask for.
  const weekdayOptions = useMemo(
    () =>
      Object.entries(dayOfWeekLabels(locale)).map(([value, label]) => ({
        value,
        label,
      })),
    [locale],
  );
  const monthOptions = useMemo(
    () =>
      Object.entries(monthLabels(locale)).map(([value, label]) => ({
        value,
        label,
      })),
    [locale],
  );

  async function handleSave() {
    setPending(true);
    setError(null);
    const payload: Record<string, unknown> = {
      ...(isEditing ? { id: template.id } : {}),
      categoryId,
      description: description || undefined,
      recurrence,
      active: template?.active !== false,
      // Only a typed amount can vary; a share-priced or DCA-following one
      // has its own rule.
      amountVaries: !sharePriced && !follows && amountVaries,
      ...(offersAdvance && withAdvance && advanceAmount.trim()
        ? {
            advance: {
              day: advanceDay,
              amount: parseTypedAmount(advanceAmount) ?? 0,
              description: t("recurring.advanceWord"),
            },
          }
        : {}),
      ...(sharePriced
        ? {
            pricingType: "shares",
            shareCount,
            instrumentSymbol: template?.instrument_symbol ?? undefined,
            instrumentName: template?.instrument_name ?? undefined,
          }
        : follows
        ? {
            pricingType: "purchases",
            // Worked out by the server; the figure it had stands only when
            // next month holds no DCA.
            ...(template?.pricing_type === "purchases"
              ? { amount: Number(template.amount) }
              : {}),
          }
        : {
            pricingType: "fixed",
            // Whichever shape it was typed in, « 1 234,56 » included.
            // Unreadable is sent as nothing, which the schema answers with
            // its own message.
            amount: parseTypedAmount(amount) ?? 0,
            instrumentSymbol: template?.instrument_symbol ?? undefined,
            instrumentName: template?.instrument_name ?? undefined,
          }),
    };
    if (recurrence === "monthly") {
      payload.dayOfMonth = dayOfMonth;
      payload.months = months;
    } else if (recurrence === "weekly") {
      payload.dayOfWeek = dayOfWeek;
    } else {
      payload.monthOfYear = monthOfYear;
      payload.dayOfMonth = dayOfMonth;
    }
    if (startsOn.trim()) {
      payload.startsOn = startsOn.trim();
    }
    if (endsOn.trim()) {
      payload.endsOn = endsOn.trim();
    }
    // Only when the field was drawn: empty detaches, absent leaves it be.
    if (offerProperty) {
      payload.propertyId = propertyId;
    }
    // Only sent when the question was on screen, so an answer given to a
    // question that then disappeared is not acted on.
    if (askApplyTo) {
      payload.applyToThisMonth = applyToThisMonth;
    }
    if (askStart) {
      payload.startThisMonth = startThisMonth;
    }

    const result = await upsertRecurringTemplate(payload);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(
      isEditing ? t("recurring.updatedHint") : t("recurring.savedHint"),
      "success",
    );
    onClose();
  }

  async function handleDelete() {
    if (!template) {
      return;
    }
    setPending(true);
    const result = await deleteRecurringTemplate(template.id);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(t("recurring.deletedHint"));
    onClose();
  }

  const kind = selectedCategory?.type ?? "expense";
  const ink = KIND_INK[kind];
  const parsedAmount = parseTypedAmount(amount);

  return (
    <EntrySheet
      visible={open}
      onClose={onClose}
      title={
        isEditing
          ? t("recurring.editTitleMobile")
          : t("recurring.addTitleMobile")
      }
      closeLabel={t("recurring.close")}
      footer={
        <SaveButton
          label={pending ? t("recurring.saving") : t("recurring.save")}
          figure={
            !pending && !follows && !sharePriced && parsedAmount
              ? `${amountSign(kind)}${formatEuro(parsedAmount)}`
              : undefined
          }
          disabled={pending}
          onPress={() => void handleSave()}
        />
      }
    >
      <View className="gap-6 pt-1">
        {!follows && !sharePriced ? (
          <FigureInput
            value={amount}
            onChange={setAmount}
            ink={ink}
            sign={amountSign(kind)}
            label={
              recurrence === "yearly"
                ? t("recurring.annualAmount")
                : t("recurring.amount")
            }
          />
        ) : null}

        {/* Income included, as on the web: a salary is a recurring entry
            too, and one opened from the Income group has to find its
            category here. */}
        <Field label={t("recurring.category")}>
          <CategoryPicker
            label={t("recurring.category")}
            categories={categories}
            value={categoryId}
            onChange={setCategoryId}
          />
        </Field>

        {follows ? (
          <View className="gap-1 rounded-card bg-well p-card">
            <PrivateAmount className="text-base font-semibold">
              {t("recurring.followsPurchasesNow", {
                amount: formatEuro(Number(template.amount)),
              })}
            </PrivateAmount>
            <Text variant="muted">{t("recurring.followsPurchasesNote")}</Text>
          </View>
        ) : sharePriced ? (
          <Field
            label={t("recurring.shareCount")}
            hint={[
              template?.instrument_name ?? template?.instrument_symbol,
              template?.last_quote_price
                ? t("recurring.perSharePrice", {
                    price: formatEuro(Number(template.last_quote_price)),
                  })
                : null,
            ]
              .filter(Boolean)
              .join(", ")}
          >
            <Input
              accessibilityLabel={t("recurring.shareCount")}
              value={shareCount}
              onChangeText={setShareCount}
              keyboardType="number-pad"
            />
          </Field>
        ) : (
          <View className="gap-2">
            <ToggleRow
              label={t("recurring.amountVaries")}
              hint={t("recurring.amountVariesHint")}
              value={amountVaries}
              onChange={setAmountVaries}
            />
            {offersAdvance ? (
              <ToggleRow
                label={t("recurring.advance")}
                hint={t("recurring.advanceHint")}
                value={withAdvance}
                onChange={setWithAdvance}
              >
                {withAdvance ? (
                  <View className="flex-row gap-3 pt-3">
                    <Field
                      label={t("recurring.advanceAmount")}
                      className="min-w-0 flex-1 justify-end"
                    >
                      <Input
                        accessibilityLabel={t("recurring.advanceAmount")}
                        value={advanceAmount}
                        onChangeText={setAdvanceAmount}
                        keyboardType="decimal-pad"
                      />
                    </Field>
                    <Field
                      label={t("recurring.advanceDay")}
                      className="min-w-0 flex-1 justify-end"
                    >
                      <Input
                        accessibilityLabel={t("recurring.advanceDay")}
                        value={advanceDay}
                        onChangeText={setAdvanceDay}
                        keyboardType="number-pad"
                        maxLength={2}
                      />
                    </Field>
                  </View>
                ) : null}
              </ToggleRow>
            ) : null}
          </View>
        )}

        {offerProperty ? (
          <Field
            label={t("property.attachLabel")}
            hint={t("property.attachHint")}
          >
            <ChoiceChips
              label={t("property.attachLabel")}
              options={[
                { value: "", label: t("property.attachNone") },
                ...properties.map(({ id, name }) => ({
                  value: id,
                  label: name,
                })),
              ]}
              value={propertyId}
              onChange={setPropertyId}
            />
          </Field>
        ) : null}

        <Field label={t("recurring.description")}>
          <Input
            accessibilityLabel={t("recurring.description")}
            value={description}
            onChangeText={setDescription}
          />
        </Field>

        <Field
          label={t("recurring.schedule")}
          hint={isYearlyExpense ? t("recurring.yearlyNote") : undefined}
        >
          <ChoiceChips
            label={t("recurring.schedule")}
            fill
            options={(["monthly", "weekly", "yearly"] as const).map(
              (value) => ({ value, label: t(`recurring.${value}`) }),
            )}
            value={recurrence}
            onChange={setRecurrence}
          />
        </Field>

        {recurrence === "weekly" ? (
          <Field label={t("recurring.dayOfWeek")}>
            <OptionPicker
              label={t("recurring.dayOfWeek")}
              options={weekdayOptions}
              value={dayOfWeek}
              onChange={setDayOfWeek}
              columns={2}
              searchable={false}
            />
          </Field>
        ) : (
          <>
            {recurrence === "yearly" ? (
              <Field label={t("recurring.monthOfYear")}>
                <OptionPicker
                  label={t("recurring.monthOfYear")}
                  options={monthOptions}
                  value={monthOfYear}
                  onChange={setMonthOfYear}
                  columns={3}
                  searchable={false}
                />
              </Field>
            ) : null}
            {offersRhythm ? (
              <Field
                label={t("recurring.rhythm")}
                hint={
                  isSpreadMonthlyExpense
                    ? t("recurring.monthsSpreadNote")
                    : undefined
                }
              >
                <OptionPicker
                  label={t("recurring.rhythm")}
                  options={rhythmOptions}
                  value={String(rhythm)}
                  onChange={chooseRhythm}
                  columns={1}
                  searchable={false}
                />
              </Field>
            ) : null}
            {offersRhythm && rhythm !== 1 && rhythm !== "some" ? (
              <Field label={t("recurring.firstMonth")}>
                <OptionPicker
                  label={t("recurring.firstMonth")}
                  options={monthOptions}
                  value={firstMonth}
                  onChange={setFirstMonth}
                  columns={3}
                  searchable={false}
                />
              </Field>
            ) : null}
            {offersRhythm && rhythm === "some" ? (
              <Field label={t("recurring.whichMonths")}>
                <MonthsOfYear
                  picked={pickedMonths}
                  onToggle={togglePickedMonth}
                />
              </Field>
            ) : null}
            <Field label={t("recurring.dayOfMonth")}>
              <Input
                accessibilityLabel={t("recurring.dayOfMonth")}
                value={dayOfMonth}
                onChangeText={setDayOfMonth}
                keyboardType="number-pad"
                maxLength={2}
              />
            </Field>
          </>
        )}

        <Field label={t("recurring.startsOn")}>
          <DateField
            value={startsOn}
            onChange={setStartsOn}
            placeholder={t("recurring.noStartDate")}
            clearable
          />
        </Field>
        <Field
          label={t("recurring.endsOn")}
          hint={t("recurring.activePeriodNote")}
        >
          <DateField
            value={endsOn}
            onChange={setEndsOn}
            placeholder={t("recurring.noEndDate")}
            clearable
          />
        </Field>

        {askApplyTo ? (
          <ThisMonthChoice
            title={t("recurring.applyTo")}
            value={applyToThisMonth}
            onChange={setApplyToThisMonth}
            no={{
              label: t("recurring.scopeUpcoming"),
              hint: t("recurring.scopeUpcomingHint", {
                dates: formatOccurrenceDates(recordedThisMonth, locale),
              }),
            }}
            yes={{
              label: t("recurring.scopeThisMonth"),
              hint: t("recurring.scopeThisMonthHint", {
                dates: formatOccurrenceDates(recordedThisMonth, locale),
              }),
            }}
            footnote={t("recurring.pastMonthsNote")}
          />
        ) : null}

        {askStart ? (
          <ThisMonthChoice
            title={t("recurring.startFrom")}
            value={startThisMonth}
            onChange={setStartThisMonth}
            no={{
              label: t("recurring.startNow"),
              hint: t("recurring.startNowHint"),
            }}
            yes={{
              label: t("recurring.startThisMonth"),
              hint: t("recurring.startThisMonthHint", {
                count: pastThisMonth.length,
                dates: formatOccurrenceDates(pastThisMonth, locale),
              }),
            }}
          />
        ) : null}

        {error ? (
          <Text accessibilityRole="alert" className="text-destructive">
            {resolveMessage(t, error)}
          </Text>
        ) : null}

        {isEditing ? (
          // Behind a second press, as on the web: deleting a recurring entry
          // also takes away what it had written ahead of today.
          <DangerAction
            label={t("recurring.delete")}
            explanation={t(
              template && isPurchaseInsideWallet(template.categories)
                ? "recurring.deleteDcaExplanation"
                : "recurring.deleteExplanation",
            )}
            confirmLabel={
              pending ? t("recurring.deleting") : t("recurring.confirmDelete")
            }
            cancelLabel={t("common.cancel")}
            pending={pending}
            onConfirm={() => void handleDelete()}
          />
        ) : null}
      </View>
    </EntrySheet>
  );
}

/** The twelve months, four to a line, each in or out. */
function MonthsOfYear({
  picked,
  onToggle,
}: {
  picked: readonly number[];
  onToggle: (month: number) => void;
}) {
  const locale = useLocale();
  return (
    <View className="-m-1 flex-row flex-wrap">
      {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => {
        const on = picked.includes(month);
        return (
          <View key={month} className="w-1/4 p-1">
            <Press
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={monthShort(month, locale)}
              onPress={() => onToggle(month)}
              className={cn(
                "min-h-12 items-center justify-center rounded-full",
                on ? "bg-foreground" : "bg-well",
              )}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                className={cn(
                  "text-[15px] font-medium",
                  on ? "text-background" : "text-foreground",
                )}
              >
                {monthShort(month, locale)}
              </Text>
            </Press>
          </View>
        );
      })}
    </View>
  );
}

interface ChoiceOption {
  label: string;
  hint: string;
}

/**
 * The one question a charge asks about the month in progress: leave it as
 * it is (`no`, the default) or reach into it (`yes`). The same shape for
 * "apply this change to" and "start", so the two read as the same kind of
 * decision.
 *
 * Two stacked options rather than the schedule's row of pills, because each
 * carries a sentence saying which days it touches — the choice is only
 * honest if the dates it would rewrite are on screen when it is made.
 */
function ThisMonthChoice({
  title,
  value,
  onChange,
  no,
  yes,
  footnote,
}: {
  title: string;
  value: boolean;
  onChange: (next: boolean) => void;
  no: ChoiceOption;
  yes: ChoiceOption;
  footnote?: string;
}) {
  return (
    <Field label={title} hint={footnote}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={title}
        className="gap-2"
      >
        <ChoiceRow
          label={no.label}
          hint={no.hint}
          selected={!value}
          onPress={() => onChange(false)}
        />
        <ChoiceRow
          label={yes.label}
          hint={yes.hint}
          selected={value}
          onPress={() => onChange(true)}
        />
      </View>
    </Field>
  );
}
