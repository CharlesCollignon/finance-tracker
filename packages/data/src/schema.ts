/**
 * Whether an error means "this feature's tables are not here yet".
 *
 * PostgREST's missing table, Postgres' missing table, and a missing column.
 * A database that has not run an optional feature's migration answers with
 * one of these, and a screen people use every day must not fall over because
 * an enhancement's migration has not been run: the caller treats it as "no
 * such feature" and every other error still throws.
 *
 * Twenty copies of this lived across the two apps before it moved here.
 */
export function isMissingSchema(error: { code?: string } | null): boolean {
  return (
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    error?.code === "42703"
  );
}

/**
 * Whether a write named a column whose migration has not run: Postgres' own
 * answer, or PostgREST's, which knows its columns before it asks.
 */
export function isMissingColumn(error: { code?: string } | null): boolean {
  return error?.code === "42703" || error?.code === "PGRST204";
}

/**
 * `isMissingSchema`, or a database function that is not there yet — the
 * migration-not-run case for an RPC, which Postgres reports as "no such
 * function" (42883) and PostgREST as a function missing from its schema
 * cache (PGRST202), rather than as a missing table.
 */
export function isMissingSchemaOrFunction(
  error: { code?: string } | null,
): boolean {
  return (
    isMissingSchema(error) ||
    error?.code === "42883" ||
    error?.code === "PGRST202"
  );
}
