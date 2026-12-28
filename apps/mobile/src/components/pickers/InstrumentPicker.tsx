import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import {
  instrumentQueryKind,
  isIsinQuery,
  normalizeInstrumentQuery,
  searchInstruments,
  type InstrumentSearchResult,
} from "@finance/core/market/yahoo";

import { InstrumentLogo } from "@/components/InstrumentLogo";
import { Press } from "@/components/ui/Press";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { useThemeColors } from "@/theme/useThemeColors";

import { PickerSearch } from "./PickerSearch";
import { PickerSheet } from "./PickerSheet";
import { PickerTrigger } from "./PickerTrigger";

/** Long enough that a word is typed, not a letter: Yahoo counts requests. */
const DEBOUNCE_MS = 350;

/**
 * The share, ETF or fund a line is priced from, found by name or by ISIN —
 * the web's `InstrumentSearch`, in a sheet of its own.
 */
export function InstrumentPicker({
  symbol,
  name,
  isin,
  disabled,
  onPick,
  onClear,
  onUnpricedIsin,
}: {
  symbol: string | null;
  name: string | null;
  isin: string | null;
  disabled?: boolean;
  onPick: (instrument: InstrumentSearchResult) => void;
  onClear: () => void;
  /** A whole ISIN nothing has a price for: the form keeps it all the same. */
  onUnpricedIsin: (isin: string) => void;
}) {
  const t = useT();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  /** What was found, and for which words; null results are a failed search. */
  const [answer, setAnswer] = useState<{
    query: string;
    results: InstrumentSearchResult[] | null;
  } | null>(null);

  const kind = instrumentQueryKind(query);
  const ready = open && kind === "ready";
  useEffect(() => {
    if (!ready) {
      return;
    }
    let live = true;
    const timer = setTimeout(() => {
      void searchInstruments(query)
        .catch(() => null)
        .then((results) => {
          if (live) {
            setAnswer({ query, results });
          }
        });
    }, DEBOUNCE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [ready, query]);

  const searching = kind === "ready" && answer?.query !== query;
  const results = kind === "ready" && !searching ? answer?.results : [];
  const unpriced =
    kind === "ready" &&
    !searching &&
    results?.length === 0 &&
    isIsinQuery(query);

  const status =
    kind === "partial-isin"
      ? t("instrument.isinKeepTyping")
      : kind === "wrong-isin"
        ? t("instrument.isinWrong")
        : kind === "unusable" || searching
          ? null
          : results === null
            ? t("actions.couldNotSearch")
            : unpriced
              ? t("instrument.isinNoPrice")
              : results?.length === 0
                ? t("instrument.noResults")
                : null;

  function close() {
    // Read as the sheet leaves: the field it goes to is behind it until then.
    if (unpriced) {
      onUnpricedIsin(normalizeInstrumentQuery(query));
    }
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      <PickerTrigger
        label={t("instrument.label")}
        value={symbol ? (name ?? symbol) : null}
        placeholder={t("common.searchInstrument")}
        leading={
          symbol ? (
            <InstrumentLogo
              symbol={symbol}
              isin={isin}
              name={name ?? ""}
              fallbackIcon={null}
            />
          ) : null
        }
        open={open}
        onPress={() => setOpen(true)}
        disabled={disabled}
      />
      <PickerSheet
        open={open}
        title={t("instrument.label")}
        onClose={close}
        header={
          <PickerSearch
            value={query}
            onChange={setQuery}
            placeholder={t("common.searchInstrument")}
          />
        }
      >
        {searching ? (
          <View className="py-6">
            <ActivityIndicator
              color={colors.mutedForeground}
              accessibilityLabel={t("instrument.searching")}
            />
          </View>
        ) : null}
        {status ? (
          <Text variant="muted" accessibilityLiveRegion="polite">
            {status}
          </Text>
        ) : null}
        <View className="gap-2">
          {results?.map((found) => (
            <Press
              key={found.symbol}
              accessibilityRole="button"
              accessibilityLabel={`${found.name}, ${found.symbol}`}
              onPress={() => {
                onPick(found);
                setOpen(false);
                setQuery("");
              }}
              className="min-h-14 flex-row items-center gap-3 rounded-control bg-well px-3.5 py-2.5"
            >
              <InstrumentLogo
                symbol={found.symbol}
                isin={found.isin ?? null}
                name={found.name}
                fallbackIcon={null}
                size={36}
              />
              <View className="min-w-0 flex-1 gap-0.5">
                <Text className="font-medium">{found.name}</Text>
                <Text variant="muted">
                  {[found.symbol, found.exchange].filter(Boolean).join(" · ")}
                </Text>
              </View>
            </Press>
          ))}
        </View>
        {symbol && query === "" ? (
          <RemoveLine
            label={t("common.clearInstrument")}
            onPress={() => {
              onClear();
              setOpen(false);
            }}
          />
        ) : null}
      </PickerSheet>
    </>
  );
}
