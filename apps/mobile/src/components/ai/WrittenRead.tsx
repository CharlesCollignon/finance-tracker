import type { ReactNode } from "react";
import { View } from "react-native";
import type { ReadSegment } from "@finance/core/month-read";

import { BylineMark, WriterMark } from "@/components/AiMark";
import { ConnectAiInvite } from "@/components/ConnectAiInvite";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * A few sentences a model wrote about a month or a category, and the button
 * that asks for them: the two reads look the same because they are.
 *
 * Every figure in them is the app's (`@finance/core/month-read`), which is
 * what lets hidden amounts and the currency reach into a written sentence.
 * The suggestions stand under a name of their own: a reader should be able
 * to tell what was measured from what is an opinion.
 */
export function WrittenRead({
  title,
  source,
  written,
  empty,
  notes = [],
  byline,
  model,
  write,
  connect = false,
}: {
  title: string;
  /** Who writes it, and from what; nobody, without an AI account. */
  source?: string;
  written: {
    headline?: ReadSegment[];
    observations: readonly { tone: string; segments: ReadSegment[] }[];
    /** What to look at, under the name of what it is about when it has one. */
    suggestions: readonly {
      segments: ReadSegment[];
      name?: string;
      detail?: string;
    }[];
    suggestionsTitle: string;
  } | null;
  /** Where nothing has been written yet. */
  empty: string;
  /** How well it still stands, the language it is in. */
  notes?: readonly ReactNode[];
  /** « Écrit par … », of the read itself and not of who would write now. */
  byline?: string;
  model: string | null;
  write?: {
    label: string;
    spoken?: string;
    writer: string;
    disabled: boolean;
    onPress: () => void;
  };
  /** No AI account yet: the way to one, in the button's place. */
  connect?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <Section title={title} detail={source}>
      {written ? (
        <View className="gap-5">
          {written.headline ? (
            <Sentence segments={written.headline} className="text-xl font-semibold" />
          ) : null}
          <Points rows={written.observations} />
          {written.suggestions.length > 0 ? (
            <View className="gap-3">
              <Text variant="muted" className="font-medium">
                {written.suggestionsTitle}
              </Text>
              <Points
                rows={written.suggestions.map((row) => ({
                  ...row,
                  tone: "suggestion",
                }))}
              />
            </View>
          ) : null}
        </View>
      ) : (
        <Text variant="muted" className="text-base">
          {empty}
        </Text>
      )}

      {notes.filter(Boolean).length > 0 || byline ? (
        <View className="gap-1">
          {notes}
          {byline ? (
            <View className="flex-row items-center gap-1.5">
              <BylineMark model={model} />
              <Text variant="muted" className="flex-1 text-xs">
                {byline}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {connect ? (
        <ConnectAiInvite />
      ) : write ? (
        <Button
          label={write.label}
          accessibilityLabel={write.spoken}
          accessibilityState={{ disabled: write.disabled }}
          disabled={write.disabled}
          variant="secondary"
          className="self-start"
          leading={
            <WriterMark
              model={write.writer}
              size={ICON.md}
              color={colors.foreground}
            />
          }
          onPress={write.onPress}
        />
      ) : null}
    </Section>
  );
}

const MARK: Record<string, string> = {
  good: "bg-success",
  watch: "bg-destructive",
  suggestion: "bg-primary",
};

function Points({
  rows,
}: {
  rows: readonly {
    tone: string;
    segments: ReadSegment[];
    name?: string;
    detail?: string;
  }[];
}) {
  return (
    <View className="gap-3">
      {rows.map((row, index) => (
        <View key={index} className="flex-row items-start gap-3">
          <View
            className={cn(
              "mt-2 h-2 w-2 rounded-full",
              MARK[row.tone] ?? "bg-muted-foreground",
            )}
          />
          <View className="min-w-0 flex-1 gap-1">
            {row.name ? (
              <Text className="font-semibold">
                {row.name}
                {row.detail ? (
                  <Text className="text-sm text-muted-foreground">
                    {`  ${row.detail}`}
                  </Text>
                ) : null}
              </Text>
            ) : null}
            <Sentence segments={row.segments} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Prose and figures, interleaved: each figure out of focus when hidden. */
function Sentence({
  segments,
  className,
}: {
  segments: readonly ReadSegment[];
  className?: string;
}) {
  return (
    <Text className={className}>
      {segments.map((segment, index) =>
        segment.kind === "text" ? (
          segment.text
        ) : (
          <PrivateAmount key={index} className="font-semibold">
            {segment.display}
          </PrivateAmount>
        ),
      )}
    </Text>
  );
}
