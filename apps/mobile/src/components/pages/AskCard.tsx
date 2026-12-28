import type { ReactNode } from "react";
import { View } from "react-native";
import { amountClass } from "@finance/core/category-styles";
import type { CategoryType } from "@finance/core/types/database";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";

/**
 * One line of money Pluclair cannot settle alone: what it is, what it moves,
 * what is known of it, and the answers, as wide as the card allows.
 */
export function AskCard({
  name,
  amount,
  type,
  details,
  children,
}: {
  name: string;
  amount: string;
  type: CategoryType;
  details: readonly (string | null | undefined)[];
  /** The answers. */
  children: ReactNode;
}) {
  return (
    <View className="gap-4 rounded-card bg-well p-card">
      <View className="gap-1">
        <View className="flex-row flex-wrap items-baseline gap-x-3">
          <Text className="shrink grow font-semibold">{name}</Text>
          <PrivateAmount
            numberOfLines={1}
            className={cn("text-base font-semibold", amountClass(type))}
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
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}
