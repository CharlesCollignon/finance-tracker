import { cn } from "@/lib/utils";

/**
 * Who wrote it and when: a pseudonym, the « Pluclair » mark on the owner's
 * answers, and the day in words. Nothing but the day when the account is
 * gone: « Message supprimé » says enough.
 */
export function AuthorLine({
  handle,
  isPluclair,
  when,
  edited,
  pluclairLabel,
  className,
}: {
  handle: string | null;
  isPluclair: boolean;
  when: string;
  edited?: string;
  pluclairLabel: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[1.0625rem] text-muted-foreground",
        className,
      )}
    >
      {handle ? (
        <span className="font-semibold text-foreground">{handle}</span>
      ) : null}
      {isPluclair ? (
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-[0.9375rem] font-semibold text-primary-foreground">
          {pluclairLabel}
        </span>
      ) : null}
      <span>
        {when}
        {edited ? `, ${edited}` : ""}
      </span>
    </p>
  );
}
