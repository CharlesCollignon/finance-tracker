import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * The dock's height above the bottom inset: the « + » is 64, with room either
 * side. One height at every text size — its three names stop growing before
 * they would need more.
 */
export const DOCK_HEIGHT = 84;

/**
 * Bottom padding a scrolling screen needs so its last row clears the dock,
 * which is laid over the content rather than beside it.
 */
export function useTabBarClearance(extra = 24) {
  const insets = useSafeAreaInsets();
  return DOCK_HEIGHT + insets.bottom + extra;
}
