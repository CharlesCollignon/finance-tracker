import Link from "next/link";
import { Orb } from "@/components/brand/Orb";
import { ABOUT_HREF } from "@/components/marketing/about-copy";
import { LocaleToggle } from "@/components/marketing/LocaleToggle";
import { FAMILIES } from "@/components/marketing/kit/grounds";
import {
  featureHref,
  landingCopyFor,
} from "@/components/marketing/landing-copy";
import {
  legalCopyFor,
  legalPagesVisible,
} from "@/components/marketing/legal-copy";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { NOUVEAUTES_HREF } from "@/components/marketing/nouveautes-copy";
import { DOWNLOAD_HREF } from "@/components/marketing/download-copy";
import { ENTRAIDE_HREF } from "@finance/core/entraide";
import { BLOG_HREF } from "@/lib/guide-list";
import { cn } from "@/lib/utils";
import { getLocale } from "@/lib/locale";

/** A row a finger can hit: the word is 20px tall, the box 44. */
const link = cn(
  "flex min-h-11 w-fit items-center rounded-lg py-1.5 text-left text-[1.0625rem] font-semibold leading-tight underline-offset-[5px] hover:underline",
  marketingFocus,
);
const heading = "text-[1.0625rem] leading-11 text-muted-foreground";

/**
 * The foot of every page, on the dark ground the last band leaves off on:
 * the app's pages under the three they stand behind, then the site.
 */
export async function SiteFooter() {
  const locale = await getLocale();
  const { nav, pages, footer } = landingCopyFor(locale);
  const legal = legalPagesVisible() ? legalCopyFor(locale).nav : null;
  const titleOf = (id: string) => pages.find((page) => page.id === id)!.title;

  const columns = [
    ...FAMILIES.map((family) => ({
      title: nav.families[family.id].title,
      links: family.pages.map((id) => ({
        href: featureHref(id),
        name: titleOf(id),
      })),
    })),
    {
      title: nav.site,
      links: [
        { href: DOWNLOAD_HREF, name: nav.download },
        { href: NOUVEAUTES_HREF, name: nav.nouveautes },
        { href: BLOG_HREF, name: nav.blog },
        { href: ENTRAIDE_HREF, name: nav.entraide },
        { href: ABOUT_HREF, name: nav.about },
      ],
    },
    {
      title: nav.clear,
      links: [
        { href: "/#questions", name: nav.questions },
        ...(legal
          ? [
              { href: "/privacy", name: legal.privacy },
              { href: "/terms", name: legal.terms },
              { href: "/mentions-legales", name: legal.notice },
            ]
          : []),
      ],
    },
  ];

  return (
    <footer data-ground="sheet" className="ground-sheet relative pb-10 pt-6">
      <div className="site-in">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 wide:grid-cols-4 bar:grid-cols-[1.5fr_repeat(6,minmax(0,1fr))]">
          <div className="col-span-full bar:col-span-1">
            <Link
              href="/"
              aria-label="Pluclair"
              className={cn(
                "inline-flex h-11 items-center gap-2.5 rounded-full font-logo text-[1.6875rem] leading-none",
                marketingFocus,
              )}
            >
              <Orb size="34px" tone="mark" className="shrink-0" />
              Pluclair
            </Link>
            <p className="mt-2.5 max-w-xs text-[1.0625rem] leading-snug text-muted-foreground">
              {footer.disclaimer}
            </p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={heading}>{column.title}</h2>
              <ul>
                {column.links.map(({ href, name }) => (
                  <li key={href}>
                    <Link href={href} className={link}>
                      {name}
                    </Link>
                  </li>
                ))}
                {column.title === nav.clear ? (
                  <li>
                    <LocaleToggle className={link} />
                  </li>
                ) : null}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-8 text-base text-muted-foreground">
          {footer.copyright}. {footer.madeBy}.
        </p>
      </div>
    </footer>
  );
}
