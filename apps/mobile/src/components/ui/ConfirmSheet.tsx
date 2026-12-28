import { Modal, Pressable, View } from "react-native";

import { SHEET_VEIL } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { resolveMessage } from "@finance/core/i18n/t";

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Styles the confirm action as destructive. */
  destructive?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Styled confirmation, replacing the stock platform dialog for destructive
 * actions so the app's own surfaces stay consistent.
 */
export function ConfirmSheet({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive = true,
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmSheetProps) {
  const t = useT();
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: SHEET_VEIL }}
      >
        <Pressable
          accessibilityLabel={t("common.cancel")}
          className="absolute inset-0"
          onPress={onCancel}
        />
        <View className="w-full max-w-sm gap-6 rounded-sheet bg-card p-6">
          <View className="gap-2">
            <Text accessibilityRole="header" className="text-xl font-semibold">
              {title}
            </Text>
            {message ? (
              <Text variant="muted" className="text-base">
                {resolveMessage(t, message)}
              </Text>
            ) : null}
          </View>
          <View className="gap-1">
            <Button
              label={
                pending
                  ? t("common.working")
                  : (confirmLabel ?? t("common.delete"))
              }
              variant={destructive ? "danger" : "default"}
              size="lg"
              disabled={pending}
              onPress={onConfirm}
            />
            <Button
              label={cancelLabel ?? t("common.cancel")}
              variant="ghost"
              disabled={pending}
              onPress={onCancel}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
