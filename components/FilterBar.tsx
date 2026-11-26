import Link from "next/link";
import type { SearchFilters } from "@/lib/types";

const fieldClass =
  "w-full rounded-md border border-[#cbd5e1] bg-white px-3 py-2 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20";

export function FilterBar({
  filters,
  action = "/properties",
}: {
  filters: SearchFilters;
  action?: string;
}) {
  const active = Object.entries(filters).filter(
    ([key, value]) => key !== "sort" && value !== undefined && value !== "",
  );
  return (
    <section
      aria-label="Search filters"
      className="mb-6 rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-sm"
    >
      <form action={action} method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Keyword
          </label>
          <input
            id="q"
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Try 'lakeview' or 'Austin'"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="city" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            City
          </label>
          <input
            id="city"
            name="city"
            defaultValue={filters.city ?? ""}
            placeholder="Austin"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Status
          </label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className={fieldClass}>
            <option value="">Any status</option>
            <option value="for-sale">For sale</option>
            <option value="for-rent">For rent</option>
            <option value="sold">Sold</option>
          </select>
        </div>
        <div>
          <label htmlFor="type" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Type
          </label>
          <select id="type" name="type" defaultValue={filters.type ?? ""} className={fieldClass}>
            <option value="">Any type</option>
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="condo">Condo</option>
          </select>
        </div>
        <div>
          <label htmlFor="sort" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Sort by
          </label>
          <select id="sort" name="sort" defaultValue={filters.sort ?? "newest"} className={fieldClass}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
        <div>
          <label htmlFor="minPrice" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Min price
          </label>
          <input id="minPrice" name="minPrice" type="number" min="0" defaultValue={filters.minPrice ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="maxPrice" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Max price
          </label>
          <input id="maxPrice" name="maxPrice" type="number" min="0" defaultValue={filters.maxPrice ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="beds" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Min beds
          </label>
          <input id="beds" name="beds" type="number" min="0" defaultValue={filters.beds ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="baths" className="mb-1 block text-xs font-medium text-[#5b6b7b]">
            Min baths
          </label>
          <input id="baths" name="baths" type="number" min="0" step="0.5" defaultValue={filters.baths ?? ""} className={fieldClass} />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            className="rounded-full bg-[#2563a8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1b4d86] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
          >
            Search homes
          </button>
          <Link
            href="/properties"
            className="rounded-full border border-[#cbd5e1] px-5 py-2.5 text-sm font-semibold text-[#5b6b7b] hover:bg-[#f5f7fa]"
          >
            Reset all
          </Link>
        </div>
      </form>

      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] pt-3">
          <span className="text-xs text-[#5b6b7b]">Active filters:</span>
          {active.map(([key, value]) => (
            <span key={key} className="rounded-full bg-[#eaf3fb] px-2.5 py-1 text-xs text-[#2563a8]">
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
