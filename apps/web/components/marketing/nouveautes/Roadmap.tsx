import type { RoadmapItem } from "@finance/core/changelog";
import {
  NO_TALLY,
  ROADMAP_VOTE,
  roadmapTarget,
  type ReactionTally,
} from "@finance/core/reactions";
import type { Locale } from "@finance/core/i18n/locale";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import {
  NOUVEAUTES_HREF,
  type NouveautesCopy,
} from "@/components/marketing/nouveautes-copy";
import { Reactions } from "@/components/marketing/nouveautes/Reactions";

/**
 * « Bientôt »: what is being built and not open yet, after everything that
 * is, each with « J'attends ça » for the owner to read what is awaited most.
 * The order stays the owner's; the votes do not sort it.
 */
export function Roadmap({
  items,
  copy,
  locale,
  tallies,
  signedIn,
}: {
  items: readonly RoadmapItem[];
  copy: NouveautesCopy;
  locale: Locale;
  /** The votes on each item, by `roadmap:<id>`. */
  tallies: Record<string, ReactionTally>;
  signedIn: boolean;
}) {
  return (
    <section className="site-in">
      <RiseWords
        text={copy.soon.heading}
        className="site-big -ml-[0.02em] text-[clamp(4.5rem,11vw,10.625rem)]"
      />
      <FadeUp delay={0.1}>
        <p className="site-lead mt-4 max-w-[36rem]">{copy.soon.intro}</p>
      </FadeUp>
      <ul className="mt-12 grid gap-x-16 gap-y-12 wide:grid-cols-2">
        {items.map((item, index) => (
          <li key={item.id}>
            <FadeUp delay={0.1 + index * 0.08}>
              <h3 className="site-big text-site-sub">{item[locale].title}</h3>
              <p className="site-lead mb-6 mt-4 max-w-[38rem]">
                {item[locale].body}
              </p>
              <Reactions
                target={roadmapTarget(item.id)}
                kinds={[ROADMAP_VOTE]}
                initial={tallies[roadmapTarget(item.id)] ?? NO_TALLY}
                copy={copy.reactions}
                signedIn={signedIn}
                loginHref={`/login?next=${encodeURIComponent(NOUVEAUTES_HREF)}`}
                vote
              />
            </FadeUp>
          </li>
        ))}
      </ul>
    </section>
  );
}
