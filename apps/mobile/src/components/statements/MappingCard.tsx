import { useState } from "react";
import { View } from "react-native";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { TableMapping } from "@finance/core/statement";

import { PageRow } from "@/components/pages/parts";
import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import { Field } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { useT } from "@/providers/LocaleProvider";

/** How many of the file's lines show what the answers give. */
const SHOWN = 3;

/**
 * The rare file whose columns could not be told apart, on the phone: which
 * column is the date, the words, the amount (or the debit and the credit) —
 * asked once, then read as any other file. Under the answers, the file's
 * first lines as they give them, so a wrong one shows at once.
 */
export function MappingCard({
  table,
  onRead,
}: {
  table: string[][];
  onRead: (mapping: TableMapping) => void;
}) {
  const t = useT();
  const width = Math.max(0, ...table.slice(0, 20).map((row) => row.length));
  const [mapping, setMapping] = useState<TableMapping>({
    header: true,
    date: 0,
    label: Math.min(1, width - 1),
    amount: Math.min(2, width - 1),
    debit: null,
    credit: null,
  });
  const split = mapping.amount === null;
  const options = Array.from({ length: width }, (_, index) => ({
    value: String(index),
    label:
      (mapping.header ? table[0]?.[index]?.trim() : "") ||
      t("statements.mapColumn", { n: index + 1 }),
  }));

  const pick = (label: string, value: number | null, onChange: (index: number) => void) => (
    <Field label={label}>
      <ChoiceChips
        label={label}
        options={options}
        value={String(value ?? 0)}
        onChange={(chosen) => onChange(Number(chosen))}
      />
    </Field>
  );
  const cell = (row: string[], column: number | null) =>
    column === null ? "" : (row[column]?.trim() ?? "");

  return (
    <View className="gap-9">
      <Section title={t("statements.columns")} gap={24}>
        <ToggleRow
          label={t("statements.mapHeader")}
          value={mapping.header}
          onChange={(header) => setMapping({ ...mapping, header })}
        />
        {pick(t("statements.mapDate"), mapping.date, (date) => setMapping({ ...mapping, date }))}
        {pick(t("statements.mapLabel"), mapping.label, (label) => setMapping({ ...mapping, label }))}
        <ToggleRow
          label={t("statements.mapSplit")}
          value={split}
          onChange={(next) =>
            setMapping(
              next
                ? { ...mapping, amount: null, debit: mapping.amount ?? 0, credit: Math.min((mapping.amount ?? 0) + 1, width - 1) }
                : { ...mapping, amount: mapping.debit ?? 0, debit: null, credit: null },
            )
          }
        />
        {split ? (
          <>
            {pick(t("statements.mapDebit"), mapping.debit, (debit) => setMapping({ ...mapping, debit }))}
            {pick(t("statements.mapCredit"), mapping.credit, (credit) => setMapping({ ...mapping, credit }))}
          </>
        ) : (
          pick(t("statements.mapAmount"), mapping.amount, (amount) => setMapping({ ...mapping, amount }))
        )}
      </Section>
      <Section title={t("mix.mapPreview")} gap={6}>
        {table.slice(mapping.header ? 1 : 0, (mapping.header ? 1 : 0) + SHOWN).map((row, at) => (
          <PageRow
            key={at}
            surface={PHONE_PALETTE.sheet}
            name={cell(row, mapping.label) || "—"}
            detail={cell(row, mapping.date) || "—"}
            amount={
              (split
                ? cell(row, mapping.debit) || cell(row, mapping.credit)
                : cell(row, mapping.amount)) || "—"
            }
          />
        ))}
      </Section>
      <Button label={t("statements.mapApply")} size="lg" onPress={() => onRead(mapping)} />
    </View>
  );
}
