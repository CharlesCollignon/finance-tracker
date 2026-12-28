"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import {
  CTA_BASE as base,
  CTA_QUIET as quiet,
  CTA_SIZES as sizes,
  CTA_SOLID as solid,
} from "@/components/marketing/cta-classes";
import { useLocale } from "@/lib/locale-context";

/**
 * What a band asks for: « Commencer », and the demo beside it where there is
 * one, or « Se connecter » where there is not.
 *
 * A logged-in visitor gets one button into the app instead: offering
 * « Commencer » to someone with an account already is the small tell that a
 * page was never wired to the product behind it.
 */
export function LandingCtas({
  isLoggedIn,
  demo = false,
  className,
  children,
}: {
  isLoggedIn: boolean;
  /** A demo account is configured: « Essayer la démo ». */
  demo?: boolean;
  className?: string;
  /** Another way on, after the two. */
  children?: React.ReactNode;
}) {
  const { cta } = landingCopyFor(useLocale());
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {isLoggedIn ? (
        <Link href="/bearing" className={cn(base, sizes.lg, solid)}>
          {cta.goToDashboard}
        </Link>
      ) : (
        <>
          {/* Never prefetched: `/signup` ends the demo's session, and `/demo`
              opens one. */}
          <Link
            href="/signup"
            prefetch={false}
            className={cn(base, sizes.lg, solid)}
          >
            {cta.getStarted}
          </Link>
          {demo ? (
            <Link
              href="/demo"
              prefetch={false}
              className={cn(base, sizes.lg, quiet)}
            >
              {cta.tryDemo}
            </Link>
          ) : (
            <Link
              href="/login"
              prefetch={false}
              className={cn(base, sizes.lg, quiet)}
            >
              {cta.signIn}
            </Link>
          )}
        </>
      )}
      {children}
    </div>
  );
}
