import { ok, handleError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getAgents } from "@/lib/queries";
import { parseAgentQuery } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = parseAgentQuery(searchParams);
    await connectDB();
    return ok(await getAgents(query.page, query.limit, query.q));
  } catch (error) {
    return handleError(error);
  }
}
