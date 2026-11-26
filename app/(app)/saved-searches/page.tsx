import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { SavedSearchDelete } from "@/components/SavedSearchDelete";
import { SavedSearchForm } from "@/components/SavedSearchForm";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getSavedSearches } from "@/lib/queries";
import { filtersToQueryString } from "@/lib/validation";

export default async function SavedSearchesPage() {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const saved = await getSavedSearches(session.userId);

  return (
    <main className="max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
        Saved searches
      </h1>
      <p className="mt-1 text-sm text-[#5b6b7b]">
        Re-run your favorite searches any time.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {saved.length === 0 ? (
            <EmptyState
              title="No saved searches yet"
              message="Save a search with the filters you use most and come back to fresh results in one click."
              href="/properties"
              action="Start searching"
            />
          ) : (
            saved.map((item) => {
              const query = filtersToQueryString(item.filters);
              const chips = Object.entries(item.filters)
                .filter(([, value]) => value !== undefined && value !== "")
                .map(([key, value]) => `${key}: ${value}`);
              return (
                <article key={item.id} className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-[#12334a]">{item.name}</h2>
                      <p className="mt-1 text-xs text-[#5b6b7b]">
                        Saved {new Date(item.createdAt).toLocaleDateString("en-US")}
                      </p>
                    </div>
                    <SavedSearchDelete id={item.id} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {chips.length ? (
                      chips.map((chip) => (
                        <span key={chip} className="rounded-full bg-[#eaf3fb] px-2.5 py-1 text-xs text-[#2563a8]">
                          {chip}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#5b6b7b]">All homes</span>
                    )}
                  </div>
                  <Link
                    href={query ? `/properties?${query}` : "/properties"}
                    className="mt-4 inline-block rounded-full bg-[#2563a8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1b4d86]"
                  >
                    Run this search
                  </Link>
                </article>
              );
            })
          )}
        </div>

        <SavedSearchForm />
      </div>
    </main>
  );
}
