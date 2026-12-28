import { familyOf, FEATURE_GROUND } from "@/components/marketing/kit/grounds";
import {
  featureIdOfSlug,
  getLandingPage,
  landingCopyFor,
} from "@/components/marketing/landing-copy";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "@/lib/og/og-card";

/** A feature page's link preview: its name and its one line. */
export const alt = "Pluclair — Le produit";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { hero, nav } = landingCopyFor("fr");
  const id = featureIdOfSlug((await params).slug);
  if (!id) {
    return ogCard({ ground: "month", title: hero.titleLines.join(" ") });
  }
  const page = getLandingPage(id, "fr");
  return ogCard({
    ground: FEATURE_GROUND[id],
    kicker: nav.families[familyOf(id).id].title,
    title: page.title,
    subtitle: page.body,
  });
}
