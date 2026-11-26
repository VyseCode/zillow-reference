import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Types } from "mongoose";
import { SiteHeader } from "@/components/SiteHeader";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getUserById } from "@/lib/queries";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session || !Types.ObjectId.isValid(session.userId)) redirect("/login");

  await connectDB();
  const user = await getUserById(session.userId);
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <SiteHeader user={{ name: user.name, role: user.role, avatarUrl: user.avatarUrl }} />
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
