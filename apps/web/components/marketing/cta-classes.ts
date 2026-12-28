import { marketingFocus } from "@/components/marketing/marketing-focus";

/**
 * The site's buttons as class strings: a pill, at the header's size and at a
 * page's. Written against the tokens, so the solid one is the ground's own
 * ink on a coloured band and the orange on the dark one. A module of its
 * own, not exports of a client component, so a server component can read it.
 */
export const CTA_BASE =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-semibold " +
  "transition-[transform,background-color,color,opacity] duration-press active:scale-[0.97] " +
  marketingFocus;

export const CTA_SIZES = {
  md: "h-12 px-4 text-base bar:px-5 bar:text-lg",
  lg: "h-15 px-6 text-lg wide:h-17 wide:px-8.5 wide:text-[1.3125rem]",
} as const;

export const CTA_SOLID =
  "bg-primary text-primary-foreground hover:bg-primary-hover";

export const CTA_QUIET =
  "bg-secondary text-secondary-foreground hover:opacity-80";

/** A choice among several: a pill that takes the ink when it is the one. */
export const PILL =
  "inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-5 text-lg font-semibold " +
  "transition-[transform,background-color,color] duration-press active:scale-[0.97] " +
  marketingFocus;
export const PILL_ON = "bg-foreground text-background";
export const PILL_OFF =
  "bg-secondary text-secondary-foreground hover:opacity-80";
