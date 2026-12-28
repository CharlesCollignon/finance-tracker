import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { EntrySheet, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Text } from "@/components/ui/Text";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { formatLongDate } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import {
  deletePasskey,
  listPasskeys,
  registerPasskeyCeremony,
  type PasskeyItem,
} from "@/lib/passkeys";

/** The keys that open the account without a password, and a new one. */
export function PasskeysSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const [passkeys, setPasskeys] = useState<PasskeyItem[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<{
    id: string;
    label: string;
  } | null>(null);

  const refresh = useCallback(async () => {
    const result = await listPasskeys();
    setPasskeys(result.passkeys);
    if (result.error) {
      setMessage(result.error);
    }
  }, []);

  // The first read sets state in the promise's callback, so the effect itself
  // never does. `refresh` stays for after an add or a delete.
  useEffect(() => {
    let cancelled = false;
    void listPasskeys().then((result) => {
      if (cancelled) {
        return;
      }
      setPasskeys(result.passkeys);
      if (result.error) {
        setMessage(result.error);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onAdd() {
    setMessage(null);
    setPending(true);
    const result = await registerPasskeyCeremony();
    setPending(false);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    await refresh();
  }

  function onDelete(id: string, label: string) {
    setConfirming({ id, label });
  }

  async function confirmDelete() {
    if (!confirming) {
      return;
    }
    setPending(true);
    const result = await deletePasskey(confirming.id);
    setPending(false);
    setConfirming(null);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    await refresh();
  }

  return (
    <EntrySheet
      title={t("profile.passkeys")}
      closeLabel={t("common.close")}
      onClose={onClose}
      footer={
        <SaveButton
          label={pending ? t("passkeys.working") : t("passkeys.add")}
          disabled={pending}
          onPress={() => {
            void onAdd();
          }}
        />
      }
    >
      <View className="gap-2 pb-2 pt-1">
        {passkeys.length === 0 ? (
          <Text variant="muted" className="text-base">
            {t("passkeys.none")}
          </Text>
        ) : (
          passkeys.map((item) => {
            const label = item.friendly_name ?? t("passkeys.unnamed");
            return (
              <View
                key={item.id}
                className="min-h-16 flex-row flex-wrap items-center gap-3 rounded-card bg-well py-3 pl-[18px] pr-3"
              >
                <View className="min-w-0 flex-1 gap-0.5">
                  <Text className="font-semibold">{label}</Text>
                  <Text variant="muted">
                    {t("passkeys.added", {
                      date: formatLongDate(
                        item.created_at.slice(0, 10),
                        locale,
                      ),
                    })}
                  </Text>
                </View>
                <Button
                  label={t("common.remove")}
                  variant="secondary"
                  size="sm"
                  disabled={pending}
                  onPress={() => onDelete(item.id, label)}
                />
              </View>
            );
          })
        )}
        {message ? (
          <Text className="pt-2 text-destructive">
            {resolveMessage(t, message)}
          </Text>
        ) : null}
      </View>

      <ConfirmSheet
        open={confirming !== null}
        title={t("common.removePasskey")}
        message={
          confirming
            ? t("passkeys.removeBody", { name: confirming.label })
            : undefined
        }
        confirmLabel={t("common.remove")}
        pending={pending}
        onConfirm={() => {
          void confirmDelete();
        }}
        onCancel={() => setConfirming(null)}
      />
    </EntrySheet>
  );
}
