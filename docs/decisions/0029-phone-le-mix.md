# 0029. The phone is three pages, one layout, four sets of colours

- **Date:** 2026-12-28
- **Status:** Accepted; its four sets of colours superseded by
  [0030](0030-phone-one-look.md)
- **See also:** `docs/plans/PHONE_MIX_PLAN.md`, [0012](0012-arrivals-fade.md),
  [0016](0016-four-designs-own-layouts.md), [0017](0017-property-own-tab.md)

## Context

The phone had six tabs, four header icons, a floating « + », bordered cards,
and a layout of its own for each of the four designs. The owner found it
heavy and asked for something lighter: fewer buttons, merged pages, no
borders, bigger targets, gestures. Three directions were drawn, then a mix of
them, which the owner chose: « on part sur Le mix, ok pour Immobilier et les
couleurs ».

## Decision

- **Three pages** on the phone, Mois, Patrimoine and Demain, turned with the
  finger, over one dock with the three names and a « + ».
- **Immobilier is a card of Patrimoine** on the phone, beside savings and
  investments. It loses its tab. On the web it keeps it.
- **One layout for the four designs** on the phone: Nuit, Papier, Bento and
  Console only change the colours there. The web keeps a layout per design.
- **No borders** on the phone.
- The logo still never changes.

## Consequences

- Replaces the phone's half of [0016](0016-four-designs-own-layouts.md) and
  of [0017](0017-property-own-tab.md).
- Patrimoine shows net worth as its page's figure. Milestones still leave
  property out.
- The phone's colours are no longer held to the web's CSS for « Nuit »: its
  dark ground is warm (`packages/core/src/phone-palettes.ts`).
- Motion that follows a finger, and what settles when it lets go, is not an
  arrival: [0012](0012-arrivals-fade.md) stands.

## Don't

- Give a gesture without a press that does the same.
- Add a fourth page or a tab. Something new goes in one of the three.
