import Link from "next/link";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
} from "@/components/marketing/cta-classes";
import { DOWNLOAD_HREF } from "@/components/marketing/download-copy";
import { Ahead } from "@/components/marketing/home/Ahead";
import { sampleAhead } from "@/components/marketing/home/ahead-sample";
import { Around } from "@/components/marketing/home/Around";
import { Finale } from "@/components/marketing/home/Finale";
import { Hero } from "@/components/marketing/home/Hero";
import { HowItWorks } from "@/components/marketing/home/HowItWorks";
import { LeftToSpend } from "@/components/marketing/home/LeftToSpend";
import { Never } from "@/components/marketing/home/Never";
import { Wealth } from "@/components/marketing/home/Wealth";
import { Band } from "@/components/marketing/kit/Band";
import {
  FadeUp,
  Questions,
  RiseWords,
} from "@/components/marketing/kit/reveal";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { getLocale } from "@/lib/locale";
import { storeLinks } from "@/lib/store-links";
import { cn } from "@/lib/utils";

/**
 * The landing page: the app's three pages told in the order a month is
 * lived, one thing a band. What to do, what is left, what has been built,
 * where it goes; between them what Pluclair will never do, and everything
 * else at the end. Every figure is the sample month's, and every one that
 * looks as if it moves does (`home/`).
 */
export async function LandingPage({
  isLoggedIn,
  demo = false,
}: {
  isLoggedIn: boolean;
  /** A demo account is configured (`DEMO_EMAIL`, migration 081). */
  demo?: boolean;
}) {
  const { hero, faq, finalCta } = landingCopyFor(await getLocale());
  const horizons = sampleAhead();
  const stores = storeLinks();
  const onPhones =
    stores.appStore ?? stores.googlePlay ?? stores.androidApk ?? stores.iosBeta;

  return (
    <>
      <Hero
        copy={hero}
        isLoggedIn={isLoggedIn}
        demo={demo}
        plan={horizons.find((horizon) => horizon.years === 10)!}
      />
      <HowItWorks />
      <LeftToSpend />
      <Wealth />
      <Never />
      <Ahead horizons={horizons} />
      <Around />

      <Band ground="wealth" id="questions">
        <div className="site-in grid gap-8 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start wide:gap-16">
          {/* `#privacy`, which older links lead to: what happens to the
              reader's data is one of the questions. */}
          <div id="privacy" className="wide:sticky wide:top-32">
            <RiseWords
              text={faq.heading}
              className="site-big text-[clamp(4rem,10.6vw,10.25rem)]"
            />
          </div>
          <FadeUp>
            <Questions items={faq.items} />
          </FadeUp>
        </div>
      </Band>

      <Finale isLoggedIn={isLoggedIn} demo={demo}>
        {onPhones ? (
          <Link
            href={DOWNLOAD_HREF}
            className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}
          >
            {finalCta.phones}
          </Link>
        ) : null}
      </Finale>
    </>
  );
}
