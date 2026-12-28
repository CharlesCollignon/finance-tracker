import { formatPercentLabel } from "@finance/core/constants";

import { ToggleRow } from "@/components/ui/ToggleRow";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";

/**
 * « Avec ma part du commun » (6b), under what it changes: the month counts
 * the person's part of their shared space, or stops. The web's twin is
 * `MyShareToggle.tsx`.
 */
export function MyShareToggle({ part }: { part: number | null }) {
  const t = useT();
  const locale = useLocale();
  const { myShare, setMyShare } = useOwner();
  return (
    <ToggleRow
      label={t("space.myShare")}
      hint={
        myShare && part !== null
          ? t("space.myShareCaption", {
              part: formatPercentLabel(part * 100, locale),
            })
          : undefined
      }
      value={myShare}
      onChange={setMyShare}
    />
  );
}
