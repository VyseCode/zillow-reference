import Link from "next/link";
import type { PropertyDTO } from "@/lib/types";

const statusLabel: Record<PropertyDTO["status"], string> = {
  "for-sale": "For sale",
  "for-rent": "For rent",
  sold: "Sold",
};

const statusStyle: Record<PropertyDTO["status"], string> = {
  "for-sale": "bg-[#eaf3fb] text-[#2563a8]",
  "for-rent": "bg-[#fff4dd] text-[#92610a]",
  sold: "bg-[#e8f5f1] text-[#16856b]",
};

export function PropertyCard({ property }: { property: PropertyDTO }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/properties/${property.id}`} className="block focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40">
        <div
          className="relative h-44 bg-cover bg-center"
          style={{
            backgroundImage: `url(${property.imageUrls[0] ?? "/homes/home-6.svg"})`,
          }}
          role="img"
          aria-label={`Photo of ${property.title}`}
        >
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[property.status]}`}
          >
            {statusLabel[property.status]}
          </span>
          {property.imageUrls.length > 1 && (
            <span className="absolute bottom-3 right-3 rounded bg-black/60 px-2 py-1 text-xs text-white">
              {property.imageUrls.length} photos
            </span>
          )}
        </div>
        <div className="p-4">
          <p className="text-xl font-semibold text-[#12334a]">
            ${property.price.toLocaleString()}
            {property.status === "for-rent" && (
              <span className="text-sm font-normal text-[#5b6b7b]">/mo</span>
            )}
          </p>
          <h3 className="mt-1 truncate text-sm font-semibold text-[#162434] group-hover:text-[#2563a8]">
            {property.title}
          </h3>
          <p className="mt-1 truncate text-xs text-[#5b6b7b]">
            {property.address}, {property.city}, {property.state} {property.zip}
          </p>
          <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-[#162434]">
            <span>{property.beds} beds</span>
            <span>{property.baths} baths</span>
            <span>{property.sqft.toLocaleString()} sqft</span>
            <span className="capitalize text-[#5b6b7b]">{property.type}</span>
          </p>
          <p className="mt-3 border-t border-[#eef2f6] pt-3 text-xs text-[#5b6b7b]">
            Listed by {property.agent.name || "Northstar Realty"}
          </p>
        </div>
      </Link>
    </article>
  );
}
