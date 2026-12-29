import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";
import { amountSign } from "@finance/core/amount-sign";
import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import type { LedgerAccounts } from "@finance/core/bank-accounts";
import { bringsMoneyIn, isMovedRow } from "@finance/core/cash-date";
import { formatDayMonth } from "@finance/core/constants";
import { plannedOccurrenceNote } from "@finance/core/dca-need";
import {
  FULFILMENT_STATE_KEY,
  type FulfilmentState,
} from "@finance/core/fulfilment-state";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { AuthorBadge } from "@/components/AuthorBadge";
import { FulfilmentDot } from "@/components/FulfilmentDot";
import { PageRow, PressRow } from "@/components/pages/parts";
import { SwipeRow } from "@/components/pages/SwipeRow";
import { RowCheckbox } from "@/components/SelectionBar";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

const SHEET = PHONE_PALETTE.sheet;

/**
 * One entry of the Journal, the same on Mois, in the list and under the
 * calendar: who it went to, then its category. It slides left to « Modifier »
 * and « Supprimer », and a press opens it.
 *
 * Its rows run to the sheet's edges and bring their own margin.
 */
export function EntryRow({
  tx,
  state,
  accounts,
  picking,
  onEdit,
  onRemove,
  onLongPress,
}: {
  tx: TransactionWithCategory;
  /** What it says of a recurring entry, when it has something to say. */
  state?: FulfilmentState;
  /** With several current accounts, which one each row came from. */
  accounts?: LedgerAccounts | null;
  /** While rows are being picked: whether this one is, and the press. */
  picking?: { picked: boolean; toggle: () => void } | null;
  onEdit: () => void;
  onRemove: () => void;
  onLongPress?: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const note = tx.note?.trim();
  const name = note || tx.categories.name;
  const row = (
    <PageRow
      surface={SHEET}
      name={name}
      detail={[
        state ? t(FULFILMENT_STATE_KEY[state]) : null,
        // Money that moved in another month than the one it counts for.
        isMovedRow(tx)
          ? t(
              bringsMoneyIn(tx.categories)
                ? "ledger.receivedOn"
                : "ledger.paidOn",
              { date: formatDayMonth(tx.cash_on!, locale) },
            )
          : null,
        name === tx.categories.name ? null : tx.categories.name,
        accounts?.names[accounts.of[tx.id] ?? ""] ?? null,
      ]
        .filter(Boolean)
        .join(", ")}
      gain={tx.categories.type === "income"}
      amount={`${amountSign(tx.categories.type)}${format(Number(tx.amount))}`}
      mark={
        <>
          <FulfilmentDot state={state} />
          <AuthorBadge createdBy={tx.created_by} />
          {/* One payment in several parts, and the picture behind a row. */}
          {tx.split_group ? (
            <Ionicons
              name="git-branch-outline"
              size={14}
              color={SHEET.soft}
              accessibilityLabel={t("transaction.splitMark")}
            />
          ) : null}
          {tx.receipt_path ? (
            <Ionicons
              name="attach-outline"
              size={14}
              color={SHEET.soft}
              accessibilityLabel={t("transaction.receiptMark")}
            />
          ) : null}
        </>
      }
    />
  );
  if (picking) {
    const label = t("ledger.selectRow", { name });
    return (
      <PressRow label={label} onPress={picking.toggle}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <RowCheckbox
            checked={picking.picked}
            label={label}
            onPress={picking.toggle}
          />
          <View style={{ flex: 1, minWidth: 0 }}>{row}</View>
        </View>
      </PressRow>
    );
  }
  return (
    <SwipeRow
      id={tx.id}
      label={t("ledger.editRow", { name })}
      ground={SHEET.ground}
      onEdit={onEdit}
      onRemove={onRemove}
      onLongPress={onLongPress}
    >
      {row}
    </SwipeRow>
  );
}

/** An entry a recurring one still has to bring: said faintly. */
export function PlannedRow({
  occurrence,
  dated = true,
  disabled = false,
  onPress,
}: {
  occurrence: PlannedOccurrence;
  /** Its day in its small words, where no heading gives it. */
  dated?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const name = occurrence.name || occurrence.categoryName;
  // One whose day has come is not coming up: the bank has not brought it.
  const word = t(occurrence.awaited ? "ledger.awaited" : "ledger.planned");
  return (
    <PressRow label={`${name}, ${word}`} disabled={disabled} onPress={onPress}>
      <PageRow
        surface={SHEET}
        faint
        name={name}
        detail={[
          dated && !occurrence.awaited
            ? formatDayMonth(occurrence.occurredOn, locale)
            : word,
          plannedOccurrenceNote(occurrence, t, locale),
        ]
          // Its note is often what names it: said once.
          .filter((part) => part && part !== name)
          .join(", ")}
        amount={`${amountSign(occurrence.categoryType)}${format(occurrence.amount)}`}
      />
    </PressRow>
  );
}
