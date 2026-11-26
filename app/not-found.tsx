import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f5f7fa] px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-[#2563a8]">
        404
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-[#12334a]">
        We could not find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#5b6b7b]">
        The listing or page you are looking for may have been removed or the link
        may be out of date.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-full border border-[#cbd5e1] px-5 py-2.5 text-sm font-semibold text-[#12334a]"
        >
          Go home
        </Link>
        <Link
          href="/properties"
          className="rounded-full bg-[#2563a8] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse homes
        </Link>
      </div>
    </main>
  );
}
