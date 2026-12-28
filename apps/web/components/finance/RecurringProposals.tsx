"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/layout/ToastProvider";
import { useFormatCurrency } from "@/lib/use-currency";
import { useLocale, useT } from "@/lib/locale-context";
import { cn } from "@/lib/utils";
import {
  acceptRecurringProposal,
  dismissRecurringProposal,
} from "@/lib/actions/bank";
import {
  proposalCadence,
  proposalDisplayName,
  type RecurringProposal,
} from "@finance/core/recurring-detection";

interface RecurringProposalsProps {
  proposals: RecurringProposal[];
}

/**
 * Standing charges the statement implies, offered where they belong.
 *
 * A year of transactions already contains every subscription and direct debit
 * the user has, so asking them to type those in from a list the app is
 * looking straight at is work the app should do. It proposes and never
 * creates: a template nobody agreed to joins every projection and every
 * runway figure, and is invisible once it is there.
 *
 * Rendered inside the group for its own kind of money rather than as a banner
 * above the page, so a suggested subscription sits with the subscriptions and
 * nothing is pushed off the top of the screen.
 */
export function RecurringProposals({ proposals }: RecurringProposalsProps) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const formatMoney = useFormatCurrency();
  const [pending, startTransition] = useTransition();
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  // For a purchase paid in several times whose line did not say: the count
  // chosen, by proposal.
  const [times, setTimes] = useState<Record<string, number>>({});

  const visible = proposals.filter((proposal) => !gone.has(proposal.key));
  if (visible.length === 0) {
    return null;
  }

  function hide(key: string) {
    setGone((current) => new Set(current).add(key));
  }

  function accept(key: string) {
    startTransition(async () => {
      const result = await acceptRecurringProposal(key, times[key]);
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      hide(key);
      toast(result.message ?? t("recurringProposals.added"), "success");
    });
  }

  function refuse(key: string) {
    // Recorded rather than merely hidden. A refusal that lasts until the next
    // page load is not a refusal, which is exactly how these kept coming back.
    startTransition(async () => {
      const result = await dismissRecurringProposal(key);
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      hide(key);
    });
  }

  return (
    <div className="mb-3 flex flex-col gap-2 rounded-control border border-dashed border-hairline-strong p-3">
      <p className="text-xs text-muted-foreground">
        {t("recurringProposals.lead", { count: visible.length })}
      </p>

      <ul className="flex flex-col gap-2">
        {visible.map((proposal) => (
          <li
            key={proposal.key}
            className="flex flex-col gap-1.5 rounded-control p-2 bg-muted/50"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p
                className="min-w-0 truncate text-sm font-medium"
                title={proposal.label}
              >
                {proposal.instalments
                  ? proposal.instalments.provider === "plusieurs-fois"
                    ? t("recurringProposals.severalTimesName")
                    : proposal.instalments.provider
                  : proposalDisplayName(proposal.key)}
              </p>
              <span className="privacy-amount shrink-0 tabular-nums text-sm font-semibold">
                {formatMoney(proposal.amount)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {proposalCadence(proposal, locale)}
              {" · "}
              {proposal.instalments
                ? t("recurringProposals.paidSoFar", {
                    count: proposal.instalments.paid,
                  })
                : t("recurringProposals.seenTimes", { count: proposal.count })}
            </p>
            {proposal.instalments && proposal.instalments.count === null ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {t("recurringProposals.howManyTimes")}
                </span>
                {[2, 3, 4, 10, 12]
                  .filter((count) => count > proposal.instalments!.paid)
                  .map((count) => (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={times[proposal.key] === count}
                      onClick={() =>
                        setTimes((current) => ({
                          ...current,
                          [proposal.key]: count,
                        }))
                      }
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium",
                        times[proposal.key] === count
                          ? "border-foreground bg-secondary text-foreground"
                          : "border-transparent text-muted-foreground hover:bg-accent bg-muted/60",
                      )}
                    >
                      {t("recurringProposals.times", { count })}
                    </button>
                  ))}
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                className="flex-1"
                disabled={
                  pending ||
                  (proposal.instalments?.count === null && !times[proposal.key])
                }
                onClick={() => accept(proposal.key)}
              >
                {t("recurringProposals.accept")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => refuse(proposal.key)}
              >
                {t("recurringProposals.refuse")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
