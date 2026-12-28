import { useState } from "react";
import { View, type GestureResponderEvent } from "react-native";
import { capitalised } from "@finance/core/constants";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";

export interface Bar {
  key: string;
  /** Under its bar, whole or by its initial. */
  label: string;
  /** Read out with its amount; the label when left out. */
  name?: string;
  value: number;
  /** Nothing was recorded, as against recorded as zero. */
  empty?: boolean;
}

/** Past this many, a bar has room for one letter under it. */
const NAMED = 7;
const DEFAULT_HEIGHT = 144;

/**
 * One series, a bar a month, against its own peak. A finger along them reads
 * each one out over the drawing; at rest, that line says what they are. A
 * month below nothing hangs under the line the others stand on.
 */
export function BarSeries({
  bars,
  color,
  lit,
  caption,
  height = DEFAULT_HEIGHT,
}: {
  bars: readonly Bar[];
  color: string;
  /** The month the screen is on: the others stand back. */
  lit?: string;
  /** What is said over the bars with no finger on them. */
  caption?: string;
  height?: number;
}) {
  const t = useT();
  const format = useFormatCurrency();
  const { hidden } = usePrivacy();
  const [picked, setPicked] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const shown = picked === null ? null : (bars[picked] ?? null);

  const top = Math.max(0, ...bars.map((bar) => bar.value));
  const foot = Math.min(0, ...bars.map((bar) => bar.value));
  const span = Math.max(1, top - foot);
  const zero = (top / span) * height;

  const follow = (event: GestureResponderEvent) => {
    if (width > 0) {
      const at = Math.floor((event.nativeEvent.locationX / width) * bars.length);
      setPicked(Math.min(bars.length - 1, Math.max(0, at)));
    }
  };
  const faint = (bar: Bar, index: number) =>
    picked === null ? lit !== undefined && bar.key !== lit : picked !== index;
  const said = (bar: Bar) => (bar.empty ? "—" : format(bar.value));

  return (
    <View className="gap-3">
      <View className="min-h-6 flex-row items-center justify-between gap-4">
        <Text
          variant="muted"
          className={shown ? "shrink text-foreground" : "shrink"}
        >
          {shown
            ? capitalised(shown.name ?? shown.label)
            : (caption ??
              t("categoryScreen.months", { count: bars.length }))}
        </Text>
        {shown ? (
          <PrivateAmount numberOfLines={1} className="font-semibold">
            {said(shown)}
          </PrivateAmount>
        ) : null}
      </View>
      <View
        accessible
        accessibilityLabel={
          hidden
            ? caption
            : bars
                .map((bar) => `${bar.name ?? bar.label} ${said(bar)}`)
                .join(", ")
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={follow}
        onResponderMove={follow}
        onResponderRelease={() => setPicked(null)}
        onResponderTerminate={() => setPicked(null)}
      >
        <View pointerEvents="none" className="flex-row" style={{ gap: 6 }}>
          {bars.map((bar, index) => {
            const size = bar.empty
              ? 3
              : Math.max(4, (Math.abs(bar.value) / span) * height);
            return (
              <View key={bar.key} className="min-w-0 flex-1 items-center gap-2">
                <View className="w-full" style={{ height }}>
                  <View
                    className={bar.empty ? "bg-hairline-strong" : undefined}
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: bar.value < 0 ? zero : Math.max(0, zero - size),
                      height: size,
                      borderRadius: Math.min(6, size / 2),
                      backgroundColor: bar.empty ? undefined : color,
                      opacity: faint(bar, index) ? 0.4 : 1,
                    }}
                  />
                </View>
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.1}
                  className={
                    faint(bar, index)
                      ? "text-xs text-muted-foreground"
                      : "text-xs text-foreground"
                  }
                >
                  {bars.length > NAMED
                    ? bar.label.charAt(0).toUpperCase()
                    : capitalised(bar.label)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}
