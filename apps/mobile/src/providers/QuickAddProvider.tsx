import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useGlobalSearchParams, useRouter } from "expo-router";

import { QuickAddSheet, type AddKind } from "@/components/QuickAddSheet";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getQuickEntryContext, type QuickEntryContext } from "@/lib/queries";
import { useOwner } from "@/providers/OwnerProvider";
import type { CategoryType } from "@finance/core/types/database";

const EMPTY: QuickEntryContext = {
  categories: [],
  recentCategoryIds: [],
  merchants: [],
};

interface OpenOptions {
  /** A date to start on — the calendar opens the sheet on the day in view. */
  date?: string;
  /** Which kind to start on. A transaction unless the caller says otherwise. */
  kind?: AddKind;
  /**
   * For a charge, the kind of money its category picker opens on — a kind's
   * « + » on Récurrents opens on that kind's.
   */
  categoryType?: CategoryType;
}

interface QuickAddValue {
  /** Opens the sheet; the reader can still switch kind inside it. */
  open: (options?: OpenOptions) => void;
  isOpen: boolean;
}

const QuickAddContext = createContext<QuickAddValue | null>(null);

/**
 * Adding a transaction or a charge from anywhere in the tab stack.
 *
 * Sits above the pages rather than inside one: the dock's « + » is on every
 * one of them, and logging a coffee does not start with choosing a page.
 * Every Add in the app opens this one sheet, so there is a single way in
 * whichever button was pressed.
 */
export function QuickAddProvider({ children }: { children: ReactNode }) {
  const { ownerId } = useOwner();
  const [isOpen, setIsOpen] = useState(false);
  const [date, setDate] = useState<string | undefined>(undefined);
  const [kind, setKind] = useState<AddKind>("transaction");
  const [categoryType, setCategoryType] = useState<CategoryType | undefined>(
    undefined,
  );
  // Bumped on every open so the sheet's fields remount with clean state.
  const [openToken, setOpenToken] = useState(0);

  // The categories to pick from, and the recent rows the suggestions are
  // learned from: a category created in Profile is in the picker the next
  // time the sheet opens.
  const { data } = useRefreshable(
    async () => {
      if (!ownerId) {
        return EMPTY;
      }
      return getQuickEntryContext(ownerId);
    },
    [ownerId],
    { reads: ["categories", "transactions"] },
  );

  const open = useCallback((options?: OpenOptions) => {
    setDate(options?.date);
    setKind(options?.kind ?? "transaction");
    setCategoryType(options?.categoryType);
    setOpenToken((token) => token + 1);
    setIsOpen(true);
  }, []);

  // `?add=1`, which `pluclair://add` lands on (`app/add.tsx`): the
  // home-screen quick action « Ajouter une dépense ». The sheet is open while
  // the address says so, on a plain transaction, and closing it takes the
  // parameter off so a later visit does not open it again.
  const router = useRouter();
  const { add } = useGlobalSearchParams<{ add?: string }>();
  const linked = add === "1" && Boolean(ownerId) && !isOpen;
  const close = useCallback(() => {
    setIsOpen(false);
    if (add === "1") {
      router.setParams({ add: undefined });
    }
  }, [add, router]);

  const value = useMemo<QuickAddValue>(
    () => ({ open, isOpen }),
    [open, isOpen],
  );
  const context = data ?? EMPTY;

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <QuickAddSheet
        open={isOpen || linked}
        onClose={close}
        categories={context.categories}
        recentCategoryIds={context.recentCategoryIds}
        merchants={context.merchants}
        defaultDate={linked ? undefined : date}
        kind={linked ? "transaction" : kind}
        categoryType={linked ? undefined : categoryType}
        openToken={openToken}
      />
    </QuickAddContext.Provider>
  );
}

/** Null outside the tab stack (auth, onboarding), so callers can no-op. */
export function useQuickAdd(): QuickAddValue | null {
  return useContext(QuickAddContext);
}
