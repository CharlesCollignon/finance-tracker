import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  /** What could be done here, in a handful of words. */
  title: string;
  /** One short line. If it needs a second, it belongs behind the action. */
  description?: string;
  className?: string;
  /** The single thing to do next. One, not a choice of two. */
  children?: ReactNode;
}

/**
 * An empty view is an invitation, not a void: what could be done here, large,
 * straight on the sheet, and the one thing to press under it. Left-aligned,
 * as everything else on the sheet is.
 */
export function EmptyState({
  title,
  description,
  className,
  children,
}: EmptyStateProps) {
  return (
    <View className={cn("gap-2", className)}>
      <Text accessibilityRole="header" className="text-2xl font-semibold">
        {title}
      </Text>
      {description ? (
        <Text variant="muted" className="text-base">
          {description}
        </Text>
      ) : null}
      {children ? (
        <View className="mt-4 items-start gap-3">{children}</View>
      ) : null}
    </View>
  );
}
