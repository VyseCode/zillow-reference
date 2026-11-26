import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { SavedSearch } from "@/models/SavedSearch";
import { objectIdSchema } from "@/lib/validation";

const paramsSchema = z.object({ id: objectIdSchema });

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/saved-searches/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const saved = await SavedSearch.findById(id).select("user").lean();
    if (!saved) return fail("Saved search not found", 404);
    if (saved.user.toString() !== session.userId) {
      return fail("You can only delete your own saved searches", 403);
    }

    await SavedSearch.deleteOne({ _id: id });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
