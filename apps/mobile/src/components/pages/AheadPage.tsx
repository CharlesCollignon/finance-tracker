import { useRouter, type Href } from "expo-router";
import { useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { isPurchaseInsideWallet } from "@finance/core/categories";
import { todayIsoLocal } from "@finance/core/constants";
import { distinctNote, formatRecurrenceSchedule } from "@finance/core/recurrence";
import {
  allocationSegments,
  rollUpRecurring,
  type AllocationKind,
} from "@finance/core/recurring-rollup";
import type {
  CategoryType,
  RecurringTemplateWithCategory,
} from "@finance/core/types/database";

import { OwnerSwitch } from "@/components/OwnerSwitch";
import { PrivateAmount } from "@/components/PrivateAmount";
import { RecurringFormModal } from "@/components/RecurringFormModal";
import { usePlanMoney } from "@/components/plan/format";
import { usePlanData } from "@/components/plan/use-plan-data";
import {
  usePlanTrajectory,
  type PlanTrajectory,
} from "@/components/plan/use-plan-replay";
import { Curve } from "@/components/pages/Curve";
import { PageFace, PageTitle } from "@/components/pages/PageFace";
import { PageSheet } from "@/components/pages/PageSheet";
import type { PageProps } from "@/components/pages/Pager";
import { PageHeading, PageRow, PageTiles } from "@/components/pages/parts";
import { SwipeRow } from "@/components/pages/SwipeRow";
import { usePull } from "@/components/pages/usePull";
import { ScreenError } from "@/components/ScreenError";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Text } from "@/components/ui/Text";
import { useFlag } from "@/hooks/useFlag";
import { useRefreshable } from "@/hooks/useRefreshable";
import { deleteRecurringTemplate } from "@/lib/mutations";
import { readRecurring, RECURRING_READS } from "@/lib/recurring-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useToast } from "@/providers/ToastProvider";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  figureStyle,
  PAGE,
  sheetPlaces,
} from "@/theme/pages";

/** Income first: it is what the other three are paid from. */
const KINDS: readonly CategoryType[] = [
  "income",
  "expense",
  "savings",
  "investment",
];

const KIND_KEYS = {
  income: "allocation.income",
  expense: "allocation.expenses",
  savings: "allocation.savings",
  investment: "allocation.investments",
  left: "allocation.remaining",
} as const;

/**
 * « Demain »: where the accounts could go, on the Plan's own horizon and
 * with its own figure, the band read year by year under the finger. Its
 * sheet is what makes it: what is left each month, where the rest goes, and
 * every recurring entry.
 *
 * Under « Commun » there is no Plan, which stays a person's: the page's
 * figure is what is left each month.
 */
export function AheadPage({ width, height, top, active }: PageProps) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const format = useFormatCurrency();
  const { whole } = usePlanMoney();
  const { toast } = useToast();
  const colors = PHONE_PALETTE;
  const { ownerId, joint } = useOwner();
  const showProperty = useFlag("property.track");

  const recurring = useRefreshable(
    async () => (ownerId ? await readRecurring(ownerId, showProperty) : null),
    [ownerId, showProperty],
    { reads: RECURRING_READS },
  );
  const data = recurring.data;
  const rollup = useMemo(
    () => rollUpRecurring(data?.templates ?? [], { debited: data?.debited }),
    [data],
  );
  const today = todayIsoLocal();

  const [editing, setEditing] = useState<RecurringTemplateWithCategory | null>(
    null,
  );
  const [removing, setRemoving] =
    useState<RecurringTemplateWithCategory | null>(null);
  const [pending, setPending] = useState(false);

  async function confirmRemove() {
    if (!removing) {
      return;
    }
    setPending(true);
    const result = await deleteRecurringTemplate(removing.id);
    setPending(false);
    setRemoving(null);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("recurring.deletedHint"));
  }

  const progress = useSharedValue(0);
  const { restY, raisedY, graph } = sheetPlaces(height, top);
  const { raised, raise, rest, pan, scroll, list, onScroll } = usePull({
    progress,
    span: restY - raisedY,
    active,
  });
  const to = (href: string) => () => router.push(href as Href);

  const nameOf = (item: RecurringTemplateWithCategory) =>
    distinctNote(item.description, item.categories.name) ??
    item.categories.name;

  const title = (
    <>
      <PageTitle label={t("mix.ahead")} ink={colors.ahead.ink} />
      <OwnerSwitch surface={colors.ahead} marks />
    </>
  );
  const face = {
    progress,
    raised,
    top,
    width,
    graph,
    title,
  };

  return (
    <View className="absolute inset-0" pointerEvents="box-none">
      {joint ? (
        <PageFace
          {...face}
          surface={colors.ahead}
          value={data ? rollup.left : null}
          format={whole}
          line={t("mix.leftJoint")}
        />
      ) : (
        <PlanFace {...face} />
      )}

      <PageSheet
        pan={pan}
        raised={raised}
        onRaise={raise}
        onRest={rest}
        progress={progress}
        restY={restY}
        raisedY={raisedY}
        height={height}
      >
        <GestureDetector gesture={scroll}>
          <Animated.ScrollView
            ref={list}
            onScroll={onScroll}
            scrollEventThrottle={16}
            scrollEnabled={raised}
            overScrollMode="never"
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 32 }}
          >
            {recurring.error && !data ? (
              <View style={{ paddingHorizontal: PAGE.gutter }}>
                <ScreenError
                  message={recurring.error}
                  onRetry={recurring.onRefresh}
                />
              </View>
            ) : null}
            {data && data.templates.length > 0 ? (
              <LeftEachMonth rollup={rollup} />
            ) : null}
            <PageTiles
              ground={colors.raised}
              ink={colors.sheet.ink}
              tiles={[
                ...(joint
                  ? []
                  : [
                      {
                        icon: "trending-up" as const,
                        label: t("mix.tilePlan"),
                        spoken: t("mix.planDetail"),
                        onPress: to("/planning"),
                      },
                    ]),
                {
                  icon: "repeat",
                  label: t("mix.tileRecurring"),
                  spoken: t("mix.allRecurring"),
                  onPress: to("/recurring"),
                },
              ]}
            />
            {KINDS.map((kind) => {
              // The app's own transfer to the broker is not an item to
              // manage: Récurrents shows it over the entries it pays for.
              const items = (data?.templates ?? []).filter(
                (item) =>
                  item.categories.type === kind &&
                  item.pricing_type !== "purchases",
              );
              return items.length === 0 ? null : (
                <View key={kind}>
                  <PageHeading
                    surface={colors.sheet}
                    label={t(KIND_KEYS[kind])}
                    amount={`${format(rollup.byType[kind])}${t("charges.perMonthSuffix")}`}
                  />
                  {items.map((item) => (
                    <SwipeRow
                      key={item.id}
                      id={item.id}
                      label={t("charges.editNamed", { name: nameOf(item) })}
                      ground={colors.sheet.ground}
                      onEdit={() => setEditing(item)}
                      onRemove={() => setRemoving(item)}
                    >
                      <PageRow
                        surface={colors.sheet}
                        name={nameOf(item)}
                        faint={!item.active}
                        detail={
                          item.active
                            ? formatRecurrenceSchedule(item, locale, today)
                            : t("recurring.off")
                        }
                        amount={`${item.pricing_type === "shares" ? "≈" : ""}${format(Number(item.amount))}`}
                      />
                    </SwipeRow>
                  ))}
                </View>
              );
            })}
            {joint ? null : (
              <Text
                style={{
                  paddingHorizontal: PAGE.gutter,
                  paddingTop: 24,
                  fontSize: 14,
                  lineHeight: 20,
                  color: colors.sheet.soft,
                }}
              >
                {t("mix.history")}
              </Text>
            )}
          </Animated.ScrollView>
        </GestureDetector>
      </PageSheet>

      {editing ? (
        <RecurringFormModal
          open
          onClose={() => setEditing(null)}
          categories={data?.categories ?? []}
          template={editing}
          recordedThisMonth={data?.recorded.get(editing.id) ?? []}
          properties={data?.properties ?? []}
        />
      ) : null}
      <ConfirmSheet
        open={removing !== null}
        title={
          removing ? t("mix.removeRecurring", { name: nameOf(removing) }) : ""
        }
        message={t(
          removing && isPurchaseInsideWallet(removing.categories)
            ? "recurring.deleteDcaExplanation"
            : "recurring.deleteExplanation",
        )}
        confirmLabel={t("mix.remove")}
        pending={pending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => void confirmRemove()}
      />
    </View>
  );
}

interface FaceProps {
  progress: SharedValue<number>;
  raised: boolean;
  top: number;
  width: number;
  graph: number;
  title: ReactNode;
}

/** The Plan's figure, once its accounts, prices and settings have come. */
function PlanFace({ graph, ...face }: FaceProps) {
  const plan = usePlanData();
  const { ahead } = PHONE_PALETTE;
  const { whole } = usePlanMoney();
  if (!plan.ready || !plan.base.data) {
    return (
      <PageFace {...face} surface={ahead} value={null} format={whole} line="">
        {plan.base.error ? (
          <View style={{ paddingHorizontal: PAGE.gutter }}>
            <ScreenError
              message={plan.base.error}
              onRetry={plan.base.onRefresh}
            />
          </View>
        ) : null}
      </PageFace>
    );
  }
  return (
    <PlanFigure {...face} graph={graph} plan={plan} base={plan.base.data} />
  );
}

/** The same, once the market's history has been replayed on them. */
function PlanFigure({
  graph,
  plan,
  base,
  ...face
}: FaceProps & {
  plan: ReturnType<typeof usePlanData>;
  base: NonNullable<ReturnType<typeof usePlanData>["base"]["data"]>;
}) {
  const { whole } = usePlanMoney();
  const { settings } = plan;
  const trajectory = usePlanTrajectory({
    base,
    wealth: plan.wealth.data,
    edits: plan.edits,
    years: settings.years,
    properties: settings.withProperty ? plan.properties : null,
  });
  return trajectory ? (
    <TrajectoryFace {...face} graph={graph} trajectory={trajectory} />
  ) : (
    <PageFace
      {...face}
      surface={PHONE_PALETTE.ahead}
      value={null}
      format={whole}
      line=""
    />
  );
}

function TrajectoryFace({
  graph,
  trajectory,
  ...face
}: FaceProps & { trajectory: PlanTrajectory }) {
  const t = useT();
  const { ahead } = PHONE_PALETTE;
  const { whole, shown } = usePlanMoney();
  const { years, result, property, today } = trajectory;

  // The band a year at a time: a finger lands on whole years, and the last
  // is the Plan's own figure.
  const { low, middle, high } = useMemo(() => {
    const yearly = (values: readonly number[]) => [
      today,
      ...Array.from({ length: years }, (_, index) => {
        const month = (index + 1) * 12;
        return (values[month - 1] ?? 0) + (property?.[month] ?? 0);
      }),
    ];
    return {
      low: yearly(result.band.p10),
      middle: yearly(result.band.p50),
      high: yearly(result.band.p90),
    };
  }, [result, property, today, years]);

  const [touched, setRead] = useState<number | null>(null);
  // A finger left past the end of a horizon that has since been shortened.
  const read = touched === null ? null : Math.min(touched, years);
  const at = read ?? years;
  const between = {
    low: shown(low[at] ?? 0),
    high: shown(high[at] ?? 0),
  };
  const line =
    read === null
      ? t("mix.inYears", { count: years, ...between })
      : read === 0
        ? t("mix.today")
        : t("mix.readYear", { count: read, ...between });

  return (
    <PageFace
      {...face}
      surface={ahead}
      value={middle[years] ?? 0}
      reading={read === null ? null : (middle[read] ?? 0)}
      format={whole}
      line={line}
    >
      <Curve
        values={middle}
        low={low}
        high={high}
        known={0}
        restAt={years}
        width={face.width}
        height={graph}
        ink={ahead.ink}
        active={read}
        onActive={setRead}
        label={t("trajectory.chartLabel")}
        reading={`${shown(middle[at] ?? 0)}. ${line}`}
      />
    </PageFace>
  );
}

/** What is left each month, over the bar of where a month's income goes. */
function LeftEachMonth({
  rollup,
}: {
  rollup: ReturnType<typeof rollUpRecurring>;
}) {
  const t = useT();
  const colors = PHONE_PALETTE;
  const { whole } = usePlanMoney();
  const segments = allocationSegments(rollup);
  const grounds: Record<AllocationKind, string> = {
    expense: colors.raised,
    savings: colors.savings.ground,
    investment: colors.investments.ground,
    left: colors.sheet.soft,
  };

  return (
    <View style={{ paddingHorizontal: PAGE.gutter, paddingBottom: 8, gap: 12 }}>
      <View className="flex-row items-center justify-between" style={{ gap: 12 }}>
        <Text
          numberOfLines={2}
          className="min-w-0 flex-1 font-semibold"
          style={{ fontSize: 19, color: colors.sheet.ink }}
        >
          {t("charges.leftEachMonth")}
        </Text>
        <PrivateAmount
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[figureStyle(38), { color: colors.sheet.ink, flexShrink: 0 }]}
        >
          {whole(rollup.left)}
        </PrivateAmount>
      </View>
      {segments.length > 0 ? (
        <>
          <View
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            style={{
              height: 60,
              borderRadius: 18,
              overflow: "hidden",
              flexDirection: "row",
              gap: 3,
            }}
          >
            {segments.map((segment) => (
              <View
                key={segment.kind}
                style={{
                  flex: segment.share,
                  minWidth: 4,
                  backgroundColor: grounds[segment.kind],
                }}
              />
            ))}
          </View>
          <View className="flex-row flex-wrap" style={{ columnGap: 18, rowGap: 6 }}>
            {segments.map((segment) => (
              <View
                key={segment.kind}
                className="flex-row items-center"
                style={{ gap: 7 }}
              >
                <View
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 4,
                    backgroundColor: grounds[segment.kind],
                  }}
                />
                <Text style={{ fontSize: 14, color: colors.sheet.soft }}>
                  {t(KIND_KEYS[segment.kind])}
                </Text>
                <PrivateAmount
                  className="font-medium"
                  style={{ fontSize: 14, color: colors.sheet.ink }}
                >
                  {whole(segment.amount)}
                </PrivateAmount>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}
