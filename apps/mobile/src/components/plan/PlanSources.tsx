import { useState } from "react";
import { Linking, View } from "react-native";

import { HISTORY_SOURCES } from "@finance/core/history/sources";

import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { useLocale, useT } from "@/providers/LocaleProvider";

/** Where the history comes from and on what terms, one press away. */
export function PlanSources() {
  const t = useT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <TileRow name={t("trajectory.sourcesFold")} onPress={() => setOpen(true)} />
      {open ? (
        <EntrySheet
          title={t("trajectory.sourcesFold")}
          closeLabel={t("common.close")}
          onClose={() => setOpen(false)}
        >
          <View className="gap-6 pt-2">
            <View className="gap-3">
              <Text>{t("trajectory.pastNotPromise")}</Text>
              <Text>{t("trajectory.realTermsNote")}</Text>
              <Text>{t("trajectory.reconstructedNote")}</Text>
            </View>
            <View className="gap-2">
              {HISTORY_SOURCES.map((source) => (
                <TileRow
                  key={source.url}
                  name={source.publisher[locale]}
                  details={[source.title[locale], source.terms[locale]]}
                  onPress={() => void Linking.openURL(source.url)}
                />
              ))}
            </View>
          </View>
        </EntrySheet>
      ) : null}
    </>
  );
}
