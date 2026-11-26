"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function InquiryForm({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          message: String(form.get("message") ?? ""),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to send your message");
        return;
      }
      setSent(true);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-lg bg-[#e8f5f1] p-4 text-sm text-[#0f6a54]">
        <p className="font-semibold">Message sent.</p>
        <p className="mt-1">The listing agent will get back to you soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="inquiry-message" className="block text-xs font-medium text-[#5b6b7b]">
        Message to the agent
      </label>
      <textarea
        id="inquiry-message"
        name="message"
        required
        minLength={10}
        maxLength={2000}
        rows={4}
        placeholder="I am interested in this home. Is it still available?"
        className="w-full rounded-md border border-[#cbd5e1] px-3 py-2 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
      />
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-[#2563a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b4d86] disabled:opacity-60"
      >
        {loading ? "Sending..." : "Send inquiry"}
      </button>
    </form>
  );
}
