import { useState } from "react";
import { Linking, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BANK_CONSENT_VERSION } from "@finance/core/bank-consent";
import { formatFullDate } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import type { BankState } from "@/hooks/useBankState";
import { confirmBankConsent, OPEN_BANKING_APP } from "@/lib/bank-connect";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * The bank screen's parts: the invitation to connect, the consent to renew,
 * a connection's trouble, and its state.
 */

/** What connecting unlocks — only what already exists for a bank-fed ledger. */
export function Invitation({
  available,
  onConnect,
}: {
  available: boolean;
  onConnect: () => void;
}) {
  const t = useT();
  const colors = useThemeColors();
  const unlocks = [
    { icon: "business-outline", text: t("bankConnect.unlockBalance") },
    { icon: "receipt-outline", text: t("bankConnect.unlockEntries") },
    { icon: "flash-outline", text: t("bankConnect.unlockArrived") },
    { icon: "checkmark-circle-outline", text: t("bankConnect.unlockClose") },
  ] as const;

  return (
    <EmptyState
      title={t("bankConnect.sheetTitle")}
      description={t("bankConnect.notConnectedBody")}
    >
      <View className="gap-4 self-stretch pb-4 pt-2">
        {unlocks.map((unlock) => (
          <View key={unlock.text} className="flex-row items-start gap-4">
            <Ionicons
              name={unlock.icon}
              size={ICON.lg}
              color={colors.foreground}
              style={{ marginTop: 1 }}
            />
            <Text className="min-w-0 flex-1">{unlock.text}</Text>
          </View>
        ))}
      </View>
      {available ? (
        <Button
          label={t("bankConnect.sheetTitle")}
          size="lg"
          className="self-stretch"
          onPress={onConnect}
        />
      ) : null}
      <Text variant="muted">
        {t(available ? "bankConnect.priceNote" : "bankConnect.unavailable")}
      </Text>
    </EmptyState>
  );
}

/**
 * Today's consent, for a connection with none on record — the web's card,
 * the same words and the same stored version.
 */
export function ConsentCard() {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function agree() {
    if (pending) {
      return;
    }
    setPending(true);
    const result = await confirmBankConsent(BANK_CONSENT_VERSION);
    setPending(false);
    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    // The consent announces itself, so this card goes on every screen
    // that drew one, not only here.
  }

  return (
    <Section
      title={t("bankConnect.consentMissingTitle")}
      detail={t("bankConnect.consentMissingBody")}
      gap={18}
    >
      <Text variant="muted" className="leading-5">
        {t("bankConnect.consentLabel")}
      </Text>
      <Button
        label={t("bankConnect.consentConfirm")}
        size="lg"
        disabled={pending}
        onPress={() => void agree()}
      />
    </Section>
  );
}

export function ProblemCard({
  status,
  onReconnect,
}: {
  status: string;
  onReconnect: () => void;
}) {
  const t = useT();
  const copy =
    status === "expired"
      ? {
          title: t("bankConnect.expiredTitle"),
          body: t("bankConnect.expiredBody"),
        }
      : status === "paused"
        ? {
            title: t("bankConnect.pausedTitle"),
            body: t("bankConnect.pausedBody"),
          }
        : {
            title: t("bankConnect.errorTitle"),
            body: t("bankConnect.errorBody"),
          };

  return (
    <View className="gap-4 rounded-card bg-warning/15 p-card">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-semibold">
          {copy.title}
        </Text>
        <Text>{copy.body}</Text>
      </View>
      {status === "paused" ? (
        <Button
          label={t("bankConnect.openSite")}
          onPress={() => void Linking.openURL(OPEN_BANKING_APP)}
        />
      ) : status === "expired" ? (
        <Button label={t("bankConnect.reconnect")} onPress={onReconnect} />
      ) : null}
    </View>
  );
}

export function StatusCard({
  bank,
  consentBank,
  ownerCredentials,
  onReplace,
}: {
  bank: BankState;
  /** The bank whose consent ends first, when the accounts say. */
  consentBank: string | null;
  ownerCredentials: boolean;
  /** Opens the upload for a new file; null where setup is not offered. */
  onReplace: (() => void) | null;
}) {
  const t = useT();
  const locale = useLocale();
  const connection = bank.connection;
  const consent = connection?.consent_valid_until ?? null;
  // The same question the push and the banner ask, so this screen never
  // says "runs until" on a morning the phone was told "renew".
  const renewSoon = bank.attention?.kind === "renew";
  const consentDate = consent
    ? formatFullDate(consent.slice(0, 10), locale)
    : null;

  return (
    <Section
      title={t("bankConnect.statusConnected")}
      detail={
        <>
          <Text variant="muted">
            {connection?.last_synced_at
              ? t("bankConnect.lastSynced", {
                  when: new Date(connection.last_synced_at).toLocaleString(
                    locale,
                    { dateStyle: "medium", timeStyle: "short" },
                  ),
                })
              : t("bankConnect.neverSynced")}
          </Text>
          {ownerCredentials ? (
            <Text variant="muted">{t("bankConnect.sourceOwner")}</Text>
          ) : null}
          {consentDate && !renewSoon ? (
            <Text variant="muted">
              {consentBank
                ? t("bankConnect.consentUntilAt", {
                    bank: consentBank,
                    date: consentDate,
                  })
                : t("bankConnect.consentUntil", { date: consentDate })}
            </Text>
          ) : null}
        </>
      }
    >
      {consentDate && renewSoon ? (
        <View className="gap-4 rounded-card bg-warning/15 p-card">
          <Text>
            {consentBank
              ? t("bankConnect.consentSoonAt", {
                  bank: consentBank,
                  date: consentDate,
                })
              : t("bankConnect.consentSoon", { date: consentDate })}
          </Text>
          {/* Renewed at open-banking.io, where the consent was given: the
              file Pluclair holds does not change. */}
          <Button
            label={t("bankConnect.renew")}
            onPress={() => void Linking.openURL(OPEN_BANKING_APP)}
          />
        </View>
      ) : null}
      {onReplace ? (
        <Button
          label={t("bankConnect.replaceFile")}
          variant="secondary"
          onPress={onReplace}
        />
      ) : null}
    </Section>
  );
}
