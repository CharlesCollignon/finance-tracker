import { Link, type Href } from "expo-router";
import { useRef, useState } from "react";
import { View, type TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated from "react-native-reanimated";

import { AuthError, AuthFrame } from "@/components/auth/AuthFrame";
import { FADE_IN, FADE_OUT } from "@/components/motion/fade";
import { Field } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Press } from "@/components/ui/Press";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";
import { validateAuthInput, validateSignUpInput } from "@/lib/mutations";
import { useAuth } from "@/providers/AuthProvider";
import { useT } from "@/providers/LocaleProvider";
import { resolveMessage } from "@finance/core/i18n/t";

export interface AuthFormProps {
  title: string;
  submitLabel: string;
  onSubmit: (email: string, password: string) => Promise<{ error?: string }>;
  footerPrompt: string;
  footerLinkLabel: string;
  footerHref: Href;
  showPasskey?: boolean;
  /**
   * Signup rather than sign-in. Drives the password field's autofill contract:
   * a manager should offer to generate here and to fill everywhere else — and
   * asks for the password a second time.
   */
  newPassword?: boolean;
  /** What the address field starts with: the one typed before, when coming back. */
  initialEmail?: string;
  /** Where "Forgot password?" leads. Sign-in only. */
  forgotHref?: Href;
}

export function AuthForm({
  title,
  submitLabel,
  onSubmit,
  footerPrompt,
  footerLinkLabel,
  footerHref,
  showPasskey = false,
  newPassword = false,
  forgotHref,
  initialEmail = "",
}: AuthFormProps) {
  const t = useT();
  const { signInWithGoogle, signInWithPasskey } = useAuth();
  const colors = useThemeColors();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reveal, setReveal] = useState(false);
  /** Which field the message belongs to, so the error shows at the field. */
  const [badField, setBadField] = useState<
    "email" | "password" | "confirm" | null
  >(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);
  // The tick beside « Confirmez » only once the pair would be accepted.
  const matching = password.length >= 6 && confirm === password;

  async function handleSubmit() {
    setMessage(null);
    setBadField(null);
    const parsed = newPassword
      ? validateSignUpInput(email.trim(), password, confirm)
      : validateAuthInput(email.trim(), password);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setMessage(issue?.message ?? t("auth.invalidCredentials"));
      // The schema names the field it rejected; anything else is a credential
      // failure the server reports, which belongs to neither field alone.
      const field = issue?.path[0];
      setBadField(
        field === "email" || field === "password" || field === "confirm"
          ? field
          : null,
      );
      return;
    }
    setSubmitting(true);
    const { error } = await onSubmit(parsed.data.email, parsed.data.password);
    setSubmitting(false);
    if (error) {
      setMessage(error);
    }
  }

  async function handleGoogle() {
    setMessage(null);
    setBadField(null);
    setSubmitting(true);
    const { error } = await signInWithGoogle();
    setSubmitting(false);
    if (error) {
      setMessage(error);
    }
  }

  async function handlePasskey() {
    setMessage(null);
    setBadField(null);
    setSubmitting(true);
    const { error } = await signInWithPasskey();
    setSubmitting(false);
    if (error) {
      setMessage(error);
    }
  }

  return (
    <AuthFrame title={title}>
      <View className="gap-4">
        <Field label={t("auth.email")}>
          <Input
            accessibilityLabel={t("auth.emailAddress")}
            placeholder={t("mix.emailPlaceholder")}
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
            invalid={badField === "email"}
            value={email}
            onChangeText={setEmail}
          />
        </Field>

        <Field label={t("auth.password")}>
          <View>
            <Input
              ref={passwordRef}
              accessibilityLabel={t("auth.password")}
              placeholder={t("auth.passwordPlaceholder")}
              secureTextEntry={!reveal}
              autoCapitalize="none"
              autoComplete={newPassword ? "new-password" : "current-password"}
              textContentType={newPassword ? "newPassword" : "password"}
              returnKeyType={newPassword ? "next" : "go"}
              submitBehavior={newPassword ? "submit" : undefined}
              onSubmitEditing={() =>
                newPassword ? confirmRef.current?.focus() : void handleSubmit()
              }
              invalid={badField === "password"}
              value={password}
              onChangeText={setPassword}
              // Over the class's own: the eye stands at the end of the field.
              style={{ paddingRight: 56 }}
            />
            <Press
              accessibilityRole="button"
              accessibilityLabel={
                reveal ? t("auth.hidePassword") : t("auth.showPassword")
              }
              accessibilityState={{ selected: reveal }}
              onPress={() => setReveal((value) => !value)}
              className="absolute bottom-0 right-0 top-0 w-14 items-center justify-center"
            >
              <Ionicons
                name={reveal ? "eye-off-outline" : "eye-outline"}
                size={ICON.xl}
                color={colors.mutedForeground}
              />
            </Press>
          </View>
        </Field>

        {newPassword ? (
          <Field label={t("auth.confirmPassword")}>
            <View>
              <Input
                ref={confirmRef}
                accessibilityLabel={t("auth.confirmPassword")}
                placeholder={t("auth.passwordPlaceholder")}
                secureTextEntry={!reveal}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={() => void handleSubmit()}
                invalid={badField === "confirm"}
                value={confirm}
                onChangeText={setConfirm}
                style={{ paddingRight: 56 }}
              />
              {matching ? (
                <Animated.View
                  entering={FADE_IN}
                  exiting={FADE_OUT}
                  pointerEvents="none"
                  className="absolute bottom-0 right-0 top-0 w-14 items-center justify-center"
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={ICON.xl}
                    color={colors.success}
                  />
                </Animated.View>
              ) : null}
            </View>
          </Field>
        ) : null}
      </View>

      <View className="gap-3">
        {message ? <AuthError>{resolveMessage(t, message)}</AuthError> : null}
        <Button
          size="lg"
          label={submitting ? t("auth.pleaseWait") : submitLabel}
          disabled={
            submitting || !email || !password || (newPassword && !confirm)
          }
          onPress={handleSubmit}
        />
        <Button
          size="lg"
          label={t("auth.withGoogleContinue")}
          variant="secondary"
          disabled={submitting}
          onPress={handleGoogle}
        />
        {showPasskey ? (
          <Button
            size="lg"
            label={t("auth.withPasskey")}
            variant="secondary"
            disabled={submitting}
            onPress={handlePasskey}
          />
        ) : null}
      </View>

      <View className="items-center">
        {forgotHref ? (
          <Link href={forgotHref} asChild>
            <Button
              variant="ghost"
              accessibilityRole="link"
              label={t("auth.forgotPassword")}
            />
          </Link>
        ) : null}
        <Link href={footerHref} asChild>
          <Button
            variant="ghost"
            accessibilityRole="link"
            label={`${footerPrompt} ${footerLinkLabel}`}
          />
        </Link>
      </View>
    </AuthFrame>
  );
}
