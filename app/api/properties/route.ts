import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { getProperties, getPropertyById } from "@/lib/queries";
import { Property } from "@/models/Property";
import { User } from "@/models/User";
import { parsePropertyQuery, propertyCreateSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const query = parsePropertyQuery(searchParams);
    await connectDB();
    return ok(await getProperties(query, session?.userId ?? ""));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = propertyCreateSchema.parse(await readJson(request));
    await connectDB();

    const user = await User.findById(session.userId).select("role").lean();
    if (!user || user.role !== "agent") {
      return fail("Only agents can list properties", 403);
    }

    const property = await Property.create({
      ...body,
      latitude: body.latitude ?? undefined,
      longitude: body.longitude ?? undefined,
      agent: session.userId,
    });

    return ok(
      {
        property: await getPropertyById(property._id.toString(), session.userId),
      },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
