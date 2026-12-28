import { Children, isValidElement, type ReactNode } from "react";
import Link from "next/link";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/**
 * A guide's own Markdown, drawn on the pale ground: a reading measure, headings
 * in the condensed cut that carry their own anchor for the contents beside
 * the text.
 */

/** The words inside an element, for a heading's anchor. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textOf(node.props.children);
  }
  if (Array.isArray(node)) {
    return node.map(textOf).join("");
  }
  return "";
}

/** « Le jour de lecture » → `le-jour-de-lecture`. */
export function anchorOf(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function H2({ children }: { children?: ReactNode }) {
  return (
    <h2
      id={anchorOf(textOf(children))}
      data-section
      className="site-big mb-4 mt-16 scroll-mt-32 text-[2.75rem] leading-none wide:mt-18 wide:text-[3.5rem]"
    >
      {children}
    </h2>
  );
}

export function H3({ children }: { children?: ReactNode }) {
  return (
    <h3 className="mb-3 mt-10 text-xl font-semibold leading-tight wide:text-2xl">
      {children}
    </h3>
  );
}

export function P({ children }: { children?: ReactNode }) {
  return (
    <p className="my-5 text-lg leading-[1.6] wide:text-xl wide:leading-[1.6]">
      {children}
    </p>
  );
}

export function A({
  href = "",
  children,
}: {
  href?: string;
  children?: ReactNode;
}) {
  const className = cn(
    "rounded-lg font-semibold underline underline-offset-4 hover:decoration-2",
    marketingFocus,
  );
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

export function Ul({ children }: { children?: ReactNode }) {
  return (
    <ul className="my-6 flex flex-col gap-3 text-lg leading-[1.55] wide:text-xl wide:leading-[1.55]">
      {Children.map(children, (child) =>
        isValidElement(child) ? (
          <li className="flex gap-3">
            <span
              aria-hidden
              className="mt-[0.55em] size-2.5 shrink-0 rounded-full bg-[#fa9f55]"
            />
            <span className="min-w-0">
              {(child.props as { children?: ReactNode }).children}
            </span>
          </li>
        ) : null,
      )}
    </ul>
  );
}

export function Ol({ children }: { children?: ReactNode }) {
  return (
    <ol className="my-6 flex list-decimal flex-col gap-3 pl-6 text-lg leading-[1.55] wide:text-xl wide:leading-[1.55]">
      {children}
    </ol>
  );
}

export function Strong({ children }: { children?: ReactNode }) {
  return <strong className="font-semibold">{children}</strong>;
}
