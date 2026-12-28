import { ConnectBankInvite } from "@/components/bank/ConnectBankInvite";
import { usePlanMoney } from "@/components/plan/format";
import { PlanView } from "@/components/plan/PlanView";
import { usePlanData } from "@/components/plan/use-plan-data";
import { ScreenError } from "@/components/ScreenError";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { useBankState } from "@/hooks/useBankState";
import { useAuth } from "@/providers/AuthProvider";
import { useT } from "@/providers/LocaleProvider";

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
  const t = useT();
  const { whole } = usePlanMoney();
  const { user } = useAuth();
  const { bank } = useBankState();
  const plan = usePlanData();
  const { base } = plan;

  if (!plan.ready || !user || !base.data) {
    return (
      <Screen
        title={t("nav.plan")}
        tone="ahead"
        figure={{ value: null, format: whole }}
      >
        <ScreenBody>
          {base.error ? (
            <ScreenError message={base.error} onRetry={base.onRefreshAll} />
          ) : (
            <ScreenSkeleton rows={4} />
          )}
        </ScreenBody>
      </Screen>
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
