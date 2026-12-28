import type { Locale } from "@finance/core/i18n/locale";
import type { GuideRubrique } from "@/lib/guide-list";
import { blogCopyFr } from "@/components/marketing/blog-copy.fr";

/**
 * The words around « Le blog »: its index, a guide's frame, and the door to
 * Entraide. The guides themselves are in
 * `content/guides/`, in French. `{minutes}` and `{date}` are filled in where
 * the words are used.
 */
export interface BlogCopy {
  meta: { title: string; description: string };
  /** Under the page's name. */
  intro: string;
  rubriques: Record<GuideRubrique, string>;
  minutes: string;
  updated: string;
  frenchOnly: string;
  toc: string;
  next: string;
  disclaimer: string;
  question: {
    heading: string;
    /** Under the guides: Entraide, in a sentence. */
    body: string;
    enter: string;
    /** Under one guide. */
    unclear: string;
    ask: string;
    write: string;
  };
}

export const blogCopy: BlogCopy = {
  meta: {
    title: "The blog",
    description:
      "Practical guides to understand your money in France: the reading day, the month's close, the PEA, CTO, assurance-vie and PER.",
  },
  intro:
    "What goes on in your accounts, told the way you would tell a friend. Nobody here will say what to buy.",
  rubriques: { mois: "Your month", placements: "Your investments" },
  minutes: "{minutes} min",
  updated: "updated {date}.",
  frenchOnly: "Written in French only.",
  toc: "In this guide",
  next: "Next guide",
  disclaimer:
    "This guide tells you how things work. What you do with them is up to you.",
  question: {
    heading: "A question?",
    body: "Someone has probably been there before you. In Entraide, people who use Pluclair answer one another.",
    enter: "Go to Entraide",
    unclear:
      "Something unclear, or not quite right? Tell us: that is how the guides get better.",
    ask: "Ask in Entraide",
    write: "Write to us",
  },
};

export function blogCopyFor(locale: Locale): BlogCopy {
  return locale === "en" ? blogCopy : blogCopyFr;
}
