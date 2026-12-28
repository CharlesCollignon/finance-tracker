import { usePathname, useRouter, type Href } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";

import { settleTo } from "@/theme/pages";

/** The three pages, in their order. */
export const PAGES = ["month", "wealth", "ahead"] as const;

/** Where the pages live; every other tab route is a screen behind one. */
const HOME = "/";

/**
 * The page each screen behind them belongs to, by the first segment of its
 * address: what the dock lights, and where going back leads.
 */
const BEHIND: Record<string, number> = {
  month: 0,
  calendar: 0,
  transactions: 0,
  history: 0,
  investments: 1,
  analysis: 1,
  "look-through": 1,
  property: 1,
  recurring: 2,
  planning: 2,
};

interface PagesValue {
  /** Which page is in view, 0 to 2, and between two of them under a finger. */
  position: SharedValue<number>;
  /** The page settled on. */
  current: number;
  /**
   * Bumped each time a page is asked for by name, the one in view included:
   * whatever is open on it is put away.
   */
  asked: number;
  /** Turn to a page, coming back from a screen behind them if need be. */
  goTo: (index: number) => void;
  /** The finger let go on this page: the pager's own way in. */
  landed: (index: number) => void;
  /** Back from a screen behind the pages, to the page as it was left. */
  leave: () => void;
  /** What the current account holds today, once Mois has read it. */
  onAccount: OnAccount | null;
  setOnAccount: (read: OnAccount) => void;
}

/**
 * The current account today, as Mois shows it: Patrimoine counts the same
 * figure rather than reading one of its own that could differ.
 */
export interface OnAccount {
  /** Whose: the person's, or their space's. */
  ownerId: string;
  /** Null when no balance is known: no bank, and no month closed. */
  amount: number | null;
}

const PagesContext = createContext<PagesValue | null>(null);

/**
 * Which of the three pages is in view, shared by the pager that turns them
 * and the dock whose names follow the finger.
 */
export function PagesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const position = useSharedValue(0);
  const [current, setCurrent] = useState(0);
  const [asked, setAsked] = useState(0);
  const [onAccount, setOnAccount] = useState<OnAccount | null>(null);

  const leave = useCallback(() => router.navigate(HOME as Href), [router]);

  const goTo = useCallback(
    (index: number) => {
      setCurrent(index);
      setAsked((count) => count + 1);
      position.set(settleTo(index, reduce));
      if (pathname !== HOME) {
        router.navigate(HOME as Href);
      }
    },
    [pathname, position, reduce, router],
  );

  // A screen behind a page lights that page, and going back lands on it.
  const behind = BEHIND[pathname.split("/")[1] ?? ""];
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    if (behind !== undefined && behind !== current) {
      setCurrent(behind);
    }
  }
  useEffect(() => {
    if (behind !== undefined) {
      position.set(behind);
    }
  }, [behind, position]);

  const value = useMemo<PagesValue>(
    () => ({
      position,
      current,
      asked,
      goTo,
      landed: setCurrent,
      leave,
      onAccount,
      setOnAccount,
    }),
    [position, current, asked, goTo, leave, onAccount],
  );
  return (
    <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
  );
}

/** Null outside the pages: the screens over them, auth and onboarding. */
export function usePagesOrNull(): PagesValue | null {
  return useContext(PagesContext);
}

export function usePages(): PagesValue {
  const context = useContext(PagesContext);
  if (!context) {
    throw new Error("usePages must be used within PagesProvider");
  }
  return context;
}
