"use client";

import { Plus } from "@phosphor-icons/react";
import type { DownloadCopy } from "@/components/marketing/download-copy";
import { dayInFull } from "@/components/marketing/kit/dates";
import { Figure } from "@/components/marketing/kit/Figure";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSample } from "@/components/marketing/landing-sample";
import { useLocale } from "@/lib/locale-context";

const { amount, perDay, through } = landingSample.leftToSpend;

/** What is left, on the phone's home screen: the widget, as it is drawn. */
export function Widget({ copy }: { copy: DownloadCopy["widget"] }) {
  const euro = useWholeCurrency();
  const date = dayInFull(through, useLocale());
  return (
    <div className="site-in grid gap-10 wide:grid-cols-2 wide:items-center wide:gap-16">
      <div>
        <RiseWords text={copy.heading} className="site-big text-site-head" />
        <FadeUp delay={0.15}>
          <p className="site-lead mt-5 max-w-[36rem]">{copy.body}</p>
        </FadeUp>
      </div>
      <FadeUp delay={0.1}>
        <div
          role="img"
          aria-label={copy.label
            .replace("{left}", euro(amount))
            .replace("{date}", date)}
          className="ground-sheet rounded-[40px] px-6.5 pb-7 pt-6 wide:px-9 wide:pb-9 wide:pt-8"
        >
          <p className="text-xl font-medium text-muted-foreground">
            {copy.left}
          </p>
          <p className="site-big text-[clamp(5rem,11vw,10.5rem)] leading-none">
            <Figure value={amount} from={0} seconds={1.2} />
          </p>
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-lg font-medium leading-snug wide:text-xl">
              {copy.until
                .replace("{date}", date)
                .replace("{amount}", euro(perDay))}
            </p>
            <span className="grid size-18 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <Plus size={30} weight="bold" />
            </span>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
