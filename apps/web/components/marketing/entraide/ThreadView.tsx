"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import type { ActionResult } from "@finance/core/action-result";
import {
  ENTRAIDE_HREF,
  ENTRAIDE_LIMITS,
  handleProblem,
  type EntraideDecision,
  type PostKind,
} from "@finance/core/entraide";
import {
  entraideErrorText,
  type EntraideCopy,
} from "@finance/core/entraide-copy";
import {
  ENTRAIDE_REACTIONS,
  NO_TALLY,
  postTarget,
  replyTarget,
  type ReactionTally,
} from "@finance/core/reactions";
import {
  deletePost,
  deleteReply,
  editPost,
  editReply,
  publishReply,
  setSolved,
} from "@/lib/actions/entraide";
import {
  CTA_BASE,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { AuthorLine } from "@/components/marketing/entraide/AuthorLine";
import { DecisionNotice } from "@/components/marketing/entraide/DecisionNotice";
import { EntraideText } from "@/components/marketing/entraide/EntraideText";
import {
  Field,
  fieldClass,
  FormButtons,
  HandleField,
  MaskNotice,
  Refusal,
} from "@/components/marketing/entraide/form";
import { keptTogether } from "@/components/marketing/entraide/kept-together";
import { ReportButton } from "@/components/marketing/entraide/ReportButton";
import { SolvedMark } from "@/components/marketing/entraide/SolvedMark";
import { WordButton } from "@/components/marketing/entraide/WordButton";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { countLabel } from "@/components/marketing/nouveautes-copy";
import { Reactions } from "@/components/marketing/nouveautes/Reactions";
import { FADE } from "@/components/motion/fade";
import { cn } from "@/lib/utils";

export interface ThreadReplyData {
  id: number;
  body: string;
  handle: string | null;
  isPluclair: boolean;
  isMine: boolean;
  hidden: boolean;
  gone: boolean;
  when: string;
  edited: boolean;
}

export interface ThreadData {
  id: number;
  kind: PostKind;
  title: string;
  body: string;
  handle: string | null;
  isPluclair: boolean;
  isMine: boolean;
  hidden: boolean;
  gone: boolean;
  when: string;
  edited: boolean;
  solvedReplyId: number | null;
  guide: { title: string; href: string } | null;
  replies: ThreadReplyData[];
}

/**
 * A thread, read and answered, in two bands. The question (or the share) on
 * the page's colour, with its reactions and the author's own « Modifier »,
 * « Supprimer ». Then the answers on the dark, oldest first — the one the
 * asker marked « Résolu » first of all, in orange, its check drawing itself —
 * and the sheet to answer on. Every change shows at once and is sent after;
 * a refusal puts it back and says why.
 */
export function ThreadView({
  thread,
  tallies,
  reported,
  decisions,
  copy,
  signedIn,
  handle,
  loginHref,
}: {
  thread: ThreadData;
  tallies: Record<string, ReactionTally>;
  /** What the reader has reported here already. */
  reported: readonly string[];
  /** Why each of the reader's hidden messages here is hidden. */
  decisions: Record<string, EntraideDecision>;
  copy: EntraideCopy;
  signedIn: boolean;
  handle: string | null;
  loginHref: string;
}) {
  const router = useRouter();
  const [solvedId, setSolvedId] = useState(thread.solvedReplyId);
  const [shownFor, setShownFor] = useState(thread.solvedReplyId);
  const [failed, setFailed] = useState<string | null>(null);
  if (shownFor !== thread.solvedReplyId) {
    setShownFor(thread.solvedReplyId);
    setSolvedId(thread.solvedReplyId);
  }
  const canSolve = thread.isMine && thread.kind === "question" && !thread.gone;
  const ordered = [
    ...thread.replies.filter((reply) => reply.id === solvedId),
    ...thread.replies.filter((reply) => reply.id !== solvedId),
  ];
  const count = thread.replies.filter((reply) => !reply.gone).length;

  async function toggleSolved(replyId: number) {
    const before = solvedId;
    const next = solvedId === replyId ? null : replyId;
    setSolvedId(next);
    setFailed(null);
    const result = await setSolved(thread.id, next);
    if (!result.success) {
      setSolvedId(before);
      setFailed(entraideErrorText(copy, result.error));
      return;
    }
    router.refresh();
  }

  /** What stands under a message, whoever wrote it. */
  const partsOf = (
    target: string,
    message: Pick<ThreadReplyData, "isMine" | "hidden" | "gone">,
  ): MessageParts => ({
    notice: message.hidden ? (
      <DecisionNotice decision={decisions[target]} copy={copy} />
    ) : null,
    reactions: (
      <Reactions
        target={target}
        kinds={ENTRAIDE_REACTIONS}
        initial={tallies[target] ?? NO_TALLY}
        copy={copy.reactions}
        signedIn={signedIn}
        loginHref={loginHref}
      />
    ),
    report:
      message.isMine || message.hidden || message.gone ? null : (
        <ReportButton
          target={target}
          copy={copy}
          signedIn={signedIn}
          loginHref={loginHref}
          reported={reported.includes(target)}
        />
      ),
  });

  return (
    <>
      <Band ground={thread.kind === "question" ? "month" : "ahead"} first>
        <Post
          thread={thread}
          solved={solvedId !== null}
          copy={copy}
          parts={partsOf(postTarget(thread.id), thread)}
        />
      </Band>

      <Band ground="sheet" last>
        <section
          className="site-in grid gap-x-16 gap-y-10 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start"
          aria-labelledby="answers"
        >
          <div className="wide:sticky wide:top-32">
            <h2 id="answers" className="site-big text-site-sub">
              {count > 0
                ? countLabel(copy.thread.answers, count)
                : copy.list.noReply}
            </h2>
            <p className="mt-5 max-w-[26rem] text-lg leading-normal text-muted-foreground">
              {count > 0 ? copy.thread.views : copy.thread.noAnswers}
            </p>
          </div>

          <div className="min-w-0">
            <Refusal>{failed}</Refusal>
            {ordered.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {ordered.map((reply) => (
                    // Lifted to the top, an answer fades out where it was
                    // and in where it goes.
                    <m.li
                      key={`${reply.id}-${reply.id === solvedId}`}
                      {...FADE}
                    >
                      <Reply
                        reply={reply}
                        copy={copy}
                        isSolved={reply.id === solvedId}
                        canSolve={canSolve && !reply.gone && !reply.hidden}
                        onSolve={() => void toggleSolved(reply.id)}
                        parts={partsOf(replyTarget(reply.id), reply)}
                      />
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : null}

            {thread.hidden || (thread.gone && thread.isMine) ? null : (
              <div className={cn(ordered.length > 0 && "mt-10")}>
                <ReplyComposer
                  postId={thread.id}
                  copy={copy}
                  signedIn={signedIn}
                  handle={handle}
                  loginHref={loginHref}
                  onSent={() => router.refresh()}
                />
              </div>
            )}
          </div>
        </section>
      </Band>
    </>
  );
}

interface MessageParts {
  notice: ReactNode;
  reactions: ReactNode;
  report: ReactNode;
}

function Post({
  thread,
  solved,
  copy,
  parts,
}: {
  thread: ThreadData;
  solved: boolean;
  copy: EntraideCopy;
  parts: MessageParts;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  return (
    <article className="site-in pt-8">
      <Link
        href={ENTRAIDE_HREF}
        className={cn(
          "inline-flex min-h-11 items-center rounded-lg text-xl font-semibold underline-offset-[5px] hover:underline",
          marketingFocus,
        )}
      >
        {copy.thread.back}
      </Link>
      <FadeUp trigger="mount" delay={0.1}>
        <h1 className="site-big -ml-[0.02em] mt-2 max-w-[80rem] text-balance break-words text-[clamp(3rem,8.6vw,8.5rem)] leading-[0.94]">
          {thread.gone ? copy.list.gone : keptTogether(thread.title)}
        </h1>
      </FadeUp>

      <div className="mt-9 grid gap-x-16 gap-y-8 wide:mt-14 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start">
        <FadeUp trigger="mount" delay={0.3}>
          <AuthorLine
            handle={thread.handle}
            isPluclair={thread.isPluclair}
            when={thread.when}
            edited={thread.edited ? copy.list.edited : undefined}
            pluclairLabel={copy.list.pluclair}
            className="text-xl"
          />
          <AnimatePresence initial={false}>
            {solved ? (
              <m.p
                key="solved"
                className="mt-2 text-xl font-semibold"
                {...FADE}
              >
                <SolvedMark>{copy.list.solved}</SolvedMark>
              </m.p>
            ) : null}
          </AnimatePresence>
          {thread.guide ? (
            <p className="mt-5 max-w-[26rem] text-lg leading-snug">
              {copy.thread.aboutGuide}{" "}
              <Link
                href={thread.guide.href}
                className={cn(
                  "rounded-lg font-semibold underline underline-offset-4 hover:decoration-2",
                  marketingFocus,
                )}
              >
                {thread.guide.title}
              </Link>
            </p>
          ) : null}
        </FadeUp>

        <FadeUp
          trigger="mount"
          delay={0.4}
          className="flex min-w-0 max-w-[46.25rem] flex-col gap-7"
        >
          {parts.notice}
          {editing ? (
            <EditForm
              title={thread.title}
              body={thread.body}
              titleLabel={
                thread.kind === "question"
                  ? copy.composer.titleQuestion
                  : copy.composer.titleShare
              }
              bodyLabel={copy.composer.bodyLabel}
              copy={copy}
              onSave={(title, body) => editPost(thread.id, { title, body })}
              onDone={(saved) => {
                setEditing(false);
                if (saved) {
                  router.refresh();
                }
              }}
            />
          ) : (
            <>
              {!thread.gone && thread.body ? (
                <EntraideText
                  markdown={thread.body}
                  className="wide:text-xl wide:leading-[1.55]"
                />
              ) : null}
              {thread.gone ? null : (
                <Actions>
                  {parts.reactions}
                  {thread.isMine && !thread.hidden ? (
                    <OwnActions
                      copy={copy}
                      onEdit={() => setEditing(true)}
                      onDelete={() => deletePost(thread.id)}
                    />
                  ) : null}
                  {parts.report}
                </Actions>
              )}
            </>
          )}
        </FadeUp>
      </div>
    </article>
  );
}

function Reply({
  reply,
  copy,
  isSolved,
  canSolve,
  onSolve,
  parts,
}: {
  reply: ThreadReplyData;
  copy: EntraideCopy;
  isSolved: boolean;
  canSolve: boolean;
  onSolve: () => void;
  parts: MessageParts;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-col gap-5 rounded-[26px] p-5 wide:p-8",
        isSolved ? "ground-month" : "bg-card",
      )}
    >
      {isSolved ? (
        <p className="site-big text-[2rem] leading-none wide:text-[2.5rem]">
          <SolvedMark>{copy.thread.solvedAnswer}</SolvedMark>
        </p>
      ) : null}
      <AuthorLine
        handle={reply.handle}
        isPluclair={reply.isPluclair}
        when={reply.when}
        edited={reply.edited ? copy.list.edited : undefined}
        pluclairLabel={copy.list.pluclair}
      />
      {parts.notice}
      {reply.gone ? (
        <p className="text-lg text-muted-foreground">{copy.list.gone}</p>
      ) : editing ? (
        <EditForm
          body={reply.body}
          bodyLabel={copy.thread.replyLabel}
          copy={copy}
          onSave={(_, body) => editReply(reply.id, body)}
          onDone={(saved) => {
            setEditing(false);
            if (saved) {
              router.refresh();
            }
          }}
        />
      ) : (
        <>
          <EntraideText markdown={reply.body} />
          <Actions>
            {parts.reactions}
            {canSolve ? (
              <WordButton aria-pressed={isSolved} onClick={onSolve}>
                {isSolved ? copy.thread.unmarkSolved : copy.thread.markSolved}
              </WordButton>
            ) : null}
            {reply.isMine && !reply.hidden ? (
              <OwnActions
                copy={copy}
                onEdit={() => setEditing(true)}
                onDelete={() => deleteReply(reply.id)}
              />
            ) : null}
            {parts.report}
          </Actions>
        </>
      )}
    </div>
  );
}

/** What can be done with a message: what one says of it, then the rest. */
function Actions({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 *:first:mr-auto">
      {children}
    </div>
  );
}

/** A message put back on its sheet: its title, when it has one, and its text. */
function EditForm({
  title,
  titleLabel,
  body,
  bodyLabel,
  copy,
  onSave,
  onDone,
}: {
  /** Undefined for an answer, which has none. */
  title?: string;
  titleLabel?: string;
  body: string;
  bodyLabel: string;
  copy: EntraideCopy;
  onSave: (title: string, body: string) => Promise<ActionResult>;
  onDone: (saved: boolean) => void;
}) {
  const [newTitle, setNewTitle] = useState(title ?? "");
  const [newBody, setNewBody] = useState(body);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const ids = useId();
  const titled = title !== undefined;

  async function save() {
    setPending(true);
    setError(null);
    const result = await onSave(newTitle, newBody);
    setPending(false);
    if (!result.success) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    onDone(true);
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      {titled ? (
        <Field id={`${ids}-title`} label={titleLabel ?? ""}>
          <input
            id={`${ids}-title`}
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            maxLength={ENTRAIDE_LIMITS.titleMax}
            className={cn(fieldClass, "text-xl font-semibold")}
          />
        </Field>
      ) : null}
      <Field id={`${ids}-body`} label={bodyLabel}>
        <textarea
          id={`${ids}-body`}
          value={newBody}
          onChange={(event) => setNewBody(event.target.value)}
          maxLength={
            titled ? ENTRAIDE_LIMITS.bodyMax : ENTRAIDE_LIMITS.replyMax
          }
          rows={titled ? 6 : 4}
          className={cn(fieldClass, "resize-y leading-normal")}
        />
      </Field>
      <MaskNotice text={`${newTitle}\n${newBody}`} copy={copy} />
      <Refusal>{error}</Refusal>
      <FormButtons
        submit={pending ? copy.thread.saving : copy.thread.save}
        pending={pending}
        ready={
          titled
            ? newTitle.trim().length >= ENTRAIDE_LIMITS.titleMin
            : newBody.trim().length >= ENTRAIDE_LIMITS.replyMin
        }
        cancel={copy.thread.cancel}
        onCancel={() => onDone(false)}
      />
    </form>
  );
}

/** « Modifier » and « Supprimer », the second asking once more, in place. */
function OwnActions({
  copy,
  onEdit,
  onDelete,
}: {
  copy: EntraideCopy;
  onEdit: () => void;
  onDelete: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    const result = await onDelete();
    if (!result.success) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    router.refresh();
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <p className="text-lg font-semibold leading-snug" role="alert">
          {error ?? copy.thread.confirmDelete}
        </p>
        <WordButton className="text-foreground" onClick={() => void remove()}>
          {copy.thread.delete}
        </WordButton>
        <WordButton
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
        >
          {copy.thread.cancel}
        </WordButton>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-5">
      <WordButton onClick={onEdit}>{copy.thread.edit}</WordButton>
      <WordButton onClick={() => setConfirming(true)}>
        {copy.thread.delete}
      </WordButton>
    </div>
  );
}

function ReplyComposer({
  postId,
  copy,
  signedIn,
  handle,
  loginHref,
  onSent,
}: {
  postId: number;
  copy: EntraideCopy;
  signedIn: boolean;
  handle: string | null;
  loginHref: string;
  onSent: () => void;
}) {
  const [body, setBody] = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  if (!signedIn) {
    return (
      <div className="ground-ahead flex flex-col items-start gap-6 rounded-[34px] p-6 wide:p-9">
        <p className="site-big text-[2.5rem] leading-none wide:text-[3.5rem]">
          {copy.thread.signIn}
        </p>
        <Link
          href={loginHref}
          prefetch={false}
          className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID)}
        >
          {copy.composer.signInCta}
        </Link>
      </div>
    );
  }

  const ready =
    body.trim().length >= ENTRAIDE_LIMITS.replyMin &&
    (handle !== null || handleProblem(newHandle) === null);

  async function send() {
    if (!ready || pending) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await publishReply(
      postId,
      body,
      handle ? undefined : newHandle,
    );
    setPending(false);
    if (!result.success) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    setBody("");
    onSent();
  }

  return (
    <form
      className="ground-ahead flex flex-col gap-6 rounded-[34px] p-5 wide:p-9"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <label
        htmlFor={id}
        className="site-big text-[2.5rem] leading-none wide:text-[3.5rem]"
      >
        {copy.thread.replyLabel}
      </label>
      {handle ? null : (
        <HandleField value={newHandle} onChange={setNewHandle} copy={copy} />
      )}
      <div className="flex flex-col gap-2">
        <textarea
          id={id}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={ENTRAIDE_LIMITS.replyMax}
          rows={5}
          placeholder={copy.thread.replyPlaceholder}
          className={cn(fieldClass, "resize-y leading-normal")}
        />
        <p className="text-base text-muted-foreground">
          {copy.composer.formatHint}
        </p>
      </div>
      <MaskNotice text={body} copy={copy} />
      <Refusal>{error}</Refusal>
      <FormButtons
        submit={pending ? copy.thread.replying : copy.thread.reply}
        pending={pending}
        ready={ready}
      />
    </form>
  );
}
