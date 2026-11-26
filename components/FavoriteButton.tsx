"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FavoriteButton({
  propertyId,
  initialFavorited,
}: {
  propertyId: string;
  initialFavorited: boolean;
}) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch(
        favorited ? `/api/favorites/${propertyId}` : "/api/favorites",
        {
          method: favorited ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: favorited ? undefined : JSON.stringify({ propertyId }),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to update favorites");
        return;
      }
      setFavorited(!favorited);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        aria-pressed={favorited}
        className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40 ${
          favorited
            ? "bg-[#eaf3fb] text-[#2563a8] hover:bg-[#d7e8f7]"
            : "border border-[#cbd5e1] text-[#12334a] hover:bg-[#f5f7fa]"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill={favorited ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z" />
        </svg>
        {loading ? "Saving..." : favorited ? "Saved to favorites" : "Save this home"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>
      )}
    </div>
  );
}
