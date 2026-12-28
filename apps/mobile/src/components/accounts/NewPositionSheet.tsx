import { useState } from "react";
import { View } from "react-native";

import { isCryptoWallet } from "@finance/core/crypto-holdings";
import { resolveMessage } from "@finance/core/i18n/t";
import type { WalletId } from "@finance/core/types/database";

import { SecurityFields, type Security } from "@/components/accounts/SecurityFields";
import { NumberField } from "@/components/plan/Fields";
import { Input } from "@/components/ui/Input";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Text } from "@/components/ui/Text";
import { createInvestmentPosition } from "@/lib/savings-accounts";
import { useT } from "@/providers/LocaleProvider";

const NO_SECURITY: Security = { symbol: null, name: null, isin: "" };

/**
 * A holding typed in by hand — the web's custom line: what it is, a name,
 * what it cost, and how many shares or what it is worth. Found on the market
 * it has a price and a logo of its own. A holding bought every month is better made from its
 * recurring entry, which keeps it up to date on its own; this is for the
 * rest, and for an account just added that holds nothing yet.
 */
export function NewPositionSheet({
  wallet,
  onClose,
}: {
  /** The account it goes in; null keeps the sheet closed. */
  wallet: WalletId | null;
  onClose: () => void;
}) {
  const t = useT();
  const [security, setSecurity] = useState(NO_SECURITY);
  const [shareCount, setShareCount] = useState("");
  const [name, setName] = useState("");
  const [invested, setInvested] = useState(0);
  const [value, setValue] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!wallet) {
    return null;
  }

  function close() {
    setSecurity(NO_SECURITY);
    setShareCount("");
    setName("");
    setInvested(0);
    setValue(0);
    setError(null);
    onClose();
  }

  async function save() {
    if (!wallet) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await createInvestmentPosition({
      wallet,
      name,
      initialBalance: invested,
      currentValue: value > 0 ? value : null,
      security,
      shareCount,
    });
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    close();
  }

  return (
    <EntrySheet
      onClose={close}
      title={t("position.addItem")}
      closeLabel={t("position.close")}
      footer={
        <SaveButton
          label={
            pending
              ? t("position.saving")
              : name.trim() === ""
                ? t("entry.gap.name")
                : t("position.savePosition")
          }
          disabled={pending || name.trim() === ""}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-6">
        {isCryptoWallet(wallet) ? null : (
          <SecurityFields
            security={security}
            onChange={(change) => {
              const next = change(security);
              setSecurity(change);
              setName((typed) => typed || (next.name?.slice(0, 120) ?? ""));
            }}
          />
        )}

        <Field label={t("position.nameLabel")}>
          <Input
            value={name}
            onChangeText={setName}
            placeholder={t("position.namePlaceholder")}
            accessibilityLabel={t("position.nameLabel")}
            maxLength={120}
          />
        </Field>

        <View className="gap-2">
          <View className="flex-row">
            <NumberField
              label={t("position.costBasis")}
              kind="money"
              value={invested}
              onChange={setInvested}
            />
          </View>
          <Text variant="muted">{t("position.costBasisHint")}</Text>
        </View>

        {security.symbol ? (
          <Field
            label={t("position.totalShares")}
            hint={t("position.sharesHint")}
          >
            <Input
              value={shareCount}
              onChangeText={setShareCount}
              keyboardType="decimal-pad"
              placeholder="0"
              accessibilityLabel={t("position.totalShares")}
            />
          </Field>
        ) : null}

        <View className="gap-2">
          <View className="flex-row">
            <NumberField
              label={t("position.brokerValue")}
              kind="money"
              value={value}
              onChange={setValue}
            />
          </View>
          <Text variant="muted">{t("position.manualValueHint")}</Text>
        </View>

        {error ? (
          <Text accessibilityRole="alert" className="text-destructive">
            {resolveMessage(t, error)}
          </Text>
        ) : null}
      </View>
    </EntrySheet>
  );
}
