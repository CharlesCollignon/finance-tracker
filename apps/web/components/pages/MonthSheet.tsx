"use client";

import {
  useMemo,
  useOptimistic,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { GitFork, Paperclip } from "@phosphor-icons/react";
import { amountSign } from "@finance/core/amount-sign";
import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import type { AttentionItem } from "@finance/core/attention";
import { bringsMoneyIn, isMovedRow } from "@finance/core/cash-date";
import {
  formatDayMonth,
  formatShortDate,
  monthSearchParams,
  relativeDayLabel,
} from "@finance/core/constants";
import { plannedOccurrenceNote } from "@finance/core/dca-need";
import {
  FULFILMENT_STATE_KEY,
  indexFulfilmentStates,
} from "@finance/core/fulfilment-state";
import { buildLedgerView } from "@finance/core/ledger-view";
import { nextSetupStep } from "@finance/core/setup-steps";
import type { TransactionWithCategory } from "@finance/core/types/database";
import { ArrivedCharges } from "@/components/finance/ArrivedCharges";
import { BankInbox } from "@/components/finance/BankInbox";
import { SetupCard } from "@/components/finance/bearing/SetupCard";
import { TodoStrip } from "@/components/finance/bearing/TodoStrip";
import { YearReadyCard } from "@/components/finance/bearing/YearReadyCard";
import { CategoryIcon } from "@/components/finance/CategoryIcon";
import { PlannedOccurrenceSheet } from "@/components/finance/PlannedOccurrenceSheet";
import { PurchasesToConfirm } from "@/components/finance/PurchasesToConfirm";
import { SwallowedRecovery } from "@/components/finance/SwallowedRecovery";
import { TransactionForm } from "@/components/finance/TransactionForm";
import { AuthorBadge } from "@/components/layout/SpaceContext";
import { useToast } from "@/components/layout/ToastProvider";
import {
  PAGE_CHIP,
  PageLinks,
  SheetHeading,
  SheetRow,
} from "@/components/pages/parts";
import { deleteTransactions } from "@/lib/actions/finance";
import type { BearingMonth } from "@/lib/bearing/month";
import { ICON } from "@/lib/icon-scale";
import { useLocale, useT } from "@/lib/locale-context";
import type { JournalMonth } from "@/lib/queries/journal";
import { useDeletedToast } from "@/lib/use-deleted-toast";
import { useFormatCurrency } from "@/lib/use-currency";

/** How many of the month's entries to come show before « N de plus ». */
const TO_COME_SHOWN = 4;

const NONE_DELETED: ReadonlySet<string> = new Set();

/**
 * The sheet of « Mois »: what waits for an answer first, then the ways on,
 * what is still to come, and the Journal day by day.
 */
export function MonthSheet({
  data,
  journal,
  todo,
  bankInvite,
  hasDetail,
}: {
  data: BearingMonth;
  journal: JournalMonth;
  /** « À faire », the review left out: the button above says it. */
  todo: AttentionItem[];
  bankInvite: boolean;
  hasDetail: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const scope = monthSearchParams(data.year, data.month);
  const { inbox } = journal;
  // One setup card at a time, for the month in progress.
  const setupStep = data.setup
    ? nextSetupStep({ ...data.setup, bankInvited: bankInvite })
    : null;

  return (
    <div className="flex flex-col gap-3">
      {inbox ? (
        <BankInbox
          items={inbox.items}
          groups={inbox.groups}
          decided={inbox.decided}
          categories={journal.categories}
          showBackfill={inbox.showBackfill}
        />
      ) : null}
      <PageLinks
        links={[
          { href: `/calendar${scope}`, label: t("nav.ledgerCalendar") },
          { href: `/history${scope}`, label: t("nav.ledgerByCategory") },
          ...(data.close?.overview.next
            ? [{ href: "/bearing?close=1", label: t("mix.closeMonth") }]
            : []),
          { href: `/transactions${scope}`, label: t("mix.search") },
          ...(hasDetail
            ? [
                {
                  href: "#detail",
                  label: t("mix.monthDetail"),
                  className: "lg:hidden",
                },
              ]
            : []),
        ]}
      />

      {inbox && inbox.swallowed > 0 ? (
        <SwallowedRecovery count={inbox.swallowed} />
      ) : null}
      {todo.length > 0 ? <TodoStrip items={todo} /> : null}
      {/* Before the list, because answering one changes the figures: a salary
          confirmed as arrived stops being counted as still to come. */}
      {data.arrived ? (
        <Ask id="arrived">
          <ArrivedCharges proposals={data.arrived.proposals} />
        </Ask>
      ) : null}
      {/* The same kind of question, for what the bank cannot see. */}
      {data.purchases.length > 0 ? (
        <Ask id="purchases">
          <PurchasesToConfirm purchases={data.purchases} />
        </Ask>
      ) : null}
      {/* January: the year before, told in a few cards. */}
      {data.yearReady !== null && !data.empty ? (
        <YearReadyCard year={data.yearReady} />
      ) : null}
      {setupStep && data.setup ? (
        <SetupCard step={setupStep} firstCloseOn={data.setup.firstCloseOn} />
      ) : null}

      <MonthList
        journal={journal}
        lastDay={data.balance.points.at(-1)?.date ?? null}
        inCurrentMonth={data.balance.period === "current"}
        locale={locale}
      />
    </div>
  );
}

function Ask({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section
      id={id}
      className="scroll-mt-[calc(var(--shell-header-height)+1rem)] rounded-card bg-card p-card"
    >
      {children}
    </section>
  );
}

function MonthList({
  journal,
  lastDay,
  inCurrentMonth,
  locale,
}: {
  journal: JournalMonth;
  /** The month's last day, up to which what is to come runs. */
  lastDay: string | null;
  inCurrentMonth: boolean;
  locale: ReturnType<typeof useLocale>;
}) {
  const t = useT();
  const format = useFormatCurrency();
  const { toast } = useToast();
  const toastDeleted = useDeletedToast();
  const [, startDelete] = useTransition();
  // A row deleted leaves at once, not when the server has answered; a failed
  // delete ends the transition and brings it back.
  const [deleted, markDeleted] = useOptimistic(
    NONE_DELETED,
    (current, id: string) => new Set([...current, id]),
  );
  const [editing, setEditing] = useState<TransactionWithCategory | null>(null);
  const [opened, setOpened] = useState<PlannedOccurrence | null>(null);
  const [allToCome, setAllToCome] = useState(false);

  const states = useMemo(
    () =>
      indexFulfilmentStates(
        journal.proposedTransactionIds,
        journal.confirmedTransactionIds,
      ),
    [journal.proposedTransactionIds, journal.confirmedTransactionIds],
  );
  const days = useMemo(
    () =>
      buildLedgerView({
        transactions: journal.transactions.filter((tx) => !deleted.has(tx.id)),
        planned: [],
        filter: { type: "all", categoryId: "all", query: "" },
        time: "past",
        order: "newest",
      }).days,
    [journal.transactions, deleted],
  );
  const toCome = useMemo(
    () =>
      [...journal.planned].sort((left, right) =>
        left.occurredOn.localeCompare(right.occurredOn),
      ),
    [journal.planned],
  );
  const shownToCome = allToCome ? toCome : toCome.slice(0, TO_COME_SHOWN);
  const more = toCome.length - TO_COME_SHOWN;

  function remove(tx: TransactionWithCategory) {
    startDelete(async () => {
      markDeleted(tx.id);
      const result = await deleteTransactions([tx.id]);
      if (!result.success) {
        toast(result.error, "error");
        return;
      }
      toastDeleted(t("ledger.deleted", { count: result.deleted }), result.undo);
    });
  }

  /** A row in words: the note where there is one, else its category. */
  function describe(tx: TransactionWithCategory) {
    const state = states.get(tx.id);
    const note = tx.note?.trim();
    return {
      name: note || tx.categories.name,
      detail: [
        state ? t(FULFILMENT_STATE_KEY[state]) : null,
        // Money that moved in another month than the one it counts for.
        isMovedRow(tx)
          ? t(
              bringsMoneyIn(tx.categories)
                ? "ledger.receivedOn"
                : "ledger.paidOn",
              { date: formatDayMonth(tx.cash_on!, locale) },
            )
          : null,
        note ? tx.categories.name : null,
        // With several current accounts, which one it came from.
        journal.bankAccounts?.names[journal.bankAccounts.of[tx.id] ?? ""] ??
          null,
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }

  return (
    <div>
      {toCome.length > 0 ? (
        <section>
          <SheetHeading>
            {t("mix.untilTheEnd", {
              date: formatDayMonth(
                lastDay ?? toCome.at(-1)!.occurredOn,
                locale,
              ),
            })}
          </SheetHeading>
          <ul>
            {shownToCome.map((occurrence) => {
              const name = occurrence.name || occurrence.categoryName;
              return (
                <SheetRow
                  key={occurrence.key}
                  faint
                  icon={<DayMark date={occurrence.occurredOn} />}
                  name={name}
                  detail={[
                    occurrence.awaited
                      ? t("ledger.awaited")
                      : t("ledger.planned"),
                    plannedOccurrenceNote(occurrence, t, locale),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  amount={`${amountSign(occurrence.categoryType)}${format(occurrence.amount)}`}
                  label={`${name}, ${t(occurrence.awaited ? "ledger.awaited" : "ledger.planned")}`}
                  onOpen={() => setOpened(occurrence)}
                />
              );
            })}
          </ul>
          {more > 0 ? (
            <button
              type="button"
              onClick={() => setAllToCome((all) => !all)}
              aria-expanded={allToCome}
              className={PAGE_CHIP}
            >
              {allToCome ? t("mix.seeLess") : t("mix.seeAll", { count: more })}
            </button>
          ) : null}
        </section>
      ) : null}

      {days.length === 0 ? (
        <p className="pb-2 pt-6 text-muted-foreground">{t("mix.nothingYet")}</p>
      ) : (
        days.map((day) => (
          <section key={day.date}>
            <SheetHeading
              // Only when it adds something: with one row it repeated it.
              amount={
                day.rows.length > 1
                  ? `${day.net >= 0 ? "+" : "−"}${format(Math.abs(day.net))}`
                  : null
              }
            >
              {relativeDayLabel(day.date, formatShortDate, locale)}
            </SheetHeading>
            <ul>
              {day.rows.map((tx) => {
                const { name, detail } = describe(tx);
                return (
                  <SheetRow
                    key={tx.id}
                    icon={
                      <span className="relative shrink-0">
                        <CategoryIcon
                          icon={tx.categories.icon}
                          className="size-11 rounded-control border-0 bg-secondary/70"
                        />
                        <AuthorBadge createdBy={tx.created_by} />
                      </span>
                    }
                    name={name}
                    detail={detail}
                    mark={
                      <>
                        {tx.split_group ? (
                          <GitFork
                            size={ICON.sm}
                            aria-label={t("transaction.splitMark")}
                            className="shrink-0 text-muted-foreground"
                          />
                        ) : null}
                        {tx.receipt_path ? (
                          <Paperclip
                            size={ICON.sm}
                            aria-label={t("transaction.receiptMark")}
                            className="shrink-0 text-muted-foreground"
                          />
                        ) : null}
                      </>
                    }
                    amount={`${amountSign(tx.categories.type)}${format(Number(tx.amount))}`}
                    amountClass={
                      bringsMoneyIn(tx.categories) ? "text-success" : undefined
                    }
                    label={t("ledger.editRow", { name })}
                    onOpen={() => setEditing(tx)}
                    onEdit={() => setEditing(tx)}
                    onRemove={() => remove(tx)}
                  />
                );
              })}
            </ul>
          </section>
        ))
      )}

      <TransactionForm
        categories={journal.categories}
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
          }
        }}
        transaction={editing}
        onDeleting={markDeleted}
      />
      <PlannedOccurrenceSheet
        occurrence={opened}
        onOpenChange={(open) => {
          if (!open) {
            setOpened(null);
          }
        }}
        inCurrentMonth={inCurrentMonth}
      />
    </div>
  );
}

/** A day still ahead, where a row that has happened wears its category. */
function DayMark({ date }: { date: string }) {
  const locale = useLocale();
  return (
    <span
      aria-hidden
      className="flex size-11 shrink-0 flex-col items-center justify-center rounded-control border border-dashed border-hairline-strong leading-none"
    >
      <span className="text-[0.9375rem] font-semibold tabular-nums">
        {Number(date.slice(8, 10))}
      </span>
      <span className="mt-0.5 text-[0.625rem] text-muted-foreground">
        {formatDayMonth(date, locale).split(" ")[1]}
      </span>
    </span>
  );
}
