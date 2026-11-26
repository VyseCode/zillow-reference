"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { UserRole } from "@/lib/types";

type SiteHeaderProps = {
  user: { name: string; role: UserRole; avatarUrl: string };
};

export function SiteHeader({ user }: SiteHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/properties", label: "Browse" },
    { href: "/agents", label: "Agents" },
    ...(user.role === "buyer"
      ? [
          { href: "/favorites", label: "Favorites" },
          { href: "/saved-searches", label: "Saved searches" },
        ]
      : [{ href: "/sell", label: "Sell" }]),
    { href: "/inquiries", label: "Inquiries" },
    { href: "/dashboard", label: "Dashboard" },
  ];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563a8] text-base font-bold text-white">
            N
          </span>
          <span className="hidden text-base font-semibold text-[#12334a] sm:inline">
            Nestwell
          </span>
        </Link>

        <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {links.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40 ${
                  active
                    ? "bg-[#eaf3fb] text-[#2563a8]"
                    : "text-[#5b6b7b] hover:bg-[#f5f7fa] hover:text-[#12334a]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Account menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-full border border-[#e2e8f0] py-1 pl-1 pr-3 text-sm text-[#162434] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eaf3fb] text-xs font-bold text-[#2563a8]">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-24 truncate sm:inline">{user.name}</span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-lg">
              <div className="border-b border-[#e2e8f0] px-4 py-3">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="text-xs capitalize text-[#5b6b7b]">{user.role} account</p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="w-full px-4 py-2.5 text-left text-sm text-[#5b6b7b] hover:bg-[#f5f7fa] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
