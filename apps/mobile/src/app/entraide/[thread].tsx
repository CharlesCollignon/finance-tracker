import { useRef, useState, type ReactNode } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as WebBrowser from "expo-web-browser";
import Animated from "react-native-reanimated";

import {
  ENTRAIDE_LIMITS,
  threadIdOf,
  type EntraidePost,
  type EntraideReply,
} from "@finance/core/entraide";
import {
  countWords,
  entraideCopyFor,
  entraideErrorText,
  entraideWhen,
  type EntraideCopy,
} from "@finance/core/entraide-copy";
import { maskPersonalData } from "@finance/core/entraide-mask";
import {
  ENTRAIDE_REACTIONS,
  postTarget,
  replyTarget,
} from "@finance/core/reactions";

import { AskMarkdown } from "@/components/AskMarkdown";
import { HandleField, handleReady } from "@/components/entraide/HandleField";
import { DecisionNotice, MaskNotice } from "@/components/entraide/Notices";
import { AuthorLine, SolvedMark } from "@/components/entraide/PostCard";
import { ReportSheet } from "@/components/entraide/ReportSheet";
import { FADE_IN, LAYOUT } from "@/components/motion/fade";
import { ReactionRow } from "@/components/ReactionRow";
import { ScreenError } from "@/components/ScreenError";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { Composer } from "@/components/ui/Composer";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Input } from "@/components/ui/Input";
import { Press } from "@/components/ui/Press";
import { Screen, ScreenBody, ScreenSheet } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import { readThreadFor, writeEntraide } from "@/lib/entraide";
import { WEB_APP_URL } from "@/lib/env";
import { cn } from "@/lib/cn";
import { useReactions } from "@/lib/nouveautes";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale } from "@/providers/LocaleProvider";
import { PAGE } from "@/theme/pages";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/** What is being edited: the question, or one answer. */
type Editing = { kind: "post" } | { kind: "reply"; id: number } | null;

/** An answer as drawn: `sending` while it is still on its way. */
type ShownReply = EntraideReply & { sending?: boolean };

/**
 * What this visit wrote, drawn at once rather than after the next read
 * brings it back: answers sent (an in-flight one with a negative id), and
 * the question's or an answer's new words, or its deletion.
 */
interface Local {
  added: ShownReply[];
  post: { title: string; body: string } | "deleted" | null;
  replies: ReadonlyMap<number, { body: string } | "deleted">;
}

const NO_LOCAL: Local = { added: [], post: null, replies: new Map() };

/** The words as the server saves them: masked, then trimmed. */
function saved(text: string): string {
  return maskPersonalData(text).text.trim();
}

function withLocal(
  post: EntraidePost,
  replies: readonly EntraideReply[],
  local: Local,
): { post: EntraidePost; replies: ShownReply[] } {
  const now = new Date().toISOString();
  const gone = <T extends EntraidePost | EntraideReply>(row: T): T => ({
    ...row,
    gone: true,
    status: "deleted",
    body: "",
  });
  const known = new Set(replies.map((reply) => reply.id));
  return {
    post:
      local.post === "deleted"
        ? gone(post)
        : local.post
          ? { ...post, ...local.post, editedAt: post.editedAt ?? now }
          : post,
    replies: [
      ...replies.map((reply) => {
        const patch = local.replies.get(reply.id);
        return patch === "deleted"
          ? gone(reply)
          : patch
            ? { ...reply, body: patch.body, editedAt: reply.editedAt ?? now }
            : reply;
      }),
      ...local.added.filter((reply) => !known.has(reply.id)),
    ],
  };
}

/**
 * A thread on the phone, read and answered as on the site: the question
 * (or share) and its reactions; the author's own « Modifier » and
 * « Supprimer »; the answers, oldest first, each on a ground of its own, the
 * one the asker marked « Résolu » lifted under the question in the accent.
 * Every change shows at once and is sent after; a refusal puts it back and
 * says why. The answer field stays at the foot of the screen.
 */
export default function EntraideThreadScreen() {
  const { thread: param } = useLocalSearchParams<{ thread: string }>();
  const id = threadIdOf(String(param ?? ""));
  const locale = useLocale();
  const copy = entraideCopyFor(locale);
  const router = useRouter();
  const colors = useThemeColors();
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // Each write announces "community" (`lib/data-version.ts`): the thread,
  // on screen, reads itself again after one, and the list once shown.
  const { data, error, loading, refreshing, onRefresh } =
    useRefreshable(
      async () => ({
        thread: id === null ? null : await readThreadFor(id, userId),
        readAt: new Date(),
      }),
      [id, userId],
      { reads: ["community"] },
    );
  const thread = data?.thread ?? null;
  const [local, setLocal] = useState<Local>(NO_LOCAL);
  const shown = thread
    ? withLocal(thread.post, thread.replies, local)
    : null;
  const post = shown?.post ?? null;
  const replies = shown?.replies ?? [];
  // A pseudonym chosen with this visit's first answer, before a read has it.
  const [handleNow, setHandleNow] = useState<string | null>(null);
  const scroll = useRef<ScrollView>(null);
  // The ids of answers still on their way: negative, never a real one.
  const nextTemp = useRef(-1);

  const targets = post
    ? [
        postTarget(post.id),
        ...replies
          .filter((reply) => !reply.sending)
          .map((reply) => replyTarget(reply.id)),
      ]
    : [];
  const { tally, say } = useReactions(targets, userId);

  // « Résolu », shown at once and sent after; a new read takes over.
  const [solvedId, setSolvedId] = useState<number | null>(null);
  const [solvedFor, setSolvedFor] = useState<number | null | undefined>(
    undefined,
  );
  const readSolved = post?.solvedReplyId ?? null;
  if (post && solvedFor !== readSolved) {
    setSolvedFor(readSolved);
    setSolvedId(readSolved);
  }
  const [failed, setFailed] = useState<string | null>(null);
  const [reporting, setReporting] = useState<string | null>(null);
  const [reportedNow, setReportedNow] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const back = {
    label: copy.thread.back,
    onPress: () =>
      // Cast while the typed routes are generated by the dev server.
      router.canGoBack() ? router.back() : router.replace("/entraide" as Href),
  };

  if (loading && !data) {
    return (
      <Screen title={copy.hero.title} back={back}>
        <ScreenBody>
          <ScreenSkeleton rows={3} />
        </ScreenBody>
      </Screen>
    );
  }
  if (!post || !thread) {
    return (
      <Screen title={copy.hero.title} back={back}>
        <ScreenBody>
          {error ? (
            <ScreenError message={error} onRetry={onRefresh} />
          ) : (
            <Text variant="muted" className="text-base">
              {copy.thread.missing}
            </Text>
          )}
        </ScreenBody>
      </Screen>
    );
  }

  const now = data?.readAt ?? new Date(0);
  const canSolve =
    post.author.isMine && post.kind === "question" && !post.gone;
  const solved = replies.find((reply) => reply.id === solvedId) ?? null;
  const others = replies.filter((reply) => reply.id !== solvedId);
  const count = replies.filter((reply) => !reply.gone).length;
  const isReported = (target: string) =>
    thread.reported.has(target) || reportedNow.has(target);

  async function toggleSolved(replyId: number) {
    if (!post) {
      return;
    }
    const before = solvedId;
    const next = solvedId === replyId ? null : replyId;
    setSolvedId(next);
    setFailed(null);
    const result = await writeEntraide({
      action: "solve",
      postId: post.id,
      replyId: next,
    });
    if (!result.ok) {
      setSolvedId(before);
      setFailed(entraideErrorText(copy, result.error));
    }
  }

  async function confirmDelete() {
    if (!deleting) {
      return;
    }
    const [kind, raw] = deleting.split(":");
    setDeletePending(true);
    const result = await writeEntraide(
      kind === "post"
        ? { action: "deletePost", id: Number(raw) }
        : { action: "deleteReply", id: Number(raw) },
    );
    setDeletePending(false);
    setDeleting(null);
    if (!result.ok) {
      setFailed(entraideErrorText(copy, result.error));
      return;
    }
    setLocal((current) =>
      kind === "post"
        ? { ...current, post: "deleted" }
        : {
            ...current,
            replies: new Map(current.replies).set(Number(raw), "deleted"),
          },
    );
  }

  /**
   * An answer, drawn at once — dimmed while it travels — and confirmed when
   * the server has it; refused, it leaves and its words go back in the
   * field. Null when it went, or what to say.
   */
  async function sendReply(
    text: string,
    typed: string | undefined,
  ): Promise<string | null> {
    if (!post) {
      return null;
    }
    const temp = nextTemp.current;
    nextTemp.current -= 1;
    const draft: ShownReply = {
      id: temp,
      body: saved(text),
      author: {
        handle: thread?.handle ?? handleNow ?? typed?.trim() ?? null,
        isPluclair: false,
        isMine: true,
      },
      status: "visible",
      gone: false,
      createdAt: new Date().toISOString(),
      editedAt: null,
      sending: true,
    };
    setLocal((current) => ({ ...current, added: [...current.added, draft] }));
    requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    const result = await writeEntraide<{ id: number }>({
      action: "reply",
      postId: post.id,
      text,
      handle: typed,
    });
    if (!result.ok) {
      setLocal((current) => ({
        ...current,
        added: current.added.filter((reply) => reply.id !== temp),
      }));
      return entraideErrorText(copy, result.error);
    }
    if (typed) {
      setHandleNow(typed.trim());
    }
    setLocal((current) => ({
      ...current,
      added: current.added.map((reply) =>
        reply.id === temp
          ? { ...reply, id: result.value.id, sending: false }
          : reply,
      ),
    }));
    return null;
  }

  const replyItem = (reply: ShownReply, isSolved: boolean) => {
    const target = replyTarget(reply.id);
    if (reply.sending) {
      return (
        <ReplyItem
          reply={reply}
          when={copy.thread.replying}
          copy={copy}
          sending
        />
      );
    }
    const hidden = reply.status === "hidden";
    const open = !hidden && !reply.gone;
    return (
      <ReplyItem
        reply={reply}
        when={entraideWhen(reply.createdAt, now, locale)}
        copy={copy}
        solved={isSolved}
        notice={
          hidden ? (
            <DecisionNotice
              decision={thread.decisions.get(target)}
              copy={copy}
            />
          ) : null
        }
        marks={
          open ? (
            <ReactionRow
              kinds={ENTRAIDE_REACTIONS}
              labels={copy.reactions}
              tally={tally(target)}
              onReact={(kind) => say(target, kind)}
              failedText={copy.reactions.failed}
              after={
                reply.author.isMine ? (
                  <OwnActions
                    copy={copy}
                    onEdit={() => setEditing({ kind: "reply", id: reply.id })}
                    onDelete={() => setDeleting(target)}
                  />
                ) : (
                  <ReportButton
                    copy={copy}
                    reported={isReported(target)}
                    onPress={() => setReporting(target)}
                  />
                )
              }
            />
          ) : null
        }
        solve={
          canSolve && open ? (
            <Button
              label={
                isSolved ? copy.thread.unmarkSolved : copy.thread.markSolved
              }
              variant="secondary"
              size="sm"
              className="self-start"
              onPress={() => void toggleSolved(reply.id)}
            />
          ) : null
        }
      />
    );
  };

  const postHidden = post.status === "hidden";
  const postOpen = !postHidden && !post.gone;
  const edited =
    editing?.kind === "reply"
      ? replies.find((reply) => reply.id === editing.id)
      : undefined;

  return (
    <Screen title={copy.hero.title} back={back} typed>
      <ScreenSheet>
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: PAGE.gutter,
            paddingTop: 28,
            paddingBottom: 12,
            gap: 32,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.mutedForeground}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FADE_IN} className="gap-4">
            <View className="gap-1.5">
              {solvedId !== null ? (
                <SolvedMark label={copy.list.solved} />
              ) : post.kind === "share" ? (
                <Text variant="label">{copy.kinds.share}</Text>
              ) : null}
              <Text
                variant="title"
                accessibilityRole="header"
                className={cn(post.gone && "text-muted-foreground")}
              >
                {post.gone ? copy.list.gone : post.title}
              </Text>
              <AuthorLine
                handle={post.author.handle}
                isPluclair={post.author.isPluclair}
                when={entraideWhen(post.createdAt, now, locale)}
                edited={post.editedAt !== null}
                copy={copy}
              />
            </View>
            {postHidden ? (
              <DecisionNotice
                decision={thread.decisions.get(postTarget(post.id))}
                copy={copy}
              />
            ) : null}
            {post.body && !post.gone ? (
              <AskMarkdown markdown={post.body} community />
            ) : null}
            {post.guideSlug && WEB_APP_URL ? (
              <Button
                label={copy.thread.aboutGuide}
                variant="secondary"
                size="sm"
                icon="open-outline"
                className="self-start"
                accessibilityRole="link"
                onPress={() =>
                  void WebBrowser.openBrowserAsync(
                    `${WEB_APP_URL}/blog/${post.guideSlug}`,
                  )
                }
              />
            ) : null}
            {postOpen ? (
              <ReactionRow
                kinds={ENTRAIDE_REACTIONS}
                labels={copy.reactions}
                tally={tally(postTarget(post.id))}
                onReact={(kind) => say(postTarget(post.id), kind)}
                failedText={copy.reactions.failed}
                after={
                  post.author.isMine ? (
                    <OwnActions
                      copy={copy}
                      onEdit={() => setEditing({ kind: "post" })}
                      onDelete={() => setDeleting(postTarget(post.id))}
                    />
                  ) : (
                    <ReportButton
                      copy={copy}
                      reported={isReported(postTarget(post.id))}
                      onPress={() => setReporting(postTarget(post.id))}
                    />
                  )
                }
              />
            ) : null}
          </Animated.View>

          <View className="gap-4">
            <View className="gap-1">
              <Text
                accessibilityRole="header"
                className="font-semibold"
                style={{ fontSize: 20, lineHeight: 26 }}
              >
                {count > 0
                  ? countWords(copy.thread.answers, count)
                  : copy.thread.noAnswers}
              </Text>
              <Text variant="muted">{copy.thread.views}</Text>
            </View>

            {failed ? (
              <Text accessibilityRole="alert" className="text-destructive">
                {failed}
              </Text>
            ) : null}

            <View className="gap-2">
              {solved ? (
                <Animated.View
                  key={`solved-${solved.id}`}
                  entering={FADE_IN}
                  layout={LAYOUT}
                >
                  {replyItem(solved, true)}
                </Animated.View>
              ) : null}
              {others.map((reply) => (
                <Animated.View
                  key={reply.id}
                  entering={FADE_IN}
                  layout={LAYOUT}
                >
                  {replyItem(reply, false)}
                </Animated.View>
              ))}
            </View>
          </View>
        </ScrollView>

        {postHidden || (post.gone && post.author.isMine) ? null : (
          <ReplyComposer
            handle={thread.handle ?? handleNow}
            copy={copy}
            onSend={sendReply}
          />
        )}
      </ScreenSheet>

      {editing?.kind === "post" ? (
        <EditSheet
          title={post.title}
          body={post.body}
          copy={copy}
          onClose={() => setEditing(null)}
          write={(words) =>
            writeEntraide({
              action: "editPost",
              id: post.id,
              title: words.title ?? post.title,
              body: words.body,
            })
          }
          onSaved={(words) =>
            setLocal((current) => ({
              ...current,
              post: { title: words.title ?? post.title, body: words.body },
            }))
          }
        />
      ) : null}
      {edited ? (
        <EditSheet
          body={edited.body}
          copy={copy}
          onClose={() => setEditing(null)}
          write={(words) =>
            writeEntraide({
              action: "editReply",
              id: edited.id,
              text: words.body,
            })
          }
          onSaved={({ body }) =>
            setLocal((current) => ({
              ...current,
              replies: new Map(current.replies).set(edited.id, { body }),
            }))
          }
        />
      ) : null}
      <ReportSheet
        target={reporting}
        copy={copy}
        onClose={() => setReporting(null)}
        onReported={(target) =>
          setReportedNow((current) => new Set(current).add(target))
        }
      />
      <ConfirmSheet
        open={deleting !== null}
        title={copy.thread.confirmDelete}
        confirmLabel={copy.thread.delete}
        cancelLabel={copy.thread.cancel}
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </Screen>
  );
}

/** One answer, on a ground of its own; the one that solved it in the accent. */
function ReplyItem({
  reply,
  when,
  copy,
  solved = false,
  sending = false,
  notice = null,
  marks = null,
  solve = null,
}: {
  reply: EntraideReply;
  when: string;
  copy: EntraideCopy;
  solved?: boolean;
  sending?: boolean;
  /** Why it is hidden, for its own author. */
  notice?: ReactNode;
  /** « Utile », « Merci », and what its author or its reader can do. */
  marks?: ReactNode;
  solve?: ReactNode;
}) {
  return (
    <View
      className={cn(
        "gap-3 rounded-card p-[18px]",
        solved ? "bg-primary/15" : "bg-well",
        sending && "opacity-60",
      )}
    >
      <View className="gap-1">
        {solved ? <SolvedMark label={copy.thread.solvedAnswer} /> : null}
        <AuthorLine
          handle={reply.author.handle}
          isPluclair={reply.author.isPluclair}
          when={when}
          edited={reply.editedAt !== null}
          copy={copy}
        />
      </View>
      {notice}
      {reply.gone ? (
        <Text variant="muted" className="text-base">
          {copy.list.gone}
        </Text>
      ) : (
        <AskMarkdown markdown={reply.body} community />
      )}
      {marks}
      {solve}
    </View>
  );
}

/** A mark to press that is not a reaction: what it does is its label's. */
function MarkButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-well"
    >
      <Ionicons name={icon} size={ICON.md} color={colors.mutedForeground} />
    </Press>
  );
}

/** « Modifier » and « Supprimer », the second asking once more. */
function OwnActions({
  copy,
  onEdit,
  onDelete,
}: {
  copy: EntraideCopy;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <MarkButton
        icon="create-outline"
        label={copy.thread.edit}
        onPress={onEdit}
      />
      <MarkButton
        icon="trash-outline"
        label={copy.thread.delete}
        onPress={onDelete}
      />
    </>
  );
}

/** « Signaler », or that it is done already. */
function ReportButton({
  copy,
  reported,
  onPress,
}: {
  copy: EntraideCopy;
  reported: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      label={reported ? copy.report.done : copy.report.button}
      variant="ghost"
      size="sm"
      disabled={reported}
      accessibilityState={{ disabled: reported }}
      onPress={onPress}
    />
  );
}

/** What an author wrote, to change: a question has a title, an answer not. */
interface Words {
  title?: string;
  body: string;
}

function EditSheet({
  title: firstTitle,
  body: firstBody,
  copy,
  onClose,
  write,
  onSaved,
}: Words & {
  copy: EntraideCopy;
  onClose: () => void;
  write: (words: Words) => Promise<{ ok: true } | { ok: false; error: string }>;
  /** With the words as the server keeps them. */
  onSaved: (words: Words) => void;
}) {
  const [title, setTitle] = useState(firstTitle);
  const [body, setBody] = useState(firstBody);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleLength = title?.trim().length ?? 0;
  const ready =
    !pending &&
    (title === undefined
      ? body.trim().length >= ENTRAIDE_LIMITS.replyMin
      : titleLength >= ENTRAIDE_LIMITS.titleMin &&
        titleLength <= ENTRAIDE_LIMITS.titleMax);

  async function save() {
    setPending(true);
    setError(null);
    const result = await write({ title, body });
    setPending(false);
    if (!result.ok) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    onSaved({
      title: title === undefined ? undefined : saved(title),
      body: saved(body),
    });
    onClose();
  }

  return (
    <EntrySheet
      title={copy.thread.edit}
      closeLabel={copy.thread.cancel}
      onClose={onClose}
      footer={
        <SaveButton
          label={pending ? copy.thread.saving : copy.thread.save}
          disabled={!ready}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-6">
        {title === undefined ? null : (
          <Field label={copy.composer.titleQuestion}>
            <Input
              value={title}
              onChangeText={(next) => setTitle(next.replace(/\n/g, " "))}
              multiline
              submitBehavior="blurAndSubmit"
              maxLength={ENTRAIDE_LIMITS.titleMax}
              accessibilityLabel={copy.composer.titleQuestion}
            />
          </Field>
        )}
        <Field
          label={
            title === undefined
              ? copy.thread.replyLabel
              : copy.composer.bodyLabel
          }
        >
          <Input
            value={body}
            onChangeText={setBody}
            maxLength={
              title === undefined
                ? ENTRAIDE_LIMITS.replyMax
                : ENTRAIDE_LIMITS.bodyMax
            }
            multiline
            textAlignVertical="top"
            accessibilityLabel={
              title === undefined
                ? copy.thread.replyLabel
                : copy.composer.bodyLabel
            }
            className="min-h-40 py-3.5"
          />
        </Field>
        <MaskNotice text={`${title ?? ""}\n${body}`} copy={copy} />
        {error ? (
          <Text accessibilityRole="alert" className="text-destructive">
            {error}
          </Text>
        ) : null}
      </View>
    </EntrySheet>
  );
}

/**
 * The answer field at the foot of the thread: the pseudonym asked first if
 * the reader has none yet, and what will be masked said before it goes.
 */
function ReplyComposer({
  handle,
  copy,
  onSend,
}: {
  handle: string | null;
  copy: EntraideCopy;
  /** Sends the answer; what to say if it was refused, or null. */
  onSend: (text: string, handle: string | undefined) => Promise<string | null>;
}) {
  const [text, setText] = useState("");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const ready =
    text.trim().length >= ENTRAIDE_LIMITS.replyMin &&
    handleReady(handle, typed);

  async function send() {
    if (!ready) {
      return;
    }
    // The field empties at once: the answer is already drawn above.
    const sent = text;
    setText("");
    setError(null);
    const refused = await onSend(sent, handle ? undefined : typed);
    if (refused) {
      setError(refused);
      setText((now) => (now ? now : sent));
    }
  }

  return (
    <Composer
      value={text}
      onChangeText={setText}
      placeholder={copy.thread.replyPlaceholder}
      label={copy.thread.replyLabel}
      maxLength={ENTRAIDE_LIMITS.replyMax}
      action={{
        label: copy.thread.reply,
        icon: "arrow-up",
        disabled: !ready,
        onPress: () => void send(),
      }}
      above={
        <>
          {handle === null && text.length > 0 ? (
            <HandleField value={typed} onChange={setTyped} copy={copy} />
          ) : null}
          <MaskNotice text={text} copy={copy} />
          {error ? (
            <Text accessibilityRole="alert" className="text-destructive">
              {error}
            </Text>
          ) : null}
        </>
      }
    />
  );
}
