/**
 * The phone's three pages, « Le mix » (docs/plans/PHONE_MIX_PLAN.md);
 * mounted by `en.ts` as `mix`.
 */
export const mixEn = {
  /** The dock's three names. */
  month: "Month",
  wealth: "Wealth",
  ahead: "Ahead",
  /** Read after a page's name when something waits on it. */
  waits: "something is waiting",
  back: "Back",

  raise: "Open",
  lower: "Close",
  edit: "Edit",
  remove: "Delete",
  refresh: "Refresh",
  checked: "Last checked {age}",
  seeAll: { one: "{count} more", other: "{count} more" },
  seeLess: "Show less",

  /** Under Month's figure. */
  expected: "Expected on {date}: {amount}",
  expectedEnd: "Expected on {date}",
  heldOn: "Held on {date}",
  plannedOn: "Expected on {date}",
  netSoFar: "This month so far",
  netEnd: "Over the month",
  curveLabel: "The account through the month",

  /** Month's sheet. */
  untilTheEnd: "Until {date}",
  monthDetail: "The month in detail",
  search: "Search",
  /** A few letters each: they stand under a drawing, four abreast. */
  tileCategories: "Categories",
  tileDetail: "Details",
  tilePlan: "The Plan",
  tileRecurring: "Recurring",
  tileAsk: "Ask",
  tileHide: "Hide",
  tileShow: "Show",
  tileAddAccount: "Add",
  nothingYet: "Nothing recorded this month.",

  /** Under Wealth's figure. */
  withAccount: "of which {amount} in the current account",
  withoutAccount: "Not counting the current account, whose balance isn't known",
  savings: "Savings",
  investments: "Investments",
  property: "Property",
  startWealth: "Add an account",
  /** Under the finger: a past month, worked back from today. */
  wealthOn: "{date}, an estimate, current account aside",
  wealthCurve: "Your wealth over the months",
  partCurve: "{name} over the months",
  since: "Since {month}",
  accounts: "Accounts",
  yours: "{share} is yours",
  /** A home owned through the shared space. */
  yourPart: "Your part",

  owed: "{amount} still owed to the bank",
  setAside: "{amount} set aside each month",
  line: "Holding",
  priceYear: "Price over a year",
  gain: "Gain",

  /** Under Ahead's figure. */
  inYears: {
    one: "In {count} year, in today's euros, between {low} and {high}",
    other: "In {count} years, in today's euros, between {low} and {high}",
  },
  readYear: {
    one: "In {count} year, between {low} and {high}",
    other: "In {count} years, between {low} and {high}",
  },
  readAt: "{when}, between {low} and {high}",
  today: "Today",
  history:
    "The middle start since 1970; eight in ten ended between these two figures. The past is no promise.",
  planDetail: "The Plan in detail",
  allRecurring: "All recurring",
  toConfirm: {
    one: "{count} entry to confirm on the Month page",
    other: "{count} entries to confirm on the Month page",
  },
  closeMonth: "Close the month",
  welcomeBody:
    "Two minutes now, and the Month page will show real figures instead of zeros.",
  leftJoint: "Left each month",
  removeRecurring: "Delete “{name}”?",
};
