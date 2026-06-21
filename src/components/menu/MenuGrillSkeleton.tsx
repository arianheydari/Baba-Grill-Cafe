/** Loading skeleton for the grill section — reserves layout to limit CLS. */
export default function MenuGrillSkeleton() {
  return (
    <div
      className="mx-auto flex max-w-6xl flex-col gap-8 px-6 lg:flex-row lg:items-start"
      aria-busy="true"
      aria-label="Lighting the fire"
    >
      <div className="flex h-[35vh] w-full shrink-0 flex-col items-center justify-center gap-3 lg:h-[45vh] lg:w-[45%]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-baba-gold/25 border-t-baba-gold" />
        <p className="font-inter text-xs uppercase tracking-widest text-baba-cream/40">
          Lighting the fire&hellip;
        </p>
      </div>
      <div className="flex flex-1 flex-col space-y-4 lg:pt-2">
        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-11 w-20 shrink-0 animate-pulse rounded bg-baba-gold/10"
            />
          ))}
        </div>
        <div className="aspect-[16/10] animate-pulse rounded bg-baba-charcoal" />
        <div className="space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-baba-gold/10" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-baba-gold/10" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-baba-gold/10" />
        </div>
      </div>
    </div>
  );
}
