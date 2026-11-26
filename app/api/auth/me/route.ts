import { getSession } from "@/lib/auth";
import { ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getUserById } from "@/lib/queries";

export async function GET() {
  const session = await getSession();
  if (!session) return ok({ user: null });

  await connectDB();
  const user = await getUserById(session.userId);
  return ok({ user });
}
