import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getAgentById, getPropertiesByAgent } from "@/lib/queries";
import { objectIdSchema } from "@/lib/validation";

const paramsSchema = z.object({ id: objectIdSchema });

export async function GET(
  _request: Request,
  context: RouteContext<"/api/agents/[id]">,
) {
  try {
    const { id } = paramsSchema.parse(await context.params);
    const session = await getSession();
    await connectDB();

    const agent = await getAgentById(id);
    if (!agent) return fail("Agent not found", 404);

    return ok({
      agent,
      properties: await getPropertiesByAgent(id, session?.userId ?? ""),
    });
  } catch (error) {
    return handleError(error);
  }
}
