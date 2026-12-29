"use no memo";
// See `parts.tsx`: the widget library works outside React.

import { leftFace, monthFace, wealthFace } from "@finance/core/widget-faces";
import type { WidgetInfo } from "react-native-android-widget";

import { LeftWidget } from "./LeftWidget";
import { MonthWidget } from "./MonthWidget";
import {
  keptMonth,
  keptWealth,
  widgetSetting,
  type WidgetRead,
} from "./reads";
import { WealthWidget } from "./WealthWidget";

/**
 * The widgets there are, by the name each has in `app.json`, and the read it
 * is drawn from. « Figure » is « Il vous reste »: it was the only one until
 * December 2026, and a widget already on a home screen is found by its name.
 */
export const WIDGET_READ: Record<string, WidgetRead> = {
  Figure: "month",
  Month: "month",
  Wealth: "wealth",
};

/** One widget as it is to be drawn now, from what the phone keeps. */
export async function drawn(
  { widgetName, width, height }: WidgetInfo,
  { reading }: { reading: boolean },
) {
  const setting = await widgetSetting(reading);
  const size = { width, height };
  switch (widgetName) {
    case "Month":
      return (
        <MonthWidget face={monthFace(await keptMonth(), setting)} {...size} />
      );
    case "Wealth":
      return (
        <WealthWidget
          face={wealthFace(await keptWealth(), setting)}
          {...size}
        />
      );
    default:
      return (
        <LeftWidget face={leftFace(await keptMonth(), setting)} {...size} />
      );
  }
}
