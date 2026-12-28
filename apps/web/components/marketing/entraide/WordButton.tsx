import type { ComponentProps } from "react";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/**
 * A small thing to do beside a message — « Modifier », « Signaler » — in
 * words alone, so the reactions keep the pills.
 */
export function WordButton({ className, ...rest }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center rounded-lg text-[1.0625rem] font-semibold text-muted-foreground decoration-2 underline-offset-[5px] hover:text-foreground hover:underline",
        marketingFocus,
        className,
      )}
      {...rest}
    />
  );
}
