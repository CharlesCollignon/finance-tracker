import Link from "next/link";
import { SOURCE_URL, type AboutCopy } from "@/components/marketing/about-copy";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { DOWNLOAD_HREF } from "@/components/marketing/download-copy";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { storeLinks } from "@/lib/store-links";
import { cn } from "@/lib/utils";

/**
 * Where to try the beta, on a phone or on the web, and where to find who
 * makes it. Without an APK set (`ANDROID_APK_URL`) there is no download page,
 * and the web is the one way in.
 */
export function TryBeta({
  copy,
  isLoggedIn,
  email,
}: {
  copy: AboutCopy["beta"];
  isLoggedIn: boolean;
  email: string | null;
}) {
  const phone = Boolean(storeLinks().androidApk);
  const button = cn(CTA_BASE, CTA_SIZES.lg);

  return (
    <Band ground="sheet" last>
      <div className="site-in">
        <RiseWords
          text={copy.heading}
          className="site-big -ml-[0.02em] text-[clamp(4.25rem,13vw,13rem)] leading-[0.92]"
        />
        <div className="mt-9 grid gap-x-16 gap-y-8 wide:mt-14 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <FadeUp>
            <p className="site-lead max-w-[34rem]">{copy.body}</p>
          </FadeUp>
          <FadeUp delay={0.1} className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {phone ? (
                <Link href={DOWNLOAD_HREF} className={cn(button, CTA_SOLID)}>
                  {copy.download}
                </Link>
              ) : null}
              {/* Never prefetched: `/signup` ends the demo's session. */}
              <Link
                href={isLoggedIn ? "/bearing" : "/signup"}
                prefetch={false}
                className={cn(button, phone ? CTA_QUIET : CTA_SOLID)}
              >
                {isLoggedIn ? copy.openApp : copy.web}
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {email ? (
                <a href={`mailto:${email}`} className={cn(button, CTA_QUIET)}>
                  {copy.write}
                </a>
              ) : null}
              <a
                href={SOURCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(button, CTA_QUIET)}
              >
                {copy.source}
              </a>
            </div>
          </FadeUp>
        </div>
      </div>
    </Band>
  );
}
