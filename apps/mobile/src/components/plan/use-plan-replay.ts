import { useMemo, useState } from "react";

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
  homesLine,
  investedAccounts,
  milestoneReplay,
  milestonesFrom,
  trajectoryReplay,
  WITHDRAWAL_YEARS,
} from "@finance/core/history/plan-figures";
import {
  typedReturns,
  withEdits,
  type PlanEdits,
} from "@finance/core/history/plan-settings";
import {
  sustainableWithdrawal,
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
import { useReplay } from "@/lib/replay-runner";

/** The trajectory alone: what « Demain » draws. */
export interface PlanTrajectory {
  /** The horizon these figures are for: the one asked for, once replayed. */
  years: number;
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
 *
 * The replay is worked out in the gaps (`lib/replay-runner`): null until the
 * first is done, and after a change the figures shown are the last whole set
 * until the next one is, never a new horizon on an old line.
 */
export function usePlanTrajectory({
  base,
  wealth,
  edits,
  years,
  properties,
}: PlanInput): PlanTrajectory | null {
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
  const input = useMemo(
    () => trajectoryReplay(accounts, years),
    [accounts, years],
  );
  const result = useReplay(input);

  const property = useMemo(
    () =>
      properties && properties.length > 0
        ? homesLine(properties, base.today, months)
        : null,
    [properties, base.today, months],
  );
  const whole = useMemo(
    (): PlanTrajectory | null =>
      result && {
        years,
        dataEnvelopes,
        envelopes,
        wallets,
        accounts,
        result,
        property,
        today:
          accounts.reduce((sum, account) => sum + account.value, 0) +
          (property?.[0] ?? 0),
      },
    [years, dataEnvelopes, envelopes, wallets, accounts, result, property],
  );
  return useLast(whole);
}

/** A value, or the last there was while there is none. */
function useLast<T>(value: T | null): T | null {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) {
    setLast(value);
  }
  return value ?? last;
}

/**
 * Everything the Plan's cards draw: the trajectory, and beside it the
 * milestones, the cushion and what could be withdrawn. Null until the first
 * trajectory and the milestones' own replay are both worked out.
 */
export function usePlanReplay(input: PlanInput): PlanReplay | null {
  const { base, wealth } = input;
  const trajectory = usePlanTrajectory(input);

  // On the reader's own figures, never their edits, so these are read from
  // the same place as the trajectory rather than from it.
  const dataEnvelopes = useMemo(
    () => planEnvelopes(base, wealth),
    [base, wealth],
  );
  const wallets = useMemo(
    () => walletMixes(wealth?.positions ?? []),
    [wealth],
  );
  const dated = useReplay(
    useMemo(
      () => milestoneReplay({ envelopes: dataEnvelopes, wallets }),
      [dataEnvelopes, wallets],
    ),
  );
  const progress = useLast(
    useMemo(
      () =>
        dated && {
          milestones: milestonesFrom({ envelopes: dataEnvelopes }, dated),
          wealth: wealthToday(dataEnvelopes),
        },
      [dataEnvelopes, dated],
    ),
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

  if (!trajectory || !progress) {
    return null;
  }
  return {
    ...trajectory,
    ...progress,
    cushion,
    withdrawal,
    investedIds,
  };
}
