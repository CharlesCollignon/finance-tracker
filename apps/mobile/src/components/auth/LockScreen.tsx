import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AuthError, AuthMark } from "@/components/auth/AuthFrame";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { resolveMessage } from "@finance/core/i18n/t";

/**
 * What stands in front of the app until the phone knows its owner. The mark
 * where sign-in has it, and the two ways in at the foot, under the thumb.
 */
export function LockScreen({
  prompting,
  message,
  onUnlock,
  onPassword,
}: {
  /** The system is asking for a face or a finger right now. */
  prompting: boolean;
  message: string | null;
  onUnlock: () => void;
  onPassword: () => void;
}) {
  const t = useT();
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-6 pb-6">
        <View className="flex-1 items-center justify-center gap-4">
          <AuthMark />
          <Text variant="muted" className="max-w-72 text-center text-base">
            {t("biometric.unlockBody")}
          </Text>
        </View>
        {message ? (
          <View className="pb-4">
            <AuthError>{resolveMessage(t, message)}</AuthError>
          </View>
        ) : null}
        <View className="gap-2">
          <Button
            label={
              prompting ? t("biometric.waiting") : t("biometric.unlockTitle")
            }
            size="lg"
            disabled={prompting}
            onPress={onUnlock}
          />
          <Button
            label={t("common.usePassword")}
            variant="ghost"
            size="lg"
            disabled={prompting}
            onPress={onPassword}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
