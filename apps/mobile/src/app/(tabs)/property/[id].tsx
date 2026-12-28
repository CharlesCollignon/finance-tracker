import { useEffect, useState, useSyncExternalStore } from "react";
import { BackHandler, View } from "react-native";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";

import { formatPercentLabel, todayIsoLocal } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { propertyPosition, valueSourceLine } from "@finance/core/property";
import { priceHistory } from "@finance/core/property-history";
import { equityMoment } from "@finance/core/property-moments";
import { ownership } from "@finance/core/property-progress";
import { formatRecurrenceSchedule } from "@finance/core/recurrence";
import { isLet } from "@finance/core/rental";
import type { PropertyLoan } from "@finance/core/types/database";

import { PageRow } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import {
  PROPERTY_KIND_KEYS,
  PROPERTY_USAGE_KEYS,
} from "@/components/property/fields";
import { JointDeed, type JointDeedView } from "@/components/property/JointDeed";
import { MomentPill } from "@/components/property/MomentPill";
import { OwnershipBar } from "@/components/property/ProgressBars";
import { OwnValueSheet } from "@/components/property/OwnValueSheet";
import { PriceHistorySection } from "@/components/property/PriceHistorySection";
import { PropertyLoans } from "@/components/property/PropertyLoans";
import { EditPropertySheet, LoanSheet } from "@/components/property/PropertySheets";
import { RentalSection } from "@/components/property/RentalSection";
import { ScreenError } from "@/components/ScreenError";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  getProperties,
  getPropertyShares,
  isReadingMarket,
  removeProperty,
  subscribeToReadings,
} from "@/lib/properties";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { usePages } from "@/providers/PagesProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * One property: what it is worth to the user and on whose word, each loan
 * behind it with its next payment and its schedule, and the recurring
 * entries attached to it. The web's `/property/[id]`, on the phone.
 */
export default function PropertyDetailScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { whole, shown } = usePlanMoney();
  const { toast } = useToast();
  // The person's homes, or their space's under « Commun ».
  const { ownerId, userId, space, joint } = useOwner();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const pages = usePages();
  const focused = useIsFocused();
  const fromPages = from === "pages";
  const { leave } = pages;
  // The system's back too: this stack may hold the property seen before.
  useEffect(() => {
    if (!fromPages || !focused) {
      return;
    }
    const press = BackHandler.addEventListener("hardwareBackPress", () => {
      leave();
      return true;
    });
    return () => press.remove();
  }, [fromPages, focused, leave]);
  const [editing, setEditing] = useState(false);
  const [loanSheet, setLoanSheet] = useState<{ loan: PropertyLoan | null } | null>(
    null,
  );
  const [valuing, setValuing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removePending, setRemovePending] = useState(false);
  const { data, loading, refreshing, onRefreshAll, onRefresh, error } = useRefreshable(
    async () => (ownerId ? getProperties(ownerId) : null),
    [ownerId],
    // Categories too: an entry attached to it is named by its category.
    { reads: ["properties", "templates", "categories"] },
  );
  // This phone is asking the web server for its market reading right now.
  const readingNow = useSyncExternalStore(subscribeToReadings, () =>
    isReadingMarket(id),
  );

  const detail = data?.properties.find(({ property }) => property.id === id) ?? null;

  // A home the space owns: each partner's part of the deed, the space's
  // split until it is set (6c).
  const { data: deedShares } = useRefreshable(
    async () => (joint && id ? (await getPropertyShares([id])).get(id) ?? null : null),
    [joint, id],
    { reads: ["properties"] },
  );
  const self = space?.members.find((member) => member.userId === userId);
  const partner = space?.members.find((member) => member.userId !== userId);
  const deed: JointDeedView | null =
    joint && space && userId
      ? {
          mine: deedShares?.get(userId) ?? self?.share ?? 0.5,
          selfName: self?.name ?? "",
          partnerName: partner?.name ?? "",
        }
      : null;
  const today = todayIsoLocal();

  // Opened from Patrimoine's card, back to it. Otherwise back to the list —
  // or to it, when the property was opened from elsewhere and there is
  // nothing under it here.
  const goBack = () => {
    if (fromPages) {
      pages.leave();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/property");
    }
  };
  const back = {
    label: fromPages ? t("mix.back") : t("property.backToList"),
    onPress: goBack,
  };

  async function confirmRemove() {
    if (!detail) {
      return;
    }
    setRemovePending(true);
    const result = await removeProperty(detail.property.id);
    setRemovePending(false);
    setRemoving(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("property.removed", { name: detail.property.name }));
    goBack();
  }

  if (!detail) {
    return (
      <Screen title={t("nav.property")} tone="property" back={back}>
        <ScreenBody refresh={{ refreshing, onRefresh: onRefreshAll }}>
          {loading && !data ? (
            <ScreenSkeleton rows={3} />
          ) : error ? (
            <ScreenError message={error} onRetry={onRefresh} />
          ) : (
            <EmptyState
              title={t("errors.notFound")}
              description={t("mix.propertyGone")}
            >
              <Button
                label={t("property.backToList")}
                variant="secondary"
                onPress={() => router.replace("/property")}
              />
            </EmptyState>
          )}
        </ScreenBody>
      </Screen>
    );
  }

  const { property, loans, templates } = detail;
  const position = propertyPosition(property, loans, today, detail.market);
  const halfYours = equityMoment(property, loans, detail.market, today);
  const reading = detail.market.reading;
  const { estimate } = position;
  const partOwned = property.ownership_share < 1;
  const attached = templates.filter((template) => template.attached);
  const history = priceHistory(property, detail.market, estimate);
  const surface = PHONE_PALETTE.property;
  const { sheet } = PHONE_PALETTE;

  return (
    <Screen
      title={property.name}
      tone="property"
      back={back}
      figure={{
        value: position.netValue,
        format: whole,
        line:
          position.owed > 0
            ? t("mix.netOf", {
                value: shown(position.value),
                owed: shown(position.owed),
              })
            : t("mix.netFree"),
      }}
      under={
        <>
          <OwnershipBar ownership={ownership(position)} surface={surface} />
          {halfYours ? (
            <MomentPill
              seenKey={`equity-half:${property.id}`}
              label={t("property.momentEquityHalf")}
              surface={{ ground: surface.ink, ink: surface.ground }}
            />
          ) : null}
        </>
      }
    >
      <ScreenBody gap={44} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        <Section
          title={t("property.stepHome")}
          detail={[
            t(PROPERTY_KIND_KEYS[property.kind]),
            t(PROPERTY_USAGE_KEYS[property.usage]).toLocaleLowerCase(locale),
            property.living_area ? `${property.living_area} m²` : null,
            property.postcode,
          ]
            .filter(Boolean)
            .join(", ")}
          action={
            <Button
              label={t("property.edit")}
              variant="secondary"
              size="sm"
              onPress={() => setEditing(true)}
            />
          }
        >
          <TileRow
            name={t("property.estimatedValue")}
            amount={whole(estimate.value)}
            details={[
              readingNow
                ? t("property.readingNow")
                : valueSourceLine(estimate.source, locale),
              ...(estimate.low !== null && estimate.high !== null
                ? [
                    t("property.valueRange", {
                      low: shown(estimate.low),
                      high: shown(estimate.high),
                    }),
                  ]
                : []),
            ]}
            label={`${t("property.estimatedValue")}. ${t(
              estimate.source.kind === "own"
                ? "property.ownValueChange"
                : "property.ownValueSet",
            )}`}
            onPress={() => setValuing(true)}
          />
          <View>
            {partOwned ? (
              <PageRow
                surface={sheet}
                name={t("property.yourValue")}
                detail={formatPercentLabel(
                  property.ownership_share * 100,
                  locale,
                )}
                amount={whole(position.value)}
              />
            ) : null}
            {reading ? (
              <PageRow
                surface={sheet}
                name={t("property.pricePerM2")}
                detail={t("property.valueRange", {
                  low: shown(reading.q1M2),
                  high: shown(reading.q3M2),
                })}
                amount={whole(reading.medianM2)}
              />
            ) : null}
            <PageRow
              surface={sheet}
              name={t("property.cost")}
              amount={whole(position.cost)}
            />
            <PageRow
              surface={sheet}
              name={t("property.gain")}
              amount={whole(position.unrealisedGain)}
            />
            {loans.length > 0 ? (
              <PageRow
                surface={sheet}
                name={t("property.principalRepaid")}
                amount={whole(position.principalRepaid)}
              />
            ) : null}
          </View>
        </Section>

        {deed ? <JointDeed propertyId={property.id} deed={deed} /> : null}

        <PropertyLoans
          loans={loans}
          propertyName={property.name}
          entries={{ templates, loose: data?.looseTemplates ?? [] }}
          today={today}
          onAdd={() => setLoanSheet({ loan: null })}
          onEdit={(loan) => setLoanSheet({ loan })}
        />

        {isLet(property.usage) ? (
          <RentalSection detail={detail} position={position} today={today} />
        ) : null}

        {history ? <PriceHistorySection history={history} /> : null}

        <Section title={t("property.templatesTitle")}>
          {attached.length === 0 ? (
            <Text variant="muted">{t("property.templatesNone")}</Text>
          ) : (
            <View className="gap-2">
              {attached.map((template) => (
                <TileRow
                  key={template.id}
                  name={template.description || template.categoryName}
                  amount={whole(template.amount)}
                  details={[
                    formatRecurrenceSchedule(
                      {
                        recurrence: template.recurrence,
                        day_of_month: template.dayOfMonth,
                        day_of_week: template.dayOfWeek,
                        month_of_year: template.monthOfYear,
                        months: template.months,
                        starts_on: template.startsOn,
                        ends_on: template.endsOn,
                      },
                      locale,
                    ),
                  ]}
                  onPress={() => router.push(`/recurring?edit=${template.id}`)}
                />
              ))}
            </View>
          )}
          <Button
            label={t("property.templatesManage")}
            variant="secondary"
            onPress={() => router.push("/recurring")}
          />
        </Section>

        <RemoveLine
          label={t("property.removeProperty")}
          onPress={() => setRemoving(true)}
        />
      </ScreenBody>

      {valuing ? (
        <OwnValueSheet
          propertyId={property.id}
          own={estimate.source.kind === "own" ? estimate.value : null}
          onClose={() => setValuing(false)}
        />
      ) : null}
      <EditPropertySheet
        property={property}
        open={editing}
        onClose={() => setEditing(false)}
      />
      <LoanSheet
        key={loanSheet?.loan?.id ?? "new"}
        propertyId={property.id}
        propertyName={property.name}
        loan={loanSheet?.loan ?? null}
        open={loanSheet !== null}
        onClose={() => setLoanSheet(null)}
      />
      <ConfirmSheet
        open={removing}
        title={t("property.removeProperty")}
        message={t("property.removePropertyConfirm", { name: property.name })}
        confirmLabel={t("property.removeProperty")}
        pending={removePending}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoving(false)}
      />
    </Screen>
  );
}
