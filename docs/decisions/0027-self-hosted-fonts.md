# 0027. Fonts are self-hosted

- **Date:** 2026-10-09
- **Status:** Accepted

## Context

A production build failed although a preview of the same code had built:
Google Fonts sometimes answers with URLs Turbopack splits (a known flake).

## Decision

Every family is kept in `apps/web/app/fonts/` with its OFL licence, and loaded
with `next/font/local`. Two are left: Instrument Sans (with its condensed cut)
and IBM Plex Mono. The wordmark is Orbit, in
`public/fonts/`.

## Consequences

- When a Vercel build fails on code that already built in a preview,
  suspect the environment first (`docs/operations.md`).

## Don't

- Bring back `next/font/google`.
