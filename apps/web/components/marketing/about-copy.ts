import type { Locale } from "@finance/core/i18n/locale";
import { aboutCopyFr } from "@/components/marketing/about-copy.fr";

/**
 * Every word on the about page: who makes Pluclair, why, what it costs, and
 * how to try the beta.
 *
 * Written in the first person, by the owner, and held to the site's three
 * rules (`landing-copy.ts`), with two more that this page needs:
 *
 *   Only what is true and checkable. The dates in the run are the
 *   repository's own (the first commit, the merges that opened each part);
 *   no invented figure, user count or quote.
 *
 *   "Free" is said exactly. Pluclair is free; the one option is paid to its
 *   own service, never to Pluclair, and its price sits beside the word —
 *   French consumer law treats a "free" that hides a cost as misleading
 *   (Code de la consommation, L121-4).
 */

export const ABOUT_HREF = "/a-propos";

/** The repository, public: anyone can read what the app does with data. */
export const SOURCE_URL = "https://github.com/CharlesCollignon/finance-tracker";

export interface AboutCopy {
  meta: { title: string; description: string };
  hero: {
    status: string;
    titleLines: string[];
    intro: string;
    portraitAlt: string;
  };
  /** Lit word by word as it is read, like the landing's promise. */
  why: string;
  letter: { heading: string; paragraphs: string[]; signature: string };
  hats: {
    heading: string;
    intro: string;
    items: { title: string; body: string }[];
  };
  run: {
    heading: string;
    note: string;
    items: { date: string; title: string; body: string }[];
  };
  bill: {
    heading: string;
    intro: string;
    rows: { label: string; detail: string; amount: string }[];
    totalLabel: string;
    footnote: string;
  };
  beta: {
    heading: string;
    body: string;
    download: string;
    web: string;
    openApp: string;
    write: string;
    source: string;
  };
}

export const aboutCopy: AboutCopy = {
  meta: {
    title: "About",
    description:
      "Charles Collignon, an engineering manager in Paris, built Pluclair to see where the money goes. Free, in open beta.",
  },

  hero: {
    status: "Open beta, on Android and the web",
    titleLines: ["Hello,", "I’m Charles."],
    intro:
      "I’m an engineering manager, somewhere between product and design, at a macroeconomics start-up in Paris. And on the side, I build Pluclair.",
    portraitAlt:
      "Charles Collignon, smiling, holding up a can outside a convenience store",
  },

  why: "I didn’t make Pluclair to earn money. I made it to find out where mine goes.",

  letter: {
    heading: "Why Pluclair",
    paragraphs: [
      "I wanted to see in one place what comes in, what goes out, what I set aside and what I invest. And to be able to check, every month, that it all agrees with my bank. So I built it.",
      "I use it every day, with my own accounts. It’s still the best way I know to find out what works, and what gets on your nerves.",
      "Pluclair has nothing to sell you. No ads, no product slipped in front of you, and your data is sold to nobody. If it helps you see more clearly, it has done its job.",
    ],
    signature: "Charles",
  },

  hats: {
    heading: "Three trades, one app",
    intro:
      "By day, I get engineers, product and design working together. On Pluclair, I’m all three.",
    items: [
      {
        title: "Engineering",
        body: "A website, a phone app, and a single place where the sums are done. The figure you read on your phone is the one on your computer.",
      },
      {
        title: "Product",
        body: "Mostly, deciding what stays out. No score, no ads, nothing to buy. And what stays in has to be useful, or it goes.",
      },
      {
        title: "Design",
        body: "One colour a page, one large figure, and nothing blinking for your attention.",
      },
    ],
  },

  run: {
    heading: "It all began on a 15 June",
    note: "More than 1,200 changes to the code since then, and you can read every one of them on GitHub.",
    items: [
      {
        date: "15 June",
        title: "The first line of code",
        body: "A dashboard, a few categories, and the entries that come back every month.",
      },
      {
        date: "23 July",
        title: "The phone app",
        body: "The same account, in your pocket.",
      },
      {
        date: "11 August",
        title: "It finally has a name",
        body: "Pluclair, because the idea was to see things more clearly.",
      },
      {
        date: "2 September",
        title: "Closing the month",
        body: "The month is held up against the balance at the bank, and what slipped through shows up.",
      },
      {
        date: "2 October",
        title: "Property",
        body: "A home, its loans, and the share of it that is already yours.",
      },
      {
        date: "9 October",
        title: "As a couple",
        body: "A shared space for the joint account, and each keeps their own.",
      },
      {
        date: "10 October",
        title: "Questions",
        body: "You ask where the money goes, and you keep digging from there.",
      },
      {
        date: "13 October",
        title: "Your bank statements",
        body: "A PDF, a file, even a screenshot, and the month fills itself in.",
      },
      {
        date: "28 December",
        title: "Three pages",
        body: "Month, Wealth and Ahead. All of Pluclair, redrawn to fit in them.",
      },
      {
        date: "Today",
        title: "Still at it",
        body: "Pluclair is open to everyone, free, and still being built.",
      },
    ],
  },

  bill: {
    heading: "The bill",
    intro:
      "Pluclair is free. The only thing paid for separately is an AI of your choice, if you want one, and that never goes through me.",
    rows: [
      {
        label: "Pluclair",
        detail: "The website, the app, everything they do",
        amount: "€0",
      },
      {
        label: "An AI, if you want one",
        detail:
          "On your own OpenRouter account, with Mistral, ChatGPT or Claude",
        amount: "a few cents a question",
      },
    ],
    totalLabel: "What Pluclair takes",
    footnote:
      "No commission: those cents go to OpenRouter, and Pluclair never sees them.",
  },

  beta: {
    heading: "Your turn",
    body: "It’s a beta: everything works, I use it every day, and things are still moving. If something is off, write to me. I’m the one who reads it.",
    download: "Download for Android or iPhone",
    web: "Start on the web",
    openApp: "Open Pluclair",
    write: "Write to me",
    source: "Read the code on GitHub",
  },
};

export function aboutCopyFor(locale: Locale): AboutCopy {
  return locale === "en" ? aboutCopy : aboutCopyFr;
}
