import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getSavedSearches } from "@/lib/queries";
import { SavedSearch } from "@/models/SavedSearch";
import { savedSearchCreateSchema } from "@/lib/validation";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    await connectDB();
    return ok({ savedSearches: await getSavedSearches(session.userId) });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = savedSearchCreateSchema.parse(await readJson(request));
    await connectDB();

    const saved = await SavedSearch.create({
      user: session.userId,
      name: body.name,
      filters: body.filters,
    });

    return ok(
      {
        savedSearch: {
          id: saved._id.toString(),
          name: saved.name,
          filters: saved.filters,
          createdAt: saved.createdAt.toISOString(),
        },
      },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
