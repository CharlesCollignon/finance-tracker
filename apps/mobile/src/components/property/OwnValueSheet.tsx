import { useState } from "react";
import { View } from "react-native";

import { parseTypedAmount } from "@finance/core/amount-input";
import { resolveMessage } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import {
  EntrySheet,
  FigureInput,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { ActionButton } from "@/components/ui/ActionButton";
import { setOwnValue } from "@/lib/properties";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/** « Donner votre estimation »: one amount, or back to the purchase price. */
export function OwnValueSheet({
  propertyId,
  own,
  onClose,
}: {
  propertyId: string;
  /** The estimate given before, to start from; null when there is none. */
  own: number | null;
  onClose: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [value, setValue] = useState(own === null ? "" : String(own));
  const [pending, setPending] = useState(false);
  const typed = parseTypedAmount(value);
  const valid = typed !== null && typed > 0;
  const title = t(
    own === null ? "property.ownValueSet" : "property.ownValueChange",
  );

  async function save() {
    if (!valid || typed === null) {
      return;
    }
    setPending(true);
    const result = await setOwnValue(propertyId, typed);
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("property.saved"));
    onClose();
  }

  return (
    <EntrySheet
      title={title}
      closeLabel={t("common.close")}
      onClose={onClose}
      footer={
        <SaveButton
          label={t(pending ? "common.working" : "property.saveValue")}
          disabled={!valid || pending}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-6 pb-2">
        <FigureInput
          value={value}
          onChange={setValue}
          ink={PHONE_PALETTE.sheet.ink}
          label={t("property.estimatedValue")}
          caption={t("property.ownValueHint")}
        />
        {own === null ? null : (
          <ActionButton
            label={t("property.ownValueClear")}
            done={t("property.saved")}
            run={async () => {
              const result = await setOwnValue(propertyId, null);
              if (result.success) {
                onClose();
              }
              return result;
            }}
          />
        )}
      </View>
    </EntrySheet>
  );
}
