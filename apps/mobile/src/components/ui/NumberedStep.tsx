import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";

/** One step of a way to do something: its number, what to do, and why. */
export function NumberedStep({
  number,
  title,
  body,
  children,
}: {
  number: number;
  /** Left out when the step is one sentence. */
  title?: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <View className="flex-row items-start gap-4">
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-8 w-8 items-center justify-center rounded-full bg-secondary"
      >
        <Text className="text-sm font-semibold">{String(number)}</Text>
      </View>
      <View className="min-w-0 flex-1 gap-0.5 pt-1">
        {title ? <Text className="font-medium">{title}</Text> : null}
        <Text
          variant={title ? "muted" : "body"}
          className={title ? undefined : "leading-6"}
        >
          {body}
        </Text>
        {children}
      </View>
    </View>
  );
}
