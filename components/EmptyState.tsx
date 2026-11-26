import Link from "next/link";

export function EmptyState({
  title,
  message,
  href,
  action,
}: {
  title: string;
  message: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#eaf3fb] text-xl text-[#2563a8]">
        ⌂
      </div>
      <h3 className="mt-4 text-lg font-semibold text-[#12334a]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#5b6b7b]">{message}</p>
      {href && action && (
        <Link
          href={href}
          className="mt-5 inline-block rounded-full bg-[#2563a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b4d86]"
        >
          {action}
        </Link>
      )}
    </div>
  );
}
