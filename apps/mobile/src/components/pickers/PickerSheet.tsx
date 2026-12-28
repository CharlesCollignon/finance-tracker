import type { ReactNode } from "react";

import { EntrySheet } from "@/components/sheet/EntrySheet";
import { useT } from "@/providers/LocaleProvider";

interface PickerSheetProps {
  open: boolean;
  /** What is being chosen; the sheet's heading. */
  title: string;
  onClose: () => void;
  /** Fixed above the options: a search box, the kind chips. */
  header?: ReactNode;
  children: ReactNode;
}

/**
 * The phone's picker panel: a second sheet over the form that opened it.
 *
 * The web drops its panel under the field it belongs to. A phone has no room
 * beside a field for that, and a panel growing inside a scrolling form would
 * push the rest of the form out of reach, so the choice comes up from the
 * bottom instead, where the thumb already is, and closes on the choice.
 *
 * With something to search, it keeps its height: a list that shortens as one
 * types would take the box down with it.
 */
export function PickerSheet({
  open,
  title,
  onClose,
  header,
  children,
}: PickerSheetProps) {
  const t = useT();
  return (
    <EntrySheet
      visible={open}
      title={title}
      closeLabel={t("common.close")}
      onClose={onClose}
      header={header}
      tall={Boolean(header)}
    >
      {children}
    </EntrySheet>
  );
}
