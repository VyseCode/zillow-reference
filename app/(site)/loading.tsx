import { PageSkeleton } from "@/components/PageSkeleton";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <div className="h-16 border-b border-[#e2e8f0] bg-white" />
      <div className="mx-auto max-w-7xl px-4 py-10">
        <PageSkeleton cards={3} />
      </div>
    </div>
  );
}
