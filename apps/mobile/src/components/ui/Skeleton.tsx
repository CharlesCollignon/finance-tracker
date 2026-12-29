import { useEffect } from "react";
import { View, type ViewProps } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { cn } from "@/lib/cn";

interface SkeletonProps extends ViewProps {
  className?: string;
}

/** Pulsing placeholder block. */
export function Skeleton({ className, style, ...props }: SkeletonProps) {
  const reduce = useReducedMotion();
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    if (reduce) {
      return;
    }
    // Deliberately a literal and not a DURATION entry: this is a loop, not an
    // answer to anything the reader did, and a category with one member is
    // worth less than the number with a comment beside it.
    pulse.value = withRepeat(
      withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [pulse, reduce]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View
      style={[animatedStyle, style]}
      className={cn("rounded-control bg-hairline-strong", className)}
      {...props}
    />
  );
}

/** What a sheet holds before it is known: a name, then its rows. */
export function ScreenSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View>
      <Skeleton className="mb-3 h-5 w-2/5" />
      {Array.from({ length: rows }).map((_, index) => (
        <View
          key={index}
          className="min-h-[60px] flex-row items-center justify-between gap-6"
        >
          <View className="flex-1 gap-2">
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-3 w-2/5" />
          </View>
          <Skeleton className="h-4 w-16" />
        </View>
      ))}
    </View>
  );
}
