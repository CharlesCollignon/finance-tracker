import { Pressable, Text as RNText, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DESIGNS, type Design } from "@finance/core/designs";
import { PHONE_PALETTES } from "@finance/core/phone-palettes";

import { Text } from "@/components/ui/Text";
import { hapticSelection } from "@/lib/haptics";
import { saveDesignPreference } from "@/lib/mutations";
import { useDesign } from "@/providers/DesignProvider";
import { useLocaleContext } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { figureStyle } from "@/theme/pages";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * « Design », in the profile's « Apparence » section. A tap redraws the app
 * in that design at once (every screen remounts, see `app/_layout.tsx`),
 * then writes the row so the web follows.
 */
export function DesignPicker() {
  const { design, setDesign } = useDesign();
  const { locale, t } = useLocaleContext();
  const { toast } = useToast();
  const colors = useThemeColors();

  function choose(next: Design) {
    if (next === design) {
      return;
    }
    void hapticSelection();
    setDesign(next);
    void saveDesignPreference(next, locale).then((result) => {
      if (result.error) {
        toast(result.error, "error");
      }
    });
  }

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("design.settingLabel")}
      className="flex-row flex-wrap gap-3 p-3"
    >
      {DESIGNS.map((id) => {
        const palette = PHONE_PALETTES[id];
        const selected = id === design;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${t(`design.${id}.name`)}, ${t(`mix.colours.${id}`)}`}
            onPress={() => choose(id)}
            className="gap-2 rounded-card p-1.5 active:opacity-70"
            style={{
              width: "47%",
              flexGrow: 1,
              borderWidth: 2,
              borderColor: selected ? colors.primary : "transparent",
            }}
          >
            {/* Mois, small, in that design's own colours, whatever the
                screen around it is in. */}
            <View
              style={{
                height: 108,
                borderRadius: 18,
                overflow: "hidden",
                backgroundColor: palette.month.ground,
              }}
            >
              <RNText
                numberOfLines={1}
                style={[figureStyle(34), { color: palette.month.ink, padding: 12 }]}
              >
                1 184 €
              </RNText>
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 44,
                  borderTopLeftRadius: 14,
                  borderTopRightRadius: 14,
                  backgroundColor: palette.sheet.ground,
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    right: 10,
                    top: 10,
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: palette.action.ground,
                  }}
                />
              </View>
            </View>
            <View className="flex-row items-center justify-between px-1">
              <Text className="text-sm font-semibold">
                {t(`design.${id}.name`)}
              </Text>
              {selected ? (
                <Ionicons
                  name="checkmark"
                  size={ICON.md}
                  color={colors.primary}
                />
              ) : null}
            </View>
            <Text variant="muted" className="px-1 pb-1 text-xs">
              {t(`mix.colours.${id}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
