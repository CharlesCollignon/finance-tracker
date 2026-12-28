import Link from "next/link";
import type { BlogCopy } from "@/components/marketing/blog-copy";
import { Band } from "@/components/marketing/kit/Band";
import type { Ground } from "@/components/marketing/kit/grounds";
import { FadeUp, RiseLines } from "@/components/marketing/kit/reveal";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { guideHref, type GuideMeta, type GuideSlug } from "@/lib/guide-list";
import { cn } from "@/lib/utils";

/**
 * A guide to open: the figure it is about, as large as the band allows, and
 * what it says. All of the band is the link.
 */
export function GuideBand({
  slug,
  meta,
  copy,
  ground,
  kicker,
}: {
  slug: GuideSlug;
  meta: GuideMeta;
  copy: BlogCopy;
  ground: Ground;
  /** In place of the rubrique: « Guide suivant ». */
  kicker?: string;
}) {
  return (
    <Band ground={ground} className="group">
      <Link
        href={guideHref(slug)}
        className={cn(
          "site-in grid items-end gap-x-16 gap-y-6 after:absolute after:inset-0 after:content-[''] wide:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
          marketingFocus,
        )}
      >
        <span aria-hidden>
          <RiseLines
            as="p"
            trigger="view"
            lines={[meta.figure]}
            className="site-big -ml-[0.02em] whitespace-nowrap text-[clamp(8rem,25vw,26rem)] leading-[0.86] transition-transform duration-500 ease-out group-hover:translate-x-3 motion-reduce:group-hover:translate-x-0"
          />
        </span>
        <FadeUp className="pb-3">
          <p className="text-lg font-medium">
            {kicker ?? copy.rubriques[meta.rubrique]},{" "}
            {copy.minutes.replace("{minutes}", String(meta.minutes))}
          </p>
          <h2
            lang="fr"
            className="site-big mt-3 text-[clamp(2.5rem,4.6vw,4.375rem)] leading-none underline-offset-[0.12em] group-hover:underline group-hover:decoration-[0.05em]"
          >
            {meta.heading}
          </h2>
        </FadeUp>
      </Link>
    </Band>
  );
}
