import Link from "next/link";

export function Pagination({
  page,
  totalPages,
  basePath,
  query,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  function href(target: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(target));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          className="rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-[#12334a] hover:bg-[#f5f7fa] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
        >
          Previous
        </Link>
      ) : (
        <span className="rounded-md border border-[#e2e8f0] px-4 py-2 text-sm text-[#a4b1bd]">
          Previous
        </span>
      )}
      <span className="px-3 text-sm text-[#5b6b7b]">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link
          href={href(page + 1)}
          className="rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-[#12334a] hover:bg-[#f5f7fa] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
        >
          Next
        </Link>
      ) : (
        <span className="rounded-md border border-[#e2e8f0] px-4 py-2 text-sm text-[#a4b1bd]">
          Next
        </span>
      )}
    </nav>
  );
}
