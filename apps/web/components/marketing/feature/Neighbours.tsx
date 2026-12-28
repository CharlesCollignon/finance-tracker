"use client";

import Link from "next/link";
import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import {
  FAMILIES,
  FEATURE_GROUND,
  familyOf,
  type Ground,
} from "@/components/marketing/kit/grounds";
import {
  featureHref,
  getLandingPage,
  landingCopyFor,
  type LandingPageId,
} from "@/components/marketing/landing-copy";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** Where to go next: what stands behind the same page first, then on. */
function after(id: LandingPageId): LandingPageId[] {
  const family = familyOf(id);
  const at = FAMILIES.indexOf(family);
  return [...FAMILIES.slice(at), ...FAMILIES.slice(0, at)]
    .flatMap((each) => each.pages)
    .filter((each) => each !== id)
    .slice(0, 3);
}

/** Each on its own ground, or on another where a neighbour has it already. */
function groundsOf(ids: LandingPageId[]): Ground[] {
  return ids.reduce<Ground[]>((taken, id) => {
    const own = FEATURE_GROUND[id];
    const free: Ground[] = ["wealth", "ahead", "month"];
    return [
      ...taken,
      taken.includes(own)
        ? free.find((ground) => !taken.includes(ground))!
        : own,
    ];
  }, []);
}

/** Three other pages, each a block of colour. */
export function Neighbours({ pageId }: { pageId: LandingPageId }) {
  const locale = useLocale();
  const { nav } = landingCopyFor(locale);
  const next = after(pageId);
  const grounds = groundsOf(next);
  return (
    <div className="site-in">
      <h2 className="site-name">{nav.tour}</h2>
      <m.ul
        className="mt-6 grid gap-2 wide:grid-cols-3"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.25 }}
        variants={{
          hidden: {},
          shown: { transition: { staggerChildren: 0.08 } },
        }}
      >
        {next.map((id, index) => {
          const page = getLandingPage(id, locale);
          return (
            <m.li
              key={id}
              variants={{
                hidden: { opacity: 0, y: 60 },
                shown: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.8, ease: EASE },
                },
              }}
            >
              <Link
                href={featureHref(id)}
                className={cn(
                  `ground-${grounds[index]} group flex min-h-48 flex-col justify-between gap-8 rounded-[34px] p-6.5 transition-transform duration-hover active:scale-[0.98] wide:min-h-80 wide:p-8`,
                  marketingFocus,
                )}
              >
                <span className="site-big text-[clamp(2.75rem,4.6vw,4.375rem)] transition-transform duration-panel ease-out group-hover:translate-x-2">
                  {page.title}
                </span>
                <span className="text-lg font-medium leading-snug wide:text-xl wide:leading-snug">
                  {page.body}
                </span>
              </Link>
            </m.li>
          );
        })}
      </m.ul>
    </div>
  );
}
