import Link from "next/link";
import { ZodError } from "zod";
import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { Pagination } from "@/components/Pagination";
import { PropertyCard } from "@/components/PropertyCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getProperties } from "@/lib/queries";
import { parsePropertyQuery } from "@/lib/validation";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PropertiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const item = first(value);
    if (item) search.set(key, item);
  }
  search.delete("page");

  let query;
  try {
    query = parsePropertyQuery(new URLSearchParams(search.toString()));
  } catch (error) {
    const message =
      error instanceof ZodError ? error.issues[0]?.message ?? "Invalid filters" : "Invalid filters";
    return (
      <main className="max-w-7xl px-4 py-8">
        <h1 className="text-2xl font-semibold text-[#12334a]">Homes</h1>
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-lg font-semibold text-red-800">Invalid search</h2>
          <p className="mt-1 text-sm text-red-700">{message}</p>
          <Link href="/properties" className="mt-4 inline-block rounded-full bg-[#2563a8] px-5 py-2.5 text-sm font-semibold text-white">
            Reset search
          </Link>
        </div>
      </main>
    );
  }

  const session = await getSession();
  await connectDB();
  const result = await getProperties(query, session?.userId ?? "");

  const queryRecord: Record<string, string | undefined> = {};
  for (const key of ["city", "minPrice", "maxPrice", "beds", "baths", "type", "status", "sort", "q"]) {
    queryRecord[key] = first(params[key]);
  }
  const filters = {
    city: query.city,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    beds: query.beds,
    baths: query.baths,
    type: query.type,
    status: query.status,
    sort: query.sort,
    q: query.q,
  };

  return (
    <main className="max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
          Homes for sale and rent
        </h1>
        <p className="mt-1 text-sm text-[#5b6b7b]">
          {result.total} {result.total === 1 ? "home" : "homes"} found
          {query.city ? ` in ${query.city}` : ""}
        </p>
      </div>

      <FilterBar filters={filters} />

      {result.items.length === 0 ? (
        <EmptyState
          title="No homes match your search"
          message="Try widening your price range or clearing a filter to see more listings."
          href="/properties"
          action="Clear all filters"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/properties"
        query={queryRecord}
      />

      <p className="mt-6 text-center text-xs text-[#5b6b7b]">
        Looking to sell?{" "}
        <Link href="/sell" className="font-semibold text-[#2563a8] hover:underline">
          List your property
        </Link>
      </p>
    </main>
  );
}
