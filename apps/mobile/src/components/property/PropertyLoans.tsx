import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";

import { parseTypedAmount } from "@finance/core/amount-input";
import {
  formatFullDate,
  formatPercentLabel,
  formatShortDate,
} from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import {
  cents,
  loanSchedule,
  loanTotals,
  nextPayment,
  outstandingOn,
  type LoanPayment,
} from "@finance/core/loan-schedule";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  loanDebits,
  loanPaymentCategoryName,
  loanTermsFromRow,
  paymentShare,
  templatesLike,
} from "@finance/core/property";
import { loanMoment } from "@finance/core/property-moments";
import { loanProgress } from "@finance/core/property-progress";
import { formatRate } from "@finance/core/savings-accounts";
import type { PropertyLoan } from "@finance/core/types/database";

import { PageRow, ShareBar } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { PrivateAmount } from "@/components/PrivateAmount";
import {
  DangerAction,
  EntrySheet,
  FigureValue,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { ActionButton, type WriteResult } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { ChipRow } from "@/components/ui/ChipRow";
import { DateField } from "@/components/ui/DateField";
import { Bleed, Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { MASK } from "@/lib/blur-text";
import {
  addLoanPayment,
  linkLoanTemplate,
  removeLoan,
  setKnownOutstanding,
  syncLoanPayment,
  type AttachedTemplate,
} from "@/lib/properties";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useToast } from "@/providers/ToastProvider";

import { Field, monthAndYear, TextField } from "./fields";
import { MomentPill } from "./MomentPill";
import { PaymentBar } from "./ProgressBars";

const { sheet } = PHONE_PALETTE;

interface LoanEntries {
  templates: readonly AttachedTemplate[];
  /** Monthly expense entries no loan stands on, to offer for linking. */
  loose: readonly AttachedTemplate[];
}

/** Everything a loan says today, from its terms and its recurring entries. */
function readLoan(loan: PropertyLoan, entries: LoanEntries, today: string) {
  const terms = loanTermsFromRow(loan);
  const schedule = loanSchedule(terms);
  const share = loan.borrower_share;
  const next = nextPayment(schedule, today);
  const totals = loanTotals(schedule, loan.fees);
  const split = next ? paymentShare(next, share) : null;
  // What each debit should say: one amount, or — the insurance debited
  // apart — the payment and the insurance on their own.
  const separate = loan.insurance_separate && (split?.insurance ?? 0) > 0;
  const expected = split
    ? loanDebits(
        { payment: split.total - split.insurance, insurance: split.insurance },
        1,
        separate,
      )
    : null;
  const template = entries.templates.find(
    (each) => each.id === loan.recurring_template_id,
  );
  const insuranceTemplate = entries.templates.find(
    (each) => each.id === loan.insurance_template_id,
  );
  return {
    terms,
    schedule,
    next,
    totals,
    owed: cents(outstandingOn(terms, schedule, today) * share),
    split,
    separate,
    expected,
    template,
    insuranceTemplate,
    missing: !template || (separate && !insuranceTemplate),
    mismatch:
      debitDrifts(template, expected?.payment ?? null, totals.endsOn) ||
      (separate &&
        debitDrifts(
          insuranceTemplate,
          expected?.insurance ?? null,
          totals.endsOn,
        )),
  };
}

/**
 * Whether a debit's entry has fallen behind its schedule: its amount off by
 * a euro or more — a cent or two is insurance on what is owed moving month
 * by month — or its end not the loan's.
 */
function debitDrifts(
  template: AttachedTemplate | undefined,
  expected: number | null,
  endsOn: string | null,
): boolean {
  return (
    template !== undefined &&
    ((expected !== null && Math.abs(template.amount - expected) >= 1) ||
      (endsOn !== null && template.endsOn !== endsOn))
  );
}

/**
 * The loans behind a property, one bar each, filled as far as it is repaid,
 * with what is still owed. Pressed, one opens on its next payment, its terms,
 * its recurring entry and its schedule.
 */
export function PropertyLoans({
  loans,
  propertyName,
  entries,
  today,
  onAdd,
  onEdit,
}: {
  loans: readonly PropertyLoan[];
  propertyName: string;
  entries: LoanEntries;
  today: string;
  onAdd: () => void;
  onEdit: (loan: PropertyLoan) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { whole, hidden } = usePlanMoney();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = loans.find((loan) => loan.id === openId) ?? null;

  return (
    <Section
      title={t("property.loansTitle")}
      action={
        <Button
          label={t("property.addLoan")}
          variant="secondary"
          size="sm"
          onPress={onAdd}
        />
      }
    >
      {loans.length === 0 ? (
        <Text variant="muted">{t("property.noLoans")}</Text>
      ) : (
        <Bleed style={{ marginBottom: -10 }}>
          {loans.map((loan) => {
            const read = readLoan(loan, entries, today);
            const progress = loanProgress(loan, today);
            const ends = progress.endsOn
              ? monthAndYear(progress.endsOn, locale)
              : null;
            const inFine = loan.kind === "in_fine";
            const running = ends !== null && progress.paymentsLeft > 0;
            const details = [
              inFine
                ? running
                  ? t("property.loanInFineTrack", { date: ends })
                  : null
                : t("property.loanRepaidShare", {
                    share: formatPercentLabel(
                      Math.round(progress.repaid * 1000) / 10,
                      locale,
                    ),
                  }),
              !inFine && running
                ? t("property.loanLeft", {
                    count: progress.paymentsLeft,
                    date: ends,
                  })
                : null,
              read.missing
                ? t(
                    read.template
                      ? "property.insuranceNotLinked"
                      : read.separate
                        ? "property.paymentNotLinkedSeparate"
                        : "property.paymentNotLinked",
                  )
                : read.mismatch
                  ? t("mix.loanEntryOff")
                  : null,
            ].filter((line) => line !== null);
            return (
              <ShareBar
                key={loan.id}
                surface={sheet}
                share={inFine ? null : progress.repaid}
                name={loan.label}
                amount={whole(read.owed)}
                // The share repaid is an amount in other words.
                details={hidden && !inFine ? details.slice(1) : details}
                label={`${loan.label}. ${details.join(". ")}`}
                onPress={() => setOpenId(loan.id)}
              />
            );
          })}
        </Bleed>
      )}
      {open ? (
        <LoanDetail
          key={open.id}
          loan={open}
          propertyName={propertyName}
          entries={entries}
          today={today}
          onEdit={() => {
            setOpenId(null);
            onEdit(open);
          }}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </Section>
  );
}

type Step = "loan" | "known" | "schedule";

/** One loan, and the two things behind it: a new balance, and its schedule. */
function LoanDetail({
  loan,
  propertyName,
  entries,
  today,
  onEdit,
  onClose,
}: {
  loan: PropertyLoan;
  propertyName: string;
  entries: LoanEntries;
  today: string;
  onEdit: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const format = useFormatCurrency();
  const { hidden } = usePrivacy();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("loan");
  const [removing, setRemoving] = useState(false);
  const read = readLoan(loan, entries, today);
  const moment = loanMoment(loan, today);
  const said = (value: number) => (hidden ? MASK : format(value));
  const back = () => setStep("loan");

  async function remove() {
    setRemoving(true);
    const result = await removeLoan(loan.id);
    setRemoving(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    onClose();
  }

  if (step === "known") {
    return (
      <KnownOutstandingSheet
        loan={loan}
        today={today}
        onBack={back}
        onClose={onClose}
      />
    );
  }

  const frame = {
    closeLabel: t("common.close"),
    onClose,
    scrollKey: step,
  };
  if (step === "schedule") {
    return (
      <EntrySheet
        {...frame}
        title={t("property.schedule")}
        onBack={back}
        backLabel={t("property.back")}
      >
        <ScheduleByYear schedule={read.schedule} />
      </EntrySheet>
    );
  }

  const debit = (kind: "payment" | "insurance") => {
    const template =
      kind === "payment" ? read.template : read.insuranceTemplate;
    return (
      <DebitLine
        loanId={loan.id}
        debit={kind}
        template={template}
        expected={read.expected?.[kind] ?? null}
        endsOn={read.totals.endsOn}
        separate={read.separate}
        candidates={entries.loose}
        said={said}
        // One press adds whatever is missing, so it is offered once.
        onAdd={
          kind === "payment" || read.template
            ? () =>
                addLoanPayment(loan.id, {
                  categoryName: loanPaymentCategoryName(locale),
                  description: `${loan.label} · ${propertyName}`,
                  insuranceLabel: t("property.insuranceWord"),
                })
            : undefined
        }
        onOpen={(id) => {
          onClose();
          router.push(`/recurring?edit=${id}`);
        }}
      />
    );
  };

  return (
    <EntrySheet {...frame} title={loan.label}>
      <View className="gap-8 pb-2">
        <FigureValue
          value={format(read.owed)}
          ink={sheet.ink}
          caption={t("property.owed")}
        >
          {read.terms.known ? (
            <Text variant="muted" className="text-center">
              {t("property.knownLine", {
                amount: said(read.terms.known.outstanding),
                date: formatFullDate(read.terms.known.on, locale),
              })}
            </Text>
          ) : null}
          {moment ? (
            <View className="mt-3 self-center">
              <MomentPill
                seenKey={`${moment.kind}:${loan.id}`}
                label={t(
                  moment.kind === "half"
                    ? "property.momentHalf"
                    : "property.momentLast",
                )}
              />
            </View>
          ) : null}
        </FigureValue>

        <View className="gap-3">
          <PageRow
            surface={sheet}
            name={
              read.next
                ? t("property.nextPayment", {
                    date: formatShortDate(read.next.on, locale),
                  })
                : t("property.loanRepaid")
            }
            amount={read.split ? format(read.split.total) : undefined}
          />
          {read.split ? <PaymentBar split={read.split} /> : null}
        </View>

        <View>
          <PageRow
            surface={sheet}
            name={t("property.principal")}
            detail={
              loan.borrower_share < 1
                ? t("property.yourShareOfLoan", {
                    share: formatPercentLabel(
                      loan.borrower_share * 100,
                      locale,
                    ),
                  })
                : null
            }
            amount={format(loan.principal)}
          />
          <PageRow
            surface={sheet}
            name={t("mix.loanRate")}
            value={formatRate(loan.annual_rate, locale)}
          />
          <PageRow
            surface={sheet}
            name={t("mix.loanLength")}
            value={
              loan.months % 12 === 0
                ? t("property.yearsCount", { count: loan.months / 12 })
                : t("units.months", { value: loan.months })
            }
          />
          {read.totals.endsOn ? (
            <>
              <PageRow
                surface={sheet}
                name={t("mix.lastPayment")}
                value={monthAndYear(read.totals.endsOn, locale)}
              />
              <PageRow
                surface={sheet}
                name={t("mix.creditCost")}
                amount={format(read.totals.cost)}
              />
            </>
          ) : null}
        </View>

        <View className="gap-3">
          {debit("payment")}
          {read.separate ? debit("insurance") : null}
          {read.mismatch ? (
            <ActionButton
              label={t("property.paymentSync")}
              done={t("property.paymentSynced")}
              run={() => syncLoanPayment(loan.id)}
            />
          ) : null}
        </View>

        <View className="gap-2">
          <TileRow name={t("property.editLoan")} onPress={onEdit} />
          <TileRow
            name={t("property.knownUpdate")}
            onPress={() => setStep("known")}
          />
          <TileRow
            name={t("property.schedule")}
            onPress={() => setStep("schedule")}
          />
        </View>

        <DangerAction
          label={t("property.removeLoan")}
          explanation={t("property.removeLoanConfirm")}
          confirmLabel={t("property.removeLoan")}
          cancelLabel={t("common.cancel")}
          pending={removing}
          onConfirm={() => void remove()}
        />
      </View>
    </EntrySheet>
  );
}

/**
 * One of a loan's debits and its recurring entry: linked, opening it, with
 * any way it and the schedule disagree; or not yet, with the user's entries
 * that look like it to link — « C'est celle-ci ? ».
 */
function DebitLine({
  loanId,
  debit,
  template,
  expected,
  endsOn,
  separate,
  candidates,
  said,
  onAdd,
  onOpen,
}: {
  loanId: string;
  debit: "payment" | "insurance";
  template: AttachedTemplate | undefined;
  expected: number | null;
  endsOn: string | null;
  /** The insurance is debited apart: each of the two is named. */
  separate: boolean;
  candidates: readonly AttachedTemplate[];
  said: (value: number) => string;
  onAdd?: () => Promise<WriteResult>;
  onOpen: (templateId: string) => void;
}) {
  const t = useT();
  const locale = useLocale();

  if (!template) {
    const like = expected !== null ? templatesLike(candidates, expected) : [];
    return (
      <View className="gap-3 rounded-card bg-well p-card">
        <Text className="font-medium">
          {t(
            debit === "insurance"
              ? "property.insuranceNotLinked"
              : separate
                ? "property.paymentNotLinkedSeparate"
                : "property.paymentNotLinked",
          )}
        </Text>
        {like.slice(0, 2).map((candidate) => (
          <View key={candidate.id} className="gap-3">
            <Text variant="muted" className="text-base">
              {t("property.candidate", {
                name: candidate.description || candidate.categoryName,
                amount: said(candidate.amount),
                day: candidate.dayOfMonth ?? 1,
              })}
            </Text>
            <ActionButton
              label={t("property.candidateLink")}
              done={t("property.entryLinked")}
              run={() => linkLoanTemplate(loanId, candidate.id, debit)}
            />
          </View>
        ))}
        {onAdd ? (
          <ActionButton
            label={t("property.paymentAdd")}
            done={t("property.paymentAdded")}
            run={onAdd}
          />
        ) : null}
      </View>
    );
  }

  const amount = said(template.amount);
  const amountOff =
    expected !== null && Math.abs(template.amount - expected) >= 1;
  const endOff = endsOn !== null && template.endsOn !== endsOn;
  return (
    <TileRow
      name={t(
        debit === "insurance"
          ? "property.insuranceLinked"
          : separate
            ? "property.paymentLinkedSeparate"
            : "property.paymentLinked",
        { amount },
      )}
      details={[
        amountOff && expected !== null
          ? t(
              debit === "payment"
                ? "property.paymentMismatch"
                : "property.insuranceMismatch",
              { template: amount, schedule: said(expected) },
            )
          : null,
        endOff && endsOn
          ? template.endsOn
            ? t("property.paymentEndMismatch", {
                template: monthAndYear(template.endsOn, locale),
                schedule: monthAndYear(endsOn, locale),
              })
            : t("property.paymentNoEnd", {
                schedule: monthAndYear(endsOn, locale),
              })
          : null,
      ].filter((line) => line !== null)}
      onPress={() => onOpen(template.id)}
    />
  );
}

/** « Mettre à jour le capital restant dû », and the way back from it. */
function KnownOutstandingSheet({
  loan,
  today,
  onBack,
  onClose,
}: {
  loan: PropertyLoan;
  today: string;
  onBack: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [on, setOn] = useState(today);
  const [keeps, setKeeps] = useState<"payment" | "term">("payment");
  const [pending, setPending] = useState(false);
  const typed = parseTypedAmount(amount);
  const valid =
    typed !== null && typed >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(on);

  async function save() {
    if (!valid || typed === null) {
      return;
    }
    setPending(true);
    const result = await setKnownOutstanding(loan.id, {
      outstanding: typed,
      on,
      keeps,
    });
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("property.saved"));
    onBack();
  }

  return (
    <EntrySheet
      title={t("property.knownUpdate")}
      closeLabel={t("common.close")}
      onClose={onClose}
      onBack={onBack}
      backLabel={t("property.back")}
      footer={
        <SaveButton
          label={t(pending ? "common.working" : "property.saveValue")}
          disabled={!valid || pending}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-5 pt-2">
        <TextField
          label={t("property.knownAmount")}
          value={amount}
          onChange={setAmount}
          numeric
        />
        <Field label={t("property.knownOn")}>
          <DateField
            value={on}
            onChange={setOn}
            accessibilityLabel={t("property.knownOn")}
          />
        </Field>
        <Field label={t("property.knownKeeps")}>
          <ChipRow
            label={t("property.knownKeeps")}
            value={keeps}
            onChange={setKeeps}
            options={[
              { value: "payment", label: t("property.knownKeepsPayment") },
              { value: "term", label: t("property.knownKeepsTerm") },
            ]}
          />
        </Field>
        {loan.known_outstanding !== null ? (
          <ActionButton
            label={t("property.knownClear")}
            done={t("property.saved")}
            run={async () => {
              const result = await setKnownOutstanding(loan.id, null);
              if (result.success) {
                onBack();
              }
              return result;
            }}
          />
        ) : null}
      </View>
    </EntrySheet>
  );
}

/** The schedule by year: a bank's table is 240 rows, too many for a phone. */
function ScheduleByYear({ schedule }: { schedule: readonly LoanPayment[] }) {
  const t = useT();
  const { whole } = usePlanMoney();
  const years = new Map<
    string,
    { paid: number; interest: number; outstanding: number }
  >();
  for (const row of schedule) {
    const year = row.on.slice(0, 4);
    const sum = years.get(year) ?? { paid: 0, interest: 0, outstanding: 0 };
    sum.paid += row.payment + row.insurance;
    sum.interest += row.interest;
    sum.outstanding = row.outstanding;
    years.set(year, sum);
  }
  // Four columns share the width whatever the reader's text size.
  const cell = { maxFontSizeMultiplier: 1.1, numberOfLines: 1 } as const;
  return (
    <View className="gap-1">
      <Text variant="muted">{t("property.scheduleNote")}</Text>
      <View className="flex-row items-end pb-1 pt-4">
        <Text {...cell} variant="muted" className="w-12 text-xs">
          {t("property.scheduleYear")}
        </Text>
        <Text {...cell} variant="muted" className="flex-1 text-right text-xs">
          {t("property.schedulePaid")}
        </Text>
        <Text {...cell} variant="muted" className="flex-1 text-right text-xs">
          {t("property.scheduleInterest")}
        </Text>
        <Text
          {...cell}
          variant="muted"
          className="flex-[1.2] text-right text-xs"
        >
          {t("property.scheduleOutstanding")}
        </Text>
      </View>
      {[...years].map(([year, sum]) => (
        <View key={year} className="min-h-10 flex-row items-center">
          <Text {...cell} className="w-12 text-sm font-medium">
            {year}
          </Text>
          <PrivateAmount {...cell} className="flex-1 text-right text-sm">
            {whole(sum.paid)}
          </PrivateAmount>
          <PrivateAmount {...cell} className="flex-1 text-right text-sm">
            {whole(sum.interest)}
          </PrivateAmount>
          <PrivateAmount
            {...cell}
            className="flex-[1.2] text-right text-sm font-medium"
          >
            {whole(sum.outstanding)}
          </PrivateAmount>
        </View>
      ))}
    </View>
  );
}
