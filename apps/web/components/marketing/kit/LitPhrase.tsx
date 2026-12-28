"use client";

import { useRef, type ReactNode } from "react";
import {
  m,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

/**
 * A phrase lit word by word as the page brings it up: read at the speed it
 * is scrolled at. Lit from the start under reduced motion.
 */
export function LitPhrase({
  text,
  as: Tag = "h3",
  className,
}: {
  text: string;
  as?: "h2" | "h3" | "p";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.92", "end 0.55"],
  });
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={cn("site-big text-site-head", className)}>
      {words.map((word, index) => (
        <Word
          key={`${word}-${index}`}
          progress={scrollYProgress}
          from={index / words.length}
          to={(index + 1) / words.length}
          still={still}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </Word>
      ))}
    </Tag>
  );
}

function Word({
  progress,
  from,
  to,
  still,
  children,
}: {
  progress: MotionValue<number>;
  from: number;
  to: number;
  still: boolean;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, [from, to], still ? [1, 1] : [0.2, 1]);
  return <m.span style={{ opacity }}>{children}</m.span>;
}
