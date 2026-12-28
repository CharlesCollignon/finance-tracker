import { useState } from "react";
import { View } from "react-native";

import { DEFAULT_DEBIT_DAY } from "@finance/core/cards";
import { resolveMessage } from "@finance/core/i18n/t";
import type { CardRow } from "@finance/data/cards";
import { OptionPicker } from "@/components/pickers/OptionPicker";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Section } from "@/components/ui/Section";
import { TileRow } from "@/components/ui/TileRow";
import { answerCardDebit } from "@/lib/mutations";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * « Vos cartes », as on the web: each card seen in the lines brought, asked
 * once whether it is debited at once or later (`cards`, migration 087).
 */
export function CardsSection({
  cards,
  onAnswered,
}: {
  cards: CardRow[];
  onAnswered: () => void;
}) {
  const t = useT();
  if (cards.length === 0) {
    return null;
  }
  return (
    <Section title={t("cards.heading")} detail={t("cards.body")}>
      <View className="gap-2">
        {cards.map((card) => (
          <CardItem key={card.key} card={card} onAnswered={onAnswered} />
        ))}
      </View>
    </Section>
  );
}

function CardItem({
  card,
  onAnswered,
}: {
  card: CardRow;
  onAnswered: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const [debit, setDebit] = useState(card.debit);
  const [day, setDay] = useState(String(card.debitDay ?? DEFAULT_DEBIT_DAY));

  async function answer(debit: "immediate" | "deferred", debitDay?: number) {
    setPending(true);
    const result = await answerCardDebit({
      key: card.key,
      debit,
      ...(debitDay ? { debitDay } : {}),
    });
    setPending(false);
    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(resolveMessage(t, result.message ?? "actions.cardAnswered"), "success");
    setOpen(false);
    onAnswered();
  }

  const name = card.key.startsWith("acct:")
    ? (card.label ?? t("cards.deferred"))
    : t("cards.name", { last4: card.key });
  const status =
    card.debit === "immediate"
      ? t("cards.immediate")
      : card.debit === "deferred"
        ? (card.debitDay ?? DEFAULT_DEBIT_DAY) >= DEFAULT_DEBIT_DAY
          ? t("cards.deferredLast")
          : t("cards.deferredOn", { day: card.debitDay! })
        : t("cards.question");
  const dayOptions = [
    { value: String(DEFAULT_DEBIT_DAY), label: t("cards.lastDay") },
    ...Array.from({ length: 30 }, (_, index) => ({
      value: String(index + 1),
      label: t("cards.day", { day: index + 1 }),
    })),
  ];

  return (
    <>
      <TileRow
        name={name}
        details={[status]}
        onPress={() => {
          setDebit(card.debit);
          setOpen(true);
        }}
      />
      {open ? (
        <EntrySheet
          title={name}
          closeLabel={t("common.close")}
          onClose={() => setOpen(false)}
          footer={
            <SaveButton
              label={
                pending
                  ? t("common.working")
                  : t(debit === null ? "cards.question" : "profile.save")
              }
              disabled={pending || debit === null}
              onPress={() => {
                if (debit !== null) {
                  void answer(
                    debit,
                    debit === "deferred" ? Number(day) : undefined,
                  );
                }
              }}
            />
          }
        >
          <View className="gap-6 pb-2 pt-1">
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t("cards.question")}
              className="gap-2"
            >
              {(["immediate", "deferred"] as const).map((option) => (
                <ChoiceRow
                  key={option}
                  label={t(`cards.${option}`)}
                  selected={debit === option}
                  disabled={pending}
                  onPress={() => setDebit(option)}
                />
              ))}
            </View>
            {debit === "deferred" ? (
              <Field label={t("cards.debitDay")}>
                <OptionPicker
                  label={t("cards.debitDay")}
                  options={dayOptions}
                  value={day}
                  onChange={setDay}
                  columns={3}
                  searchable={false}
                />
              </Field>
            ) : null}
          </View>
        </EntrySheet>
      ) : null}
    </>
  );
}
