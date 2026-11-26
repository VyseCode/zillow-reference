import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, isDuplicateKeyError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getFavorites } from "@/lib/queries";
import { Favorite } from "@/models/Favorite";
import { Property } from "@/models/Property";
import { favoriteCreateSchema } from "@/lib/validation";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { searchParams } = new URL(request.url);
    const query = querySchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    await connectDB();
    return ok(
      await getFavorites(session.userId, query.page, query.limit),
    );
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = favoriteCreateSchema.parse(await readJson(request));
    await connectDB();

    if (!(await Property.exists({ _id: body.propertyId }))) {
      return fail("Property not found", 404);
    }

    await Favorite.create({ user: session.userId, property: body.propertyId });
    return ok({ favorited: true }, 201);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return fail("This home is already in your favorites", 409);
    }
    return handleError(error);
  }
}
