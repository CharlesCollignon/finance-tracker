import { useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { type Href, useLocalSearchParams, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import {
  ASK_KEEP_DAYS,
  MAX_ASK_QUESTION,
  renderAskSentences,
  type AskAnswerBody,
} from "@finance/core/ask";
import type {
  AskChatBody,
  AskChatTool,
  AskStreamEvent,
} from "@finance/core/ask-chat";
import { formatShortDate } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import type { ReadSegment } from "@finance/core/month-read";

import { AskMarkdown } from "@/components/AskMarkdown";
import { ConnectAiInvite } from "@/components/ConnectAiInvite";
import { FADE_IN, FADE_OUT } from "@/components/motion/fade";
import { Orb } from "@/components/Orb";
import { PrivateAmount } from "@/components/PrivateAmount";
import { ScreenError } from "@/components/ScreenError";
import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Composer } from "@/components/ui/Composer";
import { Press } from "@/components/ui/Press";
import { Screen, ScreenSheet, useHeadSurface } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  deleteConversation,
  getConversationMessages,
  listConversations,
  streamQuestion,
  type AskConversation,
} from "@/lib/ask";
import { getWriterState } from "@/lib/ai-writer";
import { useAuth } from "@/providers/AuthProvider";
import { useCurrency, useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { PAGE } from "@/theme/pages";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

const SUGGESTIONS = [
  "ask.suggest1",
  "ask.suggest2",
  "ask.suggest3",
  "ask.suggest4",
] as const;

/** Each tool's mark, beside its name while the model is at work. */
const STEP_ICONS: Record<AskChatTool, keyof typeof Ionicons.glyphMap> = {
  month: "calendar-outline",
  cashflow: "swap-vertical-outline",
  categories: "pie-chart-outline",
  transactions: "list-outline",
  merchants: "storefront-outline",
  recurring: "repeat-outline",
  savings: "wallet-outline",
  investments: "trending-up-outline",
  loans: "home-outline",
  loan_prepayment: "hourglass-outline",
  calculate: "calculator-outline",
};

/** A question on its way: what was asked, what was looked at, the words so far. */
interface Live {
  question: string;
  steps: AskChatTool[];
  text: string;
  /**
   * The conversation it belongs to: the one it was asked in, or — asked in a
   * new one — the one it was kept in. Shown there only.
   */
  conversationId: string | null;
  /** How many messages the conversation had when it was asked. */
  before: number;
  /** Kept on the server: drawn from the conversation once it is read back. */
  done: boolean;
}

/**
 * « Questions » — Ask Pluclair on the phone, the twin of the web's `/ask`:
 * the conversation open, a question at the bottom, and the ones of the last
 * thirty days behind the head's button. The answer streams in as on the web
 * (`api/ask/stream`): each thing the model looks at is named, then the words
 * arrive with a caret at their end; the send button turns into a stop. The
 * person's own money, never the space's.
 */
export default function AskScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const { currency } = useCurrency();
  const params = useLocalSearchParams<{ c?: string }>();
  const [currentId, setCurrentId] = useState<string | null>(params.c ?? null);
  const [draft, setDraft] = useState("");
  const [live, setLive] = useState<Live | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const abort = useRef<AbortController | null>(null);

  const {
    data: side,
    error: sideError,
    reload: reloadSide,
  } = useRefreshable(
    async () =>
      user
        ? {
            conversations: await listConversations(user.id),
            writer: await getWriterState(user.id),
          }
        : null,
    [user?.id],
    { reads: [] },
  );
  const {
    data: messages,
    error: messagesError,
    reload: reloadMessages,
  } = useRefreshable(
    async () => (currentId ? await getConversationMessages(currentId) : []),
    [currentId],
    { reads: [] },
  );

  const writable = side?.writer.writable ?? false;
  const asking = live !== null && !live.done;
  const canAsk = writable && !asking;
  const shown = currentId ? (messages ?? []) : [];
  // In its own conversation only, and only until the kept exchange has been
  // read back: then the live one gives way to it.
  const settled = live?.done === true && live.conversationId === currentId;
  const liveShown =
    live &&
    live.conversationId === currentId &&
    !(settled && shown.length > live.before)
      ? live
      : null;

  async function ask(question: string) {
    const text = question.trim();
    if (!text || !canAsk) {
      return;
    }
    const controller = new AbortController();
    abort.current = controller;
    const asked = currentId;
    setDraft("");
    setLive({
      question: text,
      steps: [],
      text: "",
      conversationId: asked,
      before: asked ? shown.length : 0,
      done: false,
    });

    let finished = false;
    const fail = (message: string) => {
      setLive(null);
      setDraft(text);
      toast(resolveMessage(t, message), "error");
    };
    const onEvent = (event: AskStreamEvent) => {
      switch (event.type) {
        case "step":
          setLive((now) =>
            now ? { ...now, steps: [...now.steps, event.tool] } : now,
          );
          break;
        case "text":
          setLive((now) =>
            now ? { ...now, text: now.text + event.text } : now,
          );
          break;
        case "reset":
          setLive((now) => (now ? { ...now, text: "" } : now));
          break;
        case "error":
          finished = true;
          fail(event.message);
          break;
        case "done":
          finished = true;
          setLive((now) =>
            now
              ? { ...now, done: true, conversationId: event.conversationId }
              : now,
          );
          if (event.conversationId !== asked) {
            setCurrentId(event.conversationId);
          } else {
            void reloadMessages();
          }
          void reloadSide();
          break;
      }
    };

    try {
      await streamQuestion(
        { question: text, conversationId: asked, locale, currency },
        onEvent,
        controller.signal,
      );
      if (!finished) {
        fail("ask.noAnswer");
      }
    } catch {
      if (controller.signal.aborted) {
        setLive(null);
        setDraft(text);
        toast(t("ask.stopped"), "success");
      } else {
        fail("ask.noAnswer");
      }
    } finally {
      abort.current = null;
    }
  }

  async function remove(id: string) {
    await deleteConversation(id);
    toast(t("ask.deleted"), "success");
    if (id === currentId) {
      setCurrentId(null);
    }
    void reloadSide();
  }

  const empty = shown.length === 0 && !liveShown;

  // The latest message in view as it lands, and as the answer grows. With
  // none yet, what the screen is for is read from its top.
  useEffect(() => {
    if (empty) {
      return;
    }
    const timer = setTimeout(
      () => scroll.current?.scrollToEnd({ animated: true }),
      60,
    );
    return () => clearTimeout(timer);
  }, [empty, messages, live?.steps.length, live?.text.length]);

  const conversations = side?.conversations ?? [];
  const offline = (!side && sideError) || (currentId && messagesError);

  return (
    <Screen
      title={t("ask.title")}
      back={{
        label: t("mix.back"),
        onPress: () =>
          router.canGoBack() ? router.back() : router.replace("/" as Href),
      }}
      typed
      under={
        conversations.length > 0 ? (
          <View className="flex-row flex-wrap gap-2">
            <HeadButton
              icon="chatbubbles-outline"
              label={t("ask.history")}
              onPress={() => setHistoryOpen(true)}
            />
            {currentId === null ? null : (
              <HeadButton
                icon="create-outline"
                label={t("ask.new")}
                bare
                onPress={() => setCurrentId(null)}
              />
            )}
          </View>
        ) : null
      }
    >
      <ScreenSheet>
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: PAGE.gutter,
            paddingTop: 28,
            paddingBottom: 16,
            gap: 28,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {offline ? (
            // Offline, or a read failed: a way to try again rather than an
            // empty conversation.
            <ScreenError
              message={!side ? sideError : messagesError}
              onRetry={() => {
                void reloadSide();
                void reloadMessages();
              }}
            />
          ) : !side ? (
            <ScreenSkeleton rows={3} />
          ) : !writable && shown.length === 0 ? (
            // No AI account connected: how to connect one, where the
            // conversation would be.
            <ConnectAiInvite variant="card" />
          ) : empty ? (
            <Animated.View entering={FADE_IN} className="gap-6">
              <Text className="text-lg">{t("ask.intro")}</Text>
              <View className="gap-2">
                {SUGGESTIONS.map((key) => (
                  <Press
                    key={key}
                    accessibilityRole="button"
                    disabled={!canAsk}
                    onPress={() => void ask(t(key))}
                    className="min-h-16 flex-row items-center gap-3 rounded-card bg-well px-[18px] py-3"
                  >
                    <Text className="flex-1 font-medium">{t(key)}</Text>
                    <SuggestionMark />
                  </Press>
                ))}
              </View>
              <Text variant="muted">
                {`${t("ask.onAccount")} ${t("ask.kept", { days: ASK_KEEP_DAYS })}`}
              </Text>
            </Animated.View>
          ) : (
            <>
              {shown.map((message, index) => (
                <Animated.View
                  key={message.id}
                  // The exchange just answered live is already on screen: it
                  // takes the live one's place without arriving again.
                  entering={
                    settled && index >= (live?.before ?? 0)
                      ? undefined
                      : FADE_IN
                  }
                >
                  {message.role === "question" ? (
                    <Question text={message.body.text} />
                  ) : (
                    <Answer body={message.body} />
                  )}
                </Animated.View>
              ))}
              {liveShown ? (
                <>
                  <Animated.View entering={FADE_IN}>
                    <Question text={liveShown.question} />
                  </Animated.View>
                  <Animated.View entering={FADE_IN} exiting={FADE_OUT}>
                    <LiveAnswer live={liveShown} />
                  </Animated.View>
                </>
              ) : null}
            </>
          )}
        </ScrollView>

        {writable ? (
          <Composer
            value={draft}
            onChangeText={setDraft}
            placeholder={t("ask.placeholder")}
            label={t("ask.placeholder")}
            maxLength={MAX_ASK_QUESTION}
            action={{
              label: asking ? t("ask.stop") : t("ask.send"),
              icon: asking ? "stop" : "arrow-up",
              disabled: !asking && (!canAsk || draft.trim().length === 0),
              onPress: () =>
                asking ? abort.current?.abort() : void ask(draft),
            }}
            below={<Text variant="micro">{t("ask.disclaimer")}</Text>}
          />
        ) : null}
      </ScreenSheet>

      {historyOpen ? (
        <HistorySheet
          conversations={conversations}
          currentId={currentId}
          onOpen={(id) => {
            setCurrentId(id);
            setHistoryOpen(false);
          }}
          onRemove={(id) => void remove(id)}
          onClose={() => setHistoryOpen(false)}
        />
      ) : null}
    </Screen>
  );
}

/** What the head holds to press: in its ink, on a wash of it. */
function HeadButton({
  icon,
  label,
  bare = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  /** The mark alone, its name left to a screen reader. */
  bare?: boolean;
  onPress: () => void;
}) {
  const surface = useHeadSurface();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-11 min-w-11 flex-row items-center justify-center gap-2 rounded-full"
      style={{
        paddingHorizontal: bare ? 0 : 16,
        backgroundColor: `${surface.ink}1f`,
      }}
    >
      <Ionicons name={icon} size={ICON.md} color={surface.ink} />
      {bare ? null : (
        <Text
          className="shrink text-[15px] font-semibold"
          style={{ color: surface.ink }}
        >
          {label}
        </Text>
      )}
    </Press>
  );
}

function SuggestionMark() {
  const colors = useThemeColors();
  return (
    <Ionicons name="arrow-up" size={ICON.md} color={colors.mutedForeground} />
  );
}

/**
 * The conversations kept, latest first: a tap opens one, its bin asks once
 * more, in its own place, before it goes.
 */
function HistorySheet({
  conversations,
  currentId,
  onOpen,
  onRemove,
  onClose,
}: {
  conversations: readonly AskConversation[];
  currentId: string | null;
  onOpen: (id: string) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const [leaving, setLeaving] = useState<string | null>(null);
  return (
    <EntrySheet
      title={t("ask.history")}
      closeLabel={t("common.close")}
      onClose={onClose}
    >
      <View className="gap-5">
        <Text variant="muted">{t("ask.kept", { days: ASK_KEEP_DAYS })}</Text>
        <View className="gap-2">
          {conversations.length === 0 ? (
            <Text variant="muted" className="text-base">
              {t("ask.historyEmpty")}
            </Text>
          ) : null}
          {conversations.map((conversation) =>
            leaving === conversation.id ? (
              <Animated.View
                key={conversation.id}
                entering={FADE_IN}
                className="gap-3 rounded-card bg-well p-[18px]"
              >
                <Text className="font-semibold">{conversation.title}</Text>
                <View className="flex-row flex-wrap gap-2">
                  <Button
                    label={t("common.delete")}
                    variant="danger"
                    size="sm"
                    accessibilityLabel={t("ask.delete")}
                    onPress={() => {
                      setLeaving(null);
                      onRemove(conversation.id);
                    }}
                  />
                  <Button
                    label={t("common.cancel")}
                    variant="secondary"
                    size="sm"
                    onPress={() => setLeaving(null)}
                  />
                </View>
              </Animated.View>
            ) : (
              <View
                key={conversation.id}
                className={
                  conversation.id === currentId
                    ? "flex-row items-center rounded-card bg-foreground/20"
                    : "flex-row items-center rounded-card bg-well"
                }
              >
                <Press
                  feel="row"
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: conversation.id === currentId,
                  }}
                  onPress={() => onOpen(conversation.id)}
                  className="min-h-16 flex-1 justify-center gap-0.5 py-3 pl-[18px]"
                >
                  <Text className="font-semibold">{conversation.title}</Text>
                  <Text variant="muted">
                    {formatShortDate(
                      conversation.updatedAt.slice(0, 10),
                      locale,
                    )}
                  </Text>
                </Press>
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={`${t("ask.delete")}, ${conversation.title}`}
                  onPress={() => setLeaving(conversation.id)}
                  className="mx-1.5 h-12 w-12 items-center justify-center rounded-full"
                >
                  <Ionicons
                    name="trash-outline"
                    size={ICON.md}
                    color={colors.mutedForeground}
                  />
                </Press>
              </View>
            ),
          )}
        </View>
      </View>
    </EntrySheet>
  );
}

function Question({ text }: { text: string }) {
  return (
    <View className="items-end">
      <View className="max-w-[88%] rounded-card bg-secondary px-[18px] py-3">
        <Text>{text}</Text>
      </View>
    </View>
  );
}

/** A word under an answer about what it says, small and quiet. */
function Note({ children }: { children: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-start gap-2">
      <Ionicons
        name="information-circle-outline"
        size={ICON.sm}
        color={colors.mutedForeground}
        style={{ marginTop: 2 }}
      />
      <Text variant="muted" className="flex-1">
        {children}
      </Text>
    </View>
  );
}

function Answer({ body }: { body: AskAnswerBody }) {
  const t = useT();
  if (body.kind === "chat") {
    return <ChatAnswer body={body} />;
  }
  return (
    <View className="gap-3">
      <AnswerBody body={body} />
      {"advice" in body && body.advice ? (
        <Note>{t("ask.noAdvice")}</Note>
      ) : null}
    </View>
  );
}

/** One thing the model looked at: its mark, its name, a tick once read. */
function Step({ tool, working }: { tool: AskChatTool; working: boolean }) {
  const t = useT();
  const colors = useThemeColors();
  return (
    <Animated.View
      entering={FADE_IN}
      className="flex-row items-center gap-2.5"
      style={{ opacity: working ? 1 : 0.8 }}
    >
      <Ionicons
        name={STEP_ICONS[tool]}
        size={ICON.sm}
        color={colors.mutedForeground}
      />
      <Text variant="muted" className="shrink">
        {t(`ask.step.${tool}`)}
      </Text>
      {working ? null : (
        <Ionicons name="checkmark" size={ICON.sm} color={colors.success} />
      )}
    </Animated.View>
  );
}

/**
 * The answer being written: the things looked at so far, one under the other,
 * then the words with a caret at their end. Before any word, the dots say
 * Pluclair is at it.
 */
function LiveAnswer({ live }: { live: Live }) {
  const t = useT();
  return (
    <View className="gap-4">
      {live.steps.length > 0 ? (
        <View className="gap-2">
          {live.steps.map((tool, index) => (
            <Step
              key={`${tool}-${index}`}
              tool={tool}
              working={!live.text && index === live.steps.length - 1}
            />
          ))}
        </View>
      ) : null}
      {live.text ? (
        <AskMarkdown
          markdown={live.text}
          trailing={
            live.done ? null : (
              <Text className="text-muted-foreground">{" ▍"}</Text>
            )
          }
        />
      ) : (
        <Thinking label={t("ask.thinking")} />
      )}
    </View>
  );
}

/**
 * A conversation's answer: the answer, what was looked at folded into one
 * line that opens, and a word on the figures the app could not find.
 */
function ChatAnswer({ body }: { body: AskChatBody }) {
  const t = useT();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  return (
    <View className="gap-3">
      <AskMarkdown markdown={body.markdown} untraced={body.untraced} />
      {body.untraced.length > 0 ? (
        <Note>{t("ask.untracedNote", { count: body.untraced.length })}</Note>
      ) : null}
      {body.steps.length > 0 ? (
        <View className="gap-1">
          <Press
            feel="row"
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen((now) => !now)}
            className="min-h-11 flex-row items-center gap-1.5 self-start"
          >
            <Text variant="muted" className="font-medium">
              {t("ask.looked", { count: body.steps.length })}
            </Text>
            <Ionicons
              name={open ? "chevron-up" : "chevron-down"}
              size={ICON.sm}
              color={colors.mutedForeground}
            />
          </Press>
          {open ? (
            <View className="gap-2">
              {body.steps.map((step, index) => (
                <Step
                  key={`${step.tool}-${index}`}
                  tool={step.tool}
                  working={false}
                />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function AnswerBody({ body }: { body: Exclude<AskAnswerBody, AskChatBody> }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  if (body.kind === "facts") {
    return (
      <>
        {renderAskSentences(body, format).map((segments, index) => (
          <Text key={index} className="leading-6">
            <Segments segments={segments} />
          </Text>
        ))}
      </>
    );
  }
  if (body.kind === "search") {
    if (body.count === 0) {
      return <Text>{t("ask.searchNone", { query: body.query })}</Text>;
    }
    return (
      <>
        <Text className="font-semibold">
          {t("ask.searchHeading", { count: body.count, query: body.query })}
        </Text>
        <View className="gap-3.5">
          {body.rows.map((row, index) => (
            <View
              key={`${row.occurredOn}-${index}`}
              className="flex-row items-start justify-between gap-4"
            >
              <View className="min-w-0 flex-1 gap-0.5">
                <Text>{row.note}</Text>
                <Text variant="muted">
                  {`${formatShortDate(row.occurredOn, locale)}, ${row.category}`}
                </Text>
              </View>
              <PrivateAmount
                className={
                  row.amount > 0
                    ? "text-base font-semibold text-success"
                    : "text-base font-semibold"
                }
              >
                {format(row.amount)}
              </PrivateAmount>
            </View>
          ))}
        </View>
        <PrivateAmount className="text-base font-medium">
          {t("ask.searchSpent", { amount: format(body.spent) })}
        </PrivateAmount>
        {body.more ? (
          <Text variant="muted">{t("ask.searchMore")}</Text>
        ) : null}
      </>
    );
  }
  return (
    <Text>{body.kind === "outside" ? t("ask.outside") : t("ask.empty")}</Text>
  );
}

/** Prose and figures; each figure its own element, so the blur reaches it. */
function Segments({ segments }: { segments: ReadSegment[] }) {
  return (
    <>
      {segments.map((segment, index) =>
        segment.kind === "text" ? (
          <Text key={index}>{segment.text}</Text>
        ) : (
          <PrivateAmount key={index} className="text-base font-medium">
            {segment.display}
          </PrivateAmount>
        ),
      )}
    </>
  );
}

/**
 * Pluclair at work: three dots brightening in turn while the answer is on its
 * way, and only then; with reduced motion, the words alone.
 */
function Thinking({ label }: { label: string }) {
  const reduced = useReducedMotion();
  return (
    <View className="flex-row items-center gap-3">
      <Orb size="sm" />
      <Text variant="muted" className="text-base">
        {label}
      </Text>
      {reduced ? null : (
        <View className="flex-row gap-1">
          {[0, 1, 2].map((dot) => (
            <Dot key={dot} index={dot} />
          ))}
        </View>
      )}
    </View>
  );
}

function Dot({ index }: { index: number }) {
  const colors = useThemeColors();
  const lift = useSharedValue(0);
  useEffect(() => {
    lift.set(
      withDelay(
        index * 150,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 300 }),
            withTiming(0, { duration: 300 }),
          ),
          -1,
        ),
      ),
    );
  }, [index, lift]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.4 + lift.get() * 0.6,
  }));
  return (
    <Animated.View
      style={[
        {
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors.mutedForeground,
        },
        style,
      ]}
    />
  );
}
