import Link from "next/link";
import { ENTRAIDE_HREF } from "@finance/core/entraide";
import { feedbackEmail } from "@/lib/feedback-email";
import { allGuides } from "@/lib/guides";
import { getLocale } from "@/lib/locale";
import { blogCopyFor } from "@/components/marketing/blog-copy";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { GuideBand } from "@/components/marketing/blog/GuideBand";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { Title } from "@/components/marketing/kit/Title";
import { entraideRulesVisible } from "@/components/marketing/legal-status";
import { cn } from "@/lib/utils";

/**
 * « Le blog »: its name, then a band a guide, each under the figure it is
 * about, and the door to Entraide (open once its rules are signed,
 * `ENTRAIDE_RULES_DRAFT`).
 */
export async function BlogIndex() {
  const copy = blogCopyFor(await getLocale());
  const guides = await allGuides();
  const email = feedbackEmail();

  return (
    <>
      <Band ground="ahead" first>
        <div className="site-in pt-10">
          <Title>{copy.meta.title}</Title>
          <FadeUp trigger="mount" delay={0.4}>
            <p className="site-lead mt-8 max-w-[40rem] wide:mt-11">
              {copy.intro}
            </p>
          </FadeUp>
        </div>
      </Band>

      {guides.map(({ slug, meta }) => (
        <GuideBand
          key={slug}
          slug={slug}
          meta={meta}
          copy={copy}
          ground={meta.ground}
        />
      ))}

      <Band ground="sheet" last>
        <div className="site-in grid gap-7 wide:grid-cols-2 wide:items-end wide:gap-16">
          <RiseWords
            text={copy.question.heading}
            className="site-big -ml-[0.02em] text-[clamp(4.5rem,12vw,11.875rem)]"
          />
          <FadeUp delay={0.1}>
            <p className="site-lead max-w-[36rem]">{copy.question.body}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {entraideRulesVisible() ? (
                <Link
                  href={ENTRAIDE_HREF}
                  className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID)}
                >
                  {copy.question.enter}
                </Link>
              ) : null}
              {email ? (
                <a
                  href={`mailto:${email}`}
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
