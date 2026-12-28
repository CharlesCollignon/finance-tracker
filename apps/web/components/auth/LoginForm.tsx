"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { Button, ButtonNub } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { FormLabel } from "@/components/ui/FormLabel";
import { Text } from "@/components/ui/Text";
import { signIn } from "@/lib/actions/finance";
import { resolveMessage } from "@finance/core/i18n/t";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { PasskeySignInButton } from "@/components/auth/PasskeySignInButton";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";
import type { FormState } from "@finance/core/action-result";

export function LoginForm() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");
  // Where the reader was sent from — « Nouveautés », to react to a change —
  // and goes back to once signed in, whichever way they sign in.
  const next = sanitizeNextPath(searchParams.get("next"), "/bearing");
  const [state, action, pending] = useActionState<FormState, FormData>(
    signIn,
    {},
  );

  useEffect(() => {
    if (state.success) {
      router.push(next);
      router.refresh();
    }
  }, [state.success, router, next]);

  return (
    <Card.Bezel
      className="w-full max-w-md md:max-w-lg"
      innerClassName="p-6 md:p-8"
    >
      <h1 className="text-center font-head text-2xl font-semibold tracking-tight md:text-3xl">
        {t("auth.welcomeBack")}
      </h1>
      <p className="mt-1 text-center text-sm text-muted-foreground">
        {t("auth.signInHeading")}
      </p>
      <div className="mt-6 flex flex-col gap-2">
        <GoogleSignInButton label={t("auth.withGoogleSignIn")} next={next} />
        <PasskeySignInButton next={next} />
      </div>
      <AuthDivider />
      <form action={action} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <FormLabel htmlFor="email">{t("auth.email")}</FormLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="text-base"
          />
        </div>
        <div className="flex flex-col gap-2">
          <FormLabel htmlFor="password">{t("auth.password")}</FormLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="text-base"
          />
          {/* Under the field it is about, which is where somebody looks the
              moment the password will not come. Email and password is a
              first-class way in here, so without this a reader who has
              forgotten theirs is locked out of their own ledger for good —
              there was no reset route anywhere in the app. */}
          <Link
            href="/reset"
            className="self-end text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {t("auth.forgotPassword")}
          </Link>
        </div>
        {state.error ? (
          <Text className="text-center text-sm text-destructive">
            {resolveMessage(t, state.error)}
          </Text>
        ) : authError === "confirm_expired" ? (
          // Not in red: the usual reason is a mail scanner that opened the
          // link first, and the address is confirmed already.
          <Text className="text-center text-sm text-muted-foreground">
            {t("auth.confirmLinkExpired")}
          </Text>
        ) : authError ? (
          <Text className="text-center text-sm text-destructive">
            {t("auth.linkExpired")}
          </Text>
        ) : null}
        <Button
          type="submit"
          variant="pill"
          size="lg"
          className="w-full justify-between px-2"
          disabled={pending}
        >
          {pending ? t("auth.signingIn") : t("auth.signIn")}
          <ButtonNub balanced>
            <ArrowRight size={ICON.md} weight="bold" />
          </ButtonNub>
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t("auth.noAccount")}{" "}
        <Link href="/signup" prefetch={false} className="font-medium underline">
          {t("auth.signUp")}
        </Link>
      </p>
    </Card.Bezel>
  );
}
