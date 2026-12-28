"use client";

import type { ReactNode } from "react";
import type { BankAttention } from "@finance/core/bank-attention";
import { bankAttentionItems, sortAttention } from "@finance/core/attention";
import type { SpaceBalance } from "@finance/core/space-balance";
import { BalanceBetweenCard } from "@/components/finance/bearing/BalanceBetweenCard";
import { MomentumCard } from "@/components/finance/bearing/MomentumCard";
import { MyShareProvider } from "@/components/finance/bearing/MyShareToggle";
import { SpentCard } from "@/components/finance/bearing/SpentCard";
import { TrustCard } from "@/components/finance/bearing/TrustCard";
import { WhereItWentCard } from "@/components/finance/bearing/WhereItWentCard";
import { FadeIn, FadeInItem } from "@/components/motion/FadeIn";
import { MonthFace, MonthHead } from "@/components/pages/MonthFace";
import { MonthSheet } from "@/components/pages/MonthSheet";
import { PageColumns } from "@/components/pages/parts";
import type { BearingMonth } from "@/lib/bearing/month";
import { useT } from "@/lib/locale-context";
import type { JournalMonth } from "@/lib/queries/journal";

/**
 * « Mois »: what is on the account, where the month ends and the line
 * between, with the month's entries beside it and its detail under it.
 *
 * One month at a time, opening on the one in progress. A month that has
 * ended tells what it did; one ahead tells what its charges call for; the
 * month in progress tells both, joined at today.
 */
export function MonthPage({
  data,
  journal,
  recapSlot,
  readSlot,
  bankInvite,
  bankAttention,
  awaitingAccounts,
  awaitingCards,
  spaceBalance,
  askClose,
}: {
  data: BearingMonth;
  journal: JournalMonth;
  /** Whether to invite this reader to connect a bank: the first setup card. */
  bankInvite: boolean;
  /** A connected bank about to stop, or stopped. */
  bankAttention: BankAttention | null;
  /** Accounts the bank shows that wait to be told what they are. */
  awaitingAccounts: number;
  /** Cards waiting to be told how they are debited (`cards`). */
  awaitingCards: number;
  /** « Équilibre » between the partners, under « Commun »; null elsewhere. */
  spaceBalance: SpaceBalance | null;
  /** Open the month close at once: asked for from a link. */
  askClose: boolean;
  /**
   * The week's recap, early in the week: streamed in like the read, and
   * nothing at all on the days it has nothing to show.
   */
  recapSlot: ReactNode;
  /**
   * The month read, streamed in behind its own boundary: its facts are the
   * slowest thing on the page to gather, and the figures should not wait.
   */
  readSlot: ReactNode;
}) {
  const t = useT();
  const { period } = data.balance;
  const hasSpending = data.spending.total > 0;
  const hasMomentum =
    period === "current" &&
    (data.run !== null ||
      data.invested !== null ||
      (data.close?.overview.next ?? null) !== null);
  // Only what has something in it: a first visit is asked its first
  // question, not shown a row of zeros.
  const hasSpent =
    period !== "future" &&
    (data.spent.total > 0 || data.spent.trend.some((entry) => entry.total > 0));
  const hasTrust = !data.empty && data.trust.length > 0;
  const hasDetail =
    !data.empty &&
    (hasSpending || hasMomentum || hasSpent || hasTrust || !!spaceBalance);

  // « À faire »: the month's list and the person's bank, read as one. The
  // bank is the person's whatever owner is on screen. The review leaves it
  // where the big button over the sheet already says it.
  const reviewing = (journal.inbox?.items.length ?? 0) > 0;
  const todo = sortAttention([
    ...data.attention,
    ...bankAttentionItems({
      bank: bankAttention,
      awaitingAccounts,
      awaitingCards,
    }),
  ]).filter((item) => !(reviewing && item.id === "inbox"));

  return (
    <MyShareProvider on={data.myShare?.on ?? false}>
      <h1 className="sr-only">{t("mix.month")}</h1>
      <PageColumns
        // Another month is another set of figures arriving.
        key={`${data.year}-${data.month}`}
        face={
          <>
            <MonthHead />
            <MonthFace data={data} />
          </>
        }
        sheet={
          <MonthSheet
            data={data}
            journal={journal}
            todo={todo}
            bankInvite={bankInvite}
            hasDetail={hasDetail}
          />
        }
        detail={
          hasDetail ? (
            <>
              <h2 className="pb-4 text-xl font-semibold">
                {t("mix.monthDetail")}
              </h2>
              <FadeIn className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {recapSlot ? (
                  // Hidden while empty, so a week without one leaves no gap.
                  <FadeInItem className="empty:hidden md:col-span-2">
                    {recapSlot}
                  </FadeInItem>
                ) : null}
                {hasSpent ? (
                  <FadeInItem>
                    <SpentCard data={data} />
                  </FadeInItem>
                ) : null}
                {spaceBalance ? (
                  <FadeInItem>
                    <BalanceBetweenCard balance={spaceBalance} />
                  </FadeInItem>
                ) : null}
                {hasMomentum ? (
                  <FadeInItem>
                    <MomentumCard data={data} askClose={askClose} />
                  </FadeInItem>
                ) : null}
                {hasSpending ? (
                  <FadeInItem className="md:col-span-2">
                    <WhereItWentCard data={data} />
                  </FadeInItem>
                ) : null}
                {/* What the figures rest on: the lines, the charges, the
                    review, the close. */}
                {hasTrust ? (
                  <FadeInItem className="md:col-span-2">
                    <TrustCard signals={data.trust} />
                  </FadeInItem>
                ) : null}
                {readSlot ? (
                  <FadeInItem className="empty:hidden md:col-span-2">
                    {readSlot}
                  </FadeInItem>
                ) : null}
              </FadeIn>
            </>
          ) : null
        }
      />
    </MyShareProvider>
  );
}
