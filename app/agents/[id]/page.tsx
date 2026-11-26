import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { EmptyState } from "@/components/EmptyState";
import { PropertyCard } from "@/components/PropertyCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getAgentById, getPropertiesByAgent } from "@/lib/queries";

export default async function AgentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  const session = await getSession();
  await connectDB();
  const agent = await getAgentById(id);
  if (!agent) notFound();
  const properties = await getPropertiesByAgent(id, session?.userId ?? "", 12);

  return (
    <main className="max-w-6xl px-4 py-8">
      <section className="rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf3fb] text-2xl font-bold text-[#2563a8]">
            {agent.name.charAt(0)}
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-[#12334a]">{agent.name}</h1>
            <p className="text-sm text-[#5b6b7b]">{agent.agency || "Independent agent"}</p>
            <p className="mt-1 text-xs font-medium text-[#2563a8]">
              {agent.listingsCount} {agent.listingsCount === 1 ? "listing" : "listings"}
            </p>
          </div>
        </div>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-[#162434]">
          {agent.bio || "This agent has not added a biography yet."}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold text-[#12334a]">Listings by {agent.name}</h2>
        {properties.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No listings yet"
              message="This agent does not have any active listings right now."
              href="/properties"
              action="Browse all homes"
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
