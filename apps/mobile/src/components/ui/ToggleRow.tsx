import type { ReactNode } from "react";
import { Switch, View } from "react-native";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * Something on or off, as wide as what it stands in: what it is, what it
 * does, and the switch at the end. A press anywhere on the line turns it.
 */
export function ToggleRow({
  label,
  hint,
  value,
  onChange,
  disabled = false,
  ink,
  children,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** What the switch is filled with, on what has a colour of its own. */
  ink?: string;
  /** Under the line, once it is on: what being on asks. */
  children?: ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <View>
      <Press
        feel="row"
        accessibilityRole="switch"
        accessibilityLabel={hint ? `${label}. ${hint}` : label}
        accessibilityState={{ checked: value, disabled }}
        disabled={disabled}
        onPress={() => onChange(!value)}
        className="min-h-14 flex-row items-center gap-4 py-2"
      >
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="font-medium">{label}</Text>
          {hint ? <Text variant="muted">{hint}</Text> : null}
        </View>
        <View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          <Switch
            value={value}
            disabled={disabled}
            trackColor={{
              // Seen on the sheet and on a raised block alike.
              false: `${colors.foreground}40`,
              true: ink ?? colors.primary,
            }}
            thumbColor={value ? colors.background : colors.foreground}
          />
        </View>
      </Press>
      {children}
    </View>
  );
}
