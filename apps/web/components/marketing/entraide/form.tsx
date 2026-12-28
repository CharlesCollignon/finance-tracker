"use client";

import { useId, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { ShieldCheck } from "@phosphor-icons/react";
import {
  ENTRAIDE_LIMITS,
  handleProblem,
  type EntraideRule,
} from "@finance/core/entraide";
import type { EntraideCopy } from "@finance/core/entraide-copy";
import { maskPersonalData } from "@finance/core/entraide-mask";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { FADE_HEIGHT } from "@/components/motion/fade";
import { cn } from "@/lib/utils";

/**
 * What Entraide's forms share — the question, an answer, a report, a
 * decision. Written against the tokens, so each stands on whichever ground
 * its band has.
 */

export const fieldClass =
  "w-full rounded-[22px] bg-secondary px-5 py-3.5 text-lg text-foreground placeholder:text-muted-foreground " +
  marketingFocus;

/** A field under its name, with a word of help below. */
export function Field({
  id,
  label,
  hint,
  aside,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  /** At the end of the name's line. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-lg font-semibold">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {hint ? <p className="text-base text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** The pseudonym, asked for the first time only. */
export function HandleField({
  value,
  onChange,
  copy,
}: {
  value: string;
  onChange: (value: string) => void;
  copy: EntraideCopy;
}) {
  const id = useId();
  const words = copy.composer;
  const issue = value ? handleProblem(value) : null;
  return (
    <Field
      id={id}
      label={words.handleLabel}
      hint={issue ? words.handleProblems[issue] : words.handleHint}
    >
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={ENTRAIDE_LIMITS.handleMax}
        autoComplete="nickname"
        className={cn(fieldClass, "wide:max-w-sm")}
      />
    </Field>
  );
}

/** What will be masked, said before anything goes out. */
export function MaskNotice({
  text,
  copy,
}: {
  text: string;
  copy: EntraideCopy;
}) {
  const { masked } = maskPersonalData(text);
  return (
    <Reveal show={masked.length > 0}>
      <p
        role="status"
        className="flex items-start gap-3 rounded-[22px] bg-card px-5 py-4 text-lg leading-snug"
      >
        <ShieldCheck size={24} weight="bold" aria-hidden className="shrink-0" />
        {copy.composer.masked.replace(
          "{kinds}",
          masked.map((kind) => copy.composer.maskKinds[kind]).join(", "),
        )}
      </p>
    </Reveal>
  );
}

/** Why something was refused. */
export function Refusal({ children }: { children: string | null }) {
  return (
    <Reveal show={children !== null}>
      <p role="alert" className="text-lg font-semibold leading-snug">
        {children}
      </p>
    </Reveal>
  );
}

/** « Annuler », then the button that sends. */
export function FormButtons({
  cancel,
  submit,
  pending = false,
  ready = true,
  onCancel,
}: {
  cancel?: string;
  submit: string;
  pending?: boolean;
  ready?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="submit"
        disabled={!ready || pending}
        className={cn(
          CTA_BASE,
          CTA_SIZES.lg,
          CTA_SOLID,
          "disabled:pointer-events-none disabled:opacity-40",
        )}
      >
        {submit}
      </button>
      {cancel ? (
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET)}
        >
          {cancel}
        </button>
      ) : null}
    </div>
  );
}

/** What asks for an account, and the way to it, back here after. */
export function SignInAsk({
  children,
  cta,
  href,
}: {
  children: string;
  cta: string;
  href: string;
}) {
  return (
    <p className="text-lg font-medium leading-snug">
      {children}{" "}
      <Link
        href={href}
        prefetch={false}
        className={cn(
          "rounded-lg font-semibold underline underline-offset-4",
          marketingFocus,
        )}
      >
        {cta}
      </Link>
    </p>
  );
}

/** Entraide's rules, one of them to choose, for a report or a decision. */
export function RuleChoice({
  value,
  onChange,
  label,
  rules,
  copy,
}: {
  value: EntraideRule | null;
  onChange: (rule: EntraideRule) => void;
  label: string;
  rules: readonly EntraideRule[];
  copy: EntraideCopy;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-lg font-semibold">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {rules.map((rule) => (
          <label
            key={rule}
            className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-secondary px-4.5 text-base font-semibold leading-tight text-secondary-foreground transition-colors duration-hover has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[3px]"
          >
            <input
              type="radio"
              name={name}
              value={rule}
              checked={value === rule}
              onChange={() => onChange(rule)}
              className="sr-only"
            />
            {copy.rules[rule]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A block that opens to its height, and closes the same way. */
export function Reveal({
  show,
  className,
  children,
}: {
  show: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <m.div className={cn("overflow-hidden", className)} {...FADE_HEIGHT}>
          {children}
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
