/**
 * Something said to be live, over a page's name: a dot with its ring going
 * out (`.about-live`, still under reduced motion) and its words. The about
 * page's beta, Nouveautés' last update.
 */
export function LiveStatus({ label }: { label: string }) {
  return (
    <p className="inline-flex items-center gap-3 text-lg font-medium wide:text-xl">
      <span className="relative flex size-3" aria-hidden>
        <span className="about-live absolute inset-0 rounded-full bg-[#b5480f]" />
        <span className="relative size-3 rounded-full bg-[#b5480f]" />
      </span>
      {label}
    </p>
  );
}
