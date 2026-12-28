/**
 * The two grounds a piece of the app can stand on over the page's own. They
 * replaced a set of glass weights: nothing is translucent, blurred or
 * outlined any more, so a surface is one flat step of colour (DESIGN.md,
 * « The No Edge Rule »).
 *
 * Strings rather than components: they compose with `cn` at the call site.
 */

/** What holds figures: a step off the page. */
export const CARD_GROUND = "bg-card text-card-foreground";

/** Menus, popovers and tooltips: a step above the cards, always solid,
 * and always in the dark whatever ground they open over. */
export const PANEL_GROUND = "ground-sheet bg-popover text-popover-foreground";
