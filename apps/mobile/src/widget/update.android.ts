import { hasWidget } from "./native";

/**
 * Draw the home-screen widgets again (`draw.ts`), reading their figures anew
 * first when asked; false when they could not be read. Nothing in a build
 * without the widgets, such as Expo Go: `draw.ts` is required only then, so
 * the library is never loaded there.
 */
export async function updateWidgets(options: {
  reread: boolean;
}): Promise<boolean> {
  if (!hasWidget) {
    return true;
  }
  const { drawWidgets } = await import("./draw");
  return drawWidgets(options);
}
