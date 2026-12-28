import { GithubLogo, RssSimple } from "@phosphor-icons/react/dist/ssr";
import {
  changelogPulse,
  daysBetween,
  unseenEntries,
} from "@finance/core/changelog";
import { CHANGELOG, CHANGELOG_STATS } from "@finance/core/changelog-entries";
import { formatFullDate, todayIsoLocal } from "@finance/core/constants";
import { readChangelogSeen } from "@finance/data/preferences";
import { readReactions } from "@finance/data/reactions";
import { changelogTarget, roadmapTarget } from "@finance/core/reactions";
import { getAuthUser } from "@/lib/auth/get-user";
import { getLocale } from "@/lib/locale";
import { createClient } from "@/lib/supabase/server";
import { SOURCE_URL } from "@/components/marketing/about-copy";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
} from "@/components/marketing/cta-classes";
import { Band } from "@/components/marketing/kit/Band";
import { Foot } from "@/components/marketing/kit/Foot";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { Title } from "@/components/marketing/kit/Title";
import { LiveStatus } from "@/components/marketing/LiveStatus";
import {
  countLabel,
  NOUVEAUTES_RSS_HREF,
  nouveautesCopyFor,
} from "@/components/marketing/nouveautes-copy";
import { ChangelogRiver } from "@/components/marketing/nouveautes/ChangelogRiver";
import { openRoadmap } from "@/components/marketing/nouveautes/open-roadmap";
import { Roadmap } from "@/components/marketing/nouveautes/Roadmap";
import {
  dayAndMonth,
  riverEntry,
} from "@/components/marketing/nouveautes/river-entry";
import { WeekPulse } from "@/components/marketing/nouveautes/WeekPulse";
import { cn } from "@/lib/utils";

/**
 * « Nouveautés »: everything that has changed in Pluclair, newest first,
 * from `@finance/core/changelog-entries`.
 *
 * An index rather than a story: its name and the rhythm of the work on one
 * pale band, the list on the dark, then what is coming and how to follow
 * along. `openId` is an entry reached by its own address, open where it
 * stands.
 */
export async function NouveautesPage({ openId }: { openId: string | null }) {
  const locale = await getLocale();
  const copy = nouveautesCopyFor(locale);
  const today = todayIsoLocal();

  // Signed in, what is new is the account's — the same as the dot on its
  // menu, on the web and on the phone — and reading here clears it. A
  // visitor's is kept in the browser (`ChangelogRiver`).
  // Before migration 069 an account has no marker, and is read as a visitor.
  const user = await getAuthUser();
  const accountSeen = user
    ? await createClient()
        .then((db) => readChangelogSeen(db, user.id))
        .catch((): undefined => undefined)
    : undefined;
  const accountFresh =
    accountSeen === undefined
      ? null
      : unseenEntries(CHANGELOG, accountSeen, today).map((entry) => entry.id);

  // What readers have said about each change and each item coming, and
  // what this one did. Nothing said, where the database cannot answer.
  const roadmap = openRoadmap();
  const tallies = Object.fromEntries(
    await createClient()
      .then((db) =>
        readReactions(
          db,
          [
            ...CHANGELOG.map((entry) => changelogTarget(entry.id)),
            ...roadmap.map((item) => roadmapTarget(item.id)),
          ],
          user?.id ?? null,
        ),
      )
      .catch(() => new Map()),
  );

  const days = Math.max(0, daysBetween(CHANGELOG[0]!.date, today));
  const updated =
    days === 0
      ? copy.hero.updatedToday
      : days === 1
        ? copy.hero.updatedYesterday
        : copy.hero.updatedDaysAgo.replace("{days}", String(days));

  const weeks = changelogPulse(CHANGELOG, CHANGELOG_STATS.since, today).map(
    (week) => ({
      ...week,
      said: countLabel(copy.pulse, week.count).replace(
        "{date}",
        dayAndMonth(week.week, locale),
      ),
    }),
  );

  return (
    <>
      <Band ground="wealth" first className="pb-0 wide:pb-0">
        <div className="site-in">
          <FadeUp trigger="mount" className="pb-2 pt-4 wide:pb-4">
            <LiveStatus label={updated} />
          </FadeUp>
          <Title>{copy.hero.title}</Title>
        </div>
        <WeekPulse
          weeks={weeks}
          total={CHANGELOG.length}
          since={copy.hero.since.replace(
            "{date}",
            formatFullDate(CHANGELOG_STATS.since, locale),
          )}
          intro={copy.hero.intro}
          locale={locale}
        />
      </Band>

      <Band ground="sheet">
        <ChangelogRiver
          entries={CHANGELOG.map((entry) => riverEntry(entry, locale))}
          copy={copy}
          locale={locale}
          openId={openId}
          accountFresh={accountFresh}
          tallies={tallies}
          signedIn={Boolean(user)}
        />
      </Band>

      <Band ground="ahead">
        {roadmap.length > 0 ? (
          <Roadmap
            items={roadmap}
            copy={copy}
            locale={locale}
            tallies={tallies}
            signedIn={Boolean(user)}
          />
        ) : null}
        <FadeUp className="site-in mt-16 flex flex-wrap items-center gap-2 wide:mt-20">
          <p className="site-lead mr-4 max-w-[34rem] max-wide:mb-3">
            {copy.follow.body.replace(
              "{commits}",
              new Intl.NumberFormat(locale).format(CHANGELOG_STATS.commits),
            )}
          </p>
          {[
            {
              href: NOUVEAUTES_RSS_HREF,
              name: copy.follow.rss,
              Icon: RssSimple,
            },
            { href: SOURCE_URL, name: copy.follow.source, Icon: GithubLogo },
          ].map(({ href, name, Icon }) => (
            <a
              key={href}
              href={href}
              rel="noopener"
              className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}
            >
              <Icon size={24} weight="bold" aria-hidden />
              {name}
            </a>
          ))}
        </FadeUp>
      </Band>
      <Foot />
    </>
  );
}
