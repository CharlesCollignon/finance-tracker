import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as WebBrowser from "expo-web-browser";
import Animated from "react-native-reanimated";

import {
  changelogMonths,
  changeText,
  type ChangeKind,
  type ChangelogEntry,
  type RoadmapItem,
} from "@finance/core/changelog";
import { capitalised, formatDayMonth } from "@finance/core/constants";
import { monthLong } from "@finance/core/i18n/calendar-names";
import {
  CHANGELOG_REACTIONS,
  changelogTarget,
  ROADMAP_VOTE,
  roadmapTarget,
  type NouveautesReaction,
  type ReactionKind,
  type ReactionTally,
} from "@finance/core/reactions";

import { FADE_IN } from "@/components/motion/fade";
import { ReactionRow } from "@/components/ReactionRow";
import { Button } from "@/components/ui/Button";
import { HeadSegments } from "@/components/ui/HeadSegments";
import { Screen, ScreenList } from "@/components/ui/Screen";
import { Text } from "@/components/ui/Text";
import { WEB_APP_URL } from "@/lib/env";
import {
  markNouveautesSeen,
  useNouveautes,
  useReactions,
} from "@/lib/nouveautes";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { PAGE } from "@/theme/pages";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

type KindFilter = "all" | ChangeKind;

/** A row of the list: a month's name, a change, or something coming. */
type Row =
  | { key: string; kind: "month"; title: string }
  | { key: string; kind: "entry"; entry: ChangelogEntry }
  | { key: string; kind: "soon"; item: RoadmapItem };

/**
 * « Nouveautés » on the phone: everything that has changed, newest first,
 * by month, from the web's list (`useNouveautes`).
 *
 * What is new for the account is marked in the status green when the screen
 * opens — frozen then, so it stays marked while it is read — and the
 * account's marker moves to the newest entry, which clears the dot on the
 * account menu here and on the web. The changes stand on the sheet one under
 * the other, « Plus » opens one where it stands, and the filter is the
 * head's.
 */
export default function NouveautesScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { feed, unseen, loaded } = useNouveautes(userId);
  const [kind, setKind] = useState<KindFilter>("all");
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());

  // What was new on arrival, kept for the visit: set once the account's
  // marker has been read, before the marker moves.
  const [fresh, setFresh] = useState<ReadonlySet<string> | null>(null);
  if (fresh === null && loaded) {
    setFresh(new Set(unseen.map((entry) => entry.id)));
  }
  const arrived = fresh !== null;
  useEffect(() => {
    if (arrived && userId) {
      void markNouveautesSeen(userId, locale);
    }
  }, [arrived, userId, locale]);

  const targets = useMemo(
    () => [
      ...feed.entries.map((entry) => changelogTarget(entry.id)),
      ...feed.roadmap.map((item) => roadmapTarget(item.id)),
    ],
    [feed.entries, feed.roadmap],
  );
  const { tally, say } = useReactions(targets, userId);

  const rows = useMemo<Row[]>(() => {
    const months = changelogMonths(
      feed.entries.filter((entry) => kind === "all" || entry.kind === kind),
    );
    const list: Row[] = months.flatMap((month) => [
      {
        key: month.key,
        kind: "month" as const,
        title: `${capitalised(monthLong(month.month, locale))} ${month.year}`,
      },
      ...month.weeks.flatMap((week) =>
        week.entries.map((entry) => ({
          key: entry.id,
          kind: "entry" as const,
          entry,
        })),
      ),
    ]);
    if (feed.roadmap.length > 0) {
      list.push({ key: "soon", kind: "month", title: t("nouveautes.soon") });
      for (const item of feed.roadmap) {
        list.push({ key: `soon-${item.id}`, kind: "soon", item });
      }
    }
    return list;
  }, [feed.entries, feed.roadmap, kind, locale, t]);

  function toggle(id: string) {
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }

  const filters: { value: KindFilter; label: string }[] = [
    { value: "all", label: t("nouveautes.all") },
    { value: "new", label: t("nouveautes.kindNew") },
    { value: "better", label: t("nouveautes.kindBetter") },
    { value: "fixed", label: t("nouveautes.kindFixed") },
  ];

  return (
    <Screen
      title={t("nouveautes.title")}
      back={{ label: t("nouveautes.back"), onPress: () => router.back() }}
      under={
        <HeadSegments
          label={t("nouveautes.title")}
          segments={filters.map((filter) => ({
            key: filter.value,
            label: filter.label,
            selected: filter.value === kind,
            onPress: () => setKind(filter.value),
          }))}
        />
      }
    >
      <ScreenList
        data={rows}
        // The filter is in the key: a new one deals the list again.
        keyExtractor={(row) => `${kind}:${row.key}`}
        initialNumToRender={8}
        extraData={[open, tally, fresh]}
        renderItem={({ item: row, index }) => (
          <Animated.View
            entering={FADE_IN}
            style={{
              paddingHorizontal: PAGE.gutter,
              // A month's name stands close to its first change.
              paddingTop:
                row.kind === "month"
                  ? index === 0
                    ? 0
                    : 52
                  : rows[index - 1]?.kind === "month"
                    ? 16
                    : 36,
            }}
          >
            {row.kind === "month" ? (
              <Text accessibilityRole="header" variant="title">
                {row.title}
              </Text>
            ) : row.kind === "entry" ? (
              <Entry
                entry={row.entry}
                fresh={fresh?.has(row.entry.id) ?? false}
                tally={tally(changelogTarget(row.entry.id))}
                onReact={(mark) => say(changelogTarget(row.entry.id), mark)}
                open={open.has(row.entry.id)}
                onToggle={() => toggle(row.entry.id)}
              />
            ) : (
              <View>
                <Text className="text-lg font-semibold">
                  {row.item[locale].title}
                </Text>
                <Text variant="muted" className="pt-1.5 text-base">
                  {row.item[locale].body}
                </Text>
                <ReactionRow
                  kinds={[ROADMAP_VOTE]}
                  labels={reactionLabels(t)}
                  tally={tally(roadmapTarget(row.item.id))}
                  onReact={(mark) => say(roadmapTarget(row.item.id), mark)}
                  failedText={t("nouveautes.reactFailed")}
                  vote
                />
              </View>
            )}
          </Animated.View>
        )}
        ListFooterComponent={
          WEB_APP_URL ? (
            <View style={{ paddingHorizontal: PAGE.gutter, paddingTop: 44 }}>
              <Button
                label={t("nouveautes.onSite")}
                variant="secondary"
                icon="open-outline"
                accessibilityRole="link"
                onPress={() =>
                  void WebBrowser.openBrowserAsync(`${WEB_APP_URL}/nouveautes`)
                }
              />
            </View>
          ) : null
        }
      />
    </Screen>
  );
}

/** One change: what kind and when, what it is, and more for whoever asks. */
function Entry({
  entry,
  fresh,
  tally,
  onReact,
  open,
  onToggle,
}: {
  entry: ChangelogEntry;
  fresh: boolean;
  tally: ReactionTally;
  onReact: (kind: ReactionKind) => Promise<{ ok: boolean }>;
  open: boolean;
  onToggle: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const text = changeText(entry, locale);
  const kindLabel = {
    new: t("nouveautes.kindNew"),
    better: t("nouveautes.kindBetter"),
    fixed: t("nouveautes.kindFixed"),
  }[entry.kind];

  return (
    <View>
      {fresh ? (
        <View className="flex-row items-center gap-2 pb-1">
          <View className="h-2 w-2 rounded-full bg-success" />
          <Text className="text-sm font-semibold text-success">
            {t("nouveautes.fresh")}
          </Text>
        </View>
      ) : null}
      <View className="flex-row items-center gap-2">
        <Text variant="muted">
          {`${kindLabel}, ${formatDayMonth(entry.date, locale)}`}
        </Text>
        {entry.platforms.map((platform) => (
          <Ionicons
            key={platform}
            name={
              platform === "web" ? "desktop-outline" : "phone-portrait-outline"
            }
            size={ICON.xs}
            color={colors.mutedForeground}
          />
        ))}
      </View>
      <Text className="pt-1.5 text-lg font-semibold">{text.title}</Text>
      <Text variant="muted" className="pt-1.5 text-base">
        {text.body}
      </Text>
      {open && text.detail ? (
        <Animated.View entering={FADE_IN}>
          <Text className="pt-3">{text.detail}</Text>
        </Animated.View>
      ) : null}
      <ReactionRow
        kinds={CHANGELOG_REACTIONS}
        labels={reactionLabels(t)}
        tally={tally}
        onReact={onReact}
        failedText={t("nouveautes.reactFailed")}
        after={
          text.detail ? (
            <Button
              label={open ? t("nouveautes.less") : t("nouveautes.more")}
              variant="secondary"
              size="sm"
              accessibilityLabel={`${open ? t("nouveautes.less") : t("nouveautes.more")}, ${text.title}`}
              accessibilityState={{ expanded: open }}
              onPress={onToggle}
            />
          ) : null
        }
      />
    </View>
  );
}

/** Each mark's name, said to a screen reader and beside a vote. */
function reactionLabels(
  t: ReturnType<typeof useT>,
): Record<NouveautesReaction, string> {
  return {
    love: t("nouveautes.reactLove"),
    useful: t("nouveautes.reactUseful"),
    finally: t("nouveautes.reactFinally"),
    want: t("nouveautes.reactWant"),
  };
}
