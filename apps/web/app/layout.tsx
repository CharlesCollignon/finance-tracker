import type { Metadata, Viewport } from "next";
// Each of these declares its own custom property rather than writing straight
// into --font-sans/-serif/-mono. globals.css also sets those three, on a
// selector of equal specificity and later in the sheet, so it won a cascade it
// was not meant to be in — and its hand-written stack dropped the
// "… Fallback" face next/font generates. That face is metric-matched to the
// real one, and it is what stops the hero figure jumping when the webfont
// swaps in. globals.css now composes these instead.
//
// The files are in `app/fonts`, not fetched from Google at build time.
// Google Fonts sometimes answers next/font/google with `/l/font?kit=…&…`
// URLs, which Turbopack splits at the `&`, and the build fails — it took a
// production deploy down on 2026-10-09 on code a preview had just built.
// These are the same latin files Google served, OFL licences beside them.
import localFont from "next/font/local";
import "./globals.css";
import { getLocale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/locale-context";
import { getCurrency } from "@/lib/currency";
import { CurrencyProvider } from "@/lib/use-currency";
import { LocaleSuggestion } from "@/components/layout/LocaleSuggestion";
import { getSiteUrl } from "@/lib/supabase/env";
import { readAudienceMeasurement } from "@finance/data/preferences";
import { getAuthUser } from "@/lib/auth/get-user";
import { createClient } from "@/lib/supabase/server";
import { VercelMeasurement } from "@/components/layout/VercelMeasurement";

const instrumentSans = localFont({
  src: "./fonts/instrument-sans-latin.woff2",
  variable: "--font-instrument-sans",
  weight: "400 700",
  display: "swap",
});

// The condensed cut the phone sets its figures in, subset to the characters
// an amount and its label can hold.
const figure = localFont({
  src: "./fonts/instrument-sans-condensed-600-latin.woff2",
  variable: "--font-figure",
  weight: "600",
  display: "swap",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400-latin.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-500-latin.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-mono-600-latin.woff2", weight: "600" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // What a page's relative addresses resolve against: its canonical link and
  // its Open Graph image (`lib/og`), which a crawler needs whole.
  metadataBase: new URL(getSiteUrl()),
  title: "Pluclair",
  // The landing hero's tagline verbatim. This is the sentence search results
  // and link previews show, so the two have to agree — which is the whole
  // reason it has now been corrected twice. It first advertised having no
  // bank connection, long after one was designed; then it advertised reading
  // from your bank, which no visitor can actually do: `lib/bank/client.ts`
  // answers for one owner user id and the per-user path is still a seam. It
  // now says what someone arriving today will do, and nothing else.
  description:
    "Income, bills, savings and investments — recorded by you, held privately, and reconciled against your real balance at the end of every month.",
  // iOS ignores the web manifest for these, so they have to be stated here
  // for an installed app to open without browser chrome.
  appleWebApp: {
    capable: true,
    title: "Pluclair",
    statusBarStyle: "default",
  },
};

/** The browser's own chrome, in the page's ground (`--background`). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#171210",
  colorScheme: "dark",
};

const privacyInitScript = `(function(){try{document.documentElement.dataset.privacy=localStorage.getItem("privacy-blur")==="1"?"on":"off";}catch(e){document.documentElement.dataset.privacy="off";}})();`;

/**
 * Whether Vercel Web Analytics and Speed Insights run on this page: the
 * signed-in person's « Mesure d'audience », and on for a visitor without an
 * account, who has no switch to turn. The app and marketing layouts already
 * ask who is signed in, and `getAuthUser` is cached for the request, so this
 * adds one read, for someone signed in. When it fails, nothing is measured: a page view
 * missed is nothing, one counted against someone's wish is not.
 */
async function isMeasured(): Promise<boolean> {
  const user = await getAuthUser();
  if (!user) {
    return true;
  }
  return readAudienceMeasurement(await createClient(), user.id).catch(
    () => false,
  );
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Reading a cookie makes this layout dynamic, which costs nothing here:
  // both group layouts below already call `getAuthUser()`, so every route in
  // the app was dynamic before this line existed.
  const [locale, currency, measured] = await Promise.all([
    getLocale(),
    getCurrency(),
    isMeasured(),
  ]);

  return (
    <html
      lang={locale}
      className={`dark ${instrumentSans.variable} ${figure.variable} ${plexMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: privacyInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground antialiased">
        <LocaleProvider locale={locale}>
          <CurrencyProvider currency={currency}>
            <LocaleSuggestion />
            {children}
          </CurrencyProvider>
        </LocaleProvider>
        <VercelMeasurement on={measured} />
      </body>
    </html>
  );
}
