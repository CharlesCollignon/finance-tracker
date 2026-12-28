import { useContext } from "react";
import {
  Text,
  unstable_TextAncestorContext as TextAncestorContext,
  type TextProps,
} from "react-native";

import {
  BLUR_ENDS,
  blurRoom,
  blurStyle,
  MASK,
  standIn,
} from "@/lib/blur-text";
import { cn } from "@/lib/cn";
import { hasTextColor, sansWeightFace } from "@/lib/text-class";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { TABULAR, TRIM } from "@/theme/tokens";

interface PrivateAmountProps extends TextProps {
  children: string;
  className?: string;
}

/** An amount, out of focus while amounts are hidden (`lib/blur-text.ts`). */
export function PrivateAmount({
  children,
  className,
  style,
  accessibilityLabel,
  ...props
}: PrivateAmountProps) {
  const { hidden } = usePrivacy();
  // Inside a sentence there is no edge of its own to be cut at.
  const inline = useContext(TextAncestorContext);
  // The sans face unless the call site names another, so an amount shown on
  // its own is never left in the system font; its weight class picks the file.
  const classes = cn(
    "font-sans tabular-nums",
    // Raw RN Text defaults to black, which is invisible in dark mode.
    hasTextColor(className) ? undefined : "text-foreground",
    className,
  );
  // The class compiles to a var()-composed `font-variant-numeric`, which is
  // a web value; `TABULAR` is the one native reads. Both are kept, since this
  // renders under react-native-web too.
  const own = [TRIM, TABULAR, sansWeightFace(classes), style];

  if (!hidden) {
    return (
      <Text
        style={own}
        className={classes}
        accessibilityLabel={accessibilityLabel}
        {...props}
      >
        {children}
      </Text>
    );
  }
  const shape = standIn(children);
  return (
    <Text
      style={[
        own,
        blurStyle(classes, style),
        inline ? undefined : blurRoom(classes, style),
      ]}
      className={classes}
      accessibilityLabel={MASK}
      {...props}
      ellipsizeMode="clip"
    >
      {inline ? shape : `${BLUR_ENDS}${shape}${BLUR_ENDS}`}
    </Text>
  );
}
