import { useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { formatSigned } from "@finance/core/amount-sign";
import { formatPercentLabel, todayIsoLocal } from "@finance/core/constants";
import { ENVELOPE_SHORT_KEYS } from "@finance/core/future-plan";
import { formatSignedPercent } from "@finance/core/instrument-price-series";
import {
  positionReturnPct,
  type InvestmentPositionItem,
} from "@finance/core/investment-positions";
import { propertyPosition } from "@finance/core/property";
import { netWorth } from "@finance/core/property-future";
import { ownership } from "@finance/core/property-progress";
import {
  formatRate,
  FRENCH_SAVINGS_2026,
  yearlyInterest,
} from "@finance/core/savings-accounts";

import { AddAccountSheet } from "@/components/accounts/AddAccountSheet";
import { InvestmentPositionSheet } from "@/components/InvestmentPositionSheet";
import { OwnerSwitch } from "@/components/OwnerSwitch";
import { usePlanMoney } from "@/components/plan/format";
import { PageFace, PageTitle } from "@/components/pages/PageFace";
import type { PageProps } from "@/components/pages/Pager";
import {
  PageAction,
  PageHeading,
  PagePill,
  PageTiles,
  PageRow,
  ShareBar,
} from "@/components/pages/parts";
import { PileCard } from "@/components/pages/PileCard";
import { SwipeRow } from "@/components/pages/SwipeRow";
import { ScreenError } from "@/components/ScreenError";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { useFlag } from "@/hooks/useFlag";
import { useRefreshable } from "@/hooks/useRefreshable";
import { removeInvestmentPosition } from "@/lib/mutations";
import { getPlacementsData, keptAccounts } from "@/lib/placements-data";
import { getJointPropertiesFor, getProperties } from "@/lib/properties";
import { linkableBankAccounts } from "@/lib/savings-accounts";
import { useAuth } from "@/providers/AuthProvider";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { usePages } from "@/providers/PagesProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useToast } from "@/providers/ToastProvider";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { PAGE } from "@/theme/pages";

type CardId = "savings" | "property" | "investments";

/**
 * « Patrimoine »: everything owned less what is owed, over a pile of three
 * cards, savings, property and investments. The current account counts too,
 * with the figure Mois shows.
 *
 * Under « Commun » it is the space's homes and its account: savings and
 * investments stay a person's.
 */
export function WealthPage({ width, height, top, active, onCover }: PageProps) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const format = useFormatCurrency();
  const { whole, shown } = usePlanMoney();
  const { hidden } = usePrivacy();
  const { toast } = useToast();
  const colors = PHONE_PALETTE;
  const { user } = useAuth();
  const { ownerId, joint } = useOwner();
  const { onAccount } = usePages();
  const tracksProperty = useFlag("property.track");

  const placements = useRefreshable(
    async () =>
      user && !joint ? await getPlacementsData(user.id, locale) : null,
    [user?.id, locale, joint],
  );
  const homes = useRefreshable(
    async () => {
      if (!ownerId || !tracksProperty) {
        return null;
      }
      const [own, shared] = await Promise.all([
        getProperties(ownerId),
        // The homes owned through the shared space, as this person's part.
        joint ? [] : getJointPropertiesFor(ownerId).catch(() => []),
      ]);
      return { own: own.properties, shared };
    },
    [ownerId, joint, tracksProperty],
    { reads: ["properties", "templates"] },
  );

  /* -------------------------------------------------------- the figures */

  const data = joint ? null : placements.data;
  const kept = data ? keptAccounts(data) : null;
  const savings = data?.savings.accounts ?? [];
  const wallets = (kept?.keptPortfolio.columns ?? []).filter(
    (column) => column.items.length > 0,
  );
  const invested = data?.portfolio.totalMarketValue ?? 0;

  const today = todayIsoLocal();
  const properties = [
    ...(homes.data?.own ?? []).map((read) => ({ read, own: true })),
    ...(homes.data?.shared ?? []).map((read) => ({ read, own: false })),
  ].map(({ read, own }) => ({
    property: read.property,
    own,
    position: propertyPosition(read.property, read.loans, today, read.market),
  }));
  const homesNet = properties.reduce(
    (sum, { position }) => sum + position.netValue,
    0,
  );

  const account = onAccount?.ownerId === ownerId ? onAccount : null;
  const worth = netWorth(
    (account?.amount ?? 0) + (kept?.savingsTotal ?? 0) + invested,
    properties.map(({ position }) => position),
  );
  // One figure, once every part of it has answered: one that jumps as they
  // land is one nobody trusts.
  const ready =
    account !== null &&
    (joint || data !== null || placements.error !== null) &&
    (!tracksProperty || homes.data !== null || homes.error !== null);

  /* ----------------------------------------------------------- the pile */

  const savingsUp = useSharedValue(0);
  const propertyUp = useSharedValue(0);
  const investmentsUp = useSharedValue(0);
  const cards: {
    id: CardId;
    progress: typeof savingsUp;
    amount: string;
  }[] = [
    ...(savings.length > 0
      ? [
          {
            id: "savings" as const,
            progress: savingsUp,
            amount: whole(kept?.savingsTotal ?? 0),
          },
        ]
      : []),
    ...(properties.length > 0
      ? [
          {
            id: "property" as const,
            progress: propertyUp,
            amount: whole(homesNet),
          },
        ]
      : []),
    ...(wallets.length > 0
      ? [
          {
            id: "investments" as const,
            progress: investmentsUp,
            amount: whole(invested),
          },
        ]
      : []),
  ];
  const first = Math.max(
    top + PAGE.graphTop,
    Math.min(
      top + PAGE.graphTop + 24,
      height - cards.length * PAGE.strip,
    ),
  );
  // Under two cards or fewer, a way to add the rest stands in the room left.
  const pileTop =
    cards.length === 3 ? first : Math.max(first, height - 440);

  const [open, setOpen] = useState<CardId | null>(null);
  const raised = useCallback((id: CardId, up: boolean) => {
    setOpen((now) => (up ? id : now === id ? null : now));
  }, []);
  const onSavings = useCallback((up: boolean) => raised("savings", up), [raised]);
  const onProperty = useCallback(
    (up: boolean) => raised("property", up),
    [raised],
  );
  const onInvestments = useCallback(
    (up: boolean) => raised("investments", up),
    [raised],
  );
  const listen = {
    savings: onSavings,
    property: onProperty,
    investments: onInvestments,
  };
  const ground = open ? colors[open].ground : null;
  useEffect(() => {
    onCover(ground);
  }, [ground, onCover]);

  /* --------------------------------------------------------- its sheets */

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<InvestmentPositionItem | null>(null);
  const [removing, setRemoving] = useState<InvestmentPositionItem | null>(null);
  const [pending, setPending] = useState(false);

  async function confirmRemove() {
    if (!removing) {
      return;
    }
    setPending(true);
    const result = await removeInvestmentPosition(removing.id);
    setPending(false);
    setRemoving(null);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("accounts.removed", { name: removing.name }));
  }

  const to = (href: string) => () => router.push(href as Href);

  /* --------------------------------------------------------- the bodies */

  const savingsBody = (
    <>
      {savings.map(({ account: kind, balance, rate }) => {
        const ceiling = FRENCH_SAVINGS_2026[kind.kind].ceiling;
        const name = t(ENVELOPE_SHORT_KEYS[kind.kind]);
        const detail = [
          t("accounts.ratePerYear", { rate: formatRate(rate, locale) }),
          t("accounts.interestPerYear", {
            amount: shown(yearlyInterest(balance.balance, kind)),
          }),
          ceiling
            ? balance.balance >= ceiling
              ? t("accounts.ceilingReached")
              : t("accounts.ceilingOf", {
                  balance: shown(balance.balance),
                  ceiling: whole(ceiling),
                })
            : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <ShareBar
            key={kind.id}
            surface={colors.savings}
            share={ceiling ? Math.min(1, balance.balance / ceiling) : null}
            name={name}
            amount={format(balance.balance)}
            detail={detail}
            label={`${name}. ${detail}`}
            onPress={to(`/investments?account=${kind.kind}`)}
          />
        );
      })}
      <PageTiles
        ground={colors.savings.ink}
        ink={colors.savings.ground}
        tiles={[
          {
            icon: "add",
            label: t("mix.tileAddAccount"),
            spoken: t("accounts.add"),
            onPress: () => setAdding(true),
          },
          {
            icon: "wallet-outline",
            label: t("mix.accounts"),
            onPress: to("/investments"),
          },
        ]}
      />
    </>
  );

  const propertyBody = (
    <>
      {properties.map(({ property, own, position }) => {
        const { share } = ownership(position);
        const detail = [
          t("property.worthLine", {
            value: shown(position.value),
            owed: shown(position.owed),
          }),
          own
            ? hidden
              ? null
              : t("mix.yours", {
                  share: formatPercentLabel(share * 100, locale),
                })
            : t("mix.yourPart"),
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <ShareBar
            key={property.id}
            surface={colors.property}
            share={hidden ? null : share}
            name={property.name}
            amount={whole(position.netValue)}
            detail={detail}
            label={`${property.name}. ${detail}`}
            // A home of the space opens from « Commun », where it is kept.
            onPress={
              own ? to(`/property/${property.id}?from=pages`) : undefined
            }
          />
        );
      })}
      <PageTiles
        ground={colors.property.ink}
        ink={colors.property.ground}
        tiles={[
          {
            icon: "add",
            label: t("property.add"),
            onPress: to("/property"),
          },
        ]}
      />
    </>
  );

  const investmentsBody = (
    <>
      {wallets.map((column) => (
        <View key={column.walletId}>
          <PageHeading
            surface={colors.investments}
            label={t(ENVELOPE_SHORT_KEYS[column.walletId])}
            amount={whole(column.totalMarketValue)}
          />
          {column.items.map((item) => {
            const gain = positionReturnPct(item);
            return (
              <SwipeRow
                key={item.id}
                id={item.id}
                label={t("wallets.editPosition", { name: item.name })}
                ground={colors.investments.ground}
                onEdit={() => setEditing(item)}
                onRemove={() => setRemoving(item)}
              >
                <PageRow
                  tall
                  surface={colors.investments}
                  name={item.name}
                  detail={`${t("wallets.invested")} ${shown(item.totalInvested)}`}
                  amount={format(item.marketValue)}
                  under={
                    gain === null
                      ? null
                      : `${formatSigned(item.gainLoss, whole)} · ${formatSignedPercent(gain, locale)}`
                  }
                />
              </SwipeRow>
            );
          })}
        </View>
      ))}
      <View style={{ height: 12 }} />
      <PageTiles
        ground={colors.investments.ink}
        ink={colors.investments.ground}
        tiles={[
          {
            icon: "stats-chart-outline",
            label: t("nav.walletsAnalysis"),
            onPress: to("/analysis"),
          },
          {
            icon: "layers-outline",
            label: t("nav.walletsLookThrough"),
            onPress: to("/look-through"),
          },
          {
            icon: "wallet-outline",
            label: t("mix.accounts"),
            onPress: to("/investments"),
          },
        ]}
      />
    </>
  );
  const bodies = {
    savings: savingsBody,
    property: propertyBody,
    investments: investmentsBody,
  };

  const failed = placements.error && !data && !joint ? placements.error : null;

  return (
    <View className="absolute inset-0" pointerEvents="box-none">
      <PageFace
        surface={colors.wealth}
        raised={open !== null}
        top={top}
        width={width}
        title={
          <>
            <PageTitle label={t("mix.wealth")} ink={colors.wealth.ink} />
            <OwnerSwitch />
          </>
        }
        value={ready ? worth.net : null}
        format={whole}
        line={
          !ready
            ? ""
            : account?.amount == null
              ? t("mix.withoutAccount")
              : t("mix.withAccount", { amount: shown(account.amount) })
        }
      >
        {failed ? (
          <View style={{ paddingHorizontal: PAGE.gutter }}>
            <ScreenError message={failed} onRetry={placements.onRefresh} />
          </View>
        ) : ready && !joint && cards.length < 3 ? (
          cards.length === 0 ? (
            <PageAction
              label={t("mix.startWealth")}
              onPress={() => setAdding(true)}
            />
          ) : (
            <View
              style={{ paddingHorizontal: PAGE.gutter, flexDirection: "row", gap: 8 }}
            >
              <PagePill
                label={t("mix.startWealth")}
                surface={colors.wealth}
                onPress={() => setAdding(true)}
              />
              {tracksProperty && properties.length === 0 ? (
                <PagePill
                  label={t("property.add")}
                  surface={colors.wealth}
                  onPress={to("/property")}
                />
              ) : null}
            </View>
          )
        ) : null}
      </PageFace>

      {cards.map((card, index) => (
        <PileCard
          key={card.id}
          surface={colors[card.id]}
          name={t(`mix.${card.id}`)}
          amount={card.amount}
          progress={card.progress}
          behind={cards.slice(0, index).map((other) => other.progress)}
          restY={pileTop + index * PAGE.strip}
          openY={top + 6}
          width={width}
          height={height}
          active={active}
          covered={open !== null && open !== card.id}
          onRaised={listen[card.id]}
        >
          {bodies[card.id]}
        </PileCard>
      ))}

      {data ? (
        <AddAccountSheet
          open={adding}
          takenSavings={kept?.savingsKinds ?? []}
          takenWallets={kept?.wallets ?? []}
          bankAccounts={linkableBankAccounts(data.savings)}
          onClose={() => setAdding(false)}
          // Its own screen: where a wallet just added gets its first line.
          onAdded={(key) => router.push(`/investments?account=${key}` as Href)}
        />
      ) : null}
      {editing ? (
        <InvestmentPositionSheet
          key={editing.id}
          item={editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
      <ConfirmSheet
        open={removing !== null}
        title={t("position.removePosition")}
        message={t("position.removeConfirmBody")}
        confirmLabel={t("mix.remove")}
        pending={pending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => void confirmRemove()}
      />
    </View>
  );
}
