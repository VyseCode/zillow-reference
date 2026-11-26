import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getProperties } from "@/lib/queries";

export default async function HomePage() {
  const session = await getSession();
  await connectDB();
  const featured = await getProperties(
    { page: 1, limit: 3, sort: "newest", status: "for-sale" },
    session?.userId ?? "",
  );

  return (
    <main className="min-h-screen bg-[#f5f7fa]">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563a8] text-lg font-bold text-white">
              N
            </span>
            <span className="text-lg font-semibold text-[#12334a]">Nestwell</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/properties"
              className="rounded-md px-3 py-2 text-sm font-medium text-[#5b6b7b] hover:text-[#12334a]"
            >
              Browse homes
            </Link>
            <Link
              href="/agents"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-[#5b6b7b] hover:text-[#12334a] sm:block"
            >
              Agents
            </Link>
            {session ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-[#2563a8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1b4d86]"
              >
                My account
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-md px-3 py-2 text-sm font-medium text-[#12334a] hover:bg-[#f5f7fa]"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-[#2563a8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1b4d86]"
                >
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="bg-[#12334a] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#f4b740]">
            Homes worth coming home to
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
            Find a place that fits the way you live.
          </h1>
          <p className="mt-4 max-w-xl text-base text-[#cbd9e4]">
            Browse homes for sale and rent, compare prices and photos, save your
            favorites, and connect directly with local agents.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/properties"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#12334a] hover:bg-[#eaf3fb]"
            >
              Explore listings
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Create a free account
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#12334a]">Featured homes</h2>
            <p className="mt-1 text-sm text-[#5b6b7b]">Fresh listings you may like.</p>
          </div>
          <Link href="/properties" className="text-sm font-semibold text-[#2563a8] hover:underline">
            See all homes →
          </Link>
        </div>
        {featured.items.length === 0 ? (
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-10 text-center text-[#5b6b7b]">
            No featured homes yet. Check back soon.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.items.map((home) => (
              <Link
                key={home.id}
                href={`/properties/${home.id}`}
                className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-sm transition hover:shadow-md"
              >
                <div
                  className="h-44 bg-cover bg-center"
                  style={{ backgroundImage: `url(${home.imageUrls[0] ?? "/homes/home-6.svg"})` }}
                  role="img"
                  aria-label={`Photo of ${home.title}`}
                />
                <div className="p-4">
                  <p className="text-lg font-semibold text-[#12334a]">
                    ${home.price.toLocaleString()}
                  </p>
                  <p className="text-sm font-medium text-[#162434]">{home.title}</p>
                  <p className="mt-1 text-xs text-[#5b6b7b]">
                    {home.beds} bd · {home.baths} ba · {home.sqft.toLocaleString()} sqft · {home.city}, {home.state}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
