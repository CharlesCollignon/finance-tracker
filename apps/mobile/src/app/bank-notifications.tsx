import { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { useRouter, type Href } from "expo-router";

import { formatShortDate } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { BANK_NAMES, type BankId } from "@finance/core/statement";
import type { FileAccount } from "@finance/data/statements";

import { ScreenError } from "@/components/ScreenError";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useAppForeground } from "@/hooks/useAppForeground";
import {
  drainBankNotifications,
  installedBankApps,
  readListenerAccount,
  readListenerStats,
  writeListenerAccount,
  type ListenerAccount,
  type ListenerStats,
} from "@/lib/bank-notifications";
import { readFileAccounts } from "@/lib/statements";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  listenedPackages,
  listenerAvailable,
  listenerEnabled,
  openListenerSettings,
  setListenedPackages,
  waitingCount,
} from "../../modules/notification-listener";

/**
 * « Les notifications de votre banque » (Android, behind `listener.android`;
 * docs/plans/STATEMENTS_PLAN.md Phase 5): the access to grant on Android's
 * own page, the bank apps to read among those installed, the account their
 * lines go on, and what has been read so far. Reading happens on its own
 * each time the app comes back; the button here reads at once.
 */
export default function BankNotificationsScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const { ownerId } = useOwner();
  const userId = user?.id ?? null;

  const [enabled, setEnabled] = useState(listenerEnabled());
  const [waiting, setWaiting] = useState(waitingCount());
  const [chosen, setChosen] = useState<string[]>(listenedPackages());
  const [apps] = useState<{ bank: BankId; packageName: string }[]>(() =>
    listenerAvailable ? installedBankApps() : [],
  );
  const [accounts, setAccounts] = useState<FileAccount[] | null>(null);
  const [account, setAccount] = useState<ListenerAccount | null>(null);
  const [stats, setStats] = useState<ListenerStats>({ lastReadAt: null, broughtSoFar: 0 });
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read when the screen opens and each time the app comes back — from
  // Android's settings page, where the access is granted — as `useFlag`
  // does: a count the return bumps, an effect that loads on it.
  const [asked, setAsked] = useState(0);
  useAppForeground(() => setAsked((count) => count + 1));
  const refresh = useCallback(() => setAsked((count) => count + 1), []);

  useEffect(() => {
    let live = true;
    const settle = () => {
      if (!live) {
        return;
      }
      setEnabled(listenerEnabled());
      setWaiting(waitingCount());
    };
    if (!userId) {
      void Promise.resolve().then(settle);
      return () => {
        live = false;
      };
    }
    void Promise.all([
      readFileAccounts(userId),
      readListenerAccount(userId),
      readListenerStats(userId),
    ])
      .then(([known, stored, kept]) => {
        settle();
        if (!live) {
          return;
        }
        setAccounts(
          known.filter((one) => one.role === "spending" || one.role === "joint"),
        );
        setAccount(stored);
        setStats(kept);
        setError(null);
      })
      .catch((cause: unknown) => {
        settle();
        if (live) {
          setError(cause instanceof Error ? cause.message : String(cause));
        }
      });
    return () => {
      live = false;
    };
  }, [userId, asked]);

  async function readNow() {
    if (!userId || !ownerId) {
      return;
    }
    setReading(true);
    const result = await drainBankNotifications(userId, ownerId);
    setReading(false);
    refresh();
    const skipped =
      "skipped" in result && result.skipped > 0
        ? `. ${t("listener.skipped", { count: result.skipped })}`
        : "";
    if (result.kind === "error") {
      toast(resolveMessage(t, result.error) + skipped, "error");
      return;
    }
    if (result.kind === "read" && result.brought > 0) {
      toast(t("listener.read", { count: result.brought }) + skipped);
      return;
    }
    toast(t("listener.readNone") + skipped);
  }

  function toggleApp(packageName: string) {
    const next = chosen.includes(packageName)
      ? chosen.filter((one) => one !== packageName)
      : [...chosen, packageName];
    setChosen(next);
    setListenedPackages(next);
  }

  async function chooseAccount(one: FileAccount) {
    if (!userId) {
      return;
    }
    const choice: ListenerAccount = { kind: "existing", providerAccountId: one.providerAccountId };
    setAccount(choice);
    await writeListenerAccount(userId, choice);
  }

  const back = {
    label: t("pages.import"),
    onPress: () => (router.canGoBack() ? router.back() : router.replace("/import" as Href)),
  };

  if (Platform.OS !== "android" || !listenerAvailable) {
    return (
      <Screen title={t("listener.title")} back={back}>
        <ScreenBody>
          <EmptyState title={t("listener.notHere")} description={t("listener.notHereBody")} />
        </ScreenBody>
      </Screen>
    );
  }

  const chosenAccountId = account?.kind === "existing" ? account.providerAccountId : null;

  return (
    <Screen title={t("listener.title")} back={back}>
      <ScreenBody gap={40}>
        {error ? <ScreenError message={error} onRetry={refresh} /> : null}

        <Text variant="muted" className="text-base">
          {t("listener.intro")}
        </Text>

        {/* The access. */}
        <Section
          title={t("listener.accessTitle")}
          detail={enabled ? t("listener.accessOn") : t("listener.accessOff")}
        >
          <Button
            label={t("listener.openSettings")}
            variant={enabled ? "secondary" : "default"}
            size="lg"
            onPress={() => openListenerSettings()}
          />
        </Section>

        {/* The apps. */}
        <Section
          title={t("listener.appsTitle")}
          detail={t(apps.length === 0 ? "listener.appsNone" : "listener.appsHint")}
        >
          {apps.length > 0 ? (
            <View className="gap-2">
              {apps.map((app) => (
                <ChoiceRow
                  key={app.packageName}
                  many
                  label={BANK_NAMES[app.bank]}
                  selected={chosen.includes(app.packageName)}
                  onPress={() => toggleApp(app.packageName)}
                />
              ))}
            </View>
          ) : null}
        </Section>

        {/* The account. */}
        <Section
          title={t("listener.accountTitle")}
          detail={accounts?.length === 0 ? t("listener.accountNone") : undefined}
        >
          {accounts && accounts.length > 0 ? (
            <View accessibilityRole="radiogroup" className="gap-2">
              {accounts.map((one) => (
                <ChoiceRow
                  key={one.providerAccountId}
                  label={one.label}
                  selected={chosenAccountId === one.providerAccountId}
                  onPress={() => void chooseAccount(one)}
                />
              ))}
            </View>
          ) : null}
        </Section>

        {/* Reading. */}
        <Section
          title={t("listener.waiting", { count: waiting })}
          detail={[
            stats.lastReadAt
              ? t("listener.lastRead", { date: formatShortDate(new Date(stats.lastReadAt).toISOString().slice(0, 10), locale) })
              : null,
            stats.broughtSoFar > 0
              ? t("listener.broughtSoFar", { count: stats.broughtSoFar })
              : null,
          ]
            .filter((part): part is string => part !== null)
            .join("\n")}
        >
          <Button
            label={reading ? t("listener.reading") : t("listener.readNow")}
            size="lg"
            variant="secondary"
            disabled={reading || !enabled || account === null}
            onPress={() => void readNow()}
          />
          <Text variant="muted">{t("listener.unverified")}</Text>
        </Section>
      </ScreenBody>
    </Screen>
  );
}
