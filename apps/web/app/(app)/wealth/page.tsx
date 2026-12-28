import { redirect } from "next/navigation";
import { heldSymbols } from "@finance/core/holdings-overview";
import { WealthPage } from "@/components/pages/WealthPage";
import { getAuthUser } from "@/lib/auth/get-user";
import { getOwner } from "@/lib/owner";
import { getCachedPriceSeries } from "@/lib/queries/market-quotes";
import { readWealth } from "@/lib/queries/wealth";

/**
 * « Patrimoine »: everything owned less what is owed, over three cards,
 * savings, property and investments. The current account counts too, with
 * the figure « Mois » shows.
 *
 * Under « Commun » it is the space's homes and its account: savings and
 * investments stay a person's.
 */
export default async function WealthRoute() {
  const user = await getAuthUser();
  if (!user) {
    redirect("/login");
  }
  const owner = await getOwner();
  const { wealth, history } = await readWealth(
    owner?.ownerId ?? user.id,
    owner?.joint ?? false,
  );

  return (
    <WealthPage
      wealth={wealth}
      history={history}
      // Handed down unawaited: a year of prices is a line beside each
      // holding, and no figure waits for it.
      prices={
        wealth.placements
          ? getCachedPriceSeries(
              heldSymbols(wealth.placements.portfolio),
              wealth.placements.today,
            ).catch(() => ({}))
          : null
      }
    />
  );
}
