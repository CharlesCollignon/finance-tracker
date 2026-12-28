# 0032. The site wears « Le mix » too, and keeps its own motion

- **Date:** 2026-12-28
- **Status:** Accepted
- **See also:** [0029](0029-phone-le-mix.md), [0031](0031-web-mirrors-the-phone.md),
  [0012](0012-arrivals-fade.md), `apps/web/DESIGN.md` « The Public Site »

## Context

Both apps had become « Le mix ». The public site still had the look of
November 2026: a cool near-black, glass panels, a serif for figures, and
drawings of an app that no longer looked like that. The owner asked for a
drawing of the site in the new look first, then approved it: « oui, construis
ce design sur le site public ». Two wishes came with it: « garder quelques
animations du site actuel et des transitions entre sections », and copy that
sounds less robotic, « l'humaniser un peu plus ».

The drawing (private to the owner):
https://claude.ai/artifact/6LpUXgvJv782avQtvFDnUA.

## Decision

- The whole site (home, feature pages, download, Nouveautés, blog, Entraide,
  legal, À propos) is a run of coloured **bands** on the app's own grounds,
  each saying one thing in one figure or one phrase.
- A band is laid over the one before by its rounded top while the one before
  hangs back and darkens. That is the transition between sections, and it is
  the app's own gesture, a sheet over its page.
- The site **keeps a motion of its own**, where the app only fades: things
  rise out of an edge, one section is held while the page scrolls through it,
  figures count, the orb rises at the end.
- The app is shown by letting a visitor **play with a piece of it**, on one
  made-up person's month, not by pictures of its screens.
- The copy was rewritten in both languages, in the words one would use with a
  friend. The legal texts were not touched.

## Consequences

- `.marketing-shell` no longer restates any token. The site has no colour, grey
  or typeface of its own, so a change to a ground changes it too.
- The screens drawn in code (`mocks/`), the glass classes, Fraunces and the
  photos of the guides are gone from the repository.
- `landing-sample.ts` and `plan-sample.ts` are the only figures on the site,
  and a test checks that they add up.

## Don't

- Bring back glass, a dark site, or a colour that is not a ground's.
- Put a picture of a screen where a piece of the app could be played with.
- Bring the site's motion into the app.
