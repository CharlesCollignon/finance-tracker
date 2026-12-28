# 0031. The web app mirrors the phone, and has one look

- **Date:** 2026-12-28
- **Status:** Accepted
- **Supersedes:** [0016](0016-four-designs-own-layouts.md)
- **See also:** [0029](0029-phone-le-mix.md), [0030](0030-phone-one-look.md);
  [0032](0032-the-site-in-le-mix.md), which later gave the site the same look

## Context

The phone had become « Le mix »: three pages, one figure each, no edges. The
web still had five tabs, a notch, glass over a violet light, and four designs
with their own layouts. The owner asked for a drawing of the web that mirrors
the phone, then approved it: « le design est parfait, essaye de garder un peu
plus de détails sur la version desktop tout de même », and asked for the other
designs to be removed.

The drawing (private to the owner):
https://claude.ai/artifact/3cKNqiRDNADqEYgtJJE9X3.

## Decision

- The web app is three pages, **Mois, Patrimoine, Demain**, on the phone's
  grounds (`PHONE_PALETTE`), with the same screens behind each as on the
  phone.
- A desktop shows **more detail than the phone**, not the same screen
  stretched: the ledger beside the balance, the month in detail under it, the
  day beside the calendar, lists in two columns. Nothing the web already said
  was removed to look lighter.
- One look. « Apparence », Papier, Bento, Console and Nuit are gone from the
  code.
- The **public site keeps its look for now**. It is a later, separate piece of
  work.

## Consequences

- `/bearing` keeps its address and is the page « Mois »; `/wealth` and
  `/ahead` are new. Every other address is unchanged.
- A page's colours are a `ground-*` class that restates every token.
  `.marketing-shell` restates the site's old ones.
- Amounts are the text's colour, green when money comes in, instead of a
  colour per kind of money.
- `user_preferences.design` (migration 088) has no reader left. The column
  stays; dropping it is not worth a migration by hand.

## Don't

- Bring back a choice of designs or a light theme, unless the owner asks.
- Drop detail from the desktop to match the phone.
