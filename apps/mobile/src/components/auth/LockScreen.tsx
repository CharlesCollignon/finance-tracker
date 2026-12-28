import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Orb } from "@/components/Orb";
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
        <View className="flex-1 items-center justify-center gap-3">
          <Orb size="login" />
          <Text className="font-logo text-4xl text-foreground">Pluclair</Text>
          <Text variant="muted" className="max-w-72 text-center text-base">
            {t("biometric.unlockBody")}
          </Text>
        </View>
        {message ? (
          <Text
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            className="pb-4 text-center text-destructive"
          >
            {resolveMessage(t, message)}
          </Text>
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
