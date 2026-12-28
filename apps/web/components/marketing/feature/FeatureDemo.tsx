"use client";

import {
  landingCopyFor,
  type LandingPageId,
} from "@/components/marketing/landing-copy";
import { BandHead } from "@/components/marketing/feature/parts";
import { useLocale } from "@/lib/locale-context";
import { BearingDemo } from "./demos/BearingDemo";
import { ChargesDemo } from "./demos/ChargesDemo";
import { LedgerDemo } from "./demos/LedgerDemo";
import { MonthCloseDemo } from "./demos/MonthCloseDemo";
import { MonthReadDemo } from "./demos/MonthReadDemo";
import { PlanDemo } from "./demos/PlanDemo";
import { PropertyDemo } from "./demos/PropertyDemo";
import { QuestionsDemo } from "./demos/QuestionsDemo";
import { ShopsDemo } from "./demos/ShopsDemo";
import { TogetherDemo } from "./demos/TogetherDemo";
import { WalletsDemo } from "./demos/WalletsDemo";

/**
 * A feature page's own hands-on part: a phrase, what to try, and the
 * screen's one idea in the reader's hands, a different one on every page and
 * always with the sample month's figures.
 */
export function FeatureDemo({ pageId }: { pageId: LandingPageId }) {
  const { demos } = landingCopyFor(useLocale());
  const { heading, hint } = demos[pageId];
  return (
    <>
      <div className="site-in">
        <BandHead heading={heading} hint={hint} />
      </div>
      <Demo pageId={pageId} />
    </>
  );
}

/** The Journal's three views, over the page's own demo of its filing. */
export function LedgerViews() {
  const { ledger } = landingCopyFor(useLocale()).demos;
  return (
    <>
      <div className="site-in">
        <BandHead heading={ledger.views.heading} hint={ledger.views.hint} />
      </div>
      <LedgerDemo copy={ledger} />
    </>
  );
}

function Demo({ pageId }: { pageId: LandingPageId }) {
  const { demos } = landingCopyFor(useLocale());
  switch (pageId) {
    case "bearing":
      return <BearingDemo copy={demos.bearing} />;
    case "ledger":
      return <ShopsDemo copy={demos.ledger} />;
    case "charges":
      return <ChargesDemo copy={demos.charges} />;
    case "month-close":
      return <MonthCloseDemo copy={demos["month-close"]} />;
    case "month-read":
      return <MonthReadDemo copy={demos["month-read"]} />;
    case "plan":
      return <PlanDemo copy={demos.plan} />;
    case "wallets":
      return <WalletsDemo copy={demos.wallets} />;
    case "property":
      return <PropertyDemo copy={demos.property} />;
    case "questions":
      return <QuestionsDemo copy={demos.questions} />;
    case "together":
      return <TogetherDemo copy={demos.together} />;
  }
}
