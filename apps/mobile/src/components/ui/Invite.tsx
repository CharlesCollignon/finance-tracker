import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useT } from "@/providers/LocaleProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * Something a screen offers and can be told no: what it brings, the one
 * button, and a cross when saying no is for good. One at a time on a screen.
 */
export function Invite({
  title,
  body,
  action,
  pending = false,
  onPress,
  dismissLabel,
  onDismiss,
  className,
}: {
  title: string;
  body: string;
  /** None where there is only something to know: a date to come back on. */
  action?: string;
  pending?: boolean;
  onPress?: () => void;
  dismissLabel?: string;
  onDismiss?: () => void;
  className?: string;
}) {
  const t = useT();
  const colors = useThemeColors();
  return (
    <View className={cn("gap-4 rounded-card bg-well p-card", className)}>
      <View className="flex-row items-start gap-3">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-semibold">{title}</Text>
          <Text variant="muted">{body}</Text>
        </View>
        {onDismiss ? (
          <Press
            accessibilityRole="button"
            accessibilityLabel={dismissLabel ?? t("common.close")}
            hitSlop={6}
            onPress={onDismiss}
            className="-mr-2 -mt-2 h-10 w-10 items-center justify-center rounded-full"
          >
            <Ionicons
              name="close"
              size={ICON.lg}
              color={colors.mutedForeground}
            />
          </Press>
        ) : null}
      </View>
      {action ? (
        <Button
          label={action}
          className="self-start"
          disabled={pending}
          onPress={onPress}
        />
      ) : null}
    </View>
  );
}
