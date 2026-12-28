import { redirect } from "next/navigation";
import { todayIsoLocal } from "@finance/core/constants";
import { getAuthUser } from "@/lib/auth/get-user";
import { getOwner } from "@/lib/owner";
import { getRecurringProposals, hasFeedLines } from "@/lib/queries/bank";
import { readRecurring } from "@/lib/queries/recurring";
import { RecurringView } from "@/components/finance/RecurringView";

interface RecurringPageProps {
  searchParams: Promise<{ edit?: string }>;
}

export default async function RecurringPage({
  searchParams,
}: RecurringPageProps) {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  // Whose money: the person's, or their space's under « Commun ».
  const owner = await getOwner();
  const ownerId = owner?.ownerId ?? user.id;

  const [data, proposals, params] = await Promise.all([
    readRecurring(ownerId),
    // Only worth asking where there are lines to read it out of, the bank's
    // or a statement's. Without any, the transactions are the user's own
    // typing, and they already know what repeats.
    hasFeedLines(ownerId).then((shown) =>
      shown ? getRecurringProposals(ownerId, todayIsoLocal()) : [],
    ),
    searchParams,
  ]);

  return (
    <RecurringView
      templates={data.templates}
      categories={data.categories}
      proposals={proposals}
      recordedThisMonth={data.recorded}
      // A planned row's "Edit the charge" lands here with the editor open.
      initialEditId={params.edit}
      properties={data.properties}
      debitedCategoryIds={data.debited}
    />
  );
}
