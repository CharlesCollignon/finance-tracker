/**
 * What is waiting for an answer, for the count on « Mois »: the charges the
 * bank looks to have paid, and the bank rows waiting for a category. Both
 * are answered on that page, so the nav adds them up.
 *
 * Apart from `navigation.ts` because the shell, a server component, hands
 * these on.
 */
export interface NavBadges {
  /** « C'est arrivé ? » questions waiting. */
  arrived: number;
  /** Bank rows waiting for a category. */
  inbox: number;
}

export const NO_BADGES: NavBadges = { arrived: 0, inbox: 0 };

/** How many things wait on « Mois ». */
export function waitingOnMonth(badges: NavBadges): number {
  return badges.arrived + badges.inbox;
}
