import type { WidgetTaskHandlerProps } from "react-native-android-widget";

import { rereadFigures } from "./reads";
import { drawn, WIDGET_READ } from "./widgets";

/**
 * Android's calls to the widgets, with no screen of the app open: when one is
 * put on the home screen and every half hour after (`updatePeriodMillis` in
 * `app.json`). It is drawn at once with what the phone keeps, so it is never
 * an empty box, then again once its figure is read anew — the bank's sync or
 * the web may have moved it. On a resize it is only drawn again, and so it is
 * after the first tap, which tells the library the room there really is. The
 * taps open `pluclair://` addresses themselves and never reach here.
 */
export async function widgetTaskHandler({
  widgetAction,
  widgetInfo,
  renderWidget,
}: WidgetTaskHandlerProps): Promise<void> {
  switch (widgetAction) {
    case "WIDGET_ADDED":
    case "WIDGET_UPDATE":
      renderWidget(await drawn(widgetInfo, { reading: true }));
      await rereadFigures([WIDGET_READ[widgetInfo.widgetName] ?? "month"]);
      renderWidget(await drawn(widgetInfo, { reading: false }));
      return;
    case "WIDGET_RESIZED":
      renderWidget(await drawn(widgetInfo, { reading: false }));
      return;
    default:
      return;
  }
}
