import { useState } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import Ionicons from "@expo/vector-icons/Ionicons";

import { todayIsoLocal } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { spaceBalanceIsEmpty } from "@finance/core/space-balance";
import {
  createSpace,
  createSpaceInvite,
  leaveSpace,
  renameSpace,
  setMyShare,
} from "@finance/data/spaces";

import { PageRow } from "@/components/pages/parts";
import { EntrySheet, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Section } from "@/components/ui/Section";
import { TileRow } from "@/components/ui/TileRow";
import { Text } from "@/components/ui/Text";
import { percent, SplitEditor } from "@/components/space/SplitEditor";
import { useRefreshable } from "@/hooks/useRefreshable";
import { MASK } from "@/lib/blur-text";
import { getSpaceBalance } from "@/lib/queries";
import { exportSpaceRows, inviteUrl, sendInvite } from "@/lib/space";
import { supabase } from "@/lib/supabase";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useToast } from "@/providers/ToastProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";
import { FADE_IN, FADE_OUT } from "@/components/motion/fade";

type OpenRow = "spaceName" | "share" | "leave" | null;

/**
 * « Espace commun » in Profile, as on the web: make the space, send the link
 * that brings the partner in, name it, and leave it with its rows in hand.
 *
 * The two discs are the space — you alone with an empty seat
 * while nobody has joined, then the two of you overlapping. They fade in
 * once and rest.
 */
export function SpaceSection({ selfName }: { selfName: string }) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const { userId, space, setJoint } = useOwner();
  const [open, setOpen] = useState<OpenRow>(null);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(space?.name ?? "");

  const partner =
    space?.members.find((member) => member.userId !== userId) ?? null;
  const myPart =
    space?.members.find((member) => member.userId === userId)?.share ?? 0.5;
  const stage = !space ? "empty" : partner ? "together" : "waiting";
  const format = useFormatCurrency();
  const { hidden } = usePrivacy();

  // « Équilibre » since the space began (078), for its row below.
  const { data: balance } = useRefreshable(
    async () =>
      space && partner
        ? await getSpaceBalance(space, "1970-01-01", todayIsoLocal()).catch(
            () => null,
          )
        : null,
    [space?.id, partner?.userId],
    { reads: ["transactions", "preferences"] },
  );

  function say(result: { error?: string; message?: string }, fallback?: string) {
    const text = result.error ?? result.message ?? fallback;
    if (text) {
      toast(resolveMessage(t, text), result.error ? "error" : "success");
    }
  }

  async function run(work: () => Promise<void>) {
    setPending(true);
    try {
      await work();
    } catch {
      toast(t("errors.couldNotSave"), "error");
    } finally {
      setPending(false);
    }
  }

  const create = () =>
    run(async () => {
      say(await createSpace(supabase));
    });

  const invite = () =>
    run(async () => {
      if (!space) {
        return;
      }
      const result = await createSpaceInvite(supabase, space.id);
      if (!result.success) {
        say(result);
        return;
      }
      const url = inviteUrl(result.token);
      if (url) {
        await sendInvite(url, t("space.inviteShareText"));
      }
    });

  const rename = () =>
    run(async () => {
      if (!space) {
        return;
      }
      const result = await renameSpace(supabase, space.id, name);
      say(result, t("profile.saved"));
      if (result.success) {
        setOpen(null);
      }
    });

  const saveShare = (share: number) =>
    run(async () => {
      if (!space) {
        return;
      }
      const result = await setMyShare(supabase, space.id, share);
      say(result, t("profile.saved"));
      if (result.success) {
        setOpen(null);
      }
    });

  const exportRows = () =>
    run(async () => {
      if (!space) {
        return;
      }
      const count = await exportSpaceRows(space.id, space.name, locale);
      if (count === 0) {
        toast(t("ledger.exportNothing"), "error");
      }
    });

  const leave = () =>
    run(async () => {
      if (!space) {
        return;
      }
      const result = await leaveSpace(supabase, space.id);
      say(result);
      if (result.success) {
        setJoint(false);
        setOpen(null);
      }
    });

  return (
    <Section title={t("space.section")} detail={t("space.footer")}>
      <View className="gap-3">
        <Pair self={selfName} partner={partner?.name ?? null} />
        <Animated.View
          key={stage}
          entering={FADE_IN}
          className="gap-0.5"
        >
          <Text className="font-semibold">
            {space ? space.name : t("space.emptyTitle")}
          </Text>
          <Text variant="muted">
            {stage === "empty"
              ? t("space.emptyBody")
              : stage === "waiting"
                ? t("space.waitingBody")
                : t("space.togetherBody", { name: partner!.name })}
          </Text>
        </Animated.View>
      </View>
      {stage === "empty" ? (
        <Button
          label={t("space.create")}
          variant="secondary"
          disabled={pending}
          onPress={() => void create()}
        />
      ) : null}
      {stage === "waiting" ? (
        <Button
          label={t("space.invite")}
          variant="secondary"
          icon="share-outline"
          disabled={pending}
          onPress={() => void invite()}
        />
      ) : null}

      {space && partner && balance ? (
        <PageRow
          surface={PHONE_PALETTE.sheet}
          name={t("space.balanceRow")}
          detail={`${
            spaceBalanceIsEmpty(balance)
              ? t("space.balanceNothing")
              : balance.settle
                ? t("space.balanceSettle", {
                    name: balance.settle.name,
                    amount: hidden ? MASK : format(balance.settle.amount),
                  })
                : t("space.balanceEven")
          }\n${t("space.balanceSince")}`}
        />
      ) : null}
      {space ? (
        <View className="gap-2">
          <TileRow
            name={t("space.name")}
            value={space.name}
            onPress={() => {
              setName(space.name);
              setOpen("spaceName");
            }}
          />
          <TileRow
            name={t("space.shareRow")}
            value={t("mix.shareOfTwo", {
              mine: percent(myPart),
              theirs: percent(1 - myPart),
            })}
            onPress={() => setOpen("share")}
          />
          <TileRow name={t("space.leave")} onPress={() => setOpen("leave")} />
        </View>
      ) : null}

      {space && open === "spaceName" ? (
        <EntrySheet
          title={t("space.name")}
          closeLabel={t("common.close")}
          onClose={() => setOpen(null)}
          footer={
            <SaveButton
              label={pending ? t("profile.saving") : t("profile.save")}
              disabled={pending || name.trim() === ""}
              onPress={() => void rename()}
            />
          }
        >
          <View className="pb-2 pt-1">
            <Input
              value={name}
              onChangeText={setName}
              accessibilityLabel={t("space.name")}
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={() => void rename()}
            />
          </View>
        </EntrySheet>
      ) : null}
      {space && open === "share" ? (
        <EntrySheet
          title={t("space.shareRow")}
          closeLabel={t("common.close")}
          onClose={() => setOpen(null)}
        >
          <View className="pb-2 pt-1">
            <SplitEditor
              initial={myPart}
              partnerName={partner?.name ?? t("space.partner")}
              hint={t("space.shareHint")}
              pending={pending}
              onSave={(share) => void saveShare(share)}
            />
          </View>
        </EntrySheet>
      ) : null}
      {space && open === "leave" ? (
        <EntrySheet
          title={t("space.leave")}
          closeLabel={t("common.close")}
          onClose={() => setOpen(null)}
          footer={
            <Button
              label={t("space.leaveConfirm")}
              variant="danger"
              size="lg"
              disabled={pending}
              onPress={() => void leave()}
            />
          }
        >
          <View className="gap-5 pb-2 pt-1">
            <Text>
              {partner
                ? t("space.leaveBody", { name: partner.name })
                : t("space.leaveLastBody")}
            </Text>
            {/* The rows first: once out, they cannot be read. */}
            <Button
              label={t("space.export")}
              variant="secondary"
              disabled={pending}
              onPress={() => void exportRows()}
            />
          </View>
        </EntrySheet>
      ) : null}
    </Section>
  );
}

/**
 * You, and beside you your partner or the seat they will take: once there
 * are two, they overlap a little.
 */
function Pair({ self, partner }: { self: string; partner: string | null }) {
  const colors = useThemeColors();
  const disc = {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  };
  return (
    <View className="h-12 flex-row items-center" importantForAccessibility="no">
      <Animated.View
        entering={FADE_IN}
        style={[disc, { backgroundColor: colors.foreground, zIndex: 1 }]}
      >
        <Text
          className="font-sans text-lg font-semibold"
          style={{ color: colors.background }}
        >
          {(self.trim()[0] ?? "?").toUpperCase()}
        </Text>
      </Animated.View>
      {partner ? (
        <Animated.View
          key="partner"
          entering={FADE_IN}
          style={[disc, { backgroundColor: colors.muted, marginLeft: -12 }]}
        >
          <Text className="font-sans text-lg font-semibold text-foreground">
            {(partner.trim()[0] ?? "?").toUpperCase()}
          </Text>
        </Animated.View>
      ) : (
        <Animated.View
          key="seat"
          entering={FADE_IN}
          exiting={FADE_OUT}
          style={[
            disc,
            {
              marginLeft: 4,
              borderStyle: "dashed",
              borderColor: colors.mutedForeground,
            },
          ]}
        >
          <Ionicons name="add" size={ICON.lg} color={colors.mutedForeground} />
        </Animated.View>
      )}
    </View>
  );
}
