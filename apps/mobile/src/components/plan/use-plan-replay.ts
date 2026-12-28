import { useMemo } from "react";

import {
  buildCushion,
  cushionEnvelopes,
  cushionSavings,
  wealthToday,
  type Cushion,
  type Envelope,
  type Milestone,
} from "@finance/core/future-plan";
import { walletMixes, type WalletMix } from "@finance/core/history/mix";
import {
  cashFromYearAhead,
  monthlyFromCurrent,
  planAccounts,
} from "@finance/core/history/plan-accounts";
import {
  accountOdds,
  homesLine,
  investedAccounts,
  planMilestones,
  replayTrajectory,
  WITHDRAWAL_YEARS,
} from "@finance/core/history/plan-figures";
import {
  typedReturns,
  withEdits,
  type PlanEdits,
} from "@finance/core/history/plan-settings";
import {
  sustainableWithdrawal,
  type LossOdds,
  type ReplayAccount,
  type ReplayResult,
  type SustainableWithdrawal,
} from "@finance/core/history/replay";
import type { InvestmentWalletId } from "@finance/core/investments";
import { buildRunway } from "@finance/core/projection";
import { buildYearAhead, YEAR_AHEAD_MAX_MONTHS } from "@finance/core/year-ahead";
import type { PropertyRead } from "@finance/data/properties";

import {
  planEnvelopes,
  type PlanBase,
  type PlanWealth,
} from "@/lib/plan-future-data";

/** The trajectory alone: what « Demain » draws. */
interface PlanTrajectory {
  /** The reader's figures, untouched: what the milestones read. */
  dataEnvelopes: Envelope[];
  /** The same with « Vos comptes » laid over: what the trajectory reads. */
  envelopes: Envelope[];
  wallets: Partial<Record<InvestmentWalletId, WalletMix>>;
  accounts: ReplayAccount[];
  result: ReplayResult;
  /** The homes' line, in today's euros, when they join the figure. */
  property: number[] | null;
  /** Everything today, the homes included when they join. */
  today: number;
}

export interface PlanReplay extends PlanTrajectory {
  milestones: Milestone[];
  /** Savings and investments today, as the milestones count them. */
  wealth: number;
  cushion: Cushion;
  /** How often each account ended below prices at the horizon. */
  odds: Map<string, LossOdds>;
  withdrawal: SustainableWithdrawal | null;
  /** The accounts the withdrawal is measured on: what is invested. */
  investedIds: Set<string>;
}

interface PlanInput {
  base: PlanBase;
  wealth: PlanWealth | null;
  edits: PlanEdits;
  years: number;
  /** The homes, when they join the figure. */
  properties: readonly PropertyRead[] | null;
}

/**
 * Where the accounts could go, from the reader's figures and the market
 * history, each piece remembered until what it reads moves. The figures are
 * core's (`history/plan-figures`), as the web's are, so both clients show
 * one future.
 */
export function usePlanTrajectory({
  base,
  wealth,
  edits,
  years,
  properties,
}: PlanInput): PlanTrajectory {
  const months = years * 12;

  const dataEnvelopes = useMemo(
    () => planEnvelopes(base, wealth),
    [base, wealth],
  );
  const wallets = useMemo(
    () => walletMixes(wealth?.positions ?? []),
    [wealth],
  );
  // The current account walked forward by the ledger, as the year ahead does.
  const cash = useMemo(
    () =>
      cashFromYearAhead(
        buildYearAhead({
          points: base.projection.points,
          onHandToday: base.projection.opening.onHand,
          envelopes: dataEnvelopes,
          horizon: YEAR_AHEAD_MAX_MONTHS,
          complete: wealth !== null,
        }),
      ),
    [base.projection, dataEnvelopes, wealth],
  );
  const envelopes = useMemo(
    () => withEdits(dataEnvelopes, edits),
    [dataEnvelopes, edits],
  );
  const returns = useMemo(() => typedReturns(edits), [edits]);

  const accounts = useMemo(
    () =>
      planAccounts({
        envelopes,
        wallets,
        returns,
        cash,
        // A transfer raised here comes from the current account.
        fromCurrent: monthlyFromCurrent(dataEnvelopes, envelopes),
      }),
    [envelopes, dataEnvelopes, wallets, returns, cash],
  );
  const result = useMemo(
    () => replayTrajectory(accounts, years),
    [accounts, years],
  );

  const property = useMemo(
    () =>
      properties && properties.length > 0
        ? homesLine(properties, base.today, months)
        : null,
    [properties, base.today, months],
  );
  const today =
    accounts.reduce((sum, account) => sum + account.value, 0) +
    (property?.[0] ?? 0);

  return { dataEnvelopes, envelopes, wallets, accounts, result, property, today };
}

/**
 * Everything the Plan's cards draw: the trajectory, and beside it the
 * milestones, the cushion, how often each account lost and what could be
 * withdrawn.
 */
export function usePlanReplay(input: PlanInput): PlanReplay {
  const { base, years } = input;
  const trajectory = usePlanTrajectory(input);
  const { dataEnvelopes, wallets, accounts } = trajectory;

  const wealthNow = wealthToday(dataEnvelopes);
  const milestones = useMemo(
    () => planMilestones({ envelopes: dataEnvelopes, wallets }),
    [dataEnvelopes, wallets],
  );

  const cushion = useMemo(
    () =>
      buildCushion(
        buildRunway(
          cushionSavings(cushionEnvelopes(null, planEnvelopes(base, null))),
          base.templates,
          base.year,
          base.month,
        ).months,
      ),
    [base],
  );

  // The withdrawal's rate is measured on what is invested, on the reader's
  // own figures rather than their edits: it has to be one that history
  // actually held to.
  const invested = useMemo(
    () => investedAccounts(planAccounts({ envelopes: dataEnvelopes, wallets })),
    [dataEnvelopes, wallets],
  );
  const odds = useMemo(() => accountOdds(accounts, years), [accounts, years]);
  const withdrawal = useMemo(
    () =>
      invested.length > 0
        ? sustainableWithdrawal(invested, WITHDRAWAL_YEARS)
        : null,
    [invested],
  );
  const investedIds = useMemo(
    () => new Set(invested.map((account) => account.id)),
    [invested],
  );

  return {
    ...trajectory,
    milestones,
    wealth: wealthNow,
    cushion,
    odds,
    withdrawal,
    investedIds,
  };
}
