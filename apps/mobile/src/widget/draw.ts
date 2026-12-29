import { todayIsoLocal } from "@finance/core/constants";
import {
  getWidgetInfo,
  requestWidgetUpdate,
} from "react-native-android-widget";

import { keptMonth, keptWealth, rereadFigures } from "./reads";
import { drawn, WIDGET_READ } from "./widgets";

async function drawAll(reading: boolean): Promise<void> {
  for (const widgetName of Object.keys(WIDGET_READ)) {
    await requestWidgetUpdate({
      widgetName,
      renderWidget: (info) => drawn(info, { reading }),
    });
  }
}

/**
 * Draw the home-screen widgets again: at once with what the phone keeps — the
 * privacy blur must not wait for the network — then with the figures read
 * anew, when the data under them changed or they are not today's. Only what
 * a widget on the home screen shows is read. Answers whether the figures are
 * up to date. Loaded by `update.android.ts`, only in a build that has the
 * widgets.
 */
export async function drawWidgets({
  reread,
}: {
  reread: boolean;
}): Promise<boolean> {
  const placed = new Set(
    (
      await Promise.all(
        Object.entries(WIDGET_READ).map(async ([name, read]) =>
          (await getWidgetInfo(name)).length > 0 ? [read] : [],
        ),
      )
    ).flat(),
  );
  const today = todayIsoLocal();
  const old =
    (placed.has("month") && (await keptMonth())?.readOn !== today) ||
    (placed.has("wealth") && (await keptWealth())?.readOn !== today);
  if (!reread && !old) {
    await drawAll(false);
    return true;
  }
  await drawAll(true);
  // Asked for with nothing placed too: signed out, the figures are forgotten.
  const read = await rereadFigures([...placed]);
  await drawAll(false);
  return read;
}
