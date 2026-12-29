import { ConnectBankInvite } from "@/components/bank/ConnectBankInvite";
import { PlanView, PlanWaiting } from "@/components/plan/PlanView";
import { usePlanData } from "@/components/plan/use-plan-data";
import { ScreenError } from "@/components/ScreenError";
import { useBankState } from "@/hooks/useBankState";
import { useAuth } from "@/providers/AuthProvider";

/**
 * Plan: where the money could go, replayed on what markets actually did —
 * the web's page (docs/plans/PLAN_REDESIGN_PLAN.md), with the same figures
 * from `@finance/core/history`.
 *
 * The screen is drawn once the investments' market value has come, because
 * every part counts them and a figure that jumps when they land is one
 * nobody trusts.
 */
export default function PlanningScreen() {
  const { user } = useAuth();
  const { bank } = useBankState();
  const plan = usePlanData();
  const { base } = plan;

  if (!plan.ready || !user || !base.data) {
    return (
      <PlanWaiting>
        {base.error ? (
          <ScreenError message={base.error} onRetry={base.onRefreshAll} />
        ) : null}
      </PlanWaiting>
    );
  }

  return (
    <PlanView userId={user.id} base={base.data} plan={plan}>
      {/* Last, because a connected bank is what makes the figures above the
          reader's own. */}
      <ConnectBankInvite surface="plan" bank={bank} />
    </PlanView>
  );
}
