import { useState } from "react";
import { View } from "react-native";

import { ENTRAIDE_RULES, type EntraideRule } from "@finance/core/entraide";
import {
  entraideErrorText,
  type EntraideCopy,
} from "@finance/core/entraide-copy";

import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { writeEntraide } from "@/lib/entraide";

/**
 * « Signaler »: the rule a question or an answer breaks, a detail if the
 * reader wants to add one, and off it goes to the publisher — who alone
 * will know who reported it. A third member's report hides it at once.
 */
export function ReportSheet({
  target,
  copy,
  onClose,
  onReported,
}: {
  /** What is being reported; the sheet is open while there is one. */
  target: string | null;
  copy: EntraideCopy;
  onClose: () => void;
  onReported: (target: string) => void;
}) {
  const [reason, setReason] = useState<EntraideRule | null>(null);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function close() {
    setReason(null);
    setNote("");
    setError(null);
    setSent(false);
    onClose();
  }

  async function send() {
    if (!target || !reason || pending) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await writeEntraide({
      action: "report",
      target,
      reason,
      note,
    });
    setPending(false);
    if (!result.ok) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    setSent(true);
    onReported(target);
  }

  return (
    <EntrySheet
      visible={target !== null}
      title={copy.report.title}
      closeLabel={copy.thread.cancel}
      onClose={close}
      footer={
        sent ? (
          <Button
            label={copy.report.close}
            variant="secondary"
            size="lg"
            onPress={close}
          />
        ) : (
          <SaveButton
            label={pending ? copy.report.sending : copy.report.send}
            disabled={!reason || pending}
            onPress={() => void send()}
          />
        )
      }
    >
      {sent ? (
        <Text className="py-2">{copy.report.sent}</Text>
      ) : (
        <View className="gap-6">
          <View accessibilityRole="radiogroup" className="gap-2">
            {ENTRAIDE_RULES.map((rule) => (
              <ChoiceRow
                key={rule}
                label={copy.rules[rule]}
                selected={reason === rule}
                onPress={() => setReason(rule)}
              />
            ))}
          </View>
          <Field label={copy.report.note}>
            <Input
              value={note}
              onChangeText={setNote}
              maxLength={500}
              multiline
              accessibilityLabel={copy.report.note}
              className="min-h-24"
              textAlignVertical="top"
            />
          </Field>
          {error ? (
            <Text accessibilityRole="alert" className="text-destructive">
              {error}
            </Text>
          ) : null}
        </View>
      )}
    </EntrySheet>
  );
}
