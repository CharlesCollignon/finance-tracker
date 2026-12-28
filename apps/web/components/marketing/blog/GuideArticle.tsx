import Link from "next/link";
import { ENTRAIDE_HREF } from "@finance/core/entraide";
import { formatFullDate } from "@finance/core/constants";
import { getLocale } from "@/lib/locale";
import { feedbackEmail } from "@/lib/feedback-email";
import { BLOG_HREF, GUIDE_SLUGS, type GuideSlug } from "@/lib/guide-list";
import { loadGuide } from "@/lib/guides";
import { blogCopyFor } from "@/components/marketing/blog-copy";
import { GuideBand } from "@/components/marketing/blog/GuideBand";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { Band } from "@/components/marketing/kit/Band";
import { ReadingToc } from "@/components/marketing/kit/ReadingToc";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { entraideRulesVisible } from "@/components/marketing/legal-status";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

const BODY_ID = "guide-body";

/**
 * One guide, read: what it says, large, then the text at a reading measure
 * with its contents held beside it (`ReadingToc`), all on the pale ground. It
 * ends on what it is not — advice — on the next guide, and on where to ask.
 */
export async function GuideArticle({ slug }: { slug: GuideSlug }) {
  const locale = await getLocale();
  const copy = blogCopyFor(locale);
  const { Content, meta } = await loadGuide(slug);
  const nextSlug =
    GUIDE_SLUGS[(GUIDE_SLUGS.indexOf(slug) + 1) % GUIDE_SLUGS.length]!;
  const next = (await loadGuide(nextSlug)).meta;
  const email = feedbackEmail();

  return (
    <>
      <Band ground="wealth" first>
        <article className="site-in pt-8">
          <Link
            href={BLOG_HREF}
            className={cn(
              "inline-flex min-h-11 items-center rounded-lg text-xl font-semibold underline-offset-[5px] hover:underline",
              marketingFocus,
            )}
          >
            {copy.meta.title}
          </Link>
          <RiseWords
            as="h1"
            trigger="mount"
            text={meta.heading}
            className="site-big -ml-[0.02em] mt-2 max-w-[85rem] text-[clamp(3.5rem,11.6vw,11.5rem)] leading-[0.92]"
          />
          <div className="mt-10 grid gap-x-16 gap-y-10 wide:mt-16 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start">
            <ReadingToc label={copy.toc} bodyId={BODY_ID}>
              {copy.minutes.replace("{minutes}", String(meta.minutes))},{" "}
              {copy.updated.replace(
                "{date}",
                formatFullDate(meta.updated, locale),
              )}
              {locale === "en" ? ` ${copy.frenchOnly}` : null}
            </ReadingToc>
            <FadeUp trigger="mount" delay={0.4} className="min-w-0">
              <div id={BODY_ID} lang="fr" className="max-w-[46.25rem]">
                <p className="site-lead">{meta.description}</p>
                <Content />
              </div>
              <p className="mt-14 max-w-[46.25rem] text-lg text-muted-foreground">
                {copy.disclaimer}
              </p>
            </FadeUp>
          </div>
        </article>
      </Band>

      <GuideBand
        slug={nextSlug}
        meta={next}
        copy={copy}
        // The page is on the pale one already.
        ground={next.ground === "wealth" ? "ahead" : next.ground}
        kicker={copy.next}
      />

      <Band ground="sheet" last>
        <div className="site-in grid gap-6 wide:grid-cols-2 wide:items-end wide:gap-16">
          <RiseWords
            text={copy.question.heading}
            className="site-big text-site-head"
          />
          <FadeUp delay={0.1}>
            <p className="site-lead max-w-[36rem]">{copy.question.unclear}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {entraideRulesVisible() ? (
                <Link
                  href={`${ENTRAIDE_HREF}?guide=${slug}`}
                  className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID)}
                >
                  {copy.question.ask}
                </Link>
              ) : null}
              {email ? (
                <a
                  href={`mailto:${email}?subject=${encodeURIComponent(meta.title)}`}
                  className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}
                >
                  {copy.question.write}
                </a>
              ) : null}
            </div>
          </FadeUp>
        </div>
      </Band>
    </>
  );
}
