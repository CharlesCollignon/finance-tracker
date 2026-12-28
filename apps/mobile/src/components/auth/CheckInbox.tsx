import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated from "react-native-reanimated";

import { AuthError, AuthFrame } from "@/components/auth/AuthFrame";
import { FADE_IN } from "@/components/motion/fade";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/providers/AuthProvider";
import { useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";
import { resolveMessage } from "@finance/core/i18n/t";

/**
 * Seconds before « Renvoyer » can be pressed: Supabase sends at most one
 * confirmation a minute to an address, so the button waits as long as the
 * server would.
 */
const RESEND_COOLDOWN_S = 60;

/**
 * What a sign-up turns into when the account waits for its address — the
 * phone's twin of the web's `CheckInbox`.
 *
 * Before, the sentence asking to open the e-mail showed in red under the
 * form, where an error goes. This replaces the form: the address the link
 * went to, where to look, a way to have it sent again, and a way back when
 * the address was mistyped. The link opens in the browser, so the screen
 * also says to come back here to sign in.
 */
export function CheckInbox({
  email,
  onChangeAddress,
}: {
  email: string;
  onChangeAddress: () => void;
}) {
  const t = useT();
  const colors = useThemeColors();
  const { resendConfirmation } = useAuth();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_S);
  const [pending, setPending] = useState(false);
  const [sends, setSends] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const tick = setTimeout(() => setCooldown((left) => left - 1), 1000);
    return () => clearTimeout(tick);
  }, [cooldown]);

  async function resend() {
    setPending(true);
    setError(null);
    const result = await resendConfirmation(email);
    setPending(false);
    if (result.error) {
      setError(result.error);
      AccessibilityInfo.announceForAccessibility(
        resolveMessage(t, result.error),
      );
      return;
    }
    setSends((count) => count + 1);
    setCooldown(RESEND_COOLDOWN_S);
    AccessibilityInfo.announceForAccessibility(t("auth.confirmationResent"));
  }

  return (
    <AuthFrame title={t("auth.checkInboxHeading")}>
      <View className="gap-3">
        <Text className="text-center">{t("auth.checkInboxBody", { email })}</Text>
        <Text className="text-center">{t("auth.checkInboxThenSignIn")}</Text>
        <Text variant="muted" className="text-center">
          {t("auth.checkInboxSpam")}
        </Text>
      </View>

      <View className="gap-3">
        {error ? (
          <AuthError>{resolveMessage(t, error)}</AuthError>
        ) : sends > 0 ? (
          <Animated.View
            key={`sent-${sends}`}
            entering={FADE_IN}
            className="flex-row items-center justify-center gap-2"
          >
            <Ionicons
              name="checkmark-circle"
              size={ICON.md}
              color={colors.success}
            />
            <Text className="shrink">{t("auth.confirmationResent")}</Text>
          </Animated.View>
        ) : null}
        <Link href="/login" asChild>
          <Button
            size="lg"
            accessibilityRole="link"
            label={`${t("auth.alreadyConfirmed")} ${t("auth.signIn")}`}
          />
        </Link>
        <Button
          size="lg"
          variant="secondary"
          label={
            pending
              ? t("auth.resendingConfirmation")
              : cooldown > 0
                ? t("auth.resendIn", { seconds: cooldown })
                : t("auth.resendConfirmation")
          }
          disabled={pending || cooldown > 0}
          onPress={() => void resend()}
        />
      </View>

      <Button
        variant="ghost"
        label={`${t("auth.wrongAddress")} ${t("auth.changeAddress")}`}
        onPress={onChangeAddress}
      />
    </AuthFrame>
  );
}
