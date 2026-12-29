import type { Key } from "./i18n/t";
import type { WalletId } from "./types/database";

export type { WalletId as InvestmentWalletId };

/**
 * Untranslated on purpose. "PEA", "CTO", "AV" and "PER" are the French names
 * of French tax wrappers and have no English equivalent to translate to, and
 * "Crypto" is the same word in both languages.
 *
 * "AV" rather than "Assurance-vie" because these labels sit in a tab strip
 * and a wallet picker where the longest one sets the column width, and the
 * abbreviation is what a French saver's own statements use.
 */
export const INVESTMENT_WALLET_LABELS: Record<WalletId, string> = {
  pea: "PEA",
  cto: "CTO",
  av: "AV",
  per: "PER",
  crypto: "Crypto",
};

/**
 * Each wallet spelled out, for the line under a picker that shows only the
 * short labels above: an acronym is fine in a chip once the reader has been
 * told, once, what it stands for.
 */
export const INVESTMENT_WALLET_NAME_KEYS: Record<WalletId, Key> = {
  pea: "wallets.namePea",
  cto: "wallets.nameCto",
  av: "wallets.nameAv",
  per: "wallets.namePer",
  crypto: "wallets.nameCrypto",
};

/**
 * Every wallet, in the order they are shown.
 *
 * This array is the closed set, and the totals below are keyed off it rather
 * than spelling the wallets out a second time. Two wrappers were added in
 * `030` and the hand-written `{ pea, cto, crypto }` object literals that used
 * to stand here were the whole cost of that change — a sixth wallet should
 * cost one line, not a sweep through the file.
 */
export const INVESTMENT_WALLET_IDS: WalletId[] = [
  "pea",
  "cto",
  "av",
  "per",
  "crypto",
];

/**
 * The wallets a user keeps on Placements, in the usual order: those with a
 * position, and those they added (`wallet_plans.shown`). A wallet with
 * positions cannot be hidden without removing them, so it is always kept.
 */
export function keptWallets(input: {
  withPositions: Iterable<WalletId>;
  shown: Iterable<WalletId>;
}): WalletId[] {
  const kept = new Set<WalletId>([...input.withPositions, ...input.shown]);
  return INVESTMENT_WALLET_IDS.filter((wallet) => kept.has(wallet));
}

/**
 * Match a category name to a wallet, or null when nothing matches
 * (e.g. "Broker transfer", which is a cash move, not a wallet buy).
 *
 * `av` and `per` are deliberately absent, and must stay absent. This matches
 * on substrings, and those two abbreviations are too short to be safe in
 * French: "AV" is inside AVENUE, AVANCE and ÉPARGNE AVENIR, and "PER" is
 * inside SUPERMARCHÉ, PERMANENT and PERSONNEL. A rule for either would
 * silently re-file ordinary spending as an investment, which is the worst
 * kind of wrong answer — it looks like data, not like a bug.
 *
 * So a position in one of those two wrappers is assigned explicitly, never
 * guessed from a category name. Returning null here is the honest answer and
 * every caller already has a fallback for it.
 */
export function matchWalletId(categoryName: string): WalletId | null {
  const upper = categoryName.toUpperCase();

  if (upper.includes("PEA")) {
    return "pea";
  }

  if (upper.includes("CTO")) {
    return "cto";
  }

  if (
    upper.includes("BTC") ||
    upper.includes("BITSTACK") ||
    upper.includes("CRYPTO")
  ) {
    return "crypto";
  }

  return null;
}

export function resolveWalletId(
  categoryName: string,
  fallback: WalletId = "crypto",
): WalletId {
  return matchWalletId(categoryName) ?? fallback;
}
