import { useState, type ComponentProps } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { formatCurrency, formatDayMonth, formatFullDate, type CurrencyCode } from "@finance/core/constants";
import {
  accountTail,
  BANK_NAMES,
  initialAccountChoice,
  statementKey,
  type AccountChoice,
  type BankId,
  type StatementBlock,
} from "@finance/core/statement";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { StatementOutcome } from "@finance/core/validations/statements";
import type { FileAccount } from "@finance/data/statements";

import { PageRow } from "@/components/pages/parts";
import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import { useTweenedCount } from "@/components/review/useTweenedCount";
import { EntrySheet, Field } from "@/components/sheet/EntrySheet";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Input } from "@/components/ui/Input";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";
import { FADE_IN } from "@/components/motion/fade";

export interface BlockChoice {
  account: AccountChoice;
  /** For amounts written without their sign: which way they went. */
  direction: "out" | "in";
}

/** The choice to start from (`initialAccountChoice`), as money out. */
export function initialChoice(
  block: StatementBlock,
  bank: BankId | null,
  accounts: readonly FileAccount[],
  mine: string,
): BlockChoice {
  return { account: initialAccountChoice(block, bank, accounts, mine), direction: "out" };
}

type Figure =
  | "statements.filed"
  | "statements.waiting"
  | "statements.likelyTyped"
  | "statements.known"
  | "statements.left";

/** One figure of the summary, its count tweening to each new answer. */
function FigureLine({ label, count, strong }: { label: Figure; count: number; strong: boolean }) {
  const t = useT();
  const shown = useTweenedCount(count);
  return (
    <Text className={strong ? "text-lg font-semibold" : "text-base text-muted-foreground"}>
      {t(label, { count: shown })}
    </Text>
  );
}

function dayOf(iso: string, locale: "fr" | "en", withYear: boolean): string {
  const full = formatFullDate(iso, locale);
  return withYear ? full : full.replace(/ \d{4}$/, "");
}

/** The most lines listed under « Voir les opérations lues ». */
const LISTED_LINES = 150;

/**
 * The lines as read — day, words, amount — for the person to see before
 * importing: a PDF's or a picture's reading is best looked at once. In a
 * sheet of their own, so the screen stays the questions and the button.
 */
function ReadLines({ block, direction }: { block: StatementBlock; direction: "out" | "in" }) {
  const t = useT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const shown = block.lines.slice(0, LISTED_LINES);
  return (
    <>
      <TileRow
        name={t("statements.showLines")}
        value={String(block.lines.length)}
        onPress={() => setOpen(true)}
      />
      {open ? (
        <EntrySheet
          title={t("statements.lines", { count: block.lines.length })}
          closeLabel={t("common.close")}
          onClose={() => setOpen(false)}
          tall
        >
          <View className="pb-2">
            {shown.map((line) => {
              const out = block.signUnknown ? direction === "out" : line.creditDebitIndicator === "DBIT";
              const amount = Number(line.amount);
              return (
                <PageRow
                  key={line.id}
                  surface={PHONE_PALETTE.sheet}
                  name={line.remittanceInformation ?? line.creditorName ?? line.debtorName ?? "—"}
                  detail={line.bookingDate ? formatDayMonth(line.bookingDate, locale) : null}
                  amount={formatCurrency(out ? -amount : amount, block.currency as CurrencyCode, locale)}
                  gain={!out}
                />
              );
            })}
            {block.lines.length > shown.length ? (
              <Text variant="muted" className="py-3">
                {t("statements.moreLines", { count: block.lines.length - shown.length })}
              </Text>
            ) : null}
          </View>
        </EntrySheet>
      ) : null}
    </>
  );
}

/** One thing said about the reading, with the mark that says which kind. */
function Remark({
  icon,
  tint,
  children,
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  tint: string;
  children: string;
}) {
  return (
    <View className="flex-row items-start gap-3">
      <Ionicons name={icon} size={ICON.lg} color={tint} style={{ marginTop: 1 }} />
      <Text className="min-w-0 flex-1">{children}</Text>
    </View>
  );
}

/**
 * One account's part of a file on the phone: whose statement, which
 * account, how many lines over which days, whether its own balances confirm
 * the reading — then which of the person's accounts it is, and what
 * importing it would do, figures tweening in as the server answers. The
 * web's `StatementBlockCard`, in the phone's own components.
 */
export function BlockCard({
  block,
  bank,
  accounts,
  choice,
  onChoice,
  outcome,
  readByAi = false,
  alerts = false,
}: {
  block: StatementBlock;
  bank: BankId | null;
  accounts: readonly FileAccount[];
  choice: BlockChoice;
  onChoice: (choice: BlockChoice) => void;
  outcome: StatementOutcome | null;
  /** Read by the person's AI account: said, and every line waits. */
  readByAi?: boolean;
  /** A bank's alert e-mails rather than a statement. */
  alerts?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const key = statementKey(block.account);
  const tail = accountTail(key);
  const known = key ? accounts.find((account) => account.key === key) : undefined;
  const sameYear = block.from?.slice(0, 4) === block.to?.slice(0, 4);
  const current = choice.account.kind === "existing" ? choice.account.providerAccountId : "new";

  const figures: [Figure, number][] = outcome
    ? ([
        ["statements.filed", outcome.filed + outcome.matched],
        ["statements.waiting", outcome.waiting],
        ["statements.likelyTyped", outcome.likelyTyped],
        ["statements.known", outcome.known],
        ["statements.left", outcome.left],
      ] as [Figure, number][]).filter(([, count]) => count > 0)
    : [];

  const title = alerts
    ? t("statements.mailAlertsOf", { bank: bank ? BANK_NAMES[bank] : t("statements.mailYourBank") })
    : bank
      ? t("statements.statementOf", { bank: BANK_NAMES[bank] })
      : t("statements.statement");
  const lines = t("statements.lines", { count: block.lines.length });
  const span =
    block.from && block.to
      ? block.from === block.to
        ? t("statements.onDay", { day: dayOf(block.from, locale, true) })
        : t("statements.period", {
            from: dayOf(block.from, locale, !sameYear),
            to: dayOf(block.to, locale, true),
          })
      : null;

  return (
    <Animated.View entering={reduceMotion ? undefined : FADE_IN}>
      <Section
        title={tail ? `${title} ${tail}` : title}
        detail={span ? `${lines} ${span}` : lines}
        gap={24}
      >
        {readByAi || block.check || known ? (
          <View className="gap-3">
            {readByAi ? (
              <Remark icon="sparkles" tint={colors.foreground}>
                {t("statements.readByAi")}
              </Remark>
            ) : null}
            {block.check?.ok ? (
              <Remark icon="shield-checkmark" tint={colors.success}>
                {t("statements.checkOk")}
              </Remark>
            ) : block.check ? (
              <Remark icon="alert-circle" tint={colors.warning}>
                {t("statements.checkOff", {
                  gap: formatCurrency(Math.abs(Number(block.check.gap)), block.currency as CurrencyCode, locale),
                })}
              </Remark>
            ) : null}
            {known ? (
              <Remark icon="checkmark-circle" tint={colors.success}>
                {`${known.label}, ${t("statements.accountKnown").toLocaleLowerCase(locale)}`}
              </Remark>
            ) : null}
          </View>
        ) : null}

        {!known && accounts.length > 0 ? (
          <Field label={t("statements.accountPick")}>
            <View accessibilityRole="radiogroup" className="gap-2">
              {[
                ...accounts.map((account) => ({ value: account.providerAccountId, label: account.label })),
                { value: "new", label: t("statements.accountNew") },
              ].map((option) => (
                <ChoiceRow
                  key={option.value}
                  label={option.label}
                  selected={option.value === current}
                  onPress={() =>
                    onChoice({
                      ...choice,
                      account:
                        option.value === "new"
                          ? initialAccountChoice(block, bank, [], t("statements.accountMine"))
                          : { kind: "existing", providerAccountId: option.value },
                    })
                  }
                />
              ))}
            </View>
          </Field>
        ) : null}
        {!known && choice.account.kind === "new" ? (
          <>
            <Field label={t("statements.accountName")}>
              <Input
                value={choice.account.label}
                maxLength={80}
                accessibilityLabel={t("statements.accountName")}
                onChangeText={(label) =>
                  choice.account.kind === "new" &&
                  onChoice({ ...choice, account: { ...choice.account, label } })
                }
              />
            </Field>
            <Field
              label={t("bankAccounts.roleGroup", {
                account: choice.account.label || t("statements.accountMine"),
              })}
            >
              <ChoiceChips
                label={t("bankAccounts.roleGroup", { account: choice.account.label })}
                options={[
                  { value: "spending" as const, label: t("bankAccounts.roleSpending") },
                  { value: "savings" as const, label: t("bankAccounts.roleSavings") },
                  // A deferred-debit card's own statement (migration 087).
                  { value: "card" as const, label: t("bankAccounts.roleCard") },
                  { value: "ignored" as const, label: t("bankAccounts.roleIgnored") },
                ]}
                value={choice.account.role}
                onChange={(role) =>
                  choice.account.kind === "new" &&
                  onChoice({ ...choice, account: { ...choice.account, role } })
                }
              />
            </Field>
          </>
        ) : null}

        {block.signUnknown ? (
          <Field label={t("statements.signQuestion")}>
            <ChoiceChips
              label={t("statements.signQuestion")}
              fill
              options={[
                { value: "out" as const, label: t("statements.signOut") },
                { value: "in" as const, label: t("statements.signIn") },
              ]}
              value={choice.direction}
              onChange={(direction) => onChoice({ ...choice, direction })}
            />
          </Field>
        ) : null}

        <View className="gap-4">
          <ReadLines block={block} direction={choice.direction} />
          <View accessibilityLiveRegion="polite" className="min-h-6 gap-1">
            {outcome && !outcome.kept ? (
              <Text variant="muted" className="text-base">
                {choice.account.kind === "new" && choice.account.role === "ignored"
                  ? t("statements.ignoredKept")
                  : t("statements.savingsKept")}
              </Text>
            ) : (
              figures.map(([label, count]) => (
                <Animated.View
                  key={label}
                  entering={reduceMotion ? undefined : FADE_IN}
                >
                  <FigureLine label={label} count={count} strong={label === "statements.waiting"} />
                </Animated.View>
              ))
            )}
          </View>
        </View>
      </Section>
    </Animated.View>
  );
}
