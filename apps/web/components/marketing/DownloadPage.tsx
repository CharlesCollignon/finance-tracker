import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { AndroidLogo, AppleLogo } from "@phosphor-icons/react/dist/ssr";
import { renderSVG } from "uqr";
import { CHANGELOG } from "@finance/core/changelog-entries";
import type { Locale } from "@finance/core/i18n/locale";
import { SOURCE_URL } from "@/components/marketing/about-copy";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { Install } from "@/components/marketing/download/Install";
import { Widget } from "@/components/marketing/download/Widget";
import {
  IPHONE_SECTION_ID,
  downloadCopyFor,
} from "@/components/marketing/download-copy";
import { sampleAhead } from "@/components/marketing/home/ahead-sample";
import { Band } from "@/components/marketing/kit/Band";
import { Foot } from "@/components/marketing/kit/Foot";
import { PhoneBand } from "@/components/marketing/kit/PhoneBand";
import {
  FadeUp,
  Questions,
  RiseLines,
  RiseWords,
} from "@/components/marketing/kit/reveal";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import {
  NOUVEAUTES_HREF,
  nouveautesEntryHref,
} from "@/components/marketing/nouveautes-copy";
import { getLocale } from "@/lib/locale";
import {
  ANDROID_DOWNLOAD_PATH,
  IOS_DOWNLOAD_PATH,
  iosApp,
  isIphone,
  latestApkRelease,
  storeLinks,
  type ApkRelease,
} from "@/lib/store-links";
import { getSiteUrl } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

/** How many of the phone's latest changes the page lists. */
const LATEST = 4;

/** Where the iPhone's first step opens Pluclair: Le point, or the login. */
const IPHONE_OPEN_PATH = "/bearing";

/**
 * A code to scan. Dark on light, whatever the page: phone cameras read one
 * best so. The standard four modules of margin, which the card's rounded
 * corners eat into: with one, they clipped the finder squares and nothing
 * read it.
 */
const code = (path: string) =>
  renderSVG(`${getSiteUrl()}${path}`, {
    border: 4,
    blackColor: "#1c120b",
    whiteColor: "#f4f3f2",
  });

/**
 * Where the phone's app is had: the file and the app beside it, the steps to
 * install it on each phone, the widget, what is new on the phone, and what
 * people ask before they install. The iPhone has no file to download:
 * Pluclair goes on its home screen from Safari, and its app is had through
 * `/ios` once it is on TestFlight or the App Store (`iosApp`).
 *
 * Everything about the file — version, size, day, fingerprint — is read from
 * its GitHub release (`latestApkRelease`), so a new APK changes the page by
 * itself. The download goes through `/android`, which follows the file
 * wherever it is hosted. Without an APK there is nothing to download: the
 * page is not found, and nothing on the site links to it.
 *
 * On an iPhone, told by its User-Agent, the hero offers the iPhone's way in
 * place of an APK it cannot open, and the steps open on the iPhone's.
 */
export async function DownloadPage({ isLoggedIn }: { isLoggedIn: boolean }) {
  if (!storeLinks().androidApk) {
    notFound();
  }
  const [locale, request] = await Promise.all([getLocale(), headers()]);
  const iphone = isIphone(request.get("user-agent"));
  const ios = iosApp();
  const copy = downloadCopyFor(locale);
  const release = await latestApkRelease();
  const latest = CHANGELOG.filter((entry) =>
    entry.platforms.includes("phone"),
  ).slice(0, LATEST);
  const app = ios ? copy.iphone[ios.kind] : null;
  const web = isLoggedIn
    ? { href: "/bearing", label: copy.hero.openApp }
    : { href: "/signup", label: copy.hero.web };
  const iphoneWay = copy.hero.iphone[ios?.kind ?? "homeScreen"];
  const primary = iphone
    ? {
        href: ios ? IOS_DOWNLOAD_PATH : `#${IPHONE_SECTION_ID}`,
        label: iphoneWay.cta,
        Icon: AppleLogo,
      }
    : {
        href: ANDROID_DOWNLOAD_PATH,
        label: copy.hero.download,
        Icon: AndroidLogo,
      };

  const plan = sampleAhead().find((horizon) => horizon.years === 10)!;

  return (
    <>
      <PhoneBand plan={plan}>
        <RiseLines
          lines={copy.hero.titleLines}
          delay={0.1}
          className="site-big -ml-[0.03em] text-site-title leading-[0.9] wide:text-site-title-wide wide:leading-[0.9]"
        />
        <FadeUp trigger="mount" delay={0.45}>
          <p className="site-lead mt-8 max-w-[40rem]">
            {iphone ? copy.hero.iphone.body : copy.hero.body}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <a
              href={primary.href}
              className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID)}
            >
              <primary.Icon size={24} weight="fill" aria-hidden />
              {primary.label}
            </a>
            {/* Never prefetched: `/signup` ends the demo's session. */}
            <Link
              href={web.href}
              prefetch={false}
              className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}
            >
              {web.label}
            </Link>
          </div>
          <p className="mt-5 text-[1.0625rem] text-muted-foreground wide:text-lg">
            {iphone ? (
              iphoneWay.facts
            ) : (
              <>
                {fileFacts(release, locale, copy.hero)}{" "}
                <a
                  href={`#${IPHONE_SECTION_ID}`}
                  className={cn(
                    "rounded-lg font-semibold text-foreground underline underline-offset-4",
                    marketingFocus,
                  )}
                >
                  {copy.hero.iphoneLink}
                </a>
              </>
            )}
          </p>
        </FadeUp>
      </PhoneBand>

      <Band ground="sheet" id={IPHONE_SECTION_ID}>
        <Install
          copy={copy}
          opensOn={iphone ? "iphone" : "android"}
          onIphone={iphone}
          qr={{
            android: code(ANDROID_DOWNLOAD_PATH),
            iphone: code(IPHONE_OPEN_PATH),
          }}
          app={
            app && {
              heading: app.heading,
              body: app.body,
              label: "join" in app ? app.join : app.download,
              href: IOS_DOWNLOAD_PATH,
            }
          }
        />
      </Band>

      <Band ground="month">
        <Widget copy={copy.widget} />
      </Band>

      {latest.length > 0 ? (
        <Band ground="ahead">
          <div className="site-in">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
              <RiseWords
                text={copy.latest.heading}
                className="site-big text-site-head"
              />
              <Link
                href={NOUVEAUTES_HREF}
                className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}
              >
                {copy.latest.all}
              </Link>
            </div>
            <ul className="mt-9 grid gap-2 wide:grid-cols-2">
              {latest.map((entry, index) => (
                <li key={entry.id}>
                  <FadeUp delay={(index % 2) * 0.08} className="h-full">
                    <Link
                      href={nouveautesEntryHref(entry.id)}
                      className={cn(
                        "flex h-full flex-col gap-3 rounded-[34px] bg-card p-6.5 transition-[background-color,transform] duration-hover hover:bg-secondary active:scale-[0.99] wide:p-8",
                        marketingFocus,
                      )}
                    >
                      <span className="site-big text-[clamp(1.875rem,2.8vw,2.625rem)] leading-none">
                        {entry[locale].title}
                      </span>
                      <span className="line-clamp-3 text-lg font-medium leading-snug">
                        {entry[locale].body}
                      </span>
                    </Link>
                  </FadeUp>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      ) : null}

      <Band ground="wealth">
        <div className="site-in grid gap-8 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start wide:gap-16">
          <RiseWords
            text={copy.faq.heading}
            className="site-big text-[clamp(4rem,9.6vw,9.375rem)] wide:sticky wide:top-32"
          />
          <div>
            <FadeUp>
              <Questions items={copy.faq.items} />
            </FadeUp>
            {release?.sha256 ? (
              <FadeUp className="mt-10 px-5 text-lg leading-snug wide:px-7">
                <h3 className="font-semibold">{copy.verify.heading}</h3>
                <p className="mt-2 max-w-[44rem]">{copy.verify.body}</p>
                <p className="mt-3 break-all font-mono text-base">
                  {release.sha256}
                </p>
                <a
                  href={`${SOURCE_URL}/releases`}
                  rel="noopener"
                  className={cn(
                    "mt-3 inline-block rounded-lg font-semibold underline underline-offset-4",
                    marketingFocus,
                  )}
                >
                  {copy.verify.releases}
                </a>
              </FadeUp>
            ) : null}
          </div>
        </div>
      </Band>
      <Foot />
    </>
  );
}

/**
 * « Version 1.12.0, 110 Mo, 28 décembre 2026. Gratuit, sans store. », as
 * much of it as the release says.
 */
function fileFacts(
  release: ApkRelease | null,
  locale: Locale,
  copy: { version: string; free: string },
): string {
  const tag = locale === "en" ? "en-GB" : "fr-FR";
  const facts: string[] = [];
  if (release) {
    facts.push(copy.version.replace("{version}", release.version));
    if (release.sizeBytes) {
      const megabytes = new Intl.NumberFormat(tag, {
        maximumFractionDigits: 0,
      }).format(release.sizeBytes / (1024 * 1024));
      facts.push(`${megabytes} ${locale === "en" ? "MB" : "Mo"}`);
    }
    if (release.publishedOn) {
      facts.push(
        new Intl.DateTimeFormat(tag, {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${release.publishedOn}T12:00:00Z`)),
      );
    }
  }
  return facts.length > 0
    ? `${facts.join(", ")}. ${copy.free}.`
    : `${copy.free}.`;
}
