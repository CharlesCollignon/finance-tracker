/**
 * When the phone's biometric lock asks again.
 *
 * It used to ask on every return, a glance at another app included, which
 * made copying a figure into a message cost two unlocks. Someone who left a
 * moment ago is still the one holding the phone.
 */

/** How long the app may be left before it asks again. */
export const LOCK_GRACE_MINUTES = 5;

/**
 * Whether coming back after leaving at `leftAt` (epoch ms) asks to unlock.
 * A clock set back in between counts as a long absence.
 */
export function lockAsksAgain(leftAt: number, now: number): boolean {
  const away = now - leftAt;
  return away < 0 || away >= LOCK_GRACE_MINUTES * 60_000;
}
