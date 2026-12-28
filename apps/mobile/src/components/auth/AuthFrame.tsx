import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Orb } from "@/components/Orb";
import { KeyboardRoom } from "@/components/ui/KeyboardRoom";
import { Text } from "@/components/ui/Text";
import { PAGE } from "@/theme/pages";
import { COLORS } from "@/theme/tokens";

/**
 * The mark and the name: as large as they are anywhere where nothing is
 * asked, smaller over a form, which has to be seen whole.
 */
export function AuthMark({ small = false }: { small?: boolean }) {
  return (
    <View className="items-center gap-3">
      <Orb size={small ? "hero" : "login"} />
      <Text className="font-logo text-4xl text-foreground">Pluclair</Text>
    </View>
  );
}

/**
 * What every way in stands on: the mark, a name for the screen, and what is
 * asked under it. In the middle while it fits, scrolled where it does not: a
 * short phone, large text, the keyboard up.
 */
export function AuthFrame({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar style="light" />
      <KeyboardRoom>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: PAGE.gutter,
            paddingTop: insets.top + 24,
            paddingBottom: insets.bottom + 24,
            gap: 32,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthMark small />
          <View className="gap-6">
            <Text
              accessibilityRole="header"
              variant="title"
              className="text-center"
            >
              {title}
            </Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardRoom>
    </View>
  );
}

/** What went wrong, where the eye is: over the button that was pressed. */
export function AuthError({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="text-center text-destructive"
    >
      {children}
    </Text>
  );
}
