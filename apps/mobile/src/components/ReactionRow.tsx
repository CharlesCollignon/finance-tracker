import { useState, type ReactNode } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, { ZoomIn } from "react-native-reanimated";

import type { ReactionKind, ReactionTally } from "@finance/core/reactions";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

const REACTION_ICONS: Record<
  ReactionKind,
  [filled: keyof typeof Ionicons.glyphMap, outline: keyof typeof Ionicons.glyphMap]
> = {
  love: ["heart", "heart-outline"],
  useful: ["thumbs-up", "thumbs-up-outline"],
  finally: ["sparkles", "sparkles-outline"],
  want: ["hourglass", "hourglass-outline"],
  thanks: ["happy", "happy-outline"],
};

/**
 * « J'adore », « Utile », « Enfin ! » under a change, « J'attends ça » on
 * « Bientôt », « Utile » and « Merci » in Entraide, as on the site: the mark
 * pops filled as soon as it is pressed, and goes back if the write is
 * refused. Ink, not gold: a reaction is not a decision.
 */
export function ReactionRow<K extends ReactionKind>({
  kinds,
  labels,
  tally,
  onReact,
  failedText,
  vote = false,
  after = null,
}: {
  kinds: readonly K[];
  labels: Record<K, string>;
  tally: ReactionTally;
  onReact: (kind: K) => Promise<{ ok: boolean }>;
  /** Said under the row when a write is refused. */
  failedText: string;
  /** A vote names itself beside its mark. */
  vote?: boolean;
  /** At the end of the row: what else can be done with what is marked. */
  after?: ReactNode;
}) {
  const colors = useThemeColors();
  const [pops, setPops] = useState<Partial<Record<ReactionKind, number>>>({});
  const [failed, setFailed] = useState(false);

  return (
    <View className="gap-1.5 pt-3">
      <View className="flex-row flex-wrap items-center gap-2">
        {kinds.map((kind) => {
          const mine = tally.mine.includes(kind);
          const count = tally.counts[kind] ?? 0;
          const [filled, outline] = REACTION_ICONS[kind];
          return (
            <Press
              key={kind}
              accessibilityRole="button"
              accessibilityState={{ selected: mine }}
              accessibilityLabel={`${labels[kind]}${count > 0 ? ` (${count})` : ""}`}
              onPress={() => {
                setFailed(false);
                if (!mine) {
                  setPops((current) => ({
                    ...current,
                    [kind]: (current[kind] ?? 0) + 1,
                  }));
                }
                void onReact(kind).then(({ ok }) => setFailed(!ok));
              }}
              className={cn(
                "min-h-11 min-w-11 flex-row items-center justify-center gap-2 rounded-full px-3.5",
                mine ? "bg-foreground/20" : "bg-well",
              )}
            >
              <Animated.View
                key={pops[kind] ?? 0}
                entering={pops[kind] ? ZoomIn.springify() : undefined}
              >
                <Ionicons
                  name={mine ? filled : outline}
                  size={ICON.md}
                  color={mine ? colors.foreground : colors.mutedForeground}
                />
              </Animated.View>
              {vote ? (
                <Text className="font-medium">{labels[kind]}</Text>
              ) : null}
              {count > 0 ? (
                <Text
                  className={cn(
                    "text-sm",
                    mine ? "text-foreground" : "text-muted-foreground",
                  )}
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {count}
                </Text>
              ) : null}
            </Press>
          );
        })}
        {after}
      </View>
      {failed ? (
        <Text variant="muted" accessibilityRole="alert">
          {failedText}
        </Text>
      ) : null}
    </View>
  );
}
