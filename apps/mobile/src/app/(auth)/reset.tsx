import { Link } from "expo-router";
import { useState } from "react";
import { AccessibilityInfo, View } from "react-native";

import { AuthError, AuthFrame } from "@/components/auth/AuthFrame";
import { Field } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/providers/AuthProvider";
import { useT } from "@/providers/LocaleProvider";
import { resolveMessage } from "@finance/core/i18n/t";
import { resetRequestSchema } from "@finance/core/validations/finance";

/**
 * Asking for a way back in, on the phone.
 *
 * The same neutral confirmation as the web whether or not the address has an
 * account, so the form cannot be used to learn who is registered. The new
 * password is chosen on the web page the email opens; this screen says so.
 */
export default function ResetScreen() {
  const t = useT();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function send() {
    setMessage(null);
    const parsed = resetRequestSchema.safeParse({ email });
    if (!parsed.success) {
      const key = parsed.error.issues[0]?.message ?? "errors.invalidInput";
      setMessage(key);
      // iOS has no live-region equivalent for the error text below, so it is
      // announced explicitly; Android already speaks it via the live region.
      AccessibilityInfo.announceForAccessibility(resolveMessage(t, key));
      return;
    }
    setPending(true);
    const result = await requestPasswordReset(parsed.data.email);
    setPending(false);
    if (result.error) {
      setMessage(result.error);
      AccessibilityInfo.announceForAccessibility(
        resolveMessage(t, result.error),
      );
      return;
    }
    setSentTo(parsed.data.email);
    AccessibilityInfo.announceForAccessibility(
      `${t("auth.resetSent", { email: parsed.data.email })} ${t("auth.resetFinishOnWeb")}`,
    );
  }

  return (
    <AuthFrame title={t("auth.resetHeading")}>
      {sentTo ? (
        <View className="gap-3">
          <Text accessibilityLiveRegion="polite" className="text-center">
            {t("auth.resetSent", { email: sentTo })}
          </Text>
          <Text variant="muted" className="text-center text-base">
            {t("auth.resetFinishOnWeb")}
          </Text>
        </View>
      ) : (
        <>
          <Text variant="muted" className="text-center text-base">
            {t("auth.resetBody")}
          </Text>
          <Field label={t("auth.email")}>
            <Input
              accessibilityLabel={t("auth.emailAddress")}
              placeholder={t("mix.emailPlaceholder")}
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="send"
              onSubmitEditing={() => void send()}
              invalid={message !== null}
              value={email}
              onChangeText={setEmail}
            />
          </Field>
          <View className="gap-3">
            {message ? (
              <AuthError>{resolveMessage(t, message)}</AuthError>
            ) : null}
            <Button
              size="lg"
              label={
                pending ? t("auth.sendingResetLink") : t("auth.sendResetLink")
              }
              disabled={pending || !email}
              onPress={send}
            />
          </View>
        </>
      )}

      <Link href="/login" asChild>
        <Button
          variant="ghost"
          accessibilityRole="link"
          label={t("auth.backToSignIn")}
        />
      </Link>
    </AuthFrame>
  );
}
