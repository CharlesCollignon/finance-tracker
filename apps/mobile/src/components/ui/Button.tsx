import { Pressable, Text, type PressableProps } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { sansWeightFace } from "@/lib/text-class";
import { cn } from "@/lib/cn";
import { ICON, TRIM, type COLORS } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";
import { DURATION } from "@finance/core/motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Variant = "default" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

export interface ButtonProps extends PressableProps {
  label: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** After the label. */
  icon?: ComponentProps<typeof Ionicons>["name"];
  /** Before the label: the writer's mark, on a button that spends a call. */
  leading?: ReactNode;
}

// Fills, never edges: the accent, a wash of the ink, nothing at all, and the
// red for what cannot be taken back.
const CONTAINER: Record<Variant, string> = {
  default: "bg-primary",
  secondary: "bg-foreground/10",
  ghost: "bg-transparent",
  danger: "bg-destructive",
};

const LABEL: Record<Variant, string> = {
  default: "text-primary-foreground",
  secondary: "text-foreground",
  ghost: "text-foreground",
  danger: "text-destructive-foreground",
};

/**
 * The trailing icon takes the same ink as the label beside it.
 */
const ICON_INK: Record<Variant, keyof typeof COLORS> = {
  default: "primaryForeground",
  secondary: "foreground",
  ghost: "foreground",
  danger: "destructiveForeground",
};

const PADDING: Record<Size, string> = {
  sm: "min-h-11 px-4 py-2",
  md: "min-h-12 px-5 py-2.5",
  lg: "min-h-14 px-6 py-3",
};

/** Read at arm's length, on a button as tall as a finger is wide. */
const LABEL_SIZE: Record<Size, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export function Button({
  label,
  variant = "default",
  size = "md",
  className,
  icon,
  leading,
  disabled,
  onPress,
  ...props
}: ButtonProps) {
  const colors = useThemeColors();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      style={animatedStyle}
      className={cn(
        "flex-row items-center justify-center gap-2 rounded-full",
        CONTAINER[variant],
        PADDING[size],
        disabled && "opacity-50",
        className,
      )}
      onPressIn={() => {
        scale.set(withTiming(0.98, { duration: DURATION.press }));
      }}
      onPressOut={() => {
        scale.set(withTiming(1, { duration: DURATION.press }));
      }}
      onPress={(event) => {
        onPress?.(event);
      }}
      {...props}
    >
      {leading}
      <Text
        className={cn(
          "shrink text-center font-semibold",
          LABEL[variant],
          LABEL_SIZE[size],
        )}
        style={[TRIM, sansWeightFace("font-semibold")]}
      >
        {label}
      </Text>
      {icon ? (
        <Ionicons
          name={icon}
          size={ICON.xl}
          color={colors[ICON_INK[variant]]}
        />
      ) : null}
    </AnimatedPressable>
  );
}
