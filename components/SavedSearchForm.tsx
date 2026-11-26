"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SavedSearchForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fieldClass =
    "w-full rounded-md border border-[#cbd5e1] px-3 py-2 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const element = event.currentTarget;
    const form = new FormData(element);
    const optional = (key: string) => {
      const value = String(form.get(key) ?? "").trim();
      return value === "" ? undefined : value;
    };
    const filters: Record<string, string | number> = {};
    for (const key of ["city", "type", "status", "sort"]) {
      const value = optional(key);
      if (value) filters[key] = value;
    }
    for (const key of ["minPrice", "maxPrice", "beds", "baths"]) {
      const value = optional(key);
      if (value) filters[key] = Number(value);
    }

    try {
      const response = await fetch("/api/saved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          filters,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to save this search");
        return;
      }
      element.reset();
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-[#e2e8f0] bg-white p-5">
      <h2 className="text-sm font-semibold text-[#12334a]">Create a saved search</h2>
      <div>
        <label htmlFor="ss-name" className="mb-1 block text-xs font-medium text-[#5b6b7b]">Name</label>
        <input id="ss-name" name="name" required minLength={2} placeholder="Austin homes under 700k" className={fieldClass} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="ss-city" className="mb-1 block text-xs font-medium text-[#5b6b7b]">City</label>
          <input id="ss-city" name="city" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="ss-status" className="mb-1 block text-xs font-medium text-[#5b6b7b]">Status</label>
          <select id="ss-status" name="status" defaultValue="" className={fieldClass}>
            <option value="">Any</option>
            <option value="for-sale">For sale</option>
            <option value="for-rent">For rent</option>
            <option value="sold">Sold</option>
          </select>
        </div>
        <div>
          <label htmlFor="ss-type" className="mb-1 block text-xs font-medium text-[#5b6b7b]">Type</label>
          <select id="ss-type" name="type" defaultValue="" className={fieldClass}>
            <option value="">Any</option>
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="condo">Condo</option>
          </select>
        </div>
        <div>
          <label htmlFor="ss-beds" className="mb-1 block text-xs font-medium text-[#5b6b7b]">Min beds</label>
          <input id="ss-beds" name="beds" type="number" min="0" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="ss-max" className="mb-1 block text-xs font-medium text-[#5b6b7b]">Max price</label>
          <input id="ss-max" name="maxPrice" type="number" min="0" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="ss-sort" className="mb-1 block text-xs font-medium text-[#5b6b7b]">Sort</label>
          <select id="ss-sort" name="sort" defaultValue="" className={fieldClass}>
            <option value="">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-[#2563a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b4d86] disabled:opacity-60"
      >
        {loading ? "Saving..." : "Save search"}
      </button>
    </form>
  );
}
