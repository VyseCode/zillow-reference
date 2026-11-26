import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { Pagination } from "@/components/Pagination";
import { connectDB } from "@/lib/db";
import { getAgents } from "@/lib/queries";
import { parseAgentQuery } from "@/lib/validation";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AgentsPage({ searchParams }: Props) {
  const params = await searchParams;
  const search = new URLSearchParams();
  const q = first(params.q);
  const page = first(params.page);
  if (q) search.set("q", q);
  if (page) search.set("page", page);

  const query = parseAgentQuery(search);
  await connectDB();
  const result = await getAgents(query.page, query.limit, query.q);

  return (
    <main className="max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
        Find an agent
      </h1>
      <p className="mt-1 text-sm text-[#5b6b7b]">
        Local experts who can help you buy, rent, or sell.
      </p>

      <form action="/agents" method="get" className="my-6 flex flex-wrap gap-2">
        <label htmlFor="agent-q" className="sr-only">Search agents</label>
        <input
          id="agent-q"
          name="q"
          defaultValue={query.q ?? ""}
          placeholder="Search by name or agency"
          className="min-w-56 flex-1 rounded-md border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
        />
        <button
          type="submit"
          className="rounded-full bg-[#2563a8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1b4d86]"
        >
          Search
        </button>
      </form>

      {result.items.length === 0 ? (
        <EmptyState
          title="No agents found"
          message="Try a different name or agency, or clear your search to see all agents."
          href="/agents"
          action="View all agents"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((agent) => (
            <Link
              key={agent.id}
              href={`/agents/${agent.id}`}
              className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eaf3fb] text-lg font-bold text-[#2563a8]">
                  {agent.name.charAt(0)}
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#12334a]">{agent.name}</h2>
                  <p className="text-xs text-[#5b6b7b]">{agent.agency || "Independent agent"}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-3 text-xs leading-5 text-[#5b6b7b]">
                {agent.bio || "Helping clients find the right home."}
              </p>
              <p className="mt-4 border-t border-[#e2e8f0] pt-3 text-xs font-semibold text-[#2563a8]">
                {agent.listingsCount} active {agent.listingsCount === 1 ? "listing" : "listings"}
              </p>
            </Link>
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/agents"
        query={{ q: query.q }}
      />
    </main>
  );
}
