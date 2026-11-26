"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SavedSearchDelete({ id }: { id: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function remove() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/saved-searches/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Unable to delete this search");
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={remove}
        disabled={loading}
        className="rounded-full border border-[#cbd5e1] px-4 py-2 text-xs font-semibold text-[#5b6b7b] hover:bg-[#f5f7fa] disabled:opacity-50"
      >
        {loading ? "Deleting..." : "Delete"}
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
