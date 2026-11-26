import Link from "next/link";
import { ListingForm } from "@/components/ListingForm";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "List a property | Nestwell",
};

export default async function SellPage() {
  const session = await getSession();

  if (session?.role !== "agent") {
    return (
      <div className="max-w-3xl px-4 py-8">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-[#12334a]">For agents only</h1>
          <p className="mt-2 text-sm text-[#5b6b7b]">
            You need an agent account to publish a listing. Buyers can still browse
            homes and contact agents.
          </p>
          <Link
            href="/properties"
            className="mt-6 inline-block rounded-full bg-[#2563a8] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Browse homes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
          List a property
        </h1>
        <p className="mt-1 text-sm text-[#5b6b7b]">
          Add the details buyers need to find your listing.
        </p>
      </div>
      <ListingForm mode="create" />
    </div>
  );
}
