import { useEffect, useState } from "react";

import { isFlagOn, type FlagKey, type FlagSet } from "@finance/core/flags";

import { useAppForeground } from "@/hooks/useAppForeground";
import { getFlags } from "@/lib/flags";
import { useAuth } from "@/providers/AuthProvider";

/**
 * Whether one flag is on. Asked when the account changes and again each time
 * the app comes back to the foreground, which is when a flag switched on the
 * server can reach a phone that was already open.
 */
export function useFlag(key: FlagKey): boolean {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [answer, setAnswer] = useState<{
    userId: string;
    flags: FlagSet;
  } | null>(null);
  const [asked, setAsked] = useState(0);
  useAppForeground(() => setAsked((count) => count + 1));

  useEffect(() => {
    if (!userId) {
      return;
    }
    let live = true;
    void getFlags().then((flags) => {
      if (live) {
        setAnswer({ userId, flags });
      }
    });
    return () => {
      live = false;
    };
  }, [userId, asked]);

  return answer !== null && answer.userId === userId && isFlagOn(answer.flags, key);
}
