import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { PropertyCard } from "@/components/PropertyCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getDashboard } from "@/lib/queries";
import type { InquiryStatus } from "@/lib/types";

const statusStyle: Record<InquiryStatus, string> = {
  new: "bg-[#eaf3fb] text-[#2563a8]",
  replied: "bg-[#fff4dd] text-[#92610a]",
  closed: "bg-[#e8f5f1] text-[#16856b]",
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const dashboard = await getDashboard(session.userId, session.role);

  const isAgent = session.role === "agent";
  const quickLinks = isAgent
    ? [
        { href: "/sell", label: "Add a listing" },
        { href: "/inquiries", label: "Review inquiries" },
        { href: "/agents", label: "Agent directory" },
      ]
    : [
        { href: "/properties", label: "Browse homes" },
        { href: "/favorites", label: "Saved homes" },
        { href: "/saved-searches", label: "Saved searches" },
      ];

  return (
    <main className="max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#2563a8]">
            {isAgent ? "Agent workspace" : "Buyer workspace"}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#12334a] sm:text-3xl">
            Your dashboard
          </h1>
          <p className="mt-1 text-sm text-[#5b6b7b]">Welcome back, {session.name}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-[#12334a] hover:border-[#2563a8] hover:text-[#2563a8]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <section aria-label="Summary" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dashboard.stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5b6b7b]">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold text-[#12334a]">{stat.value}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#12334a]">Recent inquiries</h2>
            <Link href="/inquiries" className="text-sm font-semibold text-[#2563a8] hover:underline">
              View all
            </Link>
          </div>
          {dashboard.recent.length === 0 ? (
            <EmptyState
              title="No inquiries yet"
              message={
                isAgent
                  ? "Buyer questions about your listings will show up here."
                  : "Send a message from any listing to start a conversation."
              }
              href="/inquiries"
              action="Go to inquiries"
            />
          ) : (
            <div className="space-y-3">
              {dashboard.recent.map((inquiry) => (
                <Link
                  key={inquiry.id}
                  href="/inquiries"
                  className="block rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#12334a]">{inquiry.propertyTitle}</p>
                      <p className="mt-1 text-xs text-[#5b6b7b]">
                        {isAgent ? inquiry.buyer.name : inquiry.agent.name}
                      </p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle[inquiry.status]}`}>
                      {inquiry.status}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-[#5b6b7b]">{inquiry.message}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#12334a]">
              {isAgent ? "Your listings" : "Featured homes"}
            </h2>
            <Link href={isAgent ? "/sell" : "/properties"} className="text-sm font-semibold text-[#2563a8] hover:underline">
              {isAgent ? "Add new" : "See all homes"}
            </Link>
          </div>
          {dashboard.listings.length === 0 ? (
            <EmptyState
              title="No listings yet"
              message="Publish your first property to start receiving inquiries."
              href="/sell"
              action="List a property"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {dashboard.listings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
