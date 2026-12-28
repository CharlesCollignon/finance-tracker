import type { AheadHorizon } from "@/components/marketing/home/ahead-sample";
import { PhoneBand } from "@/components/marketing/kit/PhoneBand";
import { FadeUp, RiseLines } from "@/components/marketing/kit/reveal";
import { LandingCtas } from "@/components/marketing/LandingCtas";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";

/** The first band: the promise, and the app beside it. */
export function Hero({
  copy,
  isLoggedIn,
  demo,
  plan,
}: {
  copy: LocalisedLandingCopy["hero"];
  isLoggedIn: boolean;
  demo: boolean;
  plan: AheadHorizon;
}) {
  return (
    <PhoneBand plan={plan}>
      <RiseLines
        lines={[...copy.titleLines]}
        delay={0.1}
        className="site-big -ml-[0.03em] text-site-title leading-[0.9] wide:text-site-title-wide wide:leading-[0.9]"
      />
      <FadeUp trigger="mount" delay={0.45}>
        <p className="site-lead mt-8 max-w-[40rem]">{copy.lead}</p>
        <LandingCtas isLoggedIn={isLoggedIn} demo={demo} className="mt-8" />
        <p className="mt-5 text-[1.0625rem] text-muted-foreground wide:text-lg">
          {copy.note}
        </p>
      </FadeUp>
    </PhoneBand>
  );
}
