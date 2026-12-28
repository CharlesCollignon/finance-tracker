import { View } from "react-native";

import { formatPercentLabel } from "@finance/core/constants";
import type { LoanPayment } from "@finance/core/loan-schedule";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";
import type { Ownership } from "@finance/core/property-progress";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";

/**
 * « À vous / à la banque », on a property's head: the user's part of a home
 * that is theirs, in the head's own ink. With the amounts hidden the length
 * goes too, since it says how much.
 */
export function OwnershipBar({
  ownership,
  surface,
}: {
  ownership: Ownership;
  surface: Surface;
}) {
  const t = useT();
  const locale = useLocale();
  const { hidden } = usePrivacy();
  if (hidden) {
    return null;
  }
  const percent = (value: number) =>
    formatPercentLabel(Math.round(value * 1000) / 10, locale);
  const all = ownership.owed <= 0;
  const under = !all && ownership.yours <= 0;
  const yours = all
    ? t("property.ownershipAll")
    : under
      ? t("property.ownershipUnder")
      : t("property.ownershipYours", { share: percent(ownership.share) });
  const bank =
    all || under
      ? null
      : t("property.ownershipBank", { share: percent(1 - ownership.share) });
  const said = { fontSize: 15, lineHeight: 20, color: surface.ink };

  return (
    <View style={{ gap: 10 }}>
      <View
        accessible
        accessibilityLabel={bank ? `${yours}. ${bank}` : yours}
        style={{
          height: 20,
          borderRadius: 10,
          overflow: "hidden",
          backgroundColor: `${surface.ink}26`,
        }}
      >
        <View
          style={{
            height: 20,
            borderRadius: 10,
            width: `${Math.round(Math.max(0, ownership.share) * 1000) / 10}%`,
            backgroundColor: surface.ink,
          }}
        />
      </View>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        className="flex-row flex-wrap items-baseline justify-between"
        style={{ columnGap: 12 }}
      >
        <Text className="font-semibold" style={said}>
          {yours}
        </Text>
        {bank ? <Text style={said}>{bank}</Text> : null}
      </View>
    </View>
  );
}

/**
 * The next payment, as one bar and its parts: the principal it repays — what
 * becomes the user's — then its interest and insurance.
 */
export function PaymentBar({
  split,
}: {
  split: Pick<LoanPayment, "principal" | "interest" | "insurance">;
}) {
  const t = useT();
  const format = useFormatCurrency();
  const { property, savings, investments, sheet } = PHONE_PALETTE;
  const parts = [
    {
      key: "principal",
      label: t("mix.toYou"),
      value: Math.max(0, split.principal),
      ground: property.ground,
    },
    {
      key: "interest",
      label: t("mix.interest"),
      value: split.interest,
      ground: investments.ground,
    },
    {
      key: "insurance",
      label: t("mix.insurance"),
      value: split.insurance,
      ground: savings.ground,
    },
  ].filter((part) => part.value > 0);
  if (parts.length === 0) {
    return null;
  }

  return (
    <View style={{ gap: 12 }}>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={{ height: 28, flexDirection: "row", gap: 3 }}
      >
        {parts.map((part) => (
          <View
            key={part.key}
            style={{
              flex: part.value,
              minWidth: 6,
              borderRadius: 8,
              backgroundColor: part.ground,
            }}
          />
        ))}
      </View>
      <View className="flex-row flex-wrap" style={{ columnGap: 18, rowGap: 6 }}>
        {parts.map((part) => (
          <View
            key={part.key}
            className="flex-row items-center"
            style={{ gap: 7 }}
          >
            <View
              style={{
                width: 11,
                height: 11,
                borderRadius: 4,
                backgroundColor: part.ground,
              }}
            />
            <Text style={{ fontSize: 14, color: sheet.soft }}>
              {part.label}
            </Text>
            <PrivateAmount
              className="font-medium"
              style={{ fontSize: 14, color: sheet.ink }}
            >
              {format(part.value)}
            </PrivateAmount>
          </View>
        ))}
      </View>
    </View>
  );
}
