import { useEffect } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { ConnectAiInvite } from "@/components/ConnectAiInvite";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { useThemeColors } from "@/theme/useThemeColors";
import { FADE_IN } from "@/components/motion/fade";

/** The page's height the reading line travels, in points. */
const PAGE = 64;

/** A page being read: a line going down it and back, still under reduced motion. */
function Reading() {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const at = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    at.set(withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(at);
  }, [at, reduceMotion]);
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: 8 + at.get() * (PAGE - 16) }] }));

  return (
    <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-card bg-well">
      <Ionicons name="document-text-outline" size={40} color={colors.mutedForeground} />
      <Animated.View
        style={[{ position: "absolute", top: 0, left: 8, right: 8, height: 2, borderRadius: 1, backgroundColor: colors.primary }, line]}
      />
    </View>
  );
}

/**
 * A statement Pluclair cannot take the text out of — a scan, a photo, a
 * screenshot, a PDF it did not recognise — and the offer to have the
 * person's own AI account read it with Mistral: what is sent where, and
 * kept by no one, said before the one button that sends it, for this file
 * only. Without an AI account, the way to connect one. The web's twin is
 * `components/finance/statements/ScanOffer.tsx`.
 */
export function ScanOffer({
  reason,
  aiAccount,
  scanning,
  onScan,
}: {
  reason: string;
  aiAccount: boolean;
  scanning: boolean;
  onScan: () => void;
}) {
  const t = useT();
  const reduceMotion = useReducedMotion();

  if (scanning) {
    return (
      <View accessibilityRole="progressbar" accessibilityLabel={t("statements.scanning")} className="items-center gap-5 py-10">
        <Reading />
        <View className="items-center gap-1">
          <Text className="text-xl font-semibold">{t("statements.scanning")}</Text>
          <Text variant="muted" className="text-center text-base">
            {t("statements.scanningHint")}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="gap-6">
      <Text accessibilityRole="header" className="text-2xl font-semibold">
        {reason}
      </Text>
      {aiAccount ? (
        <Animated.View
          entering={reduceMotion ? undefined : FADE_IN}
          className="gap-5 rounded-card bg-well p-card"
        >
          <View className="gap-1">
            <Text className="text-xl font-semibold">{t("statements.scanTitle")}</Text>
            <Text className="text-base">{t("statements.scanBody")}</Text>
            <Text variant="muted" className="pt-1">
              {t("statements.scanCost")}
            </Text>
          </View>
          <Button label={t("statements.scanGo")} size="lg" icon="sparkles" onPress={onScan} />
        </Animated.View>
      ) : (
        <View className="gap-4">
          <Text variant="muted" className="text-base">
            {t("statements.scanNoAccountBody")}
          </Text>
          <ConnectAiInvite />
        </View>
      )}
    </View>
  );
}
