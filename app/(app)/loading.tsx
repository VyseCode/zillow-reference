export default function Loading() {
  return (
    <div className="animate-pulse">
      <div className="mb-6 h-8 w-56 rounded bg-[#e2e8f0]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="rounded-xl border border-[#e2e8f0] bg-white p-4">
            <div className="h-40 rounded-lg bg-[#e2e8f0]" />
            <div className="mt-4 h-4 w-2/3 rounded bg-[#e2e8f0]" />
            <div className="mt-2 h-3 w-1/2 rounded bg-[#eef2f6]" />
          </div>
        ))}
      </div>
    </div>
  );
}
