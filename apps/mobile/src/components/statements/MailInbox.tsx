import { useEffect, useState } from "react";
import { Share, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { formatFullDate } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { BANK_NAMES, isBankId } from "@finance/core/statement";
import type { InboxView, MailItem } from "@finance/data/statements";

import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { NumberedStep } from "@/components/ui/NumberedStep";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { dismissMailItem, readInboxView, renewInbox, startInbox, stopInbox } from "@/lib/statements";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { FADE_IN, FADE_OUT } from "@/components/motion/fade";

/** How long a forwarding code is worth showing. */
const CODE_FRESH_MS = 60 * 60 * 1000;

/** How often to look for the first e-mail, or a code, while the person sets it up. */
const LISTEN_EVERY_MS = 6000;

/** And for how long. */
const LISTEN_FOR_MS = 15 * 60 * 1000;

type Service = "gmail" | "outlook" | "other";

const STEPS = {
  gmail: ["statements.mailGmail1", "statements.mailGmail2", "statements.mailGmail3"],
  outlook: ["statements.mailOutlook1", "statements.mailOutlook2", "statements.mailOutlook3"],
  other: ["statements.mailOther1", "statements.mailOther2"],
} as const;

/**
 * What came by e-mail for an account not known yet, on the phone: each to
 * open — the account picked once — or to set aside. The web's twin is
 * `MailWaiting` in `components/finance/statements/MailInbox.tsx`.
 */
export function MailWaiting({
  items,
  onOpen,
  onDismissed,
}: {
  items: readonly MailItem[];
  onOpen: (item: MailItem) => void;
  onDismissed: (itemId: string) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (items.length === 0) {
    return null;
  }
  return (
    <Section title={t("statements.mailWaitingTitle")} gap={10}>
      {items.map((item) => {
        const bank = item.bank && isBankId(item.bank) ? BANK_NAMES[item.bank] : null;
        const lines = item.statement.blocks[0]?.lines.length ?? 0;
        return (
          <Animated.View
            key={item.id}
            entering={reduceMotion ? undefined : FADE_IN}
            exiting={reduceMotion ? undefined : FADE_OUT}
            className="gap-4 rounded-card bg-well p-card"
          >
            <View className="gap-0.5">
              <Text className="font-semibold">
                {item.kind === "alerts"
                  ? t("statements.mailAlerts", { count: lines, bank: bank ?? t("statements.mailYourBank") })
                  : bank
                    ? t("statements.statementOf", { bank })
                    : (item.fileName ?? t("statements.statement"))}
              </Text>
              <Text variant="muted">
                {t("statements.mailArrived", { day: formatFullDate(item.receivedAt.slice(0, 10), locale) })}
                {item.kind === "statement" ? `, ${t("statements.lines", { count: lines })}` : ""}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              <Button label={t("statements.mailPick")} disabled={busy !== null} onPress={() => onOpen(item)} />
              <Button
                label={t("statements.mailDismiss")}
                variant="secondary"
                disabled={busy !== null}
                onPress={() => {
                  setBusy(item.id);
                  void dismissMailItem(item.id).then((result) => {
                    setBusy(null);
                    if (result.ok) {
                      onDismissed(item.id);
                    } else {
                      toast(resolveMessage(t, result.error ?? "errors.couldNotSave"), "error");
                    }
                  });
                }}
              />
            </View>
          </Animated.View>
        );
      })}
    </Section>
  );
}

/**
 * « Vos relevés par e-mail, tout seuls », on the phone: the person's own
 * address — selectable, and shared to their mail app in a tap — how to
 * forward their bank's e-mails there, Gmail's confirmation code the moment
 * it arrives, what has come, and the address changed or stopped. The web's
 * twin is `MailInbox` in `components/finance/statements/MailInbox.tsx`.
 */
export function MailInbox({ view: initial, onView }: { view: InboxView; onView?: (view: InboxView) => void }) {
  const t = useT();
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const { toast } = useToast();
  const [view, setView] = useState(initial);
  const [open, setOpen] = useState(false);
  const [service, setService] = useState<Service>("gmail");
  const [renewing, setRenewing] = useState(false);
  const [pending, setPending] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const inbox = view.inbox;
  const listening = Boolean(inbox?.enabled && inbox.mailsRead === 0);

  useEffect(() => {
    if (!listening) {
      return;
    }
    const started = Date.now();
    const timer = setInterval(() => {
      if (Date.now() - started > LISTEN_FOR_MS) {
        clearInterval(timer);
        return;
      }
      void readInboxView().then((next) => {
        if (next) {
          setView(next);
          onView?.(next);
        }
      });
    }, LISTEN_EVERY_MS);
    return () => clearInterval(timer);
  }, [listening, onView]);

  if (!view.available) {
    return null;
  }

  async function act(run: () => Promise<{ ok: boolean; error?: string }>) {
    setPending(true);
    const result = await run();
    if (!result.ok) {
      setPending(false);
      toast(resolveMessage(t, result.error ?? "errors.couldNotSave"), "error");
      return;
    }
    const next = await readInboxView();
    setPending(false);
    if (next) {
      setView(next);
      onView?.(next);
    }
  }

  const codeFresh =
    inbox?.forwardCode && inbox.forwardCodeAt && openedAt - new Date(inbox.forwardCodeAt).getTime() < CODE_FRESH_MS;

  const state = !inbox
    ? t("mix.mailHint")
    : !inbox.enabled
      ? t("statements.mailStopped")
      : inbox.lastMailAt
        ? t("statements.mailLast", { day: formatFullDate(inbox.lastMailAt.slice(0, 10), locale) })
        : t("statements.mailListening");

  return (
    <>
      <TileRow
        name={t("statements.mailTitle")}
        details={[state]}
        onPress={() => setOpen(true)}
      />
      {open ? (
        <EntrySheet
          title={t("statements.mailTitle")}
          closeLabel={t("common.close")}
          onClose={() => {
            setOpen(false);
            setRenewing(false);
          }}
          footer={
            inbox?.enabled ? undefined : (
              <SaveButton
                label={
                  pending
                    ? t("statements.mailStarting")
                    : t(inbox ? "statements.mailRestart" : "statements.mailStart")
                }
                disabled={pending}
                onPress={() => void act(startInbox)}
              />
            )
          }
        >
          <View className="gap-9 pb-2 pt-1">
            <Text variant="muted" className="text-base">
              {t(inbox && !inbox.enabled ? "statements.mailStopped" : "statements.mailBody")}
            </Text>
            {inbox?.enabled ? (
              <>
                <Field label={t("statements.mailAddress")}>
                  <View className="min-h-14 justify-center rounded-control bg-well px-4 py-3">
                    <Text selectable>{view.address}</Text>
                  </View>
                  <Button
                    label={t("statements.mailShare")}
                    icon="share-outline"
                    variant="secondary"
                    onPress={() => {
                      void Share.share({ message: view.address ?? "" });
                    }}
                  />
                </Field>

                {codeFresh ? (
                  <Animated.View
                    entering={reduceMotion ? undefined : FADE_IN}
                    accessibilityLiveRegion="polite"
                    className="gap-3 rounded-card bg-well p-card"
                  >
                    <Text className="font-semibold">{t("statements.mailCodeTitle")}</Text>
                    <Text selectable className="text-2xl font-semibold tracking-widest">
                      {inbox.forwardCode}
                    </Text>
                    <Text variant="muted">{t("statements.mailCodeBody")}</Text>
                    {inbox.forwardLink ? (
                      <Button
                        label={t("statements.mailCodeConfirm")}
                        icon="open-outline"
                        onPress={() => void WebBrowser.openBrowserAsync(inbox.forwardLink!)}
                      />
                    ) : null}
                  </Animated.View>
                ) : null}

                <Section title={t("statements.mailHow")} gap={18}>
                  <ChoiceChips
                    label={t("statements.mailHow")}
                    fill
                    options={[
                      { value: "gmail" as const, label: "Gmail" },
                      { value: "outlook" as const, label: "Outlook" },
                      { value: "other" as const, label: t("statements.mailOther") },
                    ]}
                    value={service}
                    onChange={setService}
                  />
                  <Animated.View key={service} entering={reduceMotion ? undefined : FADE_IN} className="gap-5">
                    {STEPS[service].map((step, index) => (
                      <NumberedStep key={step} number={index + 1} body={t(step)} />
                    ))}
                  </Animated.View>
                  <Text variant="muted">{t("statements.mailAlertsTip")}</Text>
                </Section>

                <Text accessibilityLiveRegion="polite">
                  {[
                    state,
                    inbox.linesBrought > 0 ? t("statements.mailLines", { count: inbox.linesBrought }) : null,
                    inbox.mailsIgnored > 0 ? t("statements.mailIgnored", { count: inbox.mailsIgnored }) : null,
                  ]
                    .filter(Boolean)
                    .join("\n")}
                </Text>

                <View className="gap-2">
                  <Button
                    label={renewing ? t("statements.mailRenewSure") : t("statements.mailRenew")}
                    variant="secondary"
                    disabled={pending}
                    onPress={() => {
                      if (!renewing) {
                        setRenewing(true);
                        return;
                      }
                      setRenewing(false);
                      void act(renewInbox);
                    }}
                  />
                  <Button
                    label={t("statements.mailStop")}
                    variant="secondary"
                    disabled={pending}
                    onPress={() => void act(stopInbox)}
                  />
                </View>
              </>
            ) : null}
          </View>
        </EntrySheet>
      ) : null}
    </>
  );
}
