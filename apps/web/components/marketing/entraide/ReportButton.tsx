"use client";

import { useId, useState } from "react";
import { ENTRAIDE_RULES, type EntraideRule } from "@finance/core/entraide";
import { reportTarget } from "@/lib/actions/entraide";
import {
  entraideErrorText,
  type EntraideCopy,
} from "@finance/core/entraide-copy";
import {
  Field,
  fieldClass,
  FormButtons,
  Refusal,
  Reveal,
  RuleChoice,
  SignInAsk,
} from "@/components/marketing/entraide/form";
import { WordButton } from "@/components/marketing/entraide/WordButton";

/**
 * « Signaler », under a question or an answer that is not the reader's: it
 * opens in place on the rules to choose from and a line for a detail, and
 * says thank you once sent. A visitor is pointed to signing in, or to the
 * email address anyone may write to. It sits in the message's row of actions
 * and what it opens takes the line below.
 */
export function ReportButton({
  target,
  copy,
  signedIn,
  loginHref,
  reported,
}: {
  target: string;
  copy: EntraideCopy;
  signedIn: boolean;
  loginHref: string;
  /** Already reported by the reader: the thanks stand in for the button. */
  reported: boolean;
}) {
  const words = copy.report;
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<EntraideRule | null>(null);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(reported);
  const [error, setError] = useState<string | null>(null);
  const noteId = useId();

  async function send() {
    if (!reason) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await reportTarget(target, reason, note);
    setPending(false);
    if (!result.success) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    setSent(true);
    setOpen(false);
  }

  return (
    <>
      {sent ? (
        <p className="text-[1.0625rem] text-muted-foreground">{words.sent}</p>
      ) : (
        <WordButton
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {words.button}
        </WordButton>
      )}
      <Reveal show={open && !sent} className="basis-full">
        {signedIn ? (
          <form
            className="mt-2 flex flex-col gap-6 rounded-[26px] bg-card p-5 wide:p-7"
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
          >
            <RuleChoice
              label={words.title}
              rules={ENTRAIDE_RULES}
              value={reason}
              onChange={setReason}
              copy={copy}
            />
            <Field id={noteId} label={words.note}>
              <input
                id={noteId}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={500}
                className={fieldClass}
              />
            </Field>
            <Refusal>{error}</Refusal>
            <FormButtons
              submit={pending ? words.sending : words.send}
              pending={pending}
              ready={reason !== null}
              cancel={copy.thread.cancel}
              onCancel={() => setOpen(false)}
            />
          </form>
        ) : (
          <div className="pt-2">
            <SignInAsk cta={copy.composer.signInCta} href={loginHref}>
              {words.signIn}
            </SignInAsk>
          </div>
        )}
      </Reveal>
    </>
  );
}
