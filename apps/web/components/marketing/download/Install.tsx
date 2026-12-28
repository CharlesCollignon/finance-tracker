"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { m } from "motion/react";
import { AppleLogo } from "@phosphor-icons/react";
import { EASE_STANDARD } from "@finance/core/motion";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { IphoneHomeScreen } from "@/components/marketing/download/IphoneHomeScreen";
import {
  IPHONE_SECTION_ID,
  type DownloadCopy,
} from "@/components/marketing/download-copy";
import { Choice } from "@/components/marketing/feature/parts";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];
const PHONES = ["android", "iphone"] as const;
type PhoneKind = (typeof PHONES)[number];

/** The three steps' blocks, in the app's own colours. */
const GROUNDS = ["month", "wealth", "ahead"] as const;

/**
 * How it gets onto a phone: Android's three steps as three blocks, or the
 * iPhone's beside a drawing that plays them. It opens on the phone the page
 * is read on, or on the iPhone when a link asks for it (`#iphone`).
 */
export function Install({
  copy,
  opensOn,
  onIphone,
  qr,
  app,
}: {
  copy: DownloadCopy;
  /** Android's. */
  opensOn: PhoneKind;
  /** Read on an iPhone: its first step is a button, not a code to scan. */
  onIphone: boolean;
  /** The two codes, drawn on the server. */
  qr: Record<PhoneKind, string>;
  /** The iPhone app, once there is one, and where it is had. */
  app: { heading: string; body: string; label: string; href: string } | null;
}) {
  const [kind, setKind] = useState<PhoneKind>(opensOn);

  useEffect(() => {
    const read = () => {
      if (window.location.hash === `#${IPHONE_SECTION_ID}`) setKind("iphone");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return (
    <div className="site-in">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <RiseWords
          text={copy.install.heading}
          className="site-big text-site-sub"
        />
        <div className="flex gap-2">
          {PHONES.map((each) => (
            <Choice
              key={each}
              active={each === kind}
              onClick={() => setKind(each)}
            >
              {copy.install[each]}
            </Choice>
          ))}
        </div>
      </div>

      <Panel shown={kind === "android"}>
        <m.ol
          className="grid gap-2 wide:grid-cols-3"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: {},
            shown: { transition: { staggerChildren: 0.1 } },
          }}
        >
          {copy.install.steps.map((step, index) => (
            <m.li
              key={step}
              className={`ground-${GROUNDS[index % GROUNDS.length]} flex flex-col justify-between gap-7 rounded-[34px] p-6.5 wide:min-h-104 wide:p-8`}
              variants={{
                hidden: { opacity: 0, y: 70 },
                shown: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.8, ease: EASE },
                },
              }}
            >
              <span
                aria-hidden
                className="site-big text-[6rem] leading-[0.9] wide:text-[12rem]"
              >
                {index + 1}
              </span>
              <p className="site-lead">{step}</p>
            </m.li>
          ))}
        </m.ol>
        <Code {...copy.qr} svg={qr.android} />
      </Panel>

      <Panel shown={kind === "iphone"}>
        <div className="grid gap-10 wide:grid-cols-2 wide:items-center wide:gap-16">
          <IphoneHomeScreen copy={copy.iphone.screen} />
          <div>
            {app ? (
              <div className="mb-10">
                <h3 className="site-big text-site-sub">{app.heading}</h3>
                <p className="site-lead mt-4">{app.body}</p>
                <a
                  href={app.href}
                  className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID, "mt-6")}
                >
                  <AppleLogo size={24} weight="fill" aria-hidden />
                  {app.label}
                </a>
              </div>
            ) : null}
            <p className="site-lead">
              {app ? copy.iphone.orHomeScreen : copy.iphone.homeScreenOnly}
            </p>
            <ol className="mt-9 grid gap-7">
              {copy.iphone.steps.map((step, index) => (
                <li key={step}>
                  <FadeUp
                    delay={index * 0.08}
                    className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 wide:grid-cols-[5rem_minmax(0,1fr)]"
                  >
                    <span
                      aria-hidden
                      className="site-big text-[4rem] leading-[0.8] text-primary wide:text-[6rem]"
                    >
                      {index + 1}
                    </span>
                    <p className="site-lead">{step}</p>
                  </FadeUp>
                </li>
              ))}
            </ol>
            {onIphone ? (
              <Link
                href="/bearing"
                className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET, "mt-9")}
              >
                {copy.iphone.open}
              </Link>
            ) : null}
          </div>
        </div>
        {onIphone ? null : <Code {...copy.iphone.qr} svg={qr.iphone} />}
      </Panel>
    </div>
  );
}

/** One phone's part. Both are on the page; the other one is put away. */
function Panel({ shown, children }: { shown: boolean; children: ReactNode }) {
  return (
    <m.div
      hidden={!shown}
      className="mt-10"
      initial={false}
      animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 24 }}
      transition={{ duration: 0.3, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/**
 * From a computer, a code takes it to the phone. Not drawn on a phone, where
 * there is nothing to scan it with.
 */
function Code({
  heading,
  body,
  label,
  svg,
}: {
  heading: string;
  body: string;
  label: string;
  svg: string;
}) {
  return (
    <div className="mt-18 hidden items-center justify-between gap-16 wide:flex">
      <div>
        <h3 className="site-big text-site-head">{heading}</h3>
        <p className="site-lead mt-5 max-w-[34rem]">{body}</p>
      </div>
      <div
        role="img"
        aria-label={label}
        className="size-75 shrink-0 overflow-hidden rounded-[34px] [&>svg]:size-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
