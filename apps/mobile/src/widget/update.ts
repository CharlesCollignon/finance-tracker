/**
 * The home-screen widgets are Android's (`update.android.ts`); on iOS and the
 * web there is nothing to draw.
 */
export async function updateWidgets(_options: {
  reread: boolean;
}): Promise<boolean> {
  return true;
}
