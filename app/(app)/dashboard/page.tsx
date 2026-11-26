import { getSession } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getSession();
  return (
    <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
      <h1 className="text-2xl font-semibold text-[#12334a]">
        Welcome back, {session?.name}
      </h1>
      <p className="mt-2 text-sm text-[#5b6b7b]">
        Your dashboard is being prepared.
      </p>
    </section>
  );
}
