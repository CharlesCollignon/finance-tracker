---
name: Pluclair Mobile
description: Three pages of colour and the quiet screens behind them. Grounds separate things, never edges.
colors:
  ground: "#171210"
  card-surface: "#241c18"
  raised-surface: "#3a302a"
  accent-wash: "#3b2715"
  lamplit-orange: "#fa9f55"
  lamplit-orange-hover: "#fbb67d"
  foreground: "#fff7f0"
  muted-foreground: "#b5a9a1"
  success: "#34d399"
  info: "#22d3ee"
  warning: "#fbbd23"
  destructive: "#f87171"
  well: "rgba(255, 247, 240, 0.07)"
  chart-1: "#d8a041"
  chart-2: "#b05645"
  chart-3: "#9fd08b"
  chart-4: "#43acc7"
  chart-5: "#968d88"
typography:
  hero:
    fontFamily: "InstrumentSansCondensed-SemiBold"
    fontSize: "60px"
    letterSpacing: "-1.2px"
    fontFeature: "tabular-nums"
  figure:
    fontFamily: "InstrumentSansCondensed-SemiBold"
    fontSize: "40px"
    letterSpacing: "-0.8px"
    fontFeature: "tabular-nums"
  title:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "24px"
    fontWeight: 700
  head:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "17px"
    fontWeight: 700
  body:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "17px"
    fontWeight: 400
  muted:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "15px"
  label:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "15px"
    fontWeight: 500
  amount:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "17px"
    fontFeature: "tabular-nums"
  micro:
    fontFamily: "InstrumentSans-Regular"
    fontSize: "13px"
  logo:
    fontFamily: "Orbit"
rounded:
  control: "16px"
  card: "24px"
  sheet: "34px"
  pill: "999px"
spacing:
  row: "12px"
  card: "20px"
  icon-xs: "14px"
  icon-sm: "16px"
  icon-md: "20px"
  icon-lg: "22px"
  icon-xl: "24px"
  icon-hero: "32px"
components:
  button-primary:
    backgroundColor: "{colors.lamplit-orange}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "48px"
  button-secondary:
    backgroundColor: "rgba(255, 247, 240, 0.10)"
    textColor: "{colors.foreground}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "48px"
  button-danger:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    height: "48px"
  card:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  field:
    backgroundColor: "{colors.well}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  list-row:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    padding: "14px 20px"
    height: "56px"
---

# Design System: Pluclair Mobile

## Overview

**Creative North Star: "The Quiet Ledger, in three pages"**

Since December 2026 the phone is « Le mix »
([0029](../../docs/decisions/0029-phone-le-mix.md)): three pages, one figure
each, turned by the finger, and behind them the screens that say more. The
pages are colour. The screens behind them are quiet: a flat ground, cards a
shade off it, and nothing drawn around anything.

It is still the web's ledger. The same words, the same figures, the same
colours for the same kinds of money. It no longer shares the web's material
(glass, hairlines, bezels) nor its choice of designs: the phone has one look
([0030](../../docs/decisions/0030-phone-one-look.md)).

**Key Characteristics:**

- Grounds separate things. No border, no divider, no shadow, no translucency
- One look: the orb's oranges, and a warm near-black behind them
- One condensed face for the large figures, so an amount is big and still fits
- Round, tall controls: a button is a pill of 48 or more
- One header on every screen, and one menu, behind the orb
- Money coming in is green, and every other amount the text's colour
- Values are written in full: too long, they go under their name
- Everything that arrives or leaves fades, quickly: 180 ms in, 120 ms out

## The Three Pages

Mois, Patrimoine and Demain (`src/components/pages/`), one screen and one
figure each.

- **Colour is the page.** Each has its own flat ground, and each card of the
  pile its own. No border, no shadow, no translucency: grounds separate
  things. Nothing is coloured to decorate.
- **The colours** are `PHONE_PALETTE` (`@finance/core/phone-palettes`), the
  orb's own ramp. Its tests hold every ink to AA on its ground.
- **The figure** is Instrument Sans condensed at 84, smaller when the amount
  is long, never under 40 (`figureSize`). The file in `assets/fonts` carries a
  narrow no-break space of its own, which the released font lacks: keep it if
  the font is ever updated. Pressing the figure hides or shows every amount.
- **What is drawn under it** takes the room there is down to the sheet
  (`sheetPlaces`, 260 at most), so no ground is left empty between them.
- **Patrimoine** draws what is owned month by month, as far back as anything
  dated goes: savings, property and investments stacked under one line
  (`Curve`'s `layers`), each in its card's colour, so the colours run on into
  the cards. A finger along it reads a month in the figure and in the three
  cards; an open card has its own line (`PartCurve`). Each card has one
  button right under its figure, **« Détail »** (`PagePill`, with an arrow), to
  the screen that says all of it and where something is added to it:
  Placements open on the first savings account, Immobilier, Placements open on
  the first wallet.
- **The ways in** (Calendrier, Catégories…) are tiles in equal parts
  (`PageTiles`), an icon over a word, all in view. Nothing beside the pager
  scrolls sideways: a finger along it would turn the page.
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

One dark palette, stated twice: `src/theme/tokens.ts` for code and
`src/global.css` for classes, held together by a test (`design-parity`).
Another (`phone-palettes`) holds the inks to AA on the ground, on a card, on a
raised surface and in a well.

### Primary

- **Lamplit Orange** (`#fa9f55`): the primary button, the dock's « + »,
  a moment.

### Neutral

- **Ground** (`#171210`): a warm near-black, not the web's blue one, which
  beside the pages' oranges read as another app.
- **Card Surface** (`#241c18`): opaque, a shade off the ground.
- **Well** (`bg-well`): 7% of the ink, laid on whatever is under it. A field,
  a chip at rest, a row set apart inside a card.
- **Raised Surface** (`#3a302a`): the tracks of bars and switches.
- **Foreground** (`#fff7f0`) and **Muted Foreground** (`#b5a9a1`).

### Amounts

Money coming in is Success green (`#34d399`); every other amount is the
text's own colour, with its sign in front (`amountClass`, `KIND_INK`). A gain
or a loss on a holding is the one figure coloured by its sign.

What a kind is drawn in when it is a shape and not words, a share or a bar, is
`KIND_FILL`: spending has the colour of Mois, the two ways of setting money
aside those of their cards on Patrimoine.

**Awaiting Amber** (`#fbbd23`) marks a row waiting on a decision,
and is amber rather than orange so that at 8px it can be told apart from the
accent. It was orange while the accent was gold; the two traded places on
2026-10-26.

### Chart Colors

`#d8a041`, `#b05645`, `#9fd08b`, `#43acc7`, `#968d88` — gold-anchored but
categorical, spread on lightness as well as hue. The closest pair stays 17 ΔE
apart under protanopia, deuteranopia and tritanopia; the palette this replaced
fell to 5.4.

### Named Rules

**The One Palette Rule.** The app is dark whatever the phone is set to:
`userInterfaceStyle: "dark"` in app.json, `Appearance.setColorScheme("dark")`
at boot, and values on `:root` with no `prefers-color-scheme` branch. The
screens read classes and `useThemeColors()`; the three pages `PHONE_PALETTE`.

**The Shared Meaning Rule.** What a colour means is the web's: the green of
money coming in, the amber of a pending decision, the red of what cannot be
undone.

**The Amount Rule.** Green for what comes in, the text's colour for the rest.
Red is for a fault, an overdrawn account or a deletion, never for spending.

## Typography

**UI Face:** Instrument Sans, four static files (`InstrumentSans-Regular`,
`-Medium`, `-SemiBold`, `-Bold`)
**Figure Face:** Instrument Sans condensed
(`InstrumentSansCondensed-SemiBold`, `FIGURE_FACE`)
**Raw Data Face:** IBM Plex Mono — only for text read out of a file, such as
the CSV preview on the import screen
**Logo Face:** Orbit

**Character:** A figure that owns a screen or a card is set condensed, at 72,
60 or 40 points. Every other amount — a ledger row, a
legend, a total — is the UI face with tabular digits, so it lines up with the
rows above and below without changing typeface. It used to be IBM Plex Mono,
whose no-break space is three times as wide and printed "20 €".

React Native cannot weight a variable font, so the UI face ships as static
files and `sansWeightFace` (`src/lib/text-class.ts`) maps a `font-medium`,
`font-semibold` or `font-bold` class to the right one. The `tabular-nums`
class only reaches the web; `Text` and `PrivateAmount` add the native
`fontVariant` when they see it.

### Hierarchy

- **Hero** (condensed, 60, tracking -1.2, tabular): The one figure that owns a
  sheet. A screen's own, on its head, is 72 at most (`Screen`'s `figure`).
- **Figure** (condensed, 40, tracking -0.8, tabular): Card-level amounts.
- **Title** (24, bold): A screen or sheet heading.
- **Section name** (20, semibold): `Section`.
- **Head** (17, bold): A block heading inside a section.
- **Body** (17): Prose and row labels.
- **Muted** (15): Secondary text and row subtitles.
- **Amount** (17, tabular): Every amount in a row, with its sign in front
  (+ in, − out) so the direction never rests on colour alone.
- **Label** (15, medium, sentence case): What a group or a field is called.
- **Micro** (13): The one step under 15, for a date under a bar or a mark in a
  chart. Never a sentence.

A rem is 16 (`inlineRem`, `metro.config.js`); NativeWind's own is 14 on a
phone, which set the whole app a size too small until December 2026.

### Named Rules

**The Registered Instance Rule.** React Native takes the exact registered
family name and does not synthesise a weight from `fontWeight`. A semibold face
is asked for by name (`InstrumentSans-SemiBold`), never by weighting the regular one.

**The Fitted Figure Rule.** A figure that has a room to fill is sized for it
from its text (`figureSize`, `src/theme/pages.ts`), with
`maxFontSizeMultiplier={1}`. `adjustsFontSizeToFit` alone let long amounts
and large text run over the edge. `figureInset` moves the first digit onto the
margin the words are on.

**The Unset Line Height Rule.** Display sizes carry no `text-*` class and no
line height. A figure drawn through `Text` with a size class takes the words'
line height and is cut: use a variant, or `PrivateAmount` with a style. Tailwind's size utilities set `lineHeight` alongside `fontSize`,
and on Android that clipped this font's taller glyphs. The platform uses the
font's own metrics instead. Every text drops Android's font padding (`TRIM`),
without which words sit too high beside an icon.

**The One Size Class Rule.** A text carries one size utility. When a call site
names a size or a face, `Text` drops its variant's (`withoutNamed`,
`src/lib/text-class.ts`): two on one text are settled by the stylesheet's
order, and until December 2026 every title over the body variant came out at
body size.

**The Tabular Digits Rule.** Every numeric style carries `tabular-nums`. It is
not decoration: proportional digits change width as a figure animates, so a
counting amount visibly jitters and a right-aligned column never settles.

## Layout

Surfaces inset their contents by `card` (20px); list rhythm is `row` (12px).
Twenty was the phone's own habit before it was a token — `p-5` in 36 of 54
surface paddings — and the web was asked to meet it rather than the reverse.

Every screen is `Screen`: a **head** in the colour of the page it is behind
(`tone`), with the way back, the name, the orb, the one figure the screen is
about and its views (`HeadSegments`, all in view); and a dark **sheet** over
it that holds the rest, on a 24 gutter. The head's bar stays while the sheet
goes up under it with its corners still round, and the figure goes up beside
the name. Its child is one of `ScreenBody` (scrolls), `ScreenList` (many rows)
or `ScreenSheet` (stays put). `typed` is for a screen that is written in.

Inside the sheet a part is a `Section`: its name, a line under it, what can be
done at the end of its name, then what it holds, straight on the sheet. A card
is for what stands apart from the rest, not for each part.

Rows are 60 or more, 48 at the least for a press, and divided by the space
between them, never a rule.

Icon sizes are a closed six-step scale: 14, 16, 20, 22, 24, 32.

Content lays out inside safe-area insets on both platforms. The app is portrait
only.

### Named Rules

**The Closed Icon Scale Rule.** Six sizes, no others.

**The Whole Value Rule.** An amount, a rate or a date is never cut by « … » nor
broken in two. The name beside it wraps first; then the amount goes under the
name (`flex-row flex-wrap items-baseline gap-x-3`, the name `shrink grow`, the
amount on one line). Checked at 360 wide with the system's text at 1.3 and
seven-figure amounts. A `PageRow` keeps its name 110 points, times the text's
size, before its amount goes below. Where a tight control cannot grow, a tile, a segment, a
bar's month, its words stop growing instead (`maxFontSizeMultiplier`).

## Elevation & Depth

Three grounds, one on the other: the head, the sheet over it, a well in the
sheet. An entry sheet comes up over all of them, with a scrim.

### Named Rules

**The No Edge Rule.** No border, divider, shadow, glow or translucency. Blur
is for hidden amounts only. If
something must read as separate, give it a ground or more room. An edge is
only a state: the chosen one among several (`border-2 border-foreground`, and
the same width transparent on the others), or a field in error. Marks in a
chart, and the ring that parts two overlapping initials, are drawings, not
edges.

**The Gold Is For Decisions Rule.** The accent marks the one thing on a screen
that wants a decision: what waits, a primary button. A selected chip, an
active tab, a success toast and a list icon are the foreground.

One exception: **a moment**, something the user did said back to them where
it happened. On Plan, a milestone reached and the rungs of a cushion passed —
and on « Le mois en détail », a run still alive and the best month among the bars — may
take the accent. In the close sheet, a closed month's Kept counts up in gold and, when
the close extended the run, a pill with the flame says so; and an emptied
review inbox says so with a gold tick and how many shops it just taught; and a loan half
repaid or repaid, or half a home the user's, carries a gold pill, popping once per phone
(`lib/moments.ts`). A property's progress bars (`components/property/ProgressBars.tsx`)
are neutral, as a milestone ahead is: only a mark already passed is gold. Moments are real
and measured, come once, arrive and then rest: the
web's DESIGN.md ("Moments") has the full rule, which holds here as it
stands. Nothing that is merely selected or pressed takes the accent, on Plan
or anywhere else. Until October 2026 the rule was that only Plan celebrates.

## Shapes

Four radius roles, named by what they hold rather than by size: **control**
(16) for a field or a pressable block, **card** (24) for a surface holding
content, **sheet** (34) for what comes up over a screen and for the pages'
own sheet and pile, and **pill** (999) for buttons, chips, bars and dots.

The numbers are stated twice — in `src/theme/tokens.ts` for style objects and
animated views, and in `tailwind.config.js` for the classes — because neither
file can import the other. A test in `@finance/core` (`design-parity`) holds
them together. They are the phone's own and do not follow the web's.

## Components

### Buttons

- **What is pressed goes through `Press`** (`ui/Press.tsx`), or a `Button`. A
  `style` given as a function is lost under NativeWind on a phone, ground,
  row and margins with it; the lint refuses it.
- **Variants:** default (the accent), secondary (a wash of the ink), ghost
  (nothing), danger (solid red).
- **Shape:** always a pill, 44, 48 or 56 tall. An icon trails the label.
- **Side by side** they wrap and share the line (`flex-row flex-wrap gap-2`,
  each `grow`).
- **Something done to one thing**, attach, split, remove, is an `ActionLine`:
  an icon and words on the sheet, red when it takes away (`RemoveLine` asks
  first, in place).

### Chips, tiles and segments

What is chosen is the ink itself: `bg-foreground` with `text-background`. The
others sit in a well. Everything there is to choose from is in view:

- `HeadSegments` on a head, `SegmentedControl` in a sheet: two to five short
  words on one track.
- `ChipRow`: filters, which go on to the next line. Past three lines, a sheet.
- `TileRow`, `AccountTiles`: a name over its figure, two to a line.
- `ChoiceRow`: one of a few answers that need a sentence, a line each with its
  mark.
- `ToggleRow`: a switch at the end of what it is for.

### Cards

- `rounded-card bg-card p-card`, in `bg-well` on a sheet.
- A card never holds a card. Inside one, a well.

### List Rows

- `PageRow` in a `PressRow`: the name, a line under it, the amount.
- « Name, name » or two lines, not « name · name ».
- No category icon in the ledger.
- A row in a raised sheet or an open card shows « Modifier » and
  « Supprimer » under a finger to the left (`SwipeRow`); a long press selects.

### Navigation

The dock (`components/pages/Dock.tsx`) is on every page and on every screen
behind them: the three pages by name, never an icon, and a round « + » of 64. The page in view is at full ink and the others at 62%, following the
finger as a page turns; pressing the page in view puts away what is open on
it. A dot of the accent beside a name says something waits there. It is 84
tall over the safe area (`DOCK_HEIGHT`), opaque and without a hairline, in
the sheet's own ground.

The orb, top right of a page, opens the one menu. Patrimoine and Demain have
no other chrome.

The menu is a sheet of large rows: its height is what it holds. It leaves out
the screen it is opened from.

Someone in a shared space chooses whose money they see with `OwnerSwitch`: in
words under a screen's figure, and on the three pages as two marks beside the
orb, where the month's name is never cut for it.

A screen behind a page (`(tabs)/month`, `/calendar`, `/investments`…) pads its
scroll content with `useTabBarClearance()`. `PagesProvider` says which page a
screen is behind.

### Signing in and unlocking

The two doors look alike: the ground, the orb at its largest, the wordmark,
and pills of 56. Signing in has its fields between them and scrolls when it
does not fit. The lock screen (`components/auth/LockScreen.tsx`) has nothing
else, its two ways in at the foot, under the thumb.

### The Orb

The mark is a glass sphere with orange clouds turning inside it
(`components/Orb.tsx`, the twin of the web's `.pc-orb`), and it breathes: a
halo of the body colour swells around it and a warm light rises inside the
shell, in and out over a little under six seconds (`INHALE`, the web's
`--orb-breath`). Both are opacity and scale on the UI thread. The clouds turn
only where it shows: at 26 px they hold still, and only the breath runs. An orb
nobody sees (another page, a screen underneath) does not move at all. It draws
no native blur: it stands on a plain ground, which blurred is the same ground.
Under reduced motion the breath holds at its middle — a steady soft light, not none. The
launcher icons are a still render of the same palette
(`scripts/build-brand-icons.mjs`).

### Plan

Where the money could go, replayed on what markets actually did
(`app/(tabs)/planning.tsx`, the twin of the web's Plan since October 2026,
`docs/plans/PLAN_REDESIGN_PLAN.md`). Every figure comes from
`@finance/core/history`: the user's own accounts put through every start
since January 1970, in today's euros. The screen is drawn once the
investments' value has come, because every card counts them. Two cards:

- **Votre trajectoire** — the hero. A segmented control for the
  horizon (1, 5, 10, 20, 30 years); the middle start at that horizon counts
  to its new value; under it in words the band eight starts in ten end in,
  the value after tax, the worst start by its month. The chart is one gold
  line inside a gold-washed band; a finger along it reads a month out in the
  head's figure, and a vertical swipe that starts on it still scrolls. « Avec vos
  biens » adds the homes' net value as a plain line.
- **Vos comptes**, in the same card under the chart, because the line is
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
  Mois. A milestone crossed since the last visit pops once.

« Face à l'histoire » and « Et si… » were taken off in October 2026, at the
owner's call, as on the web.

The run, the close and the months are on « Le mois en détail »
(`components/bearing/MomentumCard.tsx`): the streak and its last six months,
the close one press away, and « Vos mois » opening under the card — bars
fading in with the best one in gold, and behind a disclosure the close's
history and its two settings. The attention row's « Faire le bilan » opens
the close there, stamped so a second ask opens it again.

Reduced motion turns every fade and pop into a cut.

### Placements

What the user owns, one account at a time (`app/(tabs)/investments.tsx`): the
total on the head, what it made in one line, then **the accounts as tiles**
(`AccountTiles`), each its short name over its value, two to a line, the last
one adding another. Pressing one puts what it holds under them. A savings
account is its balance and the day it was true, its rate and a year's interest
after tax, how full it is against its ceiling and what goes in each month. A
wallet's holdings are cards the width of the screen, one to a line
(`InvestmentPositionCard`): the name, the value over what was put in, the gain
or loss in euros above its percentage, and the price line at the foot; « Ajouter
une ligne », its operations and « Retirer ce compte » sit under them.

Three views on the head, **Accounts · Analysis · What's inside**
(`investments.tsx`, `analysis.tsx`, `look-through.tsx`). The PEA's ceiling and five-year clock sit under the PEA itself (`PeaCard`).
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
over a `Curve` a finger reads along (`PriceHistorySection`), then the purchase
price, its value at the area's prices, and the estimated value, said apart from
the line.

### Sheets and Modals

`EntrySheet` (`components/sheet/`) is the one sheet frame: a grabber, a title
with a way out at its end, a body that scrolls, and a foot that stays above the
keyboard. It stops under the status bar and holds what it holds: short, it is
short. They open and close with `Modal`'s fade.

- **A figure is typed at the top** (`FigureInput`), sized to its room.
- **A `Field`** is a label, the control, and its hint **under** it.
- **One thing to do**, `SaveButton` in the foot. What cannot be undone is
  asked again in place (`DangerAction`, `ConfirmSheet`), and by typing a word
  where it takes everything (`TypedConfirmSheet`).
- **Several steps** are one sheet whose body and title change, with a way back
  (`onBack`), not a sheet over a sheet.
- **The keyboard:** `KeyboardRoom`, on both systems. An Expo window is no
  longer resized on Android, so what was left to it stayed under the keyboard.

### Nouveautés

The account menu's monogram carries a dot in the status green while the
account has changes it has not seen, and the « Nouveautés » row their count
— green means _arrived_, as on the site, and no gold is spent. The
`nouveautes` screen fades its cards in, again when the filter changes, and
opens one in place with the rest moving down (`LAYOUT`); what was new on
arrival keeps its green mark for the visit. After an update, « Quoi de
neuf » fades in as a sheet with its cards. Under each change, « J'adore »,
« Utile » and « Enfin ! » (and « J'attends ça » on « Bientôt »): the mark
zooms in filled on a spring, in ink rather than gold.
Under reduced motion every card and mark is simply there.

### Signature: Hidden Amounts

Amounts render through `PrivateAmount`, `AnimatedAmount` or a `Text` holding
one, which put them out of focus while they are hidden (`lib/blur-text.ts`: a
shadow of the text's own colour with the text itself gone, so Android draws it
with no native view). One press hides or shows them all: on a page's figure,
or in the orb's menu. What is blurred is a stand-in of the same shape, never
the amount, so a screenshot cannot be sharpened back; a screen reader hears
that it is hidden. Any new surface showing money must route its figures
through them, and a bar whose length says an amount is evened out.

### Home-Screen Widgets

Android's three (`src/widget/`) are pieces of the pages, on their grounds:
« Il vous reste » on the sheet's, Mois on its orange with its line, Patrimoine
on its white over a tile of each card's colour. The figure is the condensed
face, as large as its box takes (`amountSize`), the rest 13 to 17; the « + »
is a disc, never smaller than 36. A corner is 28, what Android cuts a widget
to. A widget is never empty: with no figure of the day it says what to do, and
a smaller one drops a line, a curve or its tiles before it cuts a word.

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
What moves beyond a fade is the web's list: what follows the finger (a page, a
sheet, a card, a row, a slider, a press giving a little), a figure counting
up, the orb, the loading marks, the moments, and « Votre année ».

**Nothing vibrates.** The owner had every haptic taken out in December 2026: a
committed action answers with a toast, a gesture with what it moves. Reduced
motion is consulted throughout — the codebase reads the accessibility setting in
seventeen places — and animations degrade to a cut rather than merely
shortening.

## Do's and Don'ts

### Do:

- **Do** separate things with a ground or with room.
- **Do** set a screen's or a card's figure in `TYPE.hero` or `TYPE.figure`
  and every other amount in Instrument Sans, all with tabular digits.
- **Do** show every choice there is (`ChipRow` wraps, segments share their
  track): nothing that scrolls sideways.
- **Do** give a value the room it needs, under its name if it must.
- **Do** put small text at 15 or more; 13 is for marks.
- **Do** ask for a font weight by its registered instance name.
- **Do** keep every touch target at 48dp or more, and list rows at 60.
- **Do** lay out inside safe-area insets, and honour the system Back gesture on
  Android and the left-edge back gesture on iOS.
- **Do** check reduced motion before animating, and degrade to a cut.
- **Do** make anything that arrives or leaves `FADE_IN` / `FADE_OUT`; a
  rise, a slide, a zoom or a spring for an arrival is the thing removed.
- **Do** use the six icon sizes and the four radius roles; both scales are
  closed.

### Don't:

- **Don't** draw a border, a divider, a shadow or a glow.
- **Don't** vibrate.
- **Don't** put a card round each part of a screen: `Section`, and room.
- **Don't** add a light palette, a second design or a scheme-conditional
  token.
- **Don't** write a colour in a component: take it from the palette.
- **Don't** set a line height on a display size; Android clips the tall glyphs.
- **Don't** build a percentage or a sign by hand. Every number goes through
  `Intl` (`formatPercentLabel`, `formatSignedPercentOf`): French writes
  "34,7 %", and Hermes once printed "+34.7+".
- **Don't** write an amount in red because it is spending.
- **Don't** reinvent a platform control — switches, pickers, date fields,
  action sheets and the system Back behaviour belong to the OS.
- **Don't** let the two radius declarations drift; `tokens.ts` and
  `tailwind.config.js` state the same numbers on purpose.
