# 0033. What a DCA bought stays when the DCA goes

- **Date:** 2026-12-29
- **Status:** Accepted
- **See also:** [0004](0004-automate-what-was-instructed.md),
  [0026](0026-soft-delete-with-undo.md), migrations `083`, `090`

## Context

A DCA opens the position it feeds. Deleting it on Récurrents deleted the
position too, with its « Total versé », its shares and its ISIN, for good and
without a word. The owner lost a line that way: « ça enlève aussi la ligne
dans les Comptes des investissements ce qui est dommage ».

Leaving the position in place was not enough. Part of what it shows is worked
out from its DCA: the purchases since its figures were typed, a share count
nobody typed. Without it, a position could fall to 0 €.

## Decision

**The recurring entry says what will be bought; the position says what is
held.** Ending one never touches the other.

- A DCA deleted leaves its position with the figures it showed that day. From
  then on it is a position like one added by hand.
- A position that never held anything goes with its DCA.
- A DCA set up on a fund that a free position of the same wallet holds takes
  that position over instead of opening a second one. Between two that would
  do, nothing is guessed.
- A DCA that goes to another fund leaves the old fund's position and opens
  another. It used to rename it, with the old shares at the new fund's price.
  With « Ce mois-ci aussi », this month's purchases go to the new one.
- Past purchases remember their position (`investment_position_id`, migration
  `090`), so the wealth's past curve does not move.
- The confirmation says it. No question is asked: there is one right answer.

## Consequences

- The only way to remove a position is on Placements.
- Someone who corrects a fund picked by mistake, after purchases were
  recorded, has the old position to remove by hand. With no purchase yet, it
  makes room by itself.
- Before `090` runs, a DCA deleted keeps its position's figures but the past
  curve can no longer tell its purchases apart, and a DCA that changes fund
  renames its position as before.
- A phone with an APK older than this still deletes the position itself.
- Moving a DCA to another wallet's category still takes its position along.

## Don't

- Delete a position as a side effect of anything on Récurrents.
