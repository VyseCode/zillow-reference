import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Favorite } from "@/models/Favorite";
import { objectIdSchema } from "@/lib/validation";

const paramsSchema = z.object({ propertyId: objectIdSchema });

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/favorites/[propertyId]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { propertyId } = paramsSchema.parse(await context.params);
    await connectDB();

    const favorite = await Favorite.findOne({
      user: session.userId,
      property: propertyId,
    });
    if (!favorite) return fail("Favorite not found", 404);

    await favorite.deleteOne();
    return ok({ favorited: false });
  } catch (error) {
    return handleError(error);
  }
}
