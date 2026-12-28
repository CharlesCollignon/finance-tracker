import { useState } from "react";
import { getCurrentMonth } from "@finance/core/constants";
import { monthLong } from "@finance/core/i18n/calendar-names";

import { CategoryGrid } from "@/components/category/CategoryGrid";
import { CategoryPanel } from "@/components/category/CategoryPanel";
import { FindingBand, SpendBars } from "@/components/category/FindingBand";
import { JournalScreen } from "@/components/journal/JournalScreen";
import { usePlanMoney } from "@/components/plan/format";
import { ScreenError } from "@/components/ScreenError";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenBody } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getCategoryScreen } from "@/lib/category-screen";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";

/**
 * The Journal's by-category view: where the month went, what moved, and every
 * category's run at once, each opened in a sheet — the web's /history, from
 * the same shared assembly.
 *
 * No month above it, unlike the list and the calendar: it reads the last
 * three years and draws the last twelve months, whatever month is shown
 * elsewhere. Holds one piece of layout state — which category is open.
 */
export default function HistoryScreen() {
  const t = useT();
  const locale = useLocale();
  // The category reads and the re-rank stay a person's (their tallies,
  // their rows): under « Commun » they are not offered.
  const { ownerId, joint } = useOwner();
  const { whole } = usePlanMoney();
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, refreshing, onRefreshAll, onRefresh, error } =
    useRefreshable(
      async () => (ownerId ? await getCategoryScreen(ownerId, locale) : null),
      [ownerId, locale],
      { reads: ["transactions", "categories", "reads"] },
    );

  const screen = data?.screen ?? null;
  const open = screen?.cards.find((card) => card.history.categoryId === openId);
  const now = getCurrentMonth();

  return (
    <JournalScreen
      figure={{
        value: screen ? screen.breakdownTotal : null,
        format: whole,
        line: t("mix.spentIn", { month: monthLong(now.month, locale) }),
      }}
    >
      <ScreenBody gap={40} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : !data || !screen ? (
          <ScreenSkeleton rows={6} />
        ) : screen.cards.length === 0 ? (
          <EmptyState
            title={t("categoryScreen.empty")}
            description={t("categoryScreen.emptyBody")}
          />
        ) : (
          <>
            <SpendBars rows={screen.breakdown} onOpen={setOpenId} />
            <FindingBand
              findings={screen.findings}
              remarks={screen.remarks}
              rerankState={screen.rerankState}
              rerankWritable={!joint && data.rerankWritable}
              rerankWritesLeft={data.rerankWritesLeft}
              onOpen={setOpenId}
            />
            <CategoryGrid cards={screen.cards} onOpen={setOpenId} />
          </>
        )}
      </ScreenBody>

      {data && screen && open ? (
        <CategoryPanel
          key={open.history.categoryId}
          card={open}
          behind={screen.behind[open.history.categoryId] ?? []}
          behindMonthKey={screen.behindMonth[open.history.categoryId] ?? ""}
          behindMonthLabel={
            screen.behindMonthLabel[open.history.categoryId] ?? ""
          }
          onClose={() => setOpenId(null)}
          read={screen.reads[open.history.categoryId] ?? null}
          readFacts={screen.readFacts[open.history.categoryId] ?? null}
          readLocale={screen.readLocale[open.history.categoryId] ?? locale}
          readThin={screen.readThin[open.history.categoryId] ?? true}
          readWritesLeft={data.readWritesLeft}
          readWritable={!joint && data.readWritable}
          readAccount={data.writer.account}
          // Pluclair's model or the user's own; which model wrote a stored
          // read is on the read itself.
          readWriterBrand={data.writer.name}
          readModel={screen.readModels[open.history.categoryId] ?? null}
        />
      ) : null}
    </JournalScreen>
  );
}
