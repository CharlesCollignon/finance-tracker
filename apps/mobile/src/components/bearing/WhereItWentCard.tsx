import { useRouter } from "expo-router";

import { SpendBars } from "@/components/category/FindingBand";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import type { HomeMonth } from "@/lib/home-data";
import { useT } from "@/providers/LocaleProvider";

/** The month's categories, the largest first, and the way to all of them. */
export function WhereItWentCard({ data }: { data: HomeMonth }) {
  const t = useT();
  const router = useRouter();
  const { spending } = data;
  return (
    <Section
      title={t("bearingMonth.whereItWent")}
      action={
        <Button
          variant="secondary"
          size="sm"
          label={t("mix.tileCategories")}
          accessibilityLabel={t("nav.ledgerByCategory")}
          onPress={() => router.push("/history")}
        />
      }
    >
      <SpendBars
        rows={spending.top}
        others={
          spending.rest > 0
            ? {
                name: t("bearingMonth.everythingElse"),
                total: spending.rest,
              }
            : undefined
        }
      />
    </Section>
  );
}
