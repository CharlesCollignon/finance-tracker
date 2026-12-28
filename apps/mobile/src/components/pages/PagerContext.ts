import { createContext, useContext } from "react";
import type { PanGesture } from "react-native-gesture-handler";

/** What a page is given by the pager that holds it. */
export interface PageFrame {
  width: number;
  /** The page's height: the screen's, less the dock. */
  height: number;
  /** Under the status bar. */
  top: number;
}

/**
 * The drag that turns the pages. Something on a page that wants a sideways
 * finger for itself — a curve to read, a row to pull — blocks this one.
 */
export const PagerGesture = createContext<PanGesture | null>(null);

export function usePagerGesture(): PanGesture | null {
  return useContext(PagerGesture);
}
