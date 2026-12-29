import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter, type Href } from "expo-router";
import { View } from "react-native";
import Animated, { useReducedMotion, ZoomIn } from "react-native-reanimated";

import {
  CUSHION_TARGETS,
  type Cushion,
  type Milestone,
} from "@finance/core/future-plan";
import { INTL_LOCALES } from "@finance/core/i18n/locale";
import { DURATION } from "@finance/core/motion";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { ShareBar } from "@/components/pages/parts";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { Bleed, Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

import { monthAheadLabel, usePlanMoney } from "./format";

/**
 * « Progression », as on the web: the milestones, the cushion and the run —
 * what the reader has done, said back, never a score.
 *
 * The next milestone has a date, from the middle start of the replay on the
 * reader's own figures. A milestone crossed since the last visit pops once,
 * on whichever device sees it first. The run is told here and kept on Mois,
 * where the month is closed.
 */
export function PlanProgress({
  milestones,
  wealth,
  cushion,
  run,
  fresh,
  year,
  month,
}: {
  milestones: readonly Milestone[];
  /** Savings and investments today. */
  wealth: number;
  cushion: Cushion;
  run: { streak: number; best: number } | null;
  /** A milestone passed since the last visit, if one was. */
  fresh: number | null;
  year: number;
  month: number;
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const reduce = useReducedMotion();
  const router = useRouter();
  const { whole, shown } = usePlanMoney();

  const reached = milestones.filter((each) => each.reached);
  const next = milestones.find((each) => !each.reached) ?? null;
  const months = (count: number) => t("futurePlan.cushionMonths", { count });
  const full = CUSHION_TARGETS[CUSHION_TARGETS.length - 1]!;
  const covered =
    cushion.months === null
      ? null
      : new Intl.NumberFormat(INTL_LOCALES[locale], {
          maximumFractionDigits: 1,
        }).format(Math.floor(cushion.months * 10) / 10);
  const cushionLine =
    cushion.nextTarget === null
      ? t("futurePlan.cushionFull")
      : t("futurePlan.cushionNext", { months: months(cushion.nextTarget) });
  const lit = run !== null && run.streak > 0;

  return (
    <Section title={t("trajectory.progressionTitle")}>
      {reached.length > 0 ? (
        <View className="flex-row flex-wrap items-center gap-2">
          <Text variant="muted">{t("trajectory.milestonesReached")}</Text>
          {reached.map((each) => (
            <Animated.View
              key={each.amount}
              entering={
                each.amount === fresh && !reduce
                  ? ZoomIn.duration(DURATION.enter)
                  : undefined
              }
              className="min-h-8 justify-center rounded-full bg-primary px-3"
            >
              <PrivateAmount
                className="text-sm font-semibold"
                style={{ color: colors.primaryForeground }}
              >
                {whole(each.amount)}
              </PrivateAmount>
            </Animated.View>
          ))}
          {fresh !== null ? (
            <Text className="text-sm font-semibold text-primary">
              {t("futurePlan.milestoneNew")}
            </Text>
          ) : null}
        </View>
      ) : null}

      <Bleed style={{ marginBottom: -10 }}>
        {next ? (
          <ShareBar
            surface={PHONE_PALETTE.sheet}
            share={Math.min(1, wealth / next.amount)}
            name={t("mix.nextStep")}
            amount={whole(next.amount)}
            details={[
              next.monthsAway === null
                ? t("futurePlan.milestoneBeyond", { count: 30 })
                : t("trajectory.milestoneWhen", {
                    month: monthAheadLabel(
                      year,
                      month,
                      next.monthsAway,
                      locale,
                    ),
                  }),
            ]}
            label={t("trajectory.nextMilestone", {
              amount: shown(next.amount),
            })}
          />
        ) : null}
        {covered !== null ? (
          <ShareBar
            surface={PHONE_PALETTE.sheet}
            share={Math.min(1, (cushion.months ?? 0) / full)}
            aim={
              cushion.nextTarget === null || cushion.nextTarget === full
                ? null
                : cushion.nextTarget / full
            }
            name={t("trajectory.cushionLabel")}
            amount={`${covered} / ${months(full)}`}
            details={[cushionLine]}
            label={`${t("trajectory.cushionLabel")}. ${cushionLine}`}
          />
        ) : null}
      </Bleed>
      {covered === null ? (
        <Text variant="muted">{t("futurePlan.cushionNoFixed")}</Text>
      ) : null}

      <View className="gap-4 rounded-card bg-well p-card">
        <View className="flex-row items-center gap-3">
          <Ionicons
            name={lit ? "flame" : "flame-outline"}
            size={ICON.xl}
            color={lit ? colors.primary : colors.mutedForeground}
          />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="font-semibold">
              {lit
                ? t("bearingMonth.run", { count: run.streak })
                : t("bearingMonth.noRunYet")}
            </Text>
            {run && run.best > run.streak ? (
              <Text variant="muted">
                {t("bearingMonth.bestRun", { count: run.best })}
              </Text>
            ) : null}
          </View>
        </View>
        <Button
          label={t("mix.closeMonth")}
          variant="secondary"
          onPress={() => router.push("/month" as Href)}
        />
      </View>
    </Section>
  );
}
