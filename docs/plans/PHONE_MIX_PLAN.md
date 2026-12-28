# « Le mix »: the phone in three pages

December 2026. The owner asked for a deep, lighter redesign of the phone:
fewer buttons, pages merged, no borders, bigger targets, and gestures. Four
directions were drawn on a canvas; the owner chose the fourth, « Le mix »
(2026-12-28), a mix of the first three. Decision:
[0029](../decisions/0029-phone-le-mix.md).

The drawing is the reference for look and gestures:
https://claude.ai/artifact/WQCvKwpe9Ko5ygT7JgsJdp (row D, private to the
owner).

## What it is

Three pages, turned sideways by the finger, and one dock:

| Page           | At rest                                                                                     | Under it                                                                 |
| -------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Mois**       | the balance, where the month ends, the month's curve read under the finger                  | a sheet pulled up: what waits, what is to come, the Journal day by day   |
| **Patrimoine** | everything owned less what is owed                                                          | a pile of cards pulled open: savings, property, investments              |
| **Demain**     | the Plan's middle figure at the horizon, its band read under the finger from today to there | a sheet: what is left each month, the bar of its three parts, Récurrents |

- **The dock** is always there: the three names, the current one full and
  the others faint, following the finger; and a round « + », pressed or
  pulled up.
- **The orb**, top right of every page, opens one menu: Demander, hide
  amounts, refresh, Profil, Nouveautés, Entraide, statements, sign out. The
  four header icons go.
- **A figure** is 84 pt in Instrument Sans condensed. Pressing it hides or
  shows every amount.
- **No borders.** Grounds separate things. One radius for sheets and cards
  (34).

### Gestures

| Where                                    | Finger      | What happens                                | The press that does the same             |
| ---------------------------------------- | ----------- | ------------------------------------------- | ---------------------------------------- |
| a page                                   | sideways    | turns the page, and puts away what was open | a name in the dock                       |
| the curve, the fan                       | along it    | the figure reads the day, the year          | screen reader: its two ends              |
| the sheet                                | up, down    | raises it, puts it away                     | its handle                               |
| a card of the pile                       | up, down    | opens it, puts it away                      | the card, its handle                     |
| a row, in a raised sheet or an open card | left        | shows « Modifier » and « Supprimer »        | the row opens its editor, which has both |
| the « + »                                | up          | opens the entry sheet                       | the « + »                                |
| the review's card                        | right, left | files it, puts it under the others          | « Ranger », « Plus tard »                |

Every gesture has a press that does the same. « Reduce motion » lands each
one at once.

## The four designs

_Superseded the same day by [0030](../decisions/0030-phone-one-look.md): the
phone keeps one set of colours, Nuit's, and no choice._

One layout, four sets of colours (`@finance/core/phone-palettes`). The
phone's own layouts per design (`DesignTabBar`, `theme/design-blocks.ts`) go.
The web keeps its four layouts.

## Where everything goes

Nothing the phone does today is lost. What the three pages do not draw stays
a screen behind them, one press away, with a way back:

| Today                                                      | In « Le mix »                                                        |
| ---------------------------------------------------------- | -------------------------------------------------------------------- |
| Le point: balance and curve                                | Mois, at rest                                                        |
| Le point: to do, arrived?, purchases, setup, new version   | Mois, head of the sheet, when there is something                     |
| Le point: spent, where it went, close, trust, recap, read  | « Le mois en détail », from the sheet                                |
| Journal: list                                              | Mois, the sheet; search, filters and selection on « Chercher »       |
| Journal: calendar, by category                             | screens from the sheet                                               |
| Bank review                                                | « À vérifier », full screen, one card at a time (phase 3)            |
| Placements: accounts, holdings                             | Patrimoine: the savings and investments cards                        |
| Placements: analysis, look-through, operations, PEA, order | screens from the investments card                                    |
| Immobilier: one property                                   | Patrimoine: the property card; its full screen from there            |
| Plan: trajectory                                           | Demain, at rest                                                      |
| Plan: « Vos comptes », progression                         | « Le plan en détail », from the sheet                                |
| Récurrents                                                 | Demain, the sheet; proposals, transfer and pauses on its full screen |
| Profil and the rest                                        | the orb's menu                                                       |
| « Moi · Commun »                                           | beside the page's name; « Commun » has no Placements and no Plan     |

Links from notifications, the widget and the quick actions keep their
addresses.

## Phases

One branch each, merged by the owner. The « Nouveautés » entry is written
with the next APK.

1. **The frame** — colours, the condensed face, the dock, the pager and the
   three pages with their real figures and gestures. _Merged 2026-12-28,
   drawn in the harness, not yet on a device._
2. **The other screens** — everything behind the pages in the same look: no
   borders, one header, the per-design layouts removed. _Merged 2026-12-28,
   the main ones drawn in the harness, not yet on a device._
3. **À vérifier** — the review as a deck of cards.
4. **The entry sheet** — the big keypad, the swipe between kinds, the « + »
   that carries the sheet up with the finger.
5. **A pass on a device** — text sizes, small phones, TalkBack, speed.

**Between 2 and 3, a second look** (`phone-mix-polish`, built 2026-12-28). On
the first draft APK the owner found the redesign laid over the app rather than
gone through: a sheet off centre, chips that turned the page, the menu's rows
gone, amounts cut. Every screen, sheet and control was taken again from the
three pages' own parts, drawn at 360 to 412 wide with large text and long
amounts:

- presses go through `Press` (a `style` function is lost on a phone, which is
  what had broken the menu), and the ways in are tiles;
- « Patrimoine » has its curve, month by month, as far back as is known;
- hidden amounts are blurred again; nothing vibrates;
- every screen is a coloured head and a sheet, every entry an `EntrySheet`;
- no value is cut, no choice scrolls sideways, the keyboard hides nothing.

## Checking

The phone does not run on the development machine. Each phase is typechecked,
linted, tested, and its components drawn in a browser harness
(react-native-web) with simulated touch. A device
with the next APK is the real check, before it is published.
