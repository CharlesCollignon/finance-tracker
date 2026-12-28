import { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import * as WebBrowser from "expo-web-browser";

import { resolveMessage } from "@finance/core/i18n/t";

import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { NumberedStep } from "@/components/ui/NumberedStep";
import { Text } from "@/components/ui/Text";
import { useAppForeground } from "@/hooks/useAppForeground";
import { findNewBankAccounts, OPEN_BANKING_APP } from "@/lib/bank-connect";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

type Look =
  | { state: "idle" }
  | { state: "looking" }
  | { state: "nothing" }
  | { state: "failed"; message: string };

/**
 * Adding a second bank, or a third — the web's sheet. Nothing to upload: the
 * credentials file Pluclair holds reads every bank in the user's
 * open-banking.io account, so a bank is added there, in the in-app browser,
 * and only has to be found here. The sheet looks by itself once they are
 * back — when the browser closes on iOS, when the app returns to the front
 * on Android — and « Vérifier maintenant » is kept for a bank that took a
 * while. When something turns up the sheet gets out of the way: the screen
 * behind it is already asking what the new accounts are.
 */
export function AddBankSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [look, setLook] = useState<Look>({ state: "idle" });
  // Whether they went to open-banking.io from here: coming back to an app
  // they never left is not a reason to ask the bank anything.
  const left = useRef(false);
  const looking = useRef(false);

  const close = useCallback(() => {
    left.current = false;
    setLook({ state: "idle" });
    onOpenChange(false);
  }, [onOpenChange]);

  const lookNow = useCallback(async () => {
    if (looking.current) {
      return;
    }
    looking.current = true;
    setLook({ state: "looking" });
    const result = await findNewBankAccounts();
    looking.current = false;
    if ("error" in result) {
      setLook({ state: "failed", message: resolveMessage(t, result.error) });
      return;
    }
    if (result.awaiting === 0) {
      setLook({ state: "nothing" });
      return;
    }
    close();
    toast(t("bankAccounts.addFound", { count: result.awaiting }), "success");
  }, [t, toast, close]);

  useAppForeground(() => {
    if (open && left.current) {
      void lookNow();
    }
  });

  async function openSite() {
    left.current = true;
    const result = await WebBrowser.openBrowserAsync(OPEN_BANKING_APP);
    // iOS answers once the browser is closed; Android as it opens, and
    // says the app came back through the foreground instead.
    if (result.type !== WebBrowser.WebBrowserResultType.OPENED) {
      void lookNow();
    }
  }

  const steps = [
    {
      title: t("bankAccounts.addStep1Title"),
      body: t("bankAccounts.addStep1Body"),
      open: true,
    },
    {
      title: t("bankAccounts.addStep2Title"),
      body: t("bankAccounts.addStep2Body"),
      open: false,
    },
  ];

  return (
    <EntrySheet
      visible={open}
      title={t("bankAccounts.addBank")}
      closeLabel={t("common.close")}
      onClose={close}
      footer={
        <View className="gap-3" accessibilityLiveRegion="polite">
          {look.state === "nothing" ? (
            <Text variant="muted">{t("bankAccounts.addNothing")}</Text>
          ) : look.state === "failed" ? (
            <Text className="text-destructive">{look.message}</Text>
          ) : null}
          <Button
            label={
              look.state === "looking"
                ? t("bankAccounts.addLooking")
                : t("bankAccounts.addCheck")
            }
            variant="secondary"
            size="lg"
            disabled={look.state === "looking"}
            onPress={() => void lookNow()}
          />
        </View>
      }
    >
      <View className="gap-6">
        <Text variant="muted" className="text-base">
          {t("bankAccounts.addLead")}
        </Text>
        {steps.map((step, index) => (
          <NumberedStep
            key={step.title}
            number={index + 1}
            title={step.title}
            body={step.body}
          >
            {step.open ? (
              <Button
                label={t("bankConnect.openSite")}
                className="mt-3 self-start"
                onPress={() => void openSite()}
              />
            ) : null}
          </NumberedStep>
        ))}
      </View>
    </EntrySheet>
  );
}
