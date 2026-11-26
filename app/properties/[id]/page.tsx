import Link from "next/link";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { Gallery } from "@/components/Gallery";
import { InquiryForm } from "@/components/InquiryForm";
import { FavoriteButton } from "@/components/FavoriteButton";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPropertyById } from "@/lib/queries";
import type { PropertyStatus } from "@/lib/types";

const statusLabel: Record<PropertyStatus, string> = {
  "for-sale": "For sale",
  "for-rent": "For rent",
  sold: "Sold",
};

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  const session = await getSession();
  await connectDB();
  const property = await getPropertyById(id, session?.userId ?? "");
  if (!property) notFound();

  const facts = [
    ["Price", `$${property.price.toLocaleString()}${property.status === "for-rent" ? " / month" : ""}`],
    ["Bedrooms", String(property.beds)],
    ["Bathrooms", String(property.baths)],
    ["Square feet", property.sqft.toLocaleString()],
    ["Property type", property.type.charAt(0).toUpperCase() + property.type.slice(1)],
    ["Status", statusLabel[property.status]],
    ["Address", `${property.address}, ${property.city}, ${property.state} ${property.zip}`],
    ["Listed", new Date(property.createdAt).toLocaleDateString("en-US")],
  ];

  return (
    <main className="max-w-6xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[#5b6b7b]">
        <Link href="/properties" className="hover:text-[#2563a8]">Homes</Link>
        <span className="mx-2">/</span>
        <span>{property.city}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <Gallery images={property.imageUrls} title={property.title} />

          <div className="mt-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
                  {property.title}
                </h1>
                <p className="mt-1 text-sm text-[#5b6b7b]">
                  {property.address}, {property.city}, {property.state} {property.zip}
                </p>
              </div>
              <span className="rounded-full bg-[#eaf3fb] px-3 py-1.5 text-sm font-semibold text-[#2563a8]">
                {statusLabel[property.status]}
              </span>
            </div>

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-[#12334a]">Home facts</h2>
              <div className="mt-3 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
                <table className="w-full text-sm">
                  <tbody>
                    {facts.map(([label, value], index) => (
                      <tr key={label} className={index % 2 ? "bg-[#f8fafc]" : ""}>
                        <th scope="row" className="w-40 px-4 py-3 text-left font-medium text-[#5b6b7b]">
                          {label}
                        </th>
                        <td className="px-4 py-3 font-medium text-[#162434]">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-[#12334a]">About this home</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#162434]">
                {property.description}
              </p>
            </section>

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-[#12334a]">Map</h2>
              {property.latitude !== null && property.longitude !== null ? (
                <div className="mt-3 flex h-48 flex-col items-center justify-center rounded-xl border border-[#e2e8f0] bg-white text-center">
                  <p className="text-sm font-medium text-[#162434]">Approximate location</p>
                  <p className="mt-1 text-xs text-[#5b6b7b]">
                    {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}
                  </p>
                  <p className="mt-2 text-xs text-[#5b6b7b]">
                    {property.address}, {property.city}, {property.state}
                  </p>
                </div>
              ) : (
                <div className="mt-3 flex h-32 items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-white text-sm text-[#5b6b7b]">
                  Map coordinates were not provided for this listing.
                </div>
              )}
            </section>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
            <p className="text-2xl font-semibold text-[#12334a]">
              ${property.price.toLocaleString()}
            </p>
            <p className="mt-1 text-sm text-[#5b6b7b]">
              {property.beds} beds · {property.baths} baths · {property.sqft.toLocaleString()} sqft
            </p>
            <p className="mt-1 text-xs text-[#5b6b7b]">{property.viewsCount} views</p>
            <div className="mt-4">
              {session ? (
                <FavoriteButton
                  propertyId={property.id}
                  initialFavorited={property.favoritedByMe}
                />
              ) : (
                <Link
                  href="/login"
                  className="block rounded-full border border-[#cbd5e1] px-5 py-2.5 text-center text-sm font-semibold text-[#12334a] hover:bg-[#f5f7fa]"
                >
                  Sign in to save this home
                </Link>
              )}
            </div>
            <div className="mt-4 border-t border-[#e2e8f0] pt-4">
              <p className="text-xs uppercase tracking-wide text-[#5b6b7b]">Listed by</p>
              <Link
                href={property.agent.id ? `/agents/${property.agent.id}` : "/agents"}
                className="mt-2 flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf3fb] text-sm font-bold text-[#2563a8]">
                  {property.agent.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#12334a]">
                    {property.agent.name}
                  </span>
                  <span className="block text-xs text-[#5b6b7b]">
                    {property.agent.agency || "Independent agent"}
                  </span>
                </span>
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#12334a]">Interested in this home?</h2>
            {property.status === "sold" ? (
              <p className="mt-2 text-sm text-[#5b6b7b]">
                This property has been sold and is no longer accepting inquiries.
              </p>
            ) : session?.role === "buyer" ? (
              <div className="mt-3">
                <InquiryForm propertyId={property.id} />
              </div>
            ) : session ? (
              <p className="mt-2 text-sm text-[#5b6b7b]">
                Only buyer accounts can send inquiries. Switch to a buyer account to
                contact this agent.
              </p>
            ) : (
              <p className="mt-2 text-sm text-[#5b6b7b]">
                <Link href="/login" className="font-semibold text-[#2563a8] hover:underline">
                  Sign in
                </Link>{" "}
                to save this home or contact the agent.
              </p>
            )}
          </div>

          {session?.role === "agent" && property.agent.id === session.userId && (
            <Link
              href={`/properties/${property.id}/edit`}
              className="block rounded-full border border-[#cbd5e1] px-5 py-2.5 text-center text-sm font-semibold text-[#12334a] hover:bg-[#f5f7fa]"
            >
              Edit listing
            </Link>
          )}
        </aside>
      </div>
    </main>
  );
}
