"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f5f7fa] px-4 text-center">
      <h1 className="text-2xl font-semibold text-[#12334a]">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-[#5b6b7b]">
        We could not load this page. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-[#2563a8] px-6 py-2.5 text-sm font-semibold text-white"
      >
        Try again
      </button>
    </main>
  );
}
