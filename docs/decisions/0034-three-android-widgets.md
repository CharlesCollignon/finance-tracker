# 0034. Three Android widgets, each a piece of a page

- **Date:** 2026-12-29
- **Status:** Accepted
- **See also:** [0002](0002-shared-core-and-parity.md),
  [0030](0030-phone-one-look.md), `docs/how-pluclair-works.md`

## Context

The owner put the Android widget on a home screen and got « une case
transparente et vide »: the React Compiler had put a hook in it, and the
widget library, which works outside React, threw on it. It was also the only
one, in the look the app had before « Le mix ». They asked for two or three,
« propres et clairs, avec le même design que l'app », saw them drawn first,
and chose all three.

## Decision

- **Il vous reste** (two squares by two): the figure, until when, what it is a
  day, and the « + ».
- **Mois** (four by two): what is on the account, where the month ends, the
  curve, and the « + ».
- **Patrimoine** (four by two): the whole, and a tile for each part there is.
- Each opens its page. The figures are the pages' own, worked out by the same
  code.
- A widget is never empty: it is drawn from what the phone keeps before
  anything is read, and says what to do when it has no figure of the day.
- With the amounts hidden it shows a blurred stand-in, the same for everyone.

## Consequences

- « Il vous reste » keeps the name `Figure` in `app.json`, so a widget already
  on a home screen starts to draw after the update.
- Android draws them, and iOS has none: a widget there is native code of its
  own, for an app with no store release.
- They arrive with an APK only.
- A home screen may give a widget less room than it says. The image is scaled
  to what there is on the widget's own ground, and drawn at the exact size
  after the first tap. That takes a patch of the library (`patches/`), to be
  carried over, or dropped, when it is upgraded.

## Don't

- Show yesterday's figure, or an amount under the blur.
- Give a widget a look or a figure the app does not have.
