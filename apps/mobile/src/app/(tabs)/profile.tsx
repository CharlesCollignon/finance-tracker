import { useEffect, useState } from "react";
import { View } from "react-native";
import { type Href, useLocalSearchParams, useRouter } from "expo-router";

import { LOCK_GRACE_MINUTES } from "@finance/core/app-lock";
import { resolveMessage } from "@finance/core/i18n/t";
import {
  shownNotificationKinds,
  wantsNotification,
  type NotificationKind,
  type NotificationPrefs,
} from "@finance/core/notification-kinds";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { PageRow } from "@/components/pages/parts";
import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { Section } from "@/components/ui/Section";
import { TileRow } from "@/components/ui/TileRow";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { useBankState } from "@/hooks/useBankState";
import { useFlag } from "@/hooks/useFlag";
import { useRefreshable } from "@/hooks/useRefreshable";
import { disconnectBank } from "@/lib/bank-connect";
import { FEEDBACK_EMAIL } from "@/lib/env";
import { sendFeedback } from "@/lib/feedback";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { Text } from "@/components/ui/Text";
import { PasskeysSheet } from "@/components/profile/PasskeysSheet";
import { SpaceSection } from "@/components/profile/SpaceSection";
import { TypedConfirmSheet } from "@/components/profile/TypedConfirmSheet";
import {
  AiAccountSection,
  type AiAccountRow,
} from "@/components/profile/AiAccountSection";
import { useAuth } from "@/providers/AuthProvider";
import { useBiometricLock } from "@/providers/BiometricLockProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  disableReminders,
  enableReminders,
  remindersEnabled,
} from "@/lib/notifications";
import { useCurrency } from "@/providers/CurrencyProvider";
import { CURRENCY_LABELS, type CurrencyCode } from "@finance/core/constants";
import { useLocaleContext } from "@/providers/LocaleProvider";
import { LOCALE_LABELS, LOCALES } from "@finance/core/i18n/locale";
import {
  deleteAllUserData,
  setAudienceMeasurement,
  setNotificationPref,
  updateProfile,
} from "@/lib/mutations";
import {
  getNotificationSettings,
  readAudienceMeasurement,
} from "@/lib/queries";
import { supabase } from "@/lib/supabase";

const CURRENCIES = Object.keys(CURRENCY_LABELS) as CurrencyCode[];

/** Which row has opened its sheet: one at a time. */
type OpenRow =
  | "name"
  | "passkeys"
  | "notifications"
  | "wipe"
  | "close"
  | AiAccountRow
  | null;

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  // The Bank row only where it leads somewhere: setup is open to this
  // account, or a bank already syncs for it.
  const { bank } = useBankState();
  // The property's switch only for an account with the Immobilier tab.
  const tracksProperty = useFlag("property.track");
  // The AI account section, until the connection is opened to everyone.
  const connectsAi = useFlag("ai.account");
  const showBank =
    bank !== null &&
    (bank.available ||
      bank.ownerCredentials ||
      (bank.connection !== null && bank.connection.status !== "revoked"));
  const { toast } = useToast();
  const { currency, setCurrency } = useCurrency();
  const { locale, setLocale, t } = useLocaleContext();
  const biometrics = useBiometricLock();

  const [open, setOpen] = useState<OpenRow>(null);
  const [reminders, setReminders] = useState(false);
  // The account's choices, with the ones just flipped shown at once: the
  // read catches up when the write announces itself.
  const { data: notifications } = useRefreshable(
    async () => (user ? await getNotificationSettings(user.id) : null),
    [user?.id],
    { reads: ["preferences"] },
  );
  const [flipped, setFlipped] = useState<NotificationPrefs>({});
  const kindPrefs = { ...(notifications?.prefs ?? {}), ...flipped };
  // « Mesure d'audience », for the account, shown flipped at once.
  const { data: measured } = useRefreshable(
    async () => (user ? await readAudienceMeasurement(user.id) : true),
    [user?.id],
    { reads: ["preferences"] },
  );
  const [audience, setAudience] = useState<boolean | null>(null);
  const [fullName, setFullName] = useState(
    (user?.user_metadata?.full_name as string | undefined) ??
      (user?.user_metadata?.name as string | undefined) ??
      "",
  );
  const [pending, setPending] = useState(false);

  const provider =
    (user?.app_metadata?.provider as string | undefined) ?? "email";

  useEffect(() => {
    void remindersEnabled().then(setReminders);
  }, []);

  // `?ai=connect`, from an invitation to connect an AI account: its sheet
  // open as the link arrives, then the link forgotten so a return to the
  // screen does not open it again.
  const { ai } = useLocalSearchParams<{ ai?: string }>();
  const [linkSeen, setLinkSeen] = useState<string>();
  if (ai !== linkSeen) {
    setLinkSeen(ai);
    if (ai === "connect") {
      setOpen("aiConnect");
    }
  }
  useEffect(() => {
    if (ai === "connect") {
      router.setParams({ ai: undefined });
    }
  }, [ai, router]);

  async function handleRemindersChange(next: boolean) {
    if (!next) {
      await disableReminders();
      setReminders(false);
      toast(t("common.remindersOff"));
      return;
    }
    const { granted, remoteReady } = await enableReminders(locale);
    setReminders(granted);
    if (!granted) {
      toast(t("common.remindersNeedPermission"), "error");
      return;
    }
    // Said plainly rather than swallowed. Without it the switch reports
    // success and the nudges never come, which is indistinguishable from the
    // app being broken.
    toast(
      remoteReady ? t("profile.notificationsOn") : t("profile.remindersOnly"),
      remoteReady ? "success" : undefined,
    );
  }

  async function handleKindChange(kind: NotificationKind, next: boolean) {
    setFlipped((current) => ({ ...current, [kind]: next }));
    const result = await setNotificationPref(kind, next, locale);
    if (!result.success) {
      setFlipped((current) => ({ ...current, [kind]: !next }));
      toast(resolveMessage(t, result.error), "error");
    }
  }

  async function handleFeedback() {
    if (FEEDBACK_EMAIL && !(await sendFeedback(t, FEEDBACK_EMAIL))) {
      toast(t("profile.feedbackNoMail", { email: FEEDBACK_EMAIL }), "error");
    }
  }

  async function handleAudienceChange(next: boolean) {
    setAudience(next);
    const result = await setAudienceMeasurement(next, locale);
    if (!result.success) {
      setAudience(!next);
      toast(resolveMessage(t, result.error), "error");
    }
  }

  async function handleBiometricsChange(next: boolean) {
    setPending(true);
    const result = next ? await enableBiometrics() : await disableBiometrics();
    setPending(false);
    if (result) {
      toast(result, "error");
    }
  }

  async function enableBiometrics() {
    const result = await biometrics.enable();
    return result.error ?? null;
  }

  async function disableBiometrics() {
    await biometrics.disable();
    return null;
  }

  async function handleSaveProfile() {
    setPending(true);
    const result = await updateProfile(fullName);
    setPending(false);
    toast(
      result.error ?? result.message ?? t("profile.saved"),
      result.error ? "error" : "success",
    );
    if (!result.error) {
      setOpen(null);
    }
  }

  async function handleDeleteData(typed: string) {
    setPending(true);
    const result = await deleteAllUserData(typed);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setOpen(null);
    toast(result.message ?? t("profile.dataDeleted"), "success");
  }

  async function handleDeleteAccount(typed: string) {
    if (typed !== "DELETE") {
      toast(t("common.typeDeleteToConfirm"), "error");
      return;
    }

    setPending(true);
    // The bank key first, as the web's deleteAccount does: removing the
    // account deletes the stored key with it, but only the web server can
    // tell open-banking.io the key is dead. Never throws, and a failure
    // here must not stand in the way of the deletion that was asked for.
    await disconnectBank(false);
    // Mobile cannot hold the service role key. Call the Supabase Edge
    // Function when configured; otherwise delete user data and sign out.
    try {
      const { data, error } = await supabase.functions.invoke(
        "delete-account",
        { body: { confirmation: typed } },
      );
      if (error) {
        throw error;
      }
      if (data?.error) {
        // The function's own answer, which is worth showing as it is.
        toast(String(data.error), "error");
        return;
      }
      await signOut();
    } catch {
      // Supabase's own error ("Edge Function returned a non-2xx status
      // code") tells a reader nothing they can act on.
      toast(t("profile.deleteAccountUnavailable"), "error");
    } finally {
      setPending(false);
    }
  }

  const biometricsReady = biometrics.hardware && biometrics.enrolled;
  const biometricsNote = !biometrics.hardware
    ? t("profile.biometricsUnavailable")
    : !biometrics.enrolled
      ? t("profile.biometricsNeedsSetup")
      : undefined;

  const kinds = shownNotificationKinds({
    property: tracksProperty,
    // Entraide is open, here as on the web: an answer to one's question, a
    // « Résolu », a decision about one's message.
    community: true,
  });
  const wanted = kinds.filter((kind) => wantsNotification(kindPrefs, kind));
  const signedInWith =
    provider === "email"
      ? t("profile.email")
      : provider.slice(0, 1).toUpperCase() + provider.slice(1);

  return (
    <Screen
      title={t("nav.profile")}
      under={
        /* Who is signed in, before anything that can be changed about them. */
        <View className="flex-row items-center gap-4">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-foreground">
            <Text
              className="text-2xl font-semibold text-background"
              maxFontSizeMultiplier={1.2}
            >
              {(fullName || user?.email || "?").slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="text-2xl font-semibold">
              {fullName || t("profile.noName")}
            </Text>
            <Text variant="muted">{user?.email}</Text>
          </View>
        </View>
      }
    >
      <ScreenBody gap={44}>
        <Section title={t("profile.accountSection")}>
          <View className="gap-2">
            <TileRow
              name={t("profile.name")}
              value={fullName || t("profile.notSet")}
              onPress={() => setOpen("name")}
            />
            <TileRow
              name={t("profile.passkeys")}
              onPress={() => setOpen("passkeys")}
            />
            {/* The phone's way back to `/onboarding`. Its launch-time gate
                only ever pushes there once, while `onboarded === false`; once
                that flag flips there is no other route to it. Unconditional,
                not folded into the gate's guard, so it stays reachable after
                setup is done — which is the point of it. Web's account menu
                carries the same row with the same key. */}
            <TileRow
              name={t("onboarding.reopen")}
              onPress={() => router.push("/onboarding" as Href)}
            />
          </View>
          <ToggleRow
            label={t("profile.unlockWithBiometrics")}
            hint={
              biometricsNote ??
              (biometrics.enabled
                ? t("profile.biometricsGrace", { minutes: LOCK_GRACE_MINUTES })
                : undefined)
            }
            value={biometrics.enabled && biometricsReady}
            disabled={!biometrics.ready || pending || !biometricsReady}
            onChange={(next) => void handleBiometricsChange(next)}
          />
        </Section>

        <Section title={t("profile.moneySection")} gap={20}>
          <View className="gap-2">
            <TileRow
              name={t("profile.categories")}
              onPress={() => router.push("/categories" as Href)}
            />
            <TileRow
              name={t("rules.link")}
              onPress={() => router.push("/rules" as Href)}
            />
            {showBank ? (
              <TileRow
                name={t("bankConnect.profileLink")}
                onPress={() => router.push("/bank" as Href)}
              />
            ) : null}
          </View>
          {/* The two that change how a figure reads. Two answers each, so
              both are shown rather than kept behind a press. */}
          <Field label={t("profile.currency")}>
            <ChoiceChips
              label={t("profile.currency")}
              fill
              options={CURRENCIES.map((value) => ({
                value,
                label: CURRENCY_LABELS[value],
              }))}
              value={currency}
              onChange={setCurrency}
            />
            <Text variant="muted">{t("profile.moneyFooter")}</Text>
          </Field>
          <Field label={t("locale.settingLabel")}>
            <ChoiceChips
              label={t("locale.settingLabel")}
              fill
              options={[...LOCALES].reverse().map((value) => ({
                value,
                label: LOCALE_LABELS[value],
              }))}
              value={locale}
              onChange={setLocale}
            />
          </Field>
        </Section>

        {/* Right under the person's money: the money they share. */}
        <SpaceSection selfName={fullName || user?.email || ""} />

        {/* Beside the money it reads: the written reads are what an AI
            account is for. */}
        {connectsAi && user ? (
          <AiAccountSection
            userId={user.id}
            open={open}
            onOpen={setOpen}
            onClose={() => setOpen(null)}
          />
        ) : null}

        <Section title={t("profile.notificationsSection")}>
          <ToggleRow
            label={t("profile.onThisPhone")}
            value={reminders}
            onChange={(next) => void handleRemindersChange(next)}
          />
          <TileRow
            name={t("mix.notificationsSent")}
            value={t("mix.notificationsOn", {
              on: wanted.length,
              all: kinds.length,
            })}
            onPress={() => setOpen("notifications")}
          />
        </Section>

        {FEEDBACK_EMAIL ? (
          <Section title={t("profile.helpSection")}>
            <TileRow
              name={t("profile.feedback")}
              details={[t("profile.feedbackHint")]}
              onPress={() => void handleFeedback()}
            />
          </Section>
        ) : null}

        <Section title={t("profile.dataSection")}>
          <ToggleRow
            label={t("profile.audience")}
            hint={t("profile.audienceHint")}
            value={audience ?? measured ?? true}
            onChange={(next) => void handleAudienceChange(next)}
          />
          <View className="gap-1">
            <RemoveLine
              label={t("profile.deleteAllData")}
              onPress={() => setOpen("wipe")}
            />
            <RemoveLine
              label={t("profile.deleteAccount")}
              onPress={() => setOpen("close")}
            />
          </View>
        </Section>

        <Button
          label={t("common.signOut")}
          variant="secondary"
          size="lg"
          onPress={signOut}
        />
      </ScreenBody>

      {open === "name" ? (
        <EntrySheet
          title={t("profile.name")}
          closeLabel={t("common.close")}
          onClose={() => setOpen(null)}
          footer={
            <SaveButton
              label={pending ? t("profile.saving") : t("profile.save")}
              disabled={pending}
              onPress={() => void handleSaveProfile()}
            />
          }
        >
          <View className="gap-4 pb-2 pt-1">
            <Input
              value={fullName}
              onChangeText={setFullName}
              accessibilityLabel={t("profile.displayName")}
              placeholder={t("profile.namePlaceholder")}
              returnKeyType="done"
              onSubmitEditing={() => void handleSaveProfile()}
            />
            <PageRow
              surface={PHONE_PALETTE.sheet}
              name={t("profile.signedInWith")}
              detail={user?.email}
              value={signedInWith}
            />
          </View>
        </EntrySheet>
      ) : null}
      {open === "passkeys" ? (
        <PasskeysSheet onClose={() => setOpen(null)} />
      ) : null}
      {open === "notifications" ? (
        <EntrySheet
          title={t("mix.notificationsSent")}
          closeLabel={t("common.close")}
          onClose={() => setOpen(null)}
        >
          <View className="gap-3 pb-2 pt-1">
            <Text variant="muted">{t("mix.notificationsEverywhere")}</Text>
            {kinds.map((kind) => (
              <ToggleRow
                key={kind}
                label={t(`notificationKinds.${kind}.label`)}
                hint={t(`notificationKinds.${kind}.hint`)}
                value={wantsNotification(kindPrefs, kind)}
                onChange={(next) => void handleKindChange(kind, next)}
              />
            ))}
          </View>
        </EntrySheet>
      ) : null}
      {open === "wipe" ? (
        <TypedConfirmSheet
          title={t("profile.deleteAllData")}
          body={t("profile.wipeBlurb")}
          action={t("profile.deleteAllMyData")}
          pending={pending}
          onClose={() => setOpen(null)}
          onConfirm={(typed) => void handleDeleteData(typed)}
        />
      ) : null}
      {open === "close" ? (
        <TypedConfirmSheet
          title={t("profile.deleteAccount")}
          body={t("mix.closeAccountBody")}
          action={t("profile.deleteMyAccount")}
          pending={pending}
          onClose={() => setOpen(null)}
          onConfirm={(typed) => void handleDeleteAccount(typed)}
        />
      ) : null}
    </Screen>
  );
}
