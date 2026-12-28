import { View, type ViewProps } from "react-native";

import { cn } from "@/lib/cn";

export interface CardProps extends ViewProps {
  className?: string;
  /** Without the inset: rows that bring their own, edge to edge. */
  flush?: boolean;
}

/**
 * A surface holding content: a ground of its own, round corners, and no edge.
 * What sits inside it and needs setting apart is a well (`bg-well`), a wash
 * of the ink that darkens or lightens whatever it is laid on.
 */
export function Card({
  className,
  flush = false,
  children,
  ...props
}: CardProps) {
  return (
    <View
      className={cn(
        "rounded-card bg-card",
        flush ? "overflow-hidden" : "p-card",
        className,
      )}
      {...props}
    >
      {children}
    </View>
  );
}
