import { Text, View, type ViewProps } from "react-native";

import { sansWeightFace } from "@/lib/text-class";
import { cn } from "@/lib/cn";
import { TRIM } from "@/theme/tokens";

type Variant = "default" | "solid" | "surface";
type Size = "sm" | "md" | "lg";

export interface BadgeProps extends ViewProps {
  label: string;
  variant?: Variant;
  size?: Size;
  className?: string;
}

const CONTAINER: Record<Variant, string> = {
  default: "bg-well rounded-full",
  solid: "bg-foreground rounded-full",
  // Neutral, as on the web: gold is kept for what can be pressed or must
  // be noticed, and a status pill on every row is neither.
  surface: "bg-foreground/10 rounded-full",
};

const LABEL: Record<Variant, string> = {
  default: "text-muted-foreground",
  solid: "text-background",
  surface: "text-foreground",
};

const PADDING: Record<Size, string> = {
  sm: "px-2 py-0.5",
  md: "px-2.5 py-1",
  lg: "px-3 py-1.5",
};

const LABEL_SIZE: Record<Size, string> = {
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
};

export function Badge({
  label,
  variant = "default",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  return (
    <View
      className={cn("self-start", PADDING[size], CONTAINER[variant], className)}
      {...props}
    >
      <Text
        className={cn("font-medium", LABEL_SIZE[size], LABEL[variant])}
        style={[TRIM, sansWeightFace("font-medium")]}
      >
        {label}
      </Text>
    </View>
  );
}
