import type { Viewport } from "next";
import localFont from "next/font/local";
import { hasOwnAccount } from "@/lib/auth/get-user";
import { LandingFooter } from "@/components/marketing/LandingFooter";
import { LandingHeader } from "@/components/marketing/LandingHeader";
import { MarketingMotion } from "@/components/marketing/LandingReveal";
import { SmoothScroll } from "@/components/marketing/landing/SmoothScroll";

// The site's figures and headlines; the app sets its own in Instrument Sans.
const fraunces = localFont({
  src: [
    {
      path: "../fonts/fraunces-latin.woff2",
      weight: "400 600",
      style: "normal",
    },
    {
      path: "../fonts/fraunces-italic-latin.woff2",
      weight: "400 600",
      style: "italic",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
  // A serif: its metric-matched fallback is built on Times New Roman, as
  // next/font/google built it.
  adjustFontFallback: "Times New Roman",
});

/** The browser's own chrome, in the site's night rather than the app's. */
export const viewport: Viewport = { themeColor: "#0a0a10" };

/**
 * The marketing shell.
 *
 * `dark` is applied here rather than on <html>, which the app's theme toggle
 * owns: these pages are dark whatever the visitor has the app set to, because
 * the logo is a lit amber sphere and it only reads as one in a dark room. The
 * class also switches every `dark:` variant inside, which is what lets the
 * device frames and the mocks render their dark treatment here while the app
 * behind the login keeps whatever theme the visitor chose.
 *
 * The inherited text colour is the marketing ink rather than the app's
 * `text-foreground`. These pages are built from translucent whites, and
 * `--foreground` is an opaque `#ececf1` that belongs to the opaque app
 * surfaces; letting it default here gave every unstyled text node a value
 * outside the three the surface is allowed (The Three Greys Rule), which is
 * where the drift towards `text-white` started.
 *
 * See the marketing block in globals.css for the tokens it brings, and for
 * the `html:has()` rule that stops overscroll flashing paper behind it.
 */
export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isLoggedIn = await hasOwnAccount();

  return (
    <div
      className={`${fraunces.variable} dark marketing-shell relative flex min-h-dvh flex-col text-marketing-ink`}
    >
      {/* The room the glass sits in. A backdrop blur over a flat field is
          invisible, so every translucent panel below the hero needs something
          under it to move: a fixed bed of slow light and film grain, faint
          enough that no section reads as tinted. It is behind the content and
          above the shell's own ground colour. */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
        <div className="marketing-ambient" />
        <div className="marketing-grain absolute inset-0" />
      </div>

      {/* One motion setup for the whole site: see `LandingReveal`. */}
      <MarketingMotion>
        <SmoothScroll />
        <LandingHeader isLoggedIn={isLoggedIn} />
        <main className="flex flex-1 flex-col">{children}</main>
        <LandingFooter isLoggedIn={isLoggedIn} />
      </MarketingMotion>
    </div>
  );
}
