import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  type StyleProp,
  type ViewStyle,
} from "react-native";

/**
 * Keeps what is typed, and the button that sends it, above the keyboard.
 *
 * On both systems: an Expo app draws under Android's bars, and a window that
 * does not stop at them is no longer resized for the keyboard either. The
 * fields at the foot of a screen stayed under it while this was left to
 * Android. Where a window is still resized there is nothing left to make up
 * for, and it adds nothing.
 */
export function KeyboardRoom({
  top = 0,
  style,
  children,
}: {
  /** What stands above it on the screen, which it cannot measure by itself. */
  top?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={top}
      style={[{ flex: 1 }, style]}
    >
      {children}
    </KeyboardAvoidingView>
  );
}
