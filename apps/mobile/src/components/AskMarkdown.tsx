import { useMemo, type ReactNode } from "react";
import { ScrollView, View } from "react-native";
import * as WebBrowser from "expo-web-browser";

import {
  parseAskMarkdown,
  type AskAlign,
  type AskInline,
} from "@finance/core/ask-markdown";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";

/** One empty list for every call, so the parse below is not redone each render. */
const ALL_TRACED: readonly string[] = [];

const ALIGN: Record<AskAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

/**
 * An Ask Pluclair answer on the phone, the twin of the web's `AskMarkdown`:
 * the same blocks (`@finance/core/ask-markdown`) drawn with the phone's own
 * text. Every figure is a
 * `PrivateAmount`, so the privacy mode hides it, and one the app found
 * nowhere is underlined in dots. `trailing` — the caret while the answer
 * streams in — sits at the end of the last words, wherever they are.
 *
 * `community` draws what a member wrote for everyone in Entraide instead:
 * its links open in the browser, and its figures are plain words — they
 * are not the reader's money, so the privacy mode has nothing to hide.
 */
export function AskMarkdown({
  markdown,
  untraced = ALL_TRACED,
  trailing = null,
  community = false,
}: {
  markdown: string;
  untraced?: readonly string[];
  /** Text, to sit inside the last words' own. */
  trailing?: ReactNode;
  community?: boolean;
}) {
  const blocks = useMemo(
    () => parseAskMarkdown(markdown, untraced, { links: community }),
    [markdown, untraced, community],
  );
  const lastBlock = blocks.length - 1;
  const lastKind = blocks[lastBlock]?.kind;
  return (
    <View className="gap-3.5">
      {blocks.map((block, index) => {
        const tail = index === lastBlock ? trailing : null;
        switch (block.kind) {
          case "heading":
            return (
              <Text
                key={index}
                accessibilityRole="header"
                className={cn(
                  "font-semibold",
                  block.level === 2 ? "text-lg" : "text-base",
                )}
              >
                <Inline community={community} nodes={block.inline} />
                {tail}
              </Text>
            );
          case "paragraph":
            return (
              <Text key={index} className="text-base leading-6">
                <Inline community={community} nodes={block.inline} />
                {tail}
              </Text>
            );
          case "list":
            return (
              <View key={index} className="gap-2">
                {block.items.map((item, at) => (
                  <View key={at} className="flex-row gap-2.5">
                    <Text variant="muted" className="text-base leading-6">
                      {block.ordered ? `${block.start + at}.` : "•"}
                    </Text>
                    <Text className="flex-1 text-base leading-6">
                      <Inline community={community} nodes={item} />
                      {at === block.items.length - 1 ? tail : null}
                    </Text>
                  </View>
                ))}
              </View>
            );
          case "table":
            return (
              <Table
                key={index}
                header={block.header}
                rows={block.rows}
                align={block.align}
                community={community}
              />
            );
          case "quote":
            return (
              <View key={index} className="rounded-control bg-well px-4 py-3">
                <Text className="text-base leading-6">
                  <Inline community={community} nodes={block.inline} />
                  {tail}
                </Text>
              </View>
            );
          case "rule":
            return <View key={index} className="h-2" />;
        }
      })}
      {/* After a table or a rule, the caret has no words to follow. */}
      {lastKind === "table" || lastKind === "rule" ? (
        <Text>{trailing}</Text>
      ) : null}
    </View>
  );
}

/** As many columns as a screen holds without cutting one. */
const COLUMNS_IN_VIEW = 3;

/**
 * A table as wide as the answer, its columns sharing the room and their words
 * going on to the next line. Past three columns it scrolls on its own.
 */
function Table({
  header,
  rows,
  align,
  community,
}: {
  header: readonly (readonly AskInline[])[];
  rows: readonly (readonly (readonly AskInline[])[])[];
  align: readonly AskAlign[];
  community: boolean;
}) {
  const wide = header.length > COLUMNS_IN_VIEW;
  const table = (
    <View className={cn("py-1.5", !wide && "w-full")}>
      {[header, ...rows].map((row, at) => (
        <View key={at} className="flex-row gap-3 px-4 py-2">
          {row.map((cell, column) => (
            <Text
              key={column}
              variant={at === 0 ? "muted" : "body"}
              className={cn(
                at === 0 ? "text-sm font-medium" : "text-[15px]",
                wide ? "w-28" : "flex-1",
                ALIGN[align[column] ?? "left"],
              )}
            >
              <Inline community={community} nodes={cell} size="text-[15px]" />
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
  return (
    <View className="overflow-hidden rounded-card bg-well">
      {wide ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {table}
        </ScrollView>
      ) : (
        table
      )}
    </View>
  );
}

function Inline({
  nodes,
  community,
  size = "text-base",
}: {
  nodes: readonly AskInline[];
  community: boolean;
  /** That of the words around them, which nothing inside them inherits. */
  size?: string;
}) {
  return (
    <>
      {nodes.map((node, index) => {
        switch (node.kind) {
          case "text":
            return node.text;
          case "strong":
            return (
              <Text key={index} className={cn(size, "font-semibold")}>
                <Inline community={community} nodes={node.children} size={size} />
              </Text>
            );
          case "em":
            return (
              <Text key={index} className={cn(size, "italic")}>
                <Inline community={community} nodes={node.children} size={size} />
              </Text>
            );
          case "link":
            // Ask never asks for links: only Entraide's are parsed.
            return (
              <Text
                key={index}
                accessibilityRole="link"
                className={cn(size, "underline")}
                onPress={() => void WebBrowser.openBrowserAsync(node.href)}
              >
                <Inline community={community} nodes={node.children} size={size} />
              </Text>
            );
          case "code":
            return (
              <Text key={index} className="bg-muted font-mono text-[15px]">
                {node.text}
              </Text>
            );
          case "figure":
            return community ? (
              <Text
                key={index}
                className={cn(size, "font-medium")}
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {node.text}
              </Text>
            ) : (
              <PrivateAmount
                key={index}
                className={cn(size, "font-medium")}
                style={
                  node.traced
                    ? undefined
                    : {
                        textDecorationLine: "underline",
                        textDecorationStyle: "dotted",
                      }
                }
              >
                {node.text}
              </PrivateAmount>
            );
        }
      })}
    </>
  );
}
