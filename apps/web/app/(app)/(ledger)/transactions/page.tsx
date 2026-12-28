import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth/get-user";
import { getOwner } from "@/lib/owner";
import { resolveMonthScope } from "@/lib/month-scope";
import { TransactionsView } from "@/components/finance/TransactionsView";
import { BankInbox } from "@/components/finance/BankInbox";
import { SwallowedRecovery } from "@/components/finance/SwallowedRecovery";
import { ConnectBankInvite } from "@/components/finance/bank/ConnectBankInvite";
import { ImportInvite } from "@/components/finance/statements/ImportInvite";
import { shouldInviteToConnect } from "@/lib/bank/invite";
import { readJournalMonth } from "@/lib/queries/journal";

interface TransactionsPageProps {
  searchParams: Promise<{
    y?: string;
    m?: string;
    review?: string;
    q?: string;
  }>;
}

/**
 * The Journal's list: « Mois » shows the same entries, and this is where
 * they are searched, filtered, picked several at a time and exported.
 */
export default async function TransactionsPage({
  searchParams,
}: TransactionsPageProps) {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  // Whose money: the person's, or their space's under « Commun ».
  const owner = await getOwner();
  const ownerId = owner?.ownerId ?? user.id;

  const params = await searchParams;
  // The month the user was last looking at. The proxy has already put
  // it into the address; this reads it back, and falls back to the cookie for
  // a request that did not pass through there.
  const { year, month } = await resolveMonthScope(params);
  const [journal, invite] = await Promise.all([
    readJournalMonth(ownerId, year, month),
    // The bank is the person's: never offered from the joint space.
    owner?.joint ? false : shouldInviteToConnect(user.id, "ledger"),
  ]);
  const { inbox } = journal;

  return (
    <TransactionsView
      transactions={journal.transactions}
      planned={journal.planned}
      categories={journal.categories}
      confirmedTransactionIds={journal.confirmedTransactionIds}
      proposedTransactionIds={journal.proposedTransactionIds}
      year={year}
      month={month}
      defaultDate={`${year}-${String(month).padStart(2, "0")}-01`}
      initialQuery={typeof params.q === "string" ? params.q.slice(0, 200) : ""}
      bankAccounts={journal.bankAccounts}
      bankSlot={
        inbox ? (
          <div className="flex flex-col gap-3">
            <SwallowedRecovery count={inbox.swallowed} />
            <BankInbox
              items={inbox.items}
              groups={inbox.groups}
              decided={inbox.decided}
              categories={journal.categories}
              showBackfill={inbox.showBackfill}
              // Only when there is something in it. `?review=inbox` is a
              // link somebody followed, possibly hours after the count it
              // promised was true, and a sheet that opens onto "Nothing
              // waiting" is a worse answer than the page itself.
              openOnArrival={
                params.review === "inbox" && inbox.items.length > 0
              }
            />
          </div>
        ) : invite && !journal.bankFed ? (
          <ConnectBankInvite surface="ledger" />
        ) : (
          <ImportInvite />
        )
      }
    />
  );
}
