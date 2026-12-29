import { useState, type ComponentProps } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  ARRIVED_HREF,
  CLOSE_HREF,
  PURCHASES_HREF,
  type AttentionItem,
} from "@finance/core/attention";
import { formatFullDate } from "@finance/core/constants";

import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { reviewAsk } from "@/lib/review-ask";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/** How many items show before the rest is folded away. */
const SHOWN = 3;

/** What each item is about, by the id core gives it. */
const MARK: Record<string, ComponentProps<typeof Ionicons>["name"]> = {
  swallowed: "eye-off-outline",
  close: "checkmark-done",
  statement: "document-text-outline",
  proposals: "repeat",
  bankStopped: "alert-circle-outline",
  bankRenew: "business-outline",
  accounts: "wallet-outline",
  cards: "card-outline",
};

/**
 * « À faire »: what waits for the reader somewhere else in the app, each a
 * line that opens where it is done. What is done on this very sheet (the
 * charges and purchases to confirm, the lines without a category) is not
 * said twice: it is there already.
 */
export function TodoStrip({ items }: { items: AttentionItem[] }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);

  const shown = open ? items : items.slice(0, SHOWN);
  const hidden = items.length - shown.length;

  return (
    <View className="mt-7">
      <Section title={t("month.todo")}>
        <View className="gap-2">
          {shown.map((item) => {
            const vars = {
              ...item.params,
              ...(item.date
                ? { date: formatFullDate(item.date, locale) }
                : {}),
            };
            const to = attentionHref(item.href);
            const text = t(item.messageKey, vars);
            return (
              <Press
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`${text} ${t(item.actionKey, vars)}`}
                onPress={() => {
                  if (to) {
                    router.push(to);
                  }
                }}
                className="min-h-16 flex-row items-center gap-3.5 rounded-card bg-well py-3 pl-[18px] pr-3"
              >
                <Ionicons
                  name={MARK[item.id] ?? "ellipse-outline"}
                  size={ICON.xl}
                  color={
                    item.tone === "wrong"
                      ? colors.destructive
                      : colors.foreground
                  }
                />
                <Text className="min-w-0 flex-1">{text}</Text>
                <Ionicons
                  name="chevron-forward"
                  size={ICON.md}
                  color={colors.mutedForeground}
                />
              </Press>
            );
          })}
        </View>
        {hidden > 0 || open ? (
          <Button
            variant="secondary"
            accessibilityState={{ expanded: open }}
            label={
              open
                ? t("month.todoLess")
                : t("mix.othersToDo", { count: hidden })
            }
            onPress={() => setOpen((value) => !value)}
          />
        ) : null}
      </Section>
    </View>
  );
}

/**
 * Where an item's action leads, on the phone; null for a thing done on Le
 * point itself.
 *
 * `buildAttention`'s `href`s are web routes from a closed set
 * (`/transactions`, `/transactions?review=inbox`, Le point asked to close,
 * its own two cards, `/recurring`, `/bank`, `/import`). The tabs and the
 * screens answer most of them unchanged; the close lives on « Le mois en
 * détail » (`month.tsx`), and its two cards are a little further down this
 * very sheet. The review and the close are asked for
 * with a fresh stamp, so each opens even after it was closed once. The
 * « Fiabilité du mois » card's lines lead to the same places.
 */
export function attentionHref(href: string): Href | null {
  if (href === ARRIVED_HREF || href === PURCHASES_HREF) {
    return null;
  }
  if (href === "/transactions?review=inbox") {
    return { pathname: "/transactions", params: reviewAsk() } as Href;
  }
  // The web's anchor to « Vos cartes »; the phone's bank screen shows them.
  if (href.startsWith("/bank#")) {
    return "/bank" as Href;
  }
  if (href === CLOSE_HREF) {
    return {
      pathname: "/month",
      params: { close: "1", at: String(Date.now()) },
      // Cast until the typed-routes list next regenerates with the new file.
    } as unknown as Href;
  }
  return href as Href;
}
