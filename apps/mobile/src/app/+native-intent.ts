/**
 * Where a link from outside the app lands: a file shared to Pluclair from
 * another app (« Partager vers Pluclair », `expo-sharing`) opens the import
 * with it; a home-screen widget opens one of the three pages by its name
 * (`pluclair://page/wealth`), which are one screen; everything else goes
 * where it says.
 */
export function redirectSystemPath({
  path,
}: {
  path: string;
  initial: boolean;
}): string {
  try {
    const { hostname, pathname } = new URL(path);
    if (hostname === "expo-sharing") {
      return "/import?shared=1";
    }
    if (hostname === "page") {
      return `/?page=${pathname.slice(1)}`;
    }
  } catch {
    // Not a URL with a host: an in-app path, as it is.
  }
  return path;
}
