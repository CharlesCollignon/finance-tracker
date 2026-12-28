import { useState } from "react";
import { View } from "react-native";

import { AI_BRANDS } from "@finance/core/ai-brands";
import { resolveMessage } from "@finance/core/i18n/t";

import { AiMark } from "@/components/AiMark";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { connectAiAccount, OUTCOME_MESSAGES } from "@/lib/ai-account";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * The onboarding's last step, behind `ai.account`, as on the web: what the
 * written reads are, and that they are written on the reader's own AI
 * account — said before OpenRouter opens, with what is sent and where it
 * goes. OpenRouter opens in a browser session that hands back to this very
 * screen (`pluclair://onboarding`), so a refusal leaves the step here to try
 * again or to leave for later.
 */
export function AiWelcomeStep({ onDone }: { onDone: () => void }) {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function connect() {
    setPending(true);
    const result = await connectAiAccount("welcome");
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
      onDone();
    }
  }

  return (
    <View className="gap-9">
      <View className="gap-5">
        <View className="flex-row flex-wrap gap-2.5">
          {AI_BRANDS.map((brand) => (
            <View
              key={brand}
              className="h-12 w-12 items-center justify-center rounded-full bg-well"
            >
              <AiMark brand={brand} size={24} />
            </View>
          ))}
        </View>
        <Text>{t("aiAccount.welcomeHow")}</Text>
        <Text>{t("aiAccount.welcomeCost")}</Text>
        <View className="gap-2">
          <Text variant="muted">{t("aiAccount.consentSent")}</Text>
          <Text variant="muted">{t("aiAccount.consentWhere")}</Text>
        </View>
      </View>

      <View className="gap-3">
        <Button
          label={
            pending ? t("aiAccount.continuing") : t("aiAccount.welcomeConnect")
          }
          size="lg"
          disabled={pending}
          onPress={() => void connect()}
        />
        <Button
          label={t("onboarding.skipForNow")}
          variant="secondary"
          size="lg"
          disabled={pending}
          onPress={onDone}
        />
        <Text variant="muted">{t("aiAccount.welcomeLater")}</Text>
      </View>
    </View>
  );
}
