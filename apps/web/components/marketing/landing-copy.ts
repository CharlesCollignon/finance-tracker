import type { Locale } from "@finance/core/i18n/locale";
import { landingCopyFr } from "@/components/marketing/landing-copy.fr";
import {
  FEATURE_SLUGS,
  FEATURES_BASE,
} from "@/components/marketing/feature-slugs";

/**
 * Every word on the marketing site.
 *
 * Kept in one file because the voice only holds if it can be read in one
 * sitting. Three rules it is worth restating whenever this is edited:
 *
 *   Write for someone who is not in finance. Short sentences, everyday
 *   words, one concrete example per idea — "the groceries, the dinner out" —
 *   and the app's own names for its screens, so the page and the app agree.
 *
 *   Say the mechanism, not the benefit. "Copy the balance your bank shows"
 *   is checkable; "effortless clarity" is not, and a reader who has been sold
 *   to before can tell the difference in about a second.
 *
 *   Never promise what the app does not do. What is not open to everyone yet
 *   — the mobile app until a store or the site's own APK has it —
 *   is said once, under "Coming soon", in the future tense, and nowhere in
 *   the present (the owner's call, October 2026). The bank connection opened
 *   to everyone in October 2026 and closed again on the 13th, when
 *   open-banking.io said its customers may not hand their access to an app
 *   like Pluclair: it is the owner's alone, and the site offers it nowhere.
 */

export const landingCopy = {
  hero: {
    /** Split so the line breaks are a choice rather than whatever the box does. */
    titleLines: ["Your money,", "clearer", "every month"],
    /**
     * Not on the page: its description for search engines, link previews and
     * `/llms.txt`.
     */
    tagline:
      "Income, spending, savings and investments in one place. What repeats writes itself in each month, and once a month Pluclair checks against your bank to find what slipped through.",
    lead: "Most of us know roughly what we earn. What we spend, a good deal less. Pluclair puts your accounts, your savings and your investments in one place, and shows you every month what slipped by without you seeing it go.",
    note: "It’s free, with no card to give and no bank to connect.",
    /** The words on the hero's phone, the app's own. */
    phone: {
      label: "The app, to try",
      planned: "Planned for {date}: {amount}",
      onAccount: "of which {amount} in the current account",
      between: "In 10 years, in today’s euros, between {low} and {high}",
      tiles: ["Calendar", "Categories", "Detail", "Search"],
      left: "Left each month",
      spending: "Spending",
      savings: "Savings",
      investments: "Investments",
      rest: "Left",
      links: ["The Plan", "Recurring"],
    },
  },

  /** The month in four gestures, each with the scene that goes with it. */
  how: {
    heading: "How it works",
    steps: [
      {
        title: "Note it",
        body: "On your way out of Carrefour, you type €64.20. Pluclair remembers that means groceries, and you’re done. Don’t feel like typing? Give it your bank’s statement.",
      },
      {
        title: "Let it repeat",
        body: "The rent, the salary, Netflix: you write them once and they come back on their own, month after month. If a subscription quietly goes up, you’ll know.",
      },
      {
        title: "Check it",
        body: "Once a month, you copy the balance your bank shows. Pluclair compares, and tells you how much left without a trace. Cash, a coffee, a forgotten card: it shows in the end.",
      },
      {
        title: "Ask",
        body: "“Where has my money gone since January?” Ask it the way it comes to you. The AI of your choice goes through your figures and answers in sentences.",
      },
    ],
    note: {
      name: "Expense",
      where: "Where",
      shop: "Carrefour",
      like: "Same as last time:",
      categories: ["Groceries", "Eating out", "Transport", "Home"],
      statement: "Or your bank’s statement, as it is:",
    },
    repeat: { name: "Left each month", day: "the {day}" },
    check: {
      drag: "Drag the balance: the gap is what nobody wrote down.",
    },
    ask: {
      question: "How much did I spend on groceries this month?",
      answer:
        "{spent} so far in March. That’s {gap} less than in February on the same day, when you were at {before}.",
      more: "It’s also your second-largest spending, right after housing.",
      note: "The figures are worked out by Pluclair, the sentences by the AI. It runs on your own account: Mistral, ChatGPT or Claude.",
    },
  },

  /**
   * « Il vous reste »: the figure the Android widget and Questions give, put
   * together on the page the way the app works it out: the accounts, less
   * the charges due before the next pay, less a margin for what is never
   * written down. The figures are the sample month's (`landing-sample.ts`,
   * `leftToSpend`).
   */
  figure: {
    heading: "What you really have left",
    title: "You have, until {date}",
    perDay: "so {amount} a day",
    balance: "This is what your bank shows",
    less: "Less the charges until {date}",
    yours: "Yours",
    charges: "Charges until {date}",
    marge: "Margin for the unrecorded",
    body: "Your bank’s balance doesn’t say everything: the rent may not have gone out yet. Pluclair takes off what has to leave before your next pay, keeps a little margin for what we always forget to write down, and gives you the rest. It’s a subtraction, not advice.",
    spend: "Note a spend, the figure follows. Try it:",
    spends: [
      { name: "Groceries", amount: 64 },
      { name: "Restaurant", amount: 31 },
      { name: "Cinema", amount: 18 },
      { name: "Train ticket", amount: 72 },
    ],
  },

  /** Patrimoine: the curve since 2020, and the three cards under it. */
  wealth: {
    heading: "Wealth",
    at: "Wealth, end of {month}",
    body: "A savings account here, a PEA there, a loan slowly going down: apart, they don’t tell you much. Together, they’re how far you’ve come. Prices update on their own, and no order ever leaves from here.",
    curve: "Your wealth month by month since 2020",
    cards: {
      savings: {
        name: "Savings",
        say: "The money you could take out tomorrow morning.",
        livret: "Livret A",
        monthly: "Set aside each month",
        room: "Room still left",
      },
      property: {
        name: "Property",
        say: "The part of the studio that is really yours, once the loan is taken off.",
        sales: "From {count} sales nearby",
        owed: "Still to repay",
      },
      investments: {
        name: "Investments",
        say: "What you have, and what you gained on it.",
        pea: "PEA",
        cto: "Brokerage account",
        crypto: "Crypto",
      },
    },
  },

  never: {
    heading: "Three things Pluclair will never do",
    items: [
      {
        title: "Touch your money",
        body: "Not a transfer, not a payment. Pluclair isn’t even linked to your bank.",
      },
      {
        title: "Decide for you",
        body: "No marks, no lectures. You have the figures and where they come from, and the rest is up to you.",
      },
      {
        title: "Sell you something",
        body: "It’s free and there are no ads. Your data is sold to nobody, and you delete it all whenever you like.",
      },
    ],
  },

  /** The Plan's figure at five horizons, on the sample person's accounts. */
  ahead: {
    inOneYear: "And in a year?",
    inYears: "And in {count} years?",
    oneYear: "1 year",
    years: "{count} years",
    between: "in today’s euros, between {low} and {high}",
    chart:
      "The middle trajectory, and the range where eight starts in ten end up",
    past: "Nobody knows the future, and neither does Pluclair. But we do know the past: your accounts are replayed on everything the markets have been through since 1970, the good years and the crashes alike.",
    reading:
      "The big figure is the middle start, and eight starts in ten end up within the range. Set a little more aside each month and the curve moves. Nothing leaves your accounts for all that.",
  },

  /** The rest, one at a time: a name to press, a phrase and two sentences. */
  around: {
    heading: "And everything around it",
    items: [
      {
        id: "together",
        name: "For two",
        title: "The joint account, and yours",
        body: "You share the joint account, its charges, the home. The rest of your money, the other one never sees.",
        link: "See the shared space",
      },
      {
        id: "questions",
        name: "Questions",
        title: "Ask in your own words",
        body: "“How many restaurants this month?” The AI of your choice answers with Pluclair’s figures, on your own account.",
        link: "See Questions",
      },
      {
        id: "year",
        name: "Your year",
        title: "Twelve months, read again in January",
        body: "Every January, your year in a few figures. To keep for yourself, or to share as an image.",
        link: "",
      },
      {
        id: "search",
        name: "Search",
        title: "Every month at once",
        body: "When was that dentist again? A shop, an amount, a category, and all your months answer.",
        link: "",
      },
      {
        id: "alerts",
        name: "The Monday recap",
        title: "Your week, in one notification",
        body: "A word on Monday about the week gone by. And another before an overdraft, rather than after.",
        link: "",
      },
      {
        id: "privacy",
        name: "Hide",
        title: "Blurred in one tap",
        body: "On the train or at the office, one tap blurs every amount. Scroll back up: it’s done here too.",
        link: "",
      },
      {
        id: "rules",
        name: "Your rules",
        title: "Always file here",
        body: "Say once where the canteen goes, and it will always go there. Your rules come before anything Pluclair learned.",
        link: "",
      },
      {
        id: "receipts",
        name: "The receipt",
        title: "One payment, two categories",
        body: "Groceries and a present on the same receipt? Cut the payment into parts, and keep the receipt behind it.",
        link: "",
      },
      {
        id: "operations",
        name: "Dividends and fees",
        title: "What goes on inside each account",
        body: "A sale, a dividend, a fee: you note them, or hand over your broker’s export. Realised gains are counted by year.",
        link: "",
      },
      {
        id: "rhythms",
        name: "Every rhythm",
        title: "Every quarter, or in three goes",
        body: "The insurance falls twice a year, the sofa is paid in three goes, the electricity varies. Your recurring entries follow.",
        link: "",
      },
      {
        id: "palette",
        name: "Cmd+K",
        title: "One shortcut for everything",
        body: "On the computer, two keys to add, ask or go anywhere. Type an amount and the expense opens already filled in.",
        link: "",
      },
    ],
  },

  /** The worries a first visit has, answered plainly. Anchored as #questions. */
  faq: {
    heading: "Your questions",
    items: [
      {
        question: "Does it cost anything?",
        answer:
          "No. Pluclair is free, and you aren’t asked for a card. One thing alone is paid for, and never to Pluclair: if you want the AI to write your reads or answer your questions, it goes through your own OpenRouter account. You choose Mistral, ChatGPT or Claude there, and each answer costs a few cents.",
      },
      {
        question: "Do I need to connect my bank?",
        answer:
          "No, and Pluclair connects to no bank. You note your transactions yourself, or import the statement your bank gives you (CSV, Excel, OFX, PDF…). Once a month you copy the balance shown on your account, and that is all the close needs.",
      },
      {
        question: "Can Pluclair touch my money?",
        answer:
          "No, never. It can make neither a transfer nor a payment, and it is linked to no bank.",
      },
      {
        question: "Where does my data go?",
        answer:
          "It stays on servers in Europe, behind your login. Nobody else can read it, except the one person you invite yourself into a shared space. Nothing is sold, and the day you want to delete everything, you delete everything.",
      },
      {
        question: "What does the AI see?",
        answer:
          "Only the figures of the page you ask it to read, or those your question needs: totals, category names, the lines of your investments, and your question as you typed it. Never your name, your email or your bank details. And as long as you ask for nothing, nothing is sent.",
      },
      {
        question: "Can we use it as a couple?",
        answer:
          "Yes. You invite the other one into a shared space for the joint account, and you both see what you share. Each of you keeps a personal space beside it that the other never sees, and you choose how the joint spending splits.",
      },
      {
        question: "Can I look round before creating an account?",
        answer:
          "Yes, with “Try the demo”: Pluclair opens on nine months of a made-up budget, with its recurring entries, its investments and its closes. Look at everything, you can’t break it, and it is rebuilt every night for the current month.",
      },
      {
        question: "Can I hide my figures in public?",
        answer:
          "Yes, one tap blurs every amount on screen. Handy on the train.",
      },
      {
        question: "Can I bring my broker’s statement too?",
        answer:
          "Yes. On each investment account, “Operations” reads your broker’s export (a CSV or a spreadsheet): what you bought or sold, the dividends, the fees. You see it all before it is added, and nothing is added twice. Analyse then gives the dividends and the realised gains by year, first in first out.",
      },
    ],
  },

  finalCta: {
    headingLines: ["Start", "with this", "month"],
    body: "A salary, a rent, and whatever you remember. It takes a few minutes, and the rest will come as the days go by.",
    phones: "On Android and iPhone",
  },

  pages: [
    {
      id: "bearing",
      title: "Overview",
      body: "Where you stand today, and how the month will end.",
      utility:
        "“How much do I have left?” It’s the first thing anyone wants to know. You open Pluclair and there it is, in large print: what is in your account now, and what will be there at the end of the month, once the rent and the rest have gone out.",
      steps: [
        {
          title: "Two figures, no more",
          body: "Today’s balance, and the one at the end of the month. The second is no prediction: it’s your balance, less what you know you’ll pay, plus what you’re expecting.",
        },
        {
          title: "The month at a glance",
          body: "One line, day after day: solid up to today, dotted after. You see at once the day things will get a little tight.",
        },
        {
          title: "Where it went",
          body: "The month’s spending by category, from the largest to the smallest. Press one, and you see the purchases inside it.",
        },
        {
          title: "What’s waiting for you",
          body: "A balance to copy, a line to confirm: when Pluclair needs you, it says so at the top of the page. The rest of the time, it leaves you alone.",
        },
      ],
    },
    {
      id: "ledger",
      title: "Ledger",
      body: "Everything that comes in and goes out, on a calendar, as a list or by category.",
      utility:
        "This morning’s coffee, the salary, last week’s train: it’s all there, whether you wrote it down, it comes back on its own every month, or it came with your bank’s statement.",
      steps: [
        {
          title: "It suggests, you decide",
          body: "File your bakery under Groceries twice, and the next time Pluclair suggests it. If it gets it wrong, you correct it, and it remembers.",
        },
        {
          title: "Or bring your statement",
          body: "The file your bank gives you, as it is: CSV, Excel, OFX, PDF… What is already written down isn’t added twice, and you have a month to undo an import.",
        },
        {
          title: "Always file here",
          body: "The canteen is always Eating out? Say it once. Every line with those words will go there, before anything Pluclair learned.",
        },
        {
          title: "One payment, two categories",
          body: "Groceries and a birthday present on the same receipt? Cut the payment into parts, and keep the receipt behind it. If you’ve connected an AI, it can read it for you.",
        },
      ],
    },
    {
      id: "charges",
      title: "Recurring",
      body: "The salary, the rent, the subscriptions: written once, added every month.",
      utility:
        "The rent goes out on the 5th, Netflix on the 15th, the insurance twice a year. Write them once, and they add themselves on the day, without you having to think about it.",
      steps: [
        {
          title: "At their own rhythm",
          body: "Every month, every quarter, some months only, or in three goes. The electricity is never the same? Give an estimate, and correct it when the bill comes.",
        },
        {
          title: "Added on the day",
          body: "Each one arrives as an ordinary line you can change. If you’ve already corrected it by hand, Pluclair doesn’t touch it again.",
        },
        {
          title: "A month without",
          body: "The gym closes in August? Skip that one, and only that month goes without it. The next ones come back as usual.",
        },
        {
          title: "The rent went up",
          body: "You change the amount once, and every month ahead follows. The current month moves only if you say so.",
        },
      ],
    },
    {
      id: "plan",
      title: "Plan",
      body: "Where your accounts could go, from what markets really did.",
      utility:
        "What if you carried on like this? Pluclair takes your accounts as they are, and replays them on everything the markets have been through since 1970. You see where it could lead in one year, ten or thirty, in today’s euros.",
      steps: [
        {
          title: "Hundreds of starts",
          body: "January 1970, February 1970, and so on: every month is a possible start. The big figure is the middle one, eight starts in ten end up within the range, and the worst one is named too.",
        },
        {
          title: "The accounts behind it",
          body: "Under the curve, each account: what is in it, what you put in every month, what its history returned. Change a figure and the curve follows.",
        },
        {
          title: "Your milestones",
          body: "€10,000, €50,000, €100,000: the round amounts your savings will pass, and roughly when.",
        },
        {
          title: "Your cushion",
          body: "If your income stopped tomorrow, how many months would your savings pay the rent and the rest? You sleep better knowing.",
        },
      ],
    },
    {
      id: "wallets",
      title: "Investments",
      body: "PEA, life insurance, brokerage, crypto: what you have, and what is inside.",
      utility:
        "A PEA here, a life insurance there, a little crypto: you note what you have, once, and the prices do the rest. There is no link to a broker, and no order ever leaves from here.",
      steps: [
        {
          title: "Your holdings, side by side",
          body: "All your accounts in a single list: what each holding is worth, what you gained on it, and what its price did on its own side. Two percentages people often mix up.",
        },
        {
          title: "What is inside",
          body: "Two funds can hold the same companies without telling you. Pluclair opens them up: the countries, the sectors, the fees, and where your money really is.",
        },
        {
          title: "Dividends, sales and fees",
          body: "You note them, or hand over your broker’s export. You see everything before it is added, and realised gains are counted by year.",
        },
        {
          title: "Ask for a second look",
          body: "The AI of your choice reads it all through and says what it notices. It writes no figure of its own, and only names funds from a fixed list.",
        },
      ],
    },
    {
      id: "property",
      title: "Property",
      body: "What your home is worth, what is left to repay, and the part that is yours.",
      utility:
        "It’s often the largest thing we own, and the one we look at least. Pluclair estimates your home from the sales around it, follows the loan month by month, and tells you the part that is really yours.",
      steps: [
        {
          title: "Add it once",
          body: "The address, the price you paid, the date, the loan. The monthly payment joins your recurring entries on its own, and your month already counts it.",
        },
        {
          title: "What it is worth",
          body: "An estimate from the sales recorded nearby, with the range it sits in. You know your street better? Put in your own figure.",
        },
        {
          title: "Since you bought",
          body: "Your purchase price, carried quarter by quarter by the area’s price index. You see what it has gained, or what it has lost.",
        },
        {
          title: "For two",
          body: "Did you buy together? Each of you sees their part, the one written on the deed.",
        },
      ],
    },
    {
      id: "month-close",
      title: "Month close",
      body: "One balance to copy, and you see what left without being written down.",
      utility:
        "Once a month, Pluclair asks you a single question: how much is in your account? It compares that with what you wrote down, and shows you what left without anyone noting it.",
      steps: [
        {
          title: "Pick your day",
          body: "The same every month, whichever suits you. Not necessarily the last: with a deferred debit card, the month’s purchases haven’t gone through yet.",
        },
        {
          title: "Copy one balance",
          body: "Just the one, what your bank shows that day. The first time is a starting point, and everything after is measured from there.",
        },
        {
          title: "See what was missing",
          body: "What left without being written down, what you really kept, and whether that’s usual for you. Nobody writes everything down, and that’s fine.",
        },
        {
          title: "A figure, not a mark",
          body: "Pluclair doesn’t say whether it’s good or bad. It says how much, and leaves you to do what you like with it.",
        },
      ],
    },
    {
      id: "month-read",
      title: "Written reads",
      body: "A few sentences about your month. The words are the AI’s, the figures are Pluclair’s.",
      utility:
        "Figures are good. A few sentences saying what stands out are often clearer. The AI of your choice reads your month and writes it up for you, and every amount comes from Pluclair, never from the AI.",
      steps: [
        {
          title: "When you ask",
          body: "A read is written when you press, never behind your back: on the month, on a category, or on your investments.",
        },
        {
          title: "What it noticed",
          body: "Observations first, suggestions apart, under their own heading. You always know what is a fact and what is an idea.",
        },
        {
          title: "A few cents",
          body: "It runs on your own OpenRouter account, with Mistral, ChatGPT or Claude, as you like. You pay for the model, never for Pluclair.",
        },
        {
          title: "It ages, and says so",
          body: "When your figures have moved enough, the read tells you it is out of date. Ask for a new one, or don’t.",
        },
      ],
    },
    {
      id: "questions",
      title: "Questions",
      body: "Ask in your own words, the AI of your choice answers with your figures.",
      utility:
        "Ask the way you’d ask a friend who has your accounts in front of them. The AI of your choice looks through your months, your categories, your savings or your loans, and answers you in sentences.",
      steps: [
        {
          title: "Your own way",
          body: "“Where does my money go?”, then “And compared with last year?” The conversation remembers what has just been said.",
        },
        {
          title: "Figures that are checked",
          body: "You see what it looks at as it goes. Sums go through Pluclair, and a figure it can’t find in your data is underlined in dots.",
        },
        {
          title: "It explains, and sells nothing",
          body: "It compares, it simulates, it tells you what a PEA is. It will never tell you which investment to buy.",
        },
        {
          title: "On your own account",
          body: "You connect an OpenRouter account once, and choose Mistral, ChatGPT or Claude. A question usually costs a few cents, and conversations are erased after 30 days.",
        },
      ],
    },
    {
      id: "together",
      title: "Shared space",
      body: "The joint account for two, and your own money, which stays yours.",
      utility:
        "The rent, the groceries, the holidays: those are shared. The rest is yours. Invite the other one into a shared space for the joint account, and each of you keeps your own beside it, which the other never sees.",
      steps: [
        {
          title: "A link, and that’s it",
          body: "You send a link, the other one joins you. The joint account’s transactions go into the shared space, rather than into either of your months.",
        },
        {
          title: "Me, or shared",
          body: "One tap to go from your money to the money you share. Each line says who added it.",
        },
        {
          title: "Who owes what",
          body: "Half and half, or according to what each of you earns: you set it. Pluclair counts what each has paid against their share, month by month.",
        },
        {
          title: "The home too",
          body: "A home bought together, its charges, the month’s close: what belongs to both lives in one place, and either of you can look after it.",
        },
      ],
    },
  ],

  /**
   * Each feature page's own hands-on part: a heading, a line saying what to
   * do, and the words its demo needs. The figures are the demos' own, in
   * `feature/demos/`.
   */
  demos: {
    bearing: {
      heading: "Move through the month",
      hint: "Slide through the days: the balance follows, and what is still to go out melts away.",
      dayLabel: "Day of the month",
      day: "On {date}",
      leaving: "Still to go out",
      end: "At the end of the month",
    },
    ledger: {
      heading: "It files itself",
      hint: "Tap a shop: Pluclair finds its category, the way it did last time.",
      shops: [
        { shop: "Carrefour", category: "Groceries" },
        { shop: "SNCF", category: "Transport" },
        { shop: "Le Bistrot", category: "Eating out" },
        { shop: "Netflix", category: "Subscriptions" },
      ],
      views: {
        heading: "One month, three ways",
        hint: "The same lines each time. The calendar for the days it gets tight, the list to find one again, the categories to see where it went.",
        tabs: ["Calendar", "List", "By category"],
      },
    },
    charges: {
      heading: "The month fills itself",
      hint: "Scroll: the salary, the rent, Netflix, each lands on its day.",
      left: "What is left, once it has all gone out",
    },
    "month-close": {
      heading: "What slipped through the net",
      hint: "Drag the balance your bank shows: the gap is what nobody wrote down.",
      expected: "What your rows say",
      bank: "What your bank shows",
      gap: "Left without being noted",
      none: "It’s all there, nothing was forgotten",
    },
    "month-read": {
      heading: "The figures are yours",
      hint: "Press an amount to see where it comes from. The AI picks the words, Pluclair puts in the figures.",
      sentence:
        "A rather quiet month. Groceries are at {groceries} with twelve days to go, the rent hasn’t moved, still {housing}, and you keep a margin of {marge} for what you forget to write down.",
      sources: {
        groceries: "Your groceries in March",
        marge: "The margin you set",
        housing: "The rent, on the 5th of every month",
      },
      from: "This amount comes from",
    },
    plan: {
      heading: "What if you put in a little more?",
      hint: "Pick a date, move what you put aside each month, and watch the curve change its mind.",
      note: "The accounts are made up, the arithmetic is the app’s. And the past promises nothing.",
    },
    wallets: {
      heading: "A fund, cut open",
      hint: "You think you are buying the whole world. See where the money of an MSCI World ETF really goes.",
      countriesTab: "Countries",
      sectorsTab: "Sectors",
      countries: [
        "United States",
        "Japan",
        "United Kingdom",
        "Canada",
        "France",
        "Elsewhere",
      ],
      sectors: [
        "Technology",
        "Financials",
        "Health",
        "Industrials",
        "Consumer",
        "Everything else",
      ],
      envelopes: {
        heading: "Every envelope has its rules",
        hint: "Draw a card: what Pluclair follows for you, and what tax takes in 2026.",
        inApp: "In Pluclair",
        tax: "Tax, in 2026",
        items: {
          pea: {
            name: "PEA",
            full: "Share savings plan",
            badge: "{ceiling}",
            badgeLabel: "ceiling on payments",
            inApp:
              "How much more you can pay in, and the date of your five years. The ceiling counts what you put in, not what it is worth today.",
            tax: "After five years, no income tax on the gains: only social contributions, {rate}.",
            paidIn: "Paid in",
            of: "of {ceiling}",
            left: "{amount} to go before the ceiling",
            clock: "Five years",
            opened: "Opened on {date}",
          },
          av: {
            name: "Life insurance",
            full: "Euro funds and unit-linked funds",
            badge: "8 years",
            badgeLabel: "to its tax break",
            inApp:
              "Funds with a price follow it on their own. For a euro fund, you note its value from time to time. The Plan estimates what is left after tax.",
            tax: "After eight years, {allowance} of gains a year free of income tax ({couple} for a couple), then {rate}. Social contributions stay at {social}.",
            progress: "Year {count} of eight",
            allowance: "of gains a year free of income tax, once it is eight",
            couple: "{amount} for a couple",
          },
          cto: {
            name: "CTO",
            full: "Ordinary brokerage account",
            badge: "Any currency",
            badgeLabel: "priced in euros",
            inApp:
              "Shares and funds from anywhere: their prices arrive in euros, whatever the currency, and update on their own.",
            tax: "No ceiling, and no years to wait. In exchange, a flat {rate} on gains and dividends.",
            quotes: ["A US share", "A UK share", "A Swiss share"],
          },
          per: {
            name: "PER",
            full: "Retirement savings plan",
            badge: "Deductible",
            badgeLabel: "from your taxable income",
            inApp:
              "What you paid in and what it is worth today. The Plan estimates what is left after tax.",
            tax: "Payments come off your taxable income, within the ceiling printed on your tax notice. The money stays in until retirement, bar a few exceptions such as buying your home.",
            paid: "Paid in, {year}",
            total: "over the year",
          },
          crypto: {
            name: "Crypto",
            full: "Bitcoin",
            badge: "BTC",
            badgeLabel: "noted in bitcoin",
            inApp:
              "You note your bitcoins once, and their value in euros follows the price.",
            tax: "{rate} on gains, and nothing in a year when your sales come to {exemption} or less.",
            flip: "Flip the coin",
            price: "1 BTC = {price}",
          },
          livret: {
            name: "Livret A",
            full: "And the other livrets",
            badge: "{rate}",
            badgeLabel: "a year, tax-free",
            inApp:
              "Each livret’s balance, rate and ceiling, and the interest it should pay this year.",
            tax: "No tax at all on a Livret A, an LDDS or an LEP. Payments stop at the ceiling: {ceiling} for a Livret A.",
            balance: "Balance",
            interest: "{amount} of interest a year",
          },
        },
      },
    },
    property: {
      heading: "The part that is yours",
      hint: "Every payment gives you a little more of it. Move through the years of the loan to see how far.",
      yours: "Yours",
      owed: "Still owed",
      year: "In {year}",
    },
    questions: {
      heading: "Ask it your way",
      hint: "Three questions, and what the AI answers with the figures of a made-up person. Pick one.",
      third: "How much do I have left?",
      thirdAnswer: "You have {left} until {date}, so {perDay} a day.",
    },
    together: {
      heading: "Half and half, or not",
      hint: "You don’t earn the same? Drag, and each of you sees their part of the joint spending.",
      spent: "Joint spending this month",
    },
  },

  /** The header, its menu and the footer's columns. */
  nav: {
    app: "The app",
    appPages: "The app, page by page",
    menu: "Menu",
    close: "Close",
    site: "The site",
    clear: "In plain words",
    download: "Download",
    nouveautes: "What's new",
    blog: "Blog",
    entraide: "Entraide",
    about: "About",
    questions: "Your questions",
    /** Over a feature page’s neighbours. */
    tour: "Carry on the tour",
    families: {
      month: {
        title: "Month",
        say: "Where you stand, and how the month will end.",
      },
      wealth: {
        title: "Wealth",
        say: "Everything you have built, in one place.",
      },
      ahead: {
        title: "Ahead",
        say: "What repeats, and where your accounts are going.",
      },
      everywhere: {
        title: "Everywhere",
        say: "What serves on all three pages.",
      },
    },
  },

  footer: {
    copyright: "© 2026 Pluclair",
    madeBy: "Made in Paris by Charles Collignon",
    disclaimer:
      "No investment advice, no ads. Pluclair never touches your money.",
  },

  cta: {
    getStarted: "Get started",
    signIn: "Sign in",
    goToDashboard: "See where you stand",
    /** The header's button, where the line above does not fit. */
    openShort: "Open",
    /** Beside « Commencer », when a demo account is configured. */
    tryDemo: "Try the demo",
  },
} as const;

export type LandingPageId = (typeof landingCopy.pages)[number]["id"];

/* --------------------------------------------------------------- languages */

/**
 * Widen the literal types `as const` gives the English copy.
 *
 * The `as const` is load-bearing above — `LandingPageId` is derived from it,
 * and those ids are routes. But it also makes every sentence its own type,
 * which no translation can satisfy. This maps the shape back to plain strings
 * so another language can be checked against it: same keys, same nesting,
 * different words.
 */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : { -readonly [K in keyof T]: Widen<T[K]> };

/** One feature page's prose, without the id — which is a route, not copy. */
export type LandingPageCopy = Widen<
  Omit<(typeof landingCopy.pages)[number], "id">
>;

/** Everything on the site except the feature pages. */
export type LandingCopySections = Widen<Omit<typeof landingCopy, "pages">>;

/**
 * The copy for one language, in the shape every consumer already expects.
 *
 * The ids live once, in the English array, and each language supplies only
 * the prose against them. That is what stops a translation from inventing a
 * route or dropping a page: `Record<LandingPageId, …>` will not compile
 * without all seven, and none of them can name an eighth.
 */
export function landingCopyFor(locale: Locale) {
  if (locale === "en") {
    return landingCopy as unknown as LandingCopySections & {
      pages: ((typeof landingCopy.pages)[number] & { id: LandingPageId })[];
    };
  }

  const { pages, ...sections } = landingCopyFr;
  return {
    ...sections,
    // Ordered by the English array rather than by the record's own keys, so
    // the feature nav and the previous/next links keep one order across both
    // languages.
    pages: landingCopy.pages.map((page) => ({
      id: page.id,
      ...pages[page.id],
    })),
  };
}

export type LocalisedLandingCopy = ReturnType<typeof landingCopyFor>;

export function isLandingPageId(slug: string): slug is LandingPageId {
  return landingCopy.pages.some((page) => page.id === slug);
}

export function featureHref(id: LandingPageId): string {
  return `${FEATURES_BASE}/${FEATURE_SLUGS[id]}`;
}

/** The page a `/fonctionnalites/<slug>` address names, or null. */
export function featureIdOfSlug(slug: string): LandingPageId | null {
  return (
    landingCopy.pages.find((page) => FEATURE_SLUGS[page.id] === slug)?.id ??
    null
  );
}

export function getLandingPage(id: LandingPageId, locale: Locale = "en") {
  const page = landingCopyFor(locale).pages.find((entry) => entry.id === id);
  if (!page) {
    throw new Error(`Unknown landing page: ${id}`);
  }
  return page;
}
