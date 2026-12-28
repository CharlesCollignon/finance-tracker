import type { MessageTree } from "../t";
import { removalEn } from "./removal.en";
import { planPhoneEn } from "./plan-phone.en";
import { mixEn } from "./mix.en";
import { planWebEn } from "./plan-web.en";
import { futurePlanEn } from "./future-plan.en";
import { trajectoryEn } from "./trajectory.en";
import { accountsEn } from "./accounts.en";
import { placementsWebEn } from "./placements-web.en";
import { placementsPhoneEn } from "./placements-phone.en";
import { moreScreensEn } from "./more-screens.en";
import { formPickersEn } from "./form-pickers.en";
import { reviewScreensEn } from "./review-screens.en";
import { planScreenEn } from "./plan-screen.en";
import { homeScreenEn } from "./home-screen.en";
import { actionsEn } from "./actions.en";
import { propertyEn } from "./property.en";
import { spaceEn } from "./space.en";
import { askEn } from "./ask.en";
import { rulesEn } from "./rules.en";
import { paletteEn } from "./palette.en";
import { monthShareEn } from "./month-share.en";
import { eventsEn } from "./events.en";
import { demoEn } from "./demo.en";
import { listenerEn } from "./listener.en";

/**
 * What the app says, in English.
 *
 * This file is the source language and therefore also the schema: `./fr` is
 * annotated with `Messages`, which is `typeof en`, so a French translation
 * that is missing a key or has grown one of its own is a type error rather
 * than a surprise on a screen nobody was looking at. That is also why there
 * is no `as const` here — the leaves have to widen to `string` for another
 * language to be assignable to them.
 *
 * Grouped by what the words are for rather than by which file uses them,
 * following the precedent set by the marketing copy in
 * `apps/web/components/marketing/landing-copy.ts`: copy holds its voice only
 * if it can be read in one sitting, and a thousand flat keys sorted
 * alphabetically cannot be read at all. A group is expected to grow until it
 * is worth splitting; it is not expected to mirror the module layout.
 *
 * Messages with a `{ one, other }` shape are plural forms — see
 * `pluralCategory` in `../t` for which form a count selects, and note that
 * French puts zero in the singular, which is why these cannot be ternaries at
 * the call site.
 */
export const en = {
  /**
   * The five surfaces, and the Ledger's three views.
   *
   * The same words the phone's tab bar uses, so the two cannot drift — see
   * `apps/web/lib/navigation.ts` for why there are five of them.
   *
   * Two of these are the same word in French. "Charges" already means a
   * recurring cost, and "Plan" a plan; leaving them is the translation, not
   * the absence of one.
   *
   * **Before renaming a surface, read the rest of this comment.** Copy that
   * names a screen outlives the screen, and it is never found by grepping
   * for the key — the sentence spells the old name out, in prose, in two
   * languages, in a file nobody associates with navigation. Three separate
   * sweeps have now each found instances the one before it could not see,
   * and the reason is always the same: the sweeper knew the name being
   * retired *this week* and not the ones retired before it.
   *
   * So the list, read out of the history of this file's two sources
   * (`apps/web/lib/navigation.ts` and `apps/mobile/src/app/(tabs)/_layout.tsx`).
   * Every name either has carried and no longer does:
   *
   * - **Dashboard** → Home → Month → (retired; `/bearing` answers it now)
   * - **Home** → Month → (retired). Web's `/dashboard` label until `e49abd7`,
   *   the phone's tab title from `9c67bfe` until `7dea42d`.
   * - **Month** → (retired). The one this plan deleted.
   * - **Money**, **Transactions**, **Transaction** → Ledger
   * - **Recurring** → Charges. The route is still `/recurring`, which is why
   *   this one hides so well.
   * - **Planning** → Plan
   * - **History**, **Calendar** → views inside the Ledger, not destinations
   * - **Settings** — never in either nav, and hardcoded in both clients'
   *   account menus anyway. A name the app never had is as findable as one
   *   it used to have, and only by reading.
   *
   * The paths are not the list: `/dashboard`, `/recurring`, `/budgets`,
   * `/transactions` and `/investments` all outlived the words above, so
   * matching on the route finds nothing.
   */
  /** « Nouveautés » on the phone: its screen, the sheet after an update, the new-APK banner. */
  nouveautes: {
    title: "What's new",
    all: "All",
    kindNew: "New",
    kindBetter: "Improved",
    kindFixed: "Fixed",
    fresh: "New for you",
    soon: "Coming soon",
    more: "More",
    less: "Less",
    onSite: "See it on the site",
    back: "Back",
    whatsNewTitle: "What's new",
    whatsNewIntro: "Since your last version:",
    whatsNewAll: "See everything",
    whatsNewClose: "Close",
    updateTitle: "A new version is out",
    updateBody: "Version {version} of Pluclair is ready to download.",
    updateLater: "Later",
    reactLove: "Love it",
    reactUseful: "Useful",
    reactFinally: "At last!",
    reactWant: "I want this",
    reactFailed: "Not saved. Try again.",
  },

  nav: {
    yearReview: "Your year",
    bearing: "Overview",
    ledger: "Ledger",
    charges: "Recurring",
    plan: "Plan",
    wallets: "Investments",
    property: "Property",
    profile: "Profile",
    ledgerList: "List",
    ledgerCalendar: "Calendar",
    ledgerByCategory: "By category",
    walletsPositions: "Accounts",
    walletsAnalysis: "Analysis",
    walletsLookThrough: "What's inside",

    /** The count on a destination that has things waiting behind it. */
    waiting: "{count} waiting",
    /** The name of the bar of surfaces, for screen readers. */
    main: "Main navigation",
    /**
     * « Console »'s command bar: a field that opens the palette, where an
     * amount and a word add an entry and a name goes to a page.
     */
    command: "Add « 23.45 groceries », search, or go to…",
    /** « Console »'s line under its surfaces: how the shortcuts work. */
    shortcuts: "G then a letter goes to a surface.",
    /** « Nouveautés », in the account menus of both apps. */
    nouveautes: "What's new",
    /** How many changes this account has not seen yet. */
    nouveautesUnseen: "{count} new",
    /** Entraide, the community, in the phone's account menu. */
    entraide: "Entraide",
    /** The control that folds a surface's views away, and unfolds them. */
  },

  /**
   * Page titles.
   *
   * The five surfaces are named by `nav.*` and not repeated here, because the
   * page heading and the nav item must be the same word — they were not, and
   * that was a bug rather than a style: the loading skeletons said
   * "Transactions", "Recurring" and "Budgets" where their own pages said
   * "Ledger", "Charges" and "Plan", so every navigation flashed one name and
   * settled on another.
   */
  pages: {
    categories: "Categories",
    import: "Import",
    bank: "Bank",
  },

  /**
   * The settings screen, which is the same screen twice.
   *
   * Web and phone render the same sections in the same order from the same
   * `ListRow` shape, so they share these words. Where the two genuinely
   * differ they say so: the notifications footer is about this browser on one
   * and about this phone on the other, because that is the truth on each.
   */
  profile: {
    noName: "No name yet",
    notSet: "Not set",
    accountSection: "Account",
    name: "Name",
    displayName: "Display name",
    namePlaceholder: "Your name",
    saving: "Saving…",
    save: "Save",
    email: "Email",
    signedInWith: "Signed in with",
    moneySection: "Money",
    moneyFooter: "Currency changes the symbol, not the amounts.",
    categories: "Categories",
    currency: "Currency",
    securitySection: "Security",
    securityFooterWeb:
      "Passwordless sign-in, bound to this site and stored on your device.",
    appUnlock: "App unlock",
    unlockWithBiometrics: "Unlock with biometrics",
    passkeys: "Passkeys",
    notificationsSection: "Notifications",
    notificationsFooterWeb:
      "The first switch is for this browser only. The others apply on all your devices.",
    notificationsFooterMobile:
      "The first switch is for this phone only. The others apply on all your devices.",
    onThisPhone: "On this phone",
    helpSection: "Help",
    feedback: "Send feedback",
    feedbackHint: "A bug, an idea: an email is enough.",
    feedbackSubject: "Feedback on Pluclair",
    feedbackBody: "What happened, or what you miss:\n\n\n\n— {about}",
    feedbackNoMail: "No email app on this device: write to {email}.",
    dataSection: "Data",
    audience: "Audience measurement",
    audienceHint:
      "The days you open Pluclair, and on the web the pages viewed, never naming you. No amounts, no shops.",
    deleteAllData: "Delete all data",
    deleteConfirmLabel: "Type DELETE to confirm",
    deleteConfirmPlaceholder: "Type DELETE",
    deleting: "Deleting…",
    deleteAllMyData: "Delete all my data",
    deleteAccount: "Delete account",
    deleteMyAccount: "Delete my account",
    /** What a server action that reported nothing in particular means. */
    saved: "Saved",
    notificationsOff: "Notifications off",
    onThisBrowser: "On this browser",
    pushChecking: "Checking…",
    pushNotConfigured: "Not available here yet",
    pushUnavailable: "Not available here",
    pushUnsupported: "This browser can't receive notifications.",
    pushInstallFirst:
      "On iPhone and iPad, add Pluclair to your home screen first — Safari only allows notifications for installed apps.",
    pushBlocked:
      "Notifications are blocked for this site in your browser settings.",
    pushNotAllowed: "Notifications were not allowed.",
    pushRefused: "This browser refused the notification subscription.",
    notificationsOn: "Notifications on",
    remindersOnly:
      "Reminders on. This build can't receive nudges from your bank.",
    dataDeleted: "Data deleted",
    deleteAccountUnavailable:
      "Deleting the account is not possible from the phone yet. Delete your data above, then write to us.",
    biometricsUnavailable: "Not on this device",
    biometricsGrace: "Asked after {minutes} minutes away",
    biometricsNeedsSetup: "Set up in system settings",
    /* What each of the two destructive rows takes with it. */
    wipeBlurb:
      "Transactions, recurring templates, positions and categories. Your account stays.",
    closeBlurb: "Permanent. Everything above goes with it.",
    /**
     * Why the row below is inert on a deployment that cannot do it.
     *
     * Operational rather than conversational, and translated anyway: it is
     * on screen, and a French reader meeting one English paragraph in the
     * middle of their settings learns that the translation is partial.
     */
    deleteNeedsServiceKey:
      "Account deletion requires SUPABASE_SERVICE_ROLE_KEY on the server (local: .env.local, production: Vercel env vars).",
  },

  /**
   * The passkey list inside the Security section.
   *
   * What a passkey is gets said by the section's own footer, so these are
   * only the words the list itself needs: what it looks like empty, what an
   * unnamed key is called, and when each one was added.
   */
  biometric: {
    unlockTitle: "Unlock",
    unlockBody: "Use Face ID or your fingerprint to open Pluclair.",
    unlockPrompt: "Unlock Pluclair",
    enablePrompt: "Enable biometric unlock",
    waiting: "Waiting…",
    cancelLabel: "Cancel",
    cancelled: "Cancelled.",
    failed: "Biometric unlock failed.",
    couldNotUnlock: "Could not unlock.",
    needsSetup: "Set up Face ID or a fingerprint in system settings first.",
    couldNotEnable: "Could not enable biometric unlock.",
  },
  reminders: {
    channelName: "Reminders",
    dueTomorrowTitle: "{name} tomorrow",
    dueTodayTitle: "{name} today",
    dueBody: "{amount} is due.",
    monthOpenTitle: "A new month starts",
    monthOpenBody: "Your recurring entries are already in it. See what's left.",
  },
  passkeys: {
    none: "No passkeys yet.",
    unnamed: "Passkey",
    added: "Added {date}",
    working: "Please wait…",
    add: "Add passkey",
    removeBody: "Remove {name}? You can add it again later.",
    failed: "Passkey request failed.",
    unsupported: "Passkeys are not available on this device.",
    cancelled: "Passkey prompt was cancelled.",
  },

  /**
   * The Ledger: searching, filtering and selecting.
   *
   * The three plural ternaries this replaces read `count === 1 ? "transaction"
   * : "transactions"`, which is untranslatable twice over — French puts zero
   * in the singular, and it agrees the participle with the noun ("supprimée",
   * "supprimées"). Both forms have to be written out.
   */
  ledger: {
    csv: {
      date: "Date",
      category: "Category",
      type: "Type",
      amount: "Amount (EUR)",
      note: "Note",
    },
    emptyTitle: "Nothing recorded this month",
    emptyBody:
      "Add what happened. The charges you set up fill each month in on their own.",
    otherMonths: {
      one: "In other months · {count}",
      other: "In other months · {count}",
    },
    otherMonthsMore: {
      one: "+{count} more — narrow the search to find it",
      other: "+{count} more — narrow the search to find them",
    },
    searchPlaceholder: "Search a shop, a category, an amount…",
    searchLabel: "Search transactions",
    filterByAccount: "Filter by account",
    allAccounts: "All accounts",
    filterByCategory: "Filter by category",
    filterTransactions: "Filter transactions",
    allCategories: "All categories",
    showWhen: "What the list shows",
    showPast: "Past",
    showUpcoming: "Upcoming",
    selectDone: "Done",
    select: "Select",
    clearAll: "Clear all",
    selectAll: "Select all",
    exportCsv: "Export these transactions as CSV",
    importCsv: "Import a CSV or OFX statement",
    /** The phone's toolbar button that opens the dropdowns and the actions. */
    optionsToggle: "Filters and actions",
    filtersOn: {
      one: "{count} filter on",
      other: "{count} filters on",
    },
    exportShort: "Export",
    importShort: "Import",
    exportNothing: "Nothing to export for this view",
    noMatchTitle: "No matching transactions",
    noMatchBody: "Try another search or filter.",
    entryCount: {
      one: "{count} transaction",
      other: "{count} transactions",
    },
    /**
     * The same line under a filter, which states two numbers.
     *
     * `count` is how many are showing, because that is the number the French
     * noun agrees with — "1 transaction sur 5". English pluralises on the
     * total instead, so both its forms are identical, the way
     * `importer.alreadyInLedger` already carries two identical forms for a
     * split French needs and English does not.
     */
    shownOfTotal: {
      one: "{count} of {total} transactions",
      other: "{count} of {total} transactions",
    },
    exported: {
      one: "Exported {count} transaction",
      other: "Exported {count} transactions",
    },
    /* The Ledger's own totals strip, which describes what is on screen. */
    in: "In",
    out: "Out",
    clearFilters: "Clear filters",
    /* What a row's own control is called, for a reader who cannot see it. */
    selectRow: "Select {name}",
    editRow: "Edit {name}",
    /** Stands in when a move's target category cannot be named. */
    theNewCategory: "the new category",
    deleted: {
      one: "{count} transaction deleted",
      other: "{count} transactions deleted",
    },
    moved: {
      one: "{count} transaction moved to {name}",
      other: "{count} transactions moved to {name}",
    },
    /* The phone's Ledger adds a few of its own. */
    add: "Add",
    addTransaction: "Add transaction",
    importCsvShort: "Import CSV",
    clearSearch: "Clear search",
    allTypes: "All types",
    restore: "Restore",
    restored: "{name} is back in the month",
    addedForToday: "{name} added for today",
    skippedCount: {
      one: "{count} recurring entry skipped this month",
      other: "{count} recurring entries skipped this month",
    },
    skippedBody: "Taken out of this month. Put one back to count it again.",
    review: "Review",
    fillThisMonth: "Fill this month",
    editHint: "Tap to edit · long-press to repeat today",
    needsCategory: {
      one: "{count} transaction needs a category",
      other: "{count} transactions need a category",
    },
    needsCategoryAction: {
      one: "{count} transaction needs a category. Review",
      other: "{count} transactions need a category. Review",
    },
    repeatTitle: "Repeat this today?",
    repeatBody: "Adds another {category} of {amount} dated today.",
    repeatConfirm: "Add for today",
    /**
     * A charge's occurrence still to come, drawn from its template rather
     * than stored. A word as well as a muted row: the dimming alone does not
     * say which of the row's meanings it carries.
     */
    planned: "Coming up",
    /**
     * An occurrence whose day has come that the bank has not brought yet:
     * still owed, though its date is behind — « pas encore passé ».
     */
    awaited: "Not through yet",
    /**
     * Rows « C'est arrivé ? » asks about, which are answered on the Bearing:
     * the line in the Ledger that leads there.
     */
    toConfirm: {
      one: "{count} movement to confirm on Overview",
      other: "{count} movements to confirm on Overview",
    },
    receivedOn: "Received on {date}",
    paidOn: "Debited on {date}",
    recurringEntry: "Recurring entry",
    /** The strip above the list: the month, then each of its weeks. */
    sortNewest: "Newest first",
    sortOldest: "Oldest first",
    sortFlip: "Reverse the date order",
  },

  /** Bringing a bank statement in from a file, step by step. */
  /** Importing a bank statement, with no bank connection (Phase 1). */
  statements: {
    heading: "Import a statement",
    inviteTitle: "Your transactions, without typing them",
    inviteBody:
      "Import the file your bank gives: Pluclair files what it knows, and you check the rest.",
    inviteDismiss: "Not now",
    intro:
      "Drop the file your bank gives you, as it is. Pluclair reads it, recognises what it already knows, and keeps only the transactions, never the file.",
    drop: "Drop your bank's file here",
    dropping: "Let go to read it",
    dropAnywhere: "Drop the statement to import it",
    choose: "Choose a file",
    formats: "CSV, Excel, OFX, QIF, CAMT, MT940, CFONB, PDF — or a screenshot",
    pasteHint:
      "Or copy the table of transactions on your bank's website and paste it here.",
    where: "Where is my bank's export?",
    wherePick: "Your bank",
    otherBank: "Another bank",
    openSite: "Open {bank}'s website",
    reading: "Reading the file…",
    lines: { one: "{count} transaction", other: "{count} transactions" },
    period: "from {from} to {to}",
    onDay: "on {day}",
    statementOf: "{bank} statement",
    statement: "Statement",
    accountKnown: "Already known",
    accountPick: "Which account is it?",
    accountNew: "A new account",
    accountName: "Its name",
    accountMine: "My account",
    signQuestion: "These amounts are",
    signOut: "Spending",
    signIn: "Money in",
    known: { one: "{count} already there", other: "{count} already there" },
    matched: {
      one: "{count} matched with what you entered",
      other: "{count} matched with what you entered",
    },
    filed: {
      one: "{count} filed on its own",
      other: "{count} filed on their own",
    },
    waiting: { one: "{count} to review", other: "{count} to review" },
    likelyTyped: {
      one: "{count} probably entered already, to confirm",
      other: "{count} probably entered already, to confirm",
    },
    left: {
      one: "{count} left out, a transfer between your accounts",
      other: "{count} left out, transfers between your accounts",
    },
    savingsKept:
      "A savings account gives its balance: its transactions stay out of the Journal.",
    ignoredKept: "Not followed: nothing from it goes in.",
    import: "Import",
    importing: "Importing…",
    added: {
      one: "{count} transaction imported",
      other: "{count} transactions imported",
    },
    addedWaiting: {
      one: "{count} waits in « Review »",
      other: "{count} wait in « Review »",
    },
    nothingNew: "Nothing new: this statement was already here.",
    review: "Check them",
    undo: "Undo this import",
    undone: "Import undone.",
    undoTooLate: "An import can be undone for 30 days.",
    another: "Import another file",
    nextFile: {
      one: "Next file ({count} more)",
      other: "Next file ({count} more)",
    },
    history: "Your imports",
    undoneTag: "Undone",
    tooBig: "This file is too big for a statement (over 10 MB).",
    empty: "This file is empty.",
    unreadable:
      "Pluclair cannot read this file. Is it the export your bank gives?",
    xls: "This old Excel format cannot be read yet. Choose CSV, or the newer Excel (.xlsx).",
    pdfReading: "Reading the PDF…",
    pdfUnread: "Pluclair did not recognise the transactions in this PDF.",
    scanned: "This is a picture: Pluclair cannot take the text out of it on its own.",
    locked:
      "This PDF is locked with a password. Open it and save a copy without one (Print, then « Save as PDF »), or take your bank's CSV export instead.",
    tooBigToSend:
      "This file is over 3 MB: take a shorter period, or a lighter screenshot.",
    imageKind: "This picture cannot be read: send it as PNG or JPEG.",
    scanTitle: "Have your AI read it?",
    scanBody:
      "Your AI account can read this statement with Mistral, on its servers in Europe: the file is sent to it once, for this reading only, and Pluclair does not keep it. Every line read waits for you in « Review ».",
    scanCost: "A few cents, paid by your OpenRouter account.",
    scanGo: "Have Mistral read it",
    scanning: "Mistral is reading your statement…",
    scanningHint: "Up to a minute for a long statement.",
    scanNoAccountBody:
      "To read a picture, Pluclair goes through your own AI account, which is not connected yet.",
    scanNoAccount: "Connect your AI account first to have a picture read.",
    scanBusy: "The AI service is busy: try again in a moment.",
    scanRefused:
      "Your AI account turned the request down: check its connection in Profile.",
    scanNoCredit: "Your OpenRouter account is out of credit.",
    scanFailed:
      "The reading did not come through. Try again, or take your bank's export.",
    readByAi: "Read by Mistral: every line waits for you in « Review ».",
    checkOk: "The statement's balances confirm the reading.",
    checkOff:
      "The statement's balances do not add up (off by {gap}): a page may be missing. Look at the transactions before importing.",
    showLines: "See the transactions read",
    hideLines: "Hide the transactions",
    moreLines: { one: "… and {count} more", other: "… and {count} more" },
    mailTitle: "Your statements by e-mail, on their own",
    mailBody:
      "An address of your own: have your bank's e-mails forwarded there — statements attached and payment alerts. Pluclair reads each one, keeps the transactions and throws the e-mail away.",
    mailStart: "Create my address",
    mailStarting: "Creating…",
    mailAddress: "Your address",
    mailCopy: "Copy",
    mailCopied: "Copied",
    mailShare: "Share",
    mailHow: "To forward your bank's e-mails there",
    mailOther: "Other",
    mailGmail1:
      "In Gmail on a computer: gear → « See all settings » → « Forwarding and POP/IMAP » → « Add a forwarding address », and paste your address.",
    mailGmail2:
      "Gmail sends a confirmation code to that address: it shows here as soon as it arrives, with a button to confirm.",
    mailGmail3:
      "Then « Filters and Blocked Addresses » → « Create a new filter »: in « From », your bank's address (for example @boursobank.com), then « Forward it to » your Pluclair address. Only those e-mails go.",
    mailOutlook1:
      "On outlook.com: gear → « Mail » → « Rules » → « Add new rule ».",
    mailOutlook2:
      "Condition « From »: your bank's address. Action « Forward to »: your Pluclair address.",
    mailOutlook3: "Save: your bank's next e-mails arrive here.",
    mailOther1:
      "In your mail app, create a rule that forwards your bank's e-mails to your Pluclair address.",
    mailOther2:
      "Or forward by hand an e-mail with a statement attached: it imports the same way.",
    mailAlertsTip:
      "Turn on transaction alerts in your bank's online space too: each payment then arrives the same day, and the month's statement confirms it without adding anything twice.",
    mailCodeTitle: "Gmail asks for a confirmation",
    mailCodeBody:
      "Tap « Confirm with Google », or type this code into Gmail's settings.",
    mailCodeConfirm: "Confirm with Google",
    mailListening: "Pluclair is waiting for the first e-mail…",
    mailLast: "Last e-mail received on {day}",
    mailLines: {
      one: "{count} transaction brought",
      other: "{count} transactions brought",
    },
    mailIgnored: {
      one: "{count} e-mail not understood, left aside",
      other: "{count} e-mails not understood, left aside",
    },
    mailRenew: "Change address",
    mailRenewSure: "Confirm: the old one stops working",
    mailStop: "Stop",
    mailStopped: "E-mails are no longer read.",
    mailRestart: "Resume",
    mailUnavailable: "Receiving e-mails is not open yet.",
    mailWaitingTitle: "Arrived by e-mail",
    mailAlerts: {
      one: "{count} alert from {bank}",
      other: "{count} alerts from {bank}",
    },
    mailYourBank: "your bank",
    mailAlertsOf: "{bank} alerts",
    mailArrived: "Arrived on {day}",
    mailPick: "Choose the account",
    mailDismiss: "Set aside",
    columns: "Which column is which? Pluclair could not tell on its own.",
    skipped: {
      one: "{count} line could not be read and is left out.",
      other: "{count} lines could not be read and are left out.",
    },
    mapHeader: "The first row names the columns",
    mapDate: "Date",
    mapLabel: "Wording",
    mapAmount: "Amount",
    mapSplit: "Debit and credit apart",
    mapDebit: "Debit",
    mapCredit: "Credit",
    mapColumn: "Column {n}",
    mapApply: "Read it like this",
  },

  /** The Plan surface: spending caps, savings goals and tags. */
  plan: {
    capRemoved: "Budget removed",
  },

  /**
   * Standing instructions: the form both apps use to write one.
   *
   * The three period names sit here rather than being drawn out of the
   * `recurrence.*` schedule labels above, because those are whole sentences
   * ("Weekly · Monday") and these are the bare words on three buttons. The
   * buttons used to render the raw enum value under a CSS `capitalize`, which
   * is only a translation while the enum happens to be English.
   */
  recurring: {
    /**
     * Whether a template is running.
     *
     * `RecurringView` spelled these two words in English in the JSX, so a
     * French reader got "On"/"Off" in a row where everything else was
     * translated. The marketing mock copied the same literals. One key, said
     * in both places.
     */
    on: "On",
    off: "Off",
    addTitle: "Add recurring",
    editTitle: "Edit recurring",
    addTitleMobile: "Add recurring item",
    editTitleMobile: "Edit recurring item",
    close: "Close",
    category: "Category",
    description: "Description",
    descriptionPlaceholder: "e.g. Netflix, gym membership, monthly ETF buy",
    schedule: "Schedule",
    monthly: "Monthly",
    weekly: "Weekly",
    yearly: "Yearly",
    dayOfMonth: "Day of month",
    dayOfWeek: "Day of week",
    /**
     * The phone's day-of-week field is a number the reader types (1-7),
     * unlike the web's dropdown of real day names — so the label has to say
     * what the numbers mean.
     */
    startsOn: "Starts on",
    endsOn: "Ends on",
    noStartDate: "No start date",
    noEndDate: "No end date",
    amount: "Amount",
    annualAmount: "Annual amount",
    amountType: "Amount type",
    fixedAmount: "Fixed EUR",
    sharesTimesPrice: "Shares × price",
    followsPurchasesNote:
      "Kept by Pluclair: each month, what the DCAs ticked “Paid by the broker transfer” will cost, 5% more on those bought in shares, rounded up to the next €50. Tick or untick them in Recurring.",
    followsPurchasesNow: "Today: {amount}",
    shareCount: "Number of shares",
    wholeSharesOnly: "Enter a whole number of shares",
    estimatedAmount: "Estimated amount",
    fetchingPrice: "Fetching price…",
    /**
     * What a share-priced estimate is made of. The unit belongs to the
     * sentence, so "/ share" is inside the message rather than appended to a
     * formatted figure.
     */
    perSharePrice: "@ {price} / share",
    convertedFrom: "({amount} converted)",
    descriptionOptional: "Description (optional)",
    monthOfYear: "Month",
    advance: "With an advance",
    advanceHint:
      "Type the whole pay above: the advance is saved on its day and the rest on payday, each as a recurring entry.",
    advanceDay: "Day of the advance",
    advanceAmount: "Amount of the advance",
    advanceWord: "Advance",
    amountVaries: "The amount varies",
    amountVariesHint:
      "Pluclair recognises it from half the expected amount up: pay that depends on hours, a benefit, an energy bill. The amount is an estimate.",
    rhythm: "How often",
    rhythmEvery: {
      "1": "Every month",
      "2": "Every 2 months",
      "3": "Every quarter",
      "6": "Every 6 months",
      some: "Some months",
    },
    firstMonth: "Starting in",
    whichMonths: "The months it falls in",
    monthsSpreadNote:
      "Counts as a monthly share in your budget, spread over the year. The full payment is recorded in the months it falls in.",
    /** Same reasoning as `dayOfWeekNumeric`, for the phone's month field. */
    activePeriod: "Active period (optional)",
    activePeriodNote:
      "Leave both empty to run until you stop it. Set both for a fixed instalment plan — a property tax spread over several months, say.",
    saving: "Saving…",
    save: "Save",
    delete: "Delete",
    deleteItem: "Delete recurring item",
    deleteExplanation:
      "Delete this charge? What it wrote for days already past stays in your ledger; anything it wrote ahead of today goes with it.",
    deleting: "Deleting…",
    confirmDelete: "Confirm delete",
    savedHint: "Charge saved",
    updatedHint: "Charge updated",
    deletedHint: "Charge deleted",
    /**
     * Saving a change to a charge already recorded this month.
     *
     * The months ahead always follow — their rows are planned, drawn from the
     * charge — and past months never do. This month is the one genuine
     * question: the rent paid on the 5th was paid at the old amount, unless
     * the change is a correction.
     */
    applyTo: "Apply this change to",
    scopeUpcoming: "Upcoming only",
    scopeUpcomingHint: "What is already recorded ({dates}) stays as it is.",
    scopeThisMonth: "This month too",
    scopeThisMonthHint: "Also updates {dates}.",
    pastMonthsNote: "Past months never change.",
    /**
     * Creating a charge whose day has already passed this month. It starts
     * from the next date to come unless the user says this month's happened.
     */
    startFrom: "Start",
    startNow: "From now on",
    startNowHint: "Its first entry is the next date to come.",
    startThisMonth: "Include this month",
    startThisMonthHint: {
      one: "Also records {dates}, already past.",
      other: "Also records {dates}, already past.",
    },
    brokerDcaNote:
      "Buys at the broker are tracked for visibility but do not reduce your remaining budget.",
    bitstackNote:
      "Fixed EUR weekly buy on Bitstack. Market value on Investments uses your total BTC × live BTC/EUR price.",
    sharesNote:
      "Pick your ETF and share count. Search by name or ISIN (e.g. LU1681043599). The app fetches the live price and computes the EUR amount when saving, and again each time the charge is written into a month.",
    yearlyNote:
      "Counts as a monthly share in your budget (annual ÷ 12). The full payment is recorded once in the due month.",
    /**
     * The two blocks under a fixed-price template that buys something.
     *
     * "DCA" is what these said, and `CONTEXT.md` refuses the word: a
     * standing instruction to buy is a recurring template, and one priced by
     * a share count is a share-priced template. Neither of these is either —
     * they are fixed amounts that happen to buy an instrument — so they say
     * what the money does instead of naming a strategy.
     */
    trackedFund: "Tracked ETF / fund",
    trackedFundNote:
      "A fixed euro charge: pick the ETF it buys. On Investments, enter how many shares you hold altogether for a live market value.",
    bitcoinTitle: "Bitcoin charge",
    bitcoinNote:
      "Each buy converts your euro amount to BTC. Enter your total BTC balance on Investments for a live value.",
  },

  /**
   * Finding an instrument by name or ISIN.
   *
   * An ISIN is twelve characters, which is long enough that a reader is
   * halfway through one before the search has anything to say — hence a line
   * that tells them to keep going rather than an empty list that reads as no
   * match.
   */
  instrument: {
    label: "ETF / fund",
    /** Names the results list for a reader who arrives at it by keyboard. */
    resultsLabel: "Matching instruments",
    searching: "Searching…",
    isinKeepTyping: "An ISIN is 12 characters — keep typing…",
    noResults: "No instruments found. Try a name or a 12-character ISIN.",
  },

  /**
   * Standing charges the statement implies, offered rather than created.
   *
   * Nothing here writes a template — the app proposes and the user agrees —
   * so every word is an offer, and refusing one is a decision the app records
   * rather than a dismissal that lasts until the next page load.
   */
  recurringProposals: {
    lead: {
      one: "{count} charge in your statement looks like it repeats.",
      other: "{count} charges in your statement look like they repeat.",
    },
    everyWeek: "every week",
    everyMonth: "every month",
    everyYear: "every year",
    everyTwoMonths: "every 2 months",
    everyQuarter: "every quarter",
    everySixMonths: "every 6 months",
    monthsExcept: "every month except {months}",
    inMonths: "in {months}",
    inTimes: "paid in {count} instalments",
    inSeveralTimes: "paid in instalments",
    howManyTimes: "In how many instalments?",
    paidSoFar: { one: "{count} instalment already paid", other: "{count} instalments already paid" },
    times: "{count}×",
    severalTimesName: "Paid in instalments",
    seenTimes: { one: "seen {count} time", other: "seen {count} times" },
    accept: "Add",
    refuse: "Not this",
    added: "Added",
  },

  /** The form both apps use to write or edit one transaction. */
  transaction: {
    editTitle: "Edit transaction",
    close: "Close",
    category: "Category",
    amount: "Amount",
    date: "Date",
    note: "Note (optional)",
    notePlaceholder: "Description",
    /** The disabled first option of every category picker. */
    selectCategory: "Select category",
    saving: "Saving…",
    saved: "Transaction saved",
    duplicating: "Duplicating…",
    duplicateToToday: "Duplicate to today",
    /** One payment in several parts (migration 079). */
    split: "Split into parts",
    splitTitle: "Split this payment",
    splitHint:
      "One receipt, several categories: each part becomes a row of its own, and the parts stay one payment.",
    splitPart: "Part {index}",
    splitRemainder: "Still to place: {amount}",
    splitOver: "{amount} too much",
    splitAddPart: "Add a part",
    splitRemovePart: "Remove this part",
    splitSave: "Split",
    splitSaving: "Splitting…",
    splitDone: "Payment split",
    splitTwoParts: "Two parts at least",
    splitTooMany: "Ten parts at most",
    splitMustSum: "The parts must add up to the payment",
    splitMark: "Part of a split payment",
    unsplit: "Put the parts back together",
    unsplitDone: "Payment put back together",
    /** The picture or the PDF behind a row (migration 079). */
    receipt: "Receipt",
    receiptAttach: "Attach a receipt",
    receiptAttaching: "Attaching…",
    receiptAttached: "Receipt attached",
    receiptView: "Open",
    receiptRemove: "Remove",
    receiptRemoved: "Receipt removed",
    receiptMark: "Has a receipt",
    receiptKind: "A picture (JPEG, PNG, WebP) or a PDF",
    receiptTooBig: "10 MB at most",
    receiptRead: "Read the receipt",
    receiptReading: "Reading…",
    receiptReadHint:
      "Your own AI account copies the shop, the day and the total off it. You apply them, or not.",
    receiptReadResult: "{merchant} · {date} · {amount}",
    receiptReadNothing: "Nothing readable on it",
    receiptReadFailed: "The receipt could not be read",
    receiptNoAccount: "Reading a receipt needs your AI account, connected in your profile",
    receiptApply: "Apply to this row",
    receiptApplied: "Row updated from the receipt",
    duplicated: "Duplicated to today",
    deleteTransaction: "Delete transaction",
    deleting: "Deleting…",
    confirmDelete: "Yes, delete",
    deleted: "Transaction deleted",
    moveBack: "Move it back to {date}",
    countsForReceived: "Counts for {month} — received on {date}.",
    countsForPaid: "Counts for {month} — debited on {date}.",
    deleteExplanation: "Delete this transaction permanently?",
    /**
     * The same button on a row a charge wrote. Deleting it also takes that
     * occurrence out of its month, which is what skipping used to be a
     * separate button for: the month fills itself, so without the skip the
     * row would simply come back.
     */
    deleteChargeExplanation:
      "Delete this entry? It came from a charge and won't be added back this month. The charge carries on in the months after.",
    cancel: "Cancel",
  },

  /** The Charges surface: the list of standing instructions. */
  charges: {
    blurb: "What you already know is coming, every month.",
    /**
     * The four scoreboard tiles.
     *
     * One word each, because the tiles carry nothing else — a label that
     * wraps to two lines in a narrow column stops being a label and starts
     * being a sentence competing with the figure under it. `perMonth` sits
     * once beneath the row rather than four times inside it; the period is
     * the same for all four and repeating it is the chrome this header was
     * asked to lose.
     */
    tileLeft: "Left",
    /** The web's summary card, which took the four tiles' place there. */
    leftEachMonth: "Left each month",
    keptShare: "You keep {percent} of your income",
    ofIncomeBefore: "of",
    ofIncomeAfter: "income",
    perMonth: "Per month",
    /** After a group's monthly figure: "€1,240 / mo". */
    perMonthSuffix: " / mo",
    /**
     * Shown where the income figure would be, when no income charge exists.
     * A `0 €` there would read as measured; this says the box is waiting.
     */
    noIncomeYet: "No income charge yet — add one and this fills in.",
    /**
     * What goes to the broker, either side of the figure.
     *
     * Two fragments rather than one template because the amount is its own
     * element — that is what lets the privacy blur cover the figure without
     * covering the sentence around it.
     */
    trackedBefore: "plus",
    trackedAfter:
      "of purchases inside your investments, made with money already sent to the broker — tracked, but not counted.",
    nothingHereYet: "Nothing here yet: “Add charge” creates one.",
    editNamed: "Edit {name}",
    addTo: "Add to {group}",
    addCharge: "Add charge",
    kindOfCharge: "Kind of charge",
    activate: "Activate",
    deactivate: "Deactivate",
    toggleFor: "{action} {name}",
    fixedToBitcoin: "Fixed EUR → Bitcoin",
    emptyTitle: "No charges yet",
    emptyBody:
      "Rent, subscriptions, a monthly transfer into savings — anything you already know is coming.",
    emptyTitleMobile: "What repeats each month?",
    emptyBodyMobile: "Rent, salary, subscriptions, a monthly ETF buy.",
    remindTitle: "Hear about large payments before they go?",
    remindBody:
      "The day before a large or yearly payment, on your reading day, and a recap on Mondays. Nothing at night, and each kind can be turned off in your profile.",
    remindYes: "Remind me",
    remindNo: "No thanks",
    remindNeedsPermission: "Reminders need notification permission",
    remindOn: "Notifications on",
  },

  /**
   * The one sheet every "+" and every Add opens, for either kind of thing.
   *
   * There used to be three: the notch's quick entry, the Ledger's own form,
   * and the Charges page's. They asked for different fields in a different
   * order, and a charge could only be added from the one page that listed
   * them. Now the sheet asks which, and the page it was opened from answers
   * first.
   */
  add: {
    title: "Add",
    /** The "+" buttons' accessible name and tooltip. */
    open: "Add an entry",
  },
  /** The Add sheet, since November 2026: the kind of money first. */
  entry: {
    kinds: "Kind of money",
    kind: {
      expense: "Expense",
      income: "Income",
      savings: "Savings",
      investment: "Investment",
    },
    category: "Category",
    choose: "Choose",
    shop: "Shop",
    label: "Label",
    optional: "Optional",
    when: "When",
    labelPlaceholder: {
      income: "Pay, bonus, refund…",
      savings: "Transfer to savings…",
      investment: "Monthly ETF purchase…",
    },
    whereFrom: {
      expense: "Where did the money go?",
      income: "Where did the money come from?",
      savings: "Where is the money going?",
      investment: "Where is the money going?",
    },
    noCategory: "No category of this kind yet.",
    manage: "Manage",
    knownShopHint: "A shop you have used before fills in its category.",
    newShop: "New. Pluclair will remember its category next time.",
    lastTime: "{category} · last time",
    once: "Once",
    repeats: "Regularly",
    dayBefore: "The day before yesterday",
    rhythm: {
      monthly: "Every month",
      weekly: "Every week",
      quarterly: "Every quarter",
      yearly: "Every year",
    },
    dayOfMonth: "Day of the month",
    whichDay: "Which day?",
    whichMonth: "Which month?",
    startsMonth: "Starting in",
    moreOptions: "More options",
    fewerOptions: "Fewer options",
    gap: {
      name: "Give it a name",
      amount: "Enter an amount",
      category: "Choose a category",
    },
    noChange: "Nothing has changed",
    saved: "Saved",
    saveAnother: "Save and add another",
    savedCount: { one: "{count} saved", other: "{count} saved" },
    amountLabel: "Amount: {amount}",
    amountEmpty: "Amount: none yet",
    decimal: "Decimal separator",
  },

  /** A planned row, opened: what can be done about one occurrence to come. */
  planned: {
    body: "Planned for {date}. It is recorded on the day.",
    /** Its day has come and the bank has not brought it yet. */
    awaitedBody: "Due on {date}, not through the bank yet.",
    why: "Why: {reason}.",
    recordNow: "Record it now",
    recordNowHint: "It already happened — adds it dated today.",
    skip: "Skip this date",
    editCharge: "Edit the charge",
    recorded: "Recorded for today",
    skipped: "Skipped for {date}",
    undo: "Undo",
  },

  /** What the month filling itself from its charges says, when it wrote any. */
  monthFill: {
    added: {
      one: "{count} charge added to this month",
      other: "{count} charges added to this month",
    },
  },

  /** The one-handed sheet for adding a transaction in a hurry. */
  quickAdd: {
    close: "Close",
    deleteLastDigit: "Delete last digit",
    date: "Date",
    notePlaceholder: "Carrefour, bakery…",
    saving: "Saving…",
    save: "Save",
    saved: "Transaction saved",
    savedOffline:
      "Saved on this device — it will sync when you are back online",
    /* The three field names, one of which is only ever heard. */
    amount: "Amount",
    /**
     * The running tally while saving several in a row. Both forms are the
     * same in English and differ in French, which agrees the participle.
     */
  },

  /** First run: the two minutes that put real numbers on the Bearing. */
  onboarding: {
    progress: "Setup progress",
    welcomeTitle: "Welcome to Pluclair",
    welcomeBody:
      "Two minutes now and the Overview will have real numbers in it instead of zeros.",
    currencyTitle: "Which currency do you think in?",
    currencyBody:
      "Every amount in the app is shown this way. You can change it later in Profile.",
    incomeTitle: "What comes in?",
    incomeBody:
      "Your monthly income is what everything else is measured against. Add it once and it repeats every month.",
    expensesTitle: "What goes out?",
    expensesBody:
      "Rent, subscriptions, bills — the charges you already know are coming. These are what make the forecast useful.",
    incomeLabelPlaceholder: "e.g. Salary, pension",
    expenseLabelPlaceholder: "e.g. Rent, Netflix, electricity",
    monthlyAmount: "Monthly amount",
    paymentAmount: "Amount of each payment",
    otherRhythm: "Not every month?",
    dayOfMonth: "Day of the month",
    category: "Category",
    continue: "Continue",
    /**
     * The step-back control, on every step but the first.
     *
     * Its own word rather than `common.*` because it names a move inside the
     * wizard: the browser's Back does the same thing here, and the label has
     * to read as the step before this one rather than as the page before it.
     */
    back: "Back",
    skipForNow: "Skip for now",
    saving: "Saving…",
    addIncome: "Add income",
    incomeAdded: "Income added",
    adding: "Adding…",
    addThisOne: "Add this one",
    addedCount: {
      one: "{count} added — add another or finish below.",
      other: "{count} added — add another or finish below.",
    },
    /**
     * The way back here, from web's account menu and the phone's Profile
     * screen alike.
     *
     * Web reached `/welcome` from exactly one place — a `router.push` the
     * instant a sign-up succeeded — so a reader who skipped it, or who
     * signed in later on another device, had no route back. The phone's
     * launch-time gate only pushes to `/onboarding` while `onboarded ===
     * false`, so once that flag flips it has the identical gap. Both surfaces
     * share this key, worded as somewhere to go rather than as something
     * owed, because most readers who open it have already finished.
     */
    reopen: "Set-up walkthrough",
    /** One of the charges the third step collects, once it is saved. */
    templateAdded: "{name} added",
  },

  /** Categories: the labels the user files transactions under. */
  categories: {
    blurb:
      "Categories organise your transactions and recurring templates. Archived categories keep their history but no longer appear when adding transactions.",
    addCategory: "Add category",
    newCategory: "New category",
    editCategory: "Edit category",
    close: "Close",
    back: "Back",
    name: "Name",
    namePlaceholder: "Groceries",
    type: "Type",
    icon: "Icon",
    iconPicker: "Category icon",
    saving: "Saving…",
    saveCategory: "Save category",
    saved: "Category saved",
    added: "Category added",
    updated: "Category updated",
    archived: "Archived",
    archivedToast: "Category archived",
    restoredToast: "Category restored",
    archiveNamed: "Archive {name}",
    restoreNamed: "Restore {name}",
    editNamed: "Edit {name}",
    deleteNamed: "Delete {name}",
    /** The confirming half of the pair the row swaps in before deleting. */
    confirmDelete: "Delete",
    deleted: "Category deleted",
    deleteWarning:
      "If it is used by transactions or recurring items, archive it instead.",
    emptyTitle: "Add your first category",
    emptyBody: "Income, spending, savings, investments.",
    countsTowardBudget: "Counts toward monthly budget",
    countsHintIncome:
      "Untick for money coming back rather than coming in — a friend settling their half, a refund. It is subtracted from the month's spending instead of counted as earnings.",
    countsHintSavings:
      "Untick for money coming back out of savings — a transfer to your current account. It is subtracted from what you set aside, and comes off the reserve behind the runway.",
    countsHintInvestment:
      "Untick for wallet buys tracked outside the budget (e.g. buys funded by broker transfers).",
    countsHintExpense:
      "Off for transfers you don't want in the monthly summary.",
    excludedFromTotals: "Excluded from totals",
    /**
     * The badge on a category that does not count toward the month.
     *
     * One word per type, because the flag means something different for each:
     * an investment bought with money that already left, savings coming back
     * out, income that is a refund rather than earnings.
     */
    notCountingInvestment: "Tracking",
    notCountingSavings: "Withdrawal",
    notCountingIncome: "Reimbursement",
  },

  /**
   * What a finding says, in words.
   *
   * No amount appears in any of these. A figure inside a sentence cannot be
   * blurred by privacy mode and cannot follow the currency toggle, which is
   * the same reason `month-facts.ts` gives for placeholders. The euro weight
   * is rendered beside the sentence, in its own element.
   *
   * `months` is a count and takes plural forms; French puts zero in the
   * singular, so these cannot be ternaries at the call site.
   */
  categoryFindings: {
    driftUp: {
      one: "has climbed for {months} month running",
      other: "has climbed for {months} months running",
    },
    driftDown: {
      one: "has fallen for {months} month running",
      other: "has fallen for {months} months running",
    },
    oddMonthHigh: "{month} stands well above a normal month here",
    oddMonthLow: "{month} stands well below a normal month here",
    goneQuiet: {
      one: "nothing recorded for {months} month, after a steady run",
      other: "nothing recorded for {months} months, after a steady run",
    },
    appeared: "new since {month}, and steady since",
    /**
     * Both directions, because the pattern has both.
     *
     * A calendar month can be reliably *below* its category's normal year
     * after year as easily as above it — a commuter pass nobody buys in
     * August — and `seasonalMonths` reports that case. One sentence saying
     * "runs high" would describe it exactly backwards.
     */
    everyYear: "{month} runs high here every year",
    everyYearLow: "{month} runs low here every year",
    weightPerMonth: "{amount} a month",
    weightOnce: "{amount}",
    bandTitle: "What moved",
    bandEmpty: "Nothing has moved enough to be worth a sentence.",
    /**
     * The band's own model call, and why none of these says "reading".
     *
     * A reading is the other feature on this screen — the prose a model
     * writes about one category, in the panel, behind its own button. This
     * one writes nothing at all: it re-orders findings the app has already
     * found, and every figure beside them stays the app's. Naming both "a
     * reading" offered one screen two different features under one word.
     *
     * So the three read as one family on the verb that says what actually
     * happens: order, Ordered, order. French keeps the same discipline on
     * classer, Classé, classement.
     */
    rerank: "Ask a model to order these",
    reranked: "Ordered by a model",
    rerankStale: "The figures have moved since this order was chosen.",
  },

  /** The by-category screen's own furniture. */
  categoryScreen: {
    empty: "Nothing to look back on yet",
    emptyBody:
      "Once a few months have transactions in them, each category's run shows up here.",
    normal: "{amount} in a normal month",
    normalShifted: "{amount} per pay period",
    periodShifted:
      "These land either side of a month end, so each is counted against the period it belongs to. A month here can differ from the same month in the Ledger.",
    groupExpense: "Going out",
    groupIncome: "Coming in",
    groupSavings: "Set aside",
    groupInvestment: "Invested",
    open: "Open {name}",
    close: "Close",
    behindThisMonth: "Behind {month}",
    seeInLedger: "See all in the Ledger",
    months: "Last {count} months",
  },

  /**
   * The one-bar breakdown, wherever it is drawn.
   *
   * Three screens show `SpendStrip` — the month's wallets, a Bearing panel
   * and the findings band — so its two strings live at the top level rather
   * than under any one of them.
   */
  spendStrip: {
    /** The pooled tail, under the bands that got a colour of their own. */
    more: {
      one: "{count} more",
      other: "{count} more",
    },
    /** What a screen reader is told about the bar itself. */
    label: {
      one: "Spending split across {count} category",
      other: "Spending split across {count} categories",
    },
  },

  /** Wallets: what is invested, and what it is worth now. */
  wallets: {
    /** The quotes, and taking fresh ones. */
    refreshQuotes: "Refresh prices",
    refreshingQuotes: "Refreshing…",
    quotesRefreshed: "Prices refreshed",
    value: "Value",
    invested: "Paid in",
    profitLoss: "Gain or loss",
    namePea: "French equity savings plan",
    nameCto: "Ordinary brokerage account",
    nameAv: "Life insurance savings",
    namePer: "Retirement savings plan",
    nameCrypto: "Crypto",
    /** The widest range of the price line. The others need no translation. */
    rangeAll: "All",
    positions: "Positions",
    /**
     * How the holdings in a wallet are ordered.
     *
     * They came back in whatever order the query happened to return them,
     * which is no order at all: a wallet with a dozen lines was a list you
     * had to read all of to find one. Two orders and no direction toggle —
     * names are looked up in, so they run A to Z; amounts are scanned for the
     * big ones, so they run largest first.
     */
    orderBy: "Order",
    orderByName: "Name",
    orderByInvested: "Paid in",
    noItems:
      "Nothing in this account yet. Add what you hold in it to follow what you put in and what it is worth.",
    editPosition: "Edit {name}",
    /**
     * Fragments, not sentences, wherever a figure sits inside one.
     *
     * `.privacy-amount` is a blur filter, so an amount has to keep its own
     * element. Folding it into an interpolated sentence would blur the words
     * around it too. Both languages put the figure in the same place in each
     * of these, which is what makes the split safe.
     */
    investedSuffix: "paid in",
    fundingLabel: "Monthly contributions",
    perMonth: "a month",
    emptyTitle: "No investments tracked yet",
    emptyBody:
      "Add what you hold in each account to follow what you paid in and what it is worth today.",
    emptyTitleMobile: "Follow your investments",
    emptyBodyMobile: "Your PEA, brokerage account and crypto, in one place.",
    trackBody:
      "A recurring payment into an investment shows up here on its own.",
    addBtcForValue: "Enter how much bitcoin you hold to see today's value",
    addSharesForValue: "Enter how many shares you hold to see today's value",
    returnTitle: "Return per year",
    returnBody:
      "Worked out over each payment on its own date, so paying in a little every month is compared fairly with one large payment.",
    summaryTitle: "Your investments",
    summarySavings: "+ {amount} in savings accounts · {total} in all",
    contributionStreak: {
      one: "{count} month of contributions",
      other: "{count} months of contributions in a row",
    },
    nextContributionOn: "Next contribution: {date} · {amount}",
    inWallet: "In your {wallet}",
    priceMove: "Price over the period: {change}",
    holdingsTitle: "All your holdings",
    holdingsBody:
      "What you hold across all your accounts, from the largest holding to the smallest.",
    holdingsWeight: "Share",
    holdingsReturn: "Your return",
    holdingsPrice: "Price",
    holdingsShare: "{share} of your investments",
    holdingsNote:
      "“Your return” compares what you put in with what the holding is worth today. “Price” is what the instrument itself did over the chosen period: the two differ as soon as you buy in several goes.",
  },

  /** The ongoing-charge card at the foot of the investments page. */
  fundCost: {
    title: "What holding this costs",
    weightedSuffix: "a year, weighted",
    emptyBody:
      "Add each holding's ongoing charge — the yearly fee on its KID — and this becomes a figure in euros. It is the biggest cost most portfolios have and the only one that never shows up on a statement.",
    aYearOn: "a year on",
    overYears: "over {years} years at this balance",
    cheapestPrefix: "Your cheapest holding is",
    cheapestAt: "at {charge}. At that rate the same",
    wouldCost: "would cost",
    differenceOf: "— a difference of",
    aYear: "a year.",
    missingCharge: {
      one: "{count} holding has no charge recorded",
      other: "{count} holdings have no charge recorded",
    },
    partialSuffix: ", so this total is partial.",
  },

  /** Closing a month: reading the balance, and what follows from it. */
  monthClose: {
    keptIn: "Kept in {month}",
    runExtended: {
      one: "Run extended: {count} month in a row",
      other: "Run extended: {count} months in a row",
    },
    runRecord: {
      one: "New record: {count} month in a row",
      other: "New record: {count} months in a row",
    },
    closeMonth: "Close {month}",
    balancePrompt:
      "What did your account hold on {date}? Add up the accounts your day-to-day spending leaves from — one number is all this needs.",
    baselineNote:
      "This first one only sets the starting point. There is nothing to measure against yet; next month there will be.",
    sameDayNote:
      "Read it on the same day every month. That way the card payments still in flight are the same distortion each time, and the months stay comparable.",
    working: "Working it out…",
    seeWhatThatMeans: "See what that means",
    couldNotWorkOut: "Could not work that out.",
    couldNotClose: "Could not close the month.",
    startingPointSet: "Starting point set",
    somethingMissing: "The account holds more than expected",
    youKept: "You kept {amount}",
    costMoreThanItBrought: "{month} cost more than it brought in",
    keptRate: "{rate} of what came in, counting what you set aside.",
    keptRateUnknown: "Counting what you set aside.",
    cameIn: "Came in",
    recordedSpending: "Recorded spending",
    setAside: "Set aside",
    neverRecorded: "Never recorded",
    overAllowance: "That is {over} over your {cap} allowance.",
    insideAllowance: "Inside your {cap} allowance, with {spare} to spare.",
    normalMonth: "A normal month for you is around {amount}.",
    unrecordedBlurb:
      "Spending the app never heard about — the restaurants, the rounds, the things bought on the way home. Nothing to fix, just worth knowing.",
    closing: "Closing…",
    changeTheBalance: "Change the balance",
    done: "Done",
    reopen: "That balance was wrong — reopen the month",
    reopenShort: "That balance was wrong — reopen",
    close: "Close",
    balanceOn: "Balance on {date}",
    unexplainedCredit:
      "The account holds {amount} more than your transactions explain. Often an income not entered yet — or an expense, or a payment into your investments, entered twice.",
    runwayBought: {
      one: "Enough to cover {count} day of your fixed costs.",
      other: "Enough to cover {count} days of your fixed costs.",
    },
    /**
     * The card that offers the close, before the sheet opens. Which of the
     * four `invite*` lines is shown is decided by `closeInvitation` in
     * `../../month-close`, not at the call site.
     *
     * `inviteNormal` is deliberately not `normalMonth` above, which says the
     * same figure in six fewer words. On the sheet that wording sits directly
     * under a "Never recorded" total and the reader can see what the number
     * is; on this card there is no other figure at all, so the short version
     * reads as what a month costs to live, which it is not.
     */
    setStartingBalance: "Set your starting balance",
    inviteBaseline:
      "Type in what your account actually holds today. From next month the app can compare that against what it recorded, and tell you what it never saw — cash, a forgotten tap, a card you do not track.",
    inviteAllowance:
      "Stay under {cap} of unrecorded spending to keep the run going.",
    inviteNormal:
      "A normal month for you is around {amount} the app never sees.",
    inviteBare: "One balance, and the app can work out what it never saw.",
    /** The card's own button, which names no month — the heading above it does. */
    waitBody:
      "{month} doesn't close on its own: these accounts' balance on {date} can't be read.",
    waitLapsed: "consent ended, renew it at open-banking.io",
    waitNoRows: "no statement yet for that day",
    waitNoBalance: "the bank doesn't give the balance after each movement",
    waitDayIncomplete: "that day isn't complete in the statement",
    closeTheMonth: "Close the month",
    filledFromBank:
      "Filled in from your bank. Change it if the reading day differs from today.",
    /**
     * A sample balance, and a real translation rather than a stray literal:
     * French writes the decimal with a comma, so an English-shaped example
     * in the field teaches the wrong format to the reader who needs it most.
     */
    balanceUnreadable:
      "That does not look like an amount. Try something like {example}.",
    balancePlaceholder: "2400.50",
    reopened: "{month} reopened",
    baselineSet:
      "{amount} on {date}. Close next month and the app can start telling you what it never saw.",
  },

  /**
   * The review inbox: the bank rows the app would not file on its own.
   *
   * "Review" and "inbox" are the glossary's words for this — see the
   * `CONTEXT.md` entry, which is explicit that it is not a queue and not a
   * triage. The French keeps the same distinction: "à vérifier" is something
   * you look at, not something you process.
   */
  inbox: {
    fromYourBank: "From your bank",
    review: "Review",
    needsCategory: "Needs a category",
    nothingWaiting: "Nothing waiting",
    fetching: "Fetching…",
    fetchEverything: "Fetch everything",
    pickCategoryFirst: "Pick a category first",
    add: "Add",
    done: "Done",
    close: "Close",
    filterCategories: "Filter categories",
    filterCategoriesPlaceholder: "Filter categories…",
    taughtIt:
      "Anything the app already recognised went straight in. Answering these teaches it for next time.",
    leaveOut: "Leave out",
    /* The other column: what was decided, and how to take it back. */
    recentlyDecided: "Recently decided",
    putOneBack: "Put one back if it went to the wrong place.",
    leftOut: "left out",
    inYourLedger: "in your ledger",
    move: "Move",
    changeCategory: "Change category",
    undo: "Undo",
  },

  /**
   * The review grouped by shop: one answer files every row from the same
   * merchant. Counts are plural messages for the reason the rest of this
   * file gives — French puts zero in the singular and agrees its participles.
   */
  inboxGroups: {
    groups: { one: "{count} group", other: "{count} groups" },
    entries: { one: "{count} entry", other: "{count} entries" },
    fileAll: "File all",
    leaveOutAll: "Leave out all",
    showRows: "Show the entries",
    hideRows: "Hide the entries",
    mixed:
      "You have filed this shop more than one way, so each entry is asked separately.",
    groupLabel: "{name}, {entries}, {amount}",
    filed: {
      one: "{count} entry filed under {category}",
      other: "{count} entries filed under {category}",
    },
    alreadyRecorded: {
      one: "{count} was already in your ledger",
      other: "{count} were already in your ledger",
    },
    leftOut: {
      one: "{count} entry left out",
      other: "{count} entries left out",
    },
    putBack: {
      one: "{count} entry is back in the review",
      other: "{count} entries are back in the review",
    },
    taught: {
      one: "{count} shop learned for next time.",
      other: "{count} shops learned for next time.",
    },
    allFiled: "Everything is filed.",
    /* The phone's review, one group at a time. */
    whichCategory: "Which category?",
    recentCategories: "Recent",
    keyboardHint: "↑ ↓ to move · Enter to file · L to leave out",
  },

  /** The bar that appears once rows are selected. */
  selectionBar: {
    region: "Selected transactions",
    regionMobile: {
      one: "{count} transaction selected",
      other: "{count} transactions selected",
    },
    countSelected: "{count} selected",
    move: "Move",
    moveTo: {
      one: "Move {count} transaction to",
      other: "Move {count} transactions to",
    },
    moving: "Moving…",
    confirmMove: "Yes, move them",
    pickCategory: "Pick a category",
    delete: "Delete",
    deleting: "Deleting…",
    confirmDelete: "Yes, delete",
    cancel: "Cancel",
    clear: "Clear selection",
    /** How much of the selection came from charges. */
    fromRecurring: {
      one: "{count} from a recurring template",
      other: "{count} from recurring templates",
    },
  },

  /** The Ledger seen by date. */
  calendarView: {
    monthlyCalendar: "Monthly calendar",
    /**
     * A day cell's accessible name, and the two figures under a month.
     *
     * `inAndOut` is one message rather than two amounts with "in" and "out"
     * placed around them by the layout: where those words fall in the
     * sentence is the language's decision.
     */
    dayLabel: "{day} — {entries}",
    pulseStillToCome: "{amount} still to come",
    pulseOut: "{amount} out",
    pulseIn: "{amount} in",
    pulsePlannedOut: "{amount} planned out",
    pulsePlannedIn: "{amount} planned in",
    pulseNothing: "nothing that day",
    inAndOut: "{income} in · {outflow} out",
    selectedDay: "Selected day details",
    noTransactions: "No transactions",
    emptyTitle: "Nothing on this day",
    emptyBody: "Add a transaction or pick another date.",
    emptyBodyMobile: "Add what happened.",
    recurring: "Recurring",
    all: "All",
  },

  /** Signing in and signing up. */
  auth: {
    signIn: "Sign in",
    signInHeading: "Sign in to track your finances",
    signingIn: "Signing in…",
    signUp: "Sign up",
    createAccount: "Create account",
    creating: "Creating…",
    email: "Email",
    emailAddress: "Email address",
    password: "Password",
    passwordPlaceholder: "Your password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    pleaseWait: "Please wait…",
    withGoogleSignIn: "Sign in with Google",
    withGoogleSignUp: "Sign up with Google",
    withGoogleContinue: "Continue with Google",
    withPasskey: "Sign in with passkey",
    invalidCredentials: "Invalid credentials",
    haveAccount: "Already have an account?",
    legalConsent:
      "By creating an account, you accept the {terms} and the {privacy}.",
    termsLink: "terms of use",
    privacyLink: "privacy policy",
    noAccount: "No account?",
    noAccountYet: "No account yet?",
    createOne: "Create one",
    or: "or",
    welcomeBack: "Welcome back",
    signUpHeading: "Start tracking income and expenses",
    linkExpired: "Sign-in link expired or invalid. Please try again.",
    confirmLinkExpired:
      "This confirmation link has expired or was already used. If your address is already confirmed, sign in; if not, sign up again with the same address to get a new link.",
    confirmPassword: "Confirm password",
    checkInboxHeading: "Check your inbox",
    checkInboxBody:
      "A confirmation link is on its way to {email}. Open it on any device to activate your account.",
    checkInboxSpam: "Nothing within a few minutes? Look in your spam folder.",
    checkInboxThenSignIn:
      "The link opens in your browser. Once your address is confirmed, come back here and sign in.",
    resendConfirmation: "Send it again",
    resendingConfirmation: "Sending…",
    resendIn: "Send again in {seconds}s",
    confirmationResent: "Sent again: check your inbox.",
    wrongAddress: "Wrong address?",
    changeAddress: "Change it",
    alreadyConfirmed: "Confirmed already?",
    redirecting: "Redirecting…",
    finishingSignIn: "Finishing sign-in…",
    googleStartFailed: "Could not start Google sign-in.",
    googleCancelled: "Google sign-in was cancelled.",
    googleFailed: "Could not complete Google sign-in.",
    waitingForPasskey: "Waiting for passkey…",
    /**
     * Getting back in.
     *
     * `resetSent` says the same thing whether or not the address has an
     * account behind it. That is the wording, not a hedge: a reply that
     * distinguished the two would tell anybody who asked which addresses are
     * registered here.
     */
    forgotPassword: "Forgot password?",
    resetHeading: "Reset your password",
    resetBody:
      "Enter your email address and we will send you a link to choose a new password.",
    sendResetLink: "Send the link",
    sendingResetLink: "Sending…",
    resetSent:
      "If there is an account for {email}, a link is on its way. Check your inbox, and your spam folder.",
    backToSignIn: "Back to sign in",
    /** The page a reset link leads to. */
    newPasswordHeading: "Choose a new password",
    newPasswordBody:
      "It replaces the old one everywhere you sign in with your email.",
    newPassword: "New password",
    confirmNewPassword: "Confirm the new password",
    saveNewPassword: "Save the new password",
    savingNewPassword: "Saving…",
    passwordChanged: "Your password has been changed.",
    openApp: "Open Pluclair",
    /** The link shown under the new-password form when there is no session to act on. */
    askForNewLink: "Ask for a new link",
    resetLinkExpired:
      "That link has expired or was already used. Ask for a new one below.",
    resetNeedsLink:
      "This page opens from the link in a reset email. Ask for a new one if yours has expired.",
    /** On the phone, after asking: the new password is chosen on the web page the email opens. */
    resetFinishOnWeb:
      "Open the link on any device to choose a new password, then sign in here with it.",
  },

  /** Wallet detail: the position sheet, the targets and the performance card. */
  position: {
    /* The sheet's own fields. */
    fromRecurring: "From recurring",
    customHolding: "Custom holding",
    noRecurringAvailable:
      "No recurring items available for this column. Add one on the Recurring page or use a custom holding.",
    nameLabel: "Name",
    namePlaceholder: "e.g. MSCI World ETF",
    costBasis: "Total paid in (what it cost you)",
    costBasisHint:
      "The total your broker shows as paid in for this position. Used to work out the gain or loss. Purchases confirmed after it add to it on their own; type it again to start over from your broker's figure.",
    /**
     * The link is the surface's own name, not the route's: the path is still
     * `/recurring` but the tab has been called Charges for two releases, and
     * this said "Recurring" — a page nobody can find in the nav.
     */
    changeFundPrefix: "Change the fund on the",
    changeFundLink: "Recurring",
    changeFundSuffix: " page.",
    /**
     * The other branch of the same sheet, pointing at the same page — which
     * is why it is split the same way rather than interpolated. It said
     * "Recurring" while the branch above said "Charges", so one sheet named
     * one page twice, differently, and both links went to `/recurring`.
     *
     * Split rather than one string with a `{name}` because the two languages
     * put "first" in different places: English trails it after the link,
     * French wants "d'abord" before it.
     */
    linkEtfPrefix: "Link your ETF under",
    linkEtfLink: "Recurring → {name}",
    linkEtfSuffix: " first, then enter total shares below.",
    chargePlaceholder: "e.g. 0,20",
    /**
     * The ISIN, typed rather than found.
     *
     * Yahoo's search answers with a symbol and a name and never an ISIN, so
     * the only way one ever reached a position was to paste the ISIN into the
     * search box itself. That is not a thing anyone discovers, and without an
     * ISIN the look-through cannot read what a fund holds — hence a field.
     */
    isinLabel: "ISIN (optional)",
    isinHint:
      "Twelve characters, on the fund's KID (key information document) or factsheet. Pluclair needs it to read what the fund holds; equities and Bitcoin can be left empty.",

    /* The plan panel: the return, the split, and the PEA ceiling. */
    moneyWeightedReturn: "Return per year",
    amountIn: "in",
    amountNow: "now",
    returnExplainer:
      "Worked out over each payment on its own date, so paying in a little every month is compared fairly with one large payment. The gain in euros alone would flatter whichever money had been invested longest.",
    /** The per-account returns line under the headline return. */
    returnByAccount: "By account",
    allocationIntroTargets:
      "Each bar is an account's share today; the line marks the share you aim for.",
    shareNowTarget: "{share} now · target {target}",
    onTarget: "On target",
    /** After an amount: "€1,240 above target". */
    aboveTarget: "above target",
    belowTarget: "below target",
    pointsAbove: {
      one: "{count} point above target",
      other: "{count} points above target",
    },
    pointsBelow: {
      one: "{count} point below target",
      other: "{count} points below target",
    },
    allOnTarget: "Every account is on target.",
    nextContributionBefore: "Put your next",
    nextContributionAfter:
      "like this to move back towards your targets, without selling anything:",
    splitItemTo: "to {wallet}",
    noTargetHint:
      "Choose the split you want, and this will show how far each account is from it and where your next contribution should go.",
    editTargets: "Edit targets",
    targetNow: "now {share}",
    targetTotalComplete: "Total 100%",
    targetTotalShort: "{left}% left to assign",
    targetTotalOver: "{over}% too much",
    useCurrentSplit: "Use current split",
    removeTargets: "Remove targets",
    targetsRemoved: "Targets removed",
    /** The Allocation card's switch between the whole portfolio and a month. */
    allocationView: "Allocation view",
    viewTotal: "Total",
    viewMonthly: "Monthly",
    monthlyIntroBefore: "How your",
    monthlyIntroAfter: "a month is split across accounts.",
    shareOfEachMonth: "{share} of each month",
    shareOfEachMonthTarget: "{share} of each month · target {target}",
    monthlyNoneTarget: "No monthly contribution · target {target}",
    monthlyOnTarget: "Your monthly contributions follow your target.",
    monthlyNothing:
      "No recurring investment yet. Add one in Recurring and its split will show here.",
    peaPaidIn: "Paid in",
    peaOfCeiling: "of {ceiling}",
    peaRoomLeft: "of room left",
    peaCashOnly:
      "Only cash paid in counts against the ceiling — growth does not.",
    addItem: "Add item",
    addCryptoItem: "Add crypto item",
    itemAdded: "Item added",
    itemUpdated: "{name} updated",
    itemRemoved: "{name} removed",
    /** The disabled first option of the recurring-template picker. */
    pickRecurring: "Pick one…",
    /** What the live quote is worth, above the field it would fill. */
    liveEstimate: "Live market estimate:",
    itemType: "Item type",
    recurringItem: "Recurring item",
    dcaBitcoin: "Fixed EUR each month · Bitcoin on Bitstack",
    dcaEtf: "Fixed EUR each month · ETF set under Plan",
    trackedAsset: "Tracked asset",
    trackedEtf: "Tracked ETF",
    bitcoin: "Bitcoin",
    totalBtc: "Total BTC",
    totalShares: "Total shares",
    totalBtcHeld: "Total BTC held",
    totalSharesHeld: "Total shares held",
    sharesHeldOptional: "Shares held (optional)",
    btcHint: "From Bitstack — fractional BTC OK (use comma or dot).",
    sharesHint:
      "From your broker — fractional shares OK (use comma or dot, e.g. 1,1465).",
    manualValuePlaceholder: "Total portfolio value from your broker",
    marketValuePlaceholder: "Leave empty to use market",
    /** The broker override, and the pin that makes it win. */
    brokerValue: "Your broker's total (optional)",
    brokerValueHint:
      "Leave this empty — or type 0 — and the value is computed live from your shares and the market price. Fill it in only when your broker shows a different total, then pin it below to make it stick.",
    pinValue: "Use this figure instead of the market price",
    pinValueHint:
      "Unpinned, your figure is only a fallback for when no price can be fetched.",
    manualValueHint:
      "When filled in, this figure replaces the value worked out from today's price.",
    removeConfirmBody:
      "Remove this position? Its entries stay; only the tracked position is deleted.",
    targetPercentFor: "Target share for {wallet}, in percent",
    valuedLive: "Valued at today's price",
    valuedPinned: "Valued from your figure",
    valuedManual: "Valued from your figure — no market price available",
    valuedCost: "Valued at what it cost — add shares to follow the market",
    /** The fund's own charge, which is not the broker's. */
    ongoingChargeLabel: "The fund's ongoing charge (optional)",
    ongoingChargeHint:
      "The fund's own yearly fee as a percentage — 0.20 for 0.20%. It is on the KID (key information document) and never appears on a statement, because it comes out of the fund's value. This is not your broker's commission, which Pluclair does not track.",
    perYear: "% a year",
    lookUpCharge: "Look up the charge on justETF",
    saving: "Saving…",
    saveItem: "Save item",
    savePosition: "Save position",
    removing: "Removing…",
    removeFromPortfolio: "Remove from portfolio",
    removePosition: "Remove position",
    confirmRemove: "Yes, remove",
    cancel: "Cancel",
    close: "Close",
    allocation: "Allocation",
    setTargets: "Set targets",
    saveTargets: "Save targets",
    targetsSaved: "Targets saved",
    saved: "Saved",
    save: "Save",
    openedOn: "Opened on",
    peaOpenedLabel: "Set the date the PEA was opened",
    peaOpenedHint: "Add the opening date to track the five-year mark.",
  },

  /**
   * Figures for the Bearing's hero card and its attention list.
   *
   * Five of these were `count === 1 ? "entry was" : "entries were"` — a noun
   * and its verb agreed by ternary, which is the shape that cannot cross a
   * language. French agrees the participle with the noun as well, so both
   * halves have to be written out per form.
   */
  month: {
    capsAndGoals: "Budgets and goals",
    moreThisMonth: "More this month",
    startingBalanceHint: "Set a starting balance to begin closing months",
    actionReopen: "Reopen",
    actionReview: "Review",
    actionClose: "Close",
    actionStart: "Start",
    actionConfirm: "Confirm",
    actionImport: "Import",
    /** « À faire »: the strip on the Overview that holds every item. */
    todo: "To do",
    todoLess: "Show less",
    attentionArrived: {
      one: "{count} movement looks like a charge: did it arrive?",
      other: "{count} movements look like charges: did they arrive?",
    },
    attentionPurchases: {
      one: "{count} purchase inside a wallet to confirm",
      other: "{count} purchases inside a wallet to confirm",
    },
    attentionStatement: "{month}'s statement is not in yet",
    attentionSwallowed: {
      one: "{count} bank transaction was merged into a recurring charge",
      other: "{count} bank transactions were merged into recurring charges",
    },
    attentionInbox: {
      one: "{count} transaction needs a category",
      other: "{count} transactions need a category",
    },
    attentionBaseline:
      "Enter your account balance once, to start catching spending the app never sees",
    attentionReadyToClose: "{month} is ready to close",
    attentionProposals: {
      one: "{count} charge looks like it repeats",
      other: "{count} charges look like they repeat",
    },
    /**
     * A closing streak, badged beside `MonthScore` and `MonthCloseHistory`'s
     * own headings. Not a plural message: the noun these describe ("in a
     * row", "best") never changes shape with the count, only the numeral
     * does, so a `{ one, other }` split would carry two identical forms.
     */
    streakInARow: "{count} in a row",
    bestStreak: "best {count}",
  },

  /**
   * Words that belong to no one surface.
   *
   * Mostly the labels a screen reader reads out. They matter more than they
   * look: a sighted reader can skip a chevron, and somebody using a screen
   * reader in French cannot skip hearing "Previous month" in English.
   */
  common: {
    undo: "Undo",
    putBack: "Put back",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    pickAMonth: "Pick a month",
    /* The month picker's own grid: its year stepper, its shortcut, its key. */
    showYear: "Show {year}",
    thisMonth: "This month",
    backToThisMonth: "Back to this month",
    previousYear: "Previous year",
    nextYear: "Next year",
    monthClosed: "closed",
    monthRecords: "records",
    close: "Close",
    closeSheet: "Close sheet",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    accountMenu: "Account menu",
    closeAccountMenu: "Close account menu",
    view: "View",
    save: "Save",
    loading: "Loading",
    add: "Add",
    change: "Change",
    remove: "Remove",
    cancel: "Cancel",
    delete: "Delete",
    working: "Working…",
    signOut: "Sign out",
    chartMode: "Chart mode",
    chartRange: "Chart range",
    unrealisedProfitLoss: "Unrealised P/L",
    unrecordedAllowance: "Unrecorded allowance",
    removePasskey: "Remove passkey",
    remindersOff: "Reminders off",
    remindersNeedPermission: "Reminders need notification permission",
    typeDeleteToConfirm: "Type DELETE to confirm.",
    /* The last of the shared labels, mostly for screen readers. */
    product: "Product",
    account: "Account",
    marketing: "Marketing",
    nearbyPages: "Nearby pages",
    needsYou: "Needs you",
    arrivedCharges: "Charges that look like they arrived",
    clearInstrument: "Clear selected instrument",
    searchInstrument: "Search by name or ISIN…",
    clearDate: "Clear date",
    date: "Date",
    pickADate: "Pick a date",
    setUp: "Set up",
    usePassword: "Use password",
    browserNotifications: "Browser notifications",
    /**
     * The privacy blur's toggle, which is an icon and nothing else — so
     * these two are the whole of its wording, seen only by a screen reader
     * and in the tooltip.
     */
    showAmounts: "Show amounts",
    hideAmounts: "Hide amounts",
  },

  /**
   * The design the app is read in (`packages/core/src/designs.ts`), from the
   * profile's « Apparence » section on both apps. The names are the designs'
   * own and are not translated.
   */
  design: {
    section: "Appearance",
    settingLabel: "Design",
    footer:
      "Changes colours and type only. The logo and every screen stay the same.",
    nuit: {
      name: "Nuit",
      hint: "Dark, lit from behind. The original.",
    },
    papier: {
      name: "Papier",
      hint: "Light, like a ledger on paper.",
    },
    bento: {
      name: "Bento",
      hint: "Light, white tiles and round corners.",
    },
    console: {
      name: "Console",
      hint: "Black, figures in a fixed-width face.",
    },
  },

  /** Updating the APK from inside the app (`apps/mobile/src/lib/apk-update.ts`). */
  apkUpdate: {
    /** Android's name for the notification channel, in its settings. */
    channelName: "Updates",
    notificationTitle: "Pluclair {version} is out",
    notificationBody: "Tap to download and install it.",
    update: "Update",
    downloading: "Downloading…",
    downloadingPercent: "Downloading… {percent} %",
    install: "Install",
    installHint: "Android asks you to confirm the update — the first time, also to allow Pluclair to install apps.",
    failed: "The download did not finish. You can get it from the site instead.",
    fromSite: "Download from the site",
  },

  /** Choosing a language, and being asked whether to. */
  locale: {
    /** The row in the profile's Money section, beside Currency. */
    settingLabel: "Language",
    settingHint: "Changes every word in the app. Figures follow it too.",

    /**
     * The banner shown when the country a request arrives from suggests a
     * language other than the one on screen. The offer is rendered in the
     * language being offered and the refusal in the language in use, so
     * whichever one the reader actually knows, half the banner is legible.
     */
    suggest: {
      title: "Read Pluclair in English?",
      body: "You can change this at any time from your profile.",
      accept: "Switch to English",
      dismiss: "Keep English",
    },
  },

  /**
   * Units and suffixes that ride along with a figure.
   *
   * Templates rather than bare suffixes because where the unit goes, and
   * whether a space precedes it, is part of the language: French writes
   * "1,2 k" with a space and English writes "1.2k" without one.
   */
  units: {
    thousands: "{value}k",
    perYear: "{rate} a year",
    percent: "{value}%",
    months: "{value} months",
  },

  /**
   * How a standing instruction's schedule reads.
   *
   * Note that `yearly` puts the month before the day and the French one puts
   * the day before the month. That ordering is not a formatting detail that
   * could be factored out — it is the sentence — which is why the whole
   * label is one message rather than a template with the parts assembled by
   * the caller.
   */
  recurrence: {
    weekly: "Weekly · {day}",
    yearly: "Yearly · {month} {day}",
    monthly: "Monthly · day {day}",
    everyTwoMonths: "Every 2 months · day {day} ({months})",
    quarterly: "Quarterly · day {day} ({months})",
    twiceYearly: "Twice a year · day {day} ({months})",
    someMonths: "Some months · day {day} ({months})",
    monthlyExcept: "Monthly except {months} · day {day}",
    fromDate: "from {date}",
    untilDate: "until {date}",
  },

  /**
   * How old the figures on screen are, in words.
   *
   * English puts the elapsed time first and French puts it last ("2 hours
   * ago" against "il y a 2 heures"), so again the whole phrase is the
   * message.
   */
  pullAge: {
    never: "never",
    justNow: "just now",
    minutes: "{count} min ago",
    hours: { one: "{count} hour ago", other: "{count} hours ago" },
    yesterday: "yesterday",
    days: { one: "{count} day ago", other: "{count} days ago" },
  },

  /** Dates, and the two days that have names instead of dates. */
  calendar: {
    today: "Today",
    yesterday: "Yesterday",
  },

  /**
   * Joining names into a sentence.
   *
   * The conjunction and the overflow are separate messages because they are
   * separate decisions: French joins with "et" and English with "and", but
   * both stop naming at the same count, which is the caller's rule and not
   * the language's.
   */
  list: {
    conjunction: "{first} and {last}",
    more: "{names} and {count} more",
  },

  /** Acting on several transactions at once, and what it will do. */
  selection: {
    deleteConfirm: {
      one: "Delete {count} transaction?",
      other: "Delete {count} transactions?",
    },
    deletePermanent: "This cannot be undone.",
    deleteAllRecurring: {
      one: "It came from a charge, so it won't be added back this month.",
      other: "They came from charges, so they won't be added back this month.",
    },
    deleteSomeRecurring:
      "{count} of them came from charges, so those won't be added back this month.",
    typeChangeAll: {
      one: "This one moves to a different kind of category, so past months' totals and unrecorded spending will change.",
      other:
        "All of them move to a different kind of category, so past months' totals and unrecorded spending will change.",
    },
    typeChangeSome:
      "{count} of them move to a different kind of category, so past months' totals and unrecorded spending will change.",
    rulesLeftBehind: {
      one: "{names} will still be filed the old way, because a newer transaction for it is not selected.",
      other:
        "{names} will still be filed the old way, because a newer transaction for them is not selected.",
    },
    rulesRewritten: "From now on {names} will be filed as {target}.",
    recurringKeepCategory:
      "{count} came from recurring templates, which will keep using their own category.",
  },

  /** Why a bank row is sitting in the review inbox rather than filed. */
  bankReview: {
    moneyIn: "Money arriving — say what it was",
    possibleRefund: "Looks like a refund from somewhere you usually spend",
    needsALook: "Cash or a transfer — not spending yet",
    noSuchCategory: "No category for this kind of spending yet",
    possibleDuplicate: "You may already have entered this",
    unknownMerchant: "First time here",
    /** A row in the inbox that has not been given a reason of its own. */
    waiting: "Waiting",
  },

  /**
   * Bank rows an earlier sync merged away on its own.
   *
   * "Rows" rather than transactions, deliberately: these never became
   * transactions, which is the whole complaint — the sync filed them against
   * a recurring template on nothing more than a matching amount, and what it
   * swallowed was spending nobody ever saw.
   */
  swallowed: {
    title: {
      one: "{count} bank row was merged away",
      other: "{count} bank rows were merged away",
    },
    body: "Pluclair decided these were charges your recurring templates had already written — sometimes purchases made at the broker, which the bank never sees — on nothing more than a matching amount within five days. On a statement of small round figures that is not enough to go on, so most of them are probably real spending that never reached your ledger. Reopening puts them back in the review inbox for you to judge.",
    reopenAll: "Reopen them all",
    reopening: "Reopening…",
    reopened: "Reopened",
  },

  /** Why there is no annualised rate to show. */
  investmentReturn: {
    noContributions: "No contributions yet",
    tooShort: "Too new to annualise",
    notSolvable: "Not enough history",
  },

  /** The four things a category can be. Mirrors the `category_type` enum. */
  categoryType: {
    income: "Income",
    expense: "Expense",
    savings: "Savings",
    investment: "Investment",
  },

  /**
   * The named figures a month read may refer to.
   *
   * Keyed by the same names as the fact ids in `../month-facts`, but
   * deliberately not derived from them: an id is a protocol token the model
   * writes back as `{{fact:income}}` and must never change, where a label is
   * prose and may be reworded freely. Keeping them separate is what makes it
   * safe to reword one without breaking every stored read.
   *
   * These reach the model, not just the screen — the prompt lists each fact
   * as "id | label | value" — so a French reader's read is written from
   * French labels, which is what makes the prose idiomatic rather than
   * translated.
   */
  facts: {
    income: "Money in",
    expenses: "Money out",
    savings: "Set aside",
    remaining: "Left over",
    investments: "Invested",
    savingsRate: "Savings rate",
    expensesPrevious: "Money out over the same days of {month}",
    expensesVsPrevious: "Change against {month}",
    expensesVsPreviousMissing: "Change against last month",
    expensesVsPreviousNote:
      "the same stretch of both months, not a whole month against a part",
    kept: "Kept",
    keptRate: "Kept, as a share of what came in",
    unrecorded: "Unrecorded spending",
    unrecordedNote: "measured against the account balance, not estimated",
    cashChange: "How much the account changed",
    unrecordedSoFar: "Unrecorded spending so far",
    unrecordedSoFarNote: "measured, and not final until the month is closed",
    onHand: "What the accounts hold",
    committed: "Still to leave",
    arriving: "Still to arrive",
    free: "Yours to spend",
    unrecordedAllowance: "Unrecorded allowance",
    unrecordedAllowanceNote: "an allowance set from this person's own history",
    unrecordedOver: "Unrecorded spending over the allowance",
    unrecordedBaseline: "Usual unrecorded spending",
    unrecordedBaselineNote:
      "the median across closed months, so one holiday does not move it",
    streak: "Months in a row inside the allowance",
    bestStreak: "Best run so far",
    investedValue: "Invested value",
    inboxPending: "Transactions still waiting for a category",
    chargesUnconfirmed: "Recurring charges not yet confirmed",
  },

  /**
   * The figures a read of one category may name.
   *
   * A third family beside `facts` and `bearingFacts`, and separate for the
   * same reason those two are separate from each other: these labels are read
   * with nothing around them but one category's name. "A normal month" needs
   * no qualifier here because the panel above already says whose normal it
   * is; on the Bearing the same words would have to say which category, and
   * in a month read they would have to say which month.
   *
   * These reach the model as well as the screen — `category-read-prompt.ts`
   * lists each one as "id | label | value" — so the label is also the name
   * the prose is told to use for the figure.
   */
  categoryFacts: {
    normal: "A normal month",
    latest: "In {month}",
    /**
     * A rate, and worded as one. The finding's own weight line says
     * "{amount} a month" for the same number, and a label that dropped the
     * "a month" would invite a read calling a monthly drift a total.
     */
    drift: "The gap from its earlier months, in a month",
    oddMonth: "How far that month sat from a normal one",
    monthsActive: "Months with something recorded",
    shareOfMonth: "Share of everything that went out that month",
  },

  /**
   * What the `MoneyOnHand` hero's headline figure is called, and the line
   * under it — the hero itself being drawn inside a Bearing panel on both
   * clients, which is the only place it renders.
   *
   * Three headline labels, and they are not evenly reachable. Both heroes
   * call `pulseHeadline` only when the balance is readable, so the only two
   * they can ever show are `headlineShort` and `headlineFree`. The Bearing's
   * own headline reaches for `headlineShort` directly — the same negative
   * `free`, said in the same words on both clients — and calls the other two
   * cases by the fact pack's names rather than by these.
   *
   * That leaves **`headlineLeft` rendering nowhere today**: `pulseHeadline`
   * returns it only when `onHand` is null, and nothing calls it in that
   * state. It stays because the function's contract needs it — a pulse with
   * no balance is an ordinary pulse, and its headline is the month's
   * arithmetic rather than money in an account, which is precisely the
   * distinction the other two labels must not be stretched over.
   *
   * The five explanation lines are the phone's alone: web's hero dropped
   * `pulseExplanation` in favour of the terms it spells out in figures, and
   * says `month.connectBankNote` / `month.finishedMonthNote` in the one case
   * where there is no figure to explain.
   */
  pulse: {
    headlineLeft: "Left this month",
    headlineShort: "Short by",
    headlineFree: "Yours to spend",
    noBalance: "Close a month to see what is actually in your account.",
    nothingDue: "Nothing else is due this month.",
    afterLeaving: "After everything still due to leave.",
    includingArriving: "Including what is still due to arrive.",
    afterBoth: "After what is still due to leave, and what is still to arrive.",
  },

  /**
   * `MoneyOnHand`'s own words, on both clients — the hero card the retired
   * Month screen used to lead with, now drawn inside a Bearing panel.
   */

  /**
   * `MonthScore`'s own words, on both clients: how the month is going
   * against the unrecorded-spending target.
   */

  /** `RecentOnAccount`'s own words, on both clients. */

  /** `StillToCome`'s own words, on both clients. */

  /** `MonthCloseHistory` / `MonthCloseHistoryCard`'s own words. */
  monthCloseHistory: {
    title: "Closed months",
    normalMonthCost:
      "A normal month costs you about {amount} the app never sees.",
    oneMoreForBaseline:
      "One more close and there will be a normal month to compare against.",
    /**
     * Both clients say which surface, with the same `nav.*` word, so the
     * two cannot drift the way this once did: `MonthCloseHistoryCard` used
     * to hardcode "Home" and the web named Month after Month was retired.
     *
     * "Home" was not a surface this app never had — an earlier note here
     * said so, and it was wrong. It was *this* surface's own name: web's
     * `/dashboard` was labelled "Home" until `e49abd7` renamed it Month, and
     * the phone's first tab was "Dashboard", then "Home" (`9c67bfe`), then
     * "Month" (`7dea42d`), before the screen was retired altogether. The
     * string was two renames stale rather than invented, which is precisely
     * why it survived: it had been correct, so nobody reading it heard
     * anything wrong. See `nav`'s comment above for the whole list of names
     * this app has used and dropped.
     *
     * `nav.plan` because that is `navigation.ts`'s own `labelKey` for
     * `/plan`, which is where web's `RunCard` opens the close
     * sheet, and which the phone answers from `planning.tsx` — the route
     * `PHONE_PATHS["/plan"]` and the Bearing spine both already point at
     * for the close. The word is therefore right on both, and the phone's
     * `MonthCloseSheet` is now mounted there too — it had lost its only
     * caller when the Month tab was deleted, which made this sentence an
     * instruction a phone reader could not follow.
     */
    closeFromSurface: "Close a month from {surface} and it will appear here.",
    allowanceHint:
      "What you are willing to spend without recording it. Coming in under it is what keeps a run alive.",
    useSuggested: "Use {amount}",
    needMoreForSuggestion:
      "Close one more month and the app can suggest a figure from your own spending.",
    readingDayHeading: "Reading day",
    readingDayHint:
      "Which day of the following month you read the balance on. Later is safer with a deferred-debit card, because the month’s card spending has to have landed. What matters most is that it is always the same day.",
    startingPoint: "Starting point",
    needsLook: "Needs a look — more in the account than the records allow",
    neverRecordedAmount: "{amount} never recorded",
    keptPercent: "{rate}% kept",
    saved: "Saved",
  },

  /** How long the reserve covers the committed costs. */
  runway: {
    underAMonth: "Under a month of committed costs.",
    months: "{count} months of committed costs.",
  },

  /** Where a month's income went. Used by the flow chart and the caps. */
  allocation: {
    income: "Income",
    expenses: "Expenses",
    savings: "Savings",
    investments: "Investments",
    remaining: "Remaining",
    available: "Available",
    other: "Other",
  },

  /**
   * The five-year clock on a PEA.
   *
   * The year and month counts are their own messages so they can be composed
   * into either sentence below — and because "mois" is the same word in the
   * French singular and plural, which no amount of string concatenation at
   * the call site would have got right.
   */
  pea: {
    matured: "Past five years — withdrawals keep the plan's tax treatment.",
    thisMonth: "Five years is reached this month.",
    inMonths: {
      one: "One month until the five-year mark.",
      other: "{count} months until the five-year mark.",
    },
    inYears: "{years} until the five-year mark.",
    inYearsAndMonths: "{years} and {months} until the five-year mark.",
    yearCount: { one: "{count} year", other: "{count} years" },
    monthCount: { one: "{count} month", other: "{count} months" },
  },

  /**
   * This month set against the last one.
   *
   * Phrased as "compared to X" rather than "than X" so that the month name
   * is never preceded by a word that elides in French: "que août" is wrong
   * and "qu'août" is right. The translator elides « de » and « que » itself
   * since October 2026, but "à août" never needed it.
   */
  comparison: {
    flat: "About the same as {when}.",
    up: "{amount} more than {when}.",
    down: "{amount} less than {when}.",
    thisPointIn: "this point in {month}",
  },

  /** Which occurrences a month's figures count. */
  budgetView: {
    currentOption: "Current · {date}",
    monthEndOption: "End of month · {date}",
    currentHint:
      "Through today only — future expenses and wallet buys not counted yet.",
    monthEndHint:
      "Includes every occurrence due this month, wallet buys included.",
  },

  /**
   * Push copy, composed on a server for a reader who is not there.
   *
   * The one place a browser preference is no use at all, which is why the
   * locale has to be stored per user and not only in a cookie.
   */
  /** The Monday recap: the push and the card on Le point say the same lines. */
  notificationKinds: {
    recap: {
      label: "The Monday recap",
      hint: "Your week in a few figures, on Monday morning.",
    },
    overdraft: {
      label: "Overdraft risk",
      hint: "When the expected balance goes below zero before the month ends.",
    },
    close: {
      label: "Month review",
      hint: "The day to note your balance, and when your bank did it for you.",
    },
    bigCharge: {
      label: "Big charge tomorrow",
      hint: "The day before a charge larger than usual, or a yearly one.",
    },
    arrived: {
      label: "Payment arrived",
      hint: "When a salary or a planned charge looks like it has gone through.",
    },
    dca: {
      label: "Your DCAs",
      hint: "When your pay comes in and two days before the 1st, what to send to the broker; the day after a purchase inside your investment accounts, to say whether it went through.",
    },
    spending: {
      label: "New spending",
      hint: "When your bank brings in a payment: the shop and the amount.",
    },
    review: {
      label: "Transactions to sort",
      hint: "When your bank brought in transactions without a category.",
    },
    milestone: {
      label: "New milestone",
      hint: "When what you have saved and invested passes a milestone.",
    },
    year: {
      label: "Your year",
      hint: "In January, the year gone by in a few figures.",
    },
    property: {
      label: "Property",
      hint: "Half a loan repaid, its last payment, a new estimate from the sales.",
    },
    monthOpen: {
      label: "New month",
      hint: "On the 1st, when the month begins.",
    },
    bank: {
      label: "Bank connection",
      hint: "When it needs renewing, or has stopped.",
    },
    statement: {
      label: "Monthly statement",
      hint: "On the 5th, if last month's statement is not imported yet.",
    },
    community: {
      label: "Entraide",
      hint: "An answer to your question, or your answer marked « Solved ».",
    },
  },
  dcaTransfer: {
    stripToSend: "to get ready",
    stripSent: "sent",
    stripUnseen: "not seen yet",
    funded: "Paid by the transfer",
    fundedFor: "{name}: paid by the broker transfer",
    headerTitle: "Broker transfer",
    headerWhen: {
      one: "On the 1st of each month · {count} DCA ticked",
      other: "On the 1st of each month · {count} DCAs ticked",
    },
    plannedFor: "For the DCAs planned in {month}",
    dueBy: "To send for {date}",
    lateDue: "Due {date} — sent a little later, it still counts",
    bankSaw: "Your bank shows, on {date}:",
    confirm: "That's it",
    progress: "{done} / {total} DCAs through in {month}",
    allDone: "Every DCA planned in {month} went through",
    run: {
      one: "{count} month",
      other: "{count} months in a row",
    },
    for: "For the DCAs planned in {month}: {wallets}.",
    margin: "Rounded up, with 5% room on those bought in shares.",
    rounded: "Rounded up to the next €50.",
    open: "See the DCAs",
    otherWallet: "Other",
  },
  recap: {
    subscriptionRise: "{name} went from {from} to {to}.",
    subscriptionNewMonthly: "New subscription: {name}, {amount} a month.",
    subscriptionNewYearly: "New subscription: {name}, {amount} a year.",
    subscriptionStoppedMonthly: "{name} has not been charged for over a month.",
    subscriptionStoppedYearly: "{name} has not been charged for over a year.",
    subscriptionSameKind: {
      music: "More than one music subscription: {names}.",
      video: "More than one video subscription: {names}.",
      cloud: "More than one online storage plan: {names}.",
      phone: "More than one mobile plan: {names}.",
      gym: "More than one gym: {names}.",
    },
    title: "Your week",
    lastWeek: "{amount} spent last week.",
    noSpending: "No spending recorded last week.",
    monthSame: "Since the 1st: {amount}, the same as by this date in {month}.",
    monthLess:
      "Since the 1st: {amount}, {delta} less than by this date in {month}.",
    monthMore:
      "Since the 1st: {amount}, {delta} more than by this date in {month}.",
    stillToCome: {
      one: "Still to come this month: {amount}, in {count} payment.",
      other: "Still to come this month: {amount}, in {count} payments.",
    },
    aboveNormal: "{name} is already above a normal month (around {normal}).",
    waiting: {
      one: "{count} transaction from your bank needs a category.",
      other: "{count} transactions from your bank need a category.",
    },
    optIn: "Send it to me every Monday",
    dismiss: "Got it",
  },
  push: {
    dcaTransfer: {
      title: "Get {amount} ready for {month}",
      paidTitle: "Pay's in: {amount} for the broker",
    },
    dca: {
      title: "{name}: did it go through?",
      body: "The {amount} purchase planned for {date} is waiting for your answer on Overview.",
      titleSeveral: {
        one: "{count} purchase to confirm",
        other: "{count} purchases to confirm",
      },
      bodySeveral: "{names}: say on Overview whether they went through.",
    },
    bigCharge: {
      title: "Tomorrow: {name}",
      body: "{amount} to have ready, more than your usual recurring payments.",
      yearly: "{amount} to have ready — it only comes once a year.",
      titleSeveral: {
        one: "Tomorrow: {count} large payment",
        other: "Tomorrow: {count} large payments",
      },
    },
    property: {
      halfTitle: "{loan}: half repaid",
      halfBody: "{owed} left to repay on {property}, until {end}.",
      halfBodyOpen: "{owed} left to repay on {property}.",
      lastTitle: "Last payment: {loan}",
      lastBody: "{loan} was repaid on {date}: {amount} less to pay each month.",
      equityTitle: "{property}: half is yours",
      equityBody:
        "With your payments, what is still owed has fallen below half its estimated value ({value}).",
      marketTitle: "New estimate: {property}",
      marketBody:
        "From the latest sales published, it is worth about {after}, against {before} at the last reading.",
      marketBodySame:
        "From the latest sales published, it is still worth about {after}.",
    },
    year: {
      title: "Your {year} is ready",
      body: "What the year kept, your month reviews, what moved most.",
    },
    community: {
      answerTitle: "{handle} answered you",
      answerBody: "In Entraide, on « {title} ».",
      solvedTitle: "Your answer solved it",
      reportTitle: "A report in Entraide",
      reportHiddenTitle: "Hidden by three reports",
      reportBody: "« {title} »: to look at.",
      hiddenTitle: "One of your messages is hidden",
      hiddenBody:
        "In Entraide, on « {title} ». The reason is shown on the message.",
      settledTitle: "Your report has been looked at",
      settledHidden: "« {title} » is hidden.",
      settledKept: "« {title} » stays: it did not seem to break the rules.",
      solvedBody:
        "In Entraide, « {title} » is marked « Solved » thanks to your answer.",
    },
    milestone: {
      title: "New milestone: {amount}",
      body: "What you have saved and invested has just passed {amount}. The Plan says when the next one comes.",
    },
    overdraft: {
      title: "Possible overdraft on {date}",
      body: "With what's planned, the account would dip to {amount} on {date}, then climb back to {end} by the month's end.",
      bodyStays:
        "With what's planned, the account would dip to {amount} on {date} and end the month at {end}.",
    },
    close: {
      title: "Close {month}",
      body: "It is your reading day: note your account balance to see what {month} left you.",
      bodyRun: {
        one: "It is your reading day: note your account balance. Your run is at {count} month.",
        other:
          "It is your reading day: note your account balance. Your run is at {count} months.",
      },
    },
    closed: {
      title: "{month} is closed",
      baseline:
        "Your bank gave the balance: this is where the next closes will start from.",
      overRecorded:
        "Your bank gave the balance. There is more in the account than {month} recorded: open the close to see the gap.",
      kept: "Your bank gave the balance: {month} left you {amount}.",
      spentMore:
        "Your bank gave the balance: {month} cost {amount} more than it brought in.",
      unrecorded: "Unrecorded spending: {amount}.",
    },
    monthOpen: {
      title: "A new month",
      idle: "Set up what repeats, and see what the month leaves you.",
      pending: {
        one: "It starts with {count} charge. See what's left.",
        other: "It starts with {count} charges. See what's left.",
      },
    },
    statement: {
      title: "Is your {month} statement ready?",
      body: "Share it to Pluclair, or drop it on the site: what Pluclair knows files itself.",
    },
    arrived: {
      title: {
        one: "Did this arrive?",
        other: "Did these arrive?",
      },
      body: {
        one: "One recurring charge looks like it has already gone through your account.",
        other:
          "{count} recurring charges look like they have already gone through your account.",
      },
    },
    bankRenew: {
      title: "Keep your bank syncing",
      body: {
        one: "Your bank consent ends tomorrow, {date}. Renew it on open-banking.io — it takes a minute.",
        other:
          "Your bank consent ends in {count} days, on {date}. Renew it on open-banking.io — it takes a minute.",
      },
      today:
        "Your bank consent ends today. Renew it on open-banking.io — it takes a minute.",
      ended:
        "Your bank consent has ended. Renew it on open-banking.io to start syncing again.",
    },
    bankExpired: {
      title: "Your bank stopped syncing",
      body: "Pluclair can no longer read your open-banking.io account. Upload a new credentials file to bring your figures up to date.",
    },
    /** Rows the sync could not file on its own, waiting in the review inbox. */
    spending: {
      titleOne: "New spending: {amount}",
      title: "{count} new payments: {amount}",
      more: {
        one: "and {count} more",
        other: "and {count} more",
      },
      toSort: {
        one: "One transaction needs a category.",
        other: "{count} transactions need a category.",
      },
    },
    review: {
      title: "To review",
      body: {
        one: "One transaction from your bank needs a category.",
        other: "{count} transactions from your bank need a category.",
      },
    },
    bankPaused: {
      title: "Bank syncing is paused",
      body: "open-banking.io paused syncing, usually because the wallet is empty. Top it up to resume.",
    },
  },

  /** A bank movement paired with the occurrence a template called for. */
  fulfilment: {
    onTheDay: "on the day it was due",
    late: { one: "{count} day late", other: "{count} days late" },
    early: { one: "{count} day early", other: "{count} days early" },
    exact: "The same to the cent, {when}",
    more: "{amount} more than expected, {when}",
    bonus: "{amount} more than expected, set apart as a bonus, {when}",
    bonusNote: "Bonus",
    less: "{amount} less than expected, {when}",
    /** Plural on how many are being asked about, which the words do not name. */
    askTitle: { one: "Did this arrive?", other: "Did these arrive?" },
    thatsIt: "That's it",
    notIt: "Not it",
    countsFor: "counts for {month}",
    countFor: "Count it for {month}",
    confirmAll: "Confirm all",
    allConfirmed: {
      one: "{count} entry confirmed",
      other: "{count} entries confirmed",
    },
    notThis: "No, that is not {name}",
    /** Fallback for a decision whose server action returned no message of its own. */
    done: "Done",
    /**
     * A purchase inside a wallet whose day has come: the bank never sees it,
     * so the user says whether it went through.
     */
    purchaseTitle: {
      one: "Did this purchase go through?",
      other: "Did these purchases go through?",
    },
    purchaseWhy:
      "Your bank can't see purchases made inside your investment accounts.",
    purchaseDue: "Planned for {date}",
    purchaseYes: "It went through",
    purchaseNo: "Not this time",
    purchaseLater: "Another day",
    purchaseLaterWhich: "Which day did it go through?",
    purchaseLaterOn: "Went through on {date}",
    /**
     * What a ledger row says about itself.
     *
     * Short enough to sit in a row's subtitle beside the note, and worded as
     * the state rather than the action: the row states it, some other surface
     * changes it.
     */
    state: {
      confirmed: "Confirmed",
      toConfirm: "To confirm",
    },
    /**
     * Why a charge was never offered for confirming.
     *
     * An absence needs a reason more than a presence does — a matcher that
     * silently declines looks broken, where one that says "nothing in its
     * category to match" is obviously working and obviously narrow. Lower case
     * because each of these follows a "label · amount · date ·" prefix.
     */
    misses: {
      nothingAlike: "nothing in its category to match",
      otherCategory: "a {amount} movement on {date} is filed under {category}",
      waiting:
        "a {amount} line from {date} is waiting for its category in “Review”",
      refused: "you said the nearest movement was not it",
      notArrived: "the nearest movement has not happened yet",
      amountNear: "nearest was {amount}, too far from {expected}",
      amountNone: "no movement of the right size",
      dateNear: {
        one: "nearest was {count} day from the planned date, more than the {window} days it looks within",
        other:
          "nearest was {count} days from the planned date, more than the {window} days it looks within",
      },
      dateNone: "no movement near enough in time",
    },
  },

  /** Odds and ends the app supplies where the user's own words are absent. */
  fallback: {
    /** An investment category that holds a position without counting in the summary. */
    trackingSuffix: "{name} · tracking",
    /** The first point on an investment chart, before any month of its own. */
    chartStart: "Start",
    /** A bank row that named neither a counterparty nor a reference. */
    bankTransaction: "Bank transaction",
    /** Stands in for a figure that does not exist rather than one that is zero. */
    noValue: "—",
  },

  /** Why the writer will not write a read right now. */
  monthRead: {
    allowanceSpent: "You have used all {allowance} reads for {month}.",
    coolingDown: "One was just written — try again in {seconds}s.",
    inFlight: "A read is already being written.",
    nothingToSay: "There is not enough in {month} to write about yet.",
    untracked: "Monthly reads are not available here yet.",
    /* What a press comes back with when there is no read to show. */
    noAnswer: "The writer did not answer just now.",
    unusable: "The writer's answer could not be used.",
    writeFailed: "Could not write the read just now.",
    threwAway:
      "The writer used a figure the app did not give it, so the read was thrown away. ({detail})",
    /**
     * Shown when a stored read is in a language the reader has since
     * switched away from. It states the fact and leaves the choice: the
     * write button beside it is the fix, and spending an allowance is
     * not something to do on somebody's behalf.
     */
    writtenInOtherLanguage: "Written in {language}.",
    /**
     * Why an answer was thrown away.
     *
     * These reach a reader, though only on the failure path: `write.ts` wraps
     * one in a sentence saying the read was discarded. Kept short and plain
     * for that reason — the person reading it wanted a paragraph about their
     * month and got an apology, so the apology should at least be legible.
     */
    refusal: {
      wrongShape: "Not the shape asked for",
      unknownDatum: 'It referred to "{id}", which was never sent',
      headlineHadFigure: "The headline contained a figure of its own",
      headlineTooLong: "The headline was longer than one line",
      everythingDropped: "Every observation had to be dropped",
    },

    /**
     * The `MonthRead` card itself: heading, empty state, and the write
     * button's own states. "On this page" and "on this screen" are two keys
     * rather than one because they are the one word each client's own
     * component already said differently before this sweep.
     */
    title: "The read",
    /**
     * "A model" named nothing. Somebody deciding how much weight to give a
     * paragraph needs to know what wrote it, and the app knows.
     */
    subtitleWeb:
      "Written by {model}, from the figures on this page. It cannot see your accounts.",
    subtitleMobile:
      "Written by {model}, from the figures on this screen. It cannot see your accounts.",
    empty: "Nothing has been written about {month} yet.",
    suggestionsHeading: "Worth a closer look",
    writing: "Writing…",
    noReadsLeft: "No reads left for {month}",
    noReadsLeftGeneric: "No reads left this month",
    writeAgain: "Write it again with {model} ({left} left)",
    writeOne: "Write with {model} ({left} left)",
    writtenToast: "Written for {month}",
    /** The phone's write button, read by a screen reader without the count. */
    writeAgainLabel: "Write the read again with {model}",
    writeLabel: "Write the read with {model}",
    /** Who wrote the stored read, from the model recorded on it. */
    writtenBy: "Written by {model}.",
    writtenByUnknown: "Written by a model this app no longer records.",
    /**
     * How well the read still stands, with the count as the sentence's
     * subject: "{count} figures this rests on have moved…".
     *
     * What ages is the judgement and never the figures — those are rendered
     * against what they are now, which is what `standingProvisional` says
     * for a read that has nothing to flag yet.
     */
    standingMoved: {
      one: "One figure this rests on has moved since it was written, {age}.",
      other:
        "{count} figures this rests on have moved since it was written, {age}.",
    },
    standingProvisional: "Written {age}, from the figures as they stood then.",
    standingWritten: "Written {age}.",
  },

  /**
   * The read of one category, which borrows most of its words.
   *
   * `monthRead.refusal.wrongShape`, `.unknownDatum` and `.everythingDropped`
   * say nothing about a month, so a category read uses those rather than
   * repeating them here. Only the one refusal a month read cannot produce is
   * its own: over there a figure inside an observation costs that
   * observation, because three others survive it; here there are at most two,
   * so it costs the read.
   */
  categoryRead: {
    refusal: {
      claimHadFigure: "It wrote a figure of its own",
    },

    /**
     * The category named no longer belongs to the caller — deleted, most
     * likely, in the moments between the panel opening and the button being
     * pressed. Rare enough that it earns one honest sentence rather than
     * being folded into a failure to write, which would say something untrue.
     */
    gone: "This category is no longer available.",

    /**
     * Shown when a stored read is in a language the reader has since
     * switched away from. Mirrors `monthRead.writtenInOtherLanguage`.
     */
    writtenInOtherLanguage: "Written in {language}.",

    /**
     * The panel card itself: heading, empty state, and the write button's
     * own states — the by-category screen's equivalents of `monthRead`'s.
     * Kept as separate keys rather than reused, because the surface they
     * sit on is a panel under a chart, not a page of its own.
     */
    title: "The read",
    subtitle:
      "Written by {model}, from the figures on this panel. It cannot see your accounts.",
    empty: "Nothing has been written about this category yet.",
    writing: "Writing…",
    noReadsLeft: "No reads left this month",
    writeAgain: "Write it again with {model} ({left} left)",
    writeOne: "Write with {model} ({left} left)",
    writtenToast: "Written for {category}",
    /** Who wrote the stored read, from the model recorded on it. */
    writtenBy: "Written by {model}.",
    writtenByUnknown: "Written by a model this app no longer records.",
  },

  /**
   * The look-through: what the wallets are made of, and the read over it.
   *
   * Two registers here. The labels describe arithmetic the app did and are
   * plain to the point of dullness, because they sit beside figures that are
   * the actual content. The caveats are the opposite — they are the whole
   * reason this surface can be trusted, so they are written out in full
   * rather than abbreviated into a tooltip nobody opens.
   */
  lookThrough: {
    title: "What's inside",
    subtitle: "What your wallets are actually made of",

    /* The sections, in the order they appear. */
    geography: "Where the money is",
    sectors: "What it is in",
    charges: "What it costs",
    doublingUp: "Where you are doubling up",
    wrappers: "Where things sit",

    /**
     * The pooled row at the foot of a weighting, and what pressing it does.
     *
     * It was `${count} more`, written into both call sites in English, so a
     * French reader got "6 more" under a list of countries named in French.
     */
    restCountries: {
      one: "1 more country",
      other: "{count} more countries",
    },
    restSectors: {
      one: "1 more sector",
      other: "{count} more sectors",
    },
    showRest: "Show them",
    hideRest: "Hide them",

    holdings: "By asset class",
    holdingsNote:
      "Over everything invested, crypto and gold included. Countries and sectors are over the funds that were read.",
    holdingKind: {
      equity: "Shares",
      bonds: "Bonds",
      commodity: "Gold and commodities",
      crypto: "Crypto",
      mixed: "Mixed funds",
      unknown: "Not yet identified",
    },

    /** The charge, promoted to sit under the total it is charged on. */
    costPerYear: "{amount} a year in charges",
    costAllIn: "({rate} all in)",

    /**
     * The eleven sectors, named.
     *
     * These lived in `SECTOR_LABELS` in core as a plain English record, which
     * meant a French reader got "Consumer discretionary" under a heading
     * reading "Ce qu'il y a dedans". The ids stay in core, because they are a
     * closed vocabulary a reading is verified against; the words belong here,
     * with the rest of the app's voice.
     */
    sectorLabels: {
      energy: "Energy",
      materials: "Materials",
      industrials: "Industrials",
      "consumer-discretionary": "Consumer discretionary",
      "consumer-staples": "Consumer staples",
      "health-care": "Health care",
      financials: "Financials",
      "information-technology": "Information technology",
      "communication-services": "Communication services",
      utilities: "Utilities",
      "real-estate": "Real estate",
    },

    /* Geography. */
    countryShare: "{country}",
    franceShare: "France",
    europeShare: "Europe",
    usShare: "United States",
    marketWeight: "Its share of the market: {weight}",
    timesMarket: "{factor}× its share of the market",
    inLineWithMarket: "In line with the market",

    /* Charges. */
    fundCharges: "The funds' own charges",
    envelopeFeeHint:
      "On your contract's annual statement, as a percentage — typically 0.5 to 0.8. It is charged on top of each fund's own ongoing charge.",
    envelopeFee: "The envelope's fee",
    chargesNote:
      "These are the funds' and the envelope's charges. Your broker's commission and transaction costs are not tracked.",
    allIn: "All in",
    perYear: "{amount} a year",
    overYears: "{amount} over {years} years",
    noChargeRecorded: "No charge recorded",

    /* Doubling up. */
    sameIndex: "Both copy the same index, {index}",
    nestedIndex: "{outer} contains {inner}",
    sharedCompanies: "Shares {count} of its largest holdings with {other}",
    overlapAtLeast: "At least {share} the same companies",

    /* Wrappers. */
    cannotSitHere: "{name} cannot be held in a {wallet}",
    couldSitIn: "It could go in a {wallets}",

    /* What the app could not see. */
    readCoverage: "{share} of what you hold has been read",
    notRead: "Not yet read",
    notReadBody:
      "{count} holdings have not been read, so what they contain is unknown rather than empty. The shares above are worked out over the rest.",
    readOne: "Read this one",
    readingOne: "Reading…",
    readAll: "Read the rest",
    lastRead: "Read {when}",

    /**
     * Why a walk down the queue stopped before the queue was empty.
     *
     * Its own words rather than `walletRead`'s. That namespace is about the
     * writer — the model that turns these figures into prose — and borrowing
     * "the writer did not answer" for a reading that was merely refused *yet*
     * is how a two-second cooldown came to look like a broken feature.
     */
    halt: {
      cooling: "Still finishing the last one — try again in a moment.",
      allowance: "This month's reading allowance is used up.",
      notYours: "That instrument is no longer one of your holdings.",
      noReader: "No reader is configured.",
      /**
       * The five that replaced one catch-all.
       *
       * Every one of these used to read "That instrument could not be read
       * just now", which told a reader nothing and, worse, blamed the
       * instrument for three problems that were the reader's.
       */
      notSetUp: "Instrument readings are not set up yet (migration 032).",
      noSearch:
        "{model} cannot search the web on this plan, so nothing can be looked up.",
      providerDown: "{model} did not answer just now.",
      nothingFound: "Nothing published could be found for {name}.",
      wrongInstrument: "What came back for {name} was about something else.",
      signedOut: "You have been signed out.",
    },

    /** How a walk down the queue ended, once it has been all the way down. */
    readRest: {
      allRead: {
        one: "One instrument read.",
        other: "{count} instruments read.",
      },
      someSkipped: {
        one: "{read} read. One could not be read and was left as it is.",
        other:
          "{read} read. {count} could not be read and were left as they are.",
      },
      noneRead: {
        one: "One instrument could not be read.",
        other: "None of the {count} instruments could be read.",
      },
    },

    /* The caveats, said plainly. */
    caveats: {
      /**
       * The card's own title, and the four group headings under it.
       *
       * One stable title, because the groups each carry their own heading
       * now. It used to be the title that changed — "Not identified yet" when
       * anything lacked an ISIN, "Not read yet" otherwise — which meant a
       * card holding a coin, a gold ETC and nothing unread at all announced
       * itself as being about instruments waiting to be read.
       */
      notCovered: "What these shares do not cover",
      unresolvableHeading: "Nothing to look through to",
      /** The four reasons a holding is not covered, each with its own fix. */
      noIsin: "Not identified yet",
      noIsinBody:
        "{count} of your holdings have no ISIN, so there is nothing to look up. Open each one on Positions and choose its instrument from the search — that is what records the ISIN.",
      goToPositions: "Open Positions",
      neverRead: "Not read yet",
      neverReadBody:
        "{count} instruments have an ISIN but have not been read. Reading one looks up what it holds — its charge, its countries, its sectors.",
      readNothingUseful: "Read, but incomplete",
      readNothingUsefulBody:
        "{count} readings found a charge but no countries and no sectors, and the factsheet did not say why. Reading again may find more.",
      needsAReading:
        "Read at least one instrument first — there is nothing to review yet.",
      /**
       * Deliberately no longer "have not been read". Two of the four groups
       * below have been read, or never can be, and a lead sentence that
       * called all of them unread was contradicted by the headings under it.
       */
      unclassified:
        "{share} of your invested value is not covered by the shares on this page. Every share here is worked out over the part that is.",
      overlapIsAFloor:
        "Overlap is a floor, not a measurement. Only each fund's published largest holdings were compared, so two funds shown as sharing a little may in truth be largely the same companies — the index they track is the more reliable signal.",
      staleReadings:
        "{count} readings are more than six months old. They are still used, because last year's composition is a better answer than none.",
      noMarketValue:
        "Nothing is held yet, so there is nothing to look through.",
      partialAxis:
        "These figures cover {coverage} of what was read — a factsheet does not always publish the full breakdown. The shares are what was published, not a share of what was found, so they do not add up to everything.",
      /**
       * Held, and there is nothing to look it up in — ever.
       *
       * Deliberately not a call to action, which is the whole point of the
       * group. The block above it tells the reader to open Positions and
       * record an instrument, and the one above that offers to read it again;
       * for a coin the first sends them hunting for an identifier that was
       * never issued, and for gold the second promises a breakdown that does
       * not exist. Both complaints produced this sentence.
       */
      unresolvable: {
        one: "Gold and crypto have no countries and no sectors — not unpublished ones, none. It is held, and counted in the total above, but the shares on this page cannot describe it.",
        other:
          "Gold and crypto have no countries and no sectors — not unpublished ones, none. These are held, and counted in the total above, but the shares on this page cannot describe them.",
      },
      geographyIsNotCurrency:
        "Geography here means where the companies are, not what currency you are paid in. A fund can hold American companies and be priced in euro.",
    },
  },

  /** The user's own AI account, connected through OpenRouter. */
  aiAccount: {
    writeOne: "Write with {model}",
    writeAgain: "Write again with {model}",
    connectFirst: "Connect your AI account for reads and questions.",
    ctaTitle: "Connect your AI",
    ctaBody:
      "Reads and questions are written by the model you choose, on your own OpenRouter account. Pluclair does not provide one.",
    ctaButton: "Connect my AI account",
    step1Title: "An OpenRouter account",
    step1Body:
      "Free to create, as you connect: OpenRouter opens its page, then brings you back here.",
    step2Title: "A few euros of credit",
    step2Body:
      "Added on openrouter.ai. A read or a question costs a few cents, paid to OpenRouter.",
    step3Title: "The model you choose",
    step3Body:
      "Mistral, ChatGPT or Claude — change it whenever you like, in Profile.",
    unavailable: "Connecting an AI account is not available right now.",
    notEnabled: "Connecting an AI account is not open yet.",
    /** The Profile's "AI account" section. */
    section: "AI account",
    footer:
      "Written reads — your month, a category, your investments — and the answers to your questions are written on your own AI account, with the model you choose.",
    footerConnected:
      "Pluclair keeps the key encrypted and uses it for your reads only. Your account's balance is on openrouter.ai.",
    connect: "Connect an AI account",
    connectHint: "With OpenRouter, once",
    consentWhat:
      "Written reads — your month, a category, your investments, a fund — and the answers to your questions will be written by the model you choose, on your OpenRouter account, and billed to your credits.",
    consentSent:
      "For each read, Pluclair sends the figures of the page it is about: totals, category names, the lines of your investments. Never your name, your email, your transactions one by one or your bank credentials.",
    consentWhere:
      "OpenRouter passes them to the model's provider (Mistral, OpenAI or Anthropic), most often in the United States. You can disconnect this account at any time, here or from OpenRouter.",
    continue: "Continue to OpenRouter",
    continuing: "Opening OpenRouter…",
    model: "Model",
    modelChosen: "The next reads will be written with {model}.",
    credit: "Spent this month",
    creditLeft: "{left} left of this key's {limit} limit",
    creditNoLimit: "No limit on this key",
    creditUnknown: "OpenRouter is not answering right now",
    keyRefused: "Key refused",
    keyRefusedHint:
      "OpenRouter no longer accepts this key: connect the account again.",
    disconnect: "Disconnect",
    disconnectBlurb:
      'Pluclair will forget the key, and your reads will no longer be written. The "Pluclair" key stays in your OpenRouter account until you delete it there.',
    disconnected: "AI account disconnected.",
    connected: "AI account connected.",
    refused: "OpenRouter did not grant access. Nothing was saved.",
    expired: "Connecting took too long. Try again.",
    /** The onboarding step that introduces the AI account. */
    welcomeTitle: "Written reads, by the AI you choose",
    welcomeBody:
      "Pluclair can comment on your month, your categories and your investments in a few sentences. Those reads are written by an AI model, on your own account.",
    welcomeHow:
      "An OpenRouter account gives you Mistral, ChatGPT and Claude, in one connection.",
    welcomeCost:
      "Each read is billed to your OpenRouter credits: a few cents at most.",
    welcomeConnect: "Connect with OpenRouter",
    welcomeLater: "You can also do it later, from your Profile.",
  },

  /**
   * The wallet read: what a model made of the look-through.
   *
   * The refusals reach a reader, unlike the ones on a month read, because
   * this button is on a page that is perfectly usable without it — so
   * "nothing happened and here is why" is an ordinary outcome rather than an
   * apology for an empty screen.
   */
  walletRead: {
    /**
     * The button that spends a call, and what it says while spending.
     *
     * It said "Review". Which is a verb with no subject: a reader pressing it
     * was told neither that a model would answer nor which one, and the
     * small print underneath called it "a model" as though naming it were
     * indiscreet. The maker's name goes on the control; the exact model goes
     * in the footing under the read it wrote.
     */
    review: "Review with {model}",
    reviewing: "Reading…",
    reviewHint:
      "Reads the figures on this page and says what it makes of them. {remaining} left this month.",
    /**
     * Who wrote this one — the model recorded on the read itself, not the
     * one configured today. A read written six weeks ago was written by
     * whatever answered then, and saying otherwise would be a small lie told
     * by the very sentence that exists to be exact.
     */
    writtenBy: "Written by {model}.",
    writtenByUnknown: "Written by a model this app no longer records.",
    /** The stored read. */
    readAt: "Read {when}",
    stale: "Your positions have moved since this was written",
    writtenInOtherLanguage: "Written in {language}.",
    empty: "Nothing has been read yet.",
    emptyBody:
      "The figures above stand on their own. A read adds what someone might make of them.",

    /* Why a press came back with nothing. */
    allowanceSpent: "You have used all {allowance} reads this month.",
    coolingDown: "One was just written — try again in {seconds}s.",
    inFlight: "A read is already being written.",
    nothingToSay:
      "Not enough has been read yet to say anything about the whole portfolio.",
    unchanged: "Nothing has moved since the last read.",
    untracked: "Wallet reads are not available here yet.",
    noAnswer: "The writer did not answer just now.",
    threwAway: "The writer's answer was thrown away. ({detail})",

    /** Why an answer was thrown away. Short and plain; these are shown. */
    refusal: {
      wrongShape: "Not the shape asked for",
      unknownDatum: 'It referred to "{id}", which was never sent',
      unknownInstrument:
        'It proposed "{isin}", which is not an instrument this app knows',
      headlineHadFigure: "The headline contained a figure of its own",
      everythingDropped: "Every observation had to be dropped",
    },

    footing: {
      notAdvice:
        "This is information about your own holdings, not investment advice. Every figure is the app's own arithmetic.",
      partiallyRead:
        "Some holdings have not been read, so this is a verdict on the part of your portfolio the app can see.",
    },
  },

  cards: {
    heading: "Your cards",
    body: "A deferred-debit card is debited once a month: each payment counts on the day you pay, and the money leaves your account on the debit day.",
    name: "Card ••{last4}",
    question: "Immediate or deferred debit?",
    immediate: "Immediate debit",
    deferred: "Deferred debit",
    debitDay: "Debited on",
    lastDay: "Last day of the month",
    day: "The {day}",
    deferredOn: "Deferred debit, on the {day}",
    deferredLast: "Deferred debit, at month end",
    change: "Change",
    debitCharge: "Card debit",
    bearingLine: {
      one: "A card is waiting for you to say how it is debited.",
      other: "{count} cards are waiting for you to say how they are debited.",
    },
    bearingCta: "Answer",
  },

  bankAccounts: {
    heading: "Your accounts",
    body: "Current: its movements come into your ledger and its balance is your money to spend. Savings: its balance is a savings account's on Placements. Don't follow: nothing comes in from it.",
    roleGroup: "What {account} is",
    roleSpending: "Current",
    roleJoint: "Shared",
    roleSavings: "Savings",
    roleIgnored: "Don't follow",
    roleCard: "Deferred card",
    cardHint:
      "Its payments come into your ledger on their day, and leave your account on the debit day.",
    livretLabel: "Its savings account",
    livretPanel: "Which savings account is it?",
    livretTaken: {
      one: "{names} already reads another account: pick another savings account for this one.",
      other:
        "{names} already read other accounts: pick other savings accounts for these.",
    },
    ignoredBilled: "open-banking.io bills it as long as it is connected there.",
    jointHint: "Its movements and its balance go to « {space} », for you both.",
    otherBank: "Other bank",
    consentUntil: "Shared until {date}",
    consentSoon: "Renew before {date}",
    consentEnded: "Consent ended: renew it at open-banking.io",
    newTitle: {
      one: "A new account found",
      other: "{count} new accounts found",
    },
    newBody:
      "Say what each one is: Pluclair brings nothing in from it before. The likeliest answer is already picked.",
    confirm: "Looks right",
    confirmed: "Your accounts are sorted.",
    bearingLine: {
      one: "A new account is waiting for you to say what it is.",
      other: "{count} new accounts are waiting for you to say what they are.",
    },
    bearingCta: { one: "Sort it", other: "Sort them" },
    addBank: "Add a bank",
    addLead:
      "Your credentials file reads every bank in your open-banking.io account: no need to upload another.",
    addStep1Title: "Connect it at open-banking.io",
    addStep1Body:
      "With your bank's own login, like the first one. About €1 a month per extra account, paid to open-banking.io.",
    addStep2Title: "Come back here",
    addStep2Body: "Pluclair finds it on its own and asks what each account is.",
    addCheck: "Check now",
    addLooking: "Looking for your accounts…",
    addNothing:
      "Nothing new yet. Once the bank is connected at open-banking.io, it shows up here.",
    addFound: {
      one: "A new account found.",
      other: "{count} new accounts found.",
    },
  },

  /**
   * Connecting a bank through open-banking.io, and looking after the
   * connection afterwards.
   *
   * The price is always stated, always as open-banking.io's, and never as
   * "free": the user pays them directly, and learning that on their checkout
   * page would be the first thing this feature got wrong.
   */
  bankConnect: {
    sheetTitle: "Connect your bank",
    stepOf: "Step {step} of {total}",
    done: "Done",
    previous: "Back",
    trapTitle: "The right file",
    trapRight: "Your API key's window",
    trapRightNote: "This one",
    trapWrong: "The “Encryption key” card",
    trapWrongNote: "Same name, no API key: not this one",
    trapFile: "credentials.json",
    sheetLead:
      "Your transactions and your real balance come straight from your bank each time you refresh. You set it up once, with your own open-banking.io account.",
    step1Title: "Create your open-banking.io account",
    step1Body:
      "Sign up with your e-mail and a passphrase, then top up its wallet (€10 or €20). About €3 a month for one bank account and €1 for each extra one — paid to them, not to Pluclair.",
    step2Title: "Connect your bank there",
    step2Body:
      "Through your bank's own login. Pluclair never sees your bank password.",
    step3Title: "Download your credentials file",
    step3Body:
      "On the Developers page, create an API key and choose “Download credentials.json” in the window that shows it — it is shown only once.",
    step4Title: "Drop it here",
    step4Body:
      "Pluclair checks it, then brings in your history. Whatever it can't file on its own waits for you in one short review.",
    factReadOnly: "Read-only: nothing here can move money.",
    factKey:
      "Pluclair keeps your credentials file encrypted, where no app can read it, and deletes it the moment you disconnect.",
    factConsent:
      "Your bank's consent lasts about 180 days. You renew it on open-banking.io, and you're reminded before it ends.",
    factHistory:
      "Past months are filled in from your bank, so their totals may change.",
    notRegulated:
      "Pluclair is not a payment service provider: the regulated account information service is provided by Enable Banking Oy, through your open-banking.io account.",
    privacyLink: "How your bank data is handled",
    consentLabel:
      "I allow Pluclair to use my credentials file to read the accounts and transactions of my open-banking.io account — data my bank provides through Enable Banking Oy, a licensed account information service provider — in order to keep my budget. These transactions can reveal sensitive information (health, beliefs, union membership…), and I expressly agree to them being processed for this purpose alone. Pluclair contacts my bank only when I ask for a refresh. I can withdraw this consent at any time by disconnecting my bank.",
    consentRequired: "Tick the consent box first.",
    consentMissingTitle: "Confirm your consent",
    consentMissingBody:
      "Pluclair now records this consent before reading bank data. Please confirm it for your connection.",
    consentConfirm: "I agree",
    openSite: "Open open-banking.io",
    dropTitle: "Drop credentials.json here",
    dropHint: "Any name works — the file you download may carry a date.",
    chooseFile: "Choose the file",
    checking: "Checking your file…",
    fileTooLarge: "That file is too big to be a credentials file.",
    fileNotCredentials:
      "That isn't an open-banking.io credentials file. Download credentials.json again and drop that one.",
    fileMissingApiKey:
      "This file holds your encryption key but no API key: it's the export from the “Encryption key” card. On the Developers page, create an API key and choose “Download credentials.json” in the window that shows it.",
    fileWrongService:
      "That credentials file is for another service, not open-banking.io.",
    fileRejected:
      "open-banking.io didn't accept the key in that file — it may have been deleted. Create a new API key and download the file again.",
    fileKeyMismatch:
      "The private key in that file doesn't open your data. Download credentials.json again.",
    openBankingUnreachable:
      "open-banking.io couldn't be reached, so your file wasn't saved. Try again in a moment.",
    saveFailed: "Your file couldn't be saved. Try again.",
    connectedPaused:
      "Your file works, but open-banking.io has paused syncing until its wallet is topped up.",
    noAccountsYet:
      "Your file works, but no bank is connected on open-banking.io yet. Connect one there, then come back here.",
    checkAgain: "Check again",
    unavailable: "Bank connection isn't available here yet.",
    unreachable: "Couldn't reach Pluclair just now. Try again in a moment.",
    notConnected: "No bank is connected.",
    priceNote: "About €3 a month, paid to open-banking.io.",
    connected: "Your bank is connected.",
    importTitle: "Bringing in your history",
    importBody:
      "Keep this page open. If you leave, it picks up where it stopped next time.",
    importAccountDone: { one: "{count} entry", other: "{count} entries" },
    importDone: "Your history is in.",
    reviewCta: { one: "Review {count} entry", other: "Review {count} entries" },
    toBearing: "See your balance",
    statusConnected: "Syncing",
    lastSynced: "Last synced {when}",
    neverSynced: "Not synced yet",
    sourceOwner: "Connected through this deployment's own credentials.",
    ownerUpload:
      "Upload your credentials file to keep this connection on your account rather than in this deployment's settings.",
    ownerUploadCta: "Upload the file",
    consentUntilAt: "Your consent at {bank} runs until {date}.",
    consentSoonAt:
      "Your consent at {bank} ends on {date}. Renew it at open-banking.io to keep syncing.",
    consentUntil: "Your bank's consent runs until {date}.",
    consentSoon:
      "Your bank's consent ends on {date}. Renew it on open-banking.io to keep syncing.",
    consentEnded:
      "Your bank's consent has ended. Renew it on open-banking.io to start syncing again.",
    details: "Details",
    renew: "Renew",
    expiredTitle: "Pluclair can no longer read your account",
    expiredBody:
      "open-banking.io stopped accepting your credentials file — usually because its API key was deleted. Create a new key, download the file again and drop it here. Everything already imported stays.",
    reconnect: "Upload a new file",
    replaceFile: "Replace the credentials file",
    pausedTitle: "Syncing is paused",
    pausedBody: "open-banking.io paused it until its wallet is topped up.",
    errorTitle: "Your bank couldn't be reached",
    errorBody: "It will be tried again at the next sync.",
    disconnect: "Disconnect",
    disconnectTitle: "Disconnect your bank?",
    disconnectBody:
      "Syncing stops and your credentials file is deleted from Pluclair.",
    disconnectApiKey:
      "Then delete its API key on open-banking.io, and close your account there if you no longer need it.",
    keepImported: "Keep the imported transactions",
    keepImportedHint: "Your ledger stays as it is.",
    deleteImported: "Delete them too",
    deleteImportedHint: "Only what the bank added. Anything you typed stays.",
    confirmDisconnect: "Disconnect",
    disconnected: "Your bank is disconnected.",
    notConnectedBody:
      "See your real balance, let entries arrive on their own, and have months close themselves.",
    unlockBalance:
      "Your real balance, read from your bank each time you refresh",
    unlockEntries:
      "Entries that arrive and file themselves from your own history",
    unlockArrived: "Charges confirmed as they arrive",
    unlockClose: "Months that close themselves on your reading day",
    profileLink: "Bank connection",
    /* What each invitation promises, on the surface it appears on. */
    inviteBearing:
      "See your real balance, read from your bank each time you refresh.",
    inviteWelcome: "Let your bank fill this in for you.",
    inviteLedger:
      "Stop typing: connect your bank and entries arrive on their own.",
    invitePlan: "Your balance gets read for you, and months close themselves.",
    dismissInvite: "Don't show this again",
  },

  /**
   * The Bearing, rebuilt around one month: what the account holds, where the
   * month ends, and what it went on.
   *
   * The figures' names change with what they can claim. A balance read from
   * the bank is "on your account"; one carried from a close is the same
   * words with a caption saying so; with neither, the screen counts the
   * month's net and says that instead of pretending it is a balance.
   */
  notifyAsk: {
    question: "Get the Monday recap, and a warning before an overdraft?",
    enable: "Turn on",
  },
  setup: {
    later: "Later",
    withoutBank: "Without a bank",
    balance: {
      title: "How much is in your account today?",
      body: "The amount your bank shows. Pluclair starts from it to tell you what you have left until your next pay day.",
      save: "Save",
    },
    salary: {
      title: "Your salary",
      body: "Its amount and its day: that is what Pluclair counts what you have left up to.",
      action: "Add my salary",
    },
    charges: {
      title: "Your fixed charges",
      body: "Rent, electricity, internet, phone… They add themselves every month.",
      action: "Add my charges",
    },
    close: {
      title: "Your first month review, on {date}",
      body: "That day, note your account's balance: Pluclair compares it with what you recorded and finds what slipped through.",
    },
  },
  yearReview: {
    tapToStart: "Tap to begin",
    keptTitle: "What the year kept",
    closesTitle: "Your month reviews",
    categoryTitle: "What moved most",
    milestonesTitle: "The milestones you reached",
    shareTitle: "Your year, to share",
    rateOfIncome: "of your income",
    replay: "Watch again",
    close: "Close",
    pause: "Pause",
    play: "Play",
    next: "Next",
    previous: "Previous",
    slideOf: "{step} of {total}",
    title: "Your {year}",
    lead: "The year gone, in a few figures, all of them from your accounts.",
    keptCaption: "kept in {year}",
    keptRate: "that is {rate} of your income",
    keptFromCloses: "From your month reviews.",
    keptFromRecorded:
      "Your income less your recorded spending: with no month review, nothing checks it.",
    closesCaption: { one: "month reviewed", other: "months reviewed" },
    bestRun: {
      one: "Longest run: {count} month",
      other: "Longest run: {count} months",
    },
    categoryChangeCaption: "{name}, against {previous}",
    categoryShareCaption: "{name}, of your spending",
    milestonesCaption: {
      one: "milestone reached",
      other: "milestones reached",
    },
    share: "Share",
    shareHint: "The image shows no amount: percentages and counts.",
    download: "Download the image",
    ready: "Your {year} is ready",
    readyBody: "What the year kept, your month reviews, what moved most.",
    open: "See it",
    seen: "Seen",
    nothing: "Nothing to tell for {year}: no transaction and no month review.",
    imageTitle: "My {year}",
    imageKeptCaption: "of my income kept",
    imageCategoryChangeCaption: "{name}, against {previous}",
    imageCategoryShareCaption: "{name}, of my spending",
    imageRunCaption: {
      one: "month, my longest run",
      other: "months, my longest run",
    },
  },
  /** The Android home-screen widget: « Il vous reste » and two ways in. */
  widget: {
    add: "Add a spend",
  },
  leftToSpend: {
    title: "You have",
    missing: "You are short",
    untilPayDay: "until {date}",
    untilMonthEnd: "until the end of the month",
    byPayDay: "by {date}",
    byMonthEnd: "by the end of the month",
    perDay: "that is {amount} a day",
    card: "of which {amount} on the card, debited on {date}",
  },
  bearingMonth: {
    onAccount: "On your account",
    expectedEnd: "Expected at month end",
    startedWith: "Started with",
    endedWith: "Ended with",
    expectedStart: "Expected to start with",
    netSoFar: "This month so far",
    netByEnd: "By month end",
    netMonth: "This month",
    netCaption: "What came in, minus what went out.",
    byAccount: "By account",
    byAccountEnd: "By account, at month end",
    fromBank: "Today, from your bank",
    fromClose: "From your last close, plus what you have recorded since",
    fromReading:
      "From the balance you entered, plus what you have recorded since",
    plannedOnly: "Your charges only — everyday spending is not in this",
    fromToday: "{amount} from today",
    lowestAhead: "Lowest ahead: {amount} on {date}",
    lowest: "Lowest: {amount} on {date}",
    toComeIn: "{amount} still to come in",
    toGoOut: "{amount} still to go out",
    chartLabel: "Balance through {month}",
    netChartLabel: "Net through {month}",
    moreOutflows: {
      one: "+{count} more",
      other: "+{count} more",
    },
    recorded: "Recorded",
    spent: "Spent",
    spentLessSoFar: "{amount} less than {month} by now",
    spentMoreSoFar: "{amount} more than {month} by now",
    spentLess: "{amount} less than {month}",
    spentMore: "{amount} more than {month}",
    spentSame: "Level with {month}",
    stillToCome: "Still to come",
    plannedThisMonth: "Planned this month",
    nothingToCome: "Nothing else planned this month.",
    moreToCome: { one: "+{count} more", other: "+{count} more" },
    seeInLedger: "See in the Ledger",
    whereItWent: "Where it went",
    everythingElse: "Everything else",
    run: { one: "{count}-month run", other: "{count}-month run" },
    runBody: "Months in a row closed under your allowance.",
    bestRun: "Best: {count}",
    noRunYet: "Close a month under your allowance to start a run.",
    invested: "Your investments today",
    /**
     * « Fiabilité du mois »: what backs the month's figures, each line a
     * fact (`@finance/core/month-trust`). An amount and a day are formatted
     * by the client before `t()`.
     */
    trust: {
      title: "Month check",
      typedByHand: "Typed by hand, no statement",
      noLines: "No bank line this month yet",
      coveredUntil: "Statement through {date}",
      chargesArrived: {
        one: "{count} charge arrived",
        other: "{count} charges arrived",
      },
      chargesAwaited: {
        one: "{count} charge still awaited",
        other: "{count} charges still awaited",
      },
      inboxPending: {
        one: "{count} transaction to review",
        other: "{count} transactions to review",
      },
      inboxClear: "Everything filed",
      closed: "Closed: {amount} unrecorded",
      closedClear: "Closed, nothing unrecorded",
      closedBaseline: "Starting balance set",
      closeDue: "Close on {date}",
      closeReady: "Ready to close",
      notClosed: "Not closed",
    },
  },

  /**
   * The Bearing: the whole position, on one screen.
   *
   * Deliberately sparse. This is the app's most figure-dense screen and every
   * sentence added to it is a sentence competing with the numbers it exists
   * to frame — so the words here are a title, five card names and the one
   * line for a reader who has nothing recorded yet, and nothing else.
   *
   * It used to be twice this size. A model arranged the figures, the reader
   * could overrule it by dragging, and that machinery needed a button, a
   * hint, an allowance counter, a drag-handle label, a staleness clause and
   * a whole family of refusals for when the model answered badly. Five fixed
   * cards need none of it: nothing is ranked, so nothing has to explain its
   * ranking or apologise for failing to produce one.
   */
  bearing: {
    panel: {
      /**
       * The phone's `cash-accounts` block. Shared with the web's
       * `CashAccountsCard`, which said the same two lines in its own
       * pre-existing English until this key replaced them; its body goes on
       * to explain the tick box the phone's read-only list does not have,
       * which is why the body's continuation and the "last read" line live
       * under `cashAccounts.*` instead of here.
       */
      cashAccountsLapsed: "Consent has lapsed — nothing can be read from it",
    },
    /**
     * What the ring reads out — see `resolveSpine`'s doc comment in
     * `packages/core/src/spine.ts` for the ladder behind it.
     *
     * The spine was one figure, one ring and one flame fixed above the bento,
     * and it had a `regionLabel` ("Where you stand") naming that band. The
     * band is gone: the figure is the page's own headline, the ring lives
     * inside the "Your run" card, whose name already names it, and the flame
     * is not drawn there because `streak` and `best-streak` are figures the
     * same card lists as rows. So only the ring's own wording is left here.
     * The flame badge was the one thing on this surface that borrowed
     * `month.streakInARow` and `month.bestStreak`; both keys stay where they
     * are and are still said by `MonthScore` and `MonthCloseHistory` on both
     * clients, but nothing under `bearing.spine` reaches for them any more.
     */
    spine: {
      /** The rest of the attention list, folded behind the one row shown. */
      moreWaiting: {
        one: "+{count} more waiting",
        other: "+{count} more waiting",
      },
    },
  },

  /**
   * Validation and refusal messages.
   *
   * Zod schemas are built when their module loads, long before any request
   * has a locale, so they carry these keys rather than these sentences and
   * the client resolves them at the point it shows a toast.
   */
  /**
   * When a page cannot be drawn at all.
   *
   * Two screens with nothing else in common beyond being the last thing a
   * reader sees before they give up, which is exactly why they are worth
   * translating: the app is at its least trustworthy here, and a paragraph
   * that switches to English while apologising is one more thing gone wrong.
   */
  errorPage: {
    title: "Something went wrong",
    appFailed: "App failed to start",
    body: "We couldn’t load this page. Your data is safe — try again, and if the problem persists, sign out and back in.",
    tryAgain: "Try again",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you’re looking for doesn’t exist or has moved.",
    goHome: "Go home",
  },

  /**
   * The refresh, in both its shapes.
   *
   * The icon in the header has no visible words at all — these are its
   * accessible name and its tooltip — and the wide one in the sidebar says
   * how old the figures are beside them.
   */
  refresh: {
    reloadEverything: "Reload everything",
    askingBank: "Asking your bank…",
    lastChecked: "Refresh — last checked {age}",
    askBank: "Ask your bank for anything new",
    unreachable: "Could not reach your bank just now.",
    coolingDown: "Your bank was asked moments ago — try again in {seconds}s.",
    allowanceSpent:
      "Today's {allowance} automatic checks are used up. Pressing Refresh yourself still works.",
    nothingToPull: "No connected account can be read right now.",
    onlyWhenAsked: "Pluclair asks your bank only when you refresh.",
    noBank: "No bank is connected to this account.",
    bankDidNotAnswer: "Your bank did not answer just now.",
    reloadedNoBank: "Reloaded — no bank is connected.",
    reloadedRejected:
      "Reloaded — open-banking.io no longer accepts your credentials file. Upload a new one to sync again.",
    reloadedPaused:
      "Reloaded — open-banking.io has paused syncing until its wallet is topped up.",
    reloadedUnreachable:
      "Reloaded — your bank could not be reached. It will be tried again.",
  },

  /** Sending again what is still only on this device. */
  outbox: {
    waiting: {
      one: "{count} entry waiting to sync",
      other: "{count} entries waiting to sync",
    },
    retry: "Retry",
  },

  /** The panel that replaces every dropdown: `components/ui/Picker`. */
  picker: {
    choose: "Choose",
    search: "Search",
    searchCategories: "Search categories",
    chooseCategory: "Choose a category",
    kindOfCategory: "Kind of category",
    noMatch: "Nothing matches “{query}”.",
  },

  errors: {
    emailNotConfirmed:
      "Confirm your address first: open the link we sent you by email.",
    tooManyAttempts: "Too many tries. Wait a few minutes and try again.",
    signInFailed: "Signing in did not work. Try again.",
    accountExists: "There is already an account with this address. Sign in.",
    signUpClosed: "Sign-ups are closed for now.",
    signUpFailed:
      "Signing up did not go through on our side. Try again in a few minutes, or continue with Google.",
    resendTooSoon: "One was just sent. Wait a minute before asking for another.",
    resendFailed: "It could not be sent again. Try again in a moment.",
    alreadyThere: "That is already saved.",
    stillInUse: "It is still used elsewhere, so nothing was deleted.",
    notAllowed: "You do not have access to that.",
    notFound: "Not found — it may already have been deleted.",
    offline: "No connection right now. Try again in a moment.",
    couldNotSave: "That did not save. Try again.",
    demoReadOnly:
      "The demo is read-only: a sample everyone looks at. Create your own account to write.",
    /**
     * Validation messages, carried by the Zod schemas as keys.
     *
     * A schema is built when its module loads, before any request has a
     * language, so it cannot translate its own message. It emits the key and
     * whoever shows the failure resolves it — see `resolveMessage` in
     * `../t` for why that is safe for the other errors sharing the field.
     */
    amountPositive: "Amount must be positive",
    invalidDate: "Invalid date",
    nothingSelected: "Nothing selected",
    tooManySelected: "Select at most 200 transactions at a time",
    pickCategory: "Pick a category",
    pickDay: "Pick a day between 1 and 28",
    pickRecurring: "Pick a recurring item",
    selectEtf: "Select an ETF from the search results",
    endBeforeStart: "End date must be on or after start date",
    passwordTooShort: "Password must be at least 6 characters",
    passwordsDiffer: "The two passwords are not the same",
    invalidEmail: "That is not an email address",
    /** The three shapes a failed password update takes, from Supabase's own error code. */
    samePassword: "The new password must be different from the old one",
    passwordTooWeak:
      "That password is too weak — choose a longer or less common one",
    passwordNotSaved:
      "The password could not be saved. Ask for a new link and try again.",
    /** The two shapes a failed reset *request* takes, from Supabase's own error code. */
    resetTooMany: "Too many links asked for. Wait a few minutes and try again.",
    resetNotSent: "The link could not be sent. Try again in a moment.",
    descriptionTooLong: "Description must be 500 characters or less",
    nameTooLong100: "Name must be 100 characters or less",
    nameRequiredCustom: "Name is required for custom holdings",
    shareCountRequired: "Share count is required",
    advanceAboveTotal: "The advance must be smaller than the whole pay",
    advanceSameDay: "The advance comes on another day than the rest of the pay",
    invalidMonths: "Choose months between January and December",
    followsPurchasesMonthly: "A transfer that follows your DCAs is monthly",
    followsPurchasesCategory: "Only a broker transfer can follow your DCAs",
    noDcaToFollow: "No DCA next month: give this transfer an amount",
    capNotNegative: "A budget cannot be negative",
    zeroOrMore: "Must be 0 or more",
    positiveNumber: "Enter a positive number (comma or dot for decimals)",
    chargeAsPercent: "Enter the charge as a percentage, e.g. 0.20",
    chargeTooHigh: "That looks too high — enter 0.20 for 0.20%, not 20",
    notAnIsin: "That does not look like an ISIN, e.g. IE00B4L5Y983",
    notABalance: "That does not look like a balance",
    notACap: "That does not look like a budget",
    undoGone: "This deletion can no longer be undone.",
    invalidInput: "Invalid input",
    notAuthenticated: "Not authenticated",
    nameRequired: "Name is required",
    nameTooLong: "Name is too long",
    areaRequired: "Enter the area in m²",
    shareRange: "The share must be between 0 and 100%",
    roomsRange: "Rooms run from 1 to 100",
    growthRange: "Growth must be between −20 and 20% a year",
    rateRange: "The rate must be between 0 and 20%",
    insuranceRateRange: "The insurance rate must be between 0 and 5%",
    monthsRange: "The length must be between 1 and 600 months",
    insuranceOneWay: "Insurance is a monthly amount or a rate, not both",
    inFineNoDeferral: "An interest-only loan has no deferral",
    deferralMonthsRequired: "Enter how many months the deferral lasts",
    deferralTooLong: "The deferral must leave at least one payment to make",
    deleteConfirmation: "Type DELETE to confirm",
    targetsMustTotal100: "Targets must add up to 100%.",
  },
  actions: actionsEn,
  removal: removalEn,
  planPhone: planPhoneEn,
  mix: mixEn,
  planWeb: planWebEn,
  futurePlan: futurePlanEn,
  trajectory: trajectoryEn,
  accounts: accountsEn,
  placementsWeb: placementsWebEn,
  placementsPhone: placementsPhoneEn,
  moreScreens: moreScreensEn,
  formPickers: formPickersEn,
  reviewScreens: reviewScreensEn,
  planScreen: planScreenEn,
  homeScreen: homeScreenEn,
  property: propertyEn,
  space: spaceEn,
  ask: askEn,
  rules: rulesEn,
  palette: paletteEn,
  monthShare: monthShareEn,
  events: eventsEn,
  demo: demoEn,
  listener: listenerEn,
} satisfies MessageTree;

export type Messages = typeof en;
