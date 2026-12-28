import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * The dock's height above the bottom inset: the « + » is 64, with room either
 * side. One height at every text size — its three names stop growing before
 * they would need more.
 */
export const DOCK_HEIGHT = 84;

/**
 * How far fixed chrome is allowed to grow with the system text size.
 *
 * Body copy scales without a ceiling — that is the point of Dynamic Type — but
 * a bar built to a constant height cannot, and clipping its labels is worse
 * than bounding them. So the bar grows with the setting up to this multiple and
 * stops, rather than staying at one height and cropping.
 */
export const CHROME_MAX_FONT_SCALE = 1.4;

/** The system text scale, bounded for use in chrome heights. Reactive. */
export function useChromeFontScale() {
  const { fontScale } = useWindowDimensions();
  return Math.min(fontScale, CHROME_MAX_FONT_SCALE);
}

/**
 * Bottom padding a scrolling screen needs so its last row clears the dock,
 * which is laid over the content rather than beside it.
 */
export function useTabBarClearance(extra = 24) {
  const insets = useSafeAreaInsets();
  return DOCK_HEIGHT + insets.bottom + extra;
}
