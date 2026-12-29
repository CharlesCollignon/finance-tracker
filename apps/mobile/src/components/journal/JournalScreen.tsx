import Ionicons from "@expo/vector-icons/Ionicons";
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import {
  capitalised,
  formatMonthLabel,
  getCurrentMonth,
  shiftMonth,
} from "@finance/core/constants";

import { LEDGER_TABS, SurfaceTabs } from "@/components/layout/SurfaceTabs";
import { MonthGrid } from "@/components/MonthGrid";
import { PagePill } from "@/components/pages/parts";
import { Press } from "@/components/ui/Press";
import {
  Screen,
  useHeadSurface,
  type HeadFigure,
} from "@/components/ui/Screen";
import { Text } from "@/components/ui/Text";
import { useLocale, useT } from "@/providers/LocaleProvider";

/** As tall as the arrows beside it, so the three views line up. */
export const LINE_HEIGHT = 44;

/**
 * The frame of the Journal's three views, the same for all: Mois' colour,
 * the month by name, what it came to, and the views themselves. Going from
 * one to another changes the sheet and nothing over it.
 */
export function JournalScreen({
  month,
  figure,
  under,
  children,
}: {
  /** The month read, when the view has one. */
  month?: MonthChoice;
  figure: HeadFigure;
  /** Under the views, on the head: the calendar's strip. */
  under?: ReactNode;
  children: ReactNode;
}) {
  const t = useT();
  return (
    <Screen
      tone="month"
      shared
      title={t("nav.ledger")}
      heading={month ? <MonthHeading {...month} /> : undefined}
      figure={{
        ...figure,
        aside: month ? <MonthArrows {...month} /> : undefined,
      }}
      under={
        <>
          <SurfaceTabs tabs={LEDGER_TABS} />
          {under}
        </>
      }
    >
      {children}
    </Screen>
  );
}

export interface MonthChoice {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
}

/** The month as a screen's title: pressed, it opens a year of them. */
export function MonthHeading({ year, month, onChange }: MonthChoice) {
  const t = useT();
  const locale = useLocale();
  const surface = useHeadSurface();
  const [picking, setPicking] = useState(false);
  const now = getCurrentMonth();
  const away = now.year !== year || now.month !== month;
  const label = capitalised(formatMonthLabel(year, month, locale));
  return (
    <View
      style={{
        flexShrink: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      <Press
        feel="row"
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={t("common.pickAMonth")}
        hitSlop={{ top: 4, bottom: 4 }}
        onPress={() => setPicking(true)}
        style={{
          height: 44,
          flexShrink: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          maxFontSizeMultiplier={1.2}
          className="shrink font-semibold"
          style={{ fontSize: 20, color: surface.ink }}
        >
          {label}
        </Text>
        <Ionicons name="chevron-down" size={16} color={surface.ink} />
      </Press>
      {away ? (
        <PagePill
          label={t("common.thisMonth")}
          surface={surface}
          onPress={() => onChange(now.year, now.month)}
        />
      ) : null}
      <MonthGrid
        open={picking}
        year={year}
        month={month}
        onClose={() => setPicking(false)}
        onPick={(nextYear, nextMonth) => {
          setPicking(false);
          onChange(nextYear, nextMonth);
        }}
      />
    </View>
  );
}

/** The month before and the one after, at the end of the head's line. */
export function MonthArrows({ year, month, onChange }: MonthChoice) {
  const t = useT();
  const surface = useHeadSurface();
  const step = (delta: number) => () => {
    const next = shiftMonth(year, month, delta);
    onChange(next.year, next.month);
  };
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {(
        [
          ["arrow-back", t("common.previousMonth"), step(-1)],
          ["arrow-forward", t("common.nextMonth"), step(1)],
        ] as const
      ).map(([icon, label, onPress]) => (
        <Press
          key={icon}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={onPress}
          style={{
            width: LINE_HEIGHT,
            height: LINE_HEIGHT,
            borderRadius: LINE_HEIGHT / 2,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: `${surface.ink}1f`,
          }}
        >
          <Ionicons name={icon} size={20} color={surface.ink} />
        </Press>
      ))}
    </View>
  );
}
