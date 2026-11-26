import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { ListingForm } from "@/components/ListingForm";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPropertyById } from "@/lib/queries";

export default async function EditListingPage({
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
  if (property.agent.id !== session?.userId) notFound();

  return (
    <div className="max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#12334a] sm:text-3xl">
          Edit listing
        </h1>
        <p className="mt-1 text-sm text-[#5b6b7b]">
          Update the details for {property.title}.
        </p>
      </div>
      <ListingForm mode="edit" property={property} />
    </div>
  );
}
