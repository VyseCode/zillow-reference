export function PageSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div className="animate-pulse" aria-label="Loading content">
      <div className="mb-4 h-8 w-64 rounded bg-[#e2e8f0]" />
      <div className="mb-6 h-4 w-40 rounded bg-[#eef2f6]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, index) => (
          <div key={index} className="rounded-xl border border-[#e2e8f0] bg-white p-4">
            <div className="h-40 rounded-lg bg-[#e2e8f0]" />
            <div className="mt-4 h-4 w-2/3 rounded bg-[#e2e8f0]" />
            <div className="mt-2 h-3 w-1/2 rounded bg-[#eef2f6]" />
          </div>
        ))}
      </div>
    </div>
  );
}
