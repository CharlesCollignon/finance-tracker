import type { ReactNode } from "react";
import { View } from "react-native";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";

/**
 * Money Pluclair cannot settle alone: what it is, what it moves, what is
 * known of it, and the answers, as wide as the card allows. What came in is
 * green, as everywhere; the rest is the text's own colour.
 */
export function AskCard({
  name,
  amount,
  income,
  details,
  label,
  children,
  answers,
  under,
}: {
  name: string;
  amount: string;
  income: boolean;
  details: readonly (string | null | undefined)[];
  /** Said by a screen reader for the whole of it. */
  label?: string;
  /** Between what is known and the answers: a category to choose. */
  children?: ReactNode;
  answers: ReactNode;
  /** Under the answers: what else they do, the lines behind it. */
  under?: ReactNode;
}) {
  return (
    <View
      accessibilityLabel={label}
      className="gap-4 rounded-card bg-well p-card"
    >
      <AskLine name={name} amount={amount} income={income} details={details} />
      {children}
      <View className="flex-row flex-wrap gap-2">{answers}</View>
      {under}
    </View>
  );
}

/** What it is, what it moves, and what is known of it, a line each. */
export function AskLine({
  name,
  amount,
  income,
  details,
}: {
  name: string;
  amount: string;
  income: boolean;
  details: readonly (string | null | undefined)[];
}) {
  return (
    <View className="gap-1">
      <View className="flex-row flex-wrap items-baseline gap-x-3">
        <Text className="shrink grow font-semibold">{name}</Text>
        <PrivateAmount
          numberOfLines={1}
          className={cn("text-base font-semibold", income && "text-success")}
        >
          {amount}
        </PrivateAmount>
      </View>
      {details.map((detail) =>
        detail ? (
          <PrivateAmount
            key={detail}
            className="text-sm text-muted-foreground"
          >
            {detail}
          </PrivateAmount>
        ) : null,
      )}
    </View>
  );
}
