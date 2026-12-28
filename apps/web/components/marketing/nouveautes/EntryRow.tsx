"use client";

import { AnimatePresence, m } from "motion/react";
import type { ReactionTally } from "@finance/core/reactions";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import type { NouveautesCopy } from "@/components/marketing/nouveautes-copy";
import { EntryActions } from "@/components/marketing/nouveautes/EntryActions";
import {
  entryKind,
  type RiverEntry,
} from "@/components/marketing/nouveautes/river-entry";
import { FADE_HEIGHT } from "@/components/motion/fade";
import { cn } from "@/lib/utils";

export interface EntryProps {
  entry: RiverEntry;
  copy: NouveautesCopy;
  fresh: boolean;
  open: boolean;
  onToggle: () => void;
  /** What readers have said about it, and what this reader did. */
  tally: ReactionTally;
  signedIn: boolean;
}

/**
 * One entry: its title across a line, what kind it is and where at its end.
 * A press opens in place what changed and what it means.
 */
export function EntryRow({
  entry,
  copy,
  fresh,
  open,
  onToggle,
  tally,
  signedIn,
}: EntryProps) {
  return (
    <article>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className={cn(
            "flex min-h-17 w-full cursor-pointer flex-col items-start gap-x-6 gap-y-1 rounded-[26px] py-2.5 text-left transition-opacity duration-hover hover:opacity-75 wide:flex-row wide:items-center",
            marketingFocus,
          )}
        >
          <span className="flex-1 text-xl font-semibold leading-tight wide:text-2xl wide:leading-tight">
            {fresh ? (
              <span className="mr-3 inline-block size-3 rounded-full bg-primary align-middle">
                <span className="sr-only">{copy.fresh.badge}</span>
              </span>
            ) : null}
            {entry.title}
          </span>
          <span className="shrink-0 text-[1.0625rem] text-muted-foreground">
            {entryKind(entry, copy)}
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open ? (
          <m.div key="body" className="overflow-hidden" {...FADE_HEIGHT}>
            <div className="max-w-[44rem] pb-9 pt-1 text-lg leading-normal wide:text-xl wide:leading-normal">
              <p>{entry.body}</p>
              {entry.detail ? <p className="mt-4">{entry.detail}</p> : null}
              <EntryActions
                entry={entry}
                copy={copy}
                tally={tally}
                signedIn={signedIn}
                className="mt-6"
              />
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}
