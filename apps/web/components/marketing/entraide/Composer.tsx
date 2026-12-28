"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import {
  ENTRAIDE_LIMITS,
  handleProblem,
  type PostKind,
} from "@finance/core/entraide";
import {
  entraideErrorText,
  type EntraideCopy,
} from "@finance/core/entraide-copy";
import { maskPersonalData } from "@finance/core/entraide-mask";
import { publishPost, searchAlreadyAsked } from "@/lib/actions/entraide";
import type { EntraideCard } from "@/lib/entraide-cards";
import { EntraideText } from "@/components/marketing/entraide/EntraideText";
import {
  Field,
  fieldClass,
  FormButtons,
  HandleField,
  MaskNotice,
  Refusal,
  Reveal,
  SignInAsk,
} from "@/components/marketing/entraide/form";
import { WordButton } from "@/components/marketing/entraide/WordButton";
import { Choice } from "@/components/marketing/feature/parts";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { FADE, FADE_HEIGHT } from "@/components/motion/fade";
import { cn } from "@/lib/utils";

/** How long the title rests before « Déjà demandé ? » looks. */
const SEARCH_AFTER_MS = 450;

type Matches = Awaited<ReturnType<typeof searchAlreadyAsked>>;

const NOTHING: Matches = { threads: [], guides: [] };

/**
 * « Posez votre question… »: a line to write on, on the page's own colour,
 * which opens in place into a sheet of pale paper. Once published, the
 * question goes to the top of the list (`onPublished`).
 *
 * On the sheet: question or share; the pseudonym, the first time only; the
 * title, and as it is typed, « Déjà demandé ? » with the threads and guides
 * it may already be; the details, with a preview as it will read; and,
 * before anything goes out, what will be masked. A visitor's press opens the
 * way to sign in, back here after.
 */
export function Composer({
  copy,
  signedIn,
  handle,
  loginHref,
  guideSlug,
  startOpen = false,
  onPublished,
}: {
  copy: EntraideCopy;
  signedIn: boolean;
  /** The reader's pseudonym, or null before their first post. */
  handle: string | null;
  loginHref: string;
  /** The guide the question comes from (`/blog/entraide?guide=…`). */
  guideSlug: string | null;
  startOpen?: boolean;
  onPublished: (card: EntraideCard) => void;
}) {
  const [open, setOpen] = useState(startOpen && signedIn);
  const [ask, setAsk] = useState(false);
  return (
    <div>
      <AnimatePresence initial={false} mode="wait">
        {open ? (
          <m.div key="sheet" className="overflow-clip" {...FADE_HEIGHT}>
            <Sheet
              copy={copy}
              handle={handle}
              guideSlug={guideSlug}
              onClose={() => setOpen(false)}
              onPublished={(card) => {
                setOpen(false);
                onPublished(card);
              }}
            />
          </m.div>
        ) : (
          <m.div key="line" {...FADE}>
            <button
              type="button"
              aria-expanded={signedIn ? false : ask}
              onClick={() =>
                signedIn ? setOpen(true) : setAsk((current) => !current)
              }
              className={cn(
                "ground-wealth group flex h-17 w-full cursor-pointer items-center justify-between gap-4 rounded-full pl-6 pr-2.5 text-left text-xl font-semibold transition-transform duration-press active:scale-[0.99] wide:h-21 wide:pl-9 wide:pr-3.5 wide:text-[1.625rem]",
                marketingFocus,
              )}
            >
              <span className="min-w-0 truncate">{copy.composer.pill}</span>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-hover group-hover:translate-x-0.5 wide:size-14">
                <ArrowRight size={24} weight="bold" aria-hidden />
              </span>
            </button>
            <Reveal show={ask}>
              <div className="px-1 pt-4">
                <SignInAsk cta={copy.composer.signInCta} href={loginHref}>
                  {copy.composer.signIn}
                </SignInAsk>
              </div>
            </Reveal>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Sheet({
  copy,
  handle,
  guideSlug,
  onClose,
  onPublished,
}: {
  copy: EntraideCopy;
  handle: string | null;
  guideSlug: string | null;
  onClose: () => void;
  onPublished: (card: EntraideCard) => void;
}) {
  const words = copy.composer;
  const [kind, setKind] = useState<PostKind>("question");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<Matches>(NOTHING);
  const titleRef = useRef<HTMLInputElement>(null);
  const ids = useId();

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  // « Déjà demandé ? »: once the title has rested, ask what is close to it.
  const query = title.trim();
  const searching = kind === "question" && query.length >= 12;
  useEffect(() => {
    if (!searching) {
      return;
    }
    let live = true;
    const timer = window.setTimeout(() => {
      void searchAlreadyAsked(query).then((found) => {
        if (live) {
          setMatches(found);
        }
      });
    }, SEARCH_AFTER_MS);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [searching, query]);

  const ready =
    query.length >= ENTRAIDE_LIMITS.titleMin &&
    body.length <= ENTRAIDE_LIMITS.bodyMax &&
    (handle !== null || handleProblem(newHandle) === null);

  async function publish() {
    if (!ready || pending) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await publishPost({
      kind,
      title,
      body,
      handle: handle ? undefined : newHandle,
      guideSlug,
    });
    setPending(false);
    if (!result.success) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    onPublished(result.card);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void publish();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending) {
          onClose();
        }
      }}
      className="ground-wealth flex flex-col gap-6 rounded-[34px] p-5 wide:p-9"
    >
      <div
        role="group"
        aria-label={words.kindLabel}
        className="flex flex-wrap gap-2"
      >
        <Choice
          active={kind === "question"}
          onClick={() => setKind("question")}
        >
          {copy.kinds.question}
        </Choice>
        <Choice active={kind === "share"} onClick={() => setKind("share")}>
          {copy.kinds.share}
        </Choice>
      </div>

      {handle ? null : (
        <HandleField value={newHandle} onChange={setNewHandle} copy={copy} />
      )}

      <div>
        <Field
          id={`${ids}-title`}
          label={kind === "question" ? words.titleQuestion : words.titleShare}
        >
          <input
            ref={titleRef}
            id={`${ids}-title`}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={ENTRAIDE_LIMITS.titleMax}
            placeholder={kind === "question" ? words.titlePlaceholder : ""}
            className={cn(fieldClass, "text-xl font-semibold")}
          />
        </Field>
        <AlreadyAsked matches={searching ? matches : NOTHING} copy={copy} />
      </div>

      <Field
        id={`${ids}-body`}
        label={words.bodyLabel}
        hint={words.formatHint}
        aside={
          <WordButton
            aria-pressed={preview}
            onClick={() => setPreview((current) => !current)}
            className={cn(preview && "text-foreground underline")}
          >
            {words.preview}
          </WordButton>
        }
      >
        {preview ? (
          <div className="min-h-44 rounded-[22px] bg-card px-5 py-4">
            <p className="mb-3 text-xl font-semibold leading-tight">
              {maskPersonalData(title).text}
            </p>
            <EntraideText markdown={maskPersonalData(body).text} />
          </div>
        ) : (
          <textarea
            id={`${ids}-body`}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={ENTRAIDE_LIMITS.bodyMax}
            rows={6}
            placeholder={words.bodyPlaceholder}
            className={cn(fieldClass, "min-h-44 resize-y leading-normal")}
          />
        )}
      </Field>

      <MaskNotice text={`${title}\n${body}`} copy={copy} />
      <Refusal>{error}</Refusal>

      <div className="flex flex-col gap-4">
        <FormButtons
          submit={pending ? words.publishing : words.publish}
          pending={pending}
          ready={ready}
          cancel={words.cancel}
          onCancel={onClose}
        />
        <p className="text-base text-muted-foreground">{words.agree}</p>
      </div>
    </form>
  );
}

/** « Déjà demandé ? »: the threads and guides close to the title. */
function AlreadyAsked({
  matches,
  copy,
}: {
  matches: Matches;
  copy: EntraideCopy;
}) {
  const items = [
    ...matches.guides.map((guide) => ({
      key: `guide-${guide.slug}`,
      href: guide.href,
      title: guide.title,
      note: copy.composer.guide,
    })),
    ...matches.threads.map((thread) => ({
      key: `thread-${thread.id}`,
      href: thread.href,
      title: thread.title,
      note: thread.solved ? copy.list.solved : undefined,
    })),
  ];
  return (
    <Reveal show={items.length > 0}>
      <div className="ground-ahead mt-2 rounded-[22px] px-5 pb-3 pt-4">
        <p className="text-lg font-semibold">{copy.composer.already}</p>
        <ul className="mt-1 flex flex-col">
          {items.map((item) => (
            <m.li key={item.key} {...FADE}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener"
                className={cn(
                  "flex min-h-12 items-center gap-4 rounded-lg text-lg underline-offset-4 hover:underline",
                  marketingFocus,
                )}
              >
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
                {item.note ? (
                  <span className="shrink-0 text-base text-muted-foreground">
                    {item.note}
                  </span>
                ) : null}
                <ArrowUpRight
                  size={20}
                  weight="bold"
                  aria-hidden
                  className="shrink-0"
                />
              </a>
            </m.li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}
