import { View } from "react-native";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  spaceBalanceIsEmpty,
  type SpaceBalance,
} from "@finance/core/space-balance";

import { PageRow } from "@/components/pages/parts";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";

/**
 * « Équilibre », under « Commun »: what each partner put into the joint
 * account this month, against their part of what the space spent, and the
 * one line it adds up to — the web's card.
 */
export function BalanceBetweenCard({ balance }: { balance: SpaceBalance }) {
  const t = useT();
  const format = useFormatCurrency();

  if (spaceBalanceIsEmpty(balance)) {
    return (
      <Section title={t("space.balanceTitle")}>
        <Text variant="muted">{t("space.balanceNothing")}</Text>
      </Section>
    );
  }
  return (
    <Section title={t("space.balanceTitle")} gap={8}>
      <PrivateAmount className="text-base font-medium">
        {balance.settle
          ? t("space.balanceSettle", {
              name: balance.settle.name,
              amount: format(balance.settle.amount),
            })
          : t("space.balanceEven")}
      </PrivateAmount>
      <View>
        {balance.members.map((line) => (
          <PageRow
            key={line.userId}
            surface={PHONE_PALETTE.sheet}
            name={line.name}
            amount={format(line.put)}
            under={t("space.balancePart", { amount: format(line.part) })}
          />
        ))}
      </View>
      <PrivateAmount className="text-sm text-muted-foreground">
        {t("space.balanceSpent", { amount: format(balance.spent) })}
      </PrivateAmount>
      <Text variant="muted">{t("space.balanceHint")}</Text>
    </Section>
  );
}
