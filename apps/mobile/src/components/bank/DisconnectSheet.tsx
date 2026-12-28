import { useState } from "react";
import { View } from "react-native";
import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Text } from "@/components/ui/Text";
import { disconnectBank } from "@/lib/bank-connect";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/** Disconnect, asked: keep what the bank brought in (the default) or not. */
export function DisconnectSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [deleteImported, setDeleteImported] = useState(false);
  const [pending, setPending] = useState(false);

  function close() {
    if (pending) {
      return;
    }
    setDeleteImported(false);
    onOpenChange(false);
  }

  async function confirm() {
    setPending(true);
    const result = await disconnectBank(deleteImported);
    setPending(false);
    if ("error" in result) {
      toast(result.error, "error");
      return;
    }
    setDeleteImported(false);
    onOpenChange(false);
    toast(t("bankConnect.disconnected"), "success");
  }

  const options = [
    {
      value: false,
      label: t("bankConnect.keepImported"),
      hint: t("bankConnect.keepImportedHint"),
    },
    {
      value: true,
      label: t("bankConnect.deleteImported"),
      hint: t("bankConnect.deleteImportedHint"),
    },
  ];

  return (
    <EntrySheet
      visible={open}
      title={t("bankConnect.disconnectTitle")}
      closeLabel={t("common.cancel")}
      onClose={close}
      footer={
        <Button
          label={
            pending ? t("common.working") : t("bankConnect.confirmDisconnect")
          }
          variant="danger"
          size="lg"
          disabled={pending}
          onPress={() => void confirm()}
        />
      }
    >
      <View className="gap-6">
        <Text variant="muted" className="text-base">
          {`${t("bankConnect.disconnectBody")} ${t(
            "bankConnect.disconnectApiKey",
          )}`}
        </Text>
        <View accessibilityRole="radiogroup" className="gap-2">
          {options.map((option) => (
            <ChoiceRow
              key={String(option.value)}
              label={option.label}
              hint={option.hint}
              selected={deleteImported === option.value}
              disabled={pending}
              onPress={() => setDeleteImported(option.value)}
            />
          ))}
        </View>
      </View>
    </EntrySheet>
  );
}
