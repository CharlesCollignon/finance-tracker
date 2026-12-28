import { useCallback, useMemo } from "react";
import { View } from "react-native";
import { capitalised, formatMonthLabel } from "@finance/core/constants";
import type { Surface } from "@finance/core/phone-palettes";
import type { WealthPart, WealthPoint } from "@finance/core/wealth-history";

import { Curve } from "@/components/pages/Curve";
import { Text } from "@/components/ui/Text";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { PAGE } from "@/theme/pages";

const HEIGHT = 136;

/**
 * What one card of the pile has been worth, at the head of what it holds.
 * The card's own figure follows the finger, and the words over the line say
 * which month it is the figure of.
 */
export function PartCurve({
  part,
  past,
  read,
  onRead,
  surface,
  width,
  name,
  reading,
}: {
  part: WealthPart;
  past: readonly WealthPoint[];
  /** The point under the finger, counted along `past`. */
  read: number | null;
  onRead: (index: number | null) => void;
  surface: Surface;
  width: number;
  name: string;
  /** The card's figure as it stands, for a screen reader. */
  reading: string;
}) {
  const t = useT();
  const locale = useLocale();
  // From the first month it is known in: the line has nothing before it.
  const from = past.findIndex((point) => point[part] !== null);
  const values = useMemo(
    () => (from < 0 ? [] : past.slice(from).map((point) => point[part] ?? 0)),
    [past, part, from],
  );
  const follow = useCallback(
    (index: number | null) => onRead(index === null ? null : index + from),
    [onRead, from],
  );
  if (values.length < 2) {
    return null;
  }

  const month = (on: string) =>
    formatMonthLabel(Number(on.slice(0, 4)), Number(on.slice(5, 7)), locale);
  const when =
    read === null
      ? t("mix.since", { month: month(past[from]!.on) })
      : read === past.length - 1
        ? t("mix.today")
        : capitalised(month(past[read]!.on));
  return (
    <View style={{ paddingBottom: 6, gap: 4 }}>
      <Text
        style={{
          paddingHorizontal: PAGE.gutter,
          fontSize: 16,
          lineHeight: 22,
          color: surface.soft,
        }}
      >
        {when}
      </Text>
      <Curve
        values={values}
        known={values.length - 1}
        width={width}
        height={HEIGHT}
        ink={surface.ink}
        active={read === null ? null : Math.max(0, read - from)}
        onActive={follow}
        label={name}
        reading={`${reading}. ${when}`}
      />
    </View>
  );
}
