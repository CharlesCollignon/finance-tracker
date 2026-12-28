import { useState } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";

import { parseTypedAmount } from "@finance/core/amount-input";
import { formatDayMonth } from "@finance/core/constants";
import type { SetupStep } from "@finance/core/setup-steps";

import { ConnectBankInvite } from "@/components/bank/ConnectBankInvite";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Invite } from "@/components/ui/Invite";
import { Text } from "@/components/ui/Text";
import type { BankState } from "@/hooks/useBankState";
import { dismissSetupStep, saveBalanceReading } from "@/lib/mutations";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * Le point's setup card, as on the web: the one next thing the app needs to
 * say something worth reading (`nextSetupStep`), and nothing once it has it.
 *
 * The balance is typed here, in place; the salary and the charges open the
 * welcome steps on their own (`/onboarding?from=`). The cross puts the card
 * away for good; the bank's own invitation brings its own.
 */
export function SetupCard({
  step,
  firstCloseOn,
  bank,
}: {
  step: SetupStep;
  /** The reading day the first close can be made on. */
  firstCloseOn: string;
  bank: BankState | null;
}) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [gone, setGone] = useState(false);

  if (gone) {
    return null;
  }

  if (step === "bank") {
    return <ConnectBankInvite surface="bearing" bank={bank} className="mt-7" />;
  }

  function later() {
    setGone(true);
    void dismissSetupStep(step as Exclude<SetupStep, "bank">, locale);
  }

  if (step === "balance") {
    return <BalanceStep onLater={later} />;
  }

  const copy = {
    salary: {
      title: t("setup.salary.title"),
      body: t("setup.salary.body"),
      href: "/onboarding?from=income",
      action: t("setup.salary.action"),
    },
    charges: {
      title: t("setup.charges.title"),
      body: t("setup.charges.body"),
      href: "/onboarding?from=recurring",
      action: t("setup.charges.action"),
    },
    close: {
      title: t("setup.close.title", {
        date: formatDayMonth(firstCloseOn, locale),
      }),
      body: t("setup.close.body"),
      href: null,
      action: null,
    },
  }[step];

  const { href } = copy;
  return (
    <Invite
      className="mt-7"
      title={copy.title}
      body={copy.body}
      action={copy.action ?? undefined}
      onPress={href ? () => router.push(href as Href) : undefined}
      dismissLabel={t("setup.later")}
      onDismiss={later}
    />
  );
}

/** What the account holds today, typed once. */
function BalanceStep({ onLater }: { onLater: () => void }) {
  const t = useT();
  const { toast } = useToast();
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const amount = parseTypedAmount(value);
  const unreadable = value.trim() !== "" && amount === null;

  async function save() {
    if (amount === null) {
      return;
    }
    setPending(true);
    const result = await saveBalanceReading(amount);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("actions.balanceSet"), "success");
  }

  return (
    <View className="mt-7 gap-4 rounded-card bg-well p-card">
      <View className="gap-1">
        <Text accessibilityRole="header" className="font-semibold">
          {t("setup.balance.title")}
        </Text>
        <Text variant="muted">{t("setup.balance.body")}</Text>
      </View>
      <View className="gap-2">
        <Input
          keyboardType="decimal-pad"
          placeholder={t("monthClose.balancePlaceholder")}
          value={value}
          onChangeText={setValue}
          invalid={unreadable}
          accessibilityLabel={t("setup.balance.title")}
          returnKeyType="done"
          onSubmitEditing={() => void save()}
        />
        {unreadable ? (
          <Text accessibilityRole="alert" className="text-destructive">
            {t("errors.notABalance")}
          </Text>
        ) : null}
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Button
          label={t("setup.balance.save")}
          className="grow"
          disabled={pending || amount === null}
          onPress={() => void save()}
        />
        <Button
          label={t("setup.later")}
          variant="secondary"
          className="grow"
          disabled={pending}
          onPress={onLater}
        />
      </View>
    </View>
  );
}
