import { useState } from "react";
import { useRouter } from "expo-router";

import { formatPercentLabel, todayIsoLocal } from "@finance/core/constants";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  propertyPosition,
  valueSourceLine,
  type PropertyPosition,
} from "@finance/core/property";
import { ownership } from "@finance/core/property-progress";

import { ShareBar } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import {
  PROPERTY_KIND_KEYS,
  PROPERTY_USAGE_KEYS,
} from "@/components/property/fields";
import { AddPropertySheet } from "@/components/property/PropertySheets";
import { ScreenError } from "@/components/ScreenError";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { Bleed } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getProperties } from "@/lib/properties";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";

/**
 * Immobilier: what the user's properties are worth to them once the loans
 * are counted, one bar each, filled as far as it is theirs, and the way to
 * add one. The web's `/property`, read the same way through `@finance/data`
 * and core.
 */
export default function PropertyScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { whole, shown, hidden } = usePlanMoney();
  // The person's homes, or their space's under « Commun ».
  const { ownerId } = useOwner();
  const [adding, setAdding] = useState(false);
  const { data, loading, refreshing, onRefreshAll, onRefresh, error } =
    useRefreshable(
      async () => (ownerId ? getProperties(ownerId) : null),
      [ownerId],
      { reads: ["properties", "templates"] },
    );

  const today = todayIsoLocal();
  const items = (data?.properties ?? []).map(({ property, loans, market }) => ({
    property,
    position: propertyPosition(property, loans, today, market),
  }));
  const sum = (pick: (position: PropertyPosition) => number) =>
    items.reduce((total, item) => total + pick(item.position), 0);
  const owed = sum((position) => position.owed);

  return (
    <Screen
      title={t("nav.property")}
      tone="property"
      shared
      figure={
        data && items.length === 0
          ? undefined
          : {
              value: data ? sum((position) => position.netValue) : null,
              format: whole,
              line: !data
                ? undefined
                : owed > 0
                  ? t("mix.netOf", {
                      value: shown(sum((position) => position.value)),
                      owed: shown(owed),
                    })
                  : t("mix.netFree"),
            }
      }
    >
      <ScreenBody gap={24} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {loading && !data ? (
          <ScreenSkeleton rows={2} />
        ) : error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : items.length === 0 ? (
          <EmptyState
            title={t("property.emptyTitle")}
            description={t("property.emptyBody")}
          >
            <Button
              label={t("property.add")}
              size="lg"
              onPress={() => setAdding(true)}
            />
          </EmptyState>
        ) : (
          <>
            <Bleed style={{ marginBottom: -10 }}>
              {items.map(({ property, position }) => {
                const own = ownership(position);
                const details = [
                  [
                    t(PROPERTY_KIND_KEYS[property.kind]),
                    t(PROPERTY_USAGE_KEYS[property.usage]).toLocaleLowerCase(
                      locale,
                    ),
                    property.postcode,
                  ]
                    .filter(Boolean)
                    .join(", "),
                  own.owed <= 0
                    ? t("property.ownershipAll")
                    : own.yours <= 0
                      ? t("property.ownershipUnder")
                      : t("property.ownershipYours", {
                          share: formatPercentLabel(
                            Math.round(own.share * 1000) / 10,
                            locale,
                          ),
                        }),
                  valueSourceLine(position.estimate.source, locale, "short"),
                  ...(property.ownership_share < 1
                    ? [
                        t("property.shareLine", {
                          share: formatPercentLabel(
                            property.ownership_share * 100,
                            locale,
                          ),
                        }),
                      ]
                    : []),
                ];
                return (
                  <ShareBar
                    key={property.id}
                    surface={PHONE_PALETTE.sheet}
                    share={own.share}
                    name={property.name}
                    amount={whole(position.netValue)}
                    details={
                      // How much of it is one's own says as much as the
                      // amounts do.
                      hidden ? [details[0]!, details[2]!] : details
                    }
                    label={`${property.name}. ${details[0]}`}
                    onPress={() => router.push(`/property/${property.id}`)}
                  />
                );
              })}
            </Bleed>
            <Button
              label={t("property.add")}
              variant="secondary"
              size="lg"
              onPress={() => setAdding(true)}
            />
          </>
        )}
      </ScreenBody>
      <AddPropertySheet open={adding} onClose={() => setAdding(false)} />
    </Screen>
  );
}
