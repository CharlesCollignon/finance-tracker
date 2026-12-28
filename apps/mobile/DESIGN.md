---
name: Pluclair Mobile
description: The ledger on glass — the same dark system and the same translucent material as the web, paying for its edges differently.
colors:
  cool-near-black: "#0a0a10"
  card-surface: "#131320"
  raised-surface: "#1c1c2b"
  accent-wash: "#281e15"
  lamplit-orange: "#fa9842"
  lamplit-orange-hover: "#fbb26a"
  foreground: "#ececf1"
  muted-foreground: "#9b9bad"
  success: "#34d399"
  info: "#22d3ee"
  warning: "#fbbd23"
  destructive: "#f87171"
  hairline: "rgba(236, 236, 241, 0.10)"
  hairline-strong: "rgba(236, 236, 241, 0.16)"
  chart-1: "#d8a041"
  chart-2: "#b05645"
  chart-3: "#9fd08b"
  chart-4: "#43acc7"
  chart-5: "#968d88"
typography:
  hero:
    fontFamily: "Fraunces-SemiBold"
    fontSize: "44px"
    letterSpacing: "-1.5px"
    fontFeature: "tabular-nums"
  figure:
    fontFamily: "Fraunces-SemiBold"
    fontSize: "24px"
    letterSpacing: "-0.85px"
    fontFeature: "tabular-nums"
  title:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "24px"
    fontWeight: 700
  head:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "16px"
    fontWeight: 700
  body:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "16px"
    fontWeight: 400
  muted:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "14px"
  label:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.015em"
  amount:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "16px"
    fontFeature: "tabular-nums"
  micro:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "11px"
  logo:
    fontFamily: "Orbit"
rounded:
  control: "10px"
  card: "20px"
  shell: "26px"
  pill: "999px"
spacing:
  row: "12px"
  card: "20px"
  icon-xs: "12px"
  icon-sm: "14px"
  icon-md: "16px"
  icon-lg: "18px"
  icon-xl: "20px"
  icon-hero: "28px"
components:
  button-primary:
    backgroundColor: "{colors.lamplit-orange}"
    textColor: "{colors.cool-near-black}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.raised-surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  button-pill:
    backgroundColor: "{colors.lamplit-orange}"
    textColor: "{colors.cool-near-black}"
    rounded: "{rounded.pill}"
    padding: "6px 6px 6px 20px"
    height: "48px"
  card:
    backgroundColor: "rgba(19, 19, 32, 0.7)"
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  card-bezel:
    backgroundColor: "rgba(236, 236, 241, 0.06)"
    rounded: "{rounded.shell}"
    padding: "6px"
  list-row:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    padding: "14px 20px"
    height: "56px"
---

# Design System: Pluclair Mobile

## Overview

> **December 2026: « Le mix ».** The three pages, their dock and their cards
> are described under « The Three Pages » and hold first. The screens behind
> them still follow the rest of this file until phase 2 of
> [`docs/plans/PHONE_MIX_PLAN.md`](../../docs/plans/PHONE_MIX_PLAN.md) brings
> them over; where the two disagree, a page wins.

**Creative North Star: "The Quiet Ledger, on glass"**

The phone runs the same ledger as the web, on the same material. Both clients
put translucent surfaces over a lit ground, so both read as panes of glass laid
over something rather than as panels printed on something. If anything the
phone is the more solid of the two: its cards sit at 70% where the web's glass
card sits at 60%. Everything else — the calm, the exactness, the refusal to
decorate a figure — carries over unchanged.

The palette is shared deliberately, hex for hex, with `apps/web`. One amount
should look like one amount whichever screen the user picked up, and that is a
commitment rather than a coincidence: the mobile token file and the web
stylesheet state the same values, and neither may drift alone.

Where this system departs from the web, it departs because the platform
requires it, not because the phone wanted its own taste. Display type carries
no line height because Tailwind's size utilities set one and Android clipped
the font's taller glyphs. Font weights are asked for by their registered
instance name because React Native does not synthesise a weight.

The one difference worth stating carefully is where the blur lives. On the web
the blur travels with the surface: every glass weight carries its own
`backdrop-blur` and `backdrop-saturate`, so a card re-focuses what is behind
it. Here an ordinary card is translucency with no blur at all, and its edge is
a hairline, exactly as the web finishes its own. There is no shadow anywhere —
the "+" and the selection bar used to cast one, and were the only surfaces on
either client that did.

**Key Characteristics:**

- Dark-only and portrait-only — one palette stated once, not a dark half
  chosen from the system
- Translucent surfaces at 70% over a lit backdrop — shared with the web, which
  sits at 60%; the number is the one place the two genuinely differ
- One serif for the figures that own a screen; every other amount in the UI
  face with even-width digits, as on the web
- Amounts coloured by what kind of money they are, not by sign
- One shared palette with the web, stated in both and drifting in neither
- Everything that arrives or leaves fades, quickly — 180ms in, 120ms out

## The Three Pages

Mois, Patrimoine and Demain (`src/components/pages/`), one screen and one
figure each.

- **Colour is the page.** Each has its own flat ground, and each card of the
  pile its own. No border, no shadow, no translucency: grounds separate
  things. Nothing is coloured to decorate.
- **One layout, four sets of colours.** Nuit, Papier, Bento and Console only
  change the values in `@finance/core/phone-palettes`, read with
  `pageColors()`. Its tests hold every ink to AA on its ground.
- **The figure** is Instrument Sans condensed at 84, smaller when the amount
  is long, never under 40 (`figureSize`). The font has no narrow no-break
  space: write amounts through `condensedAmount`. Pressing the figure hides
  or shows every amount.
- **Measures** live in `PAGE` (`src/theme/pages.ts`): a 24 gutter, one radius
  of 34 for sheets and cards, strips of 88. A row is a press of 48 or more.
- **What the finger moves** follows it exactly and settles in 380 ms
  (`settleTo`): the page sideways, the sheet and the cards up and down, a row
  to the left, the reading along a curve. Reduced motion lands at once.
- **Every gesture has a press that does the same**, and a screen reader's
  action: the name in the dock, the handle, the card, the row's editor.
- **One finger, one meaning.** A curve or a row that wants a sideways drag
  blocks the pager's (`usePagerGesture`); a list scrolls only once its sheet
  is up (`usePull`).

## Colors

The web palette exactly, expressed as space-separated RGB channels so alpha
modifiers keep working, plus the mobile-only hairline weights.

### Primary

- **Lamplit Orange** (`#fa9842`): The accent, the primary button's fill, and the
  colour of a savings amount — orange since 2026-10-26 (an orange-gold
  before), moved with the orb. At 9:1 on this ground it reads as text as well
  as fill.
- **Lamplit Orange Hover** (`#fbb26a`): The pressed and hovered state of an
  orange control.

### Neutral

- **Cool Near-Black** (`#0a0a10`): The app ground, and the ink used on gold.
- **Card Surface** (`#131320`): Drawn at 70% opacity, so what shows through is
  part of the colour.
- **Raised Surface** (`#1c1c2b`): Secondary controls and muted fills.
- **Accent Wash** (`#281e15`): A warm low surface where the accent needs a
  ground rather than a fill.
- **Foreground** (`#ececf1`) and **Muted Foreground** (`#9b9bad`): Primary and
  secondary text.
- **Hairline** (`rgba(236, 236, 241, 0.10)`) and **Hairline Strong**
  (`rgba(236, 236, 241, 0.16)`): Borders and dividers. The two weights are a
  default and an emphasis, not a light and a dark.

### Semantic Amount Colors

Shared with the web through `@finance/core`, and the reason the accent is not
purely decorative:

- **Income** — Success green (`#34d399`)
- **Expense** — Destructive salmon (`#f87171`)
- **Savings** — Lamplit Orange (`#fa9842`)
- **Investment** — Info cyan (`#22d3ee`)

**Awaiting Amber** (`#fbbd23`) is separate from all four. It marks a row
waiting on a decision, and it is amber rather than orange specifically so that
at 8px it can be told apart from both the orange accent and a salmon amount
sitting in the same row. It was orange while the accent was gold; the two
traded places on 2026-10-26.

### Chart Colors

`#d8a041`, `#b05645`, `#9fd08b`, `#43acc7`, `#968d88` — gold-anchored but
categorical, spread on lightness as well as hue. The closest pair stays 17 ΔE
apart under protanopia, deuteranopia and tritanopia; the palette this replaced
fell to 5.4.

### Named Rules

**The One Palette Rule.** There is one palette and it is dark, and
`src/global.css` states it once on `:root` with no `prefers-color-scheme`
branch to fall back to. The app separately pins the scheme —
`userInterfaceStyle: "dark"` in app.json and `Appearance.setColorScheme("dark")`
at boot — but that pinning governs how `dark:` variants resolve; it is no
longer what keeps a second palette off screen. Do not reintroduce one, and do
not add a scheme-conditional token.

**The Shared Palette Rule.** Every colour here is stated identically in
`apps/web/app/globals.css`. A change to one is a change to both, in the same
commit. One amount looks like one amount across the two clients, or the promise
that they are one ledger stops being visible.

**The Semantic Amount Rule.** An amount's colour says what kind of money it is —
income, expense, savings or investment — never whether it is positive or
negative. Do not colour an amount by sign, and do not invent a fifth category
colour.

## Typography

**UI Face:** Instrument Sans, four static files (`InstrumentSans-Regular`,
`-Medium`, `-SemiBold`, `-Bold`)
**Figure Face:** Fraunces (`Fraunces-Regular`, `Fraunces-SemiBold`)
**Raw Data Face:** IBM Plex Mono — only for text read out of a file, such as
the CSV preview on the import screen
**Logo Face:** Orbit

**Character:** A figure that owns a screen is set in the serif at 44 or 24
points, the web's sizes at phone width. Every other amount — a ledger row, a
legend, a total — is the UI face with tabular digits, so it lines up with the
rows above and below without changing typeface. It used to be IBM Plex Mono,
whose no-break space is three times as wide and printed "20 €".

React Native cannot weight a variable font, so the UI face ships as static
files and `sansWeightFace` (`src/lib/text-class.ts`) maps a `font-medium`,
`font-semibold` or `font-bold` class to the right one. The `tabular-nums`
class only reaches the web; `Text` and `PrivateAmount` add the native
`fontVariant` when they see it.

### Hierarchy

- **Hero** (Fraunces SemiBold, 44, tracking -1.5, tabular): The one figure that
  owns a screen — money on hand, a portfolio total. One line, shrinking to fit.
- **Figure** (Fraunces SemiBold, 24, tracking -0.85, tabular): Card-level
  amounts, one step under the hero. One line, shrinking to fit.
- **Title** (Instrument Sans, 24, bold): A screen or sheet heading.
- **Head** (Instrument Sans, 16, bold): A block heading inside a screen.
- **Body** (Instrument Sans, 16): Prose and row labels.
- **Muted** (Instrument Sans, 14): Secondary text and row subtitles.
- **Amount** (Instrument Sans, 16, tabular): Every amount in a row, with its
  sign in front (+ in, − out) so the direction never rests on colour alone.
- **Label** (Instrument Sans, 12, semibold, uppercase): Section headers.
- **Micro** (11): Timestamps, units, the line under a figure.

### Named Rules

**The Registered Instance Rule.** React Native takes the exact registered
family name and does not synthesise a weight from `fontWeight`. A semibold face
is asked for by name (`Fraunces-SemiBold`), never by weighting the regular one.

**The Unset Line Height Rule.** Display sizes carry no `text-*` class and no
line height. Tailwind's size utilities set `lineHeight` alongside `fontSize`,
and on Android that clipped this font's taller glyphs. The platform uses the
font's own metrics instead.

**The One Size Class Rule.** Each `Text` variant sets exactly one text-size
utility. Layering a second at a call site leaves font size and line height
disagreeing with each other.

**The Tabular Digits Rule.** Every numeric style carries `tabular-nums`. It is
not decoration: proportional digits change width as a figure animates, so a
counting amount visibly jitters and a right-aligned column never settles.

## Layout

Surfaces inset their contents by `card` (20px); list rhythm is `row` (12px).
Twenty was the phone's own habit before it was a token — `p-5` in 36 of 54
surface paddings — and the web was asked to meet it rather than the reverse.

List rows are a minimum of 56px with `14px 20px` padding, comfortably over both
platform minimums (44pt on iOS, 48dp on Android). Dividers between rows are
inset by 56px so they begin where the row's text does rather than cutting the
full width.

Icon sizes are a closed six-step scale — 12, 14, 16, 18, 20, 28 — with
two-point steps at the small end, because one point is a visible difference on
a 14pt glyph and a meaningless one on a 28pt glyph. This replaced ten inline
literals across the app.

Content lays out inside safe-area insets on both platforms. The app is portrait
only.

### Named Rules

**The Closed Icon Scale Rule.** Six sizes, no others. `size={13}` at a call
site is exactly what this scale replaced.

## Elevation & Depth

Depth comes from translucency first. A card is drawn at 70% opacity over the
app's lit ground, so separation is carried by what shows through rather than by
a cast shadow, and its edge is a hairline.

### Named Rules

**The No Shadow Rule.** There is no shadow, as on the web. If something needs
to read as separate, raise its surface, give it a hairline, or wrap it in a
bezel.

**The Gold Is For Decisions Rule.** The accent marks the one thing on a screen
that wants a decision — the review inbox bar, a primary button. A selected
chip, an active tab, a success toast and a list icon are the foreground, not
gold; the phone had 89 gold references against the web's 12.

One exception: **a moment**, something the user did said back to them where
it happened. On Plan, a milestone reached and the rungs of a cushion passed —
and on Le point, a run still alive and the best month among the bars — may
take the accent. In the close sheet, a closed month's Kept counts up in gold and, when
the close extended the run, a pill with the flame says so; and an emptied
review inbox says so with a gold tick and how many shops it just taught; and a loan half
repaid or repaid, or half a home the user's, carries a gold pill, popping once per phone
(`lib/moments.ts`). A property's progress bars (`components/property/ProgressBars.tsx`)
are neutral, as a milestone ahead is: only a mark already passed is gold. Moments are real
and measured, come once, arrive and then rest, and end on a success haptic —
the web's DESIGN.md ("Moments") has the full rule, which holds here as it
stands. Nothing that is merely selected or pressed takes the accent, on Plan
or anywhere else. Until October 2026 the rule was that only Plan celebrates.

## Shapes

Four radius roles, named by what they hold rather than by size: **control**
(10) for anything pressable, **card** (20) for a surface holding content,
**shell** (26) for a surface holding cards, and **pill** (999) for a bar's
fill, a dot, or the quick-add button.

The numbers are stated twice — in `src/theme/tokens.ts` for StyleSheet objects,
animated views and blur styles, and in `tailwind.config.js` for the classes —
because neither file can import the other. They must agree.

### Named Rules

**The Tray And Inlay Rule.** Shell is concentric with card: 26 outer, minus 6
of bezel padding, leaves exactly the 20 the inner surface uses. Before this, a
plain card was 16 and a bezelled one 22 inside a 28 shell, so two forms of the
same component disagreed. Change the three together or not at all.

## Components

### Buttons

- **Character:** Tactile and confident — the press is acknowledged immediately
  and precisely, and the gesture stops there.
- **Variants:** default (gold fill with a rim), secondary (raised surface),
  outline (hairline on transparent), ghost (transparent), pill (fully round,
  with a circular nub for a trailing icon).
- **Shape:** Control radius, or pill. Minimum 48dp of height so the Android
  floor is met on both platforms.
- **Label:** Semibold, in the variant's ink.

### Cards

- **Plain:** `rounded-card`, `p-card`, hairline border, card surface at 70%.
- **Bezel:** A tray at `rgba(236, 236, 241, 0.06)` with 6px of padding and
  shell radius, holding the same translucent card inside.

### List Rows

- Minimum 56px, `14px 20px`, a 12px gap between elements, with an expandable
  region beneath and a divider inset by 56px between siblings.
- Grouped under an uppercase label, with an optional micro footnote below.

### Navigation

The dock (`components/pages/Dock.tsx`) is on every page and on every screen
behind them: the three pages by name, never an icon, and a round « + » of 64. The page in view is at full ink and the others at 62%, following the
finger as a page turns; pressing the page in view puts away what is open on
it. A dot of the accent beside a name says something waits there. It is 84
tall over the safe area (`DOCK_HEIGHT`), opaque and without a hairline, in
the sheet's own ground.

The orb, top right of a page, opens the one menu. Patrimoine and Demain have
no other chrome.

A screen behind a page (`(tabs)/month`, `/calendar`, `/investments`…) keeps
the header band with its title and a chevron back to its page, and pads its
scroll content with `useTabBarClearance()`. `PagesProvider` says which page a
screen is behind.

### The Orb

The mark is a glass sphere with orange clouds turning inside it
(`components/Orb.tsx`, the twin of the web's `.pc-orb`), and it breathes: a
halo of the body colour swells around it and a warm light rises inside the
shell, in and out over a little under six seconds (`INHALE`, the web's
`--orb-breath`). Both are opacity and scale on the UI thread. Under reduced
motion the breath holds at its middle — a steady soft light, not none. The
launcher icons are a still render of the same palette
(`scripts/build-brand-icons.mjs`).

### Plan

Where the money could go, replayed on what markets actually did
(`app/(tabs)/planning.tsx`, the twin of the web's Plan since October 2026,
`docs/plans/PLAN_REDESIGN_PLAN.md`). Every figure comes from
`@finance/core/history`: the user's own accounts put through every start
since January 1970, in today's euros. The screen is drawn once the
investments' value has come, because every card counts them. Two cards:

- **Votre trajectoire** — the hero, in a bezel. A segmented control for the
  horizon (1, 5, 10, 20, 30 years); the middle start at that horizon counts
  to its new value; under it in words the band eight starts in ten end in,
  the value after tax, the worst start by its month. The chart is one gold
  line inside a gold-washed band with round amounts as gridlines; a finger
  along it reads a month out in the lines above, with a tick each year it
  crosses, and a vertical swipe that starts on it still scrolls. « Avec vos
  biens » adds the homes' net value as a plain line.
- **Vos comptes**, in the same bezel under the chart, because the line is
  made of them: one small card per account — what it holds today and what
  goes in each month, the return its history gave and its fees, the tax on
  its gains — each a field, and the chart follows. The current account and
  what is set aside with no account are cards too, read-only; a total says
  where the line starts. A monthly figure raised on a card is taken off the
  current account's: money moved, not made. Under each name, the history it follows and how
  often that ended below prices. A home's yearly growth, saved for the
  account when the field is left. Then the withdrawal that has always lasted
  thirty years, and the sources behind a disclosure, each a link. Edits are
  kept on the phone (`plan-edits:v1:`), read with the web's rule.
- **Progression** — reached milestones as gold pills, the next with its date
  on the middle start; the cushion's three rungs; the run, and the way to
  Le point. A milestone crossed since the last visit pops once (a zoom on
  the enter duration) with a success haptic.

« Face à l'histoire » and « Et si… » were taken off in October 2026, at the
owner's call, as on the web.

The run, the close and the months moved to Le point in October 2026
(`components/bearing/MomentumCard.tsx`): the streak and its last six months,
the close one press away, and « Vos mois » opening under the card — bars
fading in with the best one in gold, and behind a disclosure the close's
history and its two settings. The attention row's « Faire le bilan » opens
the close there, stamped so a second ask opens it again.

Reduced motion turns every fade and pop into a cut.

### Placements

What the user owns, one account at a time (`app/(tabs)/investments.tsx`).
The summary at the top is two lines — what every investment is worth, and
what that made in euros and in percent — and unfolds on a press into what was
put in, the savings beside it, the months running and what goes in next: the
holdings are what the screen puts forward (the owner's ask, December 2026).
**Your accounts** is the `ChipRow`: the savings accounts declared
(Livret A, LDDS, LEP, CEL, PEL, another livret), then the wallets kept — the
ones with positions or that the user added — and a last chip, "+ Add an
account", which opens the add sheet rather than selecting anything. The
sheet offers only the kinds not there yet, each short name over its full
one; a savings account then asks what is in it, or which bank account to
read it from. A savings account's card is its balance and the day it was
true, its rate and a year's interest after tax, how full it is against its
ceiling, what goes in each month — and a row of quiet outline buttons to
update it. A wallet's holdings are cards the width of the screen, one to a line
(`InvestmentPositionCard`): the name, the value over what was put in, the
gain or loss in euros above its percentage, and the price line at the foot;
"Add a holding" and "Remove this account" sit under them. Removing asks first, in a `ConfirmSheet`.

Three views under one strip, **Accounts · Analysis · What's inside**
(`investments.tsx`, `analysis.tsx`, `look-through.tsx`). Accounts is the
summary, the chips and the selected account;
the PEA's ceiling and five-year clock sit under the PEA itself (`PeaCard`).
Analysis is what used to trail under it: the return per year of every
account (a savings account's is its rate after tax, said as such), the
split across every account kept with its targets, and the fees, where a
savings account reads "No fees". An account is named by its short name
(`ENVELOPE_SHORT_KEYS`) everywhere — "Life insurance", never "AV".

Analysis also carries « Toutes vos lignes » (`HoldingsCard`): every holding
of every wallet, largest first, with its value, its share as one neutral
bar, the holder's return (coloured) and the instrument's price move over a
chosen range (grey). The same two percentages sit on a holding's card: the return in
its pill under the euros, the year's price move at the end of the grey line. They are never
shown in the same colour.

### Immobilier

A property's screen carries « Évolution du prix » under its value card, as
on the web: the move of the area's prices since the purchase (not coloured),
over a `HistoryLine` (`components/charts/`) a finger reads along with a tick
per quarter, then the purchase price, its value at the area's prices, and
the estimated value as a hollow mark apart from the line.

### Sheets and Modals

Bottom sheets carry a grabber and are the default for a focused sub-task;
confirmation uses a dedicated sheet rather than a system alert. They open and
close with `Modal`'s fade, not a slide up, as everything arrives. Honour
swipe-to-dismiss unless dismissing would lose data.

### Nouveautés

The account menu's monogram carries a dot in the status green while the
account has changes it has not seen, and the « Nouveautés » row their count
— green means _arrived_, as on the site, and no gold is spent. The
`nouveautes` screen fades its cards in, again when the filter changes, and
opens one in place with the rest moving down (`LAYOUT`); what was new on
arrival keeps a green hairline for the visit. After an update, « Quoi de
neuf » fades in as a sheet with its cards. Under each change, « J'adore »,
« Utile » and « Enfin ! » (and « J'attends ça » on « Bientôt »): the mark
zooms in filled on a spring with a light haptic, in ink rather than gold.
Under reduced motion every card and mark is simply there.

### Signature: The Privacy Blur

Amounts render through a dedicated private-amount component backed by a native
blur, so every figure on screen can be hidden with one tap. Any new surface
showing money must route its figures through it.

### Motion and Feedback

Everything that arrives or leaves fades, as on the web (October 2026, the
owner's call for fades "fast and smooth, minimalist"): `FADE_IN` and
`FADE_OUT` from `components/motion/fade.ts`, opacity alone on `DURATION.enter`
(180ms) and `DURATION.exit` (120ms), and `LAYOUT` for the rows that make room.
Nothing rises, slides, zooms, grows or springs into place, and nothing waits
its turn — `FadeIn` is one fade for a block, where `StaggerItem` used to
deal a screen in. A bar, a ring or a chart stands at its value as it fades
in; a later change still eases to the new one. Screens push with the native
stack's fade (`animationDuration` is iOS's; Android keeps its own length),
and one screen of `(tabs)` gives way to the next the same way: the screen left fades out,
then the other fades in (`TAB_FADE` in `(tabs)/_layout.tsx`), never the two
through each other. Reduced motion cuts instead.
What moves beyond a fade is the web's list: what follows the finger (a knob,
a pill, a slider, a press giving a little), a figure counting up, the orb and
the backdrop, the loading marks, the moments, and « Votre année ».

Haptics confirm a committed action rather than decorating a tap. Reduced motion
is consulted throughout — the codebase reads the accessibility setting in
seventeen places — and animations degrade to a cut rather than merely
shortening.

## Do's and Don'ts

### Do:

- **Do** state a colour change in both this file's tokens and the web
  stylesheet, in the same commit.
- **Do** set a screen-owning figure in Fraunces and every other amount in
  Instrument Sans, both with tabular digits.
- **Do** put a row of filters on one line that scrolls sideways (`ChipRow`),
  never a wrapping block of chips.
- **Do** colour amounts by category type through `@finance/core`.
- **Do** ask for a font weight by its registered instance name.
- **Do** keep every touch target at 48dp or more, and list rows at 56px.
- **Do** lay out inside safe-area insets, and honour the system Back gesture on
  Android and the left-edge back gesture on iOS.
- **Do** check reduced motion before animating, and degrade to a cut.
- **Do** make anything that arrives or leaves `FADE_IN` / `FADE_OUT`; a
  rise, a slide, a zoom or a spring for an arrival is the thing removed.
- **Do** use the six icon sizes and the four radius roles; both scales are
  closed.

### Don't:

- **Don't** add a light palette or a scheme-conditional token. The stylesheet
  states one palette unconditionally; a `prefers-color-scheme` branch is the
  thing that was removed.
- **Don't** set a line height on a display size; Android clips the tall glyphs.
- **Don't** layer a second text-size utility over a `Text` variant.
- **Don't** add a shadow or an elevation scale.
- **Don't** build a percentage or a sign by hand. Every number goes through
  `Intl` (`formatPercentLabel`, `formatSignedPercentOf`): French writes
  "34,7 %", and Hermes once printed "+34.7+".
- **Don't** colour an amount by whether it is positive or negative.
- **Don't** reinvent a platform control — switches, pickers, date fields,
  action sheets and the system Back behaviour belong to the OS.
- **Don't** let the two radius declarations drift; `tokens.ts` and
  `tailwind.config.js` state the same four numbers on purpose.
