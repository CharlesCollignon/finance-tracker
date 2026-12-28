import { ACCOUNT_IDS, type AccountId } from "./allocation";

/**
 * The order Placements lists the accounts in.
 *
 * The owner's call (2026-10-26): the CTO first, then the PEA, then crypto,
 * then the rest as they were — the savings accounts, then the assurance vie
 * and the PER. Anyone can then drag the accounts into their own order, which
 * is kept with their preferences (`user_preferences.account_order`, migration
 * 076) so the phone and the web agree.
 *
 * A saved order is a list of ids and nothing more, so it outlives the
 * accounts in it: one removed since is skipped, and one added since goes
 * where the default order would put it among the others.
 */
const LEADING: readonly AccountId[] = ["cto", "pea", "crypto"];

/** Every account in the order Placements lists them when nothing is saved. */
export const DEFAULT_ACCOUNT_ORDER: readonly AccountId[] = [
  ...LEADING,
  ...ACCOUNT_IDS.filter((id) => !LEADING.includes(id)),
];

/** A saved order, read from the database: the account ids in it, once each. */
export function parseAccountOrder(value: unknown): AccountId[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const order: AccountId[] = [];
  for (const id of value) {
    if (
      typeof id === "string" &&
      (ACCOUNT_IDS as readonly string[]).includes(id) &&
      !order.includes(id as AccountId)
    ) {
      order.push(id as AccountId);
    }
  }
  return order;
}

/**
 * The accounts the user keeps, in their order.
 *
 * Those in `saved` come first, as saved; the rest follow in the default
 * order. With nothing saved, that is the default order alone.
 */
export function orderAccounts<T extends AccountId>(
  kept: readonly T[],
  saved: readonly AccountId[] | null,
): T[] {
  const rank = (id: AccountId) => {
    const at = saved?.indexOf(id) ?? -1;
    return at >= 0
      ? at
      : (saved?.length ?? 0) + DEFAULT_ACCOUNT_ORDER.indexOf(id);
  };
  return [...new Set(kept)].sort((left, right) => rank(left) - rank(right));
}

/** The order with the account at `from` moved to `to`. */
export function moveAccount<T>(
  order: readonly T[],
  from: number,
  to: number,
): T[] {
  if (from === to || from < 0 || from >= order.length) {
    return [...order];
  }
  const next = [...order];
  const [moved] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, moved!);
  return next;
}

/**
 * Where a tile of a grid lands once dragged by `dx`, `dy` from its place.
 *
 * The tiles are all the size of `cell`, `gap` apart, filled in row by row.
 * One goes where its middle is let go, so a short drag puts nothing anywhere,
 * and past the last of them it is the last.
 */
export function cellAfterDrag(
  from: number,
  drag: { dx: number; dy: number },
  grid: {
    count: number;
    columns: number;
    cell: { width: number; height: number };
    gap: number;
  },
): number {
  const { count, columns, cell, gap } = grid;
  const column =
    (from % columns) + Math.round(drag.dx / Math.max(1, cell.width + gap));
  const row =
    Math.floor(from / columns) +
    Math.round(drag.dy / Math.max(1, cell.height + gap));
  const within = Math.max(0, Math.min(columns - 1, column));
  return Math.min(count - 1, Math.max(0, row) * columns + within);
}
