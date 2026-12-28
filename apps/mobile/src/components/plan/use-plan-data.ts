import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import {
  TRAJECTORY_DEFAULT_SETTINGS,
  type PlanEdits,
  type TrajectorySettings,
} from "@finance/core/history/plan-settings";

import { useFlag } from "@/hooks/useFlag";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  gatherPlanBase,
  gatherPlanWealth,
  loadPlanEdits,
  loadTrajectorySettings,
  savePlanEdits,
  saveTrajectorySettings,
} from "@/lib/plan-future-data";
import { getJointPropertiesFor, getProperties } from "@/lib/properties";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale } from "@/providers/LocaleProvider";

/**
 * What the Plan is worked out from — the ledger's part, the investments at
 * market value, the homes — and how the reader left it: the horizon and
 * their own figures in « Vos comptes ».
 *
 * Read by the Plan's screen and by the page « Demain », which so show the
 * same figure. What one of them changes is stored, and the other reads it
 * again when it comes back into view.
 */
export function usePlanData() {
  const locale = useLocale();
  const { user } = useAuth();
  const focused = useIsFocused();

  const base = useRefreshable(
    async () => (user ? await gatherPlanBase(user.id, locale) : null),
    [user?.id, locale],
  );
  // Apart, because it asks the market for prices.
  const wealth = useRefreshable(
    async () => (user ? await gatherPlanWealth(user.id, locale) : null),
    [user?.id, locale],
  );
  // A failed price fetch leaves the screen on the savings it can see.
  const wealthSettled = !wealth.loading || wealth.data !== null;
  const tracksProperty = useFlag("property.track");
  const owned = useRefreshable(
    async () =>
      user && tracksProperty
        ? [
            ...(await getProperties(user.id)).properties,
            // The homes owned through the shared space, as this person's
            // part of each (6c).
            ...(await getJointPropertiesFor(user.id).catch(() => [])),
          ]
        : null,
    [user?.id, tracksProperty],
    { reads: ["properties"] },
  );
  const properties =
    owned.data && owned.data.length > 0 ? owned.data : null;

  const [settings, setSettings] = useState<TrajectorySettings>(
    TRAJECTORY_DEFAULT_SETTINGS,
  );
  const [edits, setEdits] = useState<PlanEdits>({});
  const [settingsUser, setSettingsUser] = useState<string | null>(null);
  useEffect(() => {
    if (!user || !focused) {
      return;
    }
    let cancelled = false;
    void Promise.all([
      loadTrajectorySettings(user.id),
      loadPlanEdits(user.id),
    ]).then(([stored, storedEdits]) => {
      if (!cancelled) {
        // The same settings keep their identity: the replay is remembered
        // by it, and takes a second or two on a phone.
        setSettings((now) => (same(now, stored) ? now : stored));
        setEdits((now) => (same(now, storedEdits) ? now : storedEdits));
        setSettingsUser(user.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user, focused]);

  function changeSettings(next: TrajectorySettings) {
    setSettings(next);
    if (user) {
      void saveTrajectorySettings(user.id, next);
    }
  }

  function changeEdits(next: PlanEdits) {
    setEdits(next);
    if (user) {
      void savePlanEdits(user.id, next);
    }
  }

  return {
    base,
    wealth,
    owned,
    properties,
    settings,
    changeSettings,
    edits,
    changeEdits,
    ready:
      base.data !== null &&
      wealthSettled &&
      user !== null &&
      settingsUser === user.id,
  };
}

function same(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}
