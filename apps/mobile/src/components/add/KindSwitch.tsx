import { ENTRY_KINDS } from "@finance/core/entry-draft";
import type { CategoryType } from "@finance/core/types/database";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useT } from "@/providers/LocaleProvider";

import { KIND_INK } from "./kind-ink";

const LABEL_KEY = {
  expense: "entry.kind.expense",
  income: "entry.kind.income",
  savings: "entry.kind.savings",
  investment: "entry.kind.investment",
} as const;

/**
 * Dépense, Revenu, Épargne, Placement: the first thing the sheet asks. The
 * pill is filled with the kind's colour, which the figure under it takes.
 */
export function KindSwitch({
  value,
  onChange,
}: {
  value: CategoryType;
  onChange: (kind: CategoryType) => void;
}) {
  const t = useT();
  return (
    <SegmentedControl
      label={t("entry.kinds")}
      segments={ENTRY_KINDS.map((kind) => ({
        value: kind,
        label: t(LABEL_KEY[kind]),
      }))}
      value={value}
      onChange={onChange}
      ink={KIND_INK[value]}
    />
  );
}
