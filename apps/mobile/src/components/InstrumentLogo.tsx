import { useState } from "react";
import { Image, View } from "react-native";

import { isBitcoinSymbol } from "@finance/core/crypto-holdings";
import { instrumentLogoUrls } from "@finance/core/market/logo";

import { CategoryGlyph } from "@/components/CategoryIcon";
import { BITCOIN_MARK } from "@/lib/bitcoin-mark";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * A holding's own mark — the company's or the fund issuer's logo, as the
 * web's `InstrumentLogo` shows it — on a white disc, since brand marks are
 * drawn for a light ground. Brand marks 404 often, so each place it may be
 * is tried in turn, and the category's icon stands in once none has it.
 */
export function InstrumentLogo({
  symbol,
  isin,
  name,
  fallbackIcon,
  size = 32,
  ink,
}: {
  symbol: string | null;
  isin: string | null;
  name: string;
  fallbackIcon: string | null;
  /** The disc's width, in points. */
  size?: number;
  /** The ink of a page's own ground, for the icon that stands in. */
  ink?: string;
}) {
  const colors = useThemeColors();
  // A PNG: the CDN's default SVG is something `Image` cannot draw.
  const urls = instrumentLogoUrls({ symbol, isin, name }, { size: 128 });
  // What failed, rather than how many did: another holding's marks, or an
  // ISIN found since, are then tried without anything to reset.
  const [failed, setFailed] = useState<readonly string[]>([]);
  const uri = urls.find((url) => !failed.includes(url));
  const disc = { width: size, height: size, borderRadius: size / 2 };

  // Bitcoin carries the app's own mark: a whole disc, nothing to crop.
  if (isBitcoinSymbol(symbol)) {
    return (
      <Image
        source={BITCOIN_MARK}
        style={disc}
        accessibilityIgnoresInvertColors
      />
    );
  }

  if (!uri) {
    return (
      <View
        className="items-center justify-center bg-well"
        style={[disc, ink ? { backgroundColor: `${ink}1f` } : null]}
      >
        <CategoryGlyph
          // A line of its own has no category, and is an investment still.
          icon={fallbackIcon ?? "trend-up"}
          color={ink ?? colors.foreground}
          size={Math.round(size * 0.55)}
        />
      </View>
    );
  }

  return (
    <View
      className="items-center justify-center overflow-hidden bg-white"
      style={disc}
    >
      <Image
        key={uri}
        source={{ uri }}
        // A touch larger than the disc, as on the web: most marks carry a
        // margin of their own.
        style={{ width: size * 1.25, height: size * 1.25 }}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        onError={() => setFailed((gone) => [...gone, uri])}
      />
    </View>
  );
}
