import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import { TextInput, View } from "react-native";
import Animated from "react-native-reanimated";

import { FADE_IN } from "@/components/motion/fade";
import { Press } from "@/components/ui/Press";
import { useSheetFoot } from "@/components/ui/Screen";
import { PAGE } from "@/theme/pages";
import { FIELD_TEXT, ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * What is written at the foot of a conversation: a field that grows with its
 * words, and the one button that sends them. What has to be read or answered
 * before they go stands above it, a word on what becomes of them under it.
 */
export function Composer({
  value,
  onChangeText,
  placeholder,
  label,
  maxLength,
  action,
  above,
  below,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  label: string;
  maxLength: number;
  action: {
    label: string;
    icon: "arrow-up" | "stop";
    disabled: boolean;
    onPress: () => void;
  };
  above?: ReactNode;
  below?: ReactNode;
}) {
  const colors = useThemeColors();
  const foot = useSheetFoot(12);
  return (
    <View
      style={{
        paddingHorizontal: PAGE.gutter,
        paddingTop: 12,
        paddingBottom: foot,
        gap: 10,
      }}
    >
      {above}
      <View className="flex-row items-end gap-2 rounded-[28px] bg-well p-1.5 pl-5">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel={label}
          multiline
          maxLength={maxLength}
          style={FIELD_TEXT}
          className="max-h-36 min-h-11 flex-1 py-2.5 text-foreground"
        />
        <Press
          accessibilityRole="button"
          accessibilityLabel={action.label}
          accessibilityState={{ disabled: action.disabled }}
          disabled={action.disabled}
          onPress={action.onPress}
          className={
            action.disabled
              ? "h-11 w-11 items-center justify-center rounded-full bg-foreground/10"
              : "h-11 w-11 items-center justify-center rounded-full bg-primary"
          }
        >
          <Animated.View key={action.icon} entering={FADE_IN}>
            <Ionicons
              name={action.icon}
              size={ICON.lg}
              color={
                action.disabled
                  ? colors.mutedForeground
                  : colors.primaryForeground
              }
            />
          </Animated.View>
        </Press>
      </View>
      {below}
    </View>
  );
}
