import { PageColumns } from "@/components/pages/parts";
import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse rounded-control bg-muted", className)} />
  );
}

/**
 * Mois or Demain before its figures: the figure, its line, the curve, and
 * the sheet at its place, so nothing moves when they come.
 */
export function PageSkeleton({ rows }: { rows: number }) {
  return (
    <PageColumns
      face={
        <div aria-hidden className="flex flex-1 flex-col">
          <Bone className="mb-1 h-12 w-56 rounded-full" />
          <Bone className="mt-3 h-24 w-3/5 md:h-36" />
          <Bone className="mt-5 h-6 w-64" />
          <Bone className="mt-6 h-60 flex-1 rounded-card md:h-72" />
        </div>
      }
      sheet={
        <div aria-hidden className="flex flex-col gap-3">
          <Bone className="h-16 w-full rounded-[1.375rem]" />
          <div className="flex gap-2 pb-4">
            <Bone className="h-11 w-28 rounded-full" />
            <Bone className="h-11 w-32 rounded-full" />
          </div>
          {Array.from({ length: rows }).map((_, index) => (
            <Bone key={index} className="h-13 w-full" />
          ))}
        </div>
      }
    />
  );
}
