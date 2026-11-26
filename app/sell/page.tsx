import { ListingForm } from "@/components/ListingForm";

export const metadata = {
  title: "List a property | Nestwell",
};

export default function SellPage() {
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
