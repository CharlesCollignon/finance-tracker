import { useState } from "react";

import { resolveMessage } from "@finance/core/i18n/t";

import { Button } from "@/components/ui/Button";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/** What a write answers. */
export type WriteResult = { success?: boolean; error?: string };

/** A press that runs one write and says how it went. */
export function ActionButton({
  label,
  done,
  run,
}: {
  label: string;
  done: string;
  run: () => Promise<WriteResult>;
}) {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  return (
    <Button
      label={pending ? t("common.working") : label}
      variant="secondary"
      disabled={pending}
      onPress={() => {
        setPending(true);
        void run().then((result) => {
          setPending(false);
          if (!result.success) {
            toast(
              resolveMessage(t, result.error ?? "errors.couldNotSave"),
              "error",
            );
            return;
          }
          toast(done);
        });
      }}
    />
  );
}
