import { View } from "react-native";
import { type Href, useRouter } from "expo-router";
import Animated from "react-native-reanimated";

import { Button } from "@/components/ui/Button";
import { NumberedStep } from "@/components/ui/NumberedStep";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { FADE_IN } from "@/components/motion/fade";

/** Where the invitation leads: Profile, with the connect row open. */
const CONNECT_HREF = "/profile?ai=connect";

const STEPS = [
  { title: "aiAccount.step1Title", body: "aiAccount.step1Body" },
  { title: "aiAccount.step2Title", body: "aiAccount.step2Body" },
  { title: "aiAccount.step3Title", body: "aiAccount.step3Body" },
] as const;

/**
 * The three steps to having an AI write in Pluclair — an OpenRouter account,
 * a few euros of credit there, a model. The web's twin is `AiSetupSteps` in
 * `components/finance/ConnectAiInvite.tsx`.
 */
export function AiSetupSteps() {
  const t = useT();
  return (
    <View className="gap-5">
      {STEPS.map((step, index) => (
        <NumberedStep
          key={step.title}
          number={index + 1}
          title={t(step.title)}
          body={t(step.body)}
        />
      ))}
    </View>
  );
}

/**
 * Where an AI would write, for someone with no AI account connected: the
 * way to connect one. `card` where the read or the questions would be;
 * `line` beside other controls. The web's twin is `ConnectAiInvite`.
 */
export function ConnectAiInvite({
  variant = "line",
}: {
  variant?: "line" | "card";
}) {
  const t = useT();
  const router = useRouter();
  const go = () => {
    router.push(CONNECT_HREF as Href);
  };

  if (variant === "line") {
    return (
      <Button
        variant="secondary"
        className="self-start"
        label={t("aiAccount.ctaButton")}
        accessibilityRole="link"
        onPress={go}
      />
    );
  }

  return (
    <Animated.View
      entering={FADE_IN}
      className="gap-6 rounded-card bg-well p-card"
    >
      <View className="gap-1">
        <Text className="text-xl font-semibold">{t("aiAccount.ctaTitle")}</Text>
        <Text variant="muted" className="text-base">
          {t("aiAccount.ctaBody")}
        </Text>
      </View>
      <AiSetupSteps />
      <Button label={t("aiAccount.ctaButton")} size="lg" onPress={go} />
    </Animated.View>
  );
}
