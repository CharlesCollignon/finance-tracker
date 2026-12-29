import { useEffect, useState } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import Ionicons from "@expo/vector-icons/Ionicons";

import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Text } from "@/components/ui/Text";
import {
  connectBankFromFile,
  OPEN_BANKING_APP,
  OPEN_BANKING_DEVELOPERS,
  readBankWizardStep,
  saveBankWizardStep,
} from "@/lib/bank-connect";
import { cn } from "@/lib/cn";
import { BANK_CONSENT_VERSION } from "@finance/core/bank-consent";
import {
  BANK_WIZARD_STEPS,
  bankWizardStepFor,
  type BankWizardStep,
} from "@finance/core/bank-wizard";
import { resolveMessage } from "@finance/core/i18n/t";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

interface ConnectBankSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * What a connection leads to, when not the Bank screen. Setup passes its
   * own: the navigator sends an unfinished setup straight back to itself,
   * so leaving for the Bank screen from there would bounce.
   */
  onConnected?: () => void;
}

/**
 * Setting up a bank, from nothing to syncing — the web's wizard, step for
 * step.
 *
 * The user brings their own open-banking.io account: sign up and pay there,
 * connect the bank there, download the credentials file, then choose it
 * here. One step at a time, each with « C'est fait »; the price is
 * open-banking.io's and paid to them, and is said on the first. The site
 * opens in the in-app browser, and the file is picked from wherever it was
 * downloaded. The step reached is remembered for the account, so a setup
 * begun on the computer carries on here.
 *
 * "Choose the file" sends it to the server, which checks it against
 * open-banking.io before keeping it. A connection lands on the Bank screen,
 * where the history comes in; a refusal is said on the step where it is put
 * right (`bankWizardStepFor`), and trying again is one press.
 */
export function ConnectBankSheet({
  open,
  onOpenChange,
  onConnected,
}: ConnectBankSheetProps) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [consented, setConsented] = useState(false);
  const [step, setStep] = useState<BankWizardStep>(1);
  const locale = useLocale();
  const { user } = useAuth();

  // Where this account stopped, on whichever device, each time it opens.
  useEffect(() => {
    if (!open || !user) {
      return;
    }
    let current = true;
    void readBankWizardStep(user.id).then((reached) => {
      if (current) {
        setStep(reached);
      }
    });
    return () => {
      current = false;
    };
  }, [open, user]);

  function goTo(next: BankWizardStep) {
    setProblem(null);
    setStep(next);
    if (user) {
      void saveBankWizardStep(user.id, next, locale);
    }
  }

  async function choose() {
    if (pending) {
      return;
    }
    if (!consented) {
      setProblem(t("bankConnect.consentRequired"));
      return;
    }
    setProblem(null);
    setPending(true);
    const result = await connectBankFromFile(BANK_CONSENT_VERSION);
    setPending(false);

    if ("canceled" in result) {
      return;
    }
    if ("error" in result) {
      setStep(bankWizardStepFor(result.error));
      setProblem(resolveMessage(t, result.error));
      return;
    }
    if (result.outcome === "connected" && result.accounts === 0) {
      // The file works; the bank is what is missing. Back to connecting it,
      // from where « C'est fait » leads on to the file again.
      setStep(2);
      setProblem(t("bankConnect.noAccountsYet"));
      return;
    }
    onOpenChange(false);
    toast(
      result.outcome === "paused"
        ? t("bankConnect.connectedPaused")
        : t("bankConnect.connected"),
      result.outcome === "connected" ? "success" : "default",
    );
    if (onConnected) {
      onConnected();
      return;
    }
    router.navigate("/bank" as Href);
  }

  const steps: Record<
    BankWizardStep,
    { title: string; body: string; href?: string }
  > = {
    1: {
      title: t("bankConnect.step1Title"),
      body: t("bankConnect.step1Body"),
      href: OPEN_BANKING_APP,
    },
    2: { title: t("bankConnect.step2Title"), body: t("bankConnect.step2Body") },
    3: {
      title: t("bankConnect.step3Title"),
      body: t("bankConnect.step3Body"),
      href: OPEN_BANKING_DEVELOPERS,
    },
    4: { title: t("bankConnect.step4Title"), body: t("bankConnect.step4Body") },
  };
  const shown = steps[step];

  return (
    <EntrySheet
      visible={open}
      title={t("bankConnect.sheetTitle")}
      closeLabel={t("common.close")}
      onClose={() => onOpenChange(false)}
      onBack={
        step > 1 ? () => goTo((step - 1) as BankWizardStep) : undefined
      }
      backLabel={t("bankConnect.previous")}
      scrollKey={String(step)}
      header={
        <View className="gap-2.5">
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="flex-row gap-1.5"
          >
            {[1, 2, 3, 4].map((dot) => (
              <View
                key={dot}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  dot <= step ? "bg-primary" : "bg-secondary",
                )}
              />
            ))}
          </View>
          <Text variant="muted">
            {t("bankConnect.stepOf", { step, total: BANK_WIZARD_STEPS })}
          </Text>
        </View>
      }
      footer={
        <View className="gap-3">
          {problem ? (
            <Text
              accessibilityRole="alert"
              className="rounded-control bg-destructive/10 px-4 py-3"
            >
              {problem}
            </Text>
          ) : null}
          {step === 4 ? (
            <Button
              label={
                pending ? t("bankConnect.checking") : t("bankConnect.chooseFile")
              }
              size="lg"
              disabled={pending || !consented}
              onPress={() => void choose()}
            />
          ) : (
            <Button
              label={t("bankConnect.done")}
              size="lg"
              onPress={() => goTo((step + 1) as BankWizardStep)}
            />
          )}
        </View>
      }
    >
      <View className="gap-6">
        <View accessibilityLiveRegion="polite" className="gap-2">
          <Text accessibilityRole="header" className="text-xl font-semibold">
            {shown.title}
          </Text>
          <Text variant="muted" className="text-base">
            {step === 1
              ? `${t("bankConnect.sheetLead")} ${shown.body}`
              : shown.body}
          </Text>
          {shown.href ? (
            <Button
              label={t("bankConnect.openSite")}
              variant="secondary"
              className="mt-2 self-start"
              onPress={() => void WebBrowser.openBrowserAsync(shown.href!)}
            />
          ) : null}
        </View>

        {step === 3 ? <RightFile /> : null}

        {step === 4 ? (
          <>
            <View className="gap-3">
              {[
                t("bankConnect.factReadOnly"),
                t("bankConnect.factKey"),
                t("bankConnect.factConsent"),
                t("bankConnect.factHistory"),
                t("bankConnect.notRegulated"),
              ].map((fact) => (
                <Text key={fact} variant="muted">
                  {fact}
                </Text>
              ))}
            </View>
            {/* Last before the file goes: who the data comes from, what is
                done with it, how it is withdrawn. Its version is stored. */}
            <ChoiceRow
              many
              label={t("bankConnect.consentLabel")}
              selected={consented}
              onPress={() => {
                setConsented((value) => !value);
                setProblem(null);
              }}
            />
          </>
        ) : null}
      </View>
    </EntrySheet>
  );
}

/**
 * The trap of the third step, drawn, as on the web: the file to take comes
 * from the API key's window, and the « Clé de chiffrement » card gives one
 * with the same name and no key.
 */
function RightFile() {
  const t = useT();
  return (
    <View className="gap-3">
      <Text variant="muted" className="font-medium">
        {t("bankConnect.trapTitle")}
      </Text>
      <OneFile
        right
        about={t("bankConnect.trapRight")}
        note={t("bankConnect.trapRightNote")}
      />
      <OneFile
        about={t("bankConnect.trapWrong")}
        note={t("bankConnect.trapWrongNote")}
      />
    </View>
  );
}

function OneFile({
  right = false,
  about,
  note,
}: {
  right?: boolean;
  about: string;
  note: string;
}) {
  const t = useT();
  const colors = useThemeColors();
  return (
    <View
      className={cn(
        "gap-3 rounded-control p-4",
        right ? "bg-success/10" : "bg-destructive/10",
      )}
    >
      <Text variant="muted">{about}</Text>
      <Text className="rounded-control bg-background px-3 py-2.5 font-mono text-sm">
        {t("bankConnect.trapFile")}
      </Text>
      <View className="flex-row items-center gap-2">
        <Ionicons
          name={right ? "checkmark-circle" : "close-circle"}
          size={ICON.md}
          color={right ? colors.success : colors.destructive}
        />
        <Text
          className={cn(
            "shrink text-sm font-medium",
            right ? "text-success" : "text-destructive",
          )}
        >
          {note}
        </Text>
      </View>
    </View>
  );
}
