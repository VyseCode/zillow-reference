"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { InquiryStatus, UserRole } from "@/lib/types";

export function InquiryActions({
  id,
  role,
  status,
}: {
  id: string;
  role: UserRole;
  status: InquiryStatus;
}) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function update(payload: Record<string, string>) {
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to update this inquiry");
        return;
      }
      setReply("");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (status === "closed") {
    return <p className="text-xs text-[#5b6b7b]">This inquiry is closed.</p>;
  }

  return (
    <div className="mt-4 space-y-3 border-t border-[#e2e8f0] pt-4">
      {role === "agent" && (
        <>
          <label htmlFor={`reply-${id}`} className="block text-xs font-medium text-[#5b6b7b]">
            Reply to the buyer
          </label>
          <textarea
            id={`reply-${id}`}
            rows={2}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Thanks for reaching out..."
            className="w-full rounded-md border border-[#cbd5e1] px-3 py-2 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
          />
          <button
            type="button"
            disabled={loading || reply.trim().length === 0}
            onClick={() => update({ reply })}
            className="rounded-full bg-[#2563a8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1b4d86] disabled:opacity-50"
          >
            Send reply
          </button>
        </>
      )}
      <button
        type="button"
        disabled={loading}
        onClick={() => update({ status: "closed" })}
        className="rounded-full border border-[#cbd5e1] px-5 py-2 text-xs font-semibold text-[#5b6b7b] hover:bg-[#f5f7fa] disabled:opacity-50"
      >
        Close inquiry
      </button>
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
