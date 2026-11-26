import { z } from "zod";
import { EmptyState } from "@/components/EmptyState";
import { Pagination } from "@/components/Pagination";
import { PropertyCard } from "@/components/PropertyCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getFavorites } from "@/lib/queries";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
});

export default async function FavoritesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.page) ? params.page[0] : params.page;
  const page = querySchema.parse(raw ? { page: raw } : {}).page;

  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const result = await getFavorites(session.userId, page, 12);

  return (
    <main className="max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">Saved homes</h1>
      <p className="mt-1 text-sm text-[#5b6b7b]">
        {result.total} {result.total === 1 ? "home" : "homes"} you have saved.
      </p>

      <div className="mt-6">
        {result.items.length === 0 ? (
          <EmptyState
            title="No saved homes yet"
            message="Tap “Save this home” on any listing to keep it here for later."
            href="/properties"
            action="Browse homes"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/favorites"
        query={{}}
      />
    </main>
  );
}
