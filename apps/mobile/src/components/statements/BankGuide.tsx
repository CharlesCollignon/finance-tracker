import { useState } from "react";
import { View } from "react-native";
import * as WebBrowser from "expo-web-browser";

import {
  BANK_IDS,
  BANK_NAMES,
  exportGuide,
  type BankId,
} from "@finance/core/statement";

import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { NumberedStep } from "@/components/ui/NumberedStep";
import { TileRow } from "@/components/ui/TileRow";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * « Où trouver l'export de ma banque ? », on the phone: a sheet where the
 * person picks their bank, then reads where it puts its export — its own
 * steps where they are written down, the steps that hold for any bank
 * otherwise (`exportGuide`) — with its website a tap away. For a file whose
 * bank is known, straight to its steps.
 */
export function BankGuide({ initialBank = null }: { initialBank?: BankId | null }) {
  const t = useT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [bank, setBank] = useState<BankId | "other" | null>(initialBank);
  const guide = bank === null ? null : exportGuide(bank === "other" ? null : bank, locale);
  const name = bank === null || bank === "other" ? t("statements.otherBank") : BANK_NAMES[bank];

  return (
    <>
      <TileRow name={t("statements.where")} onPress={() => setOpen(true)} />
      {open ? (
        <EntrySheet
          title={guide ? name : t("statements.wherePick")}
          closeLabel={t("common.close")}
          onClose={() => {
            setOpen(false);
            setBank(initialBank);
          }}
          onBack={guide ? () => setBank(null) : undefined}
          backLabel={t("statements.wherePick")}
          scrollKey={String(bank)}
          footer={
            guide?.site ? (
              <Button
                label={t("statements.openSite", { bank: name })}
                size="lg"
                accessibilityRole="link"
                onPress={() => void WebBrowser.openBrowserAsync(guide.site!)}
              />
            ) : undefined
          }
        >
          {guide ? (
            <View className="gap-6 pb-2 pt-1">
              {guide.steps.map((step, index) => (
                <NumberedStep key={step} number={index + 1} body={step} />
              ))}
            </View>
          ) : (
            <View className="gap-2 pb-2 pt-1">
              {[...BANK_IDS, "other" as const].map((id) => (
                <TileRow
                  key={id}
                  name={id === "other" ? t("statements.otherBank") : BANK_NAMES[id]}
                  onPress={() => setBank(id)}
                />
              ))}
            </View>
          )}
        </EntrySheet>
      ) : null}
    </>
  );
}
