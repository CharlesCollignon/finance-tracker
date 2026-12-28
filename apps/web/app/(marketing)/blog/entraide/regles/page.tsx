import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entraideRulesCopyFor } from "@/components/marketing/entraide-rules-copy";
import { LegalArticle, LegalLink } from "@/components/marketing/LegalPage";
import {
  LEGAL_PATHS,
  legalCopyFor,
  legalPagesVisible,
} from "@/components/marketing/legal-copy";
import {
  ENTRAIDE_RULES_DRAFT,
  entraideRulesVisible,
} from "@/components/marketing/legal-status";
import { getLocale } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const { document } = entraideRulesCopyFor(await getLocale());
  return {
    title: `${document.title} — Pluclair`,
    description: document.summary,
  };
}

/** « Les règles d'Entraide »: a draft, readable on preview and local builds only. */
export default async function EntraideRulesPage() {
  if (!entraideRulesVisible()) {
    notFound();
  }
  const locale = await getLocale();
  const copy = entraideRulesCopyFor(locale);
  const legal = legalCopyFor(locale);
  return (
    <LegalArticle
      page={copy.document}
      locale={locale}
      updated={copy.updated}
      draftNotice={ENTRAIDE_RULES_DRAFT ? copy.draftNotice : null}
    >
      {legalPagesVisible() ? (
        <>
          <LegalLink href={LEGAL_PATHS.terms}>{legal.nav.terms}</LegalLink>
          <LegalLink href={LEGAL_PATHS.privacy}>{legal.nav.privacy}</LegalLink>
        </>
      ) : null}
    </LegalArticle>
  );
}
