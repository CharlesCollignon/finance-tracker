"use client";

import { useTransition } from "react";
import { LOCALES, type Locale } from "@finance/core/i18n/locale";
import { setLocalePreference } from "@/lib/actions/locale";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

/** Each language's own name for « read this in… », never translated. */
const OFFER: Record<Locale, { short: string; name: string; label: string }> = {
  en: { short: "EN", name: "English", label: "Read this site in English" },
  fr: { short: "FR", name: "Français", label: "Lire ce site en français" },
};

/**
 * The language, on the pages a visitor meets before signing in: one press to
 * the other one, written in the language it leads to, which is the only one
 * its reader is sure to know.
 *
 * It calls the action the profile's setting calls, so it is the same choice:
 * the cookie for the next request, and the stored row too once there is a
 * user to attach it to. Hence a round trip rather than a class toggle: most
 * of the words are rendered on the server, and the action brings them all
 * back in the new language at once.
 */
export function LocaleToggle({
  short = false,
  className,
}: {
  /** The two letters, for the header. */
  short?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const next = LOCALES.find((option) => option !== locale)!;
  const offer = OFFER[next];

  function choose() {
    startTransition(async () => {
      const result = await setLocalePreference(next);
      // Nothing useful to say: the cookie is written before the row, so the
      // page has changed language even when the preference did not take.
      if (result.error) {
        console.error("Failed to set language", result.error);
      }
    });
  }

  return (
    <button
      type="button"
      lang={next}
      aria-label={offer.label}
      aria-busy={pending}
      disabled={pending}
      onClick={choose}
      className={cn("cursor-pointer", pending && "opacity-60", className)}
    >
      {short ? offer.short : offer.name}
    </button>
  );
}
