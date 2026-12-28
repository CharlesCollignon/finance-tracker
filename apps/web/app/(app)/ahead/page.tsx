import { redirect } from "next/navigation";
import { AheadPage } from "@/components/pages/AheadPage";
import { getAuthUser } from "@/lib/auth/get-user";
import { getOwner } from "@/lib/owner";
import { gatherPlanBase, gatherPlanWealth } from "@/lib/queries/plan";
import { readRecurring } from "@/lib/queries/recurring";

/**
 * « Demain »: where the accounts could go, on the Plan's own horizon and
 * with its own figure, and beside it what makes it: what is left each month
 * and every recurring entry.
 *
 * Under « Commun » there is no Plan, which stays a person's: the page's
 * figure is what is left each month.
 */
export default async function AheadRoute() {
  const user = await getAuthUser();
  if (!user) {
    redirect("/login");
  }
  const owner = await getOwner();
  const joint = owner?.joint ?? false;

  // The market value of the investments comes on its own, unawaited: the
  // figure is drawn once it lands, because it counts them.
  const wealth = joint ? null : gatherPlanWealth(user.id);
  const [recurring, base] = await Promise.all([
    readRecurring(owner?.ownerId ?? user.id),
    joint ? null : gatherPlanBase(user.id),
  ]);

  return (
    <AheadPage
      recurring={recurring}
      plan={base && wealth ? { base, wealth } : null}
    />
  );
}
