import { useState } from "react";
import { View } from "react-native";

import { parseTypedAmount } from "@finance/core/amount-input";
import {
  formatFullDate,
  formatPercentLabel,
  RENT_CATEGORY_NAMES,
} from "@finance/core/constants";
import { resolveMessage, type Key } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { PropertyPosition } from "@finance/core/property";
import type { RentReference } from "@finance/core/rent-reference";
import {
  lettingRule,
  rentalFigures,
  rentPerM2,
  type LettingRule,
} from "@finance/core/rental";
import type { RentScope, RentSeries } from "@finance/core/types/database";
import type { PropertyRead } from "@finance/data/properties";

import { KIND_INK } from "@/components/add/kind-ink";
import { PageRow } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { PrivateAmount } from "@/components/PrivateAmount";
import {
  EntrySheet,
  FigureInput,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { addRent } from "@/lib/properties";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { TYPE } from "@/theme/tokens";

const { sheet } = PHONE_PALETTE;

const SERIES_KEYS: Record<RentSeries, Key> = {
  app: "property.askingSeriesApp",
  app12: "property.askingSeriesApp12",
  app3: "property.askingSeriesApp3",
  mai: "property.askingSeriesMai",
};

const SCOPE_KEYS: Record<RentScope, Key> = {
  commune: "property.askingScopeCommune",
  epci: "property.askingScopeEpci",
  maille: "property.askingScopeMaille",
};

/**
 * A let property's month, the asking rents around it and what its DPE says
 * about letting it: the web's `RentalSection`, from the same core reading.
 */
export function RentalSection({
  detail,
  position,
  today,
}: {
  detail: PropertyRead;
  position: PropertyPosition;
  today: string;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { whole, shown } = usePlanMoney();
  const [adding, setAdding] = useState(false);
  const { property, loans, templates } = detail;
  const figures = rentalFigures(loans, templates, position.cost, today);
  const perM2 = rentPerM2(figures.rent, property.living_area);
  const letting = lettingRule(property.energy_class, property.citycode, today);
  const percent = (value: number) => formatPercentLabel(value * 100, locale);

  return (
    <>
      <Section
        title={t("property.rentalTitle")}
        detail={
          figures.rent > 0
            ? t(
                figures.cashFlow >= 0
                  ? "property.cashFlowLeaves"
                  : "property.cashFlowCosts",
              )
            : t("property.rentNone")
        }
      >
        {figures.rent > 0 ? (
          <>
            <PrivateAmount numberOfLines={1} style={TYPE.figure}>
              {whole(Math.abs(figures.cashFlow))}
            </PrivateAmount>
            <View>
              <PageRow
                surface={sheet}
                name={t("property.rentMonthly")}
                detail={
                  perM2 !== null
                    ? t("property.rentPerM2", { amount: shown(perM2) })
                    : null
                }
                amount={whole(figures.rent)}
              />
              <PageRow
                surface={sheet}
                name={t("property.chargesMonthly")}
                amount={whole(figures.charges)}
              />
              {figures.loans > 0 ? (
                <PageRow
                  surface={sheet}
                  name={t("property.loansMonthly")}
                  amount={whole(figures.loans)}
                />
              ) : null}
              {figures.grossYield !== null && figures.netYield !== null ? (
                <PageRow
                  surface={sheet}
                  name={t("property.yieldLabel")}
                  detail={t("mix.netYield", {
                    net: percent(figures.netYield),
                  })}
                  value={percent(figures.grossYield)}
                />
              ) : null}
            </View>
            <Text variant="muted">
              {`${t("property.cashFlowNote")} ${t("property.yieldNote")}`}
            </Text>
          </>
        ) : (
          <Button
            label={t("property.rentAdd")}
            variant="secondary"
            size="lg"
            onPress={() => setAdding(true)}
          />
        )}
      </Section>

      <AskingRents
        reference={detail.rent}
        area={property.living_area}
        hasAddress={property.citycode !== null}
        furnished={property.usage === "rental_furnished"}
        format={format}
      />

      {letting ? (
        <LettingFacts
          rule={letting}
          energyClass={property.energy_class}
          dateOf={(iso) => formatFullDate(iso, locale)}
        />
      ) : null}

      {adding ? (
        <RentSheet
          propertyId={property.id}
          propertyName={property.name}
          onClose={() => setAdding(false)}
        />
      ) : null}
    </>
  );
}

/** « Ajouter le loyer »: one amount, kept as a monthly income template. */
function RentSheet({
  propertyId,
  propertyName,
  onClose,
}: {
  propertyId: string;
  propertyName: string;
  onClose: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const typed = parseTypedAmount(value);
  const valid = typed !== null && typed > 0;

  async function save() {
    if (!valid || typed === null) {
      return;
    }
    setPending(true);
    const result = await addRent({
      propertyId,
      amount: typed,
      categoryName: RENT_CATEGORY_NAMES[locale],
      description: t("property.rentDescription", { name: propertyName }),
    });
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error ?? "errors.couldNotSave"), "error");
      return;
    }
    toast(t("property.rentAdded"));
    onClose();
  }

  return (
    <EntrySheet
      title={t("property.rentAdd")}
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
      <FigureInput
        value={value}
        onChange={setValue}
        ink={KIND_INK.income}
        label={t("property.rentAdd")}
        caption={t("property.rentAddHint")}
      />
    </EntrySheet>
  );
}

function AskingRents({
  reference,
  area,
  hasAddress,
  furnished,
  format,
}: {
  reference: RentReference | null;
  area: number | null;
  hasAddress: boolean;
  furnished: boolean;
  format: (value: number) => string;
}) {
  const t = useT();
  const { shown } = usePlanMoney();
  if (!reference) {
    return (
      <Section
        title={t("property.askingTitle")}
        detail={t(
          hasAddress ? "property.askingNone" : "property.askingNoAddress",
        )}
      />
    );
  }
  return (
    <Section title={t("property.askingTitle")}>
      <PageRow
        surface={sheet}
        name={t("property.askingLine", {
          median: format(reference.rentM2),
          low: format(reference.lowM2),
          high: format(reference.highM2),
        })}
        detail={
          area
            ? t("property.askingFor", {
                amount: shown(reference.rentM2 * area),
                area,
              })
            : null
        }
      />
      <Text variant="muted">
        {[
          furnished ? t("property.askingFurnished") : null,
          t("property.askingSource", {
            series: t(SERIES_KEYS[reference.series]),
            scope: t(SCOPE_KEYS[reference.scope]),
            year: reference.edition,
          }),
        ]
          .filter(Boolean)
          .join(" ")}
      </Text>
    </Section>
  );
}

function LettingFacts({
  rule,
  energyClass,
  dateOf,
}: {
  rule: LettingRule;
  energyClass: string | null;
  dateOf: (iso: string) => string;
}) {
  const t = useT();
  const { status } = rule;
  const energy = energyClass ?? "";
  const line =
    status.kind === "unknown"
      ? t("property.lettingUnknown")
      : status.kind === "open"
        ? t("property.lettingOpen", { energy })
        : status.kind === "closing"
          ? t("property.lettingClosing", { energy, date: dateOf(status.on) })
          : t("property.lettingClosed", { energy, date: dateOf(status.since) });
  return (
    <Section title={t("property.lettingTitle")}>
      <Text>{line}</Text>
      {rule.rentFrozen ? <Text>{t("property.rentFrozen")}</Text> : null}
      {energy === "E" || energy === "F" || energy === "G" ? (
        <Text variant="muted">{t("property.dpeElectricity")}</Text>
      ) : null}
      {status.kind !== "unknown" ? (
        <Text variant="muted">{t("property.lettingSource")}</Text>
      ) : null}
    </Section>
  );
}
