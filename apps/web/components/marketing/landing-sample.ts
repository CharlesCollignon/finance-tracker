import type { AskChatTool } from "@finance/core/ask-chat";
import type { Locale } from "@finance/core/i18n/locale";
// Relative, where the rest of this tree writes `@/components/...`. The two
// `@finance/core` imports above are erased as types, so this is the module's
// only runtime edge, and keeping it a sibling path is what lets a test runner
// load the file with no knowledge of the app's `@` alias. The French words
// and the figures they belong to are one unit; a path that says so is not a
// worse path.
import { landingSampleFr } from "./landing-sample.fr";
import type { CategoryType } from "@finance/core/types/database";
import type { WealthPoint } from "@finance/core/wealth-history";

/** A realistic month of made-up data, reused consistently across every
 * page of the site so the numbers agree with each other (the calendar's dots
 * are the same rows as the list, etc). Year/month are fixed so the calendar
 * grid renders identically regardless of when this is viewed. */
export const landingSample = {
  monthLabel: "March 2026",
  year: 2026,
  month: 3,
  /** Everything recorded leaving in March so far — what the Journal's « Sorties » adds up. */
  spent: 1953,
  /**
   * The part of `spent` that is spending: the expenses alone, without what
   * went to savings and the PEA — what « Dépensé » and « Où c'est parti »
   * count. `spendByCategory` sums to it.
   */
  expenses: 1453,
  /** The latest few, with their day in words. */
  transactions: [
    {
      name: "Acme Corp",
      meta: "Salary",
      dayLabel: "3 Mar",
      amount: 3200,
    },
    {
      name: "Landlord",
      meta: "Rent",
      dayLabel: "5 Mar",
      amount: -850,
    },
    {
      name: "Carrefour",
      meta: "Groceries",
      dayLabel: "8 Mar",
      amount: -64.2,
    },
    {
      name: "Emergency fund",
      meta: "Savings",
      dayLabel: "12 Mar",
      amount: -150,
    },
    {
      name: "PEA DCA",
      meta: "Investments",
      dayLabel: "13 Mar",
      amount: -50,
    },
    {
      name: "Electricity",
      meta: "Utilities",
      dayLabel: "Today",
      amount: -64.8,
    },
  ],
  /**
   * The whole of March up to today, latest first, as the Journal lists it:
   * the page's calendar, its list and its categories are these rows. They
   * come to `expenses` and to `spendByCategory`, with what is set aside
   * beside them, and `bearingMonth.curve` is what they do to the account.
   */
  ledger: [
    { day: 19, name: "Electricity", meta: "Utilities", amount: -64.8 },
    { day: 18, name: "Bookshop", meta: "Leisure", amount: -28 },
    { day: 17, name: "Train ticket", meta: "Transport", amount: -86 },
    { day: 15, name: "Market", meta: "Groceries", amount: -42 },
    { day: 15, name: "Netflix", meta: "Subscriptions", amount: -15 },
    { day: 14, name: "Le Bistrot", meta: "Eating out", amount: -96 },
    { day: 13, name: "PEA DCA", meta: "Investments", amount: -50 },
    { day: 12, name: "Emergency fund", meta: "Savings", amount: -150 },
    { day: 10, name: "Monoprix", meta: "Groceries", amount: -112 },
    { day: 10, name: "Free", meta: "Internet", amount: -30 },
    { day: 8, name: "Carrefour", meta: "Groceries", amount: -64.2 },
    { day: 7, name: "Pharmacy", meta: "Health", amount: -14.3 },
    { day: 6, name: "PEA DCA", meta: "Investments", amount: -50 },
    { day: 5, name: "Landlord", meta: "Housing", amount: -850 },
    { day: 3, name: "Acme Corp", meta: "Salary", amount: 3200 },
    { day: 2, name: "Florist", meta: "Presents", amount: -12.7 },
    { day: 1, name: "Pizzeria", meta: "Eating out", amount: -38 },
  ],
  today: 19,
  /** What comes back every month. `id` is the half no language touches. */
  templates: [
    {
      id: "salary",
      name: "Salary",
      amount: 3200,
      type: "income" as CategoryType,
    },
    {
      id: "rent",
      name: "Rent",
      amount: -850,
      type: "expense" as CategoryType,
    },
    {
      id: "pea-dca",
      name: "PEA DCA",
      amount: -50,
      type: "investment" as CategoryType,
    },
    {
      id: "netflix",
      name: "Netflix",
      amount: -15,
      type: "expense" as CategoryType,
    },
    {
      id: "emergency-fund",
      name: "Emergency fund",
      amount: -150,
      type: "savings" as CategoryType,
    },
    {
      id: "internet",
      name: "Internet",
      amount: -30,
      type: "expense" as CategoryType,
    },
    {
      id: "health",
      name: "Health insurance",
      amount: -64,
      type: "expense" as CategoryType,
    },
  ],
  /**
   * What the templates come to in March, as `rollUpRecurring` sums them: the
   * DCA's four Fridays make 200 €, and what is left each month is the income
   * less the other three.
   */
  rollup: {
    income: 3200,
    expense: 959,
    savings: 150,
    investment: 200,
    left: 1891,
  },
  /**
   * Placements: the three wallets the sample person keeps, each worth
   * `value` for `invested` paid in. They sum to `portfolio`.
   */
  wallets: [
    { id: "pea" as const, value: 6800, invested: 6000 },
    { id: "cto" as const, value: 4200, invested: 3800 },
    { id: "crypto" as const, value: 1480, invested: 1200 },
  ],
  /** The day the PEA was opened, which starts its five-year clock. */
  pea: { openedOn: "2022-06-14" },
  /** The crypto wallet, in bitcoin: its 1,480 € at 80,000 € a coin. */
  btc: 0.0185,
  portfolio: 12480,
  /**
   * The current account on the 19th of the sample month: what is on it
   * (`onHand`), and what it should hold on the 31st once what is due has
   * gone out and come in (`free`), which is where `bearingMonth.curve` ends.
   */
  bearing: { onHand: 2410, free: 2030 },
  /**
   * The current account day by day, a `[day, balance]` pair where it moves:
   * 875 € on the 1st, the salary on the 3rd, then down to `bearing.onHand`
   * today, and planned from tomorrow to `bearing.free` on the 31st, with
   * 620 € going out and 240 € coming in.
   */
  bearingMonth: {
    curve: [
      [1, 875],
      [2, 862],
      [3, 4062],
      [5, 3212],
      [6, 3162],
      [7, 3148],
      [8, 3084],
      [10, 2942],
      [12, 2792],
      [13, 2742],
      [14, 2646],
      [15, 2589],
      [17, 2503],
      [18, 2475],
      [19, 2410],
      [20, 2360],
      [22, 2210],
      [25, 2146],
      [27, 2096],
      [28, 1790],
      [30, 2030],
      [31, 2030],
    ] as [number, number][],
  },
  /**
   * The close of the month before this one — February, read on the reading
   * day in March. Deliberately a reconciled close rather than a baseline:
   * a baseline has nothing to show, and the whole point of the section it
   * feeds is the figure a baseline cannot produce yet.
   *
   * February's own flows, and that is the correction rather than a detail.
   * The close panel used to draw its two middle rows from `income` and
   * `spent` at the top of this file, which are March's and which March is
   * nineteen days into: the panel headed "How it adds up" added up to
   * €5,427 beside a closing balance of €4,906, under a headline claiming
   * €218 of unrecorded spending. A panel that promises to show the
   * arithmetic disproved the figure it was there to prove.
   *
   * The names below are the domain's. `recordedIn` is `flows.income`,
   * `recordedOut` is what `recordedOutflow()` returns — expenses at face
   * value, plus what was set aside, plus what left for a broker — and
   * `setAside` is the savings-and-transfers part of that outflow, which is
   * the part that stayed the reader's money and so the part `kept` adds
   * back. Every derived figure follows from them by the arithmetic
   * `buildMonthClose` does, and `landing-sample.test.ts` runs the real
   * function over these inputs and asserts each one:
   *
   *   unrecorded = opening + in − out − closing = 4180 + 3200 − 2256 − 4906
   *   kept       = (closing − opening) + setAside = 726 + 350
   *   keptRate   = kept / in = 1076 / 3200
   *
   * `recordedIn` is 3,200 because the salary template pays that every month
   * and is the only income there is — February's own figure, which happens
   * to equal March's rather than being borrowed from it. `recordedOut` is a
   * whole month where March's 1,953 is nineteen days of one, and `setAside`
   * is 150 to the emergency fund plus four Friday DCAs of 50, which is what
   * February held.
   */
  close: {
    monthLabel: "February 2026",
    openingBalance: 4180,
    recordedIn: 3200,
    recordedOut: 2256,
    setAside: 350,
    closingBalance: 4906,
    unrecorded: 218,
    unrecordedCap: 260,
    kept: 1076,
    keptRate: 33.6,
  },
  /**
   * « Il vous reste » on the 19th: the accounts (`bearing.onHand`), less the
   * charges still due before the salary on 3 April (`charges`), less the
   * margin’s share of those fifteen days (`marge`): 2,410 − 620 − 140 = 1,650,
   * and 1,650 over the fifteen days to the 2nd is 110 a day.
   */
  leftToSpend: {
    balance: 2410,
    charges: 620,
    marge: 140,
    amount: 1650,
    perDay: 110,
    through: "2026-04-02",
  },

  /**
   * Two exchanges in « Questions », as the conversation draws them: what
   * the model looked at, then its Markdown answer. `{name}` is a figure the
   * page writes in the reader’s currency: `spent` is the groceries figure
   * the written read quotes, `before` February's by the same day, `housing`
   * the largest category, `pace` March at this rate over its 31 days.
   */
  questions: {
    exchanges: [
      {
        question: "How much did I spend on groceries this month?",
        steps: ["month", "categories"] as AskChatTool[],
        answer:
          "**{spent}** since the start of March. That’s {gap} less than in February on the same day, when you were at {before}.\n\n- It’s what costs you most after housing ({housing}).\n- At this pace, March would end around {pace}.",
      },
      {
        question: "What is my biggest subscription?",
        steps: ["recurring"] as AskChatTool[],
        answer:
          "Netflix, at **{netflix}** a month. It’s also the only one, and over a year that makes {netflixYear}.",
      },
    ],
    figures: {
      spent: 218,
      before: 241,
      gap: 23,
      housing: 850,
      pace: 356,
      netflix: 15,
      netflixYear: 180,
    },
  },

  /**
   * The shared space of the sample couple: the two of them by initial, the
   * sample person first, and what the joint account paid this month.
   */
  together: { members: ["A", "B"], spent: 1120 },

  /**
   * Immobilier: a studio the sample person lets — they rent their own home,
   * as the ledger's « Loyer » says. Net value is `value` less `owed`.
   */
  property: {
    name: "Studio, Lyon 7e",
    value: 168000,
    high: 177000,
    owed: 112400,
    /** The sales nearby the estimate rests on. */
    market: { sales: 38 },
  },

  /** Where the month's spending went, largest first. Sums to `expenses`. */
  spendByCategory: [
    { label: "Housing", amount: 850 },
    { label: "Groceries", amount: 218 },
    { label: "Transport", amount: 86 },
    { label: "Utilities", amount: 65 },
    { label: "Everything else", amount: 234 },
  ],
};

/* ------------------------------------------------------------------ wealth */

/**
 * The sample person's wealth at the end of each month since January 2020,
 * what Patrimoine draws: savings put by until a studio is bought in June
 * 2021 with most of them, the loan going down and the flat going up since,
 * and the PEA opened a year later (`pea.openedOn`). The last point is the
 * sample month's own: the Livret A of the Plan's sample, the property less
 * what is owed, and `portfolio`. Made up, but by a rule, so it reads as a
 * life rather than as noise.
 */
export function sampleWealth(): WealthPoint[] {
  const months = 75;
  const bought = 17;
  const opened = 29;
  // What the studio gained over the loan's own payments, year after year.
  const gains = [0, 4100, 8800, 12200, 11500, 13100, 15600];
  return Array.from({ length: months }, (_, index) => {
    if (index === months - 1) {
      const savings = SAMPLE_LIVRET;
      const property =
        landingSample.property.value - landingSample.property.owed;
      const investments = landingSample.portfolio;
      return {
        on: "2026-03-19",
        savings,
        property,
        investments,
        total: savings + property + investments,
      };
    }
    const year = 2020 + Math.floor(index / 12);
    const day = new Date(Date.UTC(year, (index % 12) + 1, 0)).getUTCDate();
    const swing = Math.sin(index * 0.9) * 0.03 + Math.sin(index * 0.37) * 0.05;
    const since = index - bought;
    const savings = Math.round(
      since < 0 ? 9800 + index * 940 : 1300 + since * 27.6,
    );
    const property =
      since < 0
        ? null
        : Math.round(
            22000 +
              since * 309 +
              gains[Math.floor(since / 9)]! +
              (since % 9) * 60,
          );
    const investments =
      index < opened
        ? null
        : Math.round((900 + (index - opened) * 257.5) * (1 + swing));
    return {
      on: `${year}-${String((index % 12) + 1).padStart(2, "0")}-${day}`,
      savings,
      property,
      investments,
      total: savings + (property ?? 0) + (investments ?? 0),
    };
  });
}

/** What the sample's Livret A holds, and the most one may (its ceiling). */
export const SAMPLE_LIVRET = 2900;
export const SAMPLE_LIVRET_ROOM = 22950 - SAMPLE_LIVRET;

/* --------------------------------------------------------------- languages */

/**
 * The sample month in one language.
 *
 * The figures come from `landingSample` in both, and only the words are
 * swapped. Written out as explicit spreads rather than a generic deep merge:
 * the arrays have to stay index-aligned with
 * the numbers beside them, which a clever recursion would hide and a plain
 * list of assignments cannot.
 */
export function landingSampleFor(locale: Locale) {
  if (locale === "en") {
    return landingSample;
  }

  const fr = landingSampleFr;
  return {
    ...landingSample,
    monthLabel: fr.monthLabel,
    transactions: landingSample.transactions.map((row, index) => ({
      ...row,
      ...fr.transactions[index],
    })),
    templates: landingSample.templates.map((row, index) => ({
      ...row,
      ...fr.recurring[index],
    })),
    ledger: landingSample.ledger.map((row, index) => ({
      ...row,
      ...fr.ledger[index],
    })),
    close: { ...landingSample.close, ...fr.close },
    property: { ...landingSample.property, ...fr.property },
    questions: {
      ...landingSample.questions,
      exchanges: landingSample.questions.exchanges.map((exchange, index) => ({
        ...exchange,
        ...fr.questions.exchanges[index],
      })),
    },
    spendByCategory: landingSample.spendByCategory.map((row, index) => ({
      ...row,
      label: fr.spendByCategory[index] ?? row.label,
    })),
  };
}
