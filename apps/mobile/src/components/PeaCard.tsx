import { useState } from "react";
import { View } from "react-native";

import { formatDayMonth, todayIsoLocal } from "@finance/core/constants";
import { buildPeaStatus, peaMaturityHint } from "@finance/core/pea";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { WalletPlan } from "@finance/core/types/database";

import { PageRow, PressRow, ShareBar } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { DateField } from "@/components/ui/DateField";
import { Bleed, Section } from "@/components/ui/Section";
import { saveWalletPlan } from "@/lib/mutations";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

const SHEET = PHONE_PALETTE.sheet;

/**
 * The PEA's two rules of its own: the room left under the ceiling, and the
 * five-year clock from the day it was opened. Under the PEA's lines, as on
 * the web, since both are about that one account rather than the split.
 */
export function PeaCard({
  invested,
  plan,
}: {
  /** What has been paid into the PEA, which its ceiling is counted on. */
  invested: number;
  plan: WalletPlan | undefined;
}) {
  const t = useT();
  const locale = useLocale();
  const { whole, shown } = usePlanMoney();
  const [dating, setDating] = useState(false);
  const openedOn = plan?.opened_on ?? null;

  const status = buildPeaStatus(
    invested,
    openedOn,
    todayIsoLocal(),
    plan?.contribution_ceiling ? Number(plan.contribution_ceiling) : undefined,
  );
  const ceiling = [
    `${shown(status.contributed)} ${t("wallets.investedSuffix")}, ${shown(status.headroom)} ${t("position.peaRoomLeft")}`,
    t("position.peaCashOnly"),
  ];

  return (
    <Section title={t("mix.peaRules")} gap={10}>
      <Bleed>
        <ShareBar
          surface={SHEET}
          share={Math.min(1, status.ratio)}
          name={t("mix.ceiling")}
          amount={whole(status.ceiling)}
          details={ceiling}
          label={`${t("mix.ceiling")} ${whole(status.ceiling)}. ${ceiling.join(". ")}`}
        />
        <PressRow
          label={t("position.peaOpenedLabel")}
          onPress={() => setDating(true)}
        >
          <PageRow
            surface={SHEET}
            tall
            name={t("position.openedOn")}
            detail={peaMaturityHint(status, locale) ?? t("position.peaOpenedHint")}
            value={
              openedOn
                ? `${formatDayMonth(openedOn, locale)} ${openedOn.slice(0, 4)}`
                : t("common.add")
            }
          />
        </PressRow>
      </Bleed>
      {dating ? (
        <PeaOpenedSheet openedOn={openedOn} onClose={() => setDating(false)} />
      ) : null}
    </Section>
  );
}

/** The one date that starts a PEA's five-year clock. */
function PeaOpenedSheet({
  openedOn,
  onClose,
}: {
  openedOn: string | null;
  onClose: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [value, setValue] = useState(openedOn ?? todayIsoLocal());
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    const result = await saveWalletPlan({ wallet: "pea", openedOn: value });
    setPending(false);

    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("position.saved"), "success");
    onClose();
  }

  return (
    <EntrySheet
      onClose={onClose}
      title={t("mix.peaOpened")}
      closeLabel={t("position.close")}
      footer={
        <SaveButton
          label={pending ? t("position.saving") : t("position.save")}
          disabled={pending}
          onPress={() => void save()}
        />
      }
    >
      <View className="pt-2">
        <Field label={t("position.openedOn")} hint={t("position.peaOpenedHint")}>
          <DateField
            value={value}
            onChange={setValue}
            accessibilityLabel={t("position.openedOn")}
          />
        </Field>
      </View>
    </EntrySheet>
  );
}
