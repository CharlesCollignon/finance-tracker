import { EyeSlash } from "@phosphor-icons/react/dist/ssr";
import type { EntraideDecision } from "@finance/core/entraide";
import type { EntraideCopy } from "@finance/core/entraide-copy";

/**
 * Why a message of the reader's is hidden, as the rules promise to say it
 * on the message itself from the moment it takes effect (Digital Services
 * Act, art. 17): what was done, the rule, how it came about, the facts, and
 * how to challenge it. Without a decision to read, only that it is hidden.
 */
export function DecisionNotice({
  decision,
  copy,
}: {
  decision: EntraideDecision | undefined;
  copy: EntraideCopy;
}) {
  const words = copy.decision;
  const rule =
    decision && decision.rule !== "none" ? copy.rules[decision.rule] : null;
  return (
    <div
      role="note"
      className="flex items-start gap-4 rounded-[22px] bg-secondary p-5 text-lg leading-snug"
    >
      <EyeSlash size={26} weight="bold" aria-hidden className="shrink-0" />
      <div className="flex flex-col gap-2">
        <p className="font-semibold">{words.hidden}</p>
        {decision?.action === "hide" && rule ? (
          <>
            <p>
              {decision.automatic
                ? words.automatic.replace("{rule}", rule)
                : words.moderator.replace("{rule}", rule)}{" "}
              {decision.automatic
                ? ""
                : decision.fromReport
                  ? words.afterReport
                  : words.ownInitiative}
            </p>
            {decision.facts ? (
              <p>{words.facts.replace("{facts}", decision.facts)}</p>
            ) : null}
            <p className="text-muted-foreground">{words.challenge}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
