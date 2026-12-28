import { useRef, useState, type ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text as RNText,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrivateAmount } from "@/components/PrivateAmount";
import { KeyboardRoom } from "@/components/ui/KeyboardRoom";
import { Press } from "@/components/ui/Press";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { figureSize, figureStyle, PAGE } from "@/theme/pages";
import { FIGURE_FACE, ICON, TRIM } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

import { withAlpha } from "../add/kind-ink";
import { SheetDragHandle, SheetPanel } from "@/components/ui/SheetDrag";

/**
 * The frame every entry sheet shares since November 2026 — Ajouter, and
 * the sheets that edit an operation, a recurring entry or a position: a
 * panel from the bottom, a title and a close button, a scrolling body, and a
 * footer that stays put so the action is always one reach away. Its margin is
 * the screens' own.
 */
export function EntrySheet({
  visible = true,
  onClose,
  title,
  closeLabel,
  footer,
  onBack,
  backLabel,
  scrollKey,
  header,
  tall = false,
  children,
}: {
  visible?: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  /** A step back inside the sheet, drawn as a chevron before the title. */
  onBack?: () => void;
  backLabel?: string;
  /** Changing it starts the body again at the top: a new step. */
  scrollKey?: string;
  /** Under the title and above what scrolls: a search box, a set of kinds. */
  header?: ReactNode;
  /** As high as it goes, whatever it holds: a list that a search shortens. */
  tall?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const foot = Math.max(24, insets.bottom + 12);
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onBack ?? onClose}
    >
      <KeyboardRoom
        style={{
          justifyContent: "flex-end",
          backgroundColor: SHEET_VEIL,
        }}
      >
        <Pressable
          className="flex-1"
          accessibilityLabel={closeLabel}
          onPress={onClose}
        />
        <SheetPanel
          onClose={onClose}
          style={tall ? { height: "88%" } : { maxHeight: "92%" }}
          className="overflow-hidden rounded-t-sheet bg-card"
        >
          <SheetHead
            title={title}
            closeLabel={closeLabel}
            onClose={onClose}
            onBack={onBack}
            backLabel={backLabel}
          />
          {header ? (
            <View
              style={{
                paddingHorizontal: PAGE.gutter,
                paddingTop: 4,
                paddingBottom: 14,
                gap: 12,
              }}
            >
              {header}
            </View>
          ) : null}
          <ScrollView
            key={scrollKey}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: PAGE.gutter,
              paddingTop: header ? 0 : 4,
              paddingBottom: footer ? 20 : foot,
            }}
          >
            {children}
          </ScrollView>
          {footer ? (
            <View
              style={{
                paddingHorizontal: PAGE.gutter,
                paddingTop: 10,
                paddingBottom: foot,
              }}
            >
              {footer}
            </View>
          ) : null}
        </SheetPanel>
      </KeyboardRoom>
    </Modal>
  );
}

/** The largest a sheet sets its figure. */
const FIGURE = 60;

/** What stands between a sheet and the screen under it. */
export const SHEET_VEIL = "rgba(0,0,0,0.7)";

/**
 * The top of every sheet, and the part it is dragged by: the bar, the title
 * on the sheet's own margin, and the way out at the end of the line.
 */
export function SheetHead({
  title,
  mark,
  closeLabel,
  onClose,
  onBack,
  backLabel,
}: {
  title: string;
  /** After the title: how many have been saved. */
  mark?: ReactNode;
  closeLabel: string;
  onClose: () => void;
  onBack?: () => void;
  backLabel?: string;
}) {
  const colors = useThemeColors();
  return (
    <SheetDragHandle>
      <View className="items-center pt-2.5">
        <View className="h-1 w-9 rounded-full bg-hairline-strong" />
      </View>
      <View
        className={cn(
          "min-h-[60px] flex-row items-center justify-between gap-3 pr-6 pt-1.5",
          onBack ? "pl-3" : "pl-6",
        )}
      >
        {onBack ? (
          <Press
            accessibilityRole="button"
            accessibilityLabel={backLabel ?? title}
            onPress={onBack}
            className="h-11 w-11 items-center justify-center rounded-full"
          >
            <Ionicons
              name="chevron-back"
              size={ICON.lg}
              color={colors.foreground}
            />
          </Press>
        ) : null}
        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            className="shrink text-xl font-semibold"
          >
            {title}
          </Text>
          {mark}
        </View>
        <Press
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          hitSlop={4}
          className="h-10 w-10 items-center justify-center rounded-full bg-well"
        >
          <Ionicons name="close" size={ICON.lg} color={colors.foreground} />
        </Press>
      </View>
    </SheetDragHandle>
  );
}

/**
 * The amount as the subject of the sheet, and the field that edits it: the
 * figure in the money serif and its kind's colour, with an invisible input
 * over it that raises the number pad. A line under the figure in the same
 * colour says it is being typed into.
 */
export function FigureInput({
  value,
  onChange,
  ink,
  sign = "",
  symbol = "€",
  label,
  caption,
}: {
  /** As typed, in the reader's own shape: "42,5". */
  value: string;
  onChange: (value: string) => void;
  ink: string;
  sign?: string;
  symbol?: string;
  label: string;
  /** The line under the figure: what this amount is, said back. */
  caption?: string;
}) {
  const [focused, setFocused] = useState(false);
  const input = useRef<TextInput>(null);
  const empty = value.trim() === "";
  const color = empty ? withAlpha(ink, 0.45) : ink;

  return (
    <View className="items-center pb-1 pt-4">
      <Pressable
        accessible={false}
        onPress={() => input.current?.focus()}
        className="items-center px-4 pb-2"
      >
        <RNText
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
          style={{
            ...TRIM,
            fontFamily: FIGURE_FACE,
            fontSize: 68,
            letterSpacing: -1.3,
            color,
            fontVariant: ["tabular-nums"],
          }}
        >
          {sign ? <RNText style={{ fontSize: 38 }}>{sign}</RNText> : null}
          {empty ? "0" : value}
          <RNText style={{ fontSize: 34 }}>{` ${symbol}`}</RNText>
        </RNText>
        <View
          style={{
            height: 2,
            width: 48,
            borderRadius: 1,
            marginTop: 2,
            backgroundColor: focused ? ink : "transparent",
          }}
        />
        <TextInput
          ref={input}
          value={value}
          onChangeText={(next) => onChange(next.replace(/[^\d.,\s-]/g, ""))}
          keyboardType="decimal-pad"
          accessibilityLabel={label}
          caretHidden
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0,
          }}
        />
      </Pressable>
      {caption ? (
        <Text variant="muted" className="px-6 text-center">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * A figure that is read rather than typed — a payment still to come, a
 * position's value today — set like `FigureInput`, so a sheet that only
 * shows its money still opens on it.
 */
export function FigureValue({
  value,
  ink,
  caption,
  children,
}: {
  value: string;
  ink: string;
  caption?: string;
  /** Under the caption: a reason, a note. */
  children?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  return (
    <View className="items-center gap-1 pb-1 pt-4">
      <PrivateAmount
        numberOfLines={1}
        maxFontSizeMultiplier={1}
        style={[
          figureStyle(figureSize(value, width - PAGE.gutter * 2, FIGURE)),
          { color: ink },
        ]}
      >
        {value}
      </PrivateAmount>
      {caption ? (
        <Text variant="muted" className="px-4 text-center">
          {caption}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

/** A field with its name above it, and a hint under the name when it needs one. */
export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <View className={cn("gap-2", className)}>
      <View className="gap-0.5">
        <Text className="text-sm font-medium text-muted-foreground">
          {label}
        </Text>
        {hint ? (
          <Text variant="muted">
            {hint}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/**
 * The save button every entry sheet ends on: orange, the one primary action,
 * saying what it will do — or, greyed, what it is waiting for.
 */
export function SaveButton({
  label,
  figure,
  disabled,
  onPress,
}: {
  label: string;
  /** Set after the label in the money serif: « Enregistrer −42,50 € ». */
  figure?: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ backgroundColor: disabled ? colors.secondary : colors.primary }}
      className="min-h-14 flex-row items-center justify-center gap-2 rounded-full px-5 active:opacity-80"
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        className="font-semibold"
        style={{
          color: disabled ? colors.mutedForeground : colors.primaryForeground,
        }}
      >
        {label}
        {figure ? (
          <Text
            style={{
              color: disabled
                ? colors.mutedForeground
                : colors.primaryForeground,
              fontVariant: ["tabular-nums"],
            }}
          >
            {` ${figure}`}
          </Text>
        ) : null}
      </Text>
    </Pressable>
  );
}

/**
 * Removing what the sheet holds, at the bottom and in words: a quiet line in
 * the destructive colour, then, once pressed, what removing it does and the
 * two answers side by side — never a system alert.
 */
export function DangerAction({
  label,
  explanation,
  confirmLabel,
  cancelLabel,
  pending,
  onConfirm,
}: {
  label: string;
  explanation: string;
  confirmLabel: string;
  cancelLabel: string;
  pending?: boolean;
  onConfirm: () => void;
}) {
  const colors = useThemeColors();
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <RemoveLine
        label={label}
        disabled={pending}
        onPress={() => setAsking(true)}
      />
    );
  }
  return (
    <View
      className="gap-4 rounded-card p-card"
      style={{
        backgroundColor: withAlpha(colors.destructive, 0.12),
      }}
    >
      <Text>{explanation}</Text>
      <View className="flex-row gap-2">
        <Pressable
          accessibilityRole="button"
          disabled={pending}
          onPress={onConfirm}
          style={{ backgroundColor: colors.destructive }}
          className="min-h-12 flex-1 items-center justify-center rounded-full px-3 active:opacity-80"
        >
          <Text
            className="text-center font-semibold"
            style={{ color: colors.destructiveForeground }}
          >
            {confirmLabel}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={pending}
          onPress={() => setAsking(false)}
          className="min-h-12 flex-1 items-center justify-center rounded-full bg-well px-3 active:bg-secondary"
        >
          <Text className="text-center font-medium">{cancelLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}
