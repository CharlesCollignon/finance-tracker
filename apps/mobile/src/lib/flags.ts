import { flagsFromRows, NO_FLAGS, type FlagSet } from "@finance/core/flags";

import { supabase } from "@/lib/supabase";

/**
 * The flags on for this account, as the database decides them — the same
 * `evaluated_feature_flags()` the web asks (migration 039). Anything short of
 * an answer is every flag off: signed out, the migration not run, a fault.
 * A flag's off side is the app as it was.
 */
export async function getFlags(): Promise<FlagSet> {
  const { data, error } = await supabase.rpc("evaluated_feature_flags");
  return error ? NO_FLAGS : flagsFromRows(data);
}
