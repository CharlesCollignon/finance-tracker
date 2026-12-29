# How Pluclair works

The working guide to the app as it is today: what each part is, where each
figure is computed, and what is known to be wrong. Written for whoever works
on the repository next, human or agent. Every phase of
`docs/plans/PLUCLAIR_UPGRADE_PLAN.md` updates it before it closes.

Last updated: docs foundation — sections moved to `docs/feature-map.md`,
gates to `AGENTS.md` (2026-11-16). Sections below that predate it still say
when they were last true.

## Shape

| Part            | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/web`      | Next.js 16.2 App Router. Server components read Supabase with the user's cookie session; server actions write.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `apps/mobile`   | Expo 57 with expo-router and NativeWind, dark only. Reads and writes Supabase directly under RLS; calls the web app for the month read (`POST /api/month-read`) and a bank refresh (`POST /api/bank/refresh`) with a bearer token.                                                                                                                                                                                                                                                                                                                                 |
| `packages/core` | Pure TypeScript shared by both apps and shipped to them as source: every calculation, every zod schema, every string (`src/i18n/messages/en.ts`, `fr.ts`).                                                                                                                                                                                                                                                                                                                                                                                                         |
| `packages/data` | The Supabase reads and writes both apps make, written once and handed the caller's client (`Db`): recurring templates and occurrences, transactions (`ledger`, `month-ledger`, `history`), deletes and their undo (`deletions`), categories and their seeding, fulfilment, the month close, the month's balance, the bank's balance, the review inbox (`bank-inbox`), positions and wallet plans, instrument readings, savings accounts, properties and their loans (`properties`), preferences, the weekly recap, delete-all. `pnpm --filter @finance/data test`. |
| `supabase/`     | Migrations `001`–`088` (listed in `docs/feature-map.md`), SQL tests in `tests/`, one edge function, the auth e-mails.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

Vocabulary is fixed by `CONTEXT.md`; product commitments by
`apps/web/PRODUCT.md`; visual rules by `apps/web/DESIGN.md` and
`apps/mobile/DESIGN.md`.

## Sections

Which web route and phone screen show each feature, and the modules, tables,
server routes, notifications and flags behind it, are in
`docs/feature-map.md`. That file is checked against the code by
`pnpm check:docs`, so it is the one to trust when this guide and the code
disagree.

## Conventions for a write

- **Where it lives.** A read or write both apps make goes in `packages/data`,
  taking `db` (the caller's Supabase client) and `userId`, validating its own
  input with core's zod schemas. Each app keeps a thin wrapper under its old
  name: `asUser` in `apps/web/lib/actions/as-user.ts` (who is asking, the
  write, then `revalidateApp()` on success) and its twin in the phone's
  `lib/mutations.ts` (no redraw to ask for: the client's fetch announces the
  write).
- **What it returns.** `ActionResult<T>` from `@finance/core/action-result`:
  `success` with an optional `message` and whatever the write reports, or an
  `error` — always a catalogue key or a sentence already in the reader's
  words. Database refusals go through `dbError` (`@finance/data/errors`) and
  auth failures through `signInErrorKey`/`signUpErrorKey`
  (`@finance/core/auth-errors`); Postgres' and Supabase's own English never
  reaches a toast.
- **Types.** The schema's types are generated (`pnpm gen:types` after a
  migration is applied locally) and narrowed in
  `packages/core/src/types/database.ts`.
- **Deletes can be taken back.** A transaction or a category deleted is
  marked (`deleted_at`, migration `036`) and the select policies hide it;
  the delete returns an undo token (`@finance/data/deletions`) that the toast's
  Undo spends through `restore_deletion`, on both apps
  (`useDeletedToast`). Undo also lifts the skip a charge's delete wrote. The
  nightly `/api/cron/sweep` deletes for good what is still marked after 30
  days. Without migration `036` a delete is final and no Undo is offered.
- **Feedback.** Every committed write answers with a toast. Rows a web delete
  removes leave at once (`useOptimistic`) and come back if it fails.

## How every surface stays current

Neither app keeps a client cache; each screen reads what it shows, and a
write anywhere has to reach every screen that shows it.

- **Web.** Every server action ends in `revalidateApp()`
  (`lib/revalidate-paths.ts`), which revalidates the `(app)` route group as a
  layout: every app page, including ones added later, and none of the
  marketing pages. `LiveRefresh` in the app layout covers writes made
  elsewhere: a layout render it did not ask for means this tab wrote, which it
  announces on a BroadcastChannel so other tabs redraw; and a tab coming back
  into view or focus after more than a minute away redraws, which is how the
  phone's and the bank cron's writes reach an open browser.
- **Phone.** The Supabase client and `callWebApi` go through
  `announcingFetch` (`lib/data-version.ts`): a successful write announces the
  data area of the table or route it wrote to. Screens load with
  `useRefreshable(loader, deps, { reads })`; a write to an area a screen reads
  reloads it in place if it is in view, and marks it stale otherwise until it
  is shown again. Coming back from the background, a notification arriving or
  tapped, and the month turning over reload what is in view
  (`hooks/useAppForeground.ts`, `MonthProvider`).
- **Both.** Every query that can pass the server's 1,000-row cap goes through
  `allRows` (`packages/core/src/paging.ts`).
- **The display currency** is a cookie on the web (`pluclair-currency`), read
  by the server to seed `useCurrency` as the language is, so the first paint
  has the right symbol; on the phone it stays in the device's storage.

## Notifications

Sent from the web server to browsers (Web Push, VAPID) and phones (Expo
push), by `apps/web/lib/push/deliver.ts`: it drops the kinds the user turned
off (`user_preferences.notification_prefs`, every kind on unless set to
`false`), holds everything in the quiet hours (21:00–08:00 Paris) without
logging it so the next run sends it, and logs each key in `notification_log`
before sending, so nothing is said twice.

| Kind        | What                                                                                                                                                                        | Sent by                           | Key                                                                                                                                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `recap`     | Monday: last week, the month so far, still to come                                                                                                                          | notify cron, Mondays              | `recap:<monday>`                                                                                                                                 |
| `overdraft` | The balance dips below zero on a day ahead                                                                                                                                  | notify cron                       | `overdraft:<month>`                                                                                                                              |
| `close`     | The reading day; a month a bank closed                                                                                                                                      | notify cron; refresh cron         | `close:` / `closed:`                                                                                                                             |
| `bigCharge` | Tomorrow, a charge over twice the usual, or yearly                                                                                                                          | notify cron                       | `big-charge:<tomorrow>`                                                                                                                          |
| `arrived`   | Movements that look like a planned charge arrived                                                                                                                           | notify cron                       | `arrived:<day>`                                                                                                                                  |
| `spending`  | Debits the bank brought since last told, by shop and amount (last 3 days only); covers the review when both are due                                                         | refresh cron                      | `spending:<newest row>`                                                                                                                          |
| `review`    | New bank rows waiting for a category                                                                                                                                        | refresh cron                      | `bank-review:<day>`                                                                                                                              |
| `milestone` | A new milestone passed since the last one celebrated                                                                                                                        | notify cron                       | `milestone:<amount>`                                                                                                                             |
| `year`      | January: « Votre année » is ready, for a year with something to tell                                                                                                        | notify cron                       | `year:<year>`                                                                                                                                    |
| `property`  | Half a loan repaid, its last payment, half a home the user's; a home's new estimate after a DVF half-year                                                                   | notify cron; market cron          | `property:half:<loan>`, `property:last:<loan>`, `property:equity-half:<property>`, `property:market:<property>:<half-year>`                      |
| `monthOpen` | A new month has opened                                                                                                                                                      | notify cron                       | `month-open:<month>`                                                                                                                             |
| `bank`      | The connection needs renewing or has stopped                                                                                                                                | notify cron                       | `bank-consent:`, `bank-expired:`, `bank-paused:`                                                                                                 |
| `community` | Entraide: an answer to the reader's question, their answer marked « Résolu »; a report, to the moderators; a hidden message, to its author; a decision, to whoever reported | Entraide's actions, as it happens | `community:answer:<reply>`, `community:solved:<reply>`, `community:report:<report>`, `community:hidden:<decision>`, `community:settled:<report>` |

Entraide's two are not a cron's: they are sent as the answer or the mark
happens (`apps/web/lib/entraide-push.ts`, after the reply has gone back), so
one held by the quiet hours is not sent later.

The messages are built in `packages/core/src/push-messages.ts`,
`push-digest.ts` and `weekly-recap.ts`; the figures behind them come from the
same `@finance/data` reads the screens use (`month-balance`, `weekly-recap`,
`month-close`), so a push and the screen it opens agree. The overdraft
warning only speaks on a balance read from the bank or carried from a close.

Permission is offered once, in context: on the toast that confirms the
first transaction saved from the add sheet, while the browser or the phone
has not been asked yet (`shouldOfferPush` in `lib/push-client.ts`,
`shouldOfferReminders` in the phone's `lib/notifications.ts`). Profile, and
the phone's Récurrents, still turn it on by hand.

A phone with a push token gets everything from the server and schedules
nothing itself; one without (Expo Go, no project id) falls back to local
reminders for its charges and the month opening, under the same switches
(`bigCharge` and `monthOpen`).

A property's moments (`property-moments.ts`) are a change, not a state: a
loan's half, its last payment and half a home the user's (its loans owing
half its value or less, through the payments, at today's estimate) count
for a month after the day, so a loan
that passed half before the app knew it is not news, and a new estimate only
when a reading's last sale reaches a half-year the reading before did not —
twice a year at most, since DVF grows twice a year. The market cron runs on
Mondays at 09:00 UTC, after the quiet hours: a held estimate would be lost,
since the next reading is no longer new. The `property` switch is shown only
to an account with `property.track` (`shownNotificationKinds`), and a tapped
one opens the property on the phone too (`push-routes.ts`). On the loan's
card, the moment is a gold pill that pops the first time a device sees it
(`use-moment-seen.ts` on the web, `lib/moments.ts` on the phone).

The recap says, of last week, what changed in the subscriptions too: a price
that went up, a new one, one that stopped, two of a kind
(`watchSubscriptions`, worked out from the year of rows the recap already
reads, no push of its own). The recap is the only place they are told:
Récurrents listed them all under « Abonnements » until October 2026, when
the owner took the block off both apps.

The recap is also a card on Mois, Monday to Wednesday, until « Vu »
(`dismissed_prompts`, `recap:<monday>`); the `recap` switch hides both. On
the web the card offers the Monday push to a browser that has not taken
notifications yet. The milestone already celebrated on the Plan is the
account's (`user_preferences.milestone_seen`), so every device agrees; the
push for a new one (`@finance/data/plan-wealth`, the Plan's own figure at
today's prices) leaves it unmarked, so the Plan still shows it as new.

## Where each figure is computed

| Figure                                                                                                      | Core module                                                                                                    |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Monthly summary and its `current` / `month_end` views                                                       | `monthly-summary.ts`, `budget.ts`                                                                              |
| « Il vous reste » (left to spend) until the next pay day, and per day                                       | `left-to-spend.ts`; read by `@finance/data/left-to-spend` (next month's line too when the pay day falls in it) |
| Mois' setup cards, one at a time                                                                       | `setup-steps.ts`                                                                                               |
| The Journal's search: words in a note or a category name, or an amount                                      | `ledger-search.ts`; every month through `@finance/data/ledger-search`                                          |
| The Journal's list: the half shown, the rows a filter keeps, their order, their days, the figures over them, the category and type filters| `ledger-view.ts` (`buildLedgerView`, both apps; selection in `selection.ts`)                                   |
| Subscriptions: what is paid every month or year, a price up, a new one, one stopped, two of a kind          | `subscription-watch.ts`; read by `@finance/data/subscriptions`, and in the recap (`weekly-recap.ts`)           |
| Month close, Kept, Unrecorded spending                                                                      | `month-close.ts` (closes in `month_closes`; reading day in `month_close_settings.close_day`, default 5)        |
| Forward projection, runway                                                                                  | `projection.ts`                                                                                                |
| Plan: what if, milestones, cushion, long view (2026 French tax)                                             | `future-plan.ts` (rates in `FRENCH_TAX_2026`; revisit each January and August)                                 |
| Savings accounts: balance, rate, interest, ceilings (2026)                                                  | `savings-accounts.ts` (rates in `FRENCH_SAVINGS_2026`; revisit each February and August)                       |
| Bearing cards and tiles                                                                                     | `bearing-cards.ts`, `bearing-tiles.ts`, `bearing-facts.ts`                                                     |
| Category findings                                                                                           | `category-findings.ts`                                                                                         |
| « Toutes vos lignes »: every holding's value, share, return and price move; the return in percent beside a gain | `holdings-overview.ts` (`buildHoldingsOverview`, `returnShare`), on the price series of `instrument-price-series.ts` |
| What a line has in it: its typed figures plus what was bought since, and which purchases are its own (the mark of migration `090`, else its DCA, else a category it is alone in). What stays once its DCA goes | `investment-positions.ts` (`carriedFigures`, `isPurchaseOf`, `standingPosition`), written by `@finance/data/recurring-positions` |
| PEA ceiling and five-year date                                                                              | `pea.ts`                                                                                                       |
| A loan's schedule, outstanding principal, cost                                                              | `loan-schedule.ts`                                                                                             |
| A property's estimated value, net value, gain, principal repaid                                             | `property.ts` (and `valueSourceLine`, the sentence that says where a value comes from)                         |
| A property's price history: the purchase price carried quarter by quarter by its area's index | `property-history.ts` (`priceHistory`), on the path `price-index.ts` `carryPath` gives; filled by `getProperties` as `market.purchasePath` |
| Net worth; a property at the long view's horizon (2026 tax on a sale's gain); the loans still running       | `property-future.ts` (rates in `FRENCH_PROPERTY_GAINS_2026`; revisit each January)                             |
| A property's market reading (DVF sales, 500 m or the commune)                                               | `market-reading.ts` (rules in `MARKET_RULES`)                                                                  |
| A let property's month: rent, charges, loans, what it leaves, gross and net yield; the DPE letting calendar | `rental.ts` (dates in `FRENCH_LETTING_2026`; revisit each January)                                             |
| A let property's asking rents (ANIL « Carte des loyers »)                                                   | `rent-reference.ts` (cautions in `ANIL_RULES`)                                                                 |
| The Notaires–INSEE index, and which series carries a place                                                  | `price-index.ts` (series in `seriesFor`)                                                                       |
| Fund costs, look-through, target trades                                                                     | `fund-costs.ts`, `look-through.ts`, `look-through-target.ts`                                                   |
| Money-weighted return                                                                                       | `xirr.ts`, `investment-returns.ts`                                                                             |
| « Dividendes et plus-values réalisées »: realised gains per wallet and year (first in, first out), dividends and fees by year| `investment-events.ts` (rows read by `@finance/data/investment-events`)                                        |
| « Fiabilité du mois »: the lines' reach, the occurrences arrived and awaited, the review, the close         | `month-trust.ts` (read by `@finance/data/bearing-month`, the coverage from `@finance/data/statements`)        |
| « Équilibre entre vous »: each partner's part of the joint spending against what they put in                | `space-balance.ts` (read by `@finance/data/space-balance`, `space_contributions`)                             |

## AI features

Only on the user's own AI account: connected from Profile through OpenRouter,
paid by them, with the model they chose (`lib/ai/writer.ts`). Pluclair has no
model key of its own; without an account nothing is written and the screens
invite the person to connect one (`ConnectAiInvite`). Called only from the web
server (the phone goes through `/api/month-read`, `/api/ask` and the like). The
model never writes a figure: it names a fact by id and the app substitutes its
own value; `verify*` functions in core reject or trim anything else.

Each feature keeps its reservation — a cooldown and one call in flight — under
`ACCOUNT_ALLOWANCE`, a ceiling no month reaches, against a runaway client.

| Feature                                             | Web entry                               | Besides the ceiling          |
| --------------------------------------------------- | --------------------------------------- | ---------------------------- |
| Month read                                          | `lib/month-read/`                       | —                            |
| Category read                                       | `lib/category-read/`                    | —                            |
| Finding ordering                                    | `lib/category-selection/`               | —                            |
| Wallet read                                         | `lib/wallet-read/`                      | Refused when nothing changed |
| Instrument reading (web search, then transcription) | `lib/instrument-reading/`, nightly cron | Only ISINs the user holds    |
| Ask Pluclair                                        | `lib/ask/`                              | Kept 30 days, then swept     |

What goes over the wire: aggregates and names the user typed (category and
holding names), the month's category totals, and for the
month in progress the total the day-to-day accounts hold. Never merchants or
individual payments. Instrument reading sends the name, symbol and ISIN of a
held instrument.

## Finding a security

A holding is priced from its listing (`instrument_symbol`, Yahoo's), and
known by its ISIN. Both are looked for in `@finance/core/market`, by the web
from its server and by the phone directly:

- **Searching** (`market/yahoo.ts`): a name, a ticker or an ISIN goes to
  Yahoo. `instrumentQueryKind` first tells an ISIN half typed, or mistyped
  (its last character is a check digit), from a query worth sending. Yahoo's
  search does not know about one ISIN in eight of those people commonly hold,
  though it prices them: OpenFIGI then gives the tickers of that ISIN, and
  Yahoo the price of each.
- **The ISIN behind a listing** (`market/isin.ts`, `findIsin`): a search by
  name never gives one. ESMA's register of securities (FIRDS) gives the ISINs
  under that name, and OpenFIGI says which of them is quoted under that
  ticker on that exchange. One that nothing confirms is not proposed. The
  position's form asks as soon as it has a listing and shows what it found;
  the person saves it. Nothing writes ISINs in the background: a held ISIN is
  also what instrument reading spends the person's AI account on.
- **The logo** (`market/logo.ts`): Parqet's, by ISIN, then by ticker, then
  the fund house's own mark, then an icon.

## Property value

A property's estimated value is the user's own figure when they gave one;
else its market reading times its area; else its purchase price carried by
the Notaires–INSEE index; else its purchase price (`estimatedValue`). The
reading is made on the web server (`lib/property-market/read.ts`) from
Etalab's DVF files for the commune — three years, widened to five for a thin
one — and kept on the property's own row (`property_market_readings`,
migration 050; per property rather than shared by place, so no session can
learn where others own homes). It is read when a property is added or
changed on the web (with an 8-second wait, after which the cron's to
read), when the phone asks `POST /api/property/market`, and weekly by
`/api/cron/market` (Mondays 09:00 UTC), which also refreshes the index
(`housing_price_index`, readable by every signed-in session, written only by
the service role) and re-reads readings a month old. Addresses are found
through the IGN geocoder from the server (`/api/property/addresses` for the
phone), so IGN never sees a user's IP.

A loan's payment is one recurring template holding the payment and its
insurance — or two, when its insurance is debited apart
(`property_loans.insurance_separate` and `insurance_template_id`, migration
052): one for each debit, so each bank movement confirms its own. On the
loan's card each debit says whether its template follows the schedule
(a euro of room, and the loan's end) and offers the user's monthly expense
templates of about its amount to link — « C'est celle-ci ? », five per cent
or a euro and a half, as a bank movement is matched (`templatesLike`). « La
mettre à jour » sets each to its own amount and the loan's end. The loan's
cost, the payment's split and a let property's month count the insurance
once, from the schedule.

A let property (usage let unfurnished or furnished) has a « Location »
section. Its rent is the income templates attached to it — « Ajouter le
loyer » writes one, monthly, under « Loyers perçus » — its charges the
expense ones, and its loans their schedule, so a loan's payment counts once
(`rentalFigures`). Its asking rents are read with its sales, from the ANIL's
« Carte des loyers » on data.gouv.fr (the latest edition's national table,
kept a day in the server's memory), and kept on its own row
(`property_rent_references`, migration 051) only where the ANIL's cautions
allow: 30 listings in the commune and an adjusted R² of 0.5. Its DPE class
(`properties.energy_class`) gives the letting calendar (`lettingRule`).

On the Plan, with `property.track`, two cards sit beside the savings and
investments and never in them: net worth today (the long view's accounts,
plus the properties' estimated value, less what their loans owe, and when
each loan ends), and the homes at the long view's horizon (each grown at its
`properties.yearly_growth`, 2 % when unset, less what is still owed and the
tax a sale would pay; `propertyGainTax`). The milestones and the long view's
monthly income leave property out.

## The wealth over the months

« Patrimoine » draws what is owned month by month, as far back as anything
dated allows (`@finance/core/wealth-history`, read by
`@finance/data/wealth-history`). No table holds it. It is worked back from
the figures of the page, so its last point is always the page's own:

- **savings**: each account's balance less every movement of its category
  since, from its first known day;
- **investments**: the shares held today less those bought since (the
  ledger's purchases and the broker's operations, one same buy counted once
  within a week), at each month's close (Yahoo, monthly, all it has). A
  holding with no price follows what was put into it;
- **property**: the price paid, carried by the same index as today's
  estimate and brought to meet it, times the share owned, less what each
  loan owed that month.

The current account is left out: its past balances are not kept. A part is
null before its first dated fact, which draws nothing, and the page writes
« — » under the finger. The curve loads after the figures and is simply not
drawn when it cannot be read.

## Mois, first

Both apps gather the month the same way, `@finance/data/bearing-month`
(`readBearingMonth`): the web's `gatherBearingMonth` and the phone's
`gatherHomeMonth` hand it their client and their own pricing of the wallets.
It asks for all it can at once, in three rounds, since a phone waits a whole
round trip for every read asked after another: a new read joins the round its
inputs allow, never a line of its own.
Its parts are a file each on both apps (`SpentCard`, `WhereItWentCard`…); the
phone's balance and what is still to come are in `MonthFigures`.

« À faire » (`TodoStrip`, both apps) is the one list of what waits:
`buildAttention` (the month's: a swallowed row, the close, « C'est
arrivé ? », purchases to confirm, the review, last month's statement for an
importer, a repeat noticed) and `bankAttentionItems` (the person's bank: a
feed that stopped, a consent to renew, accounts awaiting a role), merged by
`sortAttention` into a fixed order. It replaced the attention row and the
two bank banners in October 2026; the decision cards below it keep their
place, and the strip's two in-place items point at them (`/bearing#arrived`,
`/bearing#purchases`). « Fiabilité du mois » (`TrustCard`) sits after the
momentum card and says what the month's figures rest on.

« Il vous reste » is what the Courant accounts hold, less the charges due
before the next pay day, at the lowest point until then, less the marge's
share of those days. The pay day is the next payment of the recurring income
that brings the most in an average month (`timesPerYear`: a quarterly one
counts a third of itself), looked for up to twelve months ahead; with none,
the month's end. A pay or charge due on a weekend or a French public holiday
is expected on the working day before (pay) or after (a charge) —
`moneyDay` in `business-days.ts` — by « Encore à venir », the balance line
and the pay day; its occurrence keeps its own day as its key. A monthly
template can be kept to some months
(`recurring_templates.months`, migration 084); an expense kept that way is
spread over the year like a yearly one (`isSpreadExpense`) by the budget
and the projection. What is still to come (`still-to-come.ts`) owes it on its
day, like any payment, so the balance line and « Il vous reste » keep it back
before it lands; only its `budgetedOutflow`, which reconciles with the budget,
leaves it out. Suggestions
(`recurring-detection.ts`) find gaps of about 2, 3 and 6 months, and monthly
runs that skip the same months, and propose them with those months. A purchase
paid in several times (Alma, Oney, Klarna, Floa, Scalapay, PayPal « 4X »:
`instalments.ts`) is proposed from its first instalment instead, as a monthly
entry from that day to the last instalment (`starts_on`/`ends_on`), its count
read from the line or asked once. It is an Android widget's
figure and one of Questions' readings (`read.left`); the balance card has
not shown it since October 2026, when it left the card with « Puis-je me
permettre ? » and « Comment c'est calculé ? » at the owner's ask. Under the
balance the card says what the month still takes out instead.

It needs a balance. Without a bank or a close, the setup card asks for one:
typed once, it is a reading (`balance_readings`, migration 057) that anchors
the month until a close is newer (`readMonthBalance`), and the overdraft
warning speaks on it. The cards come one at a time — the bank where it can
be connected, else the balance, the salary, the charges, the first close —
and « Plus tard » puts one away for good (`dismissed_prompts`, `setup:<step>`;
the bank's own `bank-invite:bearing`). The salary and charges cards open the
welcome steps on their own (`/welcome?from=` on the web,
`/onboarding?from=` on the phone). A first visit shows the card, not a row of
empty cards: the balance card waits for something recorded, the spent card
for spending, the card of what is to come for a recurring template.

On the phone, a long press of the icon offers « Ajouter une dépense » and
« Le point » (`plugins/with-quick-actions.js`). Android's open their
`pluclair://` address; on iOS, `modules/quick-actions` hands the pressed one
from the app delegate to the router. `/add` opens the add sheet over Mois
(`?add=1`, read by `QuickAddProvider`). Checked through prebuild and
autolinking only, not on a device yet.

On Android there are three home-screen widgets (`react-native-android-widget`,
declared in `app.json`, their handler registered beside Expo Router's entry in
`apps/mobile/index.ts`): « Il vous reste » (two squares by two), Mois and
Patrimoine (four by two). Each opens its page (`pluclair://page/month`,
`pluclair://page/wealth`, sent on by `+native-intent.ts`), and the « + » on
the first two opens the add sheet (`pluclair://add`).

They are drawn with no screen open, from what the phone keeps
(`src/widget/reads.ts`): two reads, the month's and the wealth's, as last
made — the person's own, never the space's — with the privacy blur, the
language and the currency. A widget is drawn at once from there, then again
once its read has been made anew: when it is put down, every half hour
(`updatePeriodMillis`), and as the app goes to the background after a write
under it (`useWidgetSync`). `@finance/core/widget-faces` decides what shows: a
figure only on the day it was read; a blurred stand-in, never the amount, with
the privacy blur on; otherwise a line that says what to do. Signing out
forgets both reads.

The library calls a widget's components outside React and lays them out with
Android's own views, once, for the size of the widget: `src/widget/parts.tsx`
sizes every text from its length. Until December 2026 the only widget was an
empty box: the React Compiler had put a hook in it, which throws there.

The library draws an image at the size the home screen says the widget has,
and many home screens give it less than they say. APK 1.15.0 showed that image
at full size, so its right and its foot were cut. Since library 0.25 it is
scaled to the room there is, and a tap, which carries the real bounds, has it
drawn again at that size (`RNWidgetSizing`), until the widget is resized. Our
patch (`patches/react-native-android-widget@0.25.0.patch`) adds three things:
the widget's own ground behind the image, so nothing shows around it; a first
tap that opens what it was for instead of only measuring; and, until then, a
wider target for the « + », since it is seen a little away from where it is
laid. Checked with Android's own code run on the development machine
(Robolectric), on a home screen that gives less than it says.

## Votre année

The year gone by, in January, on both apps (`/year`, the phone's `year`;
`?y=` for any year past), told as a story — a slide a screen, bars filling
across the top, tap or swipe to turn, hold to pause (`DESIGN.md`, Moments):
what it kept — the closes' sum, or income less
spending where nothing was closed, said apart — the months closed and the
longest run of them won, the expense category that moved most against the
year before (or the largest share without one), and the milestones reached.
Those are dated as the Plan celebrates them (`milestone_history`, migration
059), so a year shows only the ones reached since that was built. The cards
come from `yearReviewCards`, the same on both apps; without a money
formatter they are the ones to share, with no amount in them, drawn as a PNG
by `/api/year-review/image` for the account asking (cookie or bearer) and
handed on by the browser's share sheet or the phone's (`expo-sharing`). Le
point offers it in January until « Vu » (`dismissed_prompts`, `year:<year>`),
and the notify cron says so once, under the `year` switch.

## Nouveautés

Everything that changed, newest first: the entries are in
`packages/core/src/changelog-entries.ts`, French and English side by side,
one per change that reached `main` and that someone can see (`AGENTS.md`
says so, and a Claude Code hook holds it: `scripts/changelog-guard.mjs`).
The site draws them at `/nouveautes` (and `/nouveautes/<id>` with one open),
an RSS feed at `/nouveautes/rss.xml`, and the phone reads
`/nouveautes/feed.json` — the same list, « Bientôt », and the APK the site
hands out with its version, read from the tag of the latest GitHub release
(`scripts/release-android.mjs` makes those).

What a person has seen is theirs, on every device:
`user_preferences.changelog_seen` (migration 069), the newest entry read.
Both apps' account menus put a dot on the avatar and a count on the
« Nouveautés » row while there is something past it — before any marker,
the last two weeks (`unseenEntries`). Opening the list moves the marker
(`markChangelogSeen`, forward only), on the web through `/nouveautes`, on
the phone through its own `nouveautes` screen. A visitor's « depuis votre
dernière visite » is kept in their browser instead. Behind migration 069
there is no dot at all, since nothing could clear it.

Readers react to each change — « J'adore », « Utile », « Enfin ! » — and
vote « J'attends ça » on « Bientôt » (`reactions`, migration 070, one row
per person, thing and kind; `packages/core/src/reactions.ts`,
`packages/data/src/reactions.ts`). Everyone reads the counts, through
`reaction_counts`, which hands out numbers and never a user id; a person
reads, adds and takes back their own rows only, at most 120 in an hour. A
visitor's press asks them to sign in, and the sign-in brings them back
(`?next=`, now honoured by the password, Google and passkey sign-ins). The
votes do not reorder « Bientôt ».

On the phone, the first launch after the APK was updated shows « Quoi de
neuf », the unseen entries as a sheet, once; and when the site's APK is
newer than the one installed, Le point says so with a download button,
until « Plus tard » for that version (`docs/store/README.md`).

## Entraide

Questions and answers between the people who use Pluclair, in « Le blog »:
`/blog/entraide` and `/blog/entraide/<id>-<title>`. It opened on 13 October 2026, with its rules, « Les règles d'Entraide »
(`/blog/entraide/regles`, `apps/web/components/marketing/entraide-rules-copy.ts`),
which the privacy policy and the terms point to; `ENTRAIDE_RULES_DRAFT`
closes all three again if it is ever set back to true.

Migration 071 holds it: `entraide_profiles` (a pseudonym per account,
unique whatever its case, never Pluclair's but the owner's, marked
`is_pluclair` by hand; `banned_at` bars one), `entraide_posts` (a question
or a share, bigint ids for short addresses, a French full-text index) and
`entraide_replies`. They are the first rows anyone may read, so they are
read only through `entraide_list`, `entraide_thread`, `entraide_replies`
and `entraide_search`, which name authors by pseudonym and never by user
id. A person writes, edits and deletes their own rows; triggers hold the
rest — a pseudonym first, 5 questions and 30 answers a day, no link from
an account less than a day old, nothing from a barred pseudonym, and no
author changing a post's author, kind or a moderator's decision. A deleted
post, or a deleted account's (`on delete set null`), stays in its thread
with its text erased: « Message supprimé ». `supabase/tests/071_entraide.test.sql`
checks all of it.

Before anything is saved, the web masks what looks like an IBAN, a card or
account number, an email or a phone number (`packages/core/src/entraide-mask.ts`),
and the form shows what it will mask first. Posts are the Ask Markdown
subset with links to web addresses only (`parseAskMarkdown` with `links`),
drawn as React text, links marked `rel="ugc nofollow"`. Reactions are
« Utile » and « Merci » (`post:<id>`, `reply:<id>` in `reactions`). Shared
rules for both apps are in `packages/core/src/entraide.ts`; reads and
writes in `packages/data/src/entraide.ts`; the web's actions in
`apps/web/lib/actions/entraide.ts`.

Moderation is migration 072. « Signaler » under every message that is not
the reader's writes an `entraide_reports` row with the rule it breaks; the
third different member's report hides the message at once and writes an
`entraide_decisions` row saying so. Every measure that restricts someone —
hidden or restored, a pseudonym barred or let back — is such a row, with
its rule and facts, and its author reads it on the message
(`DecisionNotice`). `/blog/entraide/moderation`, for `community.moderate`
only and read with the service role, lists what is reported and not yet
decided, with each author's email address: « Garder », « Masquer » (also to
confirm what three reports hid), « Exclure le pseudonyme », « Réadmettre »
(`packages/data/src/entraide-moderation.ts`). The app sends no email: once
decided, the same reason opens as a prefilled email from the moderator's
own address. Pushes tell the moderators of each report, an author of a
hidden message, and whoever reported of the decision.

## Shared space

A couple's joint money beside each partner's own (migrations 060–061,
`docs/plans/SHARED_SPACE_DESIGN.md`). **A space is an owner**: every money
table's `user_id` now points at `owners`, which holds a row per person and
one per space, so a joint transaction, category, charge or close is the same
row owned by the space's id. The access rules on those tables read "the
owner is you, or a space you are in" (`my_spaces()`), with the cross-checks
made against the row's owner — a joint row takes a joint category — and the
definer functions accept a space through `acting_for`. `created_by` says who
added a joint transaction or charge.

**Whose money is on screen** is the owner: on the web `getOwner()`
(`lib/owner.ts`; the `pluclair-owner` cookie, honoured only for a member) and
`asOwner` for writes; on the phone `OwnerProvider`, remembered on the device,
with the writes in `mutations.ts` reading it through `lib/owner.ts`. The
shared screens — Mois, the Journal and its calendar, search and
categories, Récurrents, the close, the review, the import, the quick add —
load by it; Plan, Placements, Profile, the bank page and the notification
settings stay the person's, and the bars drop Plan and Placements under
« Commun ». The switch takes the title's place on the shared screens
(`OwnerSwitch`, both apps). The month read of a joint month uses the
space's figures and its own quota, written with the asking partner's AI
account (`writeMonthRead(owner, …, writer)`); the category reads are not
offered there.

Making a space, inviting, joining and leaving are `@finance/data/spaces`
over the database's functions (`create_space`, `create_space_invite`,
`peek_space_invite`, `join_space`, `leave_space`, `space_people`), from
Profile « Espace commun » on both apps. The invite is a link the inviter
sends (`/join/<token>`, seven days, one person; `pluclair://join/<token>` on
the phone); opened signed out, the proxy keeps the token in `pluclair-join`
through any sign-in and comes back to it. Leaving offers the space's rows as
the Journal's CSV first; the last one out deletes the space and its rows.

**The joint account** is a bank account filed « Commun » (`role = 'joint'`,
`space_id`): the sync goes owner by owner, so its rows are matched against
the space's ledger and land there, and its balance is the space's
(`countedAccounts`). The partner reads the account row, never the
connection. The same account connected by both partners is told apart by
`iban_hash` (SHA-256), and the copy seen first feeds (`jointFeeders`). A
person's transfer to it is filed « Versement au compte commun »
automatically. The notify cron asks the space the same questions as a person
— overdraft, tomorrow's big charge, the reading day, the Monday recap — and
says them to each member under their own switches, keyed
`space:<id>:…` and opening the space (`forSpace`, `?owner=`).

**My share** (migration 062): each member's part of the joint spending,
50/50 until either sets it in Profile, the two always making the whole
(`set_space_share`). « Avec ma part du commun » on Mois, under « Moi »,
recounts the spending card and « Où c'est parti » on the person's rows less
their transfers to the joint account plus their part of the space's
expenses (`withMyShare`, `readMyShare`); the balance, « Il vous reste » and
the closes are untouched. Remembered in the `pluclair-my-share` cookie on the
web and on the device on the phone.

**The balance between you** (migration 078, `@finance/core/space-balance`,
`@finance/data/space-balance`): what each partner put into the joint
account — `space_contributions`, a member-only function summing each
member's own « Versement au compte commun » rows over a span, by the
category's name in either language — against their part of what the space
spent, and what the partner behind would put in to be level with the
split. A card on Mois under « Commun » (`BalanceBetweenCard`, both
apps, the month shown) and a row in the profile's space section since the
space began. Never a payment between the two.

**A home owned together** (migration 063): Immobilier is a shared screen
like the others, so under « Commun » it lists and adds the space's homes,
and their loans' payments are the space's charges. Each partner's part of
the deed is `property_shares` (the space's split until set,
`set_property_share`), drawn as « Parts de l'acte » on the home's page;
`getJointPropertiesFor` gives a person their part of each, which the Plan's
« Patrimoine net » adds to their own homes. Milestones leave property out,
as for any home. `property.track` is on by default since 063.

## Questions (Ask Pluclair)

`/ask` on the web, `ask` on the phone (migration 064,
`@finance/core/ask-chat`), rebuilt as a conversation on 2026-10-10. The
question goes to the person's model with the conversation so far (the last
eight exchanges) and eleven tools (`ASK_CHAT_TOOLS`): `month`, `cashflow`,
`categories`, `transactions` (single entries), `merchants`, `recurring`,
`savings`, `investments`, `loans`, `loan_prepayment` (a what-if on the real
schedule) and `calculate`. The model calls what it needs over up to six
rounds (`lib/ask/chat.ts`); the tools run on the web's server with the
client handed in, so row level security holds for the phone's token too
(`lib/ask/tools.ts`). The answer is Markdown, as long as the question
deserves, read by `@finance/core/ask-markdown` on both apps.

The model writes its own figures. Afterwards every amount and percentage
in the answer is looked for among the values it was handed — the tools'
results, the calculator's, the question, the conversation so far
(`@finance/core/ask-figures`); one found nowhere is kept in
`ask_messages.body.untraced` and drawn underlined in dots. Advice stops at
tiers 0 to 3 of the upgrade plan: explain, compare, simulate, rules of
thumb, budgeting tips — never a product, a fund or an allocation, which the
system prompt forbids.

Both apps stream the answer from `POST /api/ask/stream` (one JSON event a
line: each tool as it is called, the words as they come, then the
conversation) — the web with its cookie session, the phone with its
Supabase token as a bearer and its language and currency in the body, read
as it comes through `expo/fetch`. `POST /api/ask`, the whole answer at
once, stays for phones on an older build. Both apps read and delete their
conversations directly. The month's count is taken before
the model is asked (`reserve_ask`) and handed back if it was never reached,
under the account ceiling; only with an AI account connected, on it.
Conversations last thirty days (`sweep_ask` in the nightly sweep). The
first version's answers (`facts`, `search`) stay drawable until then. The
person's own money only, under « Commun » too.

## Audience measurement

Whether the app is used, never what it is used on (migration 058).
`record_activity`, called as the signed-in user, keeps one row per person and
day under a salted SHA-256 of the account (`insights.activity_days`; the salt
and the rows are in a schema the API does not expose), with how many
transactions were added and months closed that day (« Puis-je me
permettre ? », counted until October 2026, is gone with its sheet). Nothing for an account that turned « Mesure d'audience » off in
Profile (`user_preferences.measure_audience`). The web records a visit from
the app layout, after the response (`after`); the phone when the tabs open
and on each return to the front. Thirteen months, swept by the nightly
cron (`sweep_activity`); deleting the account deletes its rows (a trigger on
`auth.users`). The owner reads `select * from insights.figures;` for day-30
retention, the share of the week's users opening on three days or more, and
the share who closed a month.

The web also loads Vercel Web Analytics and Speed Insights
(`components/layout/VercelMeasurement.tsx`, in the root layout), under the
same switch: the root layout reads it for whoever is signed in (a failed read
counts as off), and a visitor without an account is measured unless the
browser sends Global Privacy Control. Off at load, neither script is fetched;
turned off in Profile, `setMeasured` stops every event at once, since a
loaded script cannot be unloaded. Every event goes through `keepIfMeasured`
(`lib/measurement.ts`), which drops the query string but `ref` and `utm_*`,
and turns an invitation token into `[token]` and an id into `[id]` before
anything leaves the browser. The phone has neither.

## Bank feed

The sync writes in batches: the feed's rows in a few upserts, and the balance
the bank printed after each movement in one call per batch
(`set_feed_balances`, migration 067). Repricing a month's quote-priced
occurrences is one call too (`reprice_occurrences`). Before 067, and when the
database refuses a batch, both go a row at a time, so one bad row costs only
itself.

A feed row keeps the day the bank booked it (`occurred_on`), which is the
order its running balance is in, and the day a card payment was made when
that is earlier (`purchased_on`, migration 085, `purchase-day.ts`: the bank's
`transactionDate`, else the `DD/MM` ending a card line's text). The
transaction written from it counts for the purchase day and keeps the booking
day as its `cash_on` (`ledgerDatesOf` in `cash-date.ts`), whether the sync,
a statement or the review inbox writes it. Matching a typed or template row
and pairing an alert go by the purchase day too.

Cards (migration 087, `cards.ts`): a line names its card (`card_key`: the
last four digits, or `acct:<id>` for a card the bank shows as its own account,
role `card`). Each card is asked about once — an attention row on Mois,
then « Vos cartes » on the bank page. For a deferred one, an alert's, a
notification's or a card account's payment leaves the account on the card's
debit day (`debited_on`, the transaction's `cash_on`); a card line's late
value date is taken as its debit either way. The month's combined debit
(`isCardSettlement`) is matched against what the card's payments add up to
(`settledCycle`, from `cardCycles` and the batch itself) and, when it pays for
them, written as a known row (`status = 'ignored'`, `card:settled:<key>`)
whose day the payments take.

An occurrence the bank still owes reads « Pas encore passé ». Its sheet asks
`explainAwaited` (`@finance/data/fulfilment`) why: the same months and rules
as the forecast, through `explainFulfilmentMisses`, which also names a
movement of the right size filed under another category and a bank line still
waiting in « À vérifier ».

Built and reachable by one account per deployment: the one whose id is
`OPEN_BANKING_OWNER_USER_ID` (`apps/web/lib/bank/client.ts`, `bankOpenTo`),
whatever the `bank.connect` flag or a stored file says. It was open to every
account from 12 to 13 October 2026, until open-banking.io answered that its
customers may not give their access to an app reading on their behalf.
Everyone else enters balances and transactions by hand or imports a CSV. Rows the matcher
would not file wait in the review inbox at `?review=inbox`.

**Filing rules** (migration 077, `@finance/core/filing-rules`,
`@finance/data/filing-rules`): the rules a person writes — words to find,
whole and without case or accents, a category, the money's way. `decide`
asks them before the learned matcher and the MCC, and a line one files is
`decided_by = 'auto:rule'`; `writePlan` counts what each filed
(`bump_filing_rule`). Written from the review's « Toujours ranger ici »
(`importFeedItems` on the web, `/api/bank/feed` for the phone, with the
group's `suggestRuleWords`) or on `/rules` (the phone's `rules`), reached
from Catégories; the owner on screen's, so a joint account has the space's.

Connecting is a four-step wizard on both apps (`ConnectBankSheet`): the
account at open-banking.io with its price, the bank connected there, the
credentials file downloaded — with the « Clé de chiffrement » trap drawn —
and the file given to Pluclair with the consent. The step reached is kept
for the account among the prompts put away (`bank-wizard:<step>`, only the
latest), so a setup carries on from another device. A refused file goes back
to the step where it is put right (`bankWizardStepFor`): a wrong file to the
download, an account with no bank yet to connecting one.

## Import

A bank's statement, brought by the person with no bank connection
(`docs/plans/STATEMENTS_PLAN.md`): `/import` on the web, `import` on the
phone, the same flow on both. The file is read on the device by the
statement engine below; its lines go to the server (the web's actions in
`lib/actions/statements.ts`, the phone through `/api/statements`), where
`lib/statements/service.ts` runs the bank feed's own planner on them:

- one card per account the file covers — bank, last four digits, lines and
  days; the account asked only when the file does not say (a known IBAN or
  number goes to its own, `bank_accounts.statement_key`), with its role in
  one tap; « dépenses ou rentrées » asked once when nothing in the file says
  which way the money went (`withDirection`);
- what importing would do, from the same planner with nothing written
  (`planStatement`, `write: false`): new lines to review, the ones the
  ledger seems to hold already (offered in « À vérifier » for pairing, never
  merged unasked), transfers between the person's own accounts left out,
  what an earlier import of the account already brought;
- the import itself: the lines into `bank_feed_items` marked `source:
  'file'` and tied to their `statement_imports` row, known merchants filed,
  the rest waiting in « À vérifier »; an Épargne account gives its balance
  only, a « Ne pas suivre » one nothing;
- undo (`undoStatement`), whole, for thirty days: the import's lines go,
  and the transactions it wrote — filed on their own or from the inbox
  since — are marked deleted as the Journal deletes (migration 036); a row
  it was only paired with stays;
- « Où trouver l'export de ma banque ? » (`exportGuide`): a bank's own
  steps where they are written down, the steps that hold for any bank
  otherwise; a file whose columns cannot be told apart is mapped once
  (`readMappedTable`); a PDF, an old Excel or an image says what to take
  instead, until Phase 3.

Ways in, besides the page's own drop zone and picker:

- **Partager vers Pluclair** (Android): `expo-sharing` receives files of
  the statement types (`app.json`, `SEND` and `SEND_MULTIPLE`), and
  `app/+native-intent.ts` opens the import with them; several files are
  taken one after another, and shared text is read as a pasted table.
- **A table pasted** on `/import` (`readStatementText`): copied from the
  operations page of any bank's website, as HTML or as text.
- **A file dropped anywhere** in the web app (`StatementDropTarget`, in the
  shell): the page dims, and the drop opens the import with the file
  (`lib/statements/pending.ts`).
- **The account menu** on both apps, and the Journal's invitation
  (`ImportInvite`) where no line has come in yet, waved away on the device.
- **The monthly reminder**: on the 5th, « Votre relevé de septembre est
  prêt ? » for someone who imports and has not brought last month's
  (`statement-reminder.ts`, the `statement` notification kind, said by
  the notify job; never with a bank connected).

The Journal shows « À vérifier » for any lines, the bank's or a
statement's (`hasFeedLines`), and offers the bank's whole statement only
to someone with a bank. Real exports, anonymised with
`scripts/anonymise-statement.mjs`, go to `packages/core/fixtures/statements/`
and replace the synthetic samples the engine's tests use.

**The statement engine.** `packages/core/src/statement/` reads whatever a person
downloads from their bank as the very lines the bank connection sends
(`BankTransaction`), decided by the file's content and never by its name:

- **Tables** (`table.ts`): CSV in every French dialect (Windows-1252,
  UTF-16, decimal comma, lines above the header), `.xlsx` and `.ods`
  (`sheets.ts`, unzipped with `fflate`), a web page's table (a bank's
  « Excel » is often one, and so is what is copied from its site). Columns
  are found by their names in French or English, and checked against what
  they hold; without a header, by what they hold alone — the dates, a signed
  amount or debit and credit apart, a D/C column, a running balance that
  follows the amount, the longest words. The lines above a header give the
  account (IBAN or number) and the balance (« Solde au … »). A table whose
  columns cannot be told apart comes back as its rows (`problem: "columns"`).
- **Bank formats**: OFX/QFX with each account, its period and balance;
  QIF day- or month-first (Quicken's `1/15'26`); CAMT.053/.052 booked
  entries and their `OPBD`/`CLBD` balances; MT940 with its `:86:` words;
  CFONB 120 with its signed last digit.
- **The bank** (`banks.ts`) only where certain: a code in an IBAN or an OFX
  that is one bank's alone, columns only one bank writes, one bank named.
- **Line ids** (`line-ids.ts`): day, signed amount and words, plus a rank
  among identical lines, so a second download or an overlapping export adds
  nothing twice and two real coffees stay two. Prefixed by the account when
  stored.

- **PDF statements** (`pdf.ts`), opened on the server with `unpdf`
  (`apps/web/lib/statements/pdf.ts`): each run of text with its place;
  words at one height make a row, the row that names the columns (« Date »,
  « Libellé », « Débit », « Crédit », « Montant », « Solde » and their
  variants, even over two rows) says which is which, and an amount is money
  out or in by the column it sits under. A label that runs onto the rows
  below is joined back, a day written without its year takes the stated
  period's (a December line on a January statement is last year's), and
  balances, totals and carried figures are told from lines by their first
  words (« VIR SEPA SOLDE DE TOUT COMPTE » stays a line). With no named
  columns: a date first and a signed amount last. Accounts named between
  tables part the lines. A PDF with no text is a scan (`problem:
  "scanned"`); one locked by a password says so.
- **The statement's own word** (`check.ts`): wherever a reading has an
  opening and a closing balance — CAMT, MT940, CFONB, a PDF, a scan — the
  lines must join them to the cent; a PDF also tries every pair of the
  balances it prints, then its « Total des opérations ». The block card says
  « Les soldes du relevé confirment la lecture », or the gap. A PDF's or a
  scan's balances are kept only when the lines join them.
- **Scans and screenshots** (`scan.ts`), only when the person asks, file by
  file: read by their own AI account (`apps/web/lib/statements/scan.ts`) —
  always `mistralai/mistral-medium-3-5` on OpenRouter's `mistral/eu`
  endpoint with no fallback, whatever model they chose for the rest — each
  line answered as `date|label|amount|balance` to fit the route's minute,
  then checked as a file's would be. Every line read so waits in « À
  vérifier » (`reviewEverything` over the feed's plan), its category
  suggested where the merchant is known. Without an AI account, the screen
  says how to connect one.

- **By e-mail** (`mail.ts`, `provisional.ts`; `apps/web/lib/statements/`
  `inbox.ts`, `mail-in.ts`, `brevo.ts`): each person may have an address,
  `<token>@releves.pluclair.com` (`statement_inboxes`, migration 075), for
  their mail service to forward their bank's e-mails to. Brevo's inbound
  parsing posts each one to `/api/statements/inbound`, which checks the
  secret Brevo was given (`x-pluclair-inbound`) and reads the e-mail
  without keeping it: Gmail's forwarding confirmation (code and link,
  shown on the import for a day); a statement attached, imported to its
  account when its key is known and otherwise kept read in
  `statement_mail_items` for the person to say which account; or a bank's
  alert (`alertOf`: a bank's sender, or a forwarded one; one amount that
  plainly went out or in; never a balance, a ceiling or a notice), a line
  on the account alerts go to — the one chosen once, the one whose number
  the alert ends with, or the only current account. Anything else is
  counted and dropped. Alert lines are provisional (`source = 'email'`):
  when a statement brings the same amount, the same way, within four days,
  its line confirms the alert's (`bank_feed_items.confirmed_by =
  import|line`, cleared if that import is undone) instead of adding it,
  and an alert arriving after its statement adds nothing. A picture
  attached is never read here: only the person's AI account reads one, at
  their word. Off until `BREVO_API_KEY` and `STATEMENT_INBOUND_SECRET` are
  set; `scripts/statement-inbox-setup.mjs` makes the webhook.

Old binary Excel files are named and left aside. Such lines are kept beside the bank's in `bank_feed_items`, with a
`source` (`file`, later `email` and `notification`) and the
`statement_imports` row they came with (migration `074`); accounts known
from their files are `bank_accounts` rows with `source = 'file'` and a
`statement_key`. Only the bank's lines make a ledger bank-fed
(`hasBankFeed`), so recurring charges keep being written on their day for
someone who imports monthly. Any line at all (`hasFeedLines`) is what makes
Récurrents propose what repeats, Le point count the review, and
« Fiabilité du mois » read the month's lines. The sync's write path
(`apps/web/lib/bank/feed-write.ts`) writes either kind, each line marked.

### The bank apps' notifications (Android)

Behind `listener.android` (migration 082, off by default) and only in a
build carrying `apps/mobile/modules/notification-listener`: a
`NotificationListenerService` that, once the person grants « Accès aux
notifications » on Android's own page, keeps the title and text of the
notifications posted by the bank apps they ticked (`Store`, shared
preferences, two hundred at most) and nothing else. Each time Import opens
or the app comes back (`useAppForeground`), `drainBankNotifications`
(`lib/bank-notifications.ts`) takes the queue, reads each with
`notificationAlert` (`@finance/core/statement/notification`: the bank by
the app's package, `BANK_APP_PACKAGES`; the words by `alertInText`, the
alert e-mails' reader) and sends the lines to `/api/statements` as
`format: "notification"`, `source: "notification"`, on the account chosen on
« Les notifications de votre banque » — provisional, as an alert e-mail's,
until a statement confirms them. Nothing is taken from the queue before an
account is chosen. Unverified on a device until an APK runs it.

## Splits and receipts

Migration 079, `@finance/data/splits`. **A split** keeps the row it was
made from as its first part — its id, its day, the bank line that may point
at it — and writes the other parts beside it, every part carrying one
`split_group`; every figure counts rows, so nothing else changes.
« Réunir » puts the amounts back into the first row and deletes the others
(no undo: a split can be made again). `PartsEditor` on both apps, in the
edit sheet; the Journal marks a part with a fork.

**A receipt** is a private object in the `receipts` bucket under the
owner's folder (`receipt_folder_is_mine` holds the four storage policies to
the person's id or a space they are in), its path on the row. The web's
`lib/actions/receipts.ts` attaches, opens (a signed link), removes and
reads it through the person's session; the phone does the same through
Supabase storage on its own session (`lib/receipts.ts`) and asks
`/api/receipts` for the reading. The reading — the shop, the day, the total
(`@finance/core/receipts`, `RECEIPT_SCHEMA`) — is written by the person's
own AI account with the statement scan's writer (Mistral, EU), sent once
and kept nowhere, and applied to the row only when they press « Appliquer ».

## The palette

Cmd/Ctrl+K on the web opens `CommandPalette` (`components/layout/`),
mounted by `QuickAddProvider` with what it can name: every page in the
reader's language (`APP_NAV_ITEMS` and their views, Immobilier under its
flag, Catégories, Règles, Importer, Profil, Nouveautés), the categories,
the shops the merchant memory knows, the active charges by name (handed
down by the app layout). `@finance/core/palette` works out the list from
what was typed — an amount (an add with it filled in, through the quick
add's `defaultAmount`), a month in either language (`parseMonthQuery`), and
the pages, categories, shops and charges whose words match — and the sheet
draws it as a listbox the arrows walk. A category opens By category on it
(`/history?open=`), a shop opens the Journal's list searched by its name, a charge opens
Récurrents with its editor (`/recurring?edit=`).

## The month to share (retired)

« Partager ce mois » left both apps in November 2026, at the owner's call:
nobody used it. What stays is `/api/month-share/image`
(`lib/bearing/share.ts`, `@finance/core/month-share`), only because APKs up
to 1.5.0 still draw the card and fetch their image there; it goes once those
have been replaced. The printed page, `/print/month`, went with the card.

## Inside a wallet

« Opérations » (`WalletEventsSheet`, both apps, one sheet per wallet): what
happened inside the account — a buy, a sell, a dividend, a fee
(`investment_events`, migration 080, a person's own). Typed by hand, or read
off the broker's export in the browser or on the phone: `tableRows`
(`@finance/core/statement`) gives a CSV, a spreadsheet or a web page's table
as rows, `readBrokerRows` (`@finance/core/investment-events`) finds the
columns by their names in French or English and each line's kind by its
words, else by the sign of its amount beside a quantity; the lines are
shown before `importInvestmentEvents` stores them, each with a fingerprint
(day, kind, amount, instrument, rank) the unique index knows again, so a
file read twice adds nothing twice. On Analyse, `EventsCard` adds them up
with `summariseEvents`: each sell against the oldest buys of the same line
in the same wallet still held, first in first out; a sell with buys missing
is counted and said. The reader was built on synthetic exports: a real one,
anonymised, is the owner's part (`REFERENCE_APP_PLAN.md`).

## The demo

« Essayer la démo » (`/demo`, web only): signs the visitor in as the demo
account — one auth user with `demo: true` in its app metadata, made by
`scripts/seed-demo.mjs` with `DEMO_EMAIL` and `DEMO_PASSWORD`, which the
route reads from the environment (`lib/demo-env.ts`); unset, the link goes
to signing up, and the landing shows no demo. Someone signed in as
themselves is sent to the app, never signed out. The account is shared by
every visitor, so migration 081 makes it read-only: `refuse_demo_write`,
a trigger on every public table, raises `demo_read_only` for a session
whose `auth.uid()` is the demo (`dbError` turns it into
`errors.demoReadOnly`), and `receipt_folder_is_mine` says no to its files.
`DemoBanner` sits above the shell (`isDemoUser`, `lib/demo.ts`). The rows
are `@finance/core/demo-sample` — nine months built for the day, the
landing's figures — written by `@finance/data/demo`'s `resetDemo` under
the service role, which the triggers let through: nightly from
`/api/cron/demo` (`vercel.json`), and once from the script after the
account is made. A table added after 081 needs the trigger too; the
migration says how.

## Search

The Journal's search filters the month on screen and, under it, lists the
rows of every other month the same query finds (`searchAllMonths`, a
hundred at most, after a 300 ms pause in the typing). A query looks in the
note — where a bank puts the shop — and the category's name, and, when it
reads as an amount (« 12,30 »), at the amount too. A row from another month
opens that month with the query kept (`?q=` on the web).

## Feature flags

Evaluated in Postgres by `evaluated_feature_flags()` (migration `039`), so
both clients get the same answer: an account's override wins; otherwise a
flag is on when `enabled_by_default` is true or the account was created at or
after `enabled_from`. No session can read the flag tables. The web asks once
per request (`apps/web/lib/flags.ts`); the phone asks the same function
when the account changes and each time it comes back to the foreground
(`hooks/useFlag.ts`; its bank invitation still asks the web, which checks
`bank.connect`). The phone's write announcer treats that RPC as a read
(`READ_RPCS` in `lib/data-version.ts`), or every screen would reload. A flag the
database does not return, or a key this build
does not list (`packages/core/src/flags.ts`), is off.

| Flag                 | Gates                                                                                                                              | Default |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `bank.connect`       | Connecting a bank with an open-banking.io credentials file                                                                         | off     |
| `property.track`     | The Immobilier tab: properties, their loans and their value; on the Plan, net worth and the homes' long view                       | off     |
| `community.moderate` | Moderating Entraide: the queue at `/blog/entraide/moderation`, and the service role behind its decisions; the owner's account only | off     |

Switched with SQL (the dashboard's SQL editor, or the service role):

```sql
-- On for one account
insert into user_feature_flags (user_id, flag_key, enabled)
values ('<account id>', 'bank.connect', true)
on conflict (user_id, flag_key) do update set enabled = excluded.enabled;

-- On for every account created from now on
update feature_flags set enabled_from = now() where key = 'bank.connect';

-- On for everyone
update feature_flags set enabled_by_default = true where key = 'bank.connect';
```

## Gates

The commands are in `AGENTS.md` « Checks before every commit », in the order
CI runs them. The SQL assertion scripts are in `supabase/AGENTS.md`.

## Known issues

- Until the Supabase dashboard's "Reset password" and "Confirm signup" email
  templates link to `/auth/confirm` with the token hash
  (`supabase/templates/`), a reset or confirmation link only works in the
  browser that asked for it, and never from the phone.
- Linting is gated at zero warnings on both apps; a React Compiler finding is
  fixed or suppressed inline with a reason, never wholesale.
- On the phone's month-read route (`POST /api/month-read`, bearer token),
  `gatherMonthFacts` reads most facts with the cookie client, which has no
  session there, so a read asked for from the phone is likely written from
  empty figures. Only `readCashBalance` and `getFulfilledKeys` take the
  bearer client.
- `writesAFigure` (`packages/core/src/month-read.ts`) knows English number words only; a French spelled-out quantity would pass. Digits are always caught.
- The Wallets page's fund-cost card and the look-through page can show different annual costs: only the look-through falls back to the shortlist's charge hints.
- Dead schema: `user_preferences.bearing_pins` and the `bearing_arrangements` table have no readers.
- The `delete-account` edge function deletes a fixed list of older tables and relies on `on delete cascade` for the rest.
- The phone has no wallet read.
- The phone's Immobilier screens were run in the Expo web build (adding a
  property with its loan, the list, a property's screen, the chip in
  Récurrents), not on a device. That build needs three local changes to
  start — `"output": "single"`, and a guard each on
  `Appearance.setColorScheme` and `useLastNotificationResponse`, both
  native-only — and draws no button fill, no screen margin and no
  shrinking tab label, on every screen alike; those three are the device's
  to confirm.
- A page with a `loading.tsx` streams, so `notFound()` from it — the
  property pages for an account without `property.track` — draws the app's
  « Page introuvable » under a 200 rather than a 404.
- Budgets, savings goals and tags were removed from both apps in October
  2026; the `budgets`, `savings_goals`, `tags` and `transaction_tags` tables
  and the `tags.manage` flag row stay, unread. Stored month and category
  reads that cited a budget or goal figure show it as gone.
- `/auth/confirm` verifies the recovery or sign-up token on GET, so a mail
  provider's link scanner can use it up before the reader clicks (Supabase's
  documented pattern; a "Continue" interstitial is the known fix). A used-up
  sign-up link has confirmed the address all the same, which is why sign-in
  then says so in grey rather than red.
- `allRows` (`packages/core/src/paging.ts`) assumes the server's `max_rows`
  is at least 1,000 (the local config and the hosted default); a lower cap
  would truncate silently.
- The web's offline outbox sends one tab at a time, but the server has no
  idempotency key: a tab closed between a save succeeding and the entry
  leaving the queue would send it again on the next drain.
- "Delete all data" first restores every pending deletion (a hidden
  transaction would otherwise keep its category from going), then deletes transactions, templates, categories, positions,
  savings accounts, properties and their loans, skips, tags, budgets, goals
  and wallet transfers. It
  leaves month closes and their settings, the review inbox's bank rows,
  confirmed and refused fulfilments, wallet plans, AI reads and proposal
  dismissals. Whether a wipe should take those too is the owner's call.
- The SQL assertion scripts in `supabase/tests/` are run by hand against a
  local stack; CI does not run them.
- The phone's quick actions and their iOS module have not run on a device:
  the Swift in `modules/quick-actions` is compiled only by a native build.
  The three Android widgets were seen on one in APK 1.15.0, cut on the right
  and at the foot; the fix has not been.
- Signing in with Google on iOS without Sign in with Apple is likely to be
  refused by App Review (Guideline 4.8): `docs/store/README.md`.
