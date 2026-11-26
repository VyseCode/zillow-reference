"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PropertyDTO, PropertyStatus, PropertyType } from "@/lib/types";

type ListingFormProps = {
  mode: "create" | "edit";
  property?: PropertyDTO;
};

const placeholders = [1, 2, 3, 4, 5, 6].map((n) => `/homes/home-${n}.svg`);

export function ListingForm({ mode, property }: ListingFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState(
    property?.imageUrls.join(", ") ?? "/homes/home-1.svg",
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const number = (key: string) => Number(form.get(key) ?? 0);
    const coordinate = (key: string) => {
      const value = String(form.get(key) ?? "").trim();
      return value === "" ? null : Number(value);
    };
    const payload = {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      address: String(form.get("address") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      zip: String(form.get("zip") ?? ""),
      price: number("price"),
      beds: number("beds"),
      baths: number("baths"),
      sqft: number("sqft"),
      type: String(form.get("type") ?? "house") as PropertyType,
      status: String(form.get("status") ?? "for-sale") as PropertyStatus,
      imageUrls: images
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      latitude: coordinate("latitude"),
      longitude: coordinate("longitude"),
    };

    try {
      const response = await fetch(
        mode === "create" ? "/api/properties" : `/api/properties/${property?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as {
        error?: string;
        property?: { id: string };
      };
      if (!response.ok) {
        setError(data.error ?? "Unable to save the listing");
        return;
      }
      router.push(`/properties/${data.property?.id ?? property?.id}`);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "w-full rounded-md border border-[#cbd5e1] px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20";
  const labelClass = "mb-1 block text-sm font-medium text-[#162434]";

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
      <div>
        <label htmlFor="title" className={labelClass}>Listing title</label>
        <input id="title" name="title" required minLength={2} maxLength={120} defaultValue={property?.title} className={fieldClass} placeholder="Modern home with a view" />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description</label>
        <textarea id="description" name="description" required minLength={10} maxLength={5000} rows={5} defaultValue={property?.description} className={fieldClass} placeholder="Tell buyers what makes this home special..." />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="address" className={labelClass}>Street address</label>
          <input id="address" name="address" required defaultValue={property?.address} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="city" className={labelClass}>City</label>
          <input id="city" name="city" required defaultValue={property?.city} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="state" className={labelClass}>State</label>
          <input id="state" name="state" required defaultValue={property?.state} className={fieldClass} placeholder="TX" />
        </div>
        <div>
          <label htmlFor="zip" className={labelClass}>ZIP code</label>
          <input id="zip" name="zip" required defaultValue={property?.zip} className={fieldClass} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="price" className={labelClass}>Price ($)</label>
          <input id="price" name="price" type="number" min="0" required defaultValue={property?.price} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="beds" className={labelClass}>Bedrooms</label>
          <input id="beds" name="beds" type="number" min="0" max="50" required defaultValue={property?.beds ?? 2} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="baths" className={labelClass}>Bathrooms</label>
          <input id="baths" name="baths" type="number" min="0" max="50" step="0.5" required defaultValue={property?.baths ?? 2} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="sqft" className={labelClass}>Square feet</label>
          <input id="sqft" name="sqft" type="number" min="0" required defaultValue={property?.sqft} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="type" className={labelClass}>Property type</label>
          <select id="type" name="type" defaultValue={property?.type ?? "house"} className={fieldClass}>
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="condo">Condo</option>
          </select>
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>Status</label>
          <select id="status" name="status" defaultValue={property?.status ?? "for-sale"} className={fieldClass}>
            <option value="for-sale">For sale</option>
            <option value="for-rent">For rent</option>
            <option value="sold">Sold</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="latitude" className={labelClass}>Latitude <span className="font-normal text-[#5b6b7b]">(optional)</span></label>
          <input id="latitude" name="latitude" type="number" step="any" defaultValue={property?.latitude ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="longitude" className={labelClass}>Longitude <span className="font-normal text-[#5b6b7b]">(optional)</span></label>
          <input id="longitude" name="longitude" type="number" step="any" defaultValue={property?.longitude ?? ""} className={fieldClass} />
        </div>
      </div>

      <div>
        <label htmlFor="imageUrls" className={labelClass}>Image URLs <span className="font-normal text-[#5b6b7b]">(comma separated)</span></label>
        <input id="imageUrls" value={images} onChange={(event) => setImages(event.target.value)} className={fieldClass} />
        <div className="mt-2 flex flex-wrap gap-2">
          {placeholders.map((source) => (
            <button
              key={source}
              type="button"
              onClick={() => setImages((current) => (current.includes(source) ? current : `${current}${current ? ", " : ""}${source}`))}
              className="rounded-md border border-[#cbd5e1] bg-[#f5f7fa] px-2 py-1 text-xs text-[#5b6b7b] hover:border-[#2563a8] hover:text-[#2563a8]"
            >
              {source.split("/").pop()}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex flex-wrap gap-3 border-t border-[#e2e8f0] pt-5">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[#2563a8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1b4d86] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40 disabled:opacity-60"
        >
          {loading ? "Saving..." : mode === "create" ? "Publish listing" : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[#cbd5e1] px-6 py-2.5 text-sm font-semibold text-[#5b6b7b] hover:bg-[#f5f7fa]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
