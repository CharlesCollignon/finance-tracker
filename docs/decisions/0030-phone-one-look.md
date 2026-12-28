# 0030. The phone has one look

- **Date:** 2026-12-28
- **Status:** Accepted
- **See also:** [0029](0029-phone-le-mix.md),
  [0016](0016-four-designs-own-layouts.md)

## Context

« Le mix » gave the phone one layout, over which Nuit, Papier, Bento and
Console only changed the colours. Having seen it, the owner asked to clean the
code by « supprimant les autres designs choisissables et ne garder que
celui-là ».

## Decision

- The phone has one look: « Le mix » in the orb's orange on a warm
  near-black, which was its « Nuit ».
- « Apparence » leaves the phone's profile, with the code and the colours
  behind it.
- The web keeps its four designs and its own choice.

## Consequences

- The phone no longer reads or writes `user_preferences.design`. The column
  stays: the web uses it. Someone who had picked another design sees the one
  look after the next APK.
- One palette, stated in `theme/tokens.ts` and `global.css`, held together by
  `design-parity.test.ts`; the pages' grounds are `PHONE_PALETTE`
  (`@finance/core/phone-palettes`).

## Don't

- Bring a choice of colours back to the phone, or a light version of it,
  unless the owner asks.
