"use client";

import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { FEATURE_GROUND } from "@/components/marketing/kit/grounds";
import type { EntryProps } from "@/components/marketing/nouveautes/EntryRow";
import { EntryActions } from "@/components/marketing/nouveautes/EntryActions";
import { entryKind } from "@/components/marketing/nouveautes/river-entry";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/**
 * An entry worth stopping at: a block in the colour of the page it changed,
 * its title large and all of it said, rising into the list as it is reached.
 */
export function FeaturedEntry({ entry, copy, tally, signedIn }: EntryProps) {
  return (
    <m.article
      className={`ground-${FEATURE_GROUND[entry.feature!.id]} my-3 rounded-[34px] px-6 pb-6 pt-7 wide:px-9 wide:pb-9 wide:pt-9`}
      initial={{ y: 60 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <p className="text-[1.0625rem] font-medium text-muted-foreground">
        {entryKind(entry, copy)}
      </p>
      <h3 className="site-big mt-3 text-[2.5rem] leading-[0.98] wide:text-[clamp(3rem,4.4vw,4.25rem)]">
        {entry.title}
      </h3>
      <div className="mt-5 max-w-[42rem] text-lg leading-normal wide:text-xl wide:leading-normal">
        <p>{entry.body}</p>
        {entry.detail ? <p className="mt-4">{entry.detail}</p> : null}
      </div>
      <EntryActions
        entry={entry}
        copy={copy}
        tally={tally}
        signedIn={signedIn}
        className="mt-7"
      />
    </m.article>
  );
}
