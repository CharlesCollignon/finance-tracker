import { useState } from "react";
import { View } from "react-native";

import {
  findingIsGoodNews,
  type CategoryFinding,
} from "@finance/core/category-findings";
import { capitalised } from "@finance/core/constants";
import type { CategoryBreakdown } from "@finance/core/types/database";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { rerankFindings } from "@/lib/category-screen";
import { cn } from "@/lib/cn";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useToast } from "@/providers/ToastProvider";
import { figureStyle } from "@/theme/pages";

/** The most rows worth reading before a list becomes a page. */
const MAX_FINDINGS_SHOWN = 5;

/**
 * What moved, in the order worth reading it in — the web's `FindingBand`.
 *
 * That order is the app's own — weight a month, heaviest first — and it
 * leads until somebody asks for another. There is no automatic call: a
 * quiet button asks, and whether a stored order still describes the figures
 * under it was decided before this was handed the answer.
 */
export function FindingBand({
  findings,
  remarks,
  rerankState,
  rerankWritable,
  rerankWritesLeft,
  onOpen,
}: {
  /** Already in the order to read them in — the app's, or a model's. */
  findings: CategoryFinding[];
  remarks: Record<string, string>;
  rerankState: "none" | "applied" | "stale";
  rerankWritable: boolean;
  rerankWritesLeft: number;
  onOpen: (categoryId: string) => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [left, setLeft] = useState(rerankWritesLeft);
  const shown = findings.slice(0, MAX_FINDINGS_SHOWN);

  // A note about an order is only true of an order somebody can see.
  const note =
    shown.length === 0
      ? null
      : rerankState === "applied"
        ? t("categoryFindings.reranked")
        : rerankState === "stale"
          ? t("categoryFindings.rerankStale")
          : null;

  async function rerank() {
    if (pending) {
      return;
    }
    setPending(true);
    const outcome = await rerankFindings();
    setPending(false);
    if (outcome.writesLeft !== null) {
      setLeft(outcome.writesLeft);
    }
    if (outcome.message) {
      toast(outcome.message, outcome.written ? "success" : "error");
    }
  }

  return (
    <Section title={t("categoryFindings.bandTitle")} gap={8}>
      {shown.length === 0 ? (
        <Text variant="muted" className="text-base">
          {t("categoryFindings.bandEmpty")}
        </Text>
      ) : (
        <View>
          {shown.map((finding) => (
            <FindingRow
              key={finding.id}
              finding={finding}
              remark={remarks[finding.id]}
              onOpen={onOpen}
            />
          ))}
        </View>
      )}
      {note ? (
        <Text variant="muted" className="text-xs">
          {note}
        </Text>
      ) : null}
      {rerankWritable ? (
        <Button
          label={
            pending
              ? t("categoryRead.writing")
              : left <= 0
                ? t("categoryRead.noReadsLeft")
                : t("categoryFindings.rerank")
          }
          variant="secondary"
          size="sm"
          className="self-start"
          disabled={pending || left <= 0}
          onPress={() => void rerank()}
        />
      ) : null}
    </Section>
  );
}

/**
 * One finding: the category, what it did, and what that is worth. The
 * sentence holds no amount — a figure in prose could not be masked or
 * follow the currency — so the weight sits beside it on its own.
 */
function FindingRow({
  finding,
  remark,
  onOpen,
}: {
  finding: CategoryFinding;
  /** A model's clause on why this one leads, when one survived. */
  remark?: string;
  onOpen: (categoryId: string) => void;
}) {
  const t = useT();
  const formatMoney = useFormatCurrency();
  // Only these two weigh a sustained monthly figure; the others weigh one
  // month's distance from normal, worth its size once.
  const perMonth = finding.kind === "drift" || finding.kind === "gone-quiet";

  return (
    <Press
      feel="row"
      accessibilityRole="button"
      onPress={() => onOpen(finding.categoryId)}
      className="min-h-[68px] flex-row items-center gap-4 py-2.5"
    >
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="font-medium">{finding.categoryName}</Text>
        <Text variant="muted">
          {capitalised(t(finding.messageKey, finding.params))}
        </Text>
        {remark ? <Text variant="muted">{remark}</Text> : null}
      </View>
      <View className="items-end gap-0.5">
        <PrivateAmount
          className={cn(
            "font-semibold",
            // Never off `direction` alone: a salary that stopped points down,
            // and down is not good news on money coming in.
            findingIsGoodNews(finding) ? "text-success" : "text-foreground",
          )}
        >
          {formatMoney(finding.severity)}
        </PrivateAmount>
        {perMonth ? (
          <Text variant="muted" className="text-xs">
            {t("mix.perMonth")}
          </Text>
        ) : null}
      </View>
    </Press>
  );
}

/** How many categories get a bar of their own before the rest are pooled. */
const BARS = 7;

/**
 * Where the month went: one bar a category, filled against the largest, the
 * name and the amount on it. The length is the comparison, so no colour has
 * to be matched to a legend. Past the first few the rest are pooled.
 */
export function SpendBars({
  rows,
  others,
  onOpen,
}: {
  rows: readonly Pick<CategoryBreakdown, "categoryId" | "name" | "total">[];
  /** What the rows leave out, when they come already cut short. */
  others?: { name: string; total: number };
  onOpen?: (categoryId: string) => void;
}) {
  const t = useT();
  const sorted = [...rows].sort((a, b) => b.total - a.total);
  const rest = sorted.slice(BARS);
  const restTotal =
    rest.reduce((sum, row) => sum + row.total, 0) + (others?.total ?? 0);
  const largest = Math.max(sorted[0]?.total ?? 0, restTotal);

  if (largest <= 0) {
    return null;
  }
  return (
    <View style={{ gap: 8 }}>
      {sorted.slice(0, BARS).map((row) => (
        <SpendBar
          key={row.categoryId}
          name={row.name}
          amount={row.total}
          share={row.total / largest}
          onPress={onOpen ? () => onOpen(row.categoryId) : undefined}
        />
      ))}
      {restTotal > 0 ? (
        <SpendBar
          name={others?.name ?? t("spendStrip.more", { count: rest.length })}
          amount={restTotal}
          share={restTotal / largest}
        />
      ) : null}
    </View>
  );
}

function SpendBar({
  name,
  amount,
  share,
  onPress,
}: {
  name: string;
  amount: number;
  share: number;
  onPress?: () => void;
}) {
  const formatMoney = useFormatCurrency();
  const { hidden } = usePrivacy();
  return (
    <Press
      accessibilityRole={onPress ? "button" : "text"}
      disabled={!onPress}
      onPress={onPress}
      className="min-h-[60px] flex-row flex-wrap items-center gap-x-4 overflow-hidden rounded-card bg-well px-5 py-3"
    >
      {/* Hidden, the lengths go too: they are the amounts drawn. */}
      {hidden ? null : (
        <View
          className="bg-primary/30"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${share * 100}%`,
          }}
        />
      )}
      {/* Too long for the two of them: the amount goes under the name. */}
      <Text className="shrink grow font-semibold">{name}</Text>
      <PrivateAmount numberOfLines={1} style={figureStyle(26)}>
        {formatMoney(amount)}
      </PrivateAmount>
    </Press>
  );
}
