import type { Ref } from "react";
import { TextInput, type TextInputProps } from "react-native";

import { cn } from "@/lib/cn";
import { FIELD_TEXT } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

export interface InputProps extends TextInputProps {
  invalid?: boolean;
  /**
   * `sheet`: the entry sheets' field (November 2026), a rounder well.
   */
  tone?: "field" | "sheet";
  className?: string;
  /**
   * Declared so a caller can chain focus between fields. React 19 hands a
   * function component its ref as an ordinary prop, so it spreads through to
   * the TextInput below with the rest of them.
   */
  ref?: Ref<TextInput>;
}

export function Input({
  invalid,
  tone = "field",
  className,
  style,
  ...props
}: InputProps) {
  const palette = useThemeColors();

  return (
    <TextInput
      placeholderTextColor={palette.mutedForeground}
      aria-invalid={invalid}
      style={[FIELD_TEXT, style]}
      className={cn(
        "min-h-14 w-full border-2 bg-well px-4 py-2.5 text-foreground",
        tone === "sheet" ? "rounded-2xl" : "rounded-control",
        // An edge only for what is wrong; there all along, so nothing moves.
        invalid ? "border-destructive text-destructive" : "border-transparent",
        className,
      )}
      {...props}
    />
  );
}
