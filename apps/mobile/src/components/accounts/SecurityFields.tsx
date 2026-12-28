import { useEffect, useEffectEvent, useState } from "react";

import { findIsin } from "@finance/core/market/isin";
import { instrumentQueryKind } from "@finance/core/market/yahoo";

import { InstrumentPicker } from "@/components/pickers/InstrumentPicker";
import { Field } from "@/components/sheet/EntrySheet";
import { Input } from "@/components/ui/Input";
import { useT } from "@/providers/LocaleProvider";

/** What a line is, to the market: its listing, and the ISIN behind it. */
export interface Security {
  symbol: string | null;
  name: string | null;
  /** As typed: empty for none. */
  isin: string;
}

/**
 * The two fields that tie a line to the market: the share, ETF or fund, for
 * its price, and its ISIN, for its logo and what a fund holds.
 *
 * The ISIN is looked up as soon as the listing is known, when the form opens
 * on a line that never had one as when one is picked by name, and shown
 * before it is saved. One already there is never questioned.
 */
export function SecurityFields({
  security,
  onChange,
  fromRecurring = false,
}: {
  security: Security;
  onChange: (change: (current: Security) => Security) => void;
  /** Its listing is the recurring entry's, and changes there. */
  fromRecurring?: boolean;
}) {
  const t = useT();
  const { symbol, name, isin } = security;
  const [answer, setAnswer] = useState<{
    symbol: string;
    found: string | null;
  } | null>(null);
  // A listing is asked about once, and not over what is being typed.
  const looking =
    symbol !== null && isin === "" && answer?.symbol !== symbol;

  const settle = useEffectEvent((listing: string, found: string | null) => {
    setAnswer({ symbol: listing, found });
    if (found) {
      onChange((current) => ({ ...current, isin: found }));
    }
  });
  useEffect(() => {
    if (!looking) {
      return;
    }
    let live = true;
    // By its listing's name, never the one a person gave the line.
    void findIsin({ symbol, name: name ?? "" }).then((found) => {
      if (live) {
        settle(symbol, found);
      }
    });
    return () => {
      live = false;
    };
  }, [looking, symbol, name]);

  const wrong = instrumentQueryKind(isin) === "wrong-isin";
  const hint = wrong
    ? t("instrument.isinWrong")
    : looking
      ? t("position.isinLooking")
      : isin !== "" && answer?.found === isin
        ? t("position.isinFound")
        : t("position.isinHint");

  return (
    <>
      <Field
        label={t("instrument.label")}
        hint={
          fromRecurring
            ? `${t("position.changeFundPrefix")} ${t("position.changeFundLink")}${t("position.changeFundSuffix")}`
            : undefined
        }
      >
        <InstrumentPicker
          symbol={symbol}
          name={name}
          isin={isin || null}
          disabled={fromRecurring}
          onPick={(found) =>
            onChange((current) => ({
              symbol: found.symbol,
              name: found.name,
              // One typed for a line without a listing is its own. A change of
              // listing drops the old one's, and the new one's is looked up.
              isin:
                found.isin ??
                (current.symbol && current.symbol !== found.symbol
                  ? ""
                  : current.isin),
            }))
          }
          onClear={() => onChange(() => ({ symbol: null, name: null, isin: "" }))}
          onUnpricedIsin={(typed) =>
            onChange((current) => ({ ...current, isin: typed }))
          }
        />
      </Field>
      <Field label={t("position.isinLabel")} hint={hint}>
        <Input
          value={isin}
          onChangeText={(typed) => {
            const next = typed.toUpperCase().replace(/[^A-Z0-9]/g, "");
            onChange((current) => ({ ...current, isin: next.slice(0, 12) }));
          }}
          invalid={wrong}
          autoCapitalize="characters"
          autoCorrect={false}
          spellCheck={false}
          placeholder="IE00B4L5Y983"
          accessibilityLabel={t("position.isinLabel")}
        />
      </Field>
    </>
  );
}
