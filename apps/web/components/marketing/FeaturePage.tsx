import { EnvelopeDeck } from "@/components/marketing/feature/EnvelopeDeck";
import {
  FeatureDemo,
  LedgerViews,
} from "@/components/marketing/feature/FeatureDemo";
import { Neighbours } from "@/components/marketing/feature/Neighbours";
import { Band } from "@/components/marketing/kit/Band";
import {
  familyOf,
  FEATURE_GROUND,
  type Ground,
} from "@/components/marketing/kit/grounds";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { Title } from "@/components/marketing/kit/Title";
import { LandingCtas } from "@/components/marketing/LandingCtas";
import {
  getLandingPage,
  landingCopyFor,
  type LandingPageId,
} from "@/components/marketing/landing-copy";
import { getLocale } from "@/lib/locale";

/**
 * One screen of the app: its name as large as the page is wide, on its own
 * ground; its one idea to try by hand; the four things to know, said large;
 * and three other screens to go to. Two have more than one idea: the
 * Journal, whose three views come first, and Placements, whose envelopes do.
 */
export async function FeaturePage({
  pageId,
  isLoggedIn,
  demo,
}: {
  pageId: LandingPageId;
  isLoggedIn: boolean;
  /** A demo account is configured: « Essayer la démo ». */
  demo: boolean;
}) {
  const locale = await getLocale();
  const page = getLandingPage(pageId, locale);
  const { nav } = landingCopyFor(locale);
  const ground = FEATURE_GROUND[pageId];
  // What the steps stand on: the pale page, or the peach where it is the
  // page's own already.
  const pale: Ground = ground === "wealth" ? "ahead" : "wealth";
  const opening = { ledger: LedgerViews, wallets: EnvelopeDeck } as const;
  const Opening = pageId in opening ? opening[pageId as "ledger"] : null;

  return (
    <>
      <Band ground={ground} first>
        <div className="site-in pt-8 wide:pt-12">
          <p className="site-name">{nav.families[familyOf(pageId).id].title}</p>
          <Title>{page.title}</Title>
          <div className="mt-9 grid gap-8 wide:mt-14 wide:grid-cols-2 wide:items-end wide:gap-16">
            <FadeUp trigger="mount" delay={0.35}>
              <p className="site-lead">{page.utility}</p>
            </FadeUp>
            <FadeUp trigger="mount" delay={0.45}>
              <LandingCtas isLoggedIn={isLoggedIn} demo={demo} />
            </FadeUp>
          </div>
        </div>
      </Band>

      <Band ground="sheet">
        {Opening ? <Opening /> : <FeatureDemo pageId={pageId} />}
      </Band>

      <Band ground={pale}>
        <ul className="site-in grid gap-x-16 gap-y-14 wide:grid-cols-2 wide:gap-y-20">
          {page.steps.map((step) => (
            <li key={step.title}>
              <RiseWords text={step.title} className="site-big text-site-sub" />
              <FadeUp delay={0.15}>
                <p className="site-lead mt-4 max-w-[38rem]">{step.body}</p>
              </FadeUp>
            </li>
          ))}
        </ul>
      </Band>

      {Opening ? (
        <Band ground="ahead">
          <FeatureDemo pageId={pageId} />
        </Band>
      ) : null}

      <Band ground="sheet" last>
        <Neighbours pageId={pageId} />
      </Band>
    </>
  );
}
