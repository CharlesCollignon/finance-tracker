import { useState } from "react";
import { View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";

import { parseTypedAmount } from "@finance/core/amount-input";
import { formatSigned } from "@finance/core/amount-sign";
import { formatShortDate, todayIsoLocal } from "@finance/core/constants";
import { INTL_LOCALES, type Locale } from "@finance/core/i18n/locale";
import { resolveMessage, type Key } from "@finance/core/i18n/t";
import {
  EVENT_KINDS,
  readBrokerRows,
  type BrokerReading,
  type EventKind,
  type InvestmentEvent,
} from "@finance/core/investment-events";
import type { InvestmentWalletId } from "@finance/core/investments";
import { tableRows } from "@finance/core/statement";

import { KIND_INK } from "@/components/add/kind-ink";
import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { DateField } from "@/components/ui/DateField";
import { Input } from "@/components/ui/Input";
import {
  DangerAction,
  EntrySheet,
  Field,
  FigureInput,
  FigureValue,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import {
  addInvestmentEvent,
  deleteInvestmentEvent,
  importInvestmentEvents,
} from "@/lib/mutations";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/** The same ceiling as a statement: a broker's year is a few hundred lines. */
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const KIND_KEYS: Record<EventKind, Key> = {
  buy: "events.kindBuy",
  sell: "events.kindSell",
  dividend: "events.kindDividend",
  fee: "events.kindFee",
};

const AMOUNT_HINT_KEYS: Record<EventKind, Key> = {
  buy: "events.amountBuy",
  sell: "events.amountSell",
  dividend: "events.amountDividend",
  fee: "events.amountFee",
};

/** Money in for a sale or a dividend, out for a buy or a fee. */
function signedAmount(event: Pick<InvestmentEvent, "kind" | "amount">): number {
  return event.kind === "sell" || event.kind === "dividend"
    ? event.amount
    : -event.amount;
}

interface Draft {
  kind: EventKind;
  occurredOn: string;
  instrumentName: string;
  isin: string;
  quantity: string;
  /** As typed, in the reader's own shape. */
  amount: string;
  note: string;
}

function emptyDraft(): Draft {
  return {
    kind: "buy",
    occurredOn: todayIsoLocal(),
    instrumentName: "",
    isin: "",
    quantity: "",
    amount: "",
    note: "",
  };
}

/** What the sheet is showing; the list is where the others come back to. */
type Showing =
  | { on: "list" }
  | { on: "new"; draft: Draft }
  | { on: "file"; reading: BrokerReading }
  | { on: "one"; event: InvestmentEvent };

/**
 * « Opérations »: what happened inside one wallet (migration 080) — the
 * web's sheet. The list, one typed by hand, and the broker's export read
 * on the phone (`tableRows` + `readBrokerRows`) and shown before anything
 * is stored; a line already read is known by its fingerprint and never
 * added twice.
 */
export function WalletEventsSheet({
  wallet,
  events,
  onClose,
  onChanged,
}: {
  /** The account; null keeps the sheet closed. */
  wallet: InvestmentWalletId | null;
  /** This wallet's events, newest first. */
  events: InvestmentEvent[];
  onClose: () => void;
  /** Something was written: the screen re-reads. */
  onChanged: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [showing, setShowing] = useState<Showing>({ on: "list" });
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (!wallet) {
    return null;
  }

  function backToList() {
    setShowing({ on: "list" });
    setProblem(null);
  }

  function close() {
    backToList();
    onClose();
  }

  async function save(current: Draft) {
    if (!wallet) {
      return;
    }
    setPending(true);
    const quantity = current.quantity.trim()
      ? parseTypedAmount(current.quantity)
      : null;
    const result = await addInvestmentEvent({
      wallet,
      kind: current.kind,
      occurredOn: current.occurredOn,
      instrumentName: current.instrumentName,
      isin: current.isin,
      quantity: quantity ?? undefined,
      amount: parseTypedAmount(current.amount) ?? 0,
      note: current.note,
    });
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("events.added"));
    backToList();
    onChanged();
  }

  async function remove(event: InvestmentEvent) {
    setPending(true);
    const result = await deleteInvestmentEvent(event.id);
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("events.deleted"));
    backToList();
    onChanged();
  }

  async function pickFile() {
    if (!wallet) {
      return;
    }
    setProblem(null);
    const picked = await DocumentPicker.getDocumentAsync({
      // Brokers give their exports every type and none: the file's
      // content decides what it is.
      type: ["*/*"],
      copyToCacheDirectory: true,
    });
    if (picked.canceled || !picked.assets?.[0]) {
      return;
    }
    const asset = picked.assets[0];
    if ((asset.size ?? 0) > MAX_FILE_BYTES) {
      setProblem(t("statements.tooBig"));
      return;
    }
    setPending(true);
    try {
      const bytes = new Uint8Array(await new File(asset.uri).arrayBuffer());
      const rows = tableRows(bytes);
      if (!rows) {
        setProblem(t("events.importNoTable"));
        return;
      }
      const read = readBrokerRows(rows, wallet);
      if (read.problem === "empty") {
        setProblem(t("events.importEmpty"));
        return;
      }
      if (read.problem === "columns") {
        setProblem(t("events.importNoColumns"));
        return;
      }
      setShowing({ on: "file", reading: read });
    } finally {
      setPending(false);
    }
  }

  async function confirmImport(current: BrokerReading) {
    setPending(true);
    const result = await importInvestmentEvents(current.events);
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    const known =
      result.known > 0
        ? `, ${t("events.importedKnown", { count: result.known })}`
        : "";
    toast(
      result.added === 0
        ? t("events.importNone") + known
        : t("events.imported", { count: result.added }) + known,
    );
    backToList();
    onChanged();
  }

  const title = {
    list: t("events.open"),
    new: t("events.new"),
    file: t("events.importFile"),
    one: showing.on === "one" ? t(KIND_KEYS[showing.event.kind]) : "",
  }[showing.on];

  return (
    <EntrySheet
      onClose={close}
      title={title}
      closeLabel={t("events.close")}
      onBack={showing.on === "list" ? undefined : backToList}
      backLabel={t("events.open")}
      scrollKey={showing.on}
      footer={
        showing.on === "new" ? (
          <SaveButton
            label={pending ? t("events.adding") : t("events.add")}
            disabled={pending || !parseTypedAmount(showing.draft.amount)}
            onPress={() => void save(showing.draft)}
          />
        ) : showing.on === "file" ? (
          <SaveButton
            label={pending ? t("events.adding") : t("events.importConfirm")}
            disabled={pending || showing.reading.events.length === 0}
            onPress={() => void confirmImport(showing.reading)}
          />
        ) : undefined
      }
    >
      {showing.on === "new" ? (
        <NewEvent
          draft={showing.draft}
          onChange={(change) =>
            setShowing({ on: "new", draft: { ...showing.draft, ...change } })
          }
        />
      ) : showing.on === "file" ? (
        <FileRead reading={showing.reading} />
      ) : showing.on === "one" ? (
        <OneEvent
          event={showing.event}
          pending={pending}
          onRemove={() => void remove(showing.event)}
        />
      ) : (
        <View className="gap-7">
          <Text variant="muted">
            {events.length === 0 ? t("events.emptyBody") : t("events.intro")}
          </Text>
          <View className="gap-3">
            <View className="flex-row flex-wrap gap-2">
              <Button
                label={t("events.new")}
                className="grow"
                onPress={() => setShowing({ on: "new", draft: emptyDraft() })}
              />
              <Button
                label={pending ? t("events.importing") : t("events.importFile")}
                variant="secondary"
                className="grow"
                disabled={pending}
                onPress={() => void pickFile()}
              />
            </View>
            {problem ? (
              <Text accessibilityRole="alert" className="text-destructive">
                {problem}
              </Text>
            ) : (
              <Text variant="muted">{t("events.importHint")}</Text>
            )}
          </View>
          {events.length > 0 ? (
            <View>
              {events.map((event) => (
                <EventLine
                  key={event.id}
                  event={event}
                  onPress={() => setShowing({ on: "one", event })}
                />
              ))}
            </View>
          ) : null}
        </View>
      )}
    </EntrySheet>
  );
}

/** « 14 juil. 2026 »: an operation can be years old. */
function eventDate(isoDate: string, locale: Locale): string {
  return `${formatShortDate(isoDate, locale)} ${isoDate.slice(0, 4)}`;
}

/** One operation of the list: what it was, on which line, when, how much. */
function EventLine({
  event,
  onPress,
}: {
  event: Omit<InvestmentEvent, "id" | "source">;
  onPress?: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const signed = signedAmount(event);
  return (
    <Press
      feel="row"
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      className="min-h-14 justify-center py-2"
    >
      <View className="flex-row flex-wrap items-baseline gap-x-3">
        <Text className="shrink grow font-medium">
          {event.instrumentName || t(KIND_KEYS[event.kind])}
        </Text>
        <PrivateAmount
          numberOfLines={1}
          className={cn(
            "text-base font-semibold",
            signed > 0 ? "text-success" : "text-foreground",
          )}
        >
          {formatSigned(signed, formatEuro)}
        </PrivateAmount>
      </View>
      <Text variant="muted">
        {event.instrumentName
          ? `${t(KIND_KEYS[event.kind])}, ${eventDate(event.occurredOn, locale)}`
          : eventDate(event.occurredOn, locale)}
      </Text>
    </Press>
  );
}

/** One typed by hand. */
function NewEvent({
  draft,
  onChange,
}: {
  draft: Draft;
  onChange: (change: Partial<Draft>) => void;
}) {
  const t = useT();
  const signed = signedAmount({ kind: draft.kind, amount: 1 });
  return (
    <View className="gap-6">
      <FigureInput
        value={draft.amount}
        onChange={(amount) => onChange({ amount })}
        ink={signed > 0 ? KIND_INK.income : KIND_INK.expense}
        sign={signed > 0 ? "+" : "−"}
        label={t("events.amount")}
        caption={t(AMOUNT_HINT_KEYS[draft.kind])}
      />
      <Field label={t("events.kind")}>
        <ChoiceChips
          options={EVENT_KINDS.map((kind) => ({
            value: kind,
            label: t(KIND_KEYS[kind]),
          }))}
          value={draft.kind}
          onChange={(kind) => onChange({ kind })}
          label={t("events.kind")}
        />
      </Field>
      <Field label={t("events.date")}>
        <DateField
          value={draft.occurredOn}
          onChange={(occurredOn) => onChange({ occurredOn })}
          accessibilityLabel={t("events.date")}
        />
      </Field>
      <Field label={t("events.instrument")}>
        <Input
          value={draft.instrumentName}
          onChangeText={(instrumentName) => onChange({ instrumentName })}
          placeholder={t("events.instrumentPlaceholder")}
          accessibilityLabel={t("events.instrument")}
          maxLength={200}
        />
      </Field>
      {draft.kind === "buy" || draft.kind === "sell" ? (
        <Field label={t("events.quantity")}>
          <Input
            value={draft.quantity}
            onChangeText={(quantity) => onChange({ quantity })}
            accessibilityLabel={t("events.quantity")}
            keyboardType="decimal-pad"
          />
        </Field>
      ) : null}
      <Field label={t("events.isin")} hint={t("events.isinHint")}>
        <Input
          value={draft.isin}
          onChangeText={(isin) => onChange({ isin })}
          accessibilityLabel={t("events.isin")}
          autoCapitalize="characters"
          maxLength={12}
        />
      </Field>
      <Field label={t("events.note")}>
        <Input
          value={draft.note}
          onChangeText={(note) => onChange({ note })}
          accessibilityLabel={t("events.note")}
          maxLength={500}
        />
      </Field>
    </View>
  );
}

/** The broker's file as it was read, before anything is stored. */
function FileRead({ reading }: { reading: BrokerReading }) {
  const t = useT();
  return (
    <View className="gap-6">
      <View className="gap-1">
        <Text variant="title">
          {t("events.importRead", { count: reading.events.length })}
        </Text>
        {reading.skipped > 0 ? (
          <Text variant="muted">
            {t("events.importSkipped", { count: reading.skipped })}
          </Text>
        ) : null}
        <Text variant="muted">{t("events.importSynthetic")}</Text>
      </View>
      <View>
        {reading.events.map((event) => (
          <EventLine key={event.fingerprint} event={event} />
        ))}
      </View>
    </View>
  );
}

/** One operation, opened: everything it holds, and taking it away. */
function OneEvent({
  event,
  pending,
  onRemove,
}: {
  event: InvestmentEvent;
  pending: boolean;
  onRemove: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const signed = signedAmount(event);
  const facts = [
    { name: t("events.instrument"), value: event.instrumentName },
    {
      name: t("events.quantity"),
      value: event.quantity
        ? new Intl.NumberFormat(INTL_LOCALES[locale], {
            maximumFractionDigits: 8,
          }).format(event.quantity)
        : null,
    },
    { name: t("events.isin"), value: event.isin },
    { name: t("events.note"), value: event.note },
  ].filter((fact) => fact.value);
  return (
    <View className="gap-8">
      <FigureValue
        value={formatSigned(signed, formatEuro)}
        ink={signed > 0 ? KIND_INK.income : KIND_INK.expense}
        caption={[
          eventDate(event.occurredOn, locale),
          event.source === "file" ? t("events.fromFile") : null,
        ]
          .filter(Boolean)
          .join(", ")}
      />
      {facts.length > 0 ? (
        <View className="gap-4">
          {facts.map((fact) => (
            <View key={fact.name} className="gap-0.5">
              <Text variant="label">{fact.name}</Text>
              <Text>{fact.value}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <DangerAction
        label={t("events.delete")}
        explanation={`${t("events.deleteNamed", {
          date: formatShortDate(event.occurredOn, locale),
        })}\u00A0?`}
        confirmLabel={t("events.delete")}
        cancelLabel={t("common.cancel")}
        pending={pending}
        onConfirm={onRemove}
      />
    </View>
  );
}
