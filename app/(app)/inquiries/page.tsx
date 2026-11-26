import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { InquiryActions } from "@/components/InquiryActions";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getInquiries } from "@/lib/queries";
import { inquiryQuerySchema } from "@/lib/validation";
import type { InquiryStatus } from "@/lib/types";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const statusStyle: Record<InquiryStatus, string> = {
  new: "bg-[#eaf3fb] text-[#2563a8]",
  replied: "bg-[#fff4dd] text-[#92610a]",
  closed: "bg-[#e8f5f1] text-[#16856b]",
};

const tabs: Array<{ label: string; value?: InquiryStatus }> = [
  { label: "All" },
  { label: "New", value: "new" },
  { label: "Replied", value: "replied" },
  { label: "Closed", value: "closed" },
];

export default async function InquiriesPage({ searchParams }: Props) {
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const parsed = inquiryQuerySchema.parse(
    rawStatus ? { status: rawStatus } : {},
  );

  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const result = await getInquiries({
    userId: session.userId,
    role: session.role,
    status: parsed.status,
    page: 1,
    limit: 20,
  });

  return (
    <main className="max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
        {session.role === "agent" ? "Inquiries about your listings" : "Your inquiries"}
      </h1>
      <p className="mt-1 text-sm text-[#5b6b7b]">
        {session.role === "agent"
          ? "Messages buyers sent about your properties."
          : "Messages you sent to listing agents."}
      </p>

      <nav aria-label="Filter inquiries" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const href = tab.value ? `/inquiries?status=${tab.value}` : "/inquiries";
          const active = parsed.status === tab.value;
          return (
            <Link
              key={tab.label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-[#2563a8] text-white"
                  : "border border-[#cbd5e1] bg-white text-[#5b6b7b] hover:text-[#12334a]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 space-y-4">
        {result.items.length === 0 ? (
          <EmptyState
            title="No inquiries here"
            message={
              session.role === "agent"
                ? "When buyers ask about your listings, their messages will appear here."
                : "Find a home you like and send the agent a message to start a conversation."
            }
            href="/properties"
            action="Browse homes"
          />
        ) : (
          result.items.map((inquiry) => (
            <article key={inquiry.id} className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/properties/${inquiry.propertyId}`}
                    className="text-sm font-semibold text-[#12334a] hover:text-[#2563a8] hover:underline"
                  >
                    {inquiry.propertyTitle}
                  </Link>
                  <p className="mt-1 text-xs text-[#5b6b7b]">
                    {session.role === "agent"
                      ? `From ${inquiry.buyer.name} (${inquiry.buyer.email})`
                      : `To ${inquiry.agent.name}`}
                    {" · "}
                    {new Date(inquiry.createdAt).toLocaleDateString("en-US")}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[inquiry.status]}`}>
                  {inquiry.status}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#162434]">
                {inquiry.message}
              </p>
              {inquiry.reply && (
                <div className="mt-3 rounded-lg bg-[#f5f7fa] p-3">
                  <p className="text-xs font-semibold text-[#12334a]">Agent reply</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-[#162434]">{inquiry.reply}</p>
                </div>
              )}

              <InquiryActions id={inquiry.id} role={session.role} status={inquiry.status} />
            </article>
          ))
        )}
      </div>
    </main>
  );
}
