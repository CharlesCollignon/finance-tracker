import { useEffect, useRef } from "react";
import { AppState } from "react-native";

import { useDataVersion, type DataArea } from "@/lib/data-version";

import { updateWidgets } from "./update";

/**
 * What the figures are read from: rows, charges, closes and balances, the
 * bank, and what Patrimoine adds up.
 */
const FIGURE_AREAS: readonly DataArea[] = [
  "transactions",
  "templates",
  "closes",
  "bank",
  "accounts",
  "positions",
  "properties",
];

/**
 * Keeps the home-screen widgets in step with the app (Android; a no-op
 * elsewhere).
 *
 * A widget cannot be seen while the app is in front, so they are drawn on the
 * way to the background: read anew when something under a figure changed
 * since the last time — a spend added, a close, a bank sync — and only drawn
 * again otherwise, which picks up the privacy blur, the language and the
 * currency. Signing out forgets the figures at once.
 */
export function useWidgetSync(userId: string | null, ready: boolean): void {
  const version = useDataVersion(FIGURE_AREAS);
  const stale = useRef(true);

  useEffect(() => {
    stale.current = true;
  }, [version, userId]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "background") {
        return;
      }
      const reread = stale.current;
      stale.current = false;
      updateWidgets({ reread })
        .catch(() => false)
        .then((read) => {
          if (!read) {
            stale.current = true;
          }
        });
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (ready && userId === null) {
      void updateWidgets({ reread: true }).catch(() => undefined);
    }
  }, [ready, userId]);
}
