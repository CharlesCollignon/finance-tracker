import { useState } from "react";
import { View } from "react-native";

import {
  AI_MODELS,
  type AiCreditState,
  type AiModel,
} from "@finance/core/ai-models";
import { aiBrandOf } from "@finance/core/ai-brands";
import { formatCurrency } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { AiMark } from "@/components/AiMark";
import { AiSetupSteps } from "@/components/ConnectAiInvite";
import { PageRow } from "@/components/pages/parts";
import { EntrySheet, SaveButton } from "@/components/sheet/EntrySheet";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Section } from "@/components/ui/Section";
import { TileRow } from "@/components/ui/TileRow";
import { Text } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  connectAiAccount,
  getAiCredit,
  OUTCOME_MESSAGES,
} from "@/lib/ai-account";
import { chooseAiModel, disconnectAiAccount } from "@/lib/mutations";
import { getAiConnection } from "@/lib/queries";
import { useLocaleContext } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/** The rows of this section that open a sheet. */
export type AiAccountRow = "aiConnect" | "aiModel" | "aiDisconnect";

/**
 * The user's own AI account (docs/plans/AI_ACCOUNT_PLAN.md, Phase 3), as on
 * the web's Profile: not connected, one row and the consent behind it;
 * connected, the model, what the key has spent, and the way out. OpenRouter
 * opens in a browser session and hands back to the app by its link.
 */
export function AiAccountSection({
  userId,
  open,
  onOpen,
  onClose,
}: {
  userId: string;
  /** The Profile's open sheet: one at a time, across every section. */
  open: string | null;
  onOpen: (row: AiAccountRow) => void;
  onClose: () => void;
}) {
  const { locale, t } = useLocaleContext();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  const { data: model, loading } = useRefreshable(
    () => getAiConnection(userId),
    [userId],
    { reads: ["preferences"] },
  );
  const connected = model !== null;
  // Asked of OpenRouter through the server whenever the connection changes;
  // never stored, so a stale figure is never shown as current.
  const { data: credit } = useRefreshable(
    async () => (connected ? await getAiCredit() : null),
    [userId, connected],
    { reads: ["preferences"] },
  );

  async function connect() {
    setPending(true);
    const result = await connectAiAccount();
    setPending(false);
    if ("error" in result) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    if (result.outcome === "cancelled") {
      return;
    }
    toast(
      t(OUTCOME_MESSAGES[result.outcome]),
      result.outcome === "connected" ? "success" : "error",
    );
    if (result.outcome === "connected") {
      onClose();
    }
  }

  async function choose(next: AiModel) {
    if (next.id === model?.id) {
      onClose();
      return;
    }
    setPending(true);
    const result = await chooseAiModel(next.id);
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("aiAccount.modelChosen", { model: next.name }), "success");
    onClose();
  }

  async function disconnect() {
    setPending(true);
    const result = await disconnectAiAccount();
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("aiAccount.disconnected"), "success");
    onClose();
  }

  // Nothing until the connection is known: a Connect row that turns into a
  // Model row a moment later reads as the Profile changing its mind.
  if (loading && model === null) {
    return null;
  }

  const refused = credit?.state === "refused";
  const sheet = connected && open === "aiConnect" && !refused ? null : open;
  const dollars = (amount: number) => formatCurrency(amount, "USD", locale);

  return (
    <Section
      title={t("aiAccount.section")}
      detail={t(connected ? "aiAccount.footerConnected" : "aiAccount.footer")}
    >
      {connected ? (
        <View className="gap-2">
          <TileRow
            name={t("aiAccount.model")}
            value={model.name}
            leading={<ModelMark model={model} />}
            onPress={() => onOpen("aiModel")}
          />
          {/* A key OpenRouter refuses writes nothing, so that row is the way
              back in: the consent again, and a new key on the same model. */}
          {refused ? (
            <TileRow
              name={t("aiAccount.keyRefused")}
              details={[t("aiAccount.keyRefusedHint")]}
              onPress={() => onOpen("aiConnect")}
            />
          ) : (
            <CreditRow credit={credit} dollars={dollars} />
          )}
          <TileRow
            name={t("aiAccount.disconnect")}
            onPress={() => onOpen("aiDisconnect")}
          />
        </View>
      ) : (
        <TileRow
          name={t("aiAccount.connect")}
          details={[t("aiAccount.connectHint")]}
          onPress={() => onOpen("aiConnect")}
        />
      )}

      {sheet === "aiConnect" ? (
        <EntrySheet
          title={t("aiAccount.connect")}
          closeLabel={t("common.close")}
          onClose={onClose}
          footer={
            <SaveButton
              label={
                pending ? t("aiAccount.continuing") : t("aiAccount.continue")
              }
              disabled={pending}
              onPress={() => void connect()}
            />
          }
        >
          <View className="gap-6 pb-2 pt-1">
            <AiSetupSteps />
            <View className="gap-3">
              <Text>{t("aiAccount.consentWhat")}</Text>
              <Text variant="muted">{t("aiAccount.consentSent")}</Text>
              <Text variant="muted">{t("aiAccount.consentWhere")}</Text>
            </View>
          </View>
        </EntrySheet>
      ) : null}

      {connected && sheet === "aiModel" ? (
        <EntrySheet
          title={t("aiAccount.model")}
          closeLabel={t("common.close")}
          onClose={onClose}
        >
          <View accessibilityRole="radiogroup" className="gap-2 pb-2 pt-1">
            {AI_MODELS.map((option) => (
              <ChoiceRow
                key={option.id}
                label={option.name}
                mark={<ModelMark model={option} />}
                selected={option.id === model.id}
                disabled={pending}
                onPress={() => void choose(option)}
              />
            ))}
          </View>
        </EntrySheet>
      ) : null}

      <ConfirmSheet
        open={connected && sheet === "aiDisconnect"}
        title={t("aiAccount.disconnect")}
        message={t("aiAccount.disconnectBlurb")}
        confirmLabel={t("aiAccount.disconnect")}
        pending={pending}
        onConfirm={() => void disconnect()}
        onCancel={onClose}
      />
    </Section>
  );
}

/** A model's maker, as its mark in its own colour. */
function ModelMark({ model }: { model: AiModel }) {
  const brand = aiBrandOf(model.id);
  return brand ? <AiMark brand={brand} size={20} /> : null;
}

/** What the key has spent this month, and what its limit leaves. */
function CreditRow({
  credit,
  dollars,
}: {
  credit: AiCreditState | null;
  dollars: (amount: number) => string;
}) {
  const { t } = useLocaleContext();
  const read = credit?.state === "ok" ? credit.credit : null;
  return (
    <PageRow
      surface={PHONE_PALETTE.sheet}
      name={t("aiAccount.credit")}
      detail={
        read
          ? read.limit !== null && read.limitRemaining !== null
            ? t("aiAccount.creditLeft", {
                left: dollars(read.limitRemaining),
                limit: dollars(read.limit),
              })
            : t("aiAccount.creditNoLimit")
          : credit
            ? t("aiAccount.creditUnknown")
            : null
      }
      value={read ? dollars(read.usageMonthly) : credit ? "—" : "…"}
    />
  );
}
