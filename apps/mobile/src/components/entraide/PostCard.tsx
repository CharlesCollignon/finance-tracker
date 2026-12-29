import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { excerptOf, type EntraidePostSummary } from "@finance/core/entraide";
import { countWords, type EntraideCopy } from "@finance/core/entraide-copy";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * Who wrote it and when: a pseudonym, the « Pluclair » mark on the owner's
 * answers (ink, not the accent: a name is not something to press), and the
 * day in words. Nothing when the account is gone — « Message supprimé » says
 * enough.
 */
export function AuthorLine({
  handle,
  isPluclair,
  when,
  edited,
  copy,
}: {
  handle: string | null;
  isPluclair: boolean;
  when: string;
  edited?: boolean;
  copy: EntraideCopy;
}) {
  const colors = useThemeColors();
  return (
    <View className="flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
      {handle ? <Text className="text-sm font-semibold">{handle}</Text> : null}
      {isPluclair ? (
        <View className="flex-row items-center gap-1">
          <Ionicons
            name="checkmark-circle"
            size={ICON.sm}
            color={colors.foreground}
          />
          <Text className="text-sm font-medium">{copy.list.pluclair}</Text>
        </View>
      ) : null}
      <Text variant="muted">
        {edited ? `${when}, ${copy.list.edited}` : when}
      </Text>
    </View>
  );
}

/** « Résolu », beside what a question is. */
export function SolvedMark({ label }: { label: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center gap-1.5">
      <Ionicons
        name="checkmark-circle"
        size={ICON.sm}
        color={colors.primary}
      />
      <Text className="text-sm font-semibold text-primary">{label}</Text>
    </View>
  );
}

/**
 * A question or a share in the list: whether it is solved, its title and
 * first words, who and when, how many answers and « Utile ». The whole tile
 * opens the thread.
 */
export function PostCard({
  post,
  when,
  copy,
  onOpen,
}: {
  post: EntraidePostSummary;
  when: string;
  copy: EntraideCopy;
  onOpen: () => void;
}) {
  const colors = useThemeColors();
  const excerpt = post.gone ? "" : excerptOf(post.excerpt, 140);
  return (
    <Press
      accessibilityRole="link"
      onPress={onOpen}
      className="gap-3 rounded-card bg-well p-[18px]"
    >
      <View className="gap-1">
        {post.solved ? (
          <SolvedMark label={copy.list.solved} />
        ) : post.kind === "share" ? (
          <Text variant="label">{copy.kinds.share}</Text>
        ) : null}
        <Text
          className={cn(
            "text-lg font-semibold",
            post.gone && "text-muted-foreground",
          )}
        >
          {post.gone ? copy.list.gone : post.title}
        </Text>
        {excerpt ? <Text variant="muted">{excerpt}</Text> : null}
      </View>
      <View className="gap-1">
        <AuthorLine
          handle={post.author.handle}
          isPluclair={post.author.isPluclair}
          when={when}
          copy={copy}
        />
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          <Text className="text-sm">
            {post.replyCount > 0
              ? countWords(copy.list.replies, post.replyCount)
              : copy.list.noReply}
          </Text>
          {post.usefulCount > 0 ? (
            <View
              accessible
              accessibilityLabel={`${copy.reactions.useful} (${post.usefulCount})`}
              className="flex-row items-center gap-1.5"
            >
              <Ionicons
                name="thumbs-up-outline"
                size={ICON.sm}
                color={colors.foreground}
              />
              <Text className="text-sm">{post.usefulCount}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Press>
  );
}
