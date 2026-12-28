import { useState } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";

import { resolveMessage } from "@finance/core/i18n/t";

import { percent, SplitEditor } from "@/components/space/SplitEditor";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { setPropertyShare } from "@/lib/properties";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { useThemeColors } from "@/theme/useThemeColors";
import { FADE_IN, FADE_OUT } from "@/components/motion/fade";

/** What the screen knows of a home owned through the space. */
export interface JointDeedView {
  /** The reader's part of the deed. */
  mine: number;
  selfName: string;
  partnerName: string;
}

/** A disc as large as the part it stands for, with room for its initial. */
function discSize(part: number): number {
  return Math.round(36 + part * 20);
}

/**
 * « Parts de l'acte », on a home the space owns (6c): who owns what of it,
 * two discs sized by their part, and each partner's net worth counting
 * theirs. Set once, from either side. The web's twin is `JointDeed.tsx`
 * beside the property page.
 */
export function JointDeed({
  propertyId,
  deed,
}: {
  propertyId: string;
  deed: JointDeedView;
}) {
  const t = useT();
  const colors = useThemeColors();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function save(share: number) {
    setPending(true);
    const result = await setPropertyShare(propertyId, share);
    setPending(false);
    toast(
      resolveMessage(t, result.error ?? t("profile.saved")),
      result.error ? "error" : "success",
    );
    if (!result.error) {
      setOpen(false);
    }
  }

  const people = [
    { name: deed.selfName, part: deed.mine, mine: true },
    { name: deed.partnerName, part: 1 - deed.mine, mine: false },
  ];
  const widest = Math.max(...people.map((person) => discSize(person.part)));

  return (
    <Section
      title={t("property.deedRow")}
      action={
        <Button
          label={t(open ? "common.close" : "property.deedEdit")}
          variant="secondary"
          size="sm"
          onPress={() => setOpen((current) => !current)}
        />
      }
    >
      <View className="flex-row flex-wrap items-center gap-x-8 gap-y-3">
        {people.map((person, index) => {
          const size = discSize(person.part);
          return (
            <Animated.View
              key={`${index}-${person.name}`}
              entering={FADE_IN}
              className="flex-row items-center gap-3"
            >
              {/* As wide for both: the names stay in one column. */}
              <View
                importantForAccessibility="no"
                style={{ width: widest, alignItems: "center" }}
              >
                <View
                  style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: person.mine
                      ? colors.foreground
                      : colors.muted,
                  }}
                >
                  <Text
                    className="font-sans text-sm font-semibold"
                    style={{
                      color: person.mine ? colors.background : colors.foreground,
                    }}
                  >
                    {(person.name.trim()[0] ?? "?").toUpperCase()}
                  </Text>
                </View>
              </View>
              <View>
                <Text className="font-semibold">{percent(person.part)}</Text>
                <Text variant="muted">{person.name}</Text>
              </View>
            </Animated.View>
          );
        })}
      </View>
      {open ? (
        <Animated.View entering={FADE_IN} exiting={FADE_OUT}>
          <SplitEditor
            initial={deed.mine}
            partnerName={deed.partnerName}
            hint={t("property.deedHint")}
            pending={pending}
            onSave={(share) => void save(share)}
          />
        </Animated.View>
      ) : null}
    </Section>
  );
}
