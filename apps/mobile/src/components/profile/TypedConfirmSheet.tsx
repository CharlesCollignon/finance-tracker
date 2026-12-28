import { useState } from "react";
import { View } from "react-native";

import { EntrySheet, Field } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";

/**
 * What cannot be undone at all, asked for by hand: what goes, a word to
 * type, and the button that waits for it.
 */
export function TypedConfirmSheet({
  title,
  body,
  action,
  pending,
  onClose,
  onConfirm,
}: {
  title: string;
  body: string;
  action: string;
  pending: boolean;
  onClose: () => void;
  onConfirm: (typed: string) => void;
}) {
  const t = useT();
  const [typed, setTyped] = useState("");
  return (
    <EntrySheet
      title={title}
      closeLabel={t("common.close")}
      onClose={onClose}
      footer={
        <Button
          label={pending ? t("common.working") : action}
          variant="danger"
          size="lg"
          disabled={pending || typed !== "DELETE"}
          onPress={() => onConfirm(typed)}
        />
      }
    >
      <View className="gap-6 pb-2 pt-1">
        <Text>{body}</Text>
        <Field label={t("profile.deleteConfirmLabel")}>
          <Input
            value={typed}
            onChangeText={setTyped}
            accessibilityLabel={t("profile.deleteConfirmLabel")}
            placeholder={t("profile.deleteConfirmPlaceholder")}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </Field>
      </View>
    </EntrySheet>
  );
}
