import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * The column every screen behind a page is set in, its head and its body:
 * from the band's own edge, so a screen starts under the logo.
 */
export const PAGE_WIDTH = "w-full min-w-0 max-w-[112rem] px-4 md:px-6 lg:px-10";

/**
 * Note for anyone adding a slot prop to a page.
 *
 * Children arrive here as an array and are forwarded into a single expression
 * slot, which is what makes React check every member for a key. Members this
 * app's own JSX created are already marked as checked; an element handed in
 * from a server component as a prop — a `bankSlot`, a `footer` — is not, and
 * shows up as "Each child in a list should have a unique key prop… passed a
 * child from SomePage". Render such a slot inside a wrapper the client
 * component itself creates rather than dropping it in as a bare sibling.
 */
export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn(PAGE_WIDTH, "pb-10 pt-3 md:pb-14 md:pt-5", className)}>
      {children}
    </div>
  );
}
