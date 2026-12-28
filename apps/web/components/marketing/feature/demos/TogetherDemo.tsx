"use client";

import { useState } from "react";
import { m } from "motion/react";
import { Slider } from "@/components/marketing/feature/parts";
import { Figure } from "@/components/marketing/kit/Figure";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSample } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { useT } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

type Copy = LocalisedLandingCopy["demos"]["together"];

const { spent, members } = landingSample.together;
const SPRING = { type: "spring", stiffness: 210, damping: 24 } as const;

/**
 * The split of what two people spend together: two circles, one against the
 * other, that swell and shrink with each one's part.
 */
export function TogetherDemo({ copy }: { copy: Copy }) {
  const t = useT();
  const euro = useWholeCurrency();
  const [share, setShare] = useState(50);
  const parts = [
    {
      who: members[0]!,
      share,
      label: t("space.shareYou", { part: `${share} %` }),
      ink: "bg-primary text-primary-foreground",
    },
    {
      who: members[1]!,
      share: 100 - share,
      label: t("space.sharePartner", {
        name: `${members[1]}.`,
        part: `${100 - share} %`,
      }),
      ink: "bg-[#ffcfa6] text-[#1c120b]",
    },
  ];

  return (
    <div className="site-in mt-10 grid gap-7 wide:mt-12 wide:grid-cols-2 wide:items-center wide:gap-16">
      <div>
        <p className="site-name">{copy.spent}</p>
        <p className="site-big -ml-[0.02em] text-[clamp(4.75rem,11.6vw,11rem)]">
          {euro(spent)}
        </p>
        <ul className="mt-4">
          {parts.map((part) => (
            <li
              key={part.who}
              className="flex min-h-14 items-center gap-3.5 text-xl font-medium"
            >
              <i
                aria-hidden
                className={cn("size-3.5 rounded-[5px]", part.ink)}
              />
              <span className="flex-1">{part.label}</span>
              <Figure
                value={(spent * part.share) / 100}
                seconds={0.35}
                className="font-semibold"
              />
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <Slider
            quiet
            label={t("space.shareRow")}
            value={share}
            min={20}
            max={80}
            onChange={setShare}
            said={`${share} / ${100 - share}`}
          />
        </div>
      </div>
      <div
        aria-hidden
        className="flex aspect-2/1 w-full items-center justify-center max-wide:order-first"
      >
        {parts.map((part) => (
          <m.div
            key={part.who}
            className={cn(
              "site-big flex aspect-square items-center justify-center rounded-full text-[clamp(2.5rem,5vw,5rem)]",
              part.ink,
            )}
            initial={false}
            animate={{ width: `${part.share}%` }}
            transition={SPRING}
          >
            {part.who}
          </m.div>
        ))}
      </div>
    </div>
  );
}
