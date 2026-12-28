import { View } from "react-native";
import { bankAttentionItems, sortAttention } from "@finance/core/attention";
import { awaitingRole } from "@finance/core/bank-accounts";
import { nextSetupStep } from "@finance/core/setup-steps";
import type { ReactNode } from "react";

import { ArrivedCharges } from "@/components/ArrivedCharges";
import { PurchasesToConfirm } from "@/components/PurchasesToConfirm";
import { SetupCard } from "@/components/bearing/SetupCard";
import { TodoStrip } from "@/components/bearing/TodoStrip";
import { YearReadyCard } from "@/components/bearing/YearReadyCard";
import { NewVersionBanner } from "@/components/nouveautes/NewVersionBanner";
import { useBankState } from "@/hooks/useBankState";
import { useRefreshable } from "@/hooks/useRefreshable";
import { shouldInvite } from "@/lib/bank-connect";
import type { HomeMonth } from "@/lib/home-data";
import { getBankAccounts, getCards } from "@/lib/queries";
import { useAuth } from "@/providers/AuthProvider";
import { PAGE } from "@/theme/pages";

/**
 * What the month waits on the reader for, at the head of its sheet: a newer
 * version, what is to do, the charges and purchases to confirm, the year
 * that is ready, the setup's next step. Each only when there is something.
 */
export function MonthAsks({ data }: { data: HomeMonth | null }) {
  const { user } = useAuth();
  // Whether a bank can be connected here at all is the deployment's to say.
  const { bank } = useBankState();
  // Accounts the bank shows that wait to be told what they are, and cards
  // seen in the lines brought, waiting to be asked about once.
  const { data: waiting } = useRefreshable(
    async () => {
      if (!user) {
        return { accounts: 0, cards: 0 };
      }
      const [accounts, cards] = await Promise.all([
        getBankAccounts(user.id),
        getCards(user.id),
      ]);
      return {
        accounts: awaitingRole(accounts).length,
        cards: cards.filter((card) => card.debit === null).length,
      };
    },
    [user?.id],
    { reads: ["bank"] },
  );

  // « À faire »: the month's list and the person's bank, read as one. The
  // bank is the person's whatever owner is on screen.
  const todo = data
    ? sortAttention([
        ...data.attention,
        ...bankAttentionItems({
          bank: bank?.attention ?? null,
          awaitingAccounts: waiting?.accounts ?? 0,
          awaitingCards: waiting?.cards ?? 0,
        }),
      ])
    : [];
  const step = data?.setup
    ? nextSetupStep({
        ...data.setup,
        bankInvited: bank !== null && shouldInvite("bearing", bank),
      })
    : null;

  return (
    <View style={{ paddingHorizontal: PAGE.gutter, gap: 12 }}>
      <NewVersionBanner />
      {todo.length > 0 ? <TodoStrip items={todo} /> : null}
      {data?.arrived ? (
        <Ask>
          <ArrivedCharges proposals={data.arrived.proposals} />
        </Ask>
      ) : null}
      {data && data.purchases.length > 0 ? (
        <Ask>
          <PurchasesToConfirm purchases={data.purchases} />
        </Ask>
      ) : null}
      {/* January: the year before, told in a few cards. */}
      {data && data.yearReady !== null && !data.empty ? (
        <YearReadyCard year={data.yearReady} />
      ) : null}
      {step && data?.setup ? (
        <SetupCard
          step={step}
          firstCloseOn={data.setup.firstCloseOn}
          bank={bank}
        />
      ) : null}
    </View>
  );
}

function Ask({ children }: { children: ReactNode }) {
  return <View className="rounded-card bg-card p-card">{children}</View>;
}
