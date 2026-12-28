import { isinInSymbol } from "./isin";

const LOGO_CDN = "https://assets.parqet.com/logos";

/**
 * The marks of the houses whose funds are held in France, each under the
 * ISIN of one of theirs. Their funds all wear the same one, so a line typed
 * by hand ("Amundi PEA Monde") has it without a symbol or an ISIN.
 */
const HOUSES: readonly [word: RegExp, isin: string][] = [
  [/\b(amundi|lyxor)\b/i, "LU1681043599"],
  [/\bishares\b/i, "IE00B4L5Y983"],
  [/\bvanguard\b/i, "IE00BK5BQT80"],
  [/\bbnp paribas easy\b/i, "FR0011550185"],
  [/\bxtrackers\b/i, "IE00BJ0KDQ92"],
  [/\binvesco\b/i, "IE00B579F325"],
  [/\b(spdr|state street)\b/i, "IE00B6YX5D40"],
  [/\bvaneck\b/i, "IE00BMC38736"],
  [/\bwisdomtree\b/i, "IE00BLRPRL42"],
  [/\bfidelity\b/i, "IE00BYX5NX33"],
  [/\bubs\b/i, "LU0950674332"],
  [/\bhsbc\b/i, "IE00B5KQNG97"],
  [/\bjp ?morgan\b/i, "IE00BF4G6Y48"],
  [/\bcarmignac\b/i, "FR0010148981"],
];

/**
 * Where a holding's own mark may be, in the order to try them: its ISIN,
 * which the CDN knows best; its symbol (AAPL, MC.PA); then its fund house's.
 *
 * The CDN answers with an SVG by default, which a browser draws and React
 * Native's `Image` cannot decode: on the phone every mark failed to load
 * and fell back to the category's icon. Asked for a PNG, it renders one at
 * the size given — the phone asks for 128 px, crisp on its 40-point disc at
 * 3x.
 */
export function instrumentLogoUrls(
  holding: { symbol: string | null; isin?: string | null; name: string },
  raster?: { size: number },
): string[] {
  const symbol = holding.symbol?.trim() || null;
  const written = isinInSymbol(symbol);
  const isin = holding.isin?.trim() || written;
  const house = HOUSES.find(([word]) => word.test(holding.name))?.[1];

  const paths = [
    isin && `isin/${encodeURIComponent(isin)}`,
    symbol && !written && `symbol/${encodeURIComponent(symbol)}`,
    house && `isin/${house}`,
  ].filter((path) => typeof path === "string" && path !== "");

  const suffix = raster ? `?format=png&size=${raster.size}` : "";
  return [...new Set(paths)].map((path) => `${LOGO_CDN}/${path}${suffix}`);
}
