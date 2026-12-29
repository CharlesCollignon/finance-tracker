import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { View } from "react-native";

import { formatShortDate } from "@finance/core/constants";
import type { TrustSignal } from "@finance/core/month-trust";

import { attentionHref } from "@/components/bearing/TodoStrip";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/** A line's state, by colour and shape; the sentence says it in words. */
const TONE = {
  ok: { icon: "checkmark-circle", ink: "success" },
  waiting: { icon: "time", ink: "warning" },
  none: { icon: "remove-circle-outline", ink: "mutedForeground" },
} as const;

/**
 * « Fiabilité du mois »: what the month's figures rest on, one fact a line
 * — how far the bank's or a statement's lines reach, the charges arrived
 * and awaited, what waits in the review, and the close and what it found.
 * Each line is a measurement from `@finance/core/month-trust`; a line with
 * somewhere to go opens it. The web draws the same card.
 */
export function TrustCard({ signals }: { signals: TrustSignal[] }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const router = useRouter();
  const colors = useThemeColors();

  return (
    <Section title={t("bearingMonth.trust.title")} gap={6}>
      <View>
        {signals.map((signal) => {
          const text = t(signal.messageKey, {
            ...signal.params,
            ...(signal.amount !== undefined
              ? { amount: format(signal.amount) }
              : {}),
            ...(signal.date
              ? { date: formatShortDate(signal.date, locale) }
              : {}),
          });
          const to = signal.href ? attentionHref(signal.href) : null;
          const { icon, ink } = TONE[signal.tone];
          return (
            <Press
              key={signal.id}
              feel="row"
              accessibilityRole={to ? "link" : "text"}
              accessibilityLabel={text}
              disabled={!to}
              onPress={() => {
                if (to) {
                  router.push(to);
                }
              }}
              className="min-h-[52px] flex-row items-center gap-3.5 py-2"
            >
              <Ionicons name={icon} size={ICON.lg} color={colors[ink]} />
              {signal.amount !== undefined ? (
                <PrivateAmount className="flex-1 text-base">{text}</PrivateAmount>
              ) : (
                <Text
                  className={
                    signal.tone === "none"
                      ? "flex-1 text-muted-foreground"
                      : "flex-1"
                  }
                >
                  {text}
                </Text>
              )}
              {to ? (
                <Ionicons
                  name="chevron-forward"
                  size={ICON.md}
                  color={colors.mutedForeground}
                />
              ) : null}
            </Press>
          );
        })}
      </View>
    </Section>
  );
}
