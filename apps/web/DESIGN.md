---
name: Pluclair
description: Three pages, one figure each, on flat grounds in the orb's own orange; the detail stands on a warm near-black.
colors:
  ground: "#171210"
  card-surface: "#241c18"
  popover-surface: "#2b221d"
  raised-surface: "#3a302a"
  accent-wash: "#3b2715"
  foreground: "#fff7f0"
  muted-foreground: "#b5a9a1"
  ink-on-orange: "#1c120b"
  orange: "#fa9f55"
  orange-hover: "#fbb67d"
  ground-month: "#fa9f55"
  ground-wealth: "#f4f3f2"
  ground-ahead: "#ffcfa6"
  ground-savings: "#ffcfa6"
  ground-property: "#f6994a"
  ground-investments: "#b5480f"
  success: "#34d399"
  info: "#22d3ee"
  warning: "#fbbd23"
  destructive: "#f87171"
  hairline-strong: "rgba(255, 247, 240, 0.16)"
  chart-1: "#d8a041"
  chart-2: "#b05645"
  chart-3: "#9fd08b"
  chart-4: "#43acc7"
  chart-5: "#968d88"
typography:
  site-title:
    fontFamily: "Instrument Sans condensed, Instrument Sans, sans-serif"
    fontSize: "clamp(6rem, min(12.6vw, 19vh), 12.5rem)"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.02em"
  site-head:
    fontFamily: "Instrument Sans condensed, Instrument Sans, sans-serif"
    fontSize: "clamp(3.25rem, 7.5vw, 7.375rem)"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.02em"
  site-sub:
    fontFamily: "Instrument Sans condensed, Instrument Sans, sans-serif"
    fontSize: "clamp(2.75rem, 5vw, 4.75rem)"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.02em"
  figure:
    fontFamily: "Instrument Sans condensed, Instrument Sans, sans-serif"
    fontSize: "clamp(4.75rem, 22cqw, 11.5rem)"
    fontWeight: 600
    letterSpacing: "-0.025em"
    fontFeature: "tabular-nums"
  body:
    fontFamily: "Instrument Sans, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Instrument Sans, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.015em"
  mono:
    fontFamily: "IBM Plex Mono, SF Mono, Courier New, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
  logo:
    fontFamily: "Orbit, Instrument Sans, sans-serif"
    fontWeight: 400
    letterSpacing: "-0.01em"
rounded:
  control: "1rem"
  card: "24px"
  shell: "34px"
  pill: "9999px"
spacing:
  base: "0.25rem"
  row: "12px"
  card: "20px"
  shell-header: "3.75rem"
  shell-dock: "5rem"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink-on-orange}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.raised-surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "44px"
  card:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  list-row:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    padding: "14px 20px"
    height: "56px"
---

# Design System: Pluclair

## Overview

Pluclair on the web is two surfaces in one look, « Le mix », the phone's own:

- **The app** ([0031](../../docs/decisions/0031-web-mirrors-the-phone.md)) is
  three pages — Mois, Patrimoine, Demain — each a flat ground of its own
  colour with one figure on it, and behind them the screens that hold the
  detail, on a warm near-black.
- **The site** ([0032](../../docs/decisions/0032-the-site-in-le-mix.md):
  landing, blog, Entraide, Nouveautés, legal) is the same grounds at a
  poster's scale: a run of coloured bands, each saying one thing. It shares
  the tokens, the faces and the rules on edges. Its motion is its own. See
  « The Public Site ».

**Key characteristics of the app:**

- One figure a page, as large as its column allows
- Colour is the page: grounds separate things, and nothing is coloured to
  decorate
- No edges: no border, shadow, glass or blur
- Large pills to press, words rather than icons in the navigation
- Everything starts at the left; nothing is centred but a dialogue
- On a desktop the room goes to detail — the list beside the calendar, the
  cards open two and three across — not to larger empty space
- Everything that arrives or leaves fades, quickly

## The Three Pages

`components/pages/` (`MonthPage`, `WealthPage`, `AheadPage`), the web's
twins of the phone's; what they are made of is in `parts.tsx`.

- **The grounds** are classes (`ground-month`, `ground-wealth`,
  `ground-ahead`, `ground-savings`, `ground-investments`, `ground-property`,
  and `ground-sheet` for the dark one). A ground restates every token, so a
  component written against tokens reads right on whichever it is put on.
  Never hard-code a colour for a page. The shell takes the page's ground
  (`pageOf`, `lib/navigation.ts`); every screen behind a page stands on
  `ground-sheet`. Their values are `PHONE_PALETTE`'s.
- **The figure** (`PageFigure`) is Instrument Sans condensed, sized by its
  length and its column. Pressing it hides or shows every amount.
- **Mois:** the balance and its line on the orange, the ledger on a dark
  sheet beside it (under it on a phone), the month in detail below.
- **Patrimoine:** the total on the pale ground, what is owned month by month
  under it (`WealthCurve`), and a pile of cards, Épargne, Immobilier,
  Placements. The curve goes from one edge of the page to the other and runs
  down behind the cards: savings, property and investments stacked under one
  line, each in its card's colour. The pointer, a finger or the arrow keys
  read a month in the figure and in the three cards. A card opens in place,
  with its own line at its head; the others keep their name and figure. Each
  has one button right under its figure, **« Détail »**, to the screen that
  says all of it, which
  is also where something is added to it: Placements open on the first savings
  account, Immobilier, Placements open on the first wallet. A card has no
  other way on: Analyse, Composition and « Ajouter un bien » are on those
  screens.
- **Demain:** where the plan leads, « Reste chaque mois », what is due next.

## The Public Site

`components/marketing/`, under `app/(marketing)/`. What a page is made of is in
`components/marketing/kit/`.

- **Bands** (`kit/Band.tsx`). A page is a run of bands, each on one `ground-*`
  class, each laid over the one before by its rounded top (`34px`). The one
  being covered leaves slower than the page scrolls and darkens, as the app's
  page does under a sheet. Two neighbours never share a ground. A page opens
  on the colour of what it speaks of (Placements on `ground-investments`, the
  blog on `ground-ahead`) and ends dark, on the footer (`kit/Foot.tsx` where
  the last band is not dark already).
- **One thing a band**, in one figure or one phrase, as large as its column
  allows, with a few plain sentences beside it. Columns are 5 and 7 twelfths,
  or halves, inside `.site-in` (at most `95rem`).
- **Tokens only.** A band's content is written against `foreground`,
  `muted-foreground`, `secondary`, `card` and `primary`, exactly as in the
  app. There are no colours of the site's own.
- **The header has no colour.** It takes that of the band passing under it
  (`kit/use-ground.ts` reads `data-ground` off the page; `groundOfPath` tells
  the server what an address opens on). « L'application », « Menu » without
  the room, deals the app's pages as four cards in the colours they have in
  the app.
- **The app is shown by being played with**, not by screenshots: a phone whose
  three pages turn (`kit/SitePhone.tsx`), and on each feature's page a piece
  of the app under the reader's hand (`feature/demos/`), on the one sample
  person of `landing-sample.ts` and `plan-sample.ts`. `landing-sample.test.ts`
  checks that the figures add up.
- **Buttons and choices** are the pills of `cta-classes.ts`: solid, quiet, and
  a choice that takes the ground's ink when it is the one. A server component
  reads the classes from there, never from a client component.
- **A page's name** is a `Title`, sized from its own letters
  (`kit/widths.ts`), on one line across the band or a word a line on a phone.
- **« Masquer » works here too**: every amount is a `.site-amount`, and the
  home blurs them all while it is chosen.
- **Words.** Written the way one would say it to a friend across a table:
  short sentences, « vous », what it does for the reader before how. No
  slogan, no exclamation mark, no promise the app does not keep. French first,
  with its no-break spaces.

The pages: the home tells one month (note, let it repeat, check, ask), then
what is left, what is owned and where it leads. A feature's page is its name,
its demo, its steps, its neighbours. A guide in « Le blog » is announced by the
figure it is about (« 140 € », « 31 »), not by a photo. In « Nouveautés » the
entries run beside a rail that names the month being read. Entraide leads each
question with its number of answers, « ? » while it waits for one, and an
answer marked « Résolu » stands on Mois' orange. The legal pages are the pale
ground, a contents list and one reading column.

## Colors

- **Ground** (`#171210`): the screens behind the pages, and the ledger's
  sheet. **Card** (`#241c18`) is a shade off it and shows by that alone;
  **popover** (`#2b221d`); **raised** (`#3a302a`) is what is pressed: a
  pill, a field, a track.
- **Foreground** (`#fff7f0`) and **muted** (`#b5a9a1`). A selected pill is
  foreground with the ground's ink.
- **Orange** (`#fa9f55`), the orb's: Mois' ground, and on the dark the one
  thing to do on a screen, the focus ring and a chart's line. On a coloured
  ground the primary action is the dark ink instead.
- **Status:** success, info, warning and destructive keep their hues on the
  dark; each light ground restates them dark enough to read (AA).
- **Where money goes** (`--flow-expense`, `-savings`, `-investment`,
  `-left`): the bar of « Reste chaque mois » and what is drawn like it.
  Charges in the ground's brown, the two ways of setting aside in their
  cards' colours.

### Named Rules

**The Amount Rule.** Money coming in is green, and every other amount is the
text's colour (`amountClass`, `@finance/core/category-styles`). A gain or a loss on a
holding is the one figure coloured by its sign. The sign in front does the
rest.

**The Rare Orange Rule.** On the dark ground the orange is what can be done
next: one button a screen, the line of a chart, a moment. A selection is
foreground, not orange.

**The No Edge Rule.** `--border` is transparent. Grounds and space separate
things. An edge that is drawn is a state: a chosen tile, a focused field, a
place to drop a file.

## Typography

**Display / Body Font:** Instrument Sans (with Helvetica Neue, Helvetica, Arial)
**Figure Font:** Instrument Sans condensed (`font-serif`, a name from when
figures were in a serif)
**Mono Font:** IBM Plex Mono (with SF Mono, Courier New)
**Logo Font:** Orbit, a local face used for the wordmark only

**Character:** One family. Figures are its condensed cut at 600, where an
amount can be large and still fit, and on the site its phrases too; everything
else is its normal width.

Default letter-spacing across the app is `-0.01em`, tightening to `-0.035em`
for headings and figures.

### Hierarchy

- **The site's sizes** (condensed 600, `.site-big`): `text-site-giant` for a
  figure that runs the width of the window, `text-site-title` and
  `-title-wide` for the home's headline, `text-site-figure` for a band's own
  figure, `text-site-head` for a phrase, `text-site-sub` for the heading of a
  part of a band. All `clamp()`, in `app/globals.css`.
- **The site's sentences:** `.site-name` for what a band is about, above its
  figure; `.site-lead` for the sentences beside it.
- **Figure** (condensed 600, `tabular-nums`): Monetary values presented as the
  subject — the hero figure, a card's headline number, a projection total.
- **Body** (400, 1rem): Prose and row labels.
- **Label** (600): section names above lists and cards, in ordinary case.
  Never spaced capitals.
- **Mono** (400, 0.875rem): identifiers and codes compared character by
  character. Never an amount.

In-app headings use the `Text` component's steps (`h1` 4xl→5xl bold, `h2`
3xl→4xl semibold, `h3` 2xl medium, descending to `h6` at base), the app's
counterpart to the site's sizes above.

### Named Rules

**The Figures' Face Rule.** In the app the condensed cut is for amounts that
are the subject of their card or screen, never for prose, and always with
`tabular-nums`. An amount in a row is the body face. On the site it is also the
voice: a page's name, a band's phrase, a heading. Sentences never take it.

**The Site's Steps Rule.** The site's display type is the `text-site-*` steps,
all `clamp()`. A heading that does not scale with the window is the wrong fix,
and an arbitrary range beside them is how the site once had twenty-eight.

**The One Typeface Rule.** Headings in the app are the body sans at 600 with
tight tracking. Reaching for a second display family to make something feel important
is the move this system already rejected.

## Layout

The app is one page wide open: `PAGE_WIDTH` (`PageContainer`) runs from the
left edge to at most `112rem`, with 16, 24 then 40 px at the sides. The
header (`3.75rem`) holds the orb, the three pages' names and, at the right,
« Moi · Commun », the search and « Ajouter ». Under `md` the names and the
add move to a dock at the bottom (`5rem`), inside the safe area.

A screen behind a page opens on one line (`PageHeader`): the way back, its
name, and its own controls. Room on a desktop is spent on detail: rows in two
columns, the day read beside the calendar, a property's facts across. A
column of reading or a form stops at `max-w-4xl`, still at the left.

Spacing derives from a `0.25rem` base. Two composite steps are named because
they recur structurally rather than incidentally: **row** (`12px`) is the
vertical rhythm inside a list, and **card** (`20px`) is a card's internal
padding. Controls own their own padding rather than each screen setting it —
there is deliberately no token for a control's inner spacing.

List rows are a minimum of `56px` tall with `14px 20px` padding, which is a
finger-sized target before it is a visual rhythm.

The site's column, bands and breakpoints (`wide` at 900px, where its two
columns start, and `bar` at 1260px, where the header has room for every link)
are in « The Public Site ».

### Named Rules

**The Named Step Rule.** When a spacing value recurs structurally, name it —
`row`, `card`, the shell heights. When it does not, use the base scale. A
one-off `17px` is a mistake, not a step.

## Elevation & Depth

**Everything is flat.** No shadow, no glass, no blur, no light behind the page.
Every `--shadow-*` is `none`, and a surface separates by its ground. What
comes over the page, a sheet or a menu, is opaque and stands on a veil; the
page's own ground under the scrollbar darkens with it (`globals.css`).

### Shadow Vocabulary

- **Orb Bounce** (`box-shadow: inset 0 -7cqw 11cqw -5cqw rgb(255 237 194 / calc(0.24 * var(--orb-glass)))`):
  `.pc-orb::after`, on both surfaces. The light the ground throws back up into
  the underside of the sphere, sized in `cqw` so it scales with the mark rather
  than with the viewport. Interior modelling of a decoration, not a claim about
  where its box sits.
- **Orb Glow** (`box-shadow: 0 0 calc(var(--orb-size) * (0.18 + 0.32 * var(--orb-pulse)) + 1px) calc(var(--orb-size) * 0.06 * var(--orb-pulse)) rgb(var(--orb-c2) / calc((0.2 + 0.3 * var(--orb-pulse)) * var(--orb-glow)))`):
  `.pc-orb`, on both surfaces, and the one light the system casts outward. The
  orb breathes: `--orb-pulse` rises from 0 to 1 and back over a little under
  six seconds, and the halo swells with it while a warm light rises inside the
  shell (the first gradient of `.pc-orb::after`). It is the brand's own light,
  not elevation — it says nothing about where a box sits — and it stops at its
  rest state under reduced motion. Sized off `--orb-size`, which `Orb` sets
  from its `size`: on a query container's own box a `cqw` measures the
  container above it, not the orb. The phone draws the same breath with a
  halo view and an inner light layer in `Orb.tsx`.

The light on the site's closing band (`home/GoldOrb.tsx`, the mark rising from
behind a horizon) is drawn inside its own canvas, and is the only other light
there is.

### Named Rules

**The Flat Rule.** No element of either surface casts a shadow (the orb's breathing
glow is the brand's light, and lives on the orb alone). If something needs to
feel separate, give it a ground.

## Shapes

Three radii, each tied to a role: **control** (`1rem`) for fields and small
tiles, **card** (`24px`, `1.75rem` for the largest), **shell** (`34px`) for
what comes over the page, and for the site's bands. Everything pressed is a
full pill. Neither surface draws a border or a divider.

## Components

### Buttons

- **Shape:** a pill, 44px tall on touch, `components/ui/Button.tsx`.
- **Primary:** orange with dark ink (dark with light ink on a coloured
  ground). One a screen.
- **Secondary / outline:** the raised step, no edge. **Ghost** and **link**:
  no ground.
- **Pill:** the primary with a trailing round nub, for the screen's own add.
- **States:** `active:scale(0.98)` on press; a 2px ring on focus; 50 % when
  disabled.

### Cards / Containers

- `Card` and `Card.Bezel` paint the card's ground opaque, with no edge.
- A list that is the screen's subject stands on the page's ground with no
  card round it: the Journal, « Par catégorie ».
- A card that belongs to one of the pages' piles takes its ground
  (Récurrents' Épargne and Investissements).

### Inputs / Fields

- **Style:** the raised ground, no border, control radius or a pill for a
  search, 44px at least, placeholder in muted.
- **Focus:** a 2px ring. **Error:** the text turns destructive, driven by
  `aria-invalid`.

### Add Sheet

The one sheet behind every « + ». It rises from the bottom on Mois' ground,
600px wide, everything at its left; every other sheet stands on the dark one a step up
(`ground-raised`), so it shows over a dark screen.
Its order (November 2026, at the owner's ask for entry
that is "minimalist and professional" and "helps the user in the inputs"). It
asks in the order a person knows things: the **kind of money** first
(Dépense · Revenu · Épargne · Placement, four words whose dark pill
follows the finger), then the **amount**, the figures' face at 88, signed the
way the ledger signs it; then **three tiles** — Catégorie,
Commerce (Libellé for money that is not an expense), Quand — and under them
**one panel** that becomes whatever the open tile asks: the keypad, the
kind's categories four to a row, the remembered shops, the month or the
schedule. The whole entry fits on one screen; nothing scrolls past the
figure. A recurring entry is « Régulièrement » under Quand, not a form of its
own.

- **One ink:** the figure, the chosen category's disc, the open tile's rim
  and the chosen chip or day take the amount's colour (`KIND_INK`): green for
  an income, the text's otherwise.
- **The button says what is missing:** « Saisissez un montant », then
  « Choisissez une catégorie », then « Enregistrer −42,50 € » with the figure
  in the figures' face, and « Enregistrée » with a check for a beat before the sheet
  goes. The missing field also carries a dot in the kind's colour.
- **Press feedback, named:** a key that lands nudges the figure 3 % and back
  on **press**; a key the entry cannot take (a third decimal, a tenth digit)
  shakes it ±6px on **press**. Both answer a finger, so both sit inside the
  Motion list's "a press giving a little". Panels swap with a fade.

### List Rows

- **Style:** Full-width, minimum 56px, `14px 20px`, a 12px gap between the
  label, the value and any trailing affordance. Transparent at rest with a
  colour wash on hover.
- **Grouping:** Rows sit on a card, or on the page itself, under a label in
  ordinary case.

### Navigation

- Three pages, in words: Mois, Patrimoine, Demain (`PAGES`,
  `lib/navigation.ts`, which also says what stands behind each). The page
  one is on, or behind, is a filled pill. A count waiting for the reader sits
  beside Mois.
- Everything else opens from its page, from the search (⌘K), or from the
  orb's menu: profile, what is new, hiding the amounts, signing out.
- « Retour » goes to the screen this one was opened from (`backFrom`), not to
  wherever the browser was.
- A screen's own views (Calendrier · Liste · Par catégorie) are pills at the
  end of its header line (`SurfaceTabs`).

### Moments

A moment is something the user did, said back to them where it happened: a
milestone reached and a cushion rung lit on Plan, the run kept alive and a
month closed in the close sheet on Mois, the review inbox emptied, a loan half repaid or
repaid on its card, and half a home the user's. It replaced, in October 2026, the rule that
only Plan celebrates. The allowance is specific:

- **Real and measured.** Every moment is a fact about the user's own money or
  habit, worked out in `@finance/core` — never points, a level, a score or a
  badge for opening the app. The site's « Pas de note, pas de leçon » stays
  true.
- **Once.** A milestone is celebrated once per account
  (`user_preferences.milestone_seen`), on whichever device sees it first; a
  close's moment belongs to the close that earned it.
- **It arrives, then rests.** The pop and the flame live in
  `components/motion/moments.module.css`, and a figure counts up through
  `AnimatedAmount` with `startFrom`. Nothing moves across the screen, there is
  no confetti, and reduced motion lands on the final state.
- **Orange on the moment only** — the figure or the pill that is the news, never
  the card around it.
- The phone adds a success haptic; the web has none to add.

**« Votre année » is a story**, the one surface where motion carries the
content rather than marking a moment (`YearReviewView`, October 2026, at the
owner's request for something playful). One slide a screen over the whole
window, bars filling across the top, tap right for the next and left for the
one before, swipe, arrow keys, hold to pause, a pause button. Each slide's
figure counts up, a ring fills to the share of income kept, the twelve months
light one after the other with the longest run in orange, two bars grow, the
milestones spring in, and two lights drift behind to a new place each slide.
Still the one easing curve for everything that is not a spring, still no
confetti, orange on the figures only — and under reduced motion every slide
lands on its final state and nothing plays by itself.

**A month closed.** What the month kept counts up from zero in orange and, when
the close extended the run past one month, a pill with the flame pops in once
the count has landed: « Série prolongée : 4 mois d'affilée », or « Nouveau
record » when it beat the best run before it (`runMoment`,
`packages/core/src/month-close.ts`). A month that cost more than it brought,
and a baseline, are told as before, without a moment.

**A loan's moment.** Half a loan repaid, or its last payment made, puts a orange
pill beside its name on the property's page — « La moitié est remboursée »,
« Prêt remboursé » — for the month after the day (`loanMoment`,
`packages/core/src/property-moments.ts`). It happens while nobody is looking,
so the device remembers that it popped (`components/motion/use-moment-seen.ts`)
and the pill rests from then on; a push said it on the day. « La moitié est à
vous » is the same, under a property's net value, on the day its loans owe
half its value or less through the payments (`equityMoment`) — a market
reading that moves the value is not the user's doing, and is not one.

**A property's progress.** What the user watches grow between moments, in
`components/finance/property/ProgressBars.tsx`: « À vous / à la banque »,
their part of a home that is theirs; each loan's track, what is repaid with
marks at 25, 50 and 75 % and what is left; the next payment as one bar, the
principal first (« 656 € de plus sont à vous »). The bars are neutral, as a
milestone ahead is; only a mark already passed is orange, because orange means
done. Each fades in at its length, as everything in the app arrives, and the
facts behind them are `packages/core/src/property-progress.ts`.

**The inbox emptied.** When the last group is filed, « Tout est classé. »
pops in with a orange tick, and under it how many shops were just filed under a
category — « 3 commerces appris pour la prochaine fois. » — which is what the
next sync learns from. Counted, not guessed: the groups filed in that sitting.

### Plan: History as Witness

Plan (`components/finance/plan/`) is where the money could go, replayed on
what markets actually did (October 2026, `docs/plans/PLAN_REDESIGN_PLAN.md`).
Two cards, and nothing else: « Votre trajectoire », with « Vos comptes »
under its chart, then « Progression ». The run of month-ends, the close and
« Vos mois » live on Mois's momentum card
(`components/finance/bearing/MomentumCard.tsx`). Every figure comes from
`@finance/core/history`: the user's own accounts put through every start
since January 1970, in today's euros.

- **One figure, said honestly.** The trajectory's headline is the middle
  start at the horizon (1, 5, 10, 20 or 30 years; thirty is the ceiling,
  where the starts already overlap heavily). Under it, in words: the band
  eight starts in ten end in, the value after tax if everything were sold,
  and the worst start, named by its month. The copy says « départs », never
  « chances ». The chart is one orange line inside a orange-washed band, two to
  four round amounts as gridlines, and a crosshair that reads a month out
  to the pointer, a finger or the arrow keys.
- **The chart sits on its accounts.** « Vos comptes » is in the same card,
  under the chart, so the line and what makes it are read together: a row
  per account — what it holds today, what goes in each month, the return
  its history gave, its fees, the tax on its gains — each a field to
  change, and the chart follows. The current account and what is set aside
  with no account are rows too, read-only, because the line starts from
  them; a total says where it starts. A monthly figure raised in a row is
  taken off the current account's — money moved, not made — so the total a
  month holds and only what it earns changes. Under each name, the history it
  follows and how often that ended below prices over the horizon. A
  changed return shifts that account's whole history, its falls kept. A
  home, when « Avec vos biens » is on, is a row with its yearly growth. The
  withdrawal that has always lasted thirty years, and the sources with
  their terms, folded, close the card. On a phone-width screen each row is
  a small card of labelled fields; from the medium width up, a table whose
  header row names the columns.
- **« Progression » keeps the moments.** Reached milestones in orange pills,
  the next with its date on the middle start, the cushion's three rungs,
  and the run with the way to Mois — three columns side by side. A
  milestone crossed since the last visit pops once, on the shared moments'
  pop; nothing else on the page moves on its own.
- **Motion is quiet.** The page draws at once, without fading cards in as
  they scroll into view; a new horizon crossfades the chart rather than
  morphing it; the headline is the one figure that counts.
  Orange means done or the middle line, never decoration.
- **Taken off in October 2026, at the owner's call:** « Face à l'histoire »
  (today's investments through 2000, 2008, 2020 and 2022) and « Et si… »
  (a slider of so much more a month): the first was one card too many, the
  second too vague to be of use. Changing an account's monthly figure in
  « Vos comptes » answers the same question, on the reader's own account.

### Placements: The User's Own Accounts

Placements lists the accounts the user keeps — declared savings accounts
first (Livret A, LDDS, LEP, CEL, PEL, another livret), then the wallets with
holdings or that they added — as one row of chips ending in "+ Ajouter un
compte". Nobody is shown an account they do not have. The hero is the whole
patrimoine, savings and investments, with the split under it.

- A savings account's panel is a balance and four plain facts (rate, tax,
  ceiling, each month), not a list of holdings; its few editable things open
  in place, one field and a save.
- Removing an account asks in place, with the sentence that says what goes,
  then a destructive outline button. No dialog: the question is about the
  panel it sits in.
- The add sheet adds a wallet on the press; a savings account asks one
  question — its balance, or the bank account that reports it — and a rate
  only for the two accounts whose rate is not fixed by law.
- Three tabs: **Comptes** (one account at a time: its panel, and the PEA's
  ceiling and five-year card under the PEA), **Analyse** (all accounts at
  once: the yearly return — a savings account's is its rate after tax — the
  split with its targets, and the fees) and **Composition**. A question asked
  of every account belongs on Analyse, never under one account's panel.
- The monthly tags under the hero cover every account something goes into
  each month, wallets then savings accounts, in the same pill.
- The split covers every account kept, savings accounts included; its bars
  are one colour, and the label says which account.
- **A holding's tile** says two figures at one size, in the condensed face:
  what it is worth, and under what was put in, **what that made in euros**,
  green or red with its sign in front, its percentage beside it. The longer
  of the two sets the size, so neither is ever cut. A holding with no price
  of its own has no gain, and its room is kept: figures side by side sit on
  one level.
- **Two percentages, never mixed.** The holder's return (gain over what was
  put in) is coloured, beside a tile's gain, under an account's gain and in
  the hero. The instrument's price move over the chosen range is grey, like the
  tile's price line it ends: the figure at the foot of a tile, and the
  « Cours » column of « Toutes vos lignes ».
- « Toutes vos lignes » (Analyse) lists every holding of every wallet,
  largest first, with its share as one neutral bar. A weight is a fact
  there: no target, no warning colour.
- The next planned purchase is one muted line under the monthly tags.

### Immobilier: The Price History

A property's page carries « Évolution du prix » under its value card: one
figure (the move of the area's prices since the purchase, never coloured: it
is a fact about the area, not a result) over a `HistoryLine`
(`components/finance/charts/`), then the amounts a reader looks for. The
line is the purchase price carried by the index. Today's estimated value,
when it comes from a market reading or the user's own figure, is a hollow
mark at the right edge, never the line's end.

- `HistoryLine` is the chart for any dated run with a scale: one line in
  `--primary` over a faint wash, round amounts in a gutter of their own so
  none sits on the line, and a point read under the pointer, a finger or the
  arrow keys. It fades in and otherwise holds still.

### Signature: The Privacy Blur

Any element marked `.privacy-amount` or `.privacy-sensitive` blurs to `7px`
when `html[data-privacy="on"]`, transitioning over the press duration, with
selection and pointer events disabled underneath. It is a first-class state of
the design system, not a utility: any new surface that displays money must mark
its figures so this keeps working.

### Motion

One easing curve across the system — `cubic-bezier(0.32, 0.72, 0, 1)` — on a
four-step duration scale: **press** 140ms, **hover** 200ms, **enter** 180ms
and **exit** 120ms. Tailwind's default transition duration is pointed at the
hover token, so a transition written without a duration is still on the
scale. A global `prefers-reduced-motion` block reduces
all animation and transition to 0.01ms.

**Everything in the app arrives and leaves as a fade** (October 2026, the
owner's call for "really smooth fade in or fade out, fast and smooth,
minimalist"). Opacity alone, in on **enter** and out on **exit**: nothing
rises, slides, zooms, grows, draws itself in or springs into place, and
nothing waits its turn — a screen's blocks fade in together. CSS reaches for
`fade-in` and `fade-out` (`app/globals.css`), Motion for `FADE`, `FADE_IN`,
`FADE_OUT` and `FADE_HEIGHT` (`components/motion/fade.ts`); a screen's blocks
sit in `FadeIn` (`components/motion/FadeIn.tsx`, once `Stagger`). Sheets,
the account menu and the pickers stay on screen for their fade-out
(`useFadePresence`) instead of vanishing. A block that opens or closes its
height spends the same two numbers on it, and rows that make room for one
move on **enter**, so nothing jumps. A bar or a chart stands at its value as
it fades in; a later change to that value still eases to the new one.
What moves beyond a fade is named, and is the whole list: what follows the
finger or the pointer (a switch's knob, a tab's pill, a slider, a drag, a
press giving a little), a figure counting to its value, the ambient light
(the orb's breath, today's dot on the balance curve),
the loading marks (the thinking dots, the scan line), the moments, and
« Votre année ». The site has its own choreography, next, and
`DURATION.panel` (420ms) stays its own.

**On the site, things rise out of an edge** (`kit/reveal.tsx`): one motif, said
several ways, on the one curve. A title rises line by line out of a mask, a
heading word by word as it comes into view, a block with a short lift, and the
bands themselves come up over one another. Transforms and opacity only.
Lenis smooths the scroll (`kit/SmoothScroll.tsx`). Beyond that motif:

- **What the scroll draws.** The home's « Comment ça marche » is held while
  the page goes through the month's four gestures, each scene coming up over
  the one before. « Trois choses que Pluclair ne fera jamais » and the about
  page's promise are lit word by word (`kit/LitPhrase.tsx`). The about page's
  run is a line the scroll draws, and its three trades light one at a time.
- **What counts.** A figure counts to its value the first time it is seen,
  then from one value to the next as a choice changes it (`kit/Figure.tsx`).
  « Il vous reste » is worked out in front of the reader, taken down charge by
  charge. A curve draws itself once (`kit/Drawn.tsx`).
- **What answers.** Every demo follows the hand. A reaction pops on a short
  spring and rolls its count. « Posez votre question… » opens in place into
  the editor. The iPhone section plays the gesture it describes, and
  « Revoir » plays it again.
- **What closes.** The mark, in WebGL, rises from behind a horizon at the
  home's end, its light following the pointer.

The server writes every figure and every phrase whole, so nothing waits for a
script to be read. Under reduced motion nothing is held, nothing travels, and
everything stands at its final state.

The Journal's list moves when the reader asks it to (October 2026). Above
it, in a month that has both, a quiet « Passé · À venir » switch — the
`SegmentedControl`, its pill sliding on the hover token — shows what has
happened or what the charges still call for, soonest first; it took the
week strip's place at the owner's ask. A filter moves the days that stay
into their new places, fades out the ones leaving and fades in the ones
arriving; the In and Out figures count to their new values. Turning the
order over fades the list in again from the top instead, because moved,
every day would cross every other with no ground under the text
(`AnimatedDays.tsx`). Every recorded row carries its box, so picking rows
needs no mode; a row gives a little under a press. Under reduced motion
every state is its end state.

## Do's and Don'ts

### Do:

- **Do** write a component against the tokens, so it reads right on every
  ground.
- **Do** spend a desktop's room on detail, starting from the left.
- **Do** mark every rendered amount with `.privacy-amount` or
  `.privacy-sensitive` so the blur keeps covering the whole app.
- **Do** colour an amount with `amountClass`.
- **Do** separate with a ground or with space.
- **Do** give touch targets at least 44px, and list rows at least 56px.
- **Do** use the duration tokens and the single easing curve; a transition
  with no duration inherits the hover token and is already correct.
- **Do** make anything that arrives or leaves a fade — `fade-in` / `fade-out`,
  or `FADE` from `components/motion/fade.ts` — on **enter** and **exit**.
- **Do** honour `prefers-reduced-motion` in any new animation, by switching it
  off rather than merely shortening it.

### Don't:

- **Don't** bring back a choice of designs or a light theme
  ([0031](../../docs/decisions/0031-web-mirrors-the-phone.md)).
- **Don't** draw a border, a divider, a glow or a glass pane, in the app or on
  the site.
- **Don't** give the site a colour, a grey or a face of its own again: a band
  takes a `ground-*` class and its content the tokens.
- **Don't** introduce a drop shadow or an elevation scale. Every `--shadow-*`
  is `none` by decision.
- **Don't** write a `shadow-*` class, even one that "does nothing". Against
  tokens that resolve to `none` it is worse than nothing: Tailwind composes the
  shadow and the element's rings into one `box-shadow` list, and `none` inside
  a list makes the whole declaration invalid, so the focus ring goes with it.
  `lib/no-shadows.test.ts` fails on any new one.
- **Don't** reach for a second display typeface to signal importance; headings
  are the body sans at 600, or its condensed cut on the site.
- **Don't** spend the orange on decoration or on a selection.
- **Don't** hard-code a hex, an alpha literal, or a duration where a token
  exists.
- **Don't** set sentences in the figures' face, and don't let a figure lose
  `tabular-nums`.
- **Don't** bring back a rise, a slide, a zoom, a spring or a stagger for an
  arrival in the app. Only what follows the finger, a count-up, the ambient
  light and the moments move beyond a fade (see « Motion »).
