import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { formatFullDate } from "@finance/core/constants";
import type { Locale } from "@finance/core/i18n/locale";
import { getLocale } from "@/lib/locale";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
} from "@/components/marketing/cta-classes";
import { Band } from "@/components/marketing/kit/Band";
import { Foot } from "@/components/marketing/kit/Foot";
import { ReadingToc } from "@/components/marketing/kit/ReadingToc";
import { RiseWords } from "@/components/marketing/kit/reveal";
import {
  LEGAL_DRAFT,
  LEGAL_PATHS,
  legalCopyFor,
  type LegalDocument,
  type LegalDocumentId,
  type LegalSection,
} from "@/components/marketing/legal-copy";
import { cn } from "@/lib/utils";

const BODY_ID = "legal-body";

/**
 * One of the three legal documents (`legal-copy.ts`), with the way across to
 * the other of privacy and terms at its foot.
 */
export async function LegalPage({ doc }: { doc: LegalDocumentId }) {
  const locale = await getLocale();
  const copy = legalCopyFor(locale);
  const other: LegalDocumentId = doc === "privacy" ? "terms" : "privacy";

  return (
    <LegalArticle
      page={copy[doc]}
      locale={locale}
      updated={copy.updated}
      draftNotice={LEGAL_DRAFT ? copy.draftNotice : null}
    >
      <LegalLink href={LEGAL_PATHS[other]}>{copy.nav[other]}</LegalLink>
    </LegalArticle>
  );
}

/** The way to a document beside the one just read. */
export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <Link href={href} className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}>
      {children}
    </Link>
  );
}

/**
 * A legal document, set for reading rather than for skimming past: the
 * legal pages, and « Les règles d'Entraide ». The guides' page exactly — the
 * title large, the contents beside a reading measure — but for its words,
 * which are simply there: somebody on this page is checking what they agreed
 * to, and a paragraph that fades in is a paragraph that was briefly not
 * there to read.
 */
export function LegalArticle({
  page,
  locale,
  updated,
  draftNotice,
  children,
}: {
  page: LegalDocument;
  locale: Locale;
  /** ISO date the text last changed. */
  updated: string;
  /** Said above the title while the document is a draft. */
  draftNotice: string | null;
  /** What closes the document: the way to the documents beside it. */
  children?: ReactNode;
}) {
  const copy = legalCopyFor(locale);

  return (
    <>
      <Band ground="wealth" first last>
        <article className="site-in pt-10">
          {draftNotice ? (
            <p
              role="note"
              className="ground-ahead mb-8 rounded-[26px] px-6 py-4 text-lg font-medium"
            >
              {draftNotice}
            </p>
          ) : null}

          <RiseWords
            as="h1"
            trigger="mount"
            text={page.title}
            className="site-big -ml-[0.02em] max-w-[80rem] text-[clamp(3.25rem,9.4vw,9.25rem)] leading-[0.92]"
          />

          <div className="mt-10 grid gap-x-16 gap-y-12 wide:mt-16 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start">
            <ReadingToc
              label={copy.contents}
              bodyId={BODY_ID}
              sections={page.sections.map(({ id, heading }) => ({
                id,
                text: heading,
              }))}
            >
              {copy.updatedLabel}{" "}
              <time dateTime={updated}>{formatFullDate(updated, locale)}</time>
            </ReadingToc>
            <div id={BODY_ID} className="min-w-0 max-w-[46.25rem]">
              <p className="site-lead">{page.summary}</p>
              {page.sections.map((section) => (
                <Section key={section.id} section={section} />
              ))}
              {children ? (
                <div className="mt-16 flex flex-wrap gap-2">{children}</div>
              ) : null}
            </div>
          </div>
        </article>
      </Band>
      <Foot />
    </>
  );
}

function Section({ section }: { section: LegalSection }) {
  return (
    <section>
      <h2
        id={section.id}
        // Clear of the header, where a contents link would land it.
        className="site-big mb-4 mt-14 scroll-mt-32 text-[2.25rem] leading-none wide:mt-16 wide:text-[2.75rem]"
      >
        {section.heading}
      </h2>
      <div className="flex flex-col gap-4 text-lg leading-[1.6]">
        {section.body.map((paragraph) => (
          <p key={paragraph}>
            <Blanks text={paragraph} />
          </p>
        ))}
        {section.points ? (
          <ul className="flex flex-col gap-3.5">
            {section.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-[0.55em] size-2.5 shrink-0 rounded-full bg-[#fa9f55]"
                />
                <span className="min-w-0 break-words">
                  <Blanks text={point} />
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        {section.after?.map((paragraph) => (
          <p key={paragraph}>
            <Blanks text={paragraph} />
          </p>
        ))}
      </div>
    </section>
  );
}

/** A sentence with its `[[…]]` blanks drawn as blanks, not as text. */
function Blanks({ text }: { text: string }) {
  const parts = text.split(/\[\[(.+?)\]\]/);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark key={index} className="ground-ahead rounded-md px-1.5">
            {part}
          </mark>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
