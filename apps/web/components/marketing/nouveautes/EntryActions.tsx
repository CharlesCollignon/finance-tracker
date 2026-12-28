"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { Check, LinkSimple } from "@phosphor-icons/react";
import {
  CHANGELOG_REACTIONS,
  changelogTarget,
  type ReactionTally,
} from "@finance/core/reactions";
import { CTA_BASE, CTA_QUIET } from "@/components/marketing/cta-classes";
import { featureHref } from "@/components/marketing/landing-copy";
import {
  nouveautesEntryHref,
  type NouveautesCopy,
} from "@/components/marketing/nouveautes-copy";
import { Reactions } from "@/components/marketing/nouveautes/Reactions";
import type { RiverEntry } from "@/components/marketing/nouveautes/river-entry";
import { FADE } from "@/components/motion/fade";
import { cn } from "@/lib/utils";

/** How long « Lien copié » holds before the link mark comes back. */
const COPIED_MS = 1600;

/** Under an entry: what readers say of it, its page, and its own address. */
export function EntryActions({
  entry,
  copy,
  tally,
  signedIn,
  className,
}: {
  entry: RiverEntry;
  copy: NouveautesCopy;
  tally: ReactionTally;
  signedIn: boolean;
  className?: string;
}) {
  const href = nouveautesEntryHref(entry.id);
  return (
    <div className={cn("flex flex-wrap items-start gap-2", className)}>
      <Reactions
        target={changelogTarget(entry.id)}
        kinds={CHANGELOG_REACTIONS}
        initial={tally}
        copy={copy.reactions}
        signedIn={signedIn}
        loginHref={`/login?next=${encodeURIComponent(href)}`}
      />
      <CopyLink
        href={href}
        label={copy.entry.copyLink}
        copiedLabel={copy.entry.copied}
      />
      {entry.feature ? (
        <Link
          href={featureHref(entry.feature.id)}
          aria-label={`${copy.entry.featurePage} ${entry.feature.title}`}
          className={cn(CTA_BASE, CTA_QUIET, "h-12 px-5 text-base")}
        >
          {entry.feature.title}
        </Link>
      ) : null}
    </div>
  );
}

/**
 * The entry's own address, to the clipboard. The link mark turns to a tick
 * on the spot, and « Lien copié » is said to a screen reader; nothing else
 * happens, because nothing else needs to.
 */
function CopyLink({
  href,
  label,
  copiedLabel,
}: {
  href: string;
  label: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        new URL(href, window.location.origin).toString(),
      );
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      title={label}
      className={cn(CTA_BASE, CTA_QUIET, "size-12")}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span key={copied ? "copied" : "link"} className="flex" {...FADE}>
          {copied ? (
            <Check size={20} weight="bold" aria-hidden />
          ) : (
            <LinkSimple size={20} weight="bold" aria-hidden />
          )}
        </m.span>
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </button>
  );
}
