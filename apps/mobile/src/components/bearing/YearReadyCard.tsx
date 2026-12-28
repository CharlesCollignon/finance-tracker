import { useState } from "react";
import { useRouter, type Href } from "expo-router";

import { Invite } from "@/components/ui/Invite";
import { dismissYearReview } from "@/lib/mutations";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * January's card on Mois, as on the web: « Votre année » is ready. It opens
 * the review, and the cross puts it away on every device.
 */
export function YearReadyCard({ year }: { year: number }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const [gone, setGone] = useState(false);
  if (gone) {
    return null;
  }
  return (
    <Invite
      className="mt-7"
      title={t("yearReview.ready", { year })}
      body={t("yearReview.readyBody")}
      action={t("yearReview.open")}
      onPress={() => router.push(`/year?y=${year}` as Href)}
      dismissLabel={t("yearReview.seen")}
      onDismiss={() => {
        setGone(true);
        void dismissYearReview(year, locale);
      }}
    />
  );
}
