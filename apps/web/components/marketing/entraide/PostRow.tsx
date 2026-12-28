"use client";

import Link from "next/link";
import { m } from "motion/react";
import { Check, ThumbsUp } from "@phosphor-icons/react";
import type { EntraideCopy } from "@finance/core/entraide-copy";
import { AuthorLine } from "@/components/marketing/entraide/AuthorLine";
import { keptTogether } from "@/components/marketing/entraide/kept-together";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { countLabel } from "@/components/marketing/nouveautes-copy";
import { FADE } from "@/components/motion/fade";
import type { EntraideCard } from "@/lib/entraide-cards";
import { cn } from "@/lib/utils";

/**
 * A question or a share in the list, the whole line its link. How many
 * answers it has stands large beside it — a « ? » while it waits for one, in
 * orange once it is solved — then its title, its first words, who and when.
 */
export function PostRow({
  card,
  copy,
}: {
  card: EntraideCard;
  copy: EntraideCopy;
}) {
  const answers =
    card.replyCount > 0
      ? countLabel(copy.list.replies, card.replyCount)
      : copy.list.noReply;
  const waiting = card.replyCount === 0 && card.kind === "question";
  return (
    <m.li {...FADE}>
      <Link
        href={card.href}
        className={cn(
          "group grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-3 rounded-[26px] py-5 wide:grid-cols-[9.5rem_minmax(0,1fr)] wide:gap-x-6 wide:py-7",
          marketingFocus,
        )}
      >
        <span
          aria-hidden
          className={cn(
            "site-big pt-[0.06em] text-[3.75rem] leading-[0.8] transition-colors duration-hover wide:text-[6.5rem]",
            card.solved
              ? "text-primary"
              : waiting
                ? "text-muted-foreground"
                : "text-foreground",
          )}
        >
          {waiting ? "?" : card.replyCount}
        </span>
        <span className="block min-w-0">
          <h3
            className={cn(
              "break-words text-xl font-semibold leading-tight decoration-2 underline-offset-[5px] group-hover:underline wide:text-[1.75rem] wide:leading-tight",
              card.gone && "text-muted-foreground",
            )}
          >
            {card.gone ? copy.list.gone : keptTogether(card.title)}
          </h3>
          {card.excerpt ? (
            <p className="mt-2 line-clamp-2 max-w-[48rem] break-words text-lg leading-normal text-muted-foreground">
              {card.excerpt}
            </p>
          ) : null}
          <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[1.0625rem] text-muted-foreground">
            <AuthorLine
              handle={card.handle}
              isPluclair={card.isPluclair}
              when={card.when}
              pluclairLabel={copy.list.pluclair}
            />
            {card.kind === "share" ? <span>{copy.kinds.share}</span> : null}
            <span>{answers}</span>
            {card.solved ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                <Check size={18} weight="bold" aria-hidden />
                {copy.list.solved}
              </span>
            ) : null}
            {card.usefulCount > 0 ? (
              <span
                className="inline-flex items-center gap-1.5 tabular-nums"
                title={copy.reactions.useful}
              >
                <ThumbsUp size={18} weight="bold" aria-hidden />
                <span className="sr-only">{copy.reactions.useful}</span>
                {card.usefulCount}
              </span>
            ) : null}
          </span>
        </span>
      </Link>
    </m.li>
  );
}
