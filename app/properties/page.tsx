import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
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

  const query = parsePropertyQuery(new URLSearchParams(search.toString()));
  const session = await getSession();
  await connectDB();
  const result = await getProperties(query, session?.userId ?? "");

  const queryRecord: Record<string, string | undefined> = {};
  for (const key of ["city", "minPrice", "maxPrice", "beds", "baths", "type", "status", "sort", "q"]) {
    queryRecord[key] = first(params[key]);
  }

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
